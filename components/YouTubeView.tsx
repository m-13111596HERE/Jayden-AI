import React, { useState } from 'react';
import { Youtube, Search, AlertCircle, PlaySquare } from 'lucide-react';
import { findYouTubeVideo } from '../services/geminiService';

export const YouTubeView: React.FC = () => {
  const [videoId, setVideoId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!input.trim()) return;
    
    setIsLoading(true);
    setError('');
    
    // Check if input is already a URL
    const urlRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/;
    const directMatch = input.match(urlRegex);
    
    if (directMatch && directMatch[1]) {
        setVideoId(directMatch[1]);
        setInput('');
        setIsLoading(false);
        return;
    }

    try {
        const id = await findYouTubeVideo(input);
        if (id) {
            setVideoId(id);
            setInput('');
        } else {
            setError("Could not find a video for that search.");
        }
    } catch (e) {
        setError("Error searching for video.");
        console.error(e);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Youtube className="w-5 h-5 text-red-600" />
          YouTube Player
        </h2>
      </div>

      <div className="flex-1 p-6 flex flex-col gap-6">
        {/* Search Section */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">
            Search Video or Paste URL
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </div>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="e.g., Lofi hip hop radio or https://youtu.be/..."
                className="w-full bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-red-500 focus:border-transparent focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
                disabled={isLoading}
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {error && (
            <div className="flex items-center gap-2 mt-2 text-red-500 dark:text-red-400 text-sm">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Player Container */}
        <div className="flex-1 bg-black rounded-xl overflow-hidden shadow-lg border border-slate-800 relative min-h-[300px]">
           {!videoId ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4">
                <PlaySquare className="w-16 h-16 opacity-20" />
                <p>No video loaded</p>
             </div>
           ) : (
            <iframe
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
              width="100%"
              height="100%"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="YouTube Embed"
              className="w-full h-full"
            />
           )}
        </div>
      </div>
    </div>
  );
};