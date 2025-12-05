import React, { createContext, useContext, ReactNode } from "react";
import { useCartInternal } from "../hooks/use-cart";

const CartContext = createContext<ReturnType<typeof useCartInternal> | undefined>(
  undefined
);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const cart = useCartInternal();

  return (
    <CartContext.Provider value={cart}>
      {children}
    </CartContext.Provider>
  );
};

export const useCartContext = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCartContext must be used within a CartProvider");
  }
  return context;
};

// Hook público useCart (evita require cycle)
export const useCart = () => {
  return useCartContext();
};

