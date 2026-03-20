export type StampShape = "rectangle" | "round" | "square";

export type StampCategory =
  | "classic"
  | "round"
  | "pocket"
  | "square"
  | "pen"
  | "signs";

export type InkColor = "blue" | "black" | "red" | "green";

export type BodyColor = "black" | "grey" | "white" | "blue" | "red" | "green" | "pink";

export interface CustomColor {
  hex: string;
  name: string; // π.χ. "Μαύρο", "Λευκό", "Χρυσό"
}

export interface CustomBodyColor {
  image: string; // thumbnail π.χ. "/images/stamps/body/PR_4912_black-150x150.jpg"
  name: string;  // π.χ. "Μαύρο"
  mainImage?: string; // 900px hero image π.χ. "/images/stamps/pocket-9512/black.jpg"
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "completed"
  | "cancelled";

export type PaymentMethod =
  | "vivawallet"
  | "paypal"
  | "cod"
  | "bank_transfer";

export type ShippingMethod = "courier" | "pickup";

export interface StampModel {
  id: string;
  slug: string;
  name: string;
  description: string;
  widthMm: number;
  heightMm: number;
  maxLines: number;
  shape: StampShape;
  category: StampCategory;
  price: number;
  image: string;
  inkColors: InkColor[];
  bodyColors: BodyColor[];
  // Signs-only pricing add-ons
  woodBasePrice?: number;
  goldSurcharge?: number;
  designServicePrice?: number;
  availableColors?: CustomColor[];
  customBodyColors?: CustomBodyColor[];
}

export interface Order {
  id: string;
  customerId: string;
  stampModelId: string;
  designSvg: string;
  printSvg: string;
  inkColor: InkColor;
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
