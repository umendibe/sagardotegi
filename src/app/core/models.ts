export type Lang = 'eu' | 'es';

export interface Localized {
  eu: string;
  es: string;
}

export type ReservationStatus = 'pending' | 'confirmed' | 'denied';

export type ReservationChannel = 'web' | 'phone' | 'email';

export interface MenuOption {
  id: string;
  name: Localized;
  description: Localized;
  price: number;
  items: Localized[];
  category: 'grupo' | 'infantil' | 'vegetariano' | 'premium';
  audience: Localized[];
  minPeople: number;
  badge?: Localized;
  featured?: boolean;
}

export interface Product {
  id: string;
  name: Localized;
  description: Localized;
  price: number;
  stock: number;
  image: string;
  category: 'sidra' | 'packs' | 'otros';
  volume?: string;
}

export interface Reservation {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  people: number;
  menuId: string;
  status: ReservationStatus;
  createdAt: string;
  deposit: number;
  notes?: string;
  channel: ReservationChannel;
  lang?: string;
  table?: string;
}

export interface EventSpace {
  id: string;
  name: Localized;
  description: Localized;
  capacity: number;
  priceFrom: number;
  image: string;
  features: Localized[];
}

export interface AppNotification {
  id: string;
  kind: 'reservation' | 'stock' | 'event' | 'system';
  title: Localized;
  message: Localized;
  at: string;
  read: boolean;
}

export interface CartLine {
  productId: string;
  qty: number;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
}

export interface BookingSlot {
  time: string;
  label: string;
  capacity: number;
  booked: number;
}

export interface Order {
  id: string;
  lines: { product: Product; qty: number }[];
  subtotal: number;
  shipping: number;
  total: number;
  customer: { name: string; email: string; phone: string; address: string; city: string; zip: string; notes?: string };
  tracking: string;
  createdAt: string;
  payment: 'card' | 'transfer';
}
