import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Radio, AlertCircle } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createBlob, decode, decodeAudioData } from '../utils/audioUtils';
import { useSettings } from '../contexts/SettingsContext';

export const LiveView: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("Ready to connect");
  const { volume } = useSettings();
  
  // Audio Context Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const outputGainNodeRef = useRef<GainNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Session handling
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const aiRef = useRef<GoogleGenAI | null>(null);

  // Update volume when setting changes
  useEffect(() => {
    if (outputGainNodeRef.current) {
        outputGainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  useEffect(() => {
    // Initialize GenAI client on mount
    aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    // Cleanup on unmount
    return () => {
      stopSession();
    };
  }, []);

  const stopSession = () => {
    if (sessionPromiseRef.current) {
        sessionPromiseRef.current.then(session => {
             try { session.close(); } catch(e) {}
        });
    }
    sessionPromiseRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }

    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }
    outputGainNodeRef.current = null;
    
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    
    setIsConnected(false);
    setStatus("Disconnected");
    nextStartTimeRef.current = 0;
  };

  const startSession = async () => {
    setError(null);
    setStatus("Initializing audio...");
    
    try {
      // 1. Setup Audio Contexts
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 16000});
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
      
      const outputNode = outputAudioContextRef.current.createGain();
      outputNode.gain.value = volume; // Set initial volume from context
      outputNode.connect(outputAudioContextRef.current.destination);
      outputGainNodeRef.current = outputNode;

      // 2. Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // 3. Connect to Gemini Live
      setStatus("Connecting to Jayden...");
      
      const ai = aiRef.current!;
      
      // Define the session
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: 'You are a helpful, concise AI assistant in a voice conversation.',
        },
        callbacks: {
          onopen: () => {
            console.log('Session opened');
            setStatus("Connected - Listening");
            setIsConnected(true);

            // Setup Input Processing
            if (!inputAudioContextRef.current || !streamRef.current) return;
            
            const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
            const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              
              // Send to Gemini
              if (sessionPromiseRef.current) {
                sessionPromiseRef.current.then((session) => {
                  session.sendRealtimeInput({ media: pcmBlob });
                });
              }
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Audio Output
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            
            if (base64Audio && outputAudioContextRef.current && outputGainNodeRef.current) {
                const ctx = outputAudioContextRef.current;
                
                // Ensure next start time is at least current time
                nextStartTimeRef.current = Math.max(
                    nextStartTimeRef.current,
                    ctx.currentTime
                );

                try {
                    const audioBuffer = await decodeAudioData(
                        decode(base64Audio),
                        ctx,
                        24000,
                        1
                    );

                    const source = ctx.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(outputGainNodeRef.current); // Connect to gain node, not destination directly
                    
                    source.addEventListener('ended', () => {
                        sourcesRef.current.delete(source);
                    });

                    source.start(nextStartTimeRef.current);
                    nextStartTimeRef.current += audioBuffer.duration;
                    sourcesRef.current.add(source);
                } catch (e) {
                    console.error("Audio decode error", e);
                }
            }

            // Handle Interruption
            if (message.serverContent?.interrupted) {
                console.log("Interrupted");
                sourcesRef.current.forEach(source => {
                    source.stop();
                    sourcesRef.current.delete(source);
                });
                nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
            console.log("Session closed");
            setIsConnected(false);
            setStatus("Disconnected");
          },
          onerror: (err) => {
            console.error("Session error", err);
            setError("Connection error occurred.");
            setIsConnected(false);
          }
        }
      });

      sessionPromiseRef.current = sessionPromise;

    } catch (err) {
      console.error(err);
      setError("Failed to access microphone or connect.");
      setStatus("Error");
      stopSession();
    }
  };

  const toggleConnection = () => {
    if (isConnected) {
      stopSession();
    } else {
      startSession();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 items-center justify-center relative transition-colors duration-300">
       {/* Ambient Background Effect */}
       {isConnected && (
         <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
            <div className="w-96 h-96 bg-red-500/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-bounce"></div>
         </div>
       )}

       <div className="z-10 text-center space-y-8 p-8">
          <div className="relative">
             <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${
                 isConnected ? 'bg-red-500/20 shadow-[0_0_50px_rgba(239,68,68,0.3)]' : 'bg-slate-100 dark:bg-slate-800 shadow-none'
             }`}>
                 {isConnected && <div className="absolute inset-0 rounded-full border-2 border-red-500/50 animate-ping" />}
                 {isConnected ? (
                     <Radio className="w-16 h-16 text-red-500 animate-pulse" />
                 ) : (
                     <MicOff className="w-12 h-12 text-slate-400 dark:text-slate-500" />
                 )}
             </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                {isConnected ? "Live Session Active" : "Start Live Chat"}
            </h2>
            <p className={`text-lg font-medium transition-colors ${
                error ? 'text-red-500 dark:text-red-400' : isConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
            }`}>
                {error || status}
            </p>
          </div>

          <button
            onClick={toggleConnection}
            className={`px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto ${
                isConnected 
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-900/20' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20'
            }`}
          >
            {isConnected ? (
                <>
                   <MicOff className="w-6 h-6" /> End Session
                </>
            ) : (
                <>
                   <Mic className="w-6 h-6" /> Start Talking
                </>
            )}
          </button>
          
          {error && (
              <div className="flex items-center justify-center gap-2 text-red-500 dark:text-red-400 bg-red-100 dark:bg-red-900/20 p-3 rounded-lg max-w-md mx-auto mt-4">
                  <AlertCircle size={18} />
                  <span className="text-sm">{error}</span>
              </div>
          )}
          
          {!isConnected && !error && (
              <p className="text-slate-500 dark:text-slate-500 text-sm max-w-xs mx-auto">
                  Uses the Gemini Live API with low-latency audio streaming. Requires microphone access.
              </p>
          )}
       </div>
    </div>
  );
};