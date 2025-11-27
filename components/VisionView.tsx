import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Loader2, RefreshCw } from 'lucide-react';
import { generateVisionAnalysis } from '../services/geminiService';

export const VisionView: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(''); 
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    
    setIsLoading(true);
    setResult('');
    
    try {
      // Assuming JPEG for simplicity if type not detected, but standard dataURL has mime type
      const mimeType = image.substring(image.indexOf(':') + 1, image.indexOf(';')) || 'image/jpeg';
      const analysis = await generateVisionAnalysis(prompt, image, mimeType);
      setResult(analysis || "No description generated.");
    } catch (error) {
      setResult("Error analyzing image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setPrompt('');
    setResult('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-300">
       <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-purple-500 dark:text-purple-400" />
          Vision Analysis
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Upload Area */}
          {!image && (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group"
            >
              <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 group-hover:bg-purple-100 dark:group-hover:bg-purple-500/20 transition-colors">
                <Upload className="w-8 h-8 text-slate-400 dark:text-slate-400 group-hover:text-purple-600 dark:group-hover:text-purple-400" />
              </div>
              <p className="text-lg font-medium text-slate-600 dark:text-slate-300">Click to upload an image</p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">Supports JPG, PNG, WEBP</p>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>
          )}

          {/* Image Preview & Controls */}
          {image && (
            <div className="space-y-6">
              <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 max-h-[400px] flex items-center justify-center">
                <img src={image} alt="Preview" className="max-w-full max-h-[400px] object-contain" />
                <button 
                  onClick={reset}
                  className="absolute top-4 right-4 bg-white/80 dark:bg-slate-900/80 p-2 rounded-full hover:bg-red-500 hover:text-white dark:hover:bg-red-500/80 transition-colors text-slate-700 dark:text-white"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              <div className="flex gap-4">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ask something about the image (optional)..."
                  className="flex-1 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  onClick={handleAnalyze}
                  disabled={isLoading}
                  className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-lg px-6 py-2 font-medium transition-colors min-w-[120px] flex items-center justify-center"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Analyze"}
                </button>
              </div>
            </div>
          )}

          {/* Result Area */}
          {result && (
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-3">Analysis Result</h3>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">{result}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};