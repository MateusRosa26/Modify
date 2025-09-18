// Tipos centralizados para o sistema de wishlist
export interface WishlistItem {
  id: string;
  name: string;
  price?: number;
  image?: string;
  type?: 'product' | 'store';
  // Campos específicos de loja
  rating?: number;
  reviewCount?: number;
  bio?: string;
  avatar?: string;
  // Campos específicos de produto
  color?: string;
  size?: string;
}

export interface StoreWishlistItem extends WishlistItem {
  type: 'store';
  rating: number;
  reviewCount: number;
  bio: string;
  avatar: string;
}

export interface ProductWishlistItem extends WishlistItem {
  type: 'product';
  price: number;
  image: string;
  color?: string;
  size?: string;
}

export type WishlistType = 'product' | 'store';

export interface WishlistContextType {
  items: WishlistItem[];
  addItem: (item: WishlistItem) => void;
  removeItem: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  getItemsByType?: (type: WishlistType) => WishlistItem[];
  isLoading?: boolean;
  selectedType?: WishlistType;
  setSelectedType?: (type: WishlistType) => void;
}

export interface WishlistTypeSwitchProps {
  selectedType: WishlistType;
  onTypeChange: (type: WishlistType) => void;
}

export interface StoreWishlistCardProps {
  store: StoreWishlistItem;
  onRemove: (id: string) => void;
  onPress?: () => void;
}
