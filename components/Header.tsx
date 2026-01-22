import React from 'react';
import { Hexagon, Settings, UserCircle2, Mail, Linkedin, ExternalLink, CheckCircle2, LogIn } from 'lucide-react';
import { AppSettings } from '../types';

interface HeaderProps {
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onConnectGmail: () => void; // Used to open settings/automation tab now
  onConnectLinkedin: () => void; // Toggles connection state
  userSettings?: AppSettings;
}

const Header: React.FC<HeaderProps> = ({ 
    onOpenSettings, 
    onOpenProfile, 
    onConnectGmail,
    onConnectLinkedin,
    userSettings 
}) => {
  
  const isLinkedinConnected = userSettings?.isLinkedinConnected;

  // Handlers
  const handleGmailClick = () => {
    // If recipient is set, open a test mail, otherwise open settings
    if (userSettings?.emailRecipient) {
        window.open(`mailto:${userSettings.emailRecipient}?subject=Artefact Social Studio - Test Connexion`, '_blank');
    } else {
        onConnectGmail(); // Opens automation settings
    }
  };

  const handleLinkedinClick = () => {
     if (isLinkedinConnected) {
         // If connected, open the profile URL if set, or feed
         const url = userSettings?.linkedinProfileUrl || 'https://www.linkedin.com/feed/';
         window.open(url, '_blank');
     } else {
         // If not connected, trigger the connection logic
         onConnectLinkedin();
     }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo Section */}
          <div className="flex items-center gap-3">
            <div className="bg-black p-2.5 rounded-xl shadow-lg transform transition-transform hover:scale-105">
              <Hexagon className="h-6 w-6 text-white stroke-[3]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight font-sans">ARTEFACT <span className="font-light text-gray-500">Social Studio</span></h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mt-0.5 flex items-center gap-1">
                AI Powered Workspace
              </p>
            </div>
          </div>

          {/* User & Settings Section */}
          <nav className="flex items-center gap-3">
               
               {/* Gmail Automation Shortcut */}
               <button 
                onClick={handleGmailClick}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all border shadow-sm bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:text-gray-900"
                title="Tester l'envoi email ou configurer"
               >
                 <Mail className="w-4 h-4 text-red-600" />
                 <span className="hidden md:inline">Gmail Auto</span>
               </button>

               {/* LinkedIn Connection Button */}
               <button 
                onClick={handleLinkedinClick}
                className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all border shadow-sm
                    ${isLinkedinConnected 
                        ? 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100' 
                        : 'bg-[#0077b5] text-white border-transparent hover:bg-[#006097] shadow-blue-900/20'}
                `}
                title={isLinkedinConnected ? "Compte Lié (Cliquer pour ouvrir)" : "Connecter votre compte LinkedIn"}
               >
                 <Linkedin className={`w-4 h-4 ${isLinkedinConnected ? 'fill-current' : 'fill-current'}`} />
                 <span className="hidden md:inline">
                    {isLinkedinConnected ? 'Compte Lié' : 'Se connecter'}
                 </span>
                 {isLinkedinConnected ? (
                    <CheckCircle2 className="w-3 h-3 ml-1" />
                 ) : (
                    <LogIn className="w-3 h-3 ml-1 opacity-70" />
                 )}
               </button>

               <div className="h-8 w-px bg-gray-200 mx-1"></div>

                {/* Profile / Settings */}
               <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-full border border-gray-200">
                    <button 
                        onClick={onOpenProfile}
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-800 to-black flex items-center justify-center text-white shadow-sm hover:opacity-90 transition-opacity"
                        title="Profil Utilisateur"
                    >
                        {userSettings?.userName ? (
                            <span className="text-xs font-bold">{userSettings.userName.charAt(0)}</span>
                        ) : (
                            <UserCircle2 className="w-5 h-5" />
                        )}
                    </button>
                    <button 
                        onClick={onOpenSettings}
                        className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                        title="Paramètres Généraux"
                    >
                        <Settings className="w-4 h-4" />
                    </button>
               </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;