import { CalendarEntry, ContentType } from '../types';

// Helper pour transformer les URLs classiques en URLs d'export CSV
const normalizeSheetUrl = (url: string): string => {
    if (!url) return '';
    
    // Si c'est déjà un lien d'export CSV explicite
    if (url.includes('output=csv') || url.includes('format=csv')) {
        return url;
    }
    
    // Extraction ID et GID pour les URLs d'édition standard
    // Ex: https://docs.google.com/spreadsheets/d/1BxiMVs.../edit#gid=12345
    const matchId = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    const matchGid = url.match(/[#&?]gid=([0-9]+)/);

    if (matchId && matchId[1]) {
        const id = matchId[1];
        const gid = matchGid ? matchGid[1] : '0';
        // Le format /export?format=csv supporte souvent mieux les appels CORS que /edit
        return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
    }

    return url;
};

export const fetchSheetData = async (rawUrl: string): Promise<CalendarEntry[]> => {
  const csvUrl = normalizeSheetUrl(rawUrl);

  try {
    const response = await fetch(csvUrl, {
        cache: 'no-store' // Évite le cache navigateur pour avoir les données fraîches
    });
    
    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }
    
    const text = await response.text();
    
    // Si Google renvoie du HTML (page de login), c'est que le fichier n'est pas public
    if (text.trim().startsWith('<!DOCTYPE html') || text.includes('<html')) {
        throw new Error("L'URL renvoie une page HTML au lieu d'un CSV. Assurez-vous que :\n1. Le fichier est partagé 'Tous les utilisateurs disposant du lien'\n2. OU que vous utilisez le lien 'Publier sur le web' (Fichier > Partager > Publier sur le web).");
    }

    const rows = text.split('\n').slice(1); // On saute l'en-tête

    return rows.map((row, index) => {
      // Regex pour parser le CSV en respectant les guillemets (si une cellule contient une virgule)
      const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); 
      
      const clean = (str: string | undefined) => str ? str.replace(/^"|"$/g, '').replace(/""/g, '"').trim() : '';

      // On suppose l'ordre des colonnes : Date, Type, Sujet, Contexte
      const rawDate = clean(cols[0]);
      const rawType = clean(cols[1]);
      const topic = clean(cols[2]);
      const context = clean(cols[3]);

      // Mapping du Type
      let contentType = ContentType.ARTICLE;
      const t = rawType.toLowerCase();
      if (t.includes('event') || t.includes('webinar')) contentType = ContentType.EVENT;
      else if (t.includes('presse') || t.includes('corp')) contentType = ContentType.PRESS_RELEASE;
      else if (t.includes('expert') || t.includes('lead')) contentType = ContentType.THOUGHT_LEADERSHIP;
      else if (t.includes('vie') || t.includes('culture') || t.includes('rh')) contentType = ContentType.INTERNAL_LIFE;
      else if (t.includes('cas') || t.includes('client')) contentType = ContentType.CASE_STUDY;

      return {
        id: `sheet-${index}`,
        date: rawDate,
        topic: topic || 'Sujet manquant',
        contentType: contentType,
        context: context || '',
        status: 'pending' as const
      };
    }).filter(row => row.date && row.topic && row.topic !== 'Sujet manquant');

  } catch (error: any) {
    console.warn("Sheet Error:", error);
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
         throw new Error("Erreur réseau ou CORS. Google bloque l'accès direct.\nSolution : Dans votre Sheet, allez dans Fichier > Partager > Publier sur le web > Choisir 'CSV' > Copier ce lien spécifique.");
    }
    throw new Error(error.message || "Impossible de lire le Google Sheet.");
  }
};

export const getTodaysEntry = (entries: CalendarEntry[]): CalendarEntry | undefined => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  
  return entries.find(e => {
      if (!e.date) return false;
      // Support YYYY-MM-DD
      if (e.date === today) return true;
      
      // Support DD/MM/YYYY
      if (e.date.includes('/')) {
          const parts = e.date.split('/');
          if (parts.length === 3) {
             // Conversion DD/MM/YYYY -> YYYY-MM-DD
             const iso = `${parts[2]}-${parts[1].padStart(2,'0')}-${parts[0].padStart(2,'0')}`;
             return iso === today;
          }
      }
      return false;
  });
};