import React, { useState } from 'react';
import { Mechanic, Language, View } from '../types';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  MapPin, 
  Phone, 
  Star, 
  Wrench, 
  CheckCircle2, 
  XCircle,
  ExternalLink,
  Filter,
  Users,
  Eye
} from 'lucide-react';
import { motion } from 'motion/react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { cn } from '../lib/utils';

interface AdminDashboardProps {
  mechanics: Mechanic[];
  lang: Language;
  setView: (view: View) => void;
  totalUsers: number;
}

export default function AdminDashboard({ mechanics, lang, setView, totalUsers }: AdminDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'verified' | 'unverified'>('all');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);

  const filteredMechanics = mechanics.filter(m => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.location.town?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.location.highway.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = 
      filterStatus === 'all' ||
      (filterStatus === 'verified' && m.isVerified) ||
      (filterStatus === 'unverified' && !m.isVerified);
    
    return matchesSearch && matchesFilter;
  });

  const toggleVerification = async (mechanic: Mechanic) => {
    setIsUpdating(mechanic.id);
    try {
      const mechanicRef = doc(db, 'mechanics', mechanic.id);
      await updateDoc(mechanicRef, {
        isVerified: !mechanic.isVerified,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error updating verification status:", error);
    } finally {
      setIsUpdating(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="flex items-center justify-between w-full md:w-auto">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
              <ShieldCheck className="w-6 h-6 md:w-8 md:h-8 text-orange-500" />
              Admin Dashboard
            </h1>
            <p className="text-slate-400 text-xs md:text-sm mt-1">Manage and verify registered mechanics across Kenya.</p>
          </div>
          <button 
            onClick={() => setView('home')} 
            className="md:hidden p-2 bg-slate-800 rounded-lg text-slate-400"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text"
              placeholder="Search mechanics..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 w-full sm:w-64"
            />
          </div>
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="bg-transparent text-sm focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="verified">Verified Only</option>
              <option value="unverified">Unverified Only</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="bg-orange-500/10 w-12 h-12 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Total Users</p>
              <p className="text-2xl font-bold">{totalUsers}</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-500/10 w-12 h-12 rounded-xl flex items-center justify-center">
              <Wrench className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Mechanics</p>
              <p className="text-2xl font-bold">{mechanics.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="bg-green-500/10 w-12 h-12 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Verified</p>
              <p className="text-2xl font-bold">{mechanics.filter(m => m.isVerified).length}</p>
            </div>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="bg-purple-500/10 w-12 h-12 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Total Views</p>
              <p className="text-2xl font-bold">{mechanics.reduce((acc, m) => acc + (m.viewCount || 0), 0)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredMechanics.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
            <p className="text-slate-400">No mechanics found matching your criteria.</p>
          </div>
        ) : (
          <>
            {/* Mobile View: Cards */}
            <div className="grid grid-cols-1 gap-4 md:hidden">
              {filteredMechanics.map((mechanic) => (
                <div key={mechanic.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-orange-500 font-bold">
                        {mechanic.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-100">{mechanic.name}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {mechanic.phone}
                        </p>
                      </div>
                    </div>
                    {mechanic.isVerified ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-bold uppercase">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-slate-500 text-[10px] font-bold uppercase">
                        <ShieldAlert className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500 text-[10px] uppercase font-bold mb-1">Location</p>
                      <p className="text-slate-200 line-clamp-1">{mechanic.location.highway}</p>
                      <p className="text-xs text-slate-400">{mechanic.location.town}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[10px] uppercase font-bold mb-1">Specialties</p>
                      <div className="flex flex-wrap gap-1">
                        {mechanic.specialties.slice(0, 2).map(s => (
                          <span key={s} className="bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded text-[10px]">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleVerification(mechanic)}
                    disabled={isUpdating === mechanic.id}
                    className={cn(
                      "w-full py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2",
                      mechanic.isVerified 
                        ? "bg-red-500/10 text-red-500 hover:bg-red-500/20" 
                        : "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20"
                    )}
                  >
                    {isUpdating === mechanic.id ? (
                      <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : mechanic.isVerified ? (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        Unverify Mechanic
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verify Mechanic
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop View: Table */}
            <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-bold">Mechanic / Workshop</th>
                    <th className="px-6 py-4 font-bold">Location</th>
                    <th className="px-6 py-4 font-bold">Specialties</th>
                    <th className="px-6 py-4 font-bold">Views</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredMechanics.map((mechanic) => (
                    <tr key={mechanic.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-orange-500 font-bold">
                            {mechanic.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-100">{mechanic.name}</p>
                            <p className="text-xs text-slate-500 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {mechanic.phone}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <p className="text-slate-200">{mechanic.location.highway}</p>
                          <p className="text-xs text-slate-500">{mechanic.location.town}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {mechanic.specialties.slice(0, 2).map(s => (
                            <span key={s} className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded text-[10px]">
                              {s}
                            </span>
                          ))}
                          {mechanic.specialties.length > 2 && (
                            <span className="text-[10px] text-slate-500">+{mechanic.specialties.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Eye className="w-4 h-4 text-slate-500" />
                          <span className="font-medium">{mechanic.viewCount || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {mechanic.isVerified ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-bold uppercase">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-slate-500 text-[10px] font-bold uppercase">
                            <ShieldAlert className="w-3 h-3" />
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => toggleVerification(mechanic)}
                            disabled={isUpdating === mechanic.id}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                              mechanic.isVerified 
                                ? "bg-red-500/10 text-red-500 hover:bg-red-500/20" 
                                : "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20"
                            )}
                          >
                            {isUpdating === mechanic.id ? (
                              <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            ) : mechanic.isVerified ? (
                              <>
                                <XCircle className="w-3.5 h-3.5" />
                                Unverify
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Verify
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
