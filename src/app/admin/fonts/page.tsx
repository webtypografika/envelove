"use client";

import { useEffect, useState, useRef, useCallback } from "react";

interface FontEntry {
  name: string;
  category: string;
  regular: string;
  bold: string | null;
  italic: string | null;
  variableWeight: string | null;
  defaultWeight: "normal" | "500" | "bold";
  enabled: boolean;
  minFontPt: number;
  maxStretchPct: number;
  builtIn: boolean;
}

const CATEGORIES = [
  { value: "sans-serif", label: "Sans-serif" },
  { value: "serif", label: "Serif" },
  { value: "monospace", label: "Monospace" },
  { value: "handwriting", label: "Handwriting / Script" },
  { value: "display", label: "Display / Decorative" },
];

const PREVIEW_TEXT = "Προσκλητήριο envelove.gr 2025";

export default function FontsAdminPage() {
  const [fonts, setFonts] = useState<FontEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewText, setPreviewText] = useState(PREVIEW_TEXT);
  const [previewSize, setPreviewSize] = useState(28);
  const [expandedFont, setExpandedFont] = useState<string | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [uploadCategory, setUploadCategory] = useState("display");
  const fileRef = useRef<HTMLInputElement>(null);

  // Drag state
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const loadFonts = () => {
    fetch("/api/admin/fonts")
      .then((r) => r.json())
      .then((data: FontEntry[]) => {
        if (Array.isArray(data)) setFonts(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(loadFonts, []);

  const toggleFont = (name: string) => {
    setFonts((prev) =>
      prev.map((f) => (f.name === name ? { ...f, enabled: !f.enabled } : f))
    );
  };

  const updateFontField = (name: string, field: keyof FontEntry, value: number | string) => {
    setFonts((prev) =>
      prev.map((f) => (f.name === name ? { ...f, [field]: value } : f))
    );
  };

  const moveFont = useCallback((from: number, to: number) => {
    setFonts((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }, []);

  const saveAll = async () => {
    setSaving(true);
    try {
      // Save order
      await fetch("/api/admin/fonts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: fonts.map((f) => f.name) }),
      });
      // Save each font's updates
      for (const font of fonts) {
        await fetch("/api/admin/fonts", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: font.name,
            updates: {
              enabled: font.enabled,
              minFontPt: font.minFontPt,
              maxStretchPct: font.maxStretchPct,
              category: font.category,
              defaultWeight: font.defaultWeight || "normal",
            },
          }),
        });
      }
    } catch (err) {
      alert("Αποτυχία αποθήκευσης: " + err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file || !uploadName.trim()) {
      alert("Επιλέξτε αρχείο και δώστε όνομα");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("name", uploadName.trim());
      formData.append("category", uploadCategory);

      const res = await fetch("/api/admin/fonts/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      // Reload font list
      setUploadOpen(false);
      setUploadName("");
      if (fileRef.current) fileRef.current.value = "";
      loadFonts();
    } catch (err) {
      alert("Αποτυχία: " + err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (name: string) => {
    if (!confirm(`Διαγραφή γραμματοσειράς "${name}";`)) return;
    try {
      const res = await fetch("/api/admin/fonts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setFonts((prev) => prev.filter((f) => f.name !== name));
    } catch (err) {
      alert("Αποτυχία: " + err);
    }
  };

  const enabledCount = fonts.filter((f) => f.enabled).length;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 text-gray-500">
        Φόρτωση...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Γραμματοσειρές</h1>
          <p className="text-sm text-gray-500 mt-1">
            {enabledCount} / {fonts.length} ενεργές — Σύρε το ≡ για αλλαγή σειράς
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setUploadOpen(!uploadOpen)}
            className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition text-sm font-medium"
          >
            + Upload Font
          </button>
          <button
            onClick={saveAll}
            disabled={saving}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition text-sm font-medium"
          >
            {saving ? "Αποθήκευση..." : "Αποθήκευση"}
          </button>
        </div>
      </div>

      {/* Upload panel */}
      {uploadOpen && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Upload νέας γραμματοσειράς
          </h3>
          <div className="flex items-end gap-4 flex-wrap">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Αρχείο (.ttf, .otf, .woff, .woff2)
              </label>
              <input
                ref={fileRef}
                type="file"
                accept=".ttf,.otf,.woff,.woff2"
                className="text-sm border border-gray-200 rounded-md px-2 py-1.5"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Όνομα γραμματοσειράς
              </label>
              <input
                type="text"
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
                placeholder="π.χ. My Custom Font"
                className="border border-gray-200 rounded-md px-3 py-1.5 text-sm w-52"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Κατηγορία
              </label>
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className="border border-gray-200 rounded-md px-2 py-1.5 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700 disabled:opacity-50 text-sm"
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </div>
      )}

      {/* Preview settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6 flex items-center gap-4">
        <label className="text-sm text-gray-600 whitespace-nowrap">
          Preview:
        </label>
        <input
          type="text"
          value={previewText}
          onChange={(e) => setPreviewText(e.target.value)}
          className="flex-1 border border-gray-200 rounded-md px-3 py-1.5 text-sm"
          placeholder="Κείμενο preview..."
        />
        <label className="text-sm text-gray-600 whitespace-nowrap">
          Μέγεθος:
        </label>
        <input
          type="range"
          min={16}
          max={48}
          value={previewSize}
          onChange={(e) => setPreviewSize(Number(e.target.value))}
          className="w-32"
        />
        <span className="text-sm text-gray-500 w-10">{previewSize}px</span>
      </div>

      {/* Font list — flat, draggable */}
      <div className="grid gap-2">
        {fonts.map((font, idx) => {
          const isExpanded = expandedFont === font.name;
          const isDragging = dragIdx === idx;
          const isOver = overIdx === idx;
          return (
            <div
              key={font.name}
              onDragOver={(e) => { e.preventDefault(); setOverIdx(idx); }}
              onDragLeave={() => setOverIdx(null)}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIdx !== null && dragIdx !== idx) moveFont(dragIdx, idx);
                setDragIdx(null);
                setOverIdx(null);
              }}
              className={`bg-white border rounded-lg transition ${
                font.enabled ? "border-gray-200" : "border-gray-100 opacity-50"
              } ${isDragging ? "opacity-40" : ""} ${isOver ? "border-blue-400 border-2" : ""}`}
            >
              {/* Main row */}
              <div className="px-4 py-3 flex items-center gap-3">
                {/* Drag handle */}
                <span
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}
                  className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 flex-shrink-0 select-none text-lg leading-none"
                  title="Σύρε για αλλαγή σειράς"
                >
                  ≡
                </span>

                {/* Position number */}
                <span className="text-xs text-gray-400 w-5 text-right flex-shrink-0">
                  {idx + 1}
                </span>

                {/* Toggle */}
                <button
                  onClick={() => toggleFont(font.name)}
                  className={`relative w-10 h-5 rounded-full transition-colors flex-shrink-0 ${
                    font.enabled ? "bg-blue-600" : "bg-gray-300"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      font.enabled ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </button>

                {/* Font name + badges */}
                <div className="w-44 flex-shrink-0">
                  <span className="text-sm text-gray-700 font-medium">
                    {font.name}
                  </span>
                  <div className="flex gap-1 mt-0.5">
                    {font.builtIn && (
                      <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                        built-in
                      </span>
                    )}
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
                      min {font.minFontPt}pt
                    </span>
                    <span className="text-[10px] bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded">
                      ±{font.maxStretchPct}%
                    </span>
                    {font.defaultWeight && font.defaultWeight !== "normal" && (
                      <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded">
                        {font.defaultWeight === "bold" ? "Bold" : "Medium"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Preview */}
                <span
                  className="flex-1 truncate text-gray-800"
                  style={{
                    fontFamily: `"${font.name}", sans-serif`,
                    fontSize: `${previewSize}px`,
                    lineHeight: 1.3,
                    fontWeight: font.defaultWeight === "bold" ? "bold" : font.defaultWeight === "500" ? 500 : "normal",
                  }}
                >
                  {previewText}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() =>
                      setExpandedFont(isExpanded ? null : font.name)
                    }
                    className="text-gray-400 hover:text-gray-600 p-1.5 rounded-md hover:bg-gray-100"
                    title="Ρυθμίσεις"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDelete(font.name)}
                    className="text-gray-400 hover:text-red-500 p-1.5 rounded-md hover:bg-red-50"
                    title="Διαγραφή"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Expanded settings */}
              {isExpanded && (
                <div className="border-t border-gray-100 px-4 py-3 bg-gray-50 flex flex-wrap items-center gap-6">
                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                      Ελάχιστο μέγεθος (pt)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={6}
                        max={24}
                        step={1}
                        value={font.minFontPt}
                        onChange={(e) =>
                          updateFontField(
                            font.name,
                            "minFontPt",
                            Number(e.target.value)
                          )
                        }
                        className="w-32"
                      />
                      <input
                        type="number"
                        min={6}
                        max={24}
                        value={font.minFontPt}
                        onChange={(e) =>
                          updateFontField(
                            font.name,
                            "minFontPt",
                            Number(e.target.value)
                          )
                        }
                        className="w-16 border border-gray-200 rounded-md px-2 py-1 text-sm text-center"
                      />
                      <span className="text-xs text-gray-400">pt</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                      Μέγιστο stretch (±%)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={0}
                        max={50}
                        step={5}
                        value={font.maxStretchPct}
                        onChange={(e) =>
                          updateFontField(
                            font.name,
                            "maxStretchPct",
                            Number(e.target.value)
                          )
                        }
                        className="w-32"
                      />
                      <input
                        type="number"
                        min={0}
                        max={50}
                        step={5}
                        value={font.maxStretchPct}
                        onChange={(e) =>
                          updateFontField(
                            font.name,
                            "maxStretchPct",
                            Number(e.target.value)
                          )
                        }
                        className="w-16 border border-gray-200 rounded-md px-2 py-1 text-sm text-center"
                      />
                      <span className="text-xs text-gray-400">%</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                      Κατηγορία
                    </label>
                    <select
                      value={font.category}
                      onChange={(e) =>
                        updateFontField(font.name, "category", e.target.value)
                      }
                      className="border border-gray-200 rounded-md px-2 py-1 text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-gray-400 mb-1">
                      Προεπιλεγμένο βάρος
                    </label>
                    <select
                      value={font.defaultWeight || "normal"}
                      onChange={(e) =>
                        updateFontField(font.name, "defaultWeight", e.target.value)
                      }
                      className="border border-gray-200 rounded-md px-2 py-1 text-sm"
                    >
                      <option value="normal">Regular (400)</option>
                      <option value="500">Medium (500)</option>
                      <option value="bold">Bold (700)</option>
                    </select>
                  </div>

                  <div className="text-xs text-gray-400">
                    <div>Regular: {font.regular}</div>
                    {font.bold && <div>Bold: {font.bold}</div>}
                    {font.italic && <div>Italic: {font.italic}</div>}
                    {font.variableWeight && (
                      <div>Variable: {font.variableWeight}</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
