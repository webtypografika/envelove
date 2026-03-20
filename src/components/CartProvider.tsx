"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { Cart, CartItem } from "@/lib/cart";
import { fetchCart, addToCart as apiAddToCart, updateCartItem as apiUpdateItem, removeCartItem as apiRemoveItem, cartCount, cartTotal } from "@/lib/cart";

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  count: number;
  total: number;
  addItem: (item: {
    stampModelId: string;
    designSvg?: string;
    printSvg?: string;
    canvasJson?: string;
    inkColor?: string;
    bodyColor?: string;
    metalColor?: string;
    withWood?: boolean;
    designService?: boolean;
    unitPrice: number;
  }) => Promise<void>;
  updateItem: (id: string, quantity: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchCart();
      setCart(data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = useCallback(async (item: Parameters<CartContextType["addItem"]>[0]) => {
    const updated = await apiAddToCart(item);
    setCart(updated);
  }, []);

  const updateItem = useCallback(async (id: string, quantity: number) => {
    await apiUpdateItem(id, quantity);
    await refresh();
  }, [refresh]);

  const removeItem = useCallback(async (id: string) => {
    await apiRemoveItem(id);
    await refresh();
  }, [refresh]);

  const items: CartItem[] = cart?.items ?? [];

  return (
    <CartContext value={{
      cart,
      loading,
      count: cartCount(items),
      total: cartTotal(items),
      addItem,
      updateItem,
      removeItem,
      refresh,
    }}>
      {children}
    </CartContext>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
