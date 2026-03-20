export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  paperType: string | null;
  customText: string | null;
  designSvg: string | null;
  canvasJson: string | null;
  unitPrice: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
}

export async function fetchCart(): Promise<Cart> {
  const res = await fetch("/api/cart", { cache: "no-store" });
  return res.json();
}

export async function addToCart(item: {
  productId: string;
  quantity?: number;
  paperType?: string;
  customText?: string;
  designSvg?: string;
  canvasJson?: string;
  unitPrice: number;
}): Promise<Cart> {
  const res = await fetch("/api/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  return res.json();
}

export async function updateCartItem(id: string, quantity: number): Promise<CartItem> {
  const res = await fetch(`/api/cart/items/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
  });
  return res.json();
}

export async function removeCartItem(id: string): Promise<void> {
  await fetch(`/api/cart/items/${id}`, { method: "DELETE" });
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
