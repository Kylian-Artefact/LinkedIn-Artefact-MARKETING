import React, { useState, useEffect } from 'react';
import { X, Save, Sheet, Mail, User, Briefcase, AtSign, BrainCircuit, AlertTriangle, CheckCircle, Linkedin, Zap, Link } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: AppSettings) => void;
  initialSettings: AppSettings;
  initialTab?: 'profile' | 'automation' | 'memory';
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({ isOpen, onClose, onSave, initialSettings, initialTab = 'profile' }) => {
  // Automation State
  const [sheetUrl, setSheetUrl] = useState(initialSettings.sheetUrl);
  const [emailRecipient, setEmailRecipient] = useState(initialSettings.emailRecipient);
  const [webhookUrl, setWebhookUrl] = useState(initialSettings.webhookUrl || '');
  
  // Profile State
  const [userName, setUserName] = useState(initialSettings.userName || '');
  const [userEmail, setUserEmail] = useState(initialSettings.userEmail || '');
  const [userJobTitle, setUserJobTitle] = useState(initialSettings.userJobTitle || '');
  const [linkedinProfileUrl, setLinkedinProfileUrl] = useState(initialSettings.linkedinProfileUrl || '');

  // Memory State
  const [stylePreferences, setStylePreferences] = useState(initialSettings.stylePreferences || '');
  const [antiPatterns, setAntiPatterns] = useState(initialSettings.antiPatterns || '');
  const [linkedinExamples, setLinkedinExamples] = useState(initialSettings.linkedinExamples || '');

  const [activeTab, setActiveTab] = useState<'profile' | 'automation' | 'memory'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setSheetUrl(initialSettings.sheetUrl);
      setEmailRecipient(initialSettings.emailRecipient);
      setWebhookUrl(initialSettings.webhookUrl || '');
      setUserName(initialSettings.userName);
      setUserEmail(initialSettings.userEmail);
      setUserJobTitle(initialSettings.userJobTitle);
      setLinkedinProfileUrl(initialSettings.linkedinProfileUrl || '');
      setStylePreferences(initialSettings.stylePreferences || '');
      setAntiPatterns(initialSettings.antiPatterns || '');
      setLinkedinExamples(initialSettings.linkedinExamples || '');
      setActiveTab(initialTab); // Reset tab when opening
    }
  }, [isOpen, initialSettings, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100]">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-semibold text-gray-900">
            {activeTab === 'profile' ? 'Connexion & Profil' : 'Paramètres & Configuration'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b border-gray-100">
            <button 
                onClick={() => setActiveTab('profile')}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'profile' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                Mon Profil
            </button>
            <button 
                onClick={() => setActiveTab('memory')}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'memory' ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                Style & IA
            </button>
            <button 
                onClick={() => setActiveTab('automation')}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'automation' ? 'text-green-600 border-b-2 border-green-600 bg-green-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
                Automatisation
            </button>
        </div>
        
        <div className="p-6 space-y-6 overflow-y-auto">
          {activeTab === 'profile' && (
            <div className="space-y-5 animate-fade-in">
                <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                        <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-blue-900">Identité Professionnelle</h4>
                        <p className="text-xs text-blue-700 mt-1">
                            Ces informations personnalisent l'interface et l'assistant.
                        </p>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" /> Nom complet
                    </label>
                    <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Ex: Jean Dupont"
                    className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-gray-400" /> Poste / Titre
                    </label>
                    <input
                    type="text"
                    value={userJobTitle}
                    onChange={(e) => setUserJobTitle(e.target.value)}
                    placeholder="Ex: Senior Data Consultant"
                    className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <AtSign className="w-4 h-4 text-gray-400" /> Email Professionnel
                    </label>
                    <input
                    type="email"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="jean.dupont@artefact.com"
                    className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>

                <div className="pt-4 border-t border-gray-100">
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Link className="w-4 h-4 text-[#0077b5]" /> URL Profil LinkedIn (pour le bouton "Connecté")
                    </label>
                    <input
                    type="url"
                    value={linkedinProfileUrl}
                    onChange={(e) => setLinkedinProfileUrl(e.target.value)}
                    placeholder="https://www.linkedin.com/in/jeandupont/"
                    className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-[#0077b5] outline-none"
                    />
                </div>
            </div>
          )}

          {activeTab === 'memory' && (
             <div className="space-y-5 animate-fade-in">
                <div className="bg-purple-50 p-4 rounded-lg flex items-start gap-3">
                    <div className="bg-purple-100 p-2 rounded-full">
                        <BrainCircuit className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-purple-900">Mémoire & Guide de Style</h4>
                        <p className="text-xs text-purple-700 mt-1">
                            Configurez l'IA pour qu'elle apprenne de vos habitudes et imite votre voix.
                        </p>
                    </div>
                </div>

                {/* LinkedIn History Section */}
                <div className="border border-indigo-100 bg-indigo-50/50 rounded-lg p-4">
                     <label className="block text-sm font-bold text-indigo-900 mb-2 flex items-center gap-2">
                        <Linkedin className="w-4 h-4 text-indigo-600" /> 
                        Vos Publications Passées (Base de Connaissance)
                    </label>
                    <p className="text-xs text-indigo-700 mb-2">
                        Collez ici le texte de vos 3 à 5 meilleures publications LinkedIn. L'IA analysera ce texte pour <strong>reproduire votre style d'écriture exact</strong> (ton, structure, émojis).
                    </p>
                    <textarea
                        value={linkedinExamples}
                        onChange={(e) => setLinkedinExamples(e.target.value)}
                        placeholder="Exemple Post 1 : ... 
Exemple Post 2 : ..."
                        className="w-full p-3 border border-indigo-200 rounded-md text-xs focus:ring-2 focus:ring-indigo-500 outline-none h-32 resize-none bg-white font-mono text-gray-600"
                    />
                </div>

                <div className="grid grid-cols-1 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-green-700 mb-1 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> DO's (Toujours faire)
                        </label>
                        <textarea
                            value={stylePreferences}
                            onChange={(e) => setStylePreferences(e.target.value)}
                            placeholder="Ex: Tutoyer, phrases courtes..."
                            className="w-full p-2 border border-gray-300 rounded-md text-xs focus:ring-2 focus:ring-green-500 outline-none h-20 resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-red-700 mb-1 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> DON'Ts (Jamais faire)
                        </label>
                        <textarea
                            value={antiPatterns}
                            onChange={(e) => setAntiPatterns(e.target.value)}
                            placeholder="Ex: Pas de jargon, pas de 'dans un monde'..."
                            className="w-full p-2 border border-gray-300 rounded-md text-xs focus:ring-2 focus:ring-red-500 outline-none h-20 resize-none"
                        />
                    </div>
                </div>
             </div>
          )}

          {activeTab === 'automation' && (
             <div className="space-y-5 animate-fade-in">
                <div className="bg-green-50 p-4 rounded-lg flex items-start gap-3">
                    <div className="bg-green-100 p-2 rounded-full">
                        <Sheet className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-green-900">Sources & Destinations</h4>
                        <p className="text-xs text-green-700 mt-1">
                            Connectez votre Google Sheet en entrée et configurez vos envois en sortie.
                        </p>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    Lien Google Sheet (Source Planning)
                    </label>
                    <input
                    type="text"
                    value={sheetUrl}
                    onChange={(e) => setSheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/.../pub?output=csv"
                    className="w-full p-2 border border-gray-300 rounded-md text-sm font-mono focus:ring-2 focus:ring-green-500 outline-none"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                    Dans votre Sheet : Fichier {'>'} Partager {'>'} Publier sur le web. Sélectionnez "Feuille 1" et format "CSV".
                    </p>
                </div>

                <div className="border-t border-gray-100 pt-4">
                     <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-600" /> Email destinataire (Validation)
                    </label>
                    <input
                    type="email"
                    value={emailRecipient}
                    onChange={(e) => setEmailRecipient(e.target.value)}
                    placeholder="manager@artefact.com"
                    className="w-full p-2 border border-gray-300 rounded-md text-sm"
                    />
                </div>

                <div className="border-t border-gray-100 pt-4">
                     <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-orange-600" /> Webhook d'automatisation (Zapier / Make)
                    </label>
                    <input
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://hooks.zapier.com/hooks/catch/..."
                    className="w-full p-2 border border-gray-300 rounded-md text-sm font-mono bg-orange-50 focus:ring-2 focus:ring-orange-500 outline-none"
                    />
                    <p className="text-xs text-gray-500 mt-2">
                    L'URL où sera envoyé le contenu généré en méthode POST (JSON) lors du clic sur "Envoyer vers Automation".
                    </p>
                </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-gray-50 flex justify-end border-t border-gray-200">
          <button
            onClick={() => {
              onSave({ 
                  sheetUrl, 
                  emailRecipient,
                  webhookUrl,
                  userName,
                  userEmail,
                  userJobTitle,
                  linkedinProfileUrl,
                  stylePreferences,
                  antiPatterns,
                  linkedinExamples
                });
              onClose();
            }}
            className="flex items-center gap-2 bg-gray-900 text-white px-6 py-2 rounded-lg hover:bg-black transition-colors text-sm font-medium shadow-md"
          >
            <Save className="w-4 h-4" /> Enregistrer les modifications
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsDialog;