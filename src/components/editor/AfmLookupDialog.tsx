"use client";

import { useState } from "react";
import { validateAfm } from "@/lib/afm-validation";

interface AfmResult {
  name: string;
  address: string;
  zip: string;
  city: string;
  doy: string;
  activity: string;
}

interface AfmLookupDialogProps {
  open: boolean;
  onClose: () => void;
  onResult: (data: AfmResult) => void;
}

export function AfmLookupDialog({ open, onClose, onResult }: AfmLookupDialogProps) {
  const [afm, setAfm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AfmResult | null>(null);

  const handleSearch = async () => {
    const validation = validateAfm(afm.trim());
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setError("");
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/afm-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ afm: afm.trim() }),
      });
      const data = await res.json();

      if (!data.success) {
        setError(data.error || "Σφάλμα αναζήτησης.");
        return;
      }

      setResult({
        name: data.name || "",
        address: data.address || "",
        zip: data.zip || "",
        city: data.city || "",
        doy: data.doy || "",
        activity: data.activity || "",
      });
    } catch {
      setError("Σφάλμα σύνδεσης. Δοκιμάστε ξανά.");
    } finally {
      setLoading(false);
    }
  };

  const handleInsert = () => {
    if (result) {
      onResult(result);
      handleClose();
    }
  };

  const handleClose = () => {
    setAfm("");
    setError("");
    setResult(null);
    setLoading(false);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !loading && !result) {
      handleSearch();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-[420px] max-w-[95vw] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700">
            Αναζήτηση ΑΦΜ
          </h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-xs text-gray-500 mb-1">
              ΑΦΜ Επιχείρησης
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={afm}
                onChange={(e) => {
                  // Allow only digits, max 9
                  const v = e.target.value.replace(/\D/g, "").slice(0, 9);
                  setAfm(v);
                  setError("");
                  if (result) setResult(null);
                }}
                onKeyDown={handleKeyDown}
                placeholder="9 ψηφία"
                maxLength={9}
                className="flex-1 border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 font-mono tracking-wider"
                autoFocus
              />
              <button
                onClick={handleSearch}
                disabled={loading || afm.length !== 9}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                {loading ? (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                )}
                Αναζήτηση
              </button>
            </div>
            {error && (
              <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
          </div>

          {/* Results preview */}
          {result && (
            <div className="bg-gray-50 rounded-lg p-3 space-y-1.5 border border-gray-200">
              <div>
                <span className="text-[10px] uppercase text-gray-400">Επωνυμία</span>
                <p className="text-sm font-medium text-gray-700">{result.name}</p>
              </div>
              {result.address && (
                <div>
                  <span className="text-[10px] uppercase text-gray-400">Διεύθυνση</span>
                  <p className="text-sm text-gray-700">{result.address}</p>
                </div>
              )}
              <div className="flex gap-4">
                {result.zip && (
                  <div>
                    <span className="text-[10px] uppercase text-gray-400">Τ.Κ.</span>
                    <p className="text-sm text-gray-700">{result.zip}</p>
                  </div>
                )}
                {result.city && (
                  <div>
                    <span className="text-[10px] uppercase text-gray-400">Πόλη</span>
                    <p className="text-sm text-gray-700">{result.city}</p>
                  </div>
                )}
              </div>
              {result.doy && (
                <div>
                  <span className="text-[10px] uppercase text-gray-400">ΔΟΥ</span>
                  <p className="text-sm text-gray-700">{result.doy}</p>
                </div>
              )}
              {result.activity && (
                <div>
                  <span className="text-[10px] uppercase text-gray-400">Δραστηριότητα</span>
                  <p className="text-sm text-gray-700 line-clamp-2">{result.activity}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-gray-200 bg-gray-50">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
          >
            Ακύρωση
          </button>
          <button
            onClick={handleInsert}
            disabled={!result}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Εισαγωγή στη σφραγίδα
          </button>
        </div>
      </div>
    </div>
  );
}
