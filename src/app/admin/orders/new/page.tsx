"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { stampModels } from "@/data/stamps";

interface CustomerResult {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  afm: string | null;
  doy: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
}

interface OrderItemDraft {
  stampModelId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  inkColor: string;
  bodyColor: string;
}

function NewOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Customer
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<CustomerResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(null);

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    afm: "",
    doy: "",
    address: "",
    city: "",
    postalCode: "",
  });

  // Items
  const [items, setItems] = useState<OrderItemDraft[]>([]);
  const [selectedModel, setSelectedModel] = useState("");

  // Order
  const [shippingMethod, setShippingMethod] = useState("courier");
  const [paymentMethod, setPaymentMethod] = useState("in_store");
  const [shippingCost, setShippingCost] = useState(0);
  const [notes, setNotes] = useState("");

  // Load shipping cost from settings
  useEffect(() => {
    fetch("/api/settings/shipping")
      .then((r) => r.json())
      .then((data) => {
        if (data.shippingCost) setShippingCost(data.shippingCost);
      })
      .catch(() => setShippingCost(3.5));
  }, []);

  // Pre-fill customer from URL param (?customer=ID)
  useEffect(() => {
    const customerId = searchParams.get("customer");
    if (!customerId) return;
    fetch(`/api/admin/customers?id=${customerId}`)
      .then((r) => r.json())
      .then((c) => {
        if (c) {
          setCustomer({
            name: c.name || "",
            email: c.email || "",
            phone: c.phone || "",
            company: c.company || "",
            afm: c.afm || "",
            doy: c.doy || "",
            address: c.address || "",
            city: c.city || "",
            postalCode: c.postalCode || "",
          });
        }
      })
      .catch(() => {});
  }, [searchParams]);

  // Search customers
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/admin/customers?q=${encodeURIComponent(searchQuery)}`);
        const data = await res.json();
        setSearchResults(data);
        setShowResults(true);
      } catch {
        /* ignore */
      } finally {
        setSearching(false);
      }
    }, 300);
  }, [searchQuery]);

  const selectCustomer = (c: CustomerResult) => {
    setCustomer({
      name: c.name,
      email: c.email,
      phone: c.phone || "",
      company: c.company || "",
      afm: c.afm || "",
      doy: c.doy || "",
      address: c.address || "",
      city: c.city || "",
      postalCode: c.postalCode || "",
    });
    setSearchQuery("");
    setShowResults(false);
  };

  const addItem = () => {
    if (!selectedModel) return;
    const model = stampModels.find((m) => m.id === selectedModel);
    if (!model) return;

    const defaultInk = model.inkColors?.[0] === "blue" ? "#2563eb"
      : model.inkColors?.[0] === "black" ? "#111827"
      : model.inkColors?.[0] === "red" ? "#dc2626"
      : model.inkColors?.[0] === "green" ? "#16a34a"
      : "#2563eb";

    setItems([
      ...items,
      {
        stampModelId: model.id,
        name: model.name,
        quantity: 1,
        unitPrice: model.price,
        inkColor: defaultInk,
        bodyColor: model.bodyColors?.[0] || "",
      },
    ]);
    setSelectedModel("");
  };

  const updateItem = (index: number, field: keyof OrderItemDraft, value: string | number) => {
    const updated = [...items];
    (updated[index] as any)[field] = value;
    setItems(updated);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const effectiveShipping = shippingMethod === "pickup" ? 0 : shippingCost;
  const total = subtotal + effectiveShipping;

  const handleSubmit = async () => {
    setError("");
    if (!customer.name || !customer.email) {
      setError("Συμπληρώστε όνομα και email πελάτη.");
      return;
    }
    if (items.length === 0) {
      setError("Προσθέστε τουλάχιστον ένα προϊόν.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items,
          shippingMethod,
          paymentMethod,
          shippingCost: effectiveShipping,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Αποτυχία");
      router.push(`/admin/orders/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/admin/orders" className="hover:text-blue-500">Παραγγελίες</Link>
        {" / "}
        <span className="text-gray-700">Νέα παραγγελία</span>
      </nav>

      <h1 className="text-2xl font-bold text-gray-700 mb-8">Νέα παραγγελία</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer search */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-4">Πελάτης</h2>

            <div className="relative mb-4">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowResults(true)}
                placeholder="Αναζήτηση πελάτη (όνομα, email, τηλ, ΑΦΜ)..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              {searching && (
                <div className="absolute right-3 top-3">
                  <div className="w-4 h-4 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                </div>
              )}
              {showResults && searchResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {searchResults.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => selectCustomer(c)}
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100 last:border-0"
                    >
                      <div className="text-sm font-medium text-gray-700">{c.name}</div>
                      <div className="text-xs text-gray-400">
                        {c.email}
                        {c.phone && ` · ${c.phone}`}
                        {c.afm && ` · ΑΦΜ ${c.afm}`}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {showResults && searchResults.length === 0 && searchQuery.length >= 2 && !searching && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4 text-sm text-gray-400">
                  Δεν βρέθηκε πελάτης. Συμπληρώστε τα στοιχεία παρακάτω.
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500">Όνομα *</label>
                <input
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Email *</label>
                <input
                  type="email"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Τηλέφωνο</label>
                <input
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Εταιρεία</label>
                <input
                  value={customer.company}
                  onChange={(e) => setCustomer({ ...customer, company: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">ΑΦΜ</label>
                <input
                  value={customer.afm}
                  onChange={(e) => setCustomer({ ...customer, afm: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">ΔΟΥ</label>
                <input
                  value={customer.doy}
                  onChange={(e) => setCustomer({ ...customer, doy: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-500">Διεύθυνση</label>
                <input
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Πόλη</label>
                <input
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Τ.Κ.</label>
                <input
                  value={customer.postalCode}
                  onChange={(e) => setCustomer({ ...customer, postalCode: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                />
              </div>
            </div>
          </div>

          {/* Products */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-4">Προϊόντα</h2>

            {items.length > 0 && (
              <div className="space-y-3 mb-4">
                {items.map((item, i) => {
                  const model = stampModels.find((m) => m.id === item.stampModelId);
                  return (
                    <div key={i} className="pb-3 border-b border-gray-100 last:border-0 last:pb-0 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-700">{item.name}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => updateItem(i, "quantity", parseInt(e.target.value) || 1)}
                            className="w-16 border border-gray-200 rounded px-2 py-1 text-sm text-center"
                          />
                          <span className="text-xs text-gray-400">x</span>
                          <input
                            type="number"
                            min={0}
                            step={0.5}
                            value={item.unitPrice}
                            onChange={(e) => updateItem(i, "unitPrice", parseFloat(e.target.value) || 0)}
                            className="w-20 border border-gray-200 rounded px-2 py-1 text-sm text-right"
                          />
                          <span className="text-sm text-gray-500 w-16 text-right">
                            €{(item.unitPrice * item.quantity).toFixed(2)}
                          </span>
                          <button
                            onClick={() => removeItem(i)}
                            className="text-red-400 hover:text-red-600 p-1"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      {/* Color selectors */}
                      {model && model.category !== "signs" && (
                        <div className="flex gap-3 pl-1">
                          {model.inkColors.length > 0 && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-gray-400">Μελάνι:</span>
                              {model.inkColors.map((c) => {
                                const hex = c === "blue" ? "#2563eb" : c === "black" ? "#111827" : c === "red" ? "#dc2626" : "#16a34a";
                                return (
                                  <button
                                    key={c}
                                    type="button"
                                    onClick={() => updateItem(i, "inkColor", hex)}
                                    className={`w-6 h-6 rounded-full border-2 transition ${
                                      item.inkColor === hex ? "border-blue-500 ring-1 ring-blue-200" : "border-gray-200"
                                    }`}
                                    style={{ backgroundColor: hex }}
                                    title={c === "blue" ? "Μπλε" : c === "black" ? "Μαύρο" : c === "red" ? "Κόκκινο" : "Πράσινο"}
                                  />
                                );
                              })}
                            </div>
                          )}
                          {model.bodyColors.length > 0 && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-gray-400">Συσκευή:</span>
                              <select
                                value={item.bodyColor}
                                onChange={(e) => updateItem(i, "bodyColor", e.target.value)}
                                className="border border-gray-200 rounded px-1.5 py-0.5 text-xs"
                              >
                                {model.bodyColors.map((bc) => (
                                  <option key={bc} value={bc}>
                                    {bc === "black" ? "Μαύρο" : bc === "grey" ? "Γκρι" : bc === "white" ? "Λευκό" : bc === "blue" ? "Μπλε" : bc === "red" ? "Κόκκινο" : bc === "green" ? "Πράσινο" : "Ροζ"}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex gap-2">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Επιλέξτε προϊόν...</option>
                {stampModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — €{m.price}
                  </option>
                ))}
              </select>
              <button
                onClick={addItem}
                disabled={!selectedModel}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-40"
              >
                Προσθήκη
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Σημειώσεις</h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Σημειώσεις παραγγελίας..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none"
            />
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Shipping */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Αποστολή</h2>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="shipping"
                  value="courier"
                  checked={shippingMethod === "courier"}
                  onChange={() => setShippingMethod("courier")}
                />
                Courier
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="shipping"
                  value="pickup"
                  checked={shippingMethod === "pickup"}
                  onChange={() => setShippingMethod("pickup")}
                />
                Παραλαβή από κατάστημα
              </label>
              {shippingMethod === "courier" && (
                <div className="pt-2">
                  <label className="text-xs text-gray-500">Κόστος αποστολής (€)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={shippingCost}
                    onChange={(e) => setShippingCost(parseFloat(e.target.value) || 0)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-0.5"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Πληρωμή</h2>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
            >
              <option value="in_store">Πληρωμή στο κατάστημα</option>
              <option value="cod">Αντικαταβολή</option>
              <option value="bank_transfer">Τραπεζική κατάθεση</option>
              <option value="vivawallet">Κάρτα (Viva Wallet)</option>
              <option value="paypal">PayPal</option>
            </select>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Σύνοψη</h2>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Υποσύνολο</span>
                <span>€{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Αποστολή</span>
                <span>{effectiveShipping === 0 ? "Δωρεάν" : `€${effectiveShipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-200">
                <span>Σύνολο</span>
                <span className="text-blue-600">€{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="w-full bg-green-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-green-700 transition disabled:opacity-50"
          >
            {saving ? "Δημιουργία..." : "Δημιουργία παραγγελίας"}
          </button>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NewOrderPage() {
  return (
    <Suspense>
      <NewOrderContent />
    </Suspense>
  );
}
