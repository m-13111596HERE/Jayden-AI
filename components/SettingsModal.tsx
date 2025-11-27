import React from 'react';
import { X, Sun, Moon, Volume2, VolumeX, Monitor } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

export const SettingsModal: React.FC = () => {
  const { 
    isSettingsOpen, setIsSettingsOpen, 
    theme, toggleTheme,
    brightness, setBrightness,
    volume, setVolume
  } = useSettings();

  if (!isSettingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transform transition-all scale-100">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            Settings
          </h2>
          <button 
            onClick={() => setIsSettingsOpen(false)}
            className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-8">
          
          {/* Theme Toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-white">
                {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                <span>Appearance</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark modes.</p>
            </div>
            
            <button 
              onClick={toggleTheme}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300'}`}
            >
              <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          {/* Brightness Slider */}
          <div className="space-y-3">
             <div className="flex items-center justify-between text-slate-900 dark:text-white font-medium">
               <div className="flex items-center gap-2">
                 <Sun size={18} />
                 <span>Screen Brightness</span>
               </div>
               <span className="text-sm font-mono text-slate-500">{brightness}%</span>
             </div>
             <input 
               type="range" 
               min="30" 
               max="100" 
               value={brightness} 
               onChange={(e) => setBrightness(parseInt(e.target.value))}
               className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
             />
          </div>

          {/* Volume Slider */}
          <div className="space-y-3">
             <div className="flex items-center justify-between text-slate-900 dark:text-white font-medium">
               <div className="flex items-center gap-2">
                 {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                 <span>Master Volume</span>
               </div>
               <span className="text-sm font-mono text-slate-500">{Math.round(volume * 100)}%</span>
             </div>
             <input 
               type="range" 
               min="0" 
               max="1" 
               step="0.01"
               value={volume} 
               onChange={(e) => setVolume(parseFloat(e.target.value))}
               className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
             />
             <p className="text-xs text-slate-500 dark:text-slate-400">Controls TTS and Live interaction volume.</p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-200 dark:border-slate-800 text-center">
            <p className="text-xs text-slate-500">Jayden AI v1.2.0</p>
        </div>

      </div>
    </div>
  );
};