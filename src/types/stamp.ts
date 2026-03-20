// ─── Invitation Types ─────────────────────────────────────

export type InvitationCategory = "gamou" | "vaptisis" | "paidiko" | "etairiki";

export type PaperType = "smooth" | "cotton" | "laid" | "kraft";

export type InvitationSize = "A5" | "A6" | "square" | "DL";

export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

export type PaymentMethod = "vivawallet" | "paypal" | "cod" | "bank_transfer";

export type ShippingMethod = "courier" | "pickup";

export interface InvitationModel {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: InvitationCategory;
  price: number; // τιμή ανά τεμάχιο (βασική)
  minQuantity: number;
  image: string;
  images?: string[]; // gallery
  size: InvitationSize;
  paperTypes: PaperType[];
  includesEnvelope: boolean;
  colors?: string[]; // available color variations
}

export interface Order {
  id: string;
  customerId: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: "pending" | "paid" | "failed";
  elorusInvoiceId?: string;
  courierVoucher?: string;
  trackingNumber?: string;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  email: string;
  name: string;
  phone?: string;
  company?: string;
  afm?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

// ─── Backward compatibility aliases ──────────────────────
// These map old stamp types to invitation types so we can
// migrate incrementally without breaking every import.
export type StampCategory = InvitationCategory;
export type StampModel = InvitationModel;
