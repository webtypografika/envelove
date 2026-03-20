"use client";

import { useState, useCallback } from "react";

interface ImportState {
  running: boolean;
  currentPage: number;
  totalPages: number;
  importedCount: number;
  totalCount: number;
  messages: string[];
  error: string | null;
}

const initialState: ImportState = {
  running: false,
  currentPage: 0,
  totalPages: 0,
  importedCount: 0,
  totalCount: 0,
  messages: [],
  error: null,
};

export default function ImportPage() {
  const [customers, setCustomers] = useState<ImportState>({ ...initialState });
  const [orders, setOrders] = useState<ImportState>({ ...initialState });

  const runImport = useCallback(
    async (
      type: "customers" | "orders",
      setState: React.Dispatch<React.SetStateAction<ImportState>>
    ) => {
      setState({
        running: true,
        currentPage: 0,
        totalPages: 0,
        importedCount: 0,
        totalCount: 0,
        messages: ["Ξεκινάει η εισαγωγή..."],
        error: null,
      });

      let page = 1;
      let totalImported = 0;

      try {
        while (true) {
          const res = await fetch("/api/admin/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type, page }),
          });

          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || `HTTP ${res.status}`);
          }

          const data = await res.json();
          totalImported += data.imported;

          setState((prev) => ({
            ...prev,
            currentPage: data.page,
            totalPages: data.pages,
            importedCount: totalImported,
            totalCount: data.total,
            messages: [
              ...prev.messages,
              `Σελίδα ${data.page}/${data.pages}: ${data.imported} εγγραφές`,
            ],
          }));

          if (page >= data.pages) break;
          page++;
        }

        setState((prev) => ({
          ...prev,
          running: false,
          messages: [
            ...prev.messages,
            `Ολοκληρώθηκε! Σύνολο: ${totalImported} εγγραφές.`,
          ],
        }));
      } catch (err) {
        setState((prev) => ({
          ...prev,
          running: false,
          error: err instanceof Error ? err.message : "Άγνωστο σφάλμα",
          messages: [
            ...prev.messages,
            `Σφάλμα: ${err instanceof Error ? err.message : "Άγνωστο σφάλμα"}`,
          ],
        }));
      }
    },
    []
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        WooCommerce Import
      </h1>

      {/* Customers */}
      <section className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Import Πελάτες
            </h2>
            <p className="text-sm text-gray-500">
              Εισαγωγή πελατών από WooCommerce (413 πελάτες)
            </p>
          </div>
          <button
            onClick={() => runImport("customers", setCustomers)}
            disabled={customers.running || orders.running}
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {customers.running ? "Εκτελείται..." : "Import Πελάτες"}
          </button>
        </div>

        {(customers.running || customers.messages.length > 0) && (
          <ImportProgress state={customers} />
        )}
      </section>

      {/* Orders */}
      <section className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Import Παραγγελίες
            </h2>
            <p className="text-sm text-gray-500">
              Εισαγωγή παραγγελιών από WooCommerce (3081 παραγγελίες)
            </p>
          </div>
          <button
            onClick={() => runImport("orders", setOrders)}
            disabled={customers.running || orders.running}
            className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {orders.running ? "Εκτελείται..." : "Import Παραγγελίες"}
          </button>
        </div>

        {(orders.running || orders.messages.length > 0) && (
          <ImportProgress state={orders} />
        )}
      </section>
    </div>
  );
}

function ImportProgress({ state }: { state: ImportState }) {
  const percentage =
    state.totalPages > 0
      ? Math.round((state.currentPage / state.totalPages) * 100)
      : 0;

  return (
    <div className="mt-4">
      {/* Progress bar */}
      {state.totalPages > 0 && (
        <div className="mb-3">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>
              Σελίδα {state.currentPage} / {state.totalPages}
            </span>
            <span>
              {state.importedCount} / {state.totalCount} εγγραφές
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {state.error && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
          {state.error}
        </div>
      )}

      {/* Log */}
      <div className="bg-gray-50 rounded-md p-3 max-h-48 overflow-y-auto">
        {state.messages.map((msg, i) => (
          <div key={i} className="text-xs text-gray-600 py-0.5 font-mono">
            {msg}
          </div>
        ))}
      </div>
    </div>
  );
}
