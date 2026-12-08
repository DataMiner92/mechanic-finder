import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Mechanic } from '../types';
import { Wrench, Phone, MapPin, Star, ShieldCheck, Eye } from 'lucide-react';

// Fix for default marker icons in Leaflet with React
const markerIcon2x = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png';
const markerIcon = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png';
const markerShadow = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const mechanicIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface MechanicMapProps {
  mechanics: Mechanic[];
  onMechanicView?: (mechanicId: string) => void;
}

function ChangeView({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export default function MechanicMap({ mechanics, onMechanicView }: MechanicMapProps) {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const defaultCenter: [number, number] = [-1.2921, 36.8219]; // Nairobi

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        () => {
          console.log("Geolocation permission denied");
        }
      );
    }
  }, []);

  return (
    <div className="w-full h-full">
      <MapContainer 
        center={userLocation || defaultCenter} 
        zoom={12} 
        className="w-full h-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {userLocation && (
          <Marker position={userLocation}>
            <Popup>You are here</Popup>
          </Marker>
        )}

        {mechanics.map((mechanic) => (
          <Marker 
            key={mechanic.id} 
            position={[mechanic.location.lat, mechanic.location.lng]}
            icon={mechanicIcon}
          >
            <Popup className="custom-popup">
              <div className="p-1 min-w-[180px]">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-slate-900 text-base">{mechanic.name}</h3>
                    {mechanic.isVerified && <ShieldCheck className="w-4 h-4 text-blue-500" />}
                  </div>
                  <div className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                    mechanic.isAvailable ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}>
                    {mechanic.isAvailable ? "Available" : "Busy"}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-orange-600 mb-2">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-xs font-bold">{mechanic.rating || 5.0}</span>
                  <div className="flex items-center gap-1 text-slate-400 ml-2">
                    <Eye className="w-3 h-3" />
                    <span className="text-[10px] font-medium">{mechanic.viewCount || 0}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-slate-600 text-xs mb-1">
                  <MapPin className="w-3 h-3" />
                  <span>{mechanic.location.highway} - {mechanic.location.town}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 text-xs mb-3">
                  <Wrench className="w-3 h-3" />
                  <span className="truncate">{mechanic.specialties.join(', ')}</span>
                </div>
                <a 
                  href={`tel:${mechanic.phone}`}
                  onClick={() => onMechanicView?.(mechanic.id)}
                  className="flex items-center justify-center gap-2 bg-orange-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20 active:scale-95"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Contact Mechanic
                </a>
              </div>
            </Popup>
          </Marker>
        ))}

        {userLocation && <ChangeView center={userLocation} zoom={13} />}
      </MapContainer>
    </div>
  );
}
