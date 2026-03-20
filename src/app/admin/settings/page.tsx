"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  isFileSystemAccessSupported,
  pickDownloadFolder,
  getStoredFolderName,
  clearDownloadFolder,
} from "@/lib/fs-download";

const FIELDS = [
  { key: "shipping_cost", label: "Κόστος μεταφορικών (€)", type: "number", step: "0.01", default: "3.50" },
  { key: "free_shipping_threshold", label: "Δωρεάν αποστολή πάνω από (€)", type: "number", step: "0.01", default: "50" },
  { key: "cod_surcharge", label: "Χρέωση αντικαταβολής (€)", type: "number", step: "0.01", default: "2.00" },
  { key: "in_store_pickup", label: "Παραλαβή από κατάστημα", type: "toggle", default: "true" },
] as const;

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [folderName, setFolderName] = useState<string | null>(null);
  const [fsSupported, setFsSupported] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        const merged: Record<string, string> = {};
        for (const f of FIELDS) {
          merged[f.key] = data[f.key] ?? f.default;
        }
        setValues(merged);
        setLoading(false);
      });
    setFsSupported(isFileSystemAccessSupported());
    getStoredFolderName().then(setFolderName);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (loading) {
    return <div className="mx-auto max-w-7xl px-4 py-16 text-center text-gray-400">Φόρτωση...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/admin/orders" className="hover:text-blue-500">Admin</Link>
        {" / "}
        <span className="text-gray-700">Ρυθμίσεις</span>
      </nav>

      <h1 className="text-2xl font-bold text-gray-700 mb-8">Ρυθμίσεις Αποστολής & Πληρωμών</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-xl">
        <div className="space-y-5">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
              {f.type === "toggle" ? (
                <button
                  onClick={() =>
                    setValues((v) => ({ ...v, [f.key]: v[f.key] === "true" ? "false" : "true" }))
                  }
                  className={`relative w-12 h-6 rounded-full transition ${
                    values[f.key] === "true" ? "bg-blue-600" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      values[f.key] === "true" ? "translate-x-6" : ""
                    }`}
                  />
                </button>
              ) : (
                <input
                  type={f.type}
                  step={f.step}
                  value={values[f.key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
          >
            {saving ? "Αποθήκευση..." : "Αποθήκευση"}
          </button>
          {saved && <span className="text-sm text-green-600">Αποθηκεύτηκε!</span>}
        </div>
      </div>

      {/* Download folder */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-xl mt-6">
        <h2 className="font-semibold text-gray-700 mb-3">Φάκελος Downloads</h2>
        {!fsSupported ? (
          <p className="text-sm text-gray-400">
            Ο browser δεν υποστηρίζει αυτή τη λειτουργία. Χρησιμοποίησε Chrome ή Edge.
          </p>
        ) : (
          <div className="space-y-3">
            <div className="text-sm text-gray-600">
              Τρέχων φάκελος:{" "}
              {folderName ? (
                <span className="font-medium text-gray-800">{folderName}</span>
              ) : (
                <span className="text-gray-400">Δεν έχει οριστεί (χρησιμοποιείται ο default Downloads)</span>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  const name = await pickDownloadFolder();
                  if (name) setFolderName(name);
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
              >
                Επιλογή φακέλου
              </button>
              {folderName && (
                <button
                  onClick={async () => {
                    await clearDownloadFolder();
                    setFolderName(null);
                  }}
                  className="border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition"
                >
                  Αφαίρεση
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
