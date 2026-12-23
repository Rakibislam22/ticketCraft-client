export type Role = 'attendee' | 'organizer' | 'admin';

export type UserStatus = 'active' | 'blocked';

export type Category =
  | 'music'
  | 'tech'
  | 'sports'
  | 'food'
  | 'art'
  | 'business'
  | 'education'
  | 'other';

export type EventStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export type OrderStatus = 'pending' | 'paid' | 'cancelled' | 'expired';

export type PaymentStatus = 'unpaid' | 'paid';

export type EventSort =
  | 'date_asc'
  | 'date_desc'
  | 'price_asc'
  | 'price_desc'
  | 'newest';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  photoUrl: string | null;
  authProvider: 'password' | 'google';
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: Category;
  venue: string;
  city: string;
  startsAt: string;
  imageUrl: string | null;
  priceMinor: number;
  currency: string;
  totalSeats: number;
  availableSeats: number;
  maxPerOrder: number;
  status: EventStatus;
  rejectionReason: string | null;
  organizer: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  event: {
    id: string;
    title: string;
    startsAt: string;
    venue: string;
    city: string;
    imageUrl: string | null;
  };
  user?: {
    id: string;
    name: string;
    email: string;
  };
  quantity: number;
  unitPriceMinor: number;
  totalMinor: number;
  currency: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  expiresAt: string | null;
  paidAt: string | null;
  ticketCodes: string[];
  checkoutUrl?: string;
  stripeSessionId?: string;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}
