"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  afm: string | null;
  city: string | null;
  _count: { orders: number };
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    if (search.length < 2) {
      setCustomers([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/customers?q=${encodeURIComponent(search)}&full=1`);
      const data = await res.json();
      setCustomers(data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timeout = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(timeout);
  }, [fetchCustomers]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-700">Πελάτες</h1>
      </div>

      <div className="mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Αναζήτηση πελάτη (όνομα, email, τηλ, ΑΦΜ, εταιρεία)..."
          className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      {loading && (
        <div className="text-center py-12 text-gray-400">Αναζήτηση...</div>
      )}

      {!loading && search.length < 2 && (
        <div className="text-center py-12 text-gray-400">
          Πληκτρολογήστε τουλάχιστον 2 χαρακτήρες για αναζήτηση.
        </div>
      )}

      {!loading && search.length >= 2 && customers.length === 0 && (
        <div className="text-center py-12 text-gray-400">Δεν βρέθηκαν πελάτες.</div>
      )}

      {customers.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
                <th className="text-left px-4 py-3">Πελάτης</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-left px-4 py-3">Τηλέφωνο</th>
                <th className="text-left px-4 py-3">Πόλη</th>
                <th className="text-left px-4 py-3">ΑΦΜ</th>
                <th className="text-center px-4 py-3">Παραγγελίες</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-gray-700">{c.name}</div>
                    {c.company && <div className="text-xs text-gray-400">{c.company}</div>}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.phone || "—"}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.city || "—"}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 font-mono">{c.afm || "—"}</td>
                  <td className="px-4 py-3 text-sm text-center text-gray-600">{c._count?.orders ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/new?customer=${c.id}`}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                    >
                      + Παραγγελία
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
