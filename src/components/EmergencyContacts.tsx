import React from 'react';
import { Phone, ShieldAlert, HeartPulse, Truck, AlertCircle, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export default function EmergencyContacts() {
  const contacts = [
    { name: 'Police Emergency', number: '999', icon: ShieldAlert, color: 'bg-red-500' },
    { name: 'Police (Alternative)', number: '112', icon: ShieldAlert, color: 'bg-red-600' },
    { name: 'Ambulance (Red Cross)', number: '1199', icon: HeartPulse, color: 'bg-rose-500' },
    { name: 'Fire Department', number: '999', icon: AlertCircle, color: 'bg-orange-600' },
    { name: 'AA Kenya (Towing)', number: '0709 933 000', icon: Truck, color: 'bg-blue-600' },
    { name: 'St. John Ambulance', number: '0721 225 285', icon: HeartPulse, color: 'bg-green-600' },
  ];

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold mb-4">Emergency Contacts</h2>
        <p className="text-slate-400">Quick access to essential services across Kenya. Stay safe on the road.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {contacts.map((contact, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={contact.name}
            className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex items-center justify-between group hover:border-orange-500/50 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className={`${contact.color} p-3 rounded-xl shadow-lg`}>
                <contact.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg">{contact.name}</h3>
                <p className="text-slate-400 text-sm">Available 24/7</p>
              </div>
            </div>
            <a
              href={`tel:${contact.number.replace(/\s/g, '')}`}
              className="bg-slate-800 hover:bg-orange-600 text-white p-4 rounded-xl transition-all flex items-center gap-2"
            >
              <Phone className="w-5 h-5" />
              <span className="font-bold">{contact.number}</span>
            </a>
          </motion.div>
        ))}
      </div>

      <div className="mt-12 bg-orange-600/10 border border-orange-500/20 p-8 rounded-3xl">
        <div className="flex items-start gap-4">
          <AlertCircle className="w-8 h-8 text-orange-500 flex-shrink-0" />
          <div>
            <h3 className="text-xl font-bold text-orange-500 mb-2">Roadside Safety Tips</h3>
            <ul className="space-y-3 text-slate-300 text-sm list-disc pl-4">
              <li>Pull over as far as possible to the left side of the road.</li>
              <li>Turn on your hazard lights immediately.</li>
              <li>Place your warning triangles at least 50 meters behind and in front of your vehicle.</li>
              <li>If it's dark, keep your interior lights on so you're visible.</li>
              <li>Stay inside your car if you feel unsafe or the road is busy.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
