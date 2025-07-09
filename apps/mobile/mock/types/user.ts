export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  joinedDate: string;
  verified: boolean;
  preferences: UserPreferences;
  stats: UserStats;
}

export interface UserPreferences {
  language: 'en' | 'es' | 'pt';
  currency: 'USD' | 'EUR' | 'BRL';
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    marketing: boolean;
  };
  privacy: {
    showEmail: boolean;
    showPhone: boolean;
    showProfile: boolean;
  };
}

export interface UserStats {
  totalOrders: number;
  totalSpent: number;
  wishlistItems: number;
  reviewsGiven: number;
  loyaltyPoints: number;
}

export interface Order {
  id: string;
  userId: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  orderDate: string;
  estimatedDelivery?: string;
  deliveredDate?: string;
  totalAmount: number;
  shippingCost: number;
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  trackingNumber?: string;
  notes?: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  sellerId: string;
  sellerName: string;
  quantity: number;
  price: number;
  size?: string;
  color?: string;
  customization?: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string; // 'Home', 'Work', 'Other'
  recipientName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone?: string;
  isDefault: boolean;
  instructions?: string;
}

export interface PaymentMethod {
  id: string;
  userId: string;
  type: 'credit_card' | 'debit_card' | 'paypal' | 'pix' | 'bank_transfer';
  brand?: string; // 'visa', 'mastercard', 'amex'
  lastFourDigits?: string;
  expiryMonth?: number;
  expiryYear?: number;
  holderName?: string;
  isDefault: boolean;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  sellerId: string;
  sellerName: string;
  addedDate: string;
  available: boolean;
  size?: string;
  color?: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  category: 'order' | 'payment' | 'shipping' | 'product' | 'account' | 'other';
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  description: string;
  createdDate: string;
  updatedDate: string;
  messages: SupportMessage[];
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderType: 'user' | 'support_agent';
  message: string;
  timestamp: string;
  attachments?: string[];
}

export interface Notification {
  id: string;
  userId: string;
  type: 'order_update' | 'payment_received' | 'shipping_update' | 'promotion' | 'review_request' | 'support_response';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  imageUrl?: string;
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  orderId: string;
  rating: number;
  comment: string;
  images?: string[];
  createdDate: string;
  helpful: number;
  verified: boolean;
}

export interface LoyaltyProgram {
  id: string;
  userId: string;
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  points: number;
  pointsToNextLevel: number;
  benefits: string[];
  history: LoyaltyTransaction[];
}

export interface LoyaltyTransaction {
  id: string;
  type: 'earned' | 'redeemed';
  points: number;
  description: string;
  timestamp: string;
  orderId?: string;
} 