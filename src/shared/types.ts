export type CategorySlug = 'hair-care' | 'face-care' | 'body-wellness';

export type VesselType = 'pump' | 'dropper' | 'jar';

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'name-asc';

export interface Product {
  id: string;
  slug: string;
  sku: string;
  ritualNumber: string;
  name: string;
  category: CategorySlug;
  categoryLabel: string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  originalPrice: number;
  size: string;
  label: string;
  targetConcern: string;
  formulaType: string;
  keyBotanicals: string[];
  inci: string;
  directions: string;
  ritualSteps: { step: string; title: string; detail: string }[];
  benefits: string[];
  caution: string;
  originNote: string;
  phRange: string;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  image: string;
  vesselType: VesselType;
  vesselTint: string;
  liquidTint: string;
  accentHex: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  size: string;
  categoryLabel: string;
  price: number;
  originalPrice: number;
  quantity: number;
  image: string;
  vesselType: VesselType;
  vesselTint: string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  author: string;
  location: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export type OrderStatus = 'pending' | 'processing' | 'dispatched' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  discountSavings: number;
  voucherCode?: string;
  voucherDiscount?: number;
  shippingCost: number;
  vatIncluded: number;
  total: number;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  inquiryNature?: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'resolved';
  createdAt: string;
}

export interface CancellationRequest {
  id: string;
  orderNumber: string;
  reason: string;
  email?: string;
  status: 'received' | 'approved' | 'dispatched';
  createdAt: string;
}

export interface Complaint {
  id: string;
  subject: string;
  orderNumber?: string;
  description: string;
  email?: string;
  status: 'acknowledged' | 'investigating' | 'resolved';
  createdAt: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  postcode?: string;
  createdAt: string;
}

export interface CookiePreferences {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export interface NewsletterSubscription {
  id: string;
  email: string;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  category: 'Formulation' | 'Shipping' | 'Returns' | 'Ingredients';
  question: string;
  answer: string;
}

export type LegalSlug =
  | 'privacy-policy'
  | 'terms-and-conditions'
  | 'delivery'
  | 'returns-refunds'
  | 'cookie-policy'
  | 'cancellation'
  | 'payment'
  | 'vat-tax'
  | 'accessibility'
  | 'complaints'
  | 'contact-company';

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: CategorySlug | 'all'; query?: string }
  | { page: 'product'; slug: string }
  | { page: 'about' }
  | { page: 'our-story' }
  | { page: 'contact' }
  | { page: 'faq' }
  | { page: 'reviews' }
  | { page: 'wishlist' }
  | { page: 'cart' }
  | { page: 'account' }
  | { page: 'checkout' }
  | { page: 'order-confirmation'; orderId: string }
  | { page: 'legal'; topic: LegalSlug }
  | { page: 'admin' };
