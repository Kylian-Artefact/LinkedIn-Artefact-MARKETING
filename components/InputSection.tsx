import React, { useState, useRef } from 'react';
import { Tone, Length, PostFramework, ContentType, UploadedFile, CalendarEntry, Language } from '../types';
import { Sparkles, Loader2, LayoutTemplate, FileText, Upload, X, File, Image as ImageIcon, Sheet, Calendar as CalendarIcon, Play, CheckCircle2, AlignLeft, Globe } from 'lucide-react';

interface InputSectionProps {
  onGenerate: (topic: string, tone: Tone, length: Length, framework: PostFramework, contentType: ContentType, language: Language, files: UploadedFile[], sheetContext?: string, customInstructions?: string) => void;
  isLoading: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({ onGenerate, isLoading }) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'calendar'>('manual');
  
  // Manual State
  const [topic, setTopic] = useState('');
  const [customInstructions, setCustomInstructions] = useState('');
  const [tone, setTone] = useState<Tone>(Tone.PREMIUM);
  const [length, setLength] = useState<Length>(Length.MEDIUM);
  const [framework, setFramework] = useState<PostFramework>(PostFramework.AIDA);
  const [contentType, setContentType] = useState<ContentType>(ContentType.ARTICLE);
  const [language, setLanguage] = useState<Language>(Language.FRENCH);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  
  // Calendar State
  const [calendarEntries, setCalendarEntries] = useState<CalendarEntry[]>([]);
  const [isSheetConnected, setIsSheetConnected] = useState(false);
  const [csvInput, setCsvInput] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- File Handling ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      newFiles.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          const base64Data = base64String.split(',')[1];
          setFiles(prev => [...prev, { name: file.name, mimeType: file.type, data: base64Data }]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('image')) return <ImageIcon className="w-4 h-4 text-purple-600" />;
    if (mimeType.includes('pdf')) return <FileText className="w-4 h-4 text-red-600" />;
    return <File className="w-4 h-4 text-gray-600" />;
  };

  // --- Calendar Logic ---
  const loadDemoData = () => {
    const demoData: CalendarEntry[] = [
      { id: '1', date: '2023-10-24', topic: 'Lancement offre GenAI Consulting', contentType: ContentType.THOUGHT_LEADERSHIP, status: 'pending' },
      { id: '2', date: '2023-10-26', topic: 'Webinar: Data Governance 2.0', contentType: ContentType.EVENT, status: 'pending' },
      { id: '3', date: '2023-10-30', topic: 'Article: Pourquoi le Data Mesh échoue ?', contentType: ContentType.ARTICLE, status: 'pending' },
    ];
    setCalendarEntries(demoData);
    setIsSheetConnected(true);
  };

  const parseCSV = () => {
    if (!csvInput.trim()) return;
    // Simple CSV parser logic (assuming Date, Topic, Type order)
    const lines = csvInput.split('\n');
    const entries: CalendarEntry[] = lines.map((line, idx) => {
        const cols = line.split(','); // Very basic split, assume no commas in content for demo
        return {
            id: `csv-${idx}`,
            date: cols[0] || 'TBD',
            topic: cols[1] || 'Sujet manquant',
            contentType: ContentType.ARTICLE, // Default
            status: 'pending' as const
        };
    }).filter(e => e.topic.length > 2);
    setCalendarEntries(entries);
    setIsSheetConnected(true);
  };

  const handleCalendarGenerate = (entry: CalendarEntry) => {
    // Populate the manual fields with calendar data and trigger generation
    setTopic(entry.topic);
    setContentType(entry.contentType);
    
    const updatedEntries = calendarEntries.map(e => 
        e.id === entry.id ? { ...e, status: 'generated' as const } : e
    );
    setCalendarEntries(updatedEntries);
    
    // Trigger generation with context from sheet if available
    onGenerate(entry.topic, tone, length, framework, entry.contentType, language, [], entry.context, undefined);
  };

  // --- Main Submit ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim() || files.length > 0 || customInstructions.trim()) {
      onGenerate(topic, tone, length, framework, contentType, language, files, undefined, customInstructions);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        <button 
          onClick={() => setActiveTab('manual')}
          className={`flex-1 py-4 px-6 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'manual' 
            ? 'bg-white text-gray-900 border-t-2 border-t-black' 
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
          }`}
        >
          <Sparkles className="w-4 h-4" /> Mode Création
        </button>
        <button 
          onClick={() => setActiveTab('calendar')}
          className={`flex-1 py-4 px-6 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'calendar' 
            ? 'bg-white text-gray-900 border-t-2 border-t-black' 
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
          }`}
        >
          <Sheet className="w-4 h-4" /> Import Manuel
        </button>
      </div>
      
      {/* CONTENT: MANUAL MODE */}
      {activeTab === 'manual' && (
        <div className="p-6 space-y-6 animate-fade-in">
             <div className="bg-gray-900 -mx-6 -mt-6 p-6 border-b border-gray-800 text-white mb-6 flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                  Brief Créatif
                  </h2>
                  <p className="text-gray-400 text-sm mt-1">
                  Définissez le contexte ou importez vos documents sources.
                  </p>
                </div>
                {/* Language Toggle */}
                 <div className="bg-gray-800 p-1 rounded-lg inline-flex ml-4">
                    <button
                        onClick={() => setLanguage(Language.FRENCH)}
                        className={`flex items-center gap-1 px-3 py-1 text-[10px] font-bold rounded-md transition-all ${language === Language.FRENCH ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-white'}`}
                    >
                        FR 🇫🇷
                    </button>
                    <button
                        onClick={() => setLanguage(Language.ENGLISH)}
                        className={`flex items-center gap-1 px-3 py-1 text-[10px] font-bold rounded-md transition-all ${language === Language.ENGLISH ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-white'}`}
                    >
                        EN 🇬🇧
                    </button>
                 </div>
            </div>

            {/* Topic Input */}
            <div>
            <label htmlFor="topic" className="block text-sm font-bold text-gray-800 mb-2">
                Sujet ou Titre de la publication
            </label>
            <textarea
                id="topic"
                rows={2}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-sm resize-none"
                placeholder="Ex: Lancement de notre nouveau livre blanc sur la GenAI..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={isLoading}
            />
            </div>

            {/* Custom Instructions / Raw Text Input */}
            <div>
                <label htmlFor="instructions" className="block text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                    <AlignLeft className="w-4 h-4" /> Instructions Spécifiques / Texte Brut
                </label>
                <textarea
                    id="instructions"
                    rows={4}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all text-sm resize-none placeholder-gray-400"
                    placeholder="Collez ici votre brouillon, des chiffres clés, ou des directives précises (Ex: 'Mentionner le partenariat avec Google', 'Insister sur les économies de coûts')..."
                    value={customInstructions}
                    onChange={(e) => setCustomInstructions(e.target.value)}
                    disabled={isLoading}
                />
            </div>

            {/* Content Type & Framework Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Type de contenu</label>
                    <select
                    value={contentType}
                    onChange={(e) => setContentType(e.target.value as ContentType)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-md text-sm font-medium text-gray-900 focus:ring-1 focus:ring-gray-900"
                    disabled={isLoading}
                    >
                    {Object.values(ContentType).map((t) => (
                        <option key={t} value={t}>{t}</option>
                    ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
                    <LayoutTemplate className="w-3 h-3" /> Framework
                    </label>
                    <select
                    value={framework}
                    onChange={(e) => setFramework(e.target.value as PostFramework)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-md text-sm font-medium text-gray-900 focus:ring-1 focus:ring-gray-900"
                    disabled={isLoading}
                    >
                    {Object.values(PostFramework).map((f) => (
                        <option key={f} value={f}>{f}</option>
                    ))}
                    </select>
                </div>
            </div>

            {/* File Upload Section */}
            <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">
                Documents sources (PDF, Images, Briefs)
            </label>
            
            <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:bg-gray-50 transition-colors cursor-pointer flex flex-col items-center justify-center text-center"
            >
                <input 
                type="file" 
                multiple 
                accept="image/*,application/pdf,text/plain"
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                />
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                <p className="text-sm font-medium text-gray-700">Cliquez pour ajouter des fichiers</p>
                <p className="text-xs text-gray-500">PDF, PNG, JPG supportés par Gemini Vision</p>
            </div>

            {/* File List */}
            {files.length > 0 && (
                <div className="mt-3 space-y-2">
                {files.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200">
                        <div className="flex items-center gap-2 overflow-hidden">
                            {getFileIcon(file.mimeType)}
                            <span className="text-xs text-gray-700 font-medium truncate max-w-[200px]">{file.name}</span>
                        </div>
                        <button onClick={() => removeFile(idx)} className="text-gray-400 hover:text-red-500">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                ))}
                </div>
            )}
            </div>

            {/* Tone & Length */}
            <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Ton</label>
                <select
                value={tone}
                onChange={(e) => setTone(e.target.value as Tone)}
                className="w-full text-sm border-gray-200 rounded-md"
                >
                {Object.values(Tone).map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Longueur</label>
                <select
                value={length}
                onChange={(e) => setLength(e.target.value as Length)}
                className="w-full text-sm border-gray-200 rounded-md"
                >
                {Object.values(Length).map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
            </div>
            </div>

            <button
                onClick={handleSubmit}
                disabled={isLoading || (!topic.trim() && files.length === 0 && !customInstructions.trim())}
                className={`w-full py-4 px-4 rounded-lg shadow-lg text-sm font-bold text-white transition-all transform hover:scale-[1.01] ${
                isLoading || (!topic.trim() && files.length === 0 && !customInstructions.trim()) 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-gray-900 to-gray-800 hover:from-black hover:to-gray-900'
                }`}
            >
                {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin h-5 w-5" />
                    Analyse des documents & Rédaction...
                </span>
                ) : (
                'Générer la publication Premium'
                )}
            </button>
        </div>
      )}

      {/* CONTENT: CALENDAR MODE (MANUAL CSV PASTE) */}
      {activeTab === 'calendar' && (
          <div className="p-6 h-full flex flex-col animate-fade-in">
              {!isSheetConnected ? (
                  <div className="flex flex-col items-center justify-center py-10 space-y-6">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                          <Sheet className="w-8 h-8 text-green-700" />
                      </div>
                      <div className="text-center max-w-sm">
                          <h3 className="text-lg font-bold text-gray-900">Import CSV Manuel</h3>
                          <p className="text-gray-500 text-sm mt-2">
                              Pour une connexion automatique quotidienne, utilisez l'icône paramètres en haut à droite. Ici, vous pouvez coller du CSV manuellement.
                          </p>
                      </div>
                      
                      <div className="w-full space-y-3">
                        <textarea 
                            value={csvInput}
                            onChange={(e) => setCsvInput(e.target.value)}
                            placeholder="Collez ici vos données CSV (Format: Date, Sujet, Type)..."
                            className="w-full text-xs p-3 border border-gray-300 rounded-md h-24 font-mono"
                        />
                         <button 
                            onClick={parseCSV}
                            disabled={!csvInput.trim()}
                            className="w-full py-2 bg-gray-800 text-white rounded-md text-sm font-medium hover:bg-gray-900 disabled:opacity-50"
                         >
                            Importer les données
                         </button>
                      </div>

                      <div className="relative w-full flex items-center justify-center">
                          <div className="border-t border-gray-200 w-full absolute"></div>
                          <span className="bg-white px-3 relative text-xs text-gray-400">OU</span>
                      </div>
                      
                      <button 
                        onClick={loadDemoData}
                        className="text-indigo-600 font-medium text-sm hover:underline"
                      >
                          Charger des données de démo Artefact
                      </button>
                  </div>
              ) : (
                  <div className="flex flex-col h-full">
                      <div className="flex justify-between items-center mb-6">
                          <div>
                              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                  Calendrier Éditorial
                              </h3>
                              <p className="text-xs text-gray-500">Connecté à "Artefact_Q4_Content_Plan"</p>
                          </div>
                          <button 
                            onClick={() => { setIsSheetConnected(false); setCalendarEntries([]); }}
                            className="text-xs text-red-500 hover:underline"
                          >
                              Déconnecter
                          </button>
                      </div>

                      <div className="flex-grow overflow-auto pr-2 space-y-3">
                          {calendarEntries.map((entry) => (
                              <div 
                                key={entry.id} 
                                className={`p-4 border rounded-lg transition-all ${
                                    entry.status === 'generated' 
                                    ? 'bg-green-50 border-green-200 opacity-75' 
                                    : 'bg-white border-gray-200 hover:border-gray-400 hover:shadow-md'
                                }`}
                              >
                                  <div className="flex justify-between items-start">
                                      <div className="flex-1">
                                          <div className="flex items-center gap-2 mb-1">
                                              <span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600 flex items-center gap-1">
                                                  <CalendarIcon className="w-3 h-3" /> {entry.date}
                                              </span>
                                              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                                                  {entry.contentType.split('/')[0]}
                                              </span>
                                          </div>
                                          <h4 className="font-semibold text-gray-900">{entry.topic}</h4>
                                      </div>
                                      
                                      <button 
                                        onClick={() => handleCalendarGenerate(entry)}
                                        disabled={isLoading}
                                        className={`ml-4 p-2 rounded-full shadow-sm transition-all ${
                                            entry.status === 'generated'
                                            ? 'bg-green-100 text-green-700 cursor-default'
                                            : 'bg-gray-900 text-white hover:bg-black hover:scale-110'
                                        }`}
                                      >
                                          {isLoading && topic === entry.topic ? (
                                              <Loader2 className="w-4 h-4 animate-spin" />
                                          ) : entry.status === 'generated' ? (
                                              <CheckCircle2 className="w-4 h-4" />
                                          ) : (
                                              <Play className="w-4 h-4 fill-current" />
                                          )}
                                      </button>
                                  </div>
                              </div>
                          ))}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-gray-100 text-center">
                          <p className="text-xs text-gray-400">
                              Cliquez sur le bouton "Play" pour générer un brouillon basé sur la ligne du fichier.
                          </p>
                      </div>
                  </div>
              )}
          </div>
      )}
    </div>
  );
};

export default InputSection;