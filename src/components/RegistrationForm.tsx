import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { View, Mechanic } from '../types';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { 
  Wrench, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  ArrowRight, 
  TrendingUp, 
  ShieldCheck,
  Navigation
} from 'lucide-react';

interface RegistrationFormProps {
  user: User | null;
  onLogin: () => void;
  setView: (view: View) => void;
  existingProfile?: Mechanic | null;
  isLoggingIn?: boolean;
}

export default function RegistrationForm({ user, onLogin, setView, existingProfile, isLoggingIn }: RegistrationFormProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    highway: 'A104 (Mombasa Road / Waiyaki Way)',
    town: '',
    specialties: '',
    isAvailable: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (existingProfile) {
      setFormData({
        name: existingProfile.name,
        phone: existingProfile.phone,
        highway: existingProfile.location.highway,
        town: existingProfile.location.town || '',
        specialties: existingProfile.specialties.join(', '),
        isAvailable: existingProfile.isAvailable,
      });
    }
  }, [existingProfile]);

  const highways = [
    'A104 (Mombasa Road / Waiyaki Way)',
    'A2 (Thika Road)',
    'A8 (Nairobi - Nakuru - Eldoret)',
    'A1 (Kisumu - Kakamega)',
    'Southern Bypass',
    'Eastern Bypass',
    'Northern Bypass',
    'Other'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const handleFirestoreError = (error: any, operationType: string, path: string | null) => {
      const errInfo = {
        error: error instanceof Error ? error.message : String(error),
        authInfo: {
          userId: user?.uid,
          email: user?.email,
          emailVerified: user?.emailVerified,
          isAnonymous: user?.isAnonymous,
        },
        operationType,
        path
      };
      console.error('Firestore Error: ', JSON.stringify(errInfo));
    };

    setIsSubmitting(true);
    const path = 'mechanics';
    try {
      const data = {
        uid: user.uid,
        name: formData.name || user.displayName,
        phone: formData.phone,
        specialties: formData.specialties.split(',').map(s => s.trim()),
        location: {
          lat: existingProfile?.location.lat || -1.2921 + (Math.random() - 0.5) * 0.1,
          lng: existingProfile?.location.lng || 36.8219 + (Math.random() - 0.5) * 0.1,
          highway: formData.highway,
          town: formData.town
        },
        rating: existingProfile?.rating || 5.0,
        viewCount: existingProfile?.viewCount || 0,
        isAvailable: formData.isAvailable,
        isVerified: existingProfile?.isVerified || false,
        updatedAt: serverTimestamp(),
        ...(existingProfile ? {} : { createdAt: serverTimestamp() })
      };

      if (existingProfile) {
        await updateDoc(doc(db, path, existingProfile.id), data);
      } else {
        await addDoc(collection(db, path), data);
      }
      setIsSuccess(true);
    } catch (error) {
      handleFirestoreError(error, existingProfile ? 'update' : 'create', path);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-900 p-12 rounded-3xl border border-slate-800 shadow-2xl"
        >
          <div className="bg-green-500/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-3xl font-bold mb-4">
            {existingProfile ? "Profile Updated!" : "Welcome to the Network!"}
          </h2>
          <p className="text-slate-400 mb-8">
            {existingProfile 
              ? "Your changes have been saved successfully." 
              : `Your profile is now live. Motorists on ${formData.highway} can now find you when they need help.`}
          </p>
          <button
            onClick={() => setView('find')}
            className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-4 rounded-xl font-bold transition-all"
          >
            View the Map
          </button>
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden flex flex-col md:flex-row">
          <div className="md:w-1/2 p-10 bg-gradient-to-br from-orange-600 to-orange-800 flex flex-col justify-center">
            <h2 className="text-4xl font-bold text-white mb-6">Grow Your Mechanic Business</h2>
            <ul className="space-y-6">
              <li className="flex items-start gap-4">
                <div className="bg-white/20 p-2 rounded-lg"><TrendingUp className="w-5 h-5 text-white" /></div>
                <div>
                  <p className="font-bold text-white">Increase Daily Income</p>
                  <p className="text-orange-100 text-sm">Get calls from travelers who wouldn't find you otherwise.</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="bg-white/20 p-2 rounded-lg"><Navigation className="w-5 h-5 text-white" /></div>
                <div>
                  <p className="font-bold text-white">Highway Visibility</p>
                  <p className="text-orange-100 text-sm">Be the first choice for motorists on major Kenyan routes.</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="bg-white/20 p-2 rounded-lg"><ShieldCheck className="w-5 h-5 text-white" /></div>
                <div>
                  <p className="font-bold text-white">Free Marketing</p>
                  <p className="text-orange-100 text-sm">We handle the tech, you handle the wrenches.</p>
                </div>
              </li>
            </ul>
          </div>
          <div className="md:w-1/2 p-10 flex flex-col justify-center items-center text-center">
            <Wrench className="w-16 h-16 text-orange-500 mb-6" />
            <h3 className="text-2xl font-bold mb-4">Ready to Join?</h3>
            <p className="text-slate-400 mb-8">Sign in with your Google account to create your professional mechanic profile.</p>
            <button
              onClick={onLogin}
              disabled={isLoggingIn}
              className="w-full flex items-center justify-center gap-3 bg-white text-slate-900 py-4 rounded-xl font-bold hover:bg-slate-100 transition-all disabled:opacity-50"
            >
              <img src="https://www.google.com/favicon.ico" className={cn("w-5 h-5", isLoggingIn && "animate-pulse")} alt="Google" />
              {isLoggingIn ? "Signing In..." : "Sign in with Google"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="bg-slate-900 p-8 md:p-12 rounded-3xl border border-slate-800 shadow-2xl">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-bold">{existingProfile ? "Edit Profile" : "Register Workshop"}</h2>
          <div className="flex gap-2">
            {[1, 2].map(i => (
              <div key={i} className={cn("w-8 h-1.5 rounded-full", step >= i ? "bg-orange-500" : "bg-slate-800")} />
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 ? (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Business or Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Kamau Auto Repairs"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Contact Phone Number</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  placeholder="e.g. 0712345678"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
                />
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
              >
                Next Step
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Primary Highway</label>
                <select
                  value={formData.highway}
                  onChange={e => setFormData({...formData, highway: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
                >
                  {highways.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Nearest Town</label>
                <input
                  type="text"
                  required
                  value={formData.town}
                  onChange={e => setFormData({...formData, town: e.target.value})}
                  placeholder="e.g. Mlolongo, Gilgil, Salgaa"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Specialties (comma separated)</label>
                <input
                  type="text"
                  value={formData.specialties}
                  onChange={e => setFormData({...formData, specialties: e.target.value})}
                  placeholder="e.g. Toyota, Diesel Engines, Brakes"
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
                />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                <div>
                  <p className="font-bold">Availability Status</p>
                  <p className="text-xs text-slate-400">Are you currently available to take calls?</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, isAvailable: !formData.isAvailable})}
                  className={cn(
                    "w-12 h-6 rounded-full relative transition-all duration-300",
                    formData.isAvailable ? "bg-green-600" : "bg-slate-600"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300",
                    formData.isAvailable ? "left-7" : "left-1"
                  )} />
                </button>
              </div>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-4 rounded-xl font-bold transition-all"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (existingProfile ? "Updating..." : "Registering...") : (existingProfile ? "Update Profile" : "Complete Registration")}
                </button>
              </div>
            </motion.div>
          )}
        </form>
      </div>
    </div>
  );
}
