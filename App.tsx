import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import InputSection from './components/InputSection';
import PostDisplay from './components/PostDisplay';
import SettingsDialog from './components/SettingsDialog';
import Sidebar from './components/Sidebar';
import { generateLinkedInPost, refinePost } from './services/geminiService';
import { fetchSheetData, getTodaysEntry } from './services/sheetService';
import { Tone, Length, PostFramework, ContentType, UploadedFile, GeneratedPost, AppSettings, CalendarEntry, Language, HistoryItem } from './types';
import { AlertCircle, Calendar, ArrowRight, Loader2, Menu } from 'lucide-react';

const App: React.FC = () => {
  // State principal
  const [generatedPost, setGeneratedPost] = useState<GeneratedPost | null>(null);
  const [loading, setLoading] = useState(false);
  const [refining, setRefining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // History State
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('artefact_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Default open on desktop
  
  // State Settings & Automation
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState<'profile' | 'automation' | 'memory'>('profile');

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('artefact_settings');
    const parsed = saved ? JSON.parse(saved) : {};
    return { 
        sheetUrl: parsed.sheetUrl || '', 
        emailRecipient: parsed.emailRecipient || '',
        webhookUrl: parsed.webhookUrl || '',
        userName: parsed.userName || '',
        userEmail: parsed.userEmail || '',
        userJobTitle: parsed.userJobTitle || '',
        linkedinProfileUrl: parsed.linkedinProfileUrl || '',
        stylePreferences: parsed.stylePreferences || '',
        antiPatterns: parsed.antiPatterns || '',
        linkedinExamples: parsed.linkedinExamples || '',
        isGmailConnected: parsed.isGmailConnected || false,
        isLinkedinConnected: parsed.isLinkedinConnected || false
    };
  });

  const [todaysEntry, setTodaysEntry] = useState<CalendarEntry | null>(null);
  const [isCheckingSheet, setIsCheckingSheet] = useState(false);

  // Sync History to LocalStorage
  useEffect(() => {
    localStorage.setItem('artefact_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if (settings.sheetUrl) {
      checkTodaySchedule();
    }
  }, [settings.sheetUrl]);

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('artefact_settings', JSON.stringify(newSettings));
  };

  const checkTodaySchedule = async () => {
    setIsCheckingSheet(true);
    try {
      const data = await fetchSheetData(settings.sheetUrl);
      const today = getTodaysEntry(data);
      if (today) {
        setTodaysEntry(today);
      } else {
        setTodaysEntry(null);
      }
    } catch (e) {
      console.error("Erreur sync sheet:", e);
    } finally {
      setIsCheckingSheet(false);
    }
  };

  // --- SHORTCUT HANDLERS ---
  const handleOpenAutomationSettings = () => {
    setActiveSettingsTab('automation');
    setIsSettingsOpen(true);
  };

  const handleConnectLinkedin = () => {
     // Toggle connection state
     const newStatus = !settings.isLinkedinConnected;
     const newSettings = { ...settings, isLinkedinConnected: newStatus };
     setSettings(newSettings);
     localStorage.setItem('artefact_settings', JSON.stringify(newSettings));
  };

  // --- GENERATION HANDLERS ---
  const handleGenerate = async (
    topic: string, 
    tone: Tone, 
    length: Length, 
    framework: PostFramework,
    contentType: ContentType,
    language: Language,
    files: UploadedFile[],
    sheetContext?: string,
    customInstructions?: string
  ) => {
    setLoading(true);
    setError(null);
    setGeneratedPost(null);

    // Get last 5 posts for continuous learning context
    const recentHistory = history.slice(0, 5);

    try {
      const result = await generateLinkedInPost(
        topic, 
        tone, 
        length, 
        framework, 
        contentType, 
        language,
        files, 
        sheetContext, 
        customInstructions,
        {
            stylePreferences: settings.stylePreferences,
            antiPatterns: settings.antiPatterns,
            linkedinExamples: settings.linkedinExamples
        },
        recentHistory
      );
      
      setGeneratedPost(result);

      // Save to History
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        topic: topic,
        post: result,
        tone: tone,
        contentType: contentType
      };
      
      setHistory(prev => [newHistoryItem, ...prev]);
      setCurrentHistoryId(newHistoryItem.id);

    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de la génération.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!generatedPost) return;
    setRefining(true);
    setError(null);

    try {
        const result = await refinePost(
            generatedPost.content,
            instruction,
            { stylePreferences: settings.stylePreferences, antiPatterns: settings.antiPatterns }
        );

        // Update current post
        setGeneratedPost(result);
        
        // Update history
        if (currentHistoryId) {
             setHistory(prev => prev.map(item => 
                item.id === currentHistoryId 
                ? { ...item, post: result } // Keep same ID, update content
                : item
            ));
        }

    } catch (err: any) {
        setError(err.message || "Erreur lors de l'affinement.");
    } finally {
        setRefining(false);
    }
  };

  const handleAutoGenerateToday = () => {
    if (todaysEntry) {
        handleGenerate(
            todaysEntry.topic,
            Tone.PREMIUM,
            Length.MEDIUM,
            PostFramework.AIDA,
            todaysEntry.contentType,
            Language.FRENCH, 
            [],
            todaysEntry.context
        );
    }
  };

  // --- HISTORY & UI HANDLERS ---
  const handlePostUpdate = (newContent: string) => {
    if (generatedPost) {
        const updatedPost = { ...generatedPost, content: newContent };
        setGeneratedPost(updatedPost);

        if (currentHistoryId) {
            setHistory(prev => prev.map(item => 
                item.id === currentHistoryId 
                ? { ...item, post: updatedPost }
                : item
            ));
        }
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setGeneratedPost(item.post);
    setCurrentHistoryId(item.id);
    setError(null);
  };

  const handleNewPost = () => {
    setGeneratedPost(null);
    setCurrentHistoryId(null);
    setError(null);
  };

  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentHistoryId === id) {
        handleNewPost();
    }
  };

  const handleRenameHistory = (id: string, newName: string) => {
    setHistory(prev => prev.map(item => 
        item.id === id ? { ...item, topic: newName } : item
    ));
  };

  const openProfile = () => {
    setActiveSettingsTab('profile');
    setIsSettingsOpen(true);
  };

  const openSettings = () => {
    setActiveSettingsTab('memory');
    setIsSettingsOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#f8f9fa] text-gray-900 overflow-hidden">
      <Header 
        onOpenSettings={openSettings} 
        onOpenProfile={openProfile}
        onConnectGmail={handleOpenAutomationSettings}
        onConnectLinkedin={handleConnectLinkedin}
        userSettings={settings}
      />
      
      <SettingsDialog 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        onSave={saveSettings}
        initialSettings={settings}
        initialTab={activeSettingsTab}
      />

      {/* Main Layout Area */}
      <div className="flex-grow flex h-[calc(100vh-80px)]">
          
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden fixed bottom-6 left-6 z-50 bg-gray-900 text-white p-3 rounded-full shadow-lg"
          >
             <Menu className="w-6 h-6" />
          </button>

          <Sidebar 
            history={history}
            onSelect={handleSelectHistory}
            onNew={handleNewPost}
            onDelete={handleDeleteHistory}
            onRename={handleRenameHistory}
            selectedId={currentHistoryId || undefined}
            isOpen={isSidebarOpen}
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          />

          <main className="flex-1 overflow-y-auto w-full relative">
             <div className="container mx-auto px-4 py-8 max-w-6xl">
                
                {/* Daily Automation Card */}
                {todaysEntry && !generatedPost && (
                    <div className="mb-8 bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-6 text-white shadow-xl animate-fade-in flex flex-col md:flex-row items-center justify-between gap-6 border border-gray-700">
                        <div className="flex items-start gap-4">
                            <div className="bg-green-500/20 p-3 rounded-lg border border-green-500/30">
                                <Calendar className="w-8 h-8 text-green-400" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="bg-green-500 text-black text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Planning du jour</span>
                                    <span className="text-gray-400 text-sm">{todaysEntry.date}</span>
                                </div>
                                <h2 className="text-xl font-bold mb-1">{todaysEntry.topic}</h2>
                                <p className="text-gray-400 text-sm line-clamp-1 opacity-80">
                                    Type: {todaysEntry.contentType} • Contexte détecté via Sheet
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={handleAutoGenerateToday}
                            disabled={loading}
                            className="whitespace-nowrap bg-white text-black px-6 py-3 rounded-lg font-bold text-sm hover:bg-gray-100 transition-transform hover:scale-105 flex items-center gap-2 shadow-lg"
                        >
                            {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                            Générer maintenant
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                
                {/* Left Column: Input */}
                <div className={`lg:col-span-5 space-y-6 ${generatedPost ? 'hidden lg:block' : ''}`}>
                    <div className="mb-2">
                        <h2 className="text-2xl font-bold text-gray-900">Studio de création</h2>
                        <p className="text-gray-500 text-sm mt-1">
                            Générez des contenus alignés avec la stratégie de marque Artefact.
                        </p>
                    </div>
                    
                    <InputSection onGenerate={handleGenerate} isLoading={loading} />
                    
                    {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start">
                        <AlertCircle className="h-5 w-5 text-red-500 mr-3 mt-0.5" />
                        <div>
                        <h3 className="text-sm font-medium text-red-800">Erreur</h3>
                        <div className="mt-1 text-sm text-red-700">{error}</div>
                        </div>
                    </div>
                    )}
                </div>

                {/* Right Column: Output */}
                <div className={`lg:col-span-7 ${!generatedPost ? 'hidden lg:block' : 'w-full'}`}>
                    {generatedPost ? (
                    <PostDisplay 
                        post={generatedPost} 
                        emailRecipient={settings.emailRecipient}
                        webhookUrl={settings.webhookUrl}
                        topic={currentHistoryId ? history.find(h => h.id === currentHistoryId)?.topic : (todaysEntry ? todaysEntry.topic : undefined)}
                        userProfile={{
                            name: settings.userName,
                            title: settings.userJobTitle
                        }}
                        onUpdate={handlePostUpdate}
                        onRefine={handleRefine}
                        isRefining={refining}
                    />
                    ) : (
                    <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-white p-8 text-center shadow-sm">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 relative">
                            <span className="text-4xl grayscale opacity-50 z-10">✨</span>
                            {isCheckingSheet && (
                                <div className="absolute inset-0 border-4 border-t-green-500 border-gray-200 rounded-full animate-spin"></div>
                            )}
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Espace de prévisualisation</h3>
                        <p className="max-w-md mx-auto text-gray-500 leading-relaxed mb-4">
                        {settings.sheetUrl 
                            ? "Connecté à votre calendrier. En attente de la date du jour..." 
                            : settings.userName 
                                ? `Bonjour ${settings.userName.split(' ')[0]}, lancez une création ou sélectionnez un post dans l'historique.`
                                : "Connectez-vous via l'icône profil pour personnaliser votre expérience."}
                        </p>
                    </div>
                    )}
                </div>
                </div>
             </div>
             
             {/* Footer inside Main to scroll with content */}
             <footer className="bg-white border-t border-gray-200 mt-auto">
                <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 text-center">
                    <p className="text-sm text-gray-400">
                        Artefact Social Studio &bull; Powered by Gemini 3 Flash &bull; Internal Use Only
                    </p>
                </div>
            </footer>
          </main>
      </div>
    </div>
  );
};

export default App;