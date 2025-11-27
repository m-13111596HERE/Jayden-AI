import React, { useState, useRef, useEffect } from 'react';
import { Volume2, Play, Loader2, StopCircle } from 'lucide-react';
import { generateSpeech } from '../services/geminiService';
import { useSettings } from '../contexts/SettingsContext';

export const TTSView: React.FC = () => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const { volume } = useSettings();

  // Update volume while playing
  useEffect(() => {
    if (gainNodeRef.current) {
        gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsLoading(true);
    // Stop any current playback
    if (audioSource) {
        audioSource.stop();
        setAudioSource(null);
        setIsPlaying(false);
    }

    try {
      const buffer = await generateSpeech(text);
      if (buffer) {
        playBuffer(buffer);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to generate speech");
    } finally {
      setIsLoading(false);
    }
  };

  const playBuffer = (buffer: AudioBuffer) => {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const gainNode = ctx.createGain();
      gainNode.gain.value = volume; // Set initial volume
      gainNode.connect(ctx.destination);
      gainNodeRef.current = gainNode;

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(gainNode);
      
      source.onended = () => {
          setIsPlaying(false);
          setAudioSource(null);
          gainNodeRef.current = null;
      };

      source.start(0);
      setAudioSource(source);
      setIsPlaying(true);
  };

  const stopPlayback = () => {
      if (audioSource) {
          audioSource.stop();
          setAudioSource(null);
          setIsPlaying(false);
          gainNodeRef.current = null;
      }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-orange-500 dark:text-orange-400" />
          Text to Speech
        </h2>
      </div>

      <div className="flex-1 p-8 flex flex-col items-center justify-center space-y-8">
         <div className="w-full max-w-2xl space-y-4">
             <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Enter text to speak</label>
             <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="The quick brown fox jumps over the lazy dog..."
                className="w-full h-48 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-4 rounded-xl border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-orange-500 focus:outline-none resize-none text-lg transition-colors"
             />
             
             <div className="flex justify-end gap-3">
                 {isPlaying ? (
                    <button 
                        onClick={stopPlayback}
                        className="bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-colors"
                    >
                        <StopCircle className="w-5 h-5" /> Stop
                    </button>
                 ) : (
                    <button 
                        onClick={handleGenerate}
                        disabled={isLoading || !text.trim()}
                        className="bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-colors"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
                        Generate & Play
                    </button>
                 )}
             </div>
         </div>

         {isPlaying && (
             <div className="flex items-center gap-3 text-orange-600 dark:text-orange-400 animate-pulse bg-orange-100 dark:bg-orange-900/20 px-6 py-3 rounded-full">
                 <Volume2 className="w-5 h-5" />
                 <span className="font-medium">Playing audio...</span>
             </div>
         )}
      </div>
    </div>
  );
};