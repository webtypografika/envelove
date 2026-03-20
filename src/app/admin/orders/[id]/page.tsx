"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { stampModels, categorySlug } from "@/data/stamps";
import { saveToFolder } from "@/lib/fs-download";
import { inkHexToName, bodyColorNames, inkHexToShortName } from "@/lib/color-names";

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string | null;
  paymentStatus: string;
  subtotal: number;
  shippingCost: number;
  codFee: number;
  totalAmount: number;
  shippingName: string | null;
  shippingAddress: string | null;
  shippingCity: string | null;
  shippingZip: string | null;
  shippingPhone: string | null;
  billingName: string | null;
  billingAfm: string | null;
  billingDoy: string | null;
  billingAddress: string | null;
  trackingNumber: string | null;
  courierService: string | null;
  elorusInvoiceId: string | null;
  notes: string | null;
  createdAt: string;
  customer: {
    name: string;
    email: string;
    phone: string | null;
    company: string | null;
    afm: string | null;
  };
  items: {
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
    totalPrice: number;
  }[];
}

const STATUS_OPTIONS = [
  { value: "pending", label: "Εκκρεμεί" },
  { value: "processing", label: "Σε επεξεργασία" },
  { value: "completed", label: "Ολοκληρώθηκε" },
  { value: "cancelled", label: "Ακυρώθηκε" },
];

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [copied, setCopied] = useState(false);
  const [shipping, setShipping] = useState(false);
  const [shipError, setShipError] = useState("");
  const [invoicing, setInvoicing] = useState(false);
  const [invoiceError, setInvoiceError] = useState("");
  const [changingProduct, setChangingProduct] = useState<string | null>(null); // item id being edited
  const [changeLoading, setChangeLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/orders/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setOrder(data);
        setTrackingNumber(data.trackingNumber || "");
        setLoading(false);
      });
  }, [id]);

  const updateOrder = async (updates: Record<string, unknown>) => {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    setOrder(data);
  };

  const downloadSvg = (svg: string, filename: string) => {
    saveToFolder(svg, filename, "image/svg+xml");
  };

  if (loading || !order) {
    return <div className="mx-auto max-w-4xl px-4 py-16 text-center text-gray-400">Φόρτωση...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/admin/orders" className="hover:text-blue-500">Παραγγελίες</Link>
        {" / "}
        <span className="text-gray-700">{order.orderNumber}</span>
      </nav>

      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-700">{order.orderNumber}</h1>
          <p className="text-sm text-gray-400">
            {new Date(order.createdAt).toLocaleDateString("el-GR", {
              weekday: "long", day: "numeric", month: "long", year: "numeric",
              hour: "2-digit", minute: "2-digit",
            })}
          </p>
        </div>

        <select
          value={order.status}
          onChange={(e) => updateOrder({ status: e.target.value })}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Order items + notes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-4">Προϊόντα</h2>
            <div className="space-y-4">
              {order.items.map((item) => {
                const model = stampModels.find((m) => m.id === item.stampModelId);
                const isSign = model?.category === "signs";
                return (
                  <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                    {/* SVG preview */}
                    <div className="w-24 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                      {item.designSvg ? (
                        <div
                          className="w-full h-full p-1"
                          dangerouslySetInnerHTML={{ __html: item.designSvg }}
                        />
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-700">
                        {model?.name ?? item.stampModelId}
                        {item.designService && (
                          <span className="ml-2 inline-block text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium">Σχεδιασμός</span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        {model && `${model.widthMm}×${model.heightMm}mm`}
                        {isSign && item.metalColor && ` · ${item.metalColor === "gold" ? "Χρυσό" : "Ασημί"}`}
                        {isSign && item.withWood && " · Ξύλινη βάση"}
                        {!isSign && item.bodyColor && ` · Συσκευή: ${bodyColorNames[item.bodyColor] ?? item.bodyColor}`}
                        {!isSign && item.inkColor && ` · Μελάνι: ${inkHexToName[item.inkColor] ?? item.inkColor}`}
                      </div>
                      {(() => {
                        const idx = order.items.indexOf(item) + 1;
                        const inkName = item.inkColor ? (inkHexToShortName[item.inkColor] || item.inkColor) : null;
                        const parts = [
                          order.orderNumber,
                          String(idx).padStart(3, "0"),
                          item.stampModelId,
                          item.bodyColor || null,
                          inkName || item.metalColor || null,
                        ].filter(Boolean);
                        const baseName = parts.join("_");
                        const editorUrl = model ? `/sfragides/${categorySlug[model.category]}/${model.slug}?adminEditItem=${item.id}` : null;
                        return (
                          <div className="flex gap-3 mt-1">
                            {item.designSvg && (
                              <button
                                onClick={() => downloadSvg(item.designSvg!, `${baseName}.svg`)}
                                className="text-xs text-blue-600 hover:text-blue-700"
                              >
                                SVG (fonts)
                              </button>
                            )}
                            {item.printSvg && (
                              <button
                                onClick={() => downloadSvg(item.printSvg!, `${baseName}_outlined.svg`)}
                                className="text-xs text-green-600 hover:text-green-700"
                              >
                                SVG (outlined)
                              </button>
                            )}
                            {editorUrl && (
                              <a
                                href={editorUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`text-xs font-medium ${item.canvasJson ? "text-orange-600 hover:text-orange-700" : "text-purple-600 hover:text-purple-700"}`}
                              >
                                {item.canvasJson ? "Επεξεργασία" : "Σχεδιασμός"}
                              </a>
                            )}
                            <button
                              onClick={() => setChangingProduct(changingProduct === item.id ? null : item.id)}
                              className="text-xs text-gray-500 hover:text-gray-700 font-medium"
                            >
                              Αλλαγή προϊόντος
                            </button>
                          </div>
                        );
                      })()}
                      {/* Product change dropdown */}
                      {changingProduct === item.id && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                          <label className="text-xs text-gray-500 font-medium block">Νέο προϊόν:</label>
                          <select
                            defaultValue={item.stampModelId}
                            onChange={async (e) => {
                              const newModelId = e.target.value;
                              const newModel = stampModels.find((m) => m.id === newModelId);
                              if (!newModel || newModelId === item.stampModelId) return;
                              if (!confirm(`Αλλαγή σε ${newModel.name} (€${newModel.price});\nΤο κείμενο θα διατηρηθεί, η τιμή θα αλλάξει.`)) {
                                e.target.value = item.stampModelId;
                                return;
                              }
                              setChangeLoading(true);
                              try {
                                const newTotal = newModel.price * item.quantity;
                                await fetch(`/api/admin/orders/items/${item.id}`, {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    stampModelId: newModelId,
                                    unitPrice: newModel.price,
                                    totalPrice: newTotal,
                                  }),
                                });
                                // Refresh order data
                                const r2 = await fetch(`/api/admin/orders/${id}`);
                                setOrder(await r2.json());
                                setChangingProduct(null);
                              } catch (err) {
                                alert("Σφάλμα: " + String(err));
                              } finally {
                                setChangeLoading(false);
                              }
                            }}
                            disabled={changeLoading}
                            className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm disabled:opacity-50"
                          >
                            {stampModels.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} — {m.widthMm}×{m.heightMm}mm — €{m.price}
                              </option>
                            ))}
                          </select>
                          <p className="text-xs text-gray-400">Το κείμενο/σχέδιο διατηρείται. Αλλάζουν τιμή και μοντέλο. Τα σύνολα ανανεώνονται αυτόματα.</p>
                        </div>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-medium text-gray-700">€{item.totalPrice.toFixed(2)}</div>
                      <div className="text-xs text-gray-400">x{item.quantity} @ €{item.unitPrice.toFixed(2)}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-200 mt-4 pt-4 space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Υποσύνολο</span>
                <span>€{order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Αποστολή</span>
                <span>{order.shippingCost === 0 ? "Δωρεάν" : `€${order.shippingCost.toFixed(2)}`}</span>
              </div>
              {order.codFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Αντικαταβολή</span>
                  <span>€{order.codFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base pt-1">
                <span>Σύνολο</span>
                <span className="text-blue-600">€{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-700 mb-2">Σημειώσεις πελάτη</h2>
              <p className="text-sm text-gray-600">{order.notes}</p>
            </div>
          )}

          {/* Courier */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Courier</h2>

            {order.courierService && order.trackingNumber ? (
              <div className="text-sm space-y-2">
                <div className="text-gray-500">
                  Courier: <span className="font-medium text-gray-700">{order.courierService.toUpperCase()}</span>
                </div>
                <div className="text-gray-500">
                  Voucher: <span className="font-medium text-gray-700">{order.trackingNumber}</span>
                </div>
                {order.courierService === "nexday" && (
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => {
                        const url = `/api/admin/orders/${id}/voucher?type=a6`;
                        const printWindow = window.open(url, "_blank");
                        if (printWindow) {
                          printWindow.addEventListener("load", () => {
                            printWindow.print();
                          });
                        }
                      }}
                      className="flex-1 bg-orange-500 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition"
                    >
                      Εκτύπωση A6
                    </button>
                    <button
                      onClick={() => {
                        window.open(`/api/admin/orders/${id}/voucher?type=a4`, "_blank");
                      }}
                      className="border border-gray-300 text-gray-600 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 transition"
                    >
                      A4
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {/* Auto ship via API */}
                <button
                  disabled={shipping}
                  onClick={async () => {
                    setShipping(true);
                    setShipError("");
                    try {
                      const res = await fetch(`/api/admin/orders/${id}/ship`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ courier: "nexday" }),
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || "Αποτυχία");
                      // Refresh order
                      const r2 = await fetch(`/api/admin/orders/${id}`);
                      setOrder(await r2.json());
                    } catch (err) {
                      setShipError(String(err));
                    } finally {
                      setShipping(false);
                    }
                  }}
                  className="w-full bg-green-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 transition disabled:opacity-50"
                >
                  {shipping ? "Αποστολή..." : "Αποστολή μέσω NexDay API"}
                </button>

                {shipError && (
                  <p className="text-xs text-red-600">{shipError}</p>
                )}

                {/* Manual copy fallback */}
                <button
                  onClick={() => {
                    const courierData = {
                      name: order.shippingName || order.customer?.name || "",
                      telephone: order.shippingPhone || order.customer?.phone || "",
                      order_id: order.orderNumber,
                      address: order.shippingAddress || "",
                      city: order.shippingCity || "",
                      postal: order.shippingZip || "",
                      cod: order.paymentMethod === "cod" ? order.totalAmount.toFixed(2) : "0",
                      weight: "1",
                      comments: order.notes || "",
                    };
                    navigator.clipboard.writeText(JSON.stringify(courierData));
                    setCopied(true);
                    setTimeout(() => setCopied(false), 3000);
                  }}
                  className="w-full border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition"
                >
                  {copied ? "Αντιγράφηκε!" : "Αντιγραφή για χειροκίνητη εισαγωγή"}
                </button>
              </div>
            )}
          </div>

          {/* Tracking */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Tracking</h2>
            <div className="flex gap-2">
              <input
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="Tracking number"
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm"
              />
              <button
                onClick={() => updateOrder({ trackingNumber, status: "completed" })}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                Αποστολή
              </button>
            </div>
          </div>
        </div>

        {/* Right: Customer + shipping info */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Πελάτης</h2>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-gray-400">Όνομα: </span>
                <span className="text-gray-700">{order.customer?.name ?? "—"}</span>
              </div>
              <div>
                <span className="text-gray-400">Email: </span>
                <a href={`mailto:${order.customer?.email}`} className="text-blue-600">{order.customer?.email ?? "—"}</a>
              </div>
              {order.customer?.phone && (
                <div>
                  <span className="text-gray-400">Τηλ: </span>
                  <a href={`tel:${order.customer.phone}`} className="text-blue-600">{order.customer.phone}</a>
                </div>
              )}
              {order.customer?.company && (
                <div>
                  <span className="text-gray-400">Εταιρεία: </span>
                  <span className="text-gray-700">{order.customer.company}</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Διεύθυνση αποστολής</h2>
            <div className="text-sm text-gray-600 space-y-1">
              <div>{order.shippingName}</div>
              <div>{order.shippingAddress}</div>
              <div>{order.shippingZip} {order.shippingCity}</div>
              {order.shippingPhone && <div>Τηλ: {order.shippingPhone}</div>}
            </div>
          </div>

          {order.billingAfm && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-700 mb-3">Στοιχεία τιμολόγησης</h2>
              <div className="text-sm text-gray-600 space-y-1">
                {order.billingName && <div>{order.billingName}</div>}
                <div>ΑΦΜ: {order.billingAfm}</div>
                {order.billingDoy && <div>ΔΟΥ: {order.billingDoy}</div>}
                {order.billingAddress && <div>{order.billingAddress}</div>}
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Πληρωμή</h2>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Τρόπος: {{ vivawallet: "Κάρτα", paypal: "PayPal", bank_transfer: "Κατάθεση", cod: "Αντικαταβολή", in_store: "Πληρωμή στο κατάστημα" }[order.paymentMethod || ""] || order.paymentMethod}</div>
              <div>Κατάσταση: {order.paymentStatus}</div>
            </div>
          </div>

          {/* Elorus Invoice */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-700 mb-3">Τιμολόγιο Elorus</h2>
            {order.elorusInvoiceId ? (
              <div className="space-y-2">
                <div className="text-sm text-green-700 font-medium">
                  Εκδόθηκε (ID: {order.elorusInvoiceId})
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/orders/${id}/invoice`, { method: "DELETE" });
                    const r2 = await fetch(`/api/admin/orders/${id}`);
                    setOrder(await r2.json());
                  }}
                  className="text-xs text-gray-400 hover:text-red-500 transition"
                >
                  Reset (για δοκιμές)
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  disabled={invoicing}
                  onClick={async () => {
                    setInvoicing(true);
                    setInvoiceError("");
                    try {
                      const res = await fetch(`/api/admin/orders/${id}/invoice`, {
                        method: "POST",
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || "Αποτυχία");
                      if (data.debug) {
                        setInvoiceError("DEBUG sent items: " + JSON.stringify(data.debug.sent?.items));
                      }
                      // Refresh order
                      const r2 = await fetch(`/api/admin/orders/${id}`);
                      setOrder(await r2.json());
                    } catch (err) {
                      setInvoiceError(String(err));
                    } finally {
                      setInvoicing(false);
                    }
                  }}
                  className="w-full bg-purple-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-purple-700 transition disabled:opacity-50"
                >
                  {invoicing ? "Έκδοση..." : "Έκδοση Τιμολογίου"}
                </button>
                {invoiceError && (
                  <p className="text-xs text-red-600">{invoiceError}</p>
                )}
              </div>
            )}
          </div>

          {/* Delete Order */}
          <div className="bg-white rounded-xl border border-red-200 p-6">
            <button
              onClick={async () => {
                if (!confirm("Σίγουρα θέλεις να διαγράψεις αυτή την παραγγελία;")) return;
                await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
                window.location.href = "/admin/orders";
              }}
              className="w-full bg-red-50 text-red-600 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-red-100 transition border border-red-200"
            >
              Διαγραφή παραγγελίας
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
