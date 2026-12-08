import React, { useState, useEffect } from 'react';
import { Mechanic, Language } from '../types';
import { Search, MapPin, Phone, Star, Wrench, Navigation, Filter, ShieldCheck, MessageSquare, BrainCircuit, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import { calculateDistance } from '../lib/distance';
import { translations } from '../lib/translations';

interface MechanicListProps {
  mechanics: Mechanic[];
  userLocation: [number, number] | null;
  lang: Language;
  initialSearch?: string;
  onSearchReset?: () => void;
  onReviewClick?: (mechanic: Mechanic) => void;
  onAiHelpClick?: (specialty: string) => void;
  onMechanicView?: (mechanicId: string) => void;
}

export default function MechanicList({ 
  mechanics, 
  userLocation, 
  lang, 
  initialSearch = '', 
  onSearchReset,
  onReviewClick,
  onAiHelpClick,
  onMechanicView
}: MechanicListProps) {
  const t = translations[lang];
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedHighway, setSelectedHighway] = useState('All');

  useEffect(() => {
    if (initialSearch) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  const highways = [
    'All',
    'A104 (Mombasa Road / Waiyaki Way)',
    'A2 (Thika Road)',
    'A8 (Nairobi - Nakuru - Eldoret)',
    'A1 (Kisumu - Kakamega)',
    'Southern Bypass',
    'Eastern Bypass',
    'Northern Bypass'
  ];

  const filteredMechanics = mechanics
    .filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           m.specialties.some(s => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           m.location.town?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesHighway = selectedHighway === 'All' || m.location.highway === selectedHighway;
      return matchesSearch && matchesHighway;
    })
    .map(m => {
      if (userLocation) {
        return {
          ...m,
          distance: calculateDistance(userLocation[0], userLocation[1], m.location.lat, m.location.lng)
        };
      }
      return m;
    })
    .sort((a: any, b: any) => (a.distance || 0) - (b.distance || 0));

  return (
    <div className="space-y-6">
      <div className="sticky top-0 bg-gray-50 pb-4 z-10 space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Nearby Mechanics</h2>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, town, or specialty..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all text-slate-900 shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          {highways.map(h => (
            <button
              key={h}
              onClick={() => setSelectedHighway(h)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedHighway === h 
                ? "bg-orange-600 text-white shadow-md shadow-orange-600/20" 
                : "bg-white text-slate-600 border border-gray-200 hover:border-orange-500/50"
              }`}
            >
              {h.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredMechanics.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">No mechanics found matching your criteria.</p>
          </div>
        ) : (
          filteredMechanics.map((mechanic, idx) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={mechanic.id}
              className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-slate-900 group-hover:text-orange-600 transition-colors">{mechanic.name}</h3>
                    {mechanic.isVerified && <ShieldCheck className="w-4 h-4 text-blue-500" />}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-orange-500">
                      <Star className="w-3 h-3 fill-current" />
                      <span className="text-xs font-bold">{mechanic.rating || 5.0}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      ({mechanic.reviewCount || 0})
                    </span>
                    <div className="flex items-center gap-1 text-slate-400 ml-1">
                      <Eye className="w-3 h-3" />
                      <span className="text-[10px] font-medium">{mechanic.viewCount || 0}</span>
                    </div>
                    {(mechanic as any).distance !== undefined && (
                      <span className="text-[10px] text-slate-400 font-medium">
                        • {(mechanic as any).distance.toFixed(1)} {t.distance}
                      </span>
                    )}
                  </div>
                </div>
                <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                  mechanic.isAvailable ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                }`}>
                  {mechanic.isAvailable ? t.available : t.busy}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-slate-500 text-xs">
                  <MapPin className="w-3.5 h-3.5 text-orange-500" />
                  <span>{mechanic.location.highway} • {mechanic.location.town}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 text-xs">
                  <Wrench className="w-3.5 h-3.5 text-slate-400" />
                  <div className="flex flex-wrap gap-1">
                    {mechanic.specialties.map(s => (
                      <span key={s} className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px]">{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <a
                  href={`tel:${mechanic.phone}`}
                  onClick={() => onMechanicView?.(mechanic.id)}
                  className="flex-1 flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white py-2.5 rounded-xl text-xs font-bold transition-all"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {t.call}
                </a>
                <button
                  onClick={() => onReviewClick?.(mechanic)}
                  className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all flex items-center gap-2"
                  title="Reviews & Ratings"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onAiHelpClick?.(mechanic.specialties[0] || 'General')}
                  className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all"
                  title="AI Diagnostic for this specialty"
                >
                  <BrainCircuit className="w-4 h-4" />
                </button>
                <button
                  className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all"
                  title="View on Map"
                >
                  <Navigation className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
