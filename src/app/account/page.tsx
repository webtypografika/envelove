"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { stampModels } from "@/data/stamps";
import { useCart } from "@/components/CartProvider";
import { inkHexToName, bodyColorNames } from "@/lib/color-names";

interface CustomerData {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  company: string | null;
  afm: string | null;
  doy: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
}

interface OrderItem {
  id: string;
  stampModelId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  designSvg: string | null;
  printSvg: string | null;
  canvasJson: string | null;
  inkColor: string | null;
  bodyColor: string | null;
  metalColor: string | null;
  withWood: boolean;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  trackingNumber: string | null;
  createdAt: string;
  items: OrderItem[];
}

const statusLabels: Record<string, string> = {
  awaiting_payment: "Αναμονή πληρωμής",
  pending: "Εκκρεμεί",
  processing: "Σε επεξεργασία",
  completed: "Ολοκληρώθηκε",
  cancelled: "Ακυρώθηκε",
};

const statusColors: Record<string, string> = {
  awaiting_payment: "bg-orange-100 text-orange-800",
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addItem } = useCart();
  const initialTab = searchParams.get("tab") === "orders" ? "orders" : "profile";
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"profile" | "orders">(initialTab);
  const [reordering, setReordering] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    company: "",
    afm: "",
    doy: "",
    address: "",
    city: "",
    postalCode: "",
  });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.customer) {
          router.push("/auth/login?redirect=/account");
          return;
        }
        setCustomer(data.customer);
        setForm({
          name: data.customer.name || "",
          phone: data.customer.phone || "",
          company: data.customer.company || "",
          afm: data.customer.afm || "",
          doy: data.customer.doy || "",
          address: data.customer.address || "",
          city: data.customer.city || "",
          postalCode: data.customer.postalCode || "",
        });
        setLoading(false);

        // Also fetch orders
        fetch("/api/customer/orders")
          .then((r) => r.json())
          .then((d) => setOrders(d.orders || []))
          .catch(() => {});
      })
      .catch(() => {
        router.push("/auth/login?redirect=/account");
      });
  }, [router]);

  const set = (field: string, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveMessage("");

    try {
      const res = await fetch("/api/customer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.ok) {
        setCustomer(data.customer);
        setSaveMessage("Τα στοιχεία αποθηκεύτηκαν.");
      } else {
        setSaveMessage("Σφάλμα αποθήκευσης.");
      }
    } catch {
      setSaveMessage("Σφάλμα σύνδεσης.");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(""), 3000);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  async function handleReorderItem(item: OrderItem) {
    setReordering(item.id);
    try {
      await addItem({
        stampModelId: item.stampModelId,
        designSvg: item.designSvg ?? undefined,
        printSvg: item.printSvg ?? undefined,
        canvasJson: item.canvasJson ?? undefined,
        inkColor: item.inkColor ?? undefined,
        bodyColor: item.bodyColor ?? undefined,
        metalColor: item.metalColor ?? undefined,
        withWood: item.withWood,
        unitPrice: item.unitPrice,
      });
      router.push("/cart");
    } catch {
      setReordering(null);
    }
  }

  async function handleReorderAll(order: Order) {
    setReordering(order.id);
    try {
      for (const item of order.items) {
        await addItem({
          stampModelId: item.stampModelId,
          designSvg: item.designSvg ?? undefined,
          printSvg: item.printSvg ?? undefined,
          canvasJson: item.canvasJson ?? undefined,
          inkColor: item.inkColor ?? undefined,
          bodyColor: item.bodyColor ?? undefined,
          metalColor: item.metalColor ?? undefined,
          withWood: item.withWood,
          unitPrice: item.unitPrice,
        });
      }
      router.push("/cart");
    } catch {
      setReordering(null);
    }
  }

  function getEditUrl(item: OrderItem) {
    const model = stampModels.find((m) => m.id === item.stampModelId);
    if (!model) return null;
    return `/sfragides/${model.category}/${model.slug}?reorderItem=${item.id}`;
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-gray-400">
        Φόρτωση...
      </div>
    );
  }

  if (!customer) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-700">Ο Λογαριασμός μου</h1>
          <p className="text-gray-500">{customer.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-500 hover:text-red-600 border border-gray-300 rounded-lg px-4 py-2 transition"
        >
          Αποσύνδεση
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
            activeTab === "profile"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Στοιχεία
        </button>
        <button
          onClick={() => setActiveTab("orders")}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
            activeTab === "orders"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Παραγγελίες ({orders.length})
        </button>
      </div>

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <form onSubmit={handleSave} className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Στοιχεία Λογαριασμού</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Ονοματεπώνυμο</label>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Τηλέφωνο</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Εταιρεία</label>
              <input
                value={form.company}
                onChange={(e) => set("company", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">ΑΦΜ</label>
              <input
                value={form.afm}
                onChange={(e) => set("afm", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">ΔΟΥ</label>
              <input
                value={form.doy}
                onChange={(e) => set("doy", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm text-gray-600 mb-1">Διεύθυνση</label>
              <input
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Πόλη</label>
              <input
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Τ.Κ.</label>
              <input
                value={form.postalCode}
                onChange={(e) => set("postalCode", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {saving ? "Αποθήκευση..." : "Αποθήκευση"}
            </button>
            {saveMessage && (
              <span className="text-sm text-green-600">{saveMessage}</span>
            )}
          </div>
        </form>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div>
          {orders.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <p className="text-gray-500 text-lg">Δεν υπάρχουν παραγγελίες ακόμα.</p>
              <Link
                href="/sfragides"
                className="inline-block mt-4 text-blue-600 hover:underline"
              >
                Κάντε την πρώτη σας παραγγελία
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-gray-200 rounded-xl p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                    <div>
                      <p className="font-bold text-gray-700 text-lg">
                        {order.orderNumber}
                      </p>
                      <p className="text-sm text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString("el-GR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReorderAll(order)}
                        disabled={reordering === order.id}
                        className="text-xs text-blue-600 hover:text-blue-800 border border-blue-200 hover:border-blue-300 rounded-lg px-3 py-1.5 transition disabled:opacity-50"
                      >
                        {reordering === order.id ? "Προσθήκη..." : "Ίδια Παραγγελία"}
                      </button>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          statusColors[order.status] || "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {statusLabels[order.status] || order.status}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4 space-y-3">
                    {order.items.map((item) => {
                      const model = stampModels.find((m) => m.id === item.stampModelId);
                      const isSign = model?.category === "signs";
                      const editUrl = getEditUrl(item);

                      return (
                        <div
                          key={item.id}
                          className="flex gap-3 items-start"
                        >
                          {/* SVG Preview */}
                          <div className="w-28 h-20 shrink-0 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                            {item.designSvg ? (
                              <div
                                className="w-full h-full flex items-center justify-center p-2 [&>svg]:max-w-full [&>svg]:max-h-full"
                                dangerouslySetInnerHTML={{ __html: item.designSvg }}
                              />
                            ) : (
                              <span className="text-xs text-gray-400">Χωρίς σχέδιο</span>
                            )}
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-800 text-sm">
                              {model?.name ?? item.stampModelId}
                            </p>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {model && `${model.widthMm}×${model.heightMm}mm`}
                              {isSign && item.metalColor && ` · ${item.metalColor === "gold" ? "Χρυσό" : "Ασημί"}`}
                              {isSign && item.withWood && " · Ξύλινη βάση"}
                              {!isSign && item.bodyColor && ` · Συσκευή: ${bodyColorNames[item.bodyColor] ?? item.bodyColor}`}
                              {!isSign && item.inkColor && (
                                <span className="inline-flex items-center gap-1 ml-1">
                                  · Μελάνι: {inkHexToName[item.inkColor] ?? item.inkColor}
                                  <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: item.inkColor }} />
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {item.quantity > 1 && `${item.quantity} x `}
                              {item.unitPrice.toFixed(2)}&euro;
                              {item.quantity > 1 && (
                                <span className="font-medium text-gray-700 ml-1">
                                  = {item.totalPrice.toFixed(2)}&euro;
                                </span>
                              )}
                            </p>

                            {/* Action buttons */}
                            <div className="flex gap-2 mt-1.5">
                              <button
                                onClick={() => handleReorderItem(item)}
                                disabled={reordering === item.id}
                                className="text-xs text-blue-600 hover:text-blue-800 hover:underline disabled:opacity-50"
                              >
                                {reordering === item.id ? "Προσθήκη..." : "Ίδια Παραγγελία"}
                              </button>
                              {editUrl && item.canvasJson && (
                                <>
                                  <span className="text-gray-300">|</span>
                                  <Link
                                    href={editUrl}
                                    className="text-xs text-gray-500 hover:text-blue-600 hover:underline"
                                  >
                                    Αλλαγές
                                  </Link>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Price */}
                          <div className="text-right shrink-0">
                            <span className="font-bold text-gray-700 text-sm">
                              {item.totalPrice.toFixed(2)}&euro;
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center border-t border-gray-100 pt-4 mt-3">
                    <div>
                      {order.trackingNumber && (
                        <p className="text-sm text-gray-500">
                          Tracking: <span className="font-mono">{order.trackingNumber}</span>
                        </p>
                      )}
                    </div>
                    <p className="font-bold text-gray-700 text-lg">
                      {order.totalAmount.toFixed(2)}&euro;
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense>
      <AccountContent />
    </Suspense>
  );
}
