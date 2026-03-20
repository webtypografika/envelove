"use client";

import { useState } from "react";
import { validateAfm } from "@/lib/afm-validation";
import type { CanvasRef } from "./StampCanvas";

interface AfmActivity {
  code: string;
  description: string;
  kind: string;
}

interface AfmResult {
  name: string;
  address: string;
  zip: string;
  city: string;
  doy: string;
  activity: string;
  activities: AfmActivity[];
}

interface AfmLookupPanelProps {
  canvasRef: CanvasRef | null;
  maxLines: number;
}

export function AfmLookupPanel({ canvasRef, maxLines }: AfmLookupPanelProps) {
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
        activities: data.activities || [],
      });
    } catch {
      setError("Σφάλμα σύνδεσης. Δοκιμάστε ξανά.");
    } finally {
      setLoading(false);
    }
  };

  const handleInsert = () => {
    if (!result || !canvasRef) return;
    const lines: string[] = [];
    if (result.name) lines.push(result.name);
    for (const act of result.activities) {
      lines.push(act.description);
    }
    if (result.address) lines.push(result.address);
    const zipCity = [result.zip, result.city].filter(Boolean).join(" ");
    if (zipCity) lines.push(zipCity);
    lines.push(`ΑΦΜ: ${afm}`);
    if (result.doy) lines.push(`ΔΟΥ: ${result.doy}`);
    const trimmed = lines.slice(0, maxLines);
    canvasRef.replaceStampTexts(trimmed);
    setResult(null);
    setAfm("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !loading && !result) {
      handleSearch();
    }
  };

  return (
    <div className="flex items-start justify-end gap-3">
      <div className="flex flex-col items-end gap-1.5">
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-500 whitespace-nowrap">Αναζήτηση ΑΦΜ:</label>
          <input
            type="text"
            value={afm}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 9);
              setAfm(v);
              setError("");
              if (result) setResult(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="9 ψηφία"
            maxLength={9}
            className="w-28 border border-gray-200 rounded-md px-2 py-1 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 font-mono tracking-wider"
          />
          <button
            onClick={handleSearch}
            disabled={loading || afm.length !== 9}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            {loading ? (
              <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            )}
            Αναζήτηση
          </button>
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}

        {/* Results */}
        {result && (
          <div className="bg-white rounded-lg p-3 border border-gray-200 shadow-sm w-[420px] space-y-1.5">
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
            {result.activities.length > 0 && (
              <div>
                <span className="text-[10px] uppercase text-gray-400">ΚΑΔ</span>
                <div className="space-y-0.5 max-h-24 overflow-y-auto">
                  {result.activities.map((act, i) => (
                    <p key={i} className="text-xs text-gray-700">
                      <span className="font-mono text-gray-400">{act.code}</span>{" "}
                      {act.description}
                      {act.kind === "ΚΥΡΙΑ" && <span className="ml-1 text-[10px] text-blue-500">(Κύρια)</span>}
                    </p>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => { setResult(null); setAfm(""); }}
                className="px-3 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded-md"
              >
                Κλείσιμο
              </button>
              <button
                onClick={handleInsert}
                className="px-3 py-1 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Εισαγωγή στη σφραγίδα
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
