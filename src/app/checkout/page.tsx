"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { stampModels } from "@/data/stamps";

const PAYMENT_METHODS = [
  { id: "vivawallet", label: "Κάρτα (Viva Wallet)", icon: "💳" },
  { id: "paypal", label: "PayPal", icon: "🅿️" },
  { id: "bank_transfer", label: "Τραπεζική κατάθεση", icon: "🏦" },
  { id: "cod", label: "Αντικαταβολή", icon: "📦" },
  { id: "in_store", label: "Πληρωμή στο κατάστημα", icon: "🏪" },
] as const;

interface ShippingSettings {
  shippingCost: number;
  freeShippingThreshold: number;
  codSurcharge: number;
  inStorePickup: boolean;
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-16 text-center text-gray-400">Φόρτωση...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { cart, loading, total, refresh } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [orderCreated, setOrderCreated] = useState(false);
  const [error, setError] = useState("");
  const [needsInvoice, setNeedsInvoice] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<"courier" | "pickup">("courier");
  const [loggedIn, setLoggedIn] = useState(false);
  const [settings, setSettings] = useState<ShippingSettings>({
    shippingCost: 3.5, freeShippingThreshold: 50, codSurcharge: 2, inStorePickup: true,
  });

  // Handle return from cancelled payment gateway
  useEffect(() => {
    if (searchParams.get("cancelled") === "true") {
      setError("Η πληρωμή ακυρώθηκε. Μπορείτε να δοκιμάσετε ξανά.");
      localStorage.removeItem("pending_order_id");
    }
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/settings/shipping")
      .then((r) => r.json())
      .then((data) => setSettings(data))
      .catch(() => {});

    // Auto-fill from customer profile if logged in
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.customer) {
          setLoggedIn(true);
          setForm((f) => ({
            ...f,
            name: data.customer.name || f.name,
            email: data.customer.email || f.email,
            phone: data.customer.phone || f.phone,
            company: data.customer.company || f.company,
            afm: data.customer.afm || f.afm,
            doy: data.customer.doy || f.doy,
            shippingAddress: data.customer.address || f.shippingAddress,
            shippingCity: data.customer.city || f.shippingCity,
            shippingZip: data.customer.postalCode || f.shippingZip,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    afm: "",
    doy: "",
    shippingAddress: "",
    shippingCity: "",
    shippingZip: "",
    paymentMethod: "vivawallet",
    notes: "",
    billingName: "",
    billingAfm: "",
    billingDoy: "",
    billingAddress: "",
  });

  const set = (field: string, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const items = cart?.items ?? [];
  const freeShipping = settings.freeShippingThreshold > 0 && total >= settings.freeShippingThreshold;
  const shippingCost = shippingMethod === "pickup" ? 0 : freeShipping ? 0 : settings.shippingCost;
  const codFee = form.paymentMethod === "cod" ? settings.codSurcharge : 0;
  const grandTotal = total + shippingCost + codFee;

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-gray-400">
        Φόρτωση...
      </div>
    );
  }

  if (items.length === 0 && !submitting && !orderCreated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-700 mb-2">Δεν υπάρχουν προϊόντα</h1>
        <p className="text-gray-500 mb-6">Προσθέστε προϊόντα στο καλάθι πρώτα.</p>
        <Link href="/sfragides" className="inline-block bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 transition">
          Δείτε τις Σφραγίδες
        </Link>
      </div>
    );
  }

  if (items.length === 0 && orderCreated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        {error ? (
          <>
            <h1 className="text-2xl font-bold text-gray-700 mb-2">Η παραγγελία καταχωρήθηκε</h1>
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 max-w-md mx-auto text-sm text-red-600">
              {error}
            </div>
            <p className="text-gray-500 mb-6">Επικοινωνήστε μαζί μας στο 210 67 28 760 ή orders@stamp.gr</p>
            <Link href="/" className="inline-block bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 transition">
              Αρχική Σελίδα
            </Link>
          </>
        ) : (
          <>
            <div className="text-gray-400 text-lg mb-4">Μεταφορά στη σελίδα πληρωμής...</div>
            <div className="animate-spin w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto"></div>
          </>
        )}
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, needsInvoice, shippingMethod }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Σφάλμα κατά την υποβολή");
        return;
      }

      setOrderCreated(true);

      // Redirect to payment gateway if needed
      if (form.paymentMethod === "vivawallet") {
        const vivaRes = await fetch("/api/payments/viva", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: data.order.id }),
        });
        const vivaData = await vivaRes.json();
        if (vivaRes.ok && vivaData.checkoutUrl) {
          // Store orderId so the success page can finalize after payment
          localStorage.setItem("pending_order_id", data.order.id);
          window.location.href = vivaData.checkoutUrl;
          return;
        }
        setError("Σφάλμα πληρωμής. Δοκιμάστε ξανά ή επικοινωνήστε μαζί μας.");
        return;
      }

      if (form.paymentMethod === "paypal") {
        const ppRes = await fetch("/api/payments/paypal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: data.order.id }),
        });
        const ppData = await ppRes.json();
        if (ppRes.ok && ppData.approvalUrl) {
          // Store orderId so the success page can finalize after payment
          localStorage.setItem("pending_order_id", data.order.id);
          window.location.href = ppData.approvalUrl;
          return;
        }
        setError("Σφάλμα PayPal. Δοκιμάστε ξανά ή επικοινωνήστε μαζί μας.");
        return;
      }

      // Non-gateway payments: cart already cleared, email already sent
      await refresh();
      const successParams = new URLSearchParams({ order: data.order.orderNumber });
      if (form.paymentMethod === "in_store") successParams.set("payment", "in_store");
      router.push(`/checkout/success?${successParams}`);
    } catch {
      setError("Σφάλμα σύνδεσης. Δοκιμάστε ξανά.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-blue-500">Αρχική</Link>
        {" / "}
        <Link href="/cart" className="hover:text-blue-500">Καλάθι</Link>
        {" / "}
        <span className="text-gray-700">Ολοκλήρωση</span>
      </nav>

      <h1 className="text-3xl font-bold text-gray-700 mb-8">Ολοκλήρωση Παραγγελίας</h1>

      {!loggedIn && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-center justify-between">
          <p className="text-sm text-blue-800">
            Έχετε λογαριασμό; Συνδεθείτε για αυτόματη συμπλήρωση στοιχείων.
          </p>
          <Link
            href="/auth/login?redirect=/checkout"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 whitespace-nowrap ml-4"
          >
            Σύνδεση
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Form fields */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Στοιχεία Επικοινωνίας</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Ονοματεπώνυμο *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Τηλέφωνο *</label>
                <input
                  required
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
            </div>
          </section>

          {/* Shipping Method */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Τρόπος Παραλαβής</h2>
            <div className="space-y-2">
              <label
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                  shippingMethod === "courier"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="shippingMethod"
                  value="courier"
                  checked={shippingMethod === "courier"}
                  onChange={() => {
                    setShippingMethod("courier");
                    if (form.paymentMethod === "in_store") {
                      set("paymentMethod", "vivawallet");
                    }
                  }}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-lg">🚚</span>
                <span className="text-sm font-medium text-gray-700">Αποστολή με courier</span>
              </label>
              <label
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                  shippingMethod === "pickup"
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="shippingMethod"
                  value="pickup"
                  checked={shippingMethod === "pickup"}
                  onChange={() => {
                    setShippingMethod("pickup");
                    if (form.paymentMethod === "cod") {
                      set("paymentMethod", "vivawallet");
                    }
                  }}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-lg">🏪</span>
                <div>
                  <span className="text-sm font-medium text-gray-700">Παραλαβή από κατάστημα</span>
                  <p className="text-xs text-gray-400">Καπετάν Χρονά 17, Αθήνα (Ελληνορώσων) 11525</p>
                </div>
              </label>
            </div>
          </section>

          {/* Shipping Address — only for courier */}
          {shippingMethod === "courier" && (
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Διεύθυνση Αποστολής</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Διεύθυνση *</label>
                <input
                  required
                  value={form.shippingAddress}
                  onChange={(e) => set("shippingAddress", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Πόλη *</label>
                <input
                  required
                  value={form.shippingCity}
                  onChange={(e) => set("shippingCity", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Τ.Κ. *</label>
                <input
                  required
                  value={form.shippingZip}
                  onChange={(e) => set("shippingZip", e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </section>
          )}

          {/* Invoice toggle */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={needsInvoice}
                onChange={(e) => setNeedsInvoice(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Θέλω τιμολόγιο</span>
            </label>

            {needsInvoice && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Επωνυμία</label>
                  <input
                    value={form.billingName}
                    onChange={(e) => set("billingName", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">ΑΦΜ</label>
                  <input
                    value={form.billingAfm}
                    onChange={(e) => set("billingAfm", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">ΔΟΥ</label>
                  <input
                    value={form.billingDoy}
                    onChange={(e) => set("billingDoy", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Διεύθυνση τιμολόγησης</label>
                  <input
                    value={form.billingAddress}
                    onChange={(e) => set("billingAddress", e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Payment */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Τρόπος Πληρωμής</h2>
            <div className="space-y-2">
              {PAYMENT_METHODS
                .filter((pm) => {
                  if (pm.id === "cod") return shippingMethod === "courier";
                  if (pm.id === "in_store") return shippingMethod === "pickup";
                  return true;
                })
                .map((pm) => (
                <label
                  key={pm.id}
                  className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition ${
                    form.paymentMethod === pm.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={pm.id}
                    checked={form.paymentMethod === pm.id}
                    onChange={(e) => set("paymentMethod", e.target.value)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-lg">{pm.icon}</span>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-gray-700">{pm.label}</span>
                    {pm.id === "in_store" && (
                      <p className="text-xs text-gray-400 mt-0.5">Κάρτα, μετρητά ή IRIS</p>
                    )}
                  </div>
                  {pm.id === "cod" && settings.codSurcharge > 0 && (
                    <span className="ml-auto text-xs text-gray-400">+€{settings.codSurcharge.toFixed(2)} χρέωση</span>
                  )}
                </label>
              ))}
            </div>
          </section>

          {/* Notes */}
          <section className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Σημειώσεις</h2>
            <textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              rows={3}
              placeholder="Προαιρετικές σημειώσεις για την παραγγελία σας..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none"
            />
          </section>
        </div>

        {/* Right: Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-6 sticky top-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Η Παραγγελία σας</h2>

            <div className="space-y-3 mb-4">
              {items.map((item) => {
                const model = stampModels.find((m) => m.id === item.stampModelId);
                return (
                  <div key={item.id} className="flex justify-between text-sm">
                    <div className="min-w-0">
                      <div className="text-gray-700 font-medium truncate">
                        {model?.name ?? item.stampModelId}
                      </div>
                      {item.designService && (
                        <div className="text-blue-500 text-xs">(+ σχεδιασμός)</div>
                      )}
                      <div className="text-gray-400 text-xs">
                        x{item.quantity}
                      </div>
                    </div>
                    <span className="text-gray-700 shrink-0 ml-2">
                      €{(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-200 pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Υποσύνολο</span>
                <span>€{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Αποστολή</span>
                <span>{shippingMethod === "pickup" ? "Παραλαβή από κατάστημα" : shippingCost === 0 ? "Δωρεάν" : `€${shippingCost.toFixed(2)}`}</span>
              </div>
              {codFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Αντικαταβολή</span>
                  <span>€{codFee.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-2 flex justify-between">
                <span className="text-lg font-bold text-gray-800">Σύνολο</span>
                <span className="text-lg font-bold text-blue-600">
                  €{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {settings.freeShippingThreshold > 0 && total < settings.freeShippingThreshold && shippingMethod === "courier" && (
              <p className="text-xs text-gray-400 mt-2">
                Δωρεάν αποστολή για παραγγελίες άνω των €{settings.freeShippingThreshold}
              </p>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-5 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {submitting ? "Υποβολή..." : "Υποβολή Παραγγελίας"}
            </button>

            <p className="text-xs text-gray-400 text-center mt-3">
              Με την υποβολή αποδέχεστε τους όρους χρήσης
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
