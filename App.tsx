import React, { useState } from 'react';
import { MessageSquare, Eye, Mic, Volume2, Sparkles, LogOut, User as UserIcon, Music, Settings as SettingsIcon, Youtube } from 'lucide-react';
import { AppMode } from './types';
import { ChatView } from './components/ChatView';
import { VisionView } from './components/VisionView';
import { LiveView } from './components/LiveView';
import { TTSView } from './components/TTSView';
import { SpotifyView } from './components/SpotifyView';
import { YouTubeView } from './components/YouTubeView';
import { SettingsModal } from './components/SettingsModal';
import { useAuth } from './contexts/AuthContext';
import { useSettings } from './contexts/SettingsContext';

// Simple Google Icon SVG
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.CHAT);
  const { user, login, logout, isLoading: isAuthLoading } = useAuth();
  const { theme, brightness, setIsSettingsOpen } = useSettings();

  const NavItem = ({ m, icon: Icon, label }: { m: AppMode; icon: React.ElementType; label: string }) => (
    <button
      onClick={() => setMode(m)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all w-full text-left mb-2 ${
        mode === m 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
          : 'text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div 
      className={theme} 
      style={{ filter: `brightness(${brightness}%)` }}
    >
      <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans selection:bg-indigo-500/30 transition-colors duration-300">
        <SettingsModal />
        
        {/* Sidebar */}
        <div className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col p-4 flex-shrink-0 relative z-20 transition-colors duration-300">
          <div className="flex items-center gap-2 px-2 mb-8 mt-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-slate-400">
              Jayden AI
            </h1>
          </div>

          <nav className="flex-1">
            <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 px-2">Modes</div>
            <NavItem m={AppMode.CHAT} icon={MessageSquare} label="Chat Assistant" />
            <NavItem m={AppMode.VISION} icon={Eye} label="Vision Analysis" />
            <NavItem m={AppMode.LIVE} icon={Mic} label="Live Interaction" />
            <NavItem m={AppMode.TTS} icon={Volume2} label="Text to Speech" />
            <NavItem m={AppMode.SPOTIFY} icon={Music} label="Spotify" />
            <NavItem m={AppMode.YOUTUBE} icon={Youtube} label="YouTube" />
          </nav>

          {/* Auth & Settings Section */}
          <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
             {/* Settings Button */}
             <button
               onClick={() => setIsSettingsOpen(true)}
               className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
             >
               <SettingsIcon size={18} />
               <span className="text-sm font-medium">Settings</span>
             </button>

            {user ? (
              <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-3">
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    className="w-10 h-10 rounded-full border-2 border-indigo-500"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                  </div>
                </div>
                <button 
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 bg-white hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:bg-slate-800 dark:hover:bg-slate-700 p-2 rounded-lg transition-colors border border-slate-200 dark:border-transparent"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-xs text-slate-500 px-2 mb-2">Sign in to save chat history</div>
                <button 
                  onClick={login}
                  disabled={isAuthLoading}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-lg font-medium text-sm transition-all"
                >
                   <UserIcon size={16} /> Log In
                </button>
                <button 
                  onClick={login}
                  disabled={isAuthLoading}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-900 border border-slate-200 p-2.5 rounded-lg font-medium text-sm transition-all shadow-sm"
                >
                   <GoogleIcon /> Sign Up with Google
                </button>
              </div>
            )}

            <p className="text-xs text-slate-400 dark:text-slate-500 px-2 text-center pt-2 opacity-50">
              Powered by Google Gemini 2.5
            </p>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-6 h-full overflow-hidden bg-slate-50 dark:bg-slate-950 relative transition-colors duration-300">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div>
          <div className="h-full max-w-5xl mx-auto relative z-10">
            {mode === AppMode.CHAT && <ChatView />}
            {mode === AppMode.VISION && <VisionView />}
            {mode === AppMode.LIVE && <LiveView />}
            {mode === AppMode.TTS && <TTSView />}
            {mode === AppMode.SPOTIFY && <SpotifyView />}
            {mode === AppMode.YOUTUBE && <YouTubeView />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;