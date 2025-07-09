import { User } from '../types/user';

export const currentUser: User = {
  id: 'user_001',
  name: 'Ana Carolina Silva',
  email: 'ana.silva@email.com',
  avatar: 'https://images.unsplash.com/photo-1494790108755-2616b332c943?w=300&h=300&fit=crop&crop=face',
  phone: '+55 11 99876-5432',
  dateOfBirth: '1992-05-15',
  gender: 'female',
  joinedDate: '2023-01-10',
  verified: true,
  preferences: {
    language: 'pt',
    currency: 'BRL',
    notifications: {
      email: true,
      push: true,
      sms: false,
      marketing: true,
    },
    privacy: {
      showEmail: false,
      showPhone: false,
      showProfile: true,
    },
  },
  stats: {
    totalOrders: 12,
    totalSpent: 2450.80,
    wishlistItems: 8,
    reviewsGiven: 9,
    loyaltyPoints: 1240,
  },
}; 