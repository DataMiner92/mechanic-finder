export interface Location {
  lat: number;
  lng: number;
  highway: string;
  town?: string;
}

export interface Mechanic {
  id: string;
  uid: string;
  name: string;
  phone: string;
  specialties: string[];
  location: Location;
  rating: number;
  reviewCount?: number;
  viewCount?: number;
  isAvailable: boolean;
  isVerified?: boolean;
  createdAt: any;
  updatedAt?: any;
}

export type View = 'home' | 'find' | 'register' | 'ai-help' | 'emergency' | 'about' | 'admin';

export type Language = 'en' | 'sw';

export type UserRole = 'motorist' | 'mechanic' | 'admin';
