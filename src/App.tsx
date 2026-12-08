import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  MapPin, 
  Phone, 
  Search, 
  UserPlus, 
  Info, 
  AlertTriangle, 
  Menu, 
  X,
  Navigation,
  Star,
  BrainCircuit,
  ArrowRight,
  CheckCircle2,
  PhoneCall,
  LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, 
  onSnapshot, 
  query, 
  addDoc, 
  serverTimestamp,
  where,
  getDocs,
  setDoc,
  doc,
  updateDoc,
  increment
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged,
  signOut,
  User
} from 'firebase/auth';
import { db, auth } from './firebase';
import { Mechanic, View, Location, Language, UserRole } from './types';
import { cn } from './lib/utils';
import { translations } from './lib/translations';

// Components
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MechanicMap from './components/MechanicMap';
import RegistrationForm from './components/RegistrationForm';
import AIDiagnostic from './components/AIDiagnostic';
import MechanicList from './components/MechanicList';
import EmergencyContacts from './components/EmergencyContacts';
import ReviewModal from './components/ReviewModal';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [user, setUser] = useState<User | null>(null);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<Mechanic | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [lang, setLang] = useState<Language>('en');
  const [aiSearchTerm, setAiSearchTerm] = useState('');
  const [aiHelpInitialInput, setAiHelpInitialInput] = useState('');
  const [selectedMechanicForReview, setSelectedMechanicForReview] = useState<Mechanic | null>(null);
  const [currentRole, setCurrentRole] = useState<UserRole>('motorist');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);

  const t = translations[lang];

  const handleAISearch = (term: string) => {
    setAiSearchTerm(term);
    setView('find');
  };

  const handleMechanicView = async (mechanicId: string) => {
    try {
      const mechanicRef = doc(db, 'mechanics', mechanicId);
      await updateDoc(mechanicRef, {
        viewCount: increment(1)
      });
    } catch (error) {
      console.error("Error incrementing view count:", error);
    }
  };

  useEffect(() => {
    if (view !== 'ai-help') {
      setAiHelpInitialInput('');
    }
  }, [view]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
      });
    }
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    const handleFirestoreError = (error: any, operationType: string, path: string | null) => {
      const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
          userId: auth.currentUser?.uid,
          email: auth.currentUser?.email,
          emailVerified: auth.currentUser?.emailVerified,
          isAnonymous: auth.currentUser?.isAnonymous,
        },
        operationType,
        path
      };
      console.error('Firestore Error: ', JSON.stringify(errInfo));
    };

    const path = 'mechanics';
    const q = query(collection(db, path));
    const unsubscribeMechanics = onSnapshot(q, (snapshot) => {
      const mechanicsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Mechanic[];
      setMechanics(mechanicsData);
    }, (error) => {
      handleFirestoreError(error, 'get', path);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeMechanics();
    };
  }, []);

  useEffect(() => {
    if (currentRole !== 'admin') {
      setTotalUsers(0);
      return;
    }

    const handleFirestoreError = (error: any, operationType: string, path: string | null) => {
      const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
          userId: auth.currentUser?.uid,
          email: auth.currentUser?.email,
          emailVerified: auth.currentUser?.emailVerified,
          isAnonymous: auth.currentUser?.isAnonymous,
        },
        operationType,
        path
      };
      console.error('Firestore Error: ', JSON.stringify(errInfo));
    };

    const usersPath = 'users';
    const unsubscribeUsers = onSnapshot(collection(db, usersPath), (snapshot) => {
      setTotalUsers(snapshot.size);
    }, (error) => {
      handleFirestoreError(error, 'get', usersPath);
    });

    return () => {
      unsubscribeUsers();
    };
  }, [currentRole]);

  useEffect(() => {
    if (user && mechanics.length > 0) {
      const profile = mechanics.find(m => m.uid === user.uid);
      setUserProfile(profile || null);
      
      // Set initial role
      if (user.email === 'josephgathura@gmail.com') {
        setCurrentRole('admin');
      } else if (profile) {
        setCurrentRole('mechanic');
      } else {
        setCurrentRole('motorist');
      }
    } else {
      setUserProfile(null);
      setCurrentRole('motorist');
    }
  }, [user, mechanics]);

  const handleLogin = async () => {
    if (isLoggingIn) return;
    
    setIsLoggingIn(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedUser = result.user;
      
      // Track user in Firestore
      if (loggedUser) {
        const userDoc = doc(db, 'users', loggedUser.uid);
        await setDoc(userDoc, {
          email: loggedUser.email,
          displayName: loggedUser.displayName,
          photoURL: loggedUser.photoURL,
          lastLogin: serverTimestamp()
        }, { merge: true });
      }
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request') {
        console.log("Login popup already open or request cancelled.");
      } else if (error.code === 'auth/popup-closed-by-user') {
        console.log("Login popup closed by user.");
      } else {
        console.error("Login failed:", error);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setView('home');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const renderView = () => {
    // Safeguard: Mechanics should only see Home, Find, and Register/Edit Profile
    if (currentRole === 'mechanic' && ['ai-help', 'emergency', 'admin'].includes(view)) {
      setView('home');
      return null;
    }

    // Enforce mandatory sign-up for motorists for core features
    const isRestrictedView = ['find', 'ai-help', 'emergency'].includes(view);
    if (isRestrictedView && !user && currentRole === 'motorist') {
      return (
        <div className="max-w-2xl mx-auto py-20 px-4 text-center">
          <div className="bg-slate-900 p-12 rounded-3xl border border-slate-800 shadow-2xl">
            <div className="bg-orange-500/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
              <LogIn className="w-10 h-10 text-orange-500" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Sign In Required</h2>
            <p className="text-slate-400 mb-8">
              To access our network of mechanics and AI diagnostics, please sign in with your Google account.
            </p>
            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-xl font-bold transition-all disabled:opacity-50"
            >
              {isLoggingIn ? "Signing In..." : "Sign In with Google"}
            </button>
          </div>
        </div>
      );
    }

    switch (view) {
      case 'home':
        return <Hero setView={setView} hasProfile={!!userProfile} lang={lang} />;
      case 'find':
        return (
          <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden">
            <div className="w-full lg:w-1/3 h-1/2 lg:h-full overflow-y-auto p-4 bg-gray-50 border-r border-gray-200">
              <MechanicList 
                mechanics={mechanics} 
                userLocation={userLocation} 
                lang={lang} 
                initialSearch={aiSearchTerm}
                onSearchReset={() => setAiSearchTerm('')}
                onReviewClick={(m) => setSelectedMechanicForReview(m)}
                onMechanicView={handleMechanicView}
                onAiHelpClick={(specialty) => {
                  setAiHelpInitialInput(`My car has a problem with ${specialty}. Can you help?`);
                  setView('ai-help');
                }}
              />
            </div>
            <div className="w-full lg:w-2/3 h-1/2 lg:h-full relative z-0">
              <MechanicMap mechanics={mechanics} onMechanicView={handleMechanicView} />
            </div>
          </div>
        );
      case 'register':
        return (
          <RegistrationForm 
            user={user} 
            onLogin={handleLogin} 
            setView={setView} 
            existingProfile={userProfile} 
            isLoggingIn={isLoggingIn}
          />
        );
      case 'ai-help':
        return (
          <AIDiagnostic 
            onFindMechanic={handleAISearch} 
            onClose={() => setView('home')}
            lang={lang} 
            initialInput={aiHelpInitialInput}
          />
        );
      case 'emergency':
        return <EmergencyContacts />;
      case 'admin':
        return currentRole === 'admin' ? (
          <AdminDashboard mechanics={mechanics} lang={lang} setView={setView} totalUsers={totalUsers} />
        ) : (
          <Hero setView={setView} hasProfile={!!userProfile} lang={lang} />
        );
      default:
        return <Hero setView={setView} hasProfile={!!userProfile} lang={lang} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Wrench className="w-12 h-12 text-orange-500" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-orange-500/30">
      <Navbar 
        view={view} 
        setView={setView} 
        user={user} 
        onLogin={handleLogin}
        onLogout={handleLogout}
        isMenuOpen={isMenuOpen}
        setIsMenuOpen={setIsMenuOpen}
        hasProfile={!!userProfile}
        lang={lang}
        setLang={setLang}
        currentRole={currentRole}
        isLoggingIn={isLoggingIn}
      />
      
      <main className="pt-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quick Action Button for AI Help */}
      {view !== 'ai-help' && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setView('ai-help')}
          className="fixed bottom-6 right-6 z-50 bg-orange-600 text-white p-4 rounded-full shadow-2xl shadow-orange-600/20 flex items-center gap-2 group"
        >
          <BrainCircuit className="w-6 h-6" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap font-medium">
            AI Diagnostic
          </span>
        </motion.button>
      )}

      <AnimatePresence>
        {selectedMechanicForReview && (
          <ReviewModal 
            mechanic={selectedMechanicForReview}
            user={user}
            onClose={() => setSelectedMechanicForReview(null)}
            lang={lang}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
