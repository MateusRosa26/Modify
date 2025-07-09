import { useQuery } from '@tanstack/react-query';
import { WishlistItem } from '../types/user';
import { wishlistItems } from '../data/wishlist';

export const useWishlist = () =>
  useQuery<WishlistItem[]>({
    queryKey: ['wishlist'],
    queryFn: async () => wishlistItems,
  });

export const useWishlistItem = (itemId: string) =>
  useQuery<WishlistItem | undefined>({
    queryKey: ['wishlist', itemId],
    queryFn: async () => wishlistItems.find(item => item.id === itemId),
    enabled: !!itemId,
  }); 