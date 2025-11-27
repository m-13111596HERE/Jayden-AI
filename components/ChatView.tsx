import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Cloud, CloudOff } from 'lucide-react';
import { ChatMessage, MessageRole } from '../types';
import { generateText } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';

export const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load messages when user changes
  useEffect(() => {
    const key = user ? `jayden_chat_history_${user.id}` : 'jayden_chat_history_guest';
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse chat history");
      }
    } else {
      setMessages([]); // Clear if no history found for this user
    }
  }, [user]);

  // Save messages when they change
  useEffect(() => {
    if (messages.length > 0) {
      const key = user ? `jayden_chat_history_${user.id}` : 'jayden_chat_history_guest';
      localStorage.setItem(key, JSON.stringify(messages));
    }
  }, [messages, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Collect context from last few messages
      const historyContext = messages.slice(-5).map(m => `${m.role}: ${m.text}`).join('\n');
      const prompt = historyContext ? `${historyContext}\nuser: ${userMsg.text}` : userMsg.text;
      
      const responseText = await generateText(prompt);
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: responseText || "No response generated.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: "Sorry, I encountered an error connecting to Gemini.",
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md sticky top-0 z-10 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
          Jayden Chat
        </h2>
        
        {/* Sync Status Indicator */}
        <div className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${user ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/30' : 'text-slate-500 bg-slate-100 dark:bg-slate-800'}`}>
           {user ? <Cloud size={12} /> : <CloudOff size={12} />}
           {user ? 'Saved to Cloud' : 'Local Session'}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 opacity-50">
            <Bot className="w-16 h-16 mb-4" />
            <p className="text-center max-w-sm">
              {user ? `Welcome back, ${user.name.split(' ')[0]}!` : 'Start a conversation...'} <br/>
              <span className="text-sm opacity-75">
                {user ? 'Your conversation is being saved.' : 'Sign in to save your chat history permanently.'}
              </span>
            </p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-4 ${
              msg.role === MessageRole.USER ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden ${
                msg.role === MessageRole.USER ? 'bg-indigo-600' : 'bg-emerald-600'
              }`}
            >
              {msg.role === MessageRole.USER ? (
                user ? <img src={user.avatar} alt="Me" className="w-full h-full object-cover" /> : <User size={16} className="text-white" />
              ) : (
                <Bot size={16} className="text-white" />
              )}
            </div>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === MessageRole.USER
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-slate-700'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0">
              <Bot size={16} className="text-white" />
            </div>
            <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-tl-none px-4 py-3 border border-slate-200 dark:border-slate-700">
               <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={user ? "Type your message..." : "Type your message (Session not saved)..."}
            className="flex-1 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-slate-200 dark:border-slate-700"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg px-4 py-2 transition-colors flex items-center justify-center"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};