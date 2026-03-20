export interface CartItem {
  id: string;
  stampModelId: string;
  quantity: number;
  designSvg: string | null;
  printSvg: string | null;
  canvasJson: string | null;
  inkColor: string | null;
  bodyColor: string | null;
  metalColor: string | null;
  withWood: boolean;
  designService: boolean;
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
