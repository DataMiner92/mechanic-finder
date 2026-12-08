import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, BrainCircuit, ShieldCheck, ArrowRight, Wrench, TrendingUp, Users } from 'lucide-react';
import { View, Language } from '../types';
import { translations } from '../lib/translations';

interface HeroProps {
  setView: (view: View) => void;
  hasProfile: boolean;
  lang: Language;
}

export default function Hero({ setView, hasProfile, lang }: HeroProps) {
  const t = translations[lang];

  return (
    <div className="relative min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-orange-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-5xl mx-auto text-center z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 text-orange-500 px-4 py-1.5 rounded-full text-sm font-medium mb-8"
        >
          <MapPin className="w-4 h-4" />
          Trusted by 500+ Mechanics across Kenya
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent"
        >
          {t.heroTitle.split('Kenyan Roads')[0]} <br />
          <span className="text-orange-500">Kenyan Roads</span> {t.heroTitle.split('Kenyan Roads')[1]}
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed"
        >
          {t.heroSub}
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={() => setView('find')}
            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white px-10 py-5 rounded-2xl font-black text-xl transition-all shadow-2xl shadow-orange-500/40 group"
          >
            <span>Find Help Now</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => setView('register')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all border border-slate-700"
          >
            <Wrench className="w-5 h-5" />
            {hasProfile ? t.edit : t.join}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
