import React from 'react';
import { Wrench, Menu, X, User, LogIn, LogOut, Languages, Shield, UserCircle, Car } from 'lucide-react';
import { View, Language, UserRole } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { cn } from '../lib/utils';
import { translations } from '../lib/translations';

interface NavbarProps {
  view: View;
  setView: (view: View) => void;
  user: FirebaseUser | null;
  onLogin: () => void;
  onLogout: () => void;
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
  hasProfile: boolean;
  lang: Language;
  setLang: (lang: Language) => void;
  currentRole: UserRole;
  isLoggingIn: boolean;
}

export default function Navbar({ 
  view, 
  setView, 
  user, 
  onLogin, 
  onLogout,
  isMenuOpen, 
  setIsMenuOpen, 
  hasProfile,
  lang,
  setLang,
  currentRole,
  isLoggingIn
}: NavbarProps) {
  const t = translations[lang];
  const isActualAdmin = user?.email === 'josephgathura@gmail.com';
  
  let navItems: { id: string; label: string }[] = [];

  if (currentRole === 'mechanic') {
    navItems = [
      { id: 'home', label: t.home },
      { id: 'find', label: t.find },
      { id: 'register', label: t.edit },
    ];
  } else if (currentRole === 'admin') {
    navItems = [
      { id: 'home', label: t.home },
      { id: 'find', label: t.find },
      { id: 'ai-help', label: t.ai },
      { id: 'emergency', label: t.emergency },
      { id: 'admin', label: 'Admin' },
    ];
  } else {
    // Motorist
    navItems = [
      { id: 'home', label: t.home },
      { id: 'find', label: t.find },
      { id: 'ai-help', label: t.ai },
      { id: 'emergency', label: t.emergency },
    ];
  }

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 z-50 px-4 md:px-8">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => setView('home')}
        >
          <div className="bg-orange-600 p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
            <Wrench className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Mechanic<span className="text-orange-500">Finder</span>
            <span className="ml-1 text-xs font-medium bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">KE</span>
          </span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id as View)}
              className={cn(
                "text-sm font-medium transition-colors hover:text-orange-500",
                view === item.id ? "text-orange-500" : "text-slate-300"
              )}
            >
              {item.label}
            </button>
          ))}

          <button
            onClick={() => setLang(lang === 'en' ? 'sw' : 'en')}
            className="flex items-center gap-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 py-1.5 px-3 rounded-full border border-slate-700 transition-all uppercase"
          >
            <Languages className="w-3.5 h-3.5" />
            {lang}
          </button>
          
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-slate-800 py-1.5 px-3 rounded-full border border-slate-700">
                <img 
                  src={user.photoURL || ''} 
                  alt={user.displayName || ''} 
                  className="w-6 h-6 rounded-full"
                  referrerPolicy="no-referrer"
                />
                <span className="text-xs font-medium text-slate-300 truncate max-w-[100px]">
                  {user.displayName?.split(' ')[0]}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="p-2 text-slate-400 hover:text-orange-500 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLogin}
              disabled={isLoggingIn}
              className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogIn className={cn("w-4 h-4", isLoggingIn && "animate-pulse")} />
              {isLoggingIn ? "Signing In..." : "Sign In"}
            </button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden text-slate-300"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-slate-900 border-b border-slate-800 p-4 flex flex-col gap-4 animate-in slide-in-from-top duration-300">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id as View);
                setIsMenuOpen(false);
              }}
              className={cn(
                "text-left text-lg font-medium py-2",
                view === item.id ? "text-orange-500" : "text-slate-300"
              )}
            >
              {item.label}
            </button>
          ))}
          {user && (
            <button
              onClick={() => {
                onLogout();
                setIsMenuOpen(false);
              }}
              className="flex items-center justify-center gap-2 bg-slate-800 text-slate-300 py-3 rounded-lg font-bold border border-slate-700"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          )}
          {!user && (
            <button
              onClick={() => {
                if (!isLoggingIn) {
                  onLogin();
                  setIsMenuOpen(false);
                }
              }}
              disabled={isLoggingIn}
              className="flex items-center justify-center gap-2 bg-orange-600 text-white py-3 rounded-lg font-bold disabled:opacity-50"
            >
              <LogIn className={cn("w-5 h-5", isLoggingIn && "animate-pulse")} />
              {isLoggingIn ? "Signing In..." : "Sign In"}
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
