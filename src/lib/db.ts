import { PrismaClient } from "@/generated/prisma/client";
import type { Cart, CartItem, Customer, Order, OrderItem, MagicToken, SavedDesign } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import crypto from "crypto";

// Prisma singleton (prevents multiple instances in dev/HMR)
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// Re-export Prisma types as Db* for backward compat
export type DbCart = Cart;
export type DbCartItem = CartItem;
export type DbCustomer = Customer;
export type DbOrder = Order;
export type DbOrderItem = OrderItem;
export type DbMagicToken = MagicToken;
export type DbSavedDesign = SavedDesign;

// ─── Helper: generate cuid-like ID ────────────────────────
function cuid(): string {
  return crypto.randomBytes(12).toString("hex");
}

// ─── Cart ──────────────────────────────────────────────────

export const cartDb = {
  async findBySession(sessionId: string): Promise<(Cart & { items: CartItem[] }) | null> {
    return prisma.cart.findUnique({
      where: { sessionId },
      include: { items: true },
    });
  },

  async findById(id: string): Promise<(Cart & { items: CartItem[] }) | null> {
    return prisma.cart.findUnique({
      where: { id },
      include: { items: true },
    });
  },

  async create(sessionId: string): Promise<Cart & { items: CartItem[] }> {
    return prisma.cart.create({
      data: { id: cuid(), sessionId },
      include: { items: true },
    });
  },

  async getOrCreate(sessionId: string): Promise<Cart & { items: CartItem[] }> {
    const existing = await this.findBySession(sessionId);
    if (existing) return existing;
    return this.create(sessionId);
  },
};

// ─── CartItem ─────────────────────────────────────────────

export const cartItemDb = {
  async create(data: {
    cartId: string;
    stampModelId: string;
    designSvg?: string | null;
    printSvg?: string | null;
    canvasJson?: string | null;
    inkColor?: string | null;
    bodyColor?: string | null;
    metalColor?: string | null;
    withWood?: boolean;
    designService?: boolean;
    unitPrice: number;
  }): Promise<CartItem> {
    return prisma.cartItem.create({
      data: {
        id: cuid(),
        cartId: data.cartId,
        stampModelId: data.stampModelId,
        quantity: 1,
        designSvg: data.designSvg ?? null,
        printSvg: data.printSvg ?? null,
        canvasJson: data.canvasJson ?? null,
        inkColor: data.inkColor ?? null,
        bodyColor: data.bodyColor ?? null,
        metalColor: data.metalColor ?? null,
        withWood: data.withWood ?? false,
        designService: data.designService ?? false,
        unitPrice: data.unitPrice,
      },
    });
  },

  async updateQuantity(id: string, quantity: number): Promise<CartItem | null> {
    return prisma.cartItem.update({
      where: { id },
      data: { quantity },
    });
  },

  async delete(id: string): Promise<void> {
    await prisma.cartItem.delete({ where: { id } });
  },

  async deleteByCart(cartId: string): Promise<void> {
    await prisma.cartItem.deleteMany({ where: { cartId } });
  },
};

// ─── Customer ──────────────────────────────────────────────

export const customerDb = {
  async findByEmail(email: string): Promise<Customer | null> {
    return prisma.customer.findUnique({ where: { email } });
  },

  async findById(id: string): Promise<Customer | null> {
    return prisma.customer.findUnique({ where: { id } });
  },

  async findBySessionToken(sessionToken: string): Promise<Customer | null> {
    return prisma.customer.findFirst({ where: { sessionToken } });
  },

  async create(data: {
    email: string;
    name: string;
    phone?: string | null;
    company?: string | null;
    afm?: string | null;
    doy?: string | null;
    address?: string | null;
    city?: string | null;
    postalCode?: string | null;
  }): Promise<Customer> {
    return prisma.customer.create({
      data: {
        id: cuid(),
        email: data.email,
        name: data.name,
        phone: data.phone ?? null,
        company: data.company ?? null,
        afm: data.afm ?? null,
        doy: data.doy ?? null,
        address: data.address ?? null,
        city: data.city ?? null,
        postalCode: data.postalCode ?? null,
      },
    });
  },

  async update(email: string, data: Partial<Omit<Customer, "id" | "email" | "createdAt" | "updatedAt">>): Promise<Customer> {
    return prisma.customer.update({
      where: { email },
      data,
    });
  },

  async updateById(id: string, data: Partial<Omit<Customer, "id" | "email" | "createdAt" | "updatedAt">>): Promise<Customer> {
    return prisma.customer.update({
      where: { id },
      data,
    });
  },

  async deleteById(id: string): Promise<void> {
    // Anonymize orders (set customerId to null) to preserve order history for accounting
    await prisma.order.updateMany({
      where: { customerId: id },
      data: { customerId: null },
    });
    // Cascade: savedDesigns, magicTokens, carts deleted by Prisma onDelete: Cascade
    await prisma.customer.delete({ where: { id } });
  },
};

// ─── MagicToken ───────────────────────────────────────────

export const magicTokenDb = {
  async create(data: { customerId: string; token: string; expiresAt: string }): Promise<MagicToken> {
    return prisma.magicToken.create({
      data: {
        id: cuid(),
        token: data.token,
        customerId: data.customerId,
        expiresAt: new Date(data.expiresAt),
      },
    });
  },

  async findByToken(token: string): Promise<MagicToken | null> {
    return prisma.magicToken.findUnique({ where: { token } });
  },

  async markUsed(id: string): Promise<void> {
    await prisma.magicToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  },
};

// ─── Order ─────────────────────────────────────────────────

export const orderDb = {
  async findById(id: string): Promise<(Order & { customer: Customer | null; items: OrderItem[] }) | null> {
    return prisma.order.findUnique({
      where: { id },
      include: { customer: true, items: true },
    });
  },

  async findByIdSimple(id: string): Promise<Order | null> {
    return prisma.order.findUnique({ where: { id } });
  },

  async findByPaymentId(paymentId: string): Promise<(Order & { customer: Customer | null; items: OrderItem[] }) | null> {
    return prisma.order.findFirst({
      where: { paymentId },
      include: { customer: true, items: true },
    });
  },

  async findByOrderNumber(orderNumber: string): Promise<(Order & { customer: Customer | null; items: OrderItem[] }) | null> {
    return prisma.order.findUnique({
      where: { orderNumber },
      include: { customer: true, items: true },
    });
  },

  async nextOrderNumber(): Promise<string> {
    const START = 11105;
    const last = await prisma.order.findFirst({
      where: { orderNumber: { startsWith: "stamp-" } },
      orderBy: { orderNumber: "desc" },
      select: { orderNumber: true },
    });
    let next = START;
    if (last) {
      const num = parseInt(last.orderNumber.replace("stamp-", ""), 10);
      if (!isNaN(num) && num >= START) next = num + 1;
    }
    return `stamp-${next}`;
  },

  async create(data: {
    orderNumber: string;
    customerId: string;
    status?: string;
    paymentMethod?: string;
    paymentStatus?: string;
    shippingMethod?: string;
    subtotal: number;
    shippingCost: number;
    codFee?: number;
    totalAmount: number;
    shippingName?: string;
    shippingAddress?: string;
    shippingCity?: string;
    shippingZip?: string;
    shippingPhone?: string;
    billingName?: string;
    billingAfm?: string;
    billingDoy?: string;
    billingAddress?: string;
    notes?: string;
    items: Array<{
      stampModelId: string;
      quantity: number;
      designSvg?: string | null;
      printSvg?: string | null;
      canvasJson?: string | null;
      inkColor?: string | null;
      bodyColor?: string | null;
      metalColor?: string | null;
      withWood?: boolean;
      designService?: boolean;
      unitPrice: number;
      totalPrice: number;
    }>;
  }): Promise<Order & { items: OrderItem[] }> {
    const id = cuid();
    return prisma.order.create({
      data: {
        id,
        orderNumber: data.orderNumber,
        customerId: data.customerId,
        status: data.status ?? "pending",
        paymentMethod: data.paymentMethod ?? null,
        paymentStatus: data.paymentStatus ?? "pending",
        shippingMethod: data.shippingMethod ?? "courier",
        subtotal: data.subtotal,
        shippingCost: data.shippingCost,
        codFee: data.codFee ?? 0,
        totalAmount: data.totalAmount,
        shippingName: data.shippingName ?? null,
        shippingAddress: data.shippingAddress ?? null,
        shippingCity: data.shippingCity ?? null,
        shippingZip: data.shippingZip ?? null,
        shippingPhone: data.shippingPhone ?? null,
        billingName: data.billingName ?? null,
        billingAfm: data.billingAfm ?? null,
        billingDoy: data.billingDoy ?? null,
        billingAddress: data.billingAddress ?? null,
        notes: data.notes ?? null,
        items: {
          create: data.items.map((item) => ({
            id: cuid(),
            stampModelId: item.stampModelId,
            quantity: item.quantity,
            designSvg: item.designSvg ?? null,
            printSvg: item.printSvg ?? null,
            canvasJson: item.canvasJson ?? null,
            inkColor: item.inkColor ?? null,
            bodyColor: item.bodyColor ?? null,
            metalColor: item.metalColor ?? null,
            withWood: item.withWood ?? false,
            designService: item.designService ?? false,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
          })),
        },
      },
      include: { items: true },
    });
  },

  async update(id: string, data: Partial<Omit<Order, "id" | "orderNumber" | "createdAt">>): Promise<Order> {
    return prisma.order.update({
      where: { id },
      data,
    });
  },

  async updateByOrderNumber(orderNumber: string, data: Partial<Omit<Order, "id" | "orderNumber" | "createdAt">>): Promise<void> {
    await prisma.order.update({
      where: { orderNumber },
      data,
    });
  },

  async remove(id: string): Promise<void> {
    // OrderItems cascade delete via schema
    await prisma.order.delete({ where: { id } });
  },

  async findMany(opts: {
    where?: { status?: string; customerId?: string };
    orderBy?: string;
    skip?: number;
    take?: number;
    includeCustomer?: boolean;
    includeItems?: boolean;
  } = {}): Promise<(Order & { customer?: Customer | null; items?: OrderItem[] })[]> {
    const where: Record<string, unknown> = {};
    if (opts.where?.status) where.status = opts.where.status;
    if (opts.where?.customerId) where.customerId = opts.where.customerId;

    return prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: opts.skip,
      take: opts.take,
      include: {
        customer: opts.includeCustomer ?? false,
        items: opts.includeItems ?? false,
      },
    });
  },

  async count(where?: { status?: string }): Promise<number> {
    const filter: Record<string, unknown> = {};
    if (where?.status) filter.status = where.status;
    return prisma.order.count({ where: filter });
  },
};

// ─── SavedDesign ──────────────────────────────────────────

export const savedDesignDb = {
  async findByCustomer(customerId: string): Promise<SavedDesign[]> {
    return prisma.savedDesign.findMany({
      where: { customerId },
      orderBy: { createdAt: "desc" },
    });
  },

  async findById(id: string): Promise<SavedDesign | null> {
    return prisma.savedDesign.findUnique({ where: { id } });
  },

  async create(data: {
    customerId: string;
    name: string;
    stampModelId: string;
    designSvg?: string | null;
    printSvg?: string | null;
    inkColor?: string | null;
    bodyColor?: string | null;
    metalColor?: string | null;
    withWood?: boolean;
  }): Promise<SavedDesign> {
    return prisma.savedDesign.create({
      data: {
        id: cuid(),
        customerId: data.customerId,
        name: data.name,
        stampModelId: data.stampModelId,
        designSvg: data.designSvg ?? null,
        printSvg: data.printSvg ?? null,
        inkColor: data.inkColor ?? null,
        bodyColor: data.bodyColor ?? null,
        metalColor: data.metalColor ?? null,
        withWood: data.withWood ?? false,
      },
    });
  },

  async delete(id: string): Promise<void> {
    await prisma.savedDesign.delete({ where: { id } });
  },
};
