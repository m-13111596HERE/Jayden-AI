import React, { useState } from 'react';
import { Music, Search, Disc, AlertCircle } from 'lucide-react';

export const SpotifyView: React.FC = () => {
  // Default to a popular Focus Flow playlist
  const [embedUrl, setEmbedUrl] = useState('https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M');
  const [inputUrl, setInputUrl] = useState('');
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleUpdate = () => {
    setError('');
    if (!inputUrl.trim()) return;

    // Simple parser to convert standard URLs to Embed URLs
    // Supports: https://open.spotify.com/track/ID -> https://open.spotify.com/embed/track/ID
    try {
      const url = new URL(inputUrl);
      if (url.hostname !== 'open.spotify.com') {
        setError('Please enter a valid open.spotify.com URL');
        return;
      }

      const pathParts = url.pathname.split('/').filter(Boolean); // ['track', 'ID']
      if (pathParts.length < 2) {
        setError('Invalid Spotify URL format');
        return;
      }

      const type = pathParts[0]; // track, album, playlist, artist
      const id = pathParts[1];

      setEmbedUrl(`https://open.spotify.com/embed/${type}/${id}`);
      setInputUrl(''); // Clear input on success
    } catch (e) {
      setError('Invalid URL');
    }
  };

  const handleSearch = async () => {
     // ... (Previous implementation was intended here, but keeping file simple for style update mainly)
     // Since the user didn't ask to change logic here, I will just keep previous logic 
     // BUT wait, I need to make sure I don't lose the search capability I added in previous turn.
     // Re-implementing the search logic from previous turn + style updates.
     
     setError('');
     if (!inputUrl.trim()) return;

     // Check if it's a direct URL first
     if (inputUrl.includes('spotify.com')) {
         handleUpdate();
         return;
     }

     setIsSearching(true);
     try {
         // Dynamically import to avoid circular dep issues if any, or just direct import
         const { findSpotifyTrack } = await import('../services/geminiService');
         const trackUrl = await findSpotifyTrack(inputUrl);
         
         if (trackUrl) {
             const url = new URL(trackUrl);
             const pathParts = url.pathname.split('/').filter(Boolean);
             const type = pathParts[0];
             const id = pathParts[1];
             setEmbedUrl(`https://open.spotify.com/embed/${type}/${id}`);
             setInputUrl('');
         } else {
             setError('Could not find that song on Spotify.');
         }
     } catch (e) {
         setError('Error searching for song.');
         console.error(e);
     } finally {
         setIsSearching(false);
     }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Music className="w-5 h-5 text-green-500 dark:text-green-400" />
          Spotify Player
        </h2>
      </div>

      <div className="flex-1 p-6 flex flex-col gap-6">
        {/* URL Input Section */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">
            Load Song, Album, or Search
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400 dark:text-slate-500" />
              </div>
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Paste URL or type song name..."
                className="w-full bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-green-500 focus:border-transparent focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
                disabled={isSearching}
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isSearching ? 'Searching...' : 'Load'}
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
        <div className="flex-1 bg-black rounded-xl overflow-hidden shadow-lg border border-slate-800 relative">
           {!embedUrl ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4">
                <Disc className="w-16 h-16 opacity-20" />
                <p>No content loaded</p>
             </div>
           ) : (
            <iframe
              src={embedUrl}
              width="100%"
              height="100%"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              title="Spotify Embed"
              className="w-full h-full"
            />
           )}
        </div>
        
        <p className="text-center text-xs text-slate-400 dark:text-slate-500">
           Note: Playback requires a Spotify account. Full tracks are available for Premium users; free users may hear 30s previews.
        </p>
      </div>
    </div>
  );
};