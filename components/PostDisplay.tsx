import React, { useState, useEffect } from 'react';
import { GeneratedPost } from '../types';
import { Copy, Check, ExternalLink, ThumbsUp, MessageSquare, Share2, Mail, Edit2, Save, X, Sparkles, Send, Zap, ArrowUpRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface UserProfilePreview {
    name?: string;
    title?: string;
}

interface PostDisplayProps {
  post: GeneratedPost;
  emailRecipient?: string;
  webhookUrl?: string; // Add webhook url prop
  topic?: string;
  userProfile?: UserProfilePreview;
  onUpdate: (newContent: string) => void;
  onRefine: (instruction: string) => void;
  isRefining: boolean;
}

const PostDisplay: React.FC<PostDisplayProps> = ({ post, emailRecipient, webhookUrl, topic, userProfile, onUpdate, onRefine, isRefining }) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editableContent, setEditableContent] = useState(post.content);
  const [refinementInput, setRefinementInput] = useState('');
  const [isSendingWebhook, setIsSendingWebhook] = useState(false);
  const [webhookSuccess, setWebhookSuccess] = useState<boolean | null>(null);

  // Sync state when post changes (e.g. selected from history)
  useEffect(() => {
    setEditableContent(post.content);
    setIsEditing(false); 
    setRefinementInput('');
    setWebhookSuccess(null);
  }, [post.content]);

  // Defaults if no profile set
  const displayName = userProfile?.name || "Votre Nom";
  const displayTitle = userProfile?.title || "Expert en votre domaine";
  const initials = displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  const handleCopy = () => {
    navigator.clipboard.writeText(post.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMailTo = () => {
    const subject = encodeURIComponent(`[Post LinkedIn] ${topic || 'Brouillon'}`);
    const body = encodeURIComponent(
`Bonjour,

Voici une proposition de post LinkedIn générée par Artefact Social Studio.

---
${post.content}
---

Sources utilisées :
${post.sources.map(s => `- ${s.title || 'Source'}: ${s.uri}`).join('\n')}

Cordialement,
${displayName}`
    );
    window.open(`mailto:${emailRecipient || ''}?subject=${subject}&body=${body}`, '_blank');
  };

  const handleSendToWebhook = async () => {
    if (!webhookUrl) {
        alert("Veuillez configurer une URL de Webhook (Zapier/Make) dans les paramètres d'automatisation.");
        return;
    }

    setIsSendingWebhook(true);
    try {
        await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                topic,
                content: post.content,
                author: displayName,
                date: new Date().toISOString(),
                sources: post.sources
            })
        });
        setWebhookSuccess(true);
        setTimeout(() => setWebhookSuccess(null), 3000);
    } catch (e) {
        console.error("Webhook error", e);
        setWebhookSuccess(false);
        // Note: CORS might block this in pure frontend, but many automation tools support NO-CORS or simple POST
        alert("Envoi déclenché (Note: Si vous ne voyez pas de succès, vérifiez les réglages CORS de votre Webhook).");
    } finally {
        setIsSendingWebhook(false);
    }
  };

  const saveEdit = () => {
    onUpdate(editableContent);
    setIsEditing(false);
  };

  const cancelEdit = () => {
    setEditableContent(post.content);
    setIsEditing(false);
  };

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (refinementInput.trim()) {
        onRefine(refinementInput);
        setRefinementInput('');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
         <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Résultat Généré</h3>
         <div className="flex flex-wrap gap-2">
             {isEditing ? (
                 <>
                    <button
                        onClick={cancelEdit}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-full transition-colors"
                    >
                        <X className="w-4 h-4" /> Annuler
                    </button>
                    <button
                        onClick={saveEdit}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-full transition-colors shadow-sm"
                    >
                        <Save className="w-4 h-4" /> Enregistrer
                    </button>
                 </>
             ) : (
                 <>
                    <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-full transition-colors"
                        title="Modifier le texte"
                    >
                        <Edit2 className="w-4 h-4" /> Modifier
                    </button>
                    
                    {/* Automation Buttons */}
                    <button
                        onClick={handleMailTo}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-full transition-colors"
                        title="Ouvrir dans votre client mail"
                    >
                        <Mail className="w-4 h-4 text-blue-500" />
                        Email
                    </button>
                    
                    {webhookUrl && (
                        <button
                            onClick={handleSendToWebhook}
                            disabled={isSendingWebhook}
                            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium border rounded-full transition-colors ${
                                webhookSuccess === true 
                                ? 'bg-green-100 text-green-700 border-green-200' 
                                : 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100'
                            }`}
                            title="Envoyer vers Zapier/Make"
                        >
                            {isSendingWebhook ? <Zap className="w-4 h-4 animate-pulse" /> : webhookSuccess ? <Check className="w-4 h-4" /> : <Zap className="w-4 h-4" />}
                            {webhookSuccess ? 'Envoyé !' : 'Automatiser'}
                        </button>
                    )}

                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-linkedin-600 bg-linkedin-50 hover:bg-linkedin-100 rounded-full transition-colors"
                    >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Copié' : 'Copier'}
                    </button>
                 </>
             )}
         </div>
      </div>

      {/* Post Preview Card */}
      <div className={`bg-white rounded-xl shadow-sm border overflow-hidden transition-all ${isEditing ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200'} ${isRefining ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className="p-6">
            <div className="flex gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-inner">
                    {initials}
                </div>
                <div>
                    <div className="font-semibold text-gray-900">{displayName}</div>
                    <div className="text-xs text-gray-500">{displayTitle} • 1j • <span className="text-gray-400">🌐</span></div>
                </div>
            </div>

            <div className="text-gray-900 text-sm whitespace-pre-wrap leading-relaxed font-sans min-h-[200px]">
                 {isEditing ? (
                     <textarea
                        value={editableContent}
                        onChange={(e) => setEditableContent(e.target.value)}
                        className="w-full h-[500px] p-4 border border-gray-200 rounded-lg focus:ring-0 focus:outline-none font-sans text-sm resize-none bg-gray-50"
                        placeholder="Editez votre post ici..."
                        autoFocus
                     />
                 ) : (
                    <ReactMarkdown 
                        components={{
                            p: ({node, ...props}) => <p className="mb-4" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-4" {...props} />,
                            li: ({node, ...props}) => <li className="mb-1" {...props} />,
                            strong: ({node, ...props}) => <span className="font-bold" {...props} />,
                        }}
                    >
                        {post.content}
                    </ReactMarkdown>
                 )}
            </div>

            {/* Fake Engagement Bar */}
            {!isEditing && (
                <div className="mt-4 pt-2 border-t border-gray-100 flex items-center justify-between text-gray-500">
                    <div className="flex items-center gap-1 text-xs">
                        <div className="flex -space-x-1">
                            <div className="w-4 h-4 rounded-full bg-blue-100 flex items-center justify-center z-10 border border-white">👍</div>
                            <div className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center z-0 border border-white">❤️</div>
                            <div className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center z-0 border border-white">💡</div>
                        </div>
                        <span>42</span>
                    </div>
                    <div className="text-xs">
                        <span>8 commentaires</span> • <span>2 repartages</span>
                    </div>
                </div>
            )}
            
            {!isEditing && (
                <div className="mt-2 pt-2 border-t border-gray-200 flex justify-between">
                    <button className="flex items-center justify-center gap-2 px-2 py-3 rounded hover:bg-gray-100 flex-1 text-gray-600 font-semibold text-sm transition-colors">
                        <ThumbsUp className="w-5 h-5 transform scale-x-[-1]" /> J'aime
                    </button>
                    <button className="flex items-center justify-center gap-2 px-2 py-3 rounded hover:bg-gray-100 flex-1 text-gray-600 font-semibold text-sm transition-colors">
                        <MessageSquare className="w-5 h-5" /> Commenter
                    </button>
                    <button className="flex items-center justify-center gap-2 px-2 py-3 rounded hover:bg-gray-100 flex-1 text-gray-600 font-semibold text-sm transition-colors">
                        <Share2 className="w-5 h-5" /> Republier
                    </button>
                </div>
            )}
        </div>
      </div>

      {/* Refinement / Continuation Section */}
      {!isEditing && (
        <div className="bg-gray-900 p-4 rounded-xl shadow-lg border border-gray-800">
            <h4 className="text-white text-sm font-bold mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                Affiner avec l'IA
            </h4>
            <p className="text-gray-400 text-xs mb-3">
                Demandez des modifications, un changement de ton, ou d'ajouter une information (l'IA continuera de travailler sur le post ci-dessus).
            </p>
            <form onSubmit={handleRefineSubmit} className="relative">
                <input 
                    type="text" 
                    value={refinementInput}
                    onChange={(e) => setRefinementInput(e.target.value)}
                    placeholder="Ex: Rends le ton plus enthousiaste, ajoute un exemple, raccourcis l'intro..."
                    className="w-full bg-gray-800 text-white border border-gray-700 rounded-lg py-3 pl-4 pr-12 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm placeholder-gray-500"
                    disabled={isRefining}
                />
                <button 
                    type="submit"
                    disabled={!refinementInput.trim() || isRefining}
                    className="absolute right-2 top-2 p-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
                >
                    <Send className="w-4 h-4" />
                </button>
            </form>
            {isRefining && (
                <div className="text-blue-400 text-xs mt-2 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                    L'IA retravaille votre publication...
                </div>
            )}
        </div>
      )}

      {/* Sources Card */}
      {post.sources.length > 0 && !isEditing && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <ExternalLink className="w-4 h-4" />
            Sources analysées (Web & Liens)
          </h4>
          <ul className="space-y-3">
            {post.sources.map((source, index) => (
              <li key={index} className="text-sm">
                <a 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 text-linkedin-600 hover:underline hover:text-linkedin-800 transition-colors"
                >
                  <span className="mt-0.5">•</span>
                  <span>{source.title || source.uri}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PostDisplay;