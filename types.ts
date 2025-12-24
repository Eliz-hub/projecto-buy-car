
export enum FuelType {
  Petrol = 'Gasolina',
  Diesel = 'Diesel',
  Electric = 'Elétrico',
  Hybrid = 'Híbrido',
}

export enum TransmissionType {
  Manual = 'Manual',
  Automatic = 'Automático',
}

export enum SellerType {
  Dealership = 'Parque',
  Individual = 'Particular',
}

export enum VehicleStatus {
  Active = 'Ativo',
  Pending = 'Pendente',
  Sold = 'Vendido',
  Paused = 'Pausado',
}

export interface Review {
  id: number;
  author: string;
  rating: number; // out of 5
  comment: string;
  date: string;
}

export interface Seller {
  id: number;
  name: string;
  type: SellerType;
  avatarUrl: string;
  location: string;
  verified: boolean;
  isAdmin?: boolean;
  // FIX: Add optional password property to support mock authentication logic, resolving a type error in LoginPage.
  password?: string;
  reviews: Review[];
  // FIX: Add optional vehicles property to Seller, which User will inherit.
  // This is needed because API calls for sellers/users include their vehicles.
  vehicles?: Vehicle[];
  documents?: string[];
  verificationStatus?: 'Pending' | 'Verified' | 'NotVerified';
}

// User type extends Seller for authentication
export interface User extends Seller {
  email: string;
  favorites: number[];
}

export interface Vehicle {
  id: number;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuelType: FuelType;
  transmission: TransmissionType;
  description: string;
  images: string[];
  sellerId: number;
  isFeatured: boolean;
  location: string;
  postedDate: string;
  status: VehicleStatus;
  views: number;
  contacts: number;
  documents?: string[];
}

// --- Messaging Types ---

export interface Message {
  id: number;
  senderId: number;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface Conversation {
  id: number;
  vehicleId: number;
  participantIds: number[];
  messages: Message[];
}