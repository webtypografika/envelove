"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface OrderItem {
  id: string;
  stampModelId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  metalColor: string | null;
  withWood: boolean;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string | null;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  customer: {
    name: string;
    email: string;
    phone: string | null;
  };
  items: OrderItem[];
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  awaiting_payment: { label: "Αναμονή πληρωμής", color: "bg-orange-100 text-orange-700" },
  pending: { label: "Εκκρεμεί", color: "bg-yellow-100 text-yellow-700" },
  processing: { label: "Σε επεξεργασία", color: "bg-blue-100 text-blue-700" },
  completed: { label: "Ολοκληρώθηκε", color: "bg-green-100 text-green-700" },
  cancelled: { label: "Ακυρώθηκε", color: "bg-red-100 text-red-700" },
};

const PAYMENT_LABELS: Record<string, string> = {
  vivawallet: "Κάρτα",
  paypal: "PayPal",
  bank_transfer: "Κατάθεση",
  cod: "Αντικαταβολή",
  in_store: "Κατάστημα",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    params.set("page", String(page));

    const res = await fetch(`/api/admin/orders?${params}`);
    const data = await res.json();
    setOrders(data.orders);
    setTotal(data.total);
    setPages(data.pages);
    setLoading(false);
  }, [statusFilter, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId: string, newStatus: string) => {
    await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchOrders();
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm("Σίγουρα θέλεις να διαγράψεις αυτή την παραγγελία;")) return;
    await fetch(`/api/admin/orders/${orderId}`, { method: "DELETE" });
    fetchOrders();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-700">Παραγγελίες</h1>
            <p className="text-sm text-gray-400">{total} συνολικά</p>
          </div>
          <Link
            href="/admin/orders/new"
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Νέα παραγγελία
          </Link>
        </div>

        {/* Status filter */}
        <div className="flex gap-2">
          {[
            { value: "", label: "Όλες" },
            { value: "pending", label: "Εκκρεμείς" },
            { value: "processing", label: "Επεξεργασία" },
            { value: "completed", label: "Ολοκληρωμένες" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => { setStatusFilter(f.value); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-sm transition ${
                statusFilter === f.value
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Φόρτωση...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-gray-400">Δεν υπάρχουν παραγγελίες</div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Αρ. Παραγγελίας</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Πελάτης</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Προϊόντα</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Σύνολο</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Πληρωμή</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Κατάσταση</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Ημ/νία</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const st = STATUS_LABELS[order.status] || { label: order.status, color: "bg-gray-100 text-gray-600" };
                  return (
                    <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono font-medium text-gray-800">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-700">{order.customer?.name}</div>
                        <div className="text-xs text-gray-400">{order.customer?.email}</div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {order.items.reduce((sum, i) => sum + i.quantity, 0)} τεμ.
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">
                        €{order.totalAmount.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {PAYMENT_LABELS[order.paymentMethod || ""] || order.paymentMethod}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${st.color}`}
                        >
                          {Object.entries(STATUS_LABELS).map(([value, { label }]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">
                        {new Date(order.createdAt).toLocaleDateString("el-GR", {
                          day: "2-digit", month: "2-digit", year: "2-digit",
                          hour: "2-digit", minute: "2-digit",
                        })}
                      </td>
                      <td className="px-4 py-3 flex gap-2">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                        >
                          Λεπτομέρειες
                        </Link>
                        <button
                          onClick={() => deleteOrder(order.id)}
                          className="text-red-400 hover:text-red-600 text-xs"
                        >
                          Διαγραφή
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm ${
                    page === p ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
