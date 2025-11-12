import React, { createContext, useContext, ReactNode } from "react";
import { useWishlistSupabase } from "../features/wishlist/hooks/use-wishlist-supabase";
import { WishlistItem, WishlistContextType } from "../features/wishlist/types/wishlist";

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const wishlistSupabase = useWishlistSupabase();

  // Adicionar type padrão para compatibilidade com código existente
  const addItem = (item: WishlistItem) => {
    console.log('🎯 [WISHLIST CONTEXT] addItem recebido:', JSON.stringify(item, null, 2));
    const itemWithType = {
      ...item,
      type: item.type || 'product' // Padrão para produto se não especificado
    };
    console.log('🎯 [WISHLIST CONTEXT] Item com type:', JSON.stringify(itemWithType, null, 2));
    wishlistSupabase.addItem(itemWithType);
  };

  return (
    <WishlistContext.Provider
      value={{ 
        items: wishlistSupabase.items,
        addItem,
        removeItem: wishlistSupabase.removeItem,
        isInWishlist: wishlistSupabase.isInWishlist,
        getItemsByType: wishlistSupabase.getItemsByType,
        isLoading: wishlistSupabase.isLoading,
        selectedType: wishlistSupabase.selectedType,
        setSelectedType: wishlistSupabase.setSelectedType
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlistContext = () => {
  const context = useContext(WishlistContext);
  if (!context)
    throw new Error(
      "useWishlistContext must be used within a WishlistProvider"
    );
  return context;
};
