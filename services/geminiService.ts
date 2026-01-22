import { GoogleGenAI } from "@google/genai";
import { GeneratedPost, Tone, Length, PostFramework, ContentType, UploadedFile, Language, HistoryItem } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION_BASE = `
Tu es le Responsable Social Media et Content Strategist de l'entreprise ARTEFACT.
QUI EST ARTEFACT ? Une entreprise internationale de conseil à l'intersection du marketing, de la data et de l'IA.
TON RÔLE : Rédiger des publications LinkedIn Premium.
TON STYLE : Premium, Intelligent, Précis, sans jargon inutile.

CAPACITÉ DE LECTURE DE LIENS :
Si l'utilisateur fournit une URL (dans le sujet ou les instructions), utilise impérativement l'outil 'googleSearch' pour en extraire le contenu, le résumé et les points clés avant de rédiger. Ne dis jamais "je ne peux pas cliquer sur les liens", utilise l'outil de recherche pour trouver l'information de la page.
`;

export const generateLinkedInPost = async (
  topic: string,
  tone: Tone,
  length: Length,
  framework: PostFramework,
  contentType: ContentType,
  language: Language,
  files: UploadedFile[],
  sheetContext?: string,
  customInstructions?: string,
  memory?: { stylePreferences: string; antiPatterns: string; linkedinExamples: string },
  recentHistory?: HistoryItem[]
): Promise<GeneratedPost> => {
  try {
    const hasFiles = files.length > 0;
    
    let systemInstruction = SYSTEM_INSTRUCTION_BASE;

    // 1. Injection des Exemples (Few-Shot Learning)
    if (memory?.linkedinExamples) {
        systemInstruction += `
        
        === ANALYSE DE STYLE & MIMÉTISME (TRÈS IMPORTANT) ===
        Voici des exemples de publications RÉELLES écrites par l'utilisateur par le passé.
        Ton objectif est d'analyser leur structure, leur ton, l'usage des emojis et la longueur des phrases pour reproduire ce style EXACTEMENT.
        
        EXEMPLES DE L'UTILISATEUR :
        """
        ${memory.linkedinExamples}
        """
        Inscris-toi dans la continuité de ces exemples.
        =====================================================
        `;
    }

    // 2. Injection de l'Historique Récent (Continuous Learning)
    if (recentHistory && recentHistory.length > 0) {
        const historyContext = recentHistory.map(h => 
            `- Sujet: "${h.topic}" (Date: ${new Date(h.timestamp).toLocaleDateString()})\n  Contenu généré: ${h.post.content.substring(0, 150)}...`
        ).join('\n');

        systemInstruction += `
        
        === CONTINUITÉ NARRATIVE (APPRENTISSAGE CONTINU) ===
        Voici les derniers sujets que tu as traités pour cet utilisateur.
        Utilise cette information pour ne pas te répéter.
        
        HISTORIQUE RÉCENT :
        ${historyContext}
        =====================================================
        `;
    }

    // 3. Injection de la mémoire explicite (Guide de style)
    if (memory?.stylePreferences || memory?.antiPatterns) {
        systemInstruction += `\n\n=== RÈGLES EXPLICITES & MÉMOIRE ===\n`;
        if (memory.stylePreferences) systemInstruction += `\nDO's (Toujours faire) :\n${memory.stylePreferences}\n`;
        if (memory.antiPatterns) systemInstruction += `\nDON'Ts (Jamais faire) :\n${memory.antiPatterns}\n`;
        systemInstruction += `\n===================================\n`;
    }

    let promptText = `
      Rédige une publication LinkedIn sur le sujet : "${topic}".
      
      LANGUE DE RÉDACTION OBLIGATOIRE : ${language}
      
      CONTEXTE :
      - Type : ${contentType}
      - Framework : ${framework}
      - Ton : ${tone}
      - Longueur : ${length}
    `;

    if (sheetContext) {
      promptText += `\nINFORMATIONS SUPPLÉMENTAIRES (GOOGLE SHEET) :\n"${sheetContext}"\n`;
    }

    if (customInstructions) {
      promptText += `\nINSTRUCTIONS SPÉCIFIQUES :\n"${customInstructions}"\nSi ces instructions contiennent des URLs, cherche leur contenu sur le web.\n`;
    }

    if (hasFiles) {
      promptText += `\nANALYSE LES FICHIERS JOINTS pour extraire les faits clés.\n`;
    } else {
      promptText += `\nUtilise Google Search pour trouver des infos à jour si le sujet concerne une actualité ou un lien.\n`;
    }

    promptText += `
      STRUCTURE DU POST :
      1. Accroche (Hook) percutante
      2. Développement (Corps aéré)
      3. Call to Action (CTA) clair
      4. Hashtags pertinents
    `;

    const parts: any[] = [{ text: promptText }];
    files.forEach(file => {
      parts.push({
        inlineData: { mimeType: file.mimeType, data: file.data }
      });
    });

    const requestConfig: any = {
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        systemInstruction: systemInstruction,
        tools: [{ googleSearch: {} }], 
      },
    };

    const response = await ai.models.generateContent(requestConfig);
    return processResponse(response);

  } catch (error) {
    console.error("Erreur génération:", error);
    throw new Error("Impossible de générer le post.");
  }
};

// Nouvelle fonction pour itérer sur un post existant
export const refinePost = async (
    currentContent: string,
    instruction: string,
    memory?: { stylePreferences: string; antiPatterns: string }
): Promise<GeneratedPost> => {
    try {
        let systemInstruction = SYSTEM_INSTRUCTION_BASE;
        systemInstruction += `\nTon but est de modifier un post existant en suivant scrupuleusement les consignes de l'utilisateur.\n`;
        
        if (memory?.stylePreferences) systemInstruction += `Rappel style: ${memory.stylePreferences}\n`;
        
        const promptText = `
            POST ORIGINAL :
            """
            ${currentContent}
            """

            DEMANDE DE MODIFICATION :
            "${instruction}"

            Réécris le post en intégrant la modification. Conserve ce qui n'a pas besoin d'être changé.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: { parts: [{ text: promptText }] },
            config: {
                systemInstruction: systemInstruction,
                tools: [{ googleSearch: {} }] // Gardé au cas où l'itération demande de chercher une info
            }
        });

        return processResponse(response);
    } catch (error) {
        throw new Error("Impossible de modifier le post.");
    }
}

const processResponse = (response: any): GeneratedPost => {
    const text = response.text || "Erreur de génération.";
    const candidates = response.candidates;
    const groundingChunks = candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const sources = groundingChunks
      .map((chunk: any) => chunk.web)
      .filter((web: any) => web && web.uri && web.title)
      .map((web: any) => ({
        title: web.title,
        uri: web.uri
      }));

    const uniqueSources = sources.filter((v: any, i: number, a: any[]) => a.findIndex((t: any) => (t.uri === v.uri)) === i);

    return {
      content: text,
      sources: uniqueSources
    };
}