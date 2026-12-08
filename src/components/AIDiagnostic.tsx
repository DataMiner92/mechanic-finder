import React, { useState, useRef, useEffect } from 'react';
import { BrainCircuit, Send, Sparkles, AlertCircle, Wrench, Loader2, Search, XCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { translations } from '../lib/translations';
import { cn } from '../lib/utils';

interface AIDiagnosticProps {
  onFindMechanic?: (term: string) => void;
  onClose?: () => void;
  lang: Language;
  initialInput?: string;
}

export default function AIDiagnostic({ onFindMechanic, onClose, lang, initialInput }: AIDiagnosticProps) {
  const t = translations[lang];
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', content: string, specialty?: string }[]>([
    { role: 'ai', content: lang === 'en' 
      ? "Hello! I'm your AI Breakdown Assistant. Describe what's happening with your car, and I'll help you diagnose the problem."
      : "Habari! Mimi ni msaidizi wako wa AI. Eleza kinachofanyika na gari lako, na nitakusaidia kutambua tatizo."
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialInput) {
      handleSend(initialInput);
    }
  }, [initialInput]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (customInput?: string) => {
    const messageToSend = customInput || input.trim();
    if (!messageToSend || isLoading) return;

    if (!customInput) setInput('');
    setMessages(prev => [...prev, { role: 'user', content: messageToSend }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/diagnose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: messageToSend }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }

      const aiText = data.text || "I'm sorry, I couldn't process that.";
      const specialtyMatch = aiText.match(/\[SPECIALTY: (.*?)\]/);
      const specialty = specialtyMatch ? specialtyMatch[1].trim() : undefined;
      const cleanText = aiText.replace(/\[SPECIALTY: .*?\]/, '').trim();

      setMessages(prev => [...prev, { role: 'ai', content: cleanText, specialty }]);
    } catch (error: any) {
      console.error("AI Error:", error);
      const errorMessage = error?.message && error.message !== 'Failed to fetch'
        ? error.message
        : "Connection lost. Please check your internet and try again.";
      setMessages(prev => [...prev, { role: 'ai', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 md:py-8 px-4 h-[calc(100vh-64px)] flex flex-col">
      <div className="bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-800 shadow-2xl flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 md:p-6 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="bg-orange-500/20 p-2 md:p-3 rounded-xl md:rounded-2xl">
              <BrainCircuit className="w-6 h-6 md:w-8 md:h-8 text-orange-500" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold">AI Breakdown Diagnostic</h2>
              <p className="text-slate-400 text-[10px] md:text-sm">Powered by Gemini AI • Kenyan Roadside Assistant</p>
            </div>
          </div>
          {onClose && (
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-all"
            >
              <XCircle className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          )}
        </div>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth"
        >
          {messages.map((msg, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i}
              className={cn(
                "flex gap-4 max-w-[85%]",
                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center",
                msg.role === 'user' ? "bg-slate-700" : "bg-orange-600"
              )}>
                {msg.role === 'user' ? <div className="text-xs font-bold">ME</div> : <Sparkles className="w-5 h-5 text-white" />}
              </div>
              <div className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed",
                msg.role === 'user' ? "bg-blue-600 text-white rounded-tr-none" : "bg-slate-800 text-slate-200 rounded-tl-none"
              )}>
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                {msg.specialty && onFindMechanic && (
                  <button
                    onClick={() => onFindMechanic(msg.specialty!)}
                    className="mt-4 flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-orange-600/20"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Find {msg.specialty} Specialist
                  </button>
                )}
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex gap-4 mr-auto">
              <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center animate-pulse">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
              <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-slate-600 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-slate-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-slate-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 border-t border-slate-800 bg-slate-900/50">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && handleSend()}
              placeholder="Describe your car problem..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl md:rounded-2xl pl-4 md:pl-6 pr-12 md:pr-16 py-3 md:py-4 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all text-slate-100 text-sm md:text-base"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="absolute right-1.5 top-1.5 bottom-1.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white px-3 md:px-4 rounded-lg md:rounded-xl transition-all flex items-center justify-center"
            >
              <Send className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
          <p className="mt-2 md:mt-3 text-[8px] md:text-[10px] text-slate-500 text-center uppercase tracking-widest font-bold">
            AI can make mistakes. Always prioritize your safety on the road.
          </p>
        </div>
      </div>
    </div>
  );
}
