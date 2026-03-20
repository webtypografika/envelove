"use client";

import { useState, useEffect, useCallback } from "react";
import type { FabricObject } from "fabric";
import type { StampModel } from "@/types/stamp";
import { StampCanvasComponent, type CanvasRef } from "@/components/editor/StampCanvas";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { LayersPanel } from "@/components/editor/LayersPanel";

const categoryLabels: Record<string, string> = {
  classic: "Αυτόματες",
  round: "Στρογγυλές",
  pocket: "Τσέπης",
  square: "Τετράγωνες",
  pen: "Στυλό",
  signs: "Επιγραφές",
};

export default function AdminPreviewsPage() {
  const [stampModels, setStampModels] = useState<StampModel[]>([]);
  const [selected, setSelected] = useState<StampModel | null>(null);
  const [canvasRef, setCanvasRef] = useState<CanvasRef | null>(null);
  const [activeObject, setActiveObject] = useState<FabricObject | null>(null);
  const [templates, setTemplates] = useState<string[]>([]);
  const [templateJson, setTemplateJson] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");
  const [fontData, setFontData] = useState<{ name: string; minFontPt: number; maxStretchPct: number }[]>([]);

  // Load products with overrides (so maxLines etc. match admin settings)
  useEffect(() => {
    fetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => setStampModels(d.products || []))
      .catch(() => {});
  }, []);

  // Load editor font CSS + fetch font constraints
  useEffect(() => {
    if (!document.querySelector('link[href="/api/fonts/css"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "/api/fonts/css";
      document.head.appendChild(link);
    }

    fetch("/api/fonts")
      .then((r) => r.json())
      .then((fonts: { name: string; minFontPt: number; maxStretchPct: number }[]) =>
        setFontData(fonts)
      )
      .catch(() => {});
  }, []);

  // Load list of existing templates
  useEffect(() => {
    fetch("/api/admin/previews")
      .then((r) => r.json())
      .then((d) => setTemplates(d.templates || []))
      .catch(() => {});
  }, []);

  // When selecting a stamp, load its template if exists
  const selectStamp = async (stamp: StampModel) => {
    setCanvasRef(null);
    setActiveObject(null);
    setTemplateJson(undefined);

    // Try to load existing template
    try {
      const res = await fetch(`/api/admin/previews?stampId=${stamp.id}`);
      const data = await res.json();
      if (data.canvasJson) {
        setTemplateJson(data.canvasJson);
      }
    } catch {
      // No template, will use defaults
    }

    setSelected(stamp);
  };

  const handleReady = useCallback((ref: CanvasRef) => {
    setCanvasRef(ref);
  }, []);

  const handleSelectionChange = useCallback((obj: FabricObject | null) => {
    setActiveObject(obj);
  }, []);

  const handleSaveTemplate = async () => {
    if (!canvasRef || !selected) return;
    setSaving(true);
    try {
      const canvasJson = canvasRef.exportCanvasJson();
      const res = await fetch("/api/admin/previews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stampId: selected.id, canvasJson }),
      });
      const data = await res.json();
      if (data.ok) {
        setTemplates((prev) =>
          prev.includes(selected.id) ? prev : [...prev, selected.id]
        );
        alert("Πρότυπο αποθηκεύτηκε!");
      } else {
        alert("Σφάλμα: " + data.error);
      }
    } catch (err) {
      alert("Σφάλμα: " + (err instanceof Error ? err.message : "Unknown"));
    } finally {
      setSaving(false);
    }
  };

  const filtered =
    filter === "all" ? stampModels : stampModels.filter((s) => s.category === filter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-700">Canvas Πρότυπα</h1>
          <p className="text-sm text-gray-400">
            Σχεδίασε πρότυπο για κάθε μοντέλο — θα φορτώνεται στον editor του πελάτη
          </p>
        </div>
        <span className="text-sm text-gray-400">
          {templates.length}/{stampModels.length} πρότυπα
        </span>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Όλα
        </button>
        {Object.entries(categoryLabels).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
              filter === key
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stamp model grid */}
      {!selected && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((stamp) => {
            const hasTemplate = templates.includes(stamp.id);
            return (
              <button
                key={stamp.id}
                onClick={() => selectStamp(stamp)}
                className={`relative bg-white rounded-xl border-2 p-4 text-left transition hover:shadow-md ${
                  hasTemplate
                    ? "border-green-200 hover:border-green-400"
                    : "border-gray-200 hover:border-blue-400"
                }`}
              >
                {hasTemplate && (
                  <span className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full" title="Έχει πρότυπο" />
                )}
                <div className="aspect-square mb-3 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden">
                  <img
                    src={stamp.image}
                    alt={stamp.name}
                    className={`max-w-full max-h-full object-contain ${hasTemplate ? "" : "opacity-40"}`}
                  />
                </div>
                <p className="text-sm font-medium text-gray-700 truncate">{stamp.name}</p>
                <p className="text-xs text-gray-400">
                  {stamp.widthMm}x{stamp.heightMm}mm &middot; {categoryLabels[stamp.category]}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Editor */}
      {selected && (
        <div>
          {/* Header bar */}
          <div className="flex items-center justify-between mb-4 bg-white rounded-lg border border-gray-200 px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setSelected(null);
                  setCanvasRef(null);
                  setActiveObject(null);
                  setTemplateJson(undefined);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
              </button>
              <div>
                <h2 className="font-semibold text-gray-700">{selected.name}</h2>
                <p className="text-xs text-gray-400">
                  {selected.widthMm}x{selected.heightMm}mm &middot; {selected.maxLines} γραμμές
                  {templates.includes(selected.id) && (
                    <span className="ml-2 text-green-600">Έχει πρότυπο</span>
                  )}
                </p>
              </div>
            </div>

            <span className="text-xs text-gray-400">
              {selected.id}
            </span>
          </div>

          {/* Canvas + Toolbar + Layers */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="flex">
              {/* Tools */}
              <div className="w-56 shrink-0 bg-gray-50 border-r border-gray-200 p-3 overflow-auto max-h-[700px]">
                <EditorToolbar
                  canvasRef={canvasRef}
                  activeObject={activeObject}
                  stampId={selected.id}
                  isRound={selected.shape === "round"}
                  maxLines={selected.maxLines}
                  fontData={fontData}
                  previewColor="#1a56db"
                  showTemplateImport
                />
              </div>

              {/* Canvas */}
              <div className="flex-1 min-w-0 p-6 bg-gray-100 flex flex-col items-center justify-center min-h-[500px]">
                <StampCanvasComponent
                  stamp={selected}
                  previewColor="#1a56db"
                  templateJson={templateJson}
                  fontConstraints={fontData}
                  onReady={handleReady}
                  onSelectionChange={handleSelectionChange}
                />
              </div>

              {/* Layers */}
              <div className="w-60 shrink-0 bg-gray-50 border-l border-gray-200 p-3 overflow-auto max-h-[700px]">
                <LayersPanel
                  canvasRef={canvasRef}
                  activeObject={activeObject}
                />
              </div>
            </div>

            {/* Bottom bar */}
            <div className="flex border-t border-gray-200">
              {/* Left: Undo / Redo / Reset */}
              <div className="w-56 shrink-0 bg-gray-50 border-r border-gray-200 p-2 flex items-center gap-1">
                <button
                  onClick={() => canvasRef?.undo()}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:bg-gray-200 rounded-md px-2 py-1.5"
                  title="Αναίρεση"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
                  </svg>
                </button>
                <button
                  onClick={() => canvasRef?.redo()}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:bg-gray-200 rounded-md px-2 py-1.5"
                  title="Επανάληψη"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m15 15 6-6m0 0-6-6m6 6H9a6 6 0 0 0 0 12h3" />
                  </svg>
                </button>
                <div className="border-l border-gray-200 h-5 mx-1" />
                <button
                  onClick={() => canvasRef?.reset()}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:bg-red-50 hover:text-red-500 rounded-md px-2 py-1.5"
                  title="Επαναφορά"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" />
                  </svg>
                  Reset
                </button>
              </div>

              {/* Center: Save template */}
              <div className="flex-1 p-2 bg-gray-100 flex items-center justify-center">
                <button
                  onClick={handleSaveTemplate}
                  disabled={saving || !canvasRef}
                  className="bg-green-600 text-white font-semibold py-2.5 px-8 rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? "Αποθήκευση..." : "Αποθήκευση Προτύπου"}
                </button>
              </div>

              {/* Right: Print & Download */}
              <div className="w-60 shrink-0 bg-gray-50 border-l border-gray-200 p-2 flex items-center justify-end gap-1">
                <button
                  onClick={async () => {
                    if (!canvasRef) return;
                    const svg = await canvasRef.exportPrintSvgOutlined();
                    const printWindow = window.open("", "_blank");
                    if (printWindow) {
                      printWindow.document.write(`<html><body style="display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0">${svg}</body></html>`);
                      printWindow.document.close();
                      printWindow.print();
                    }
                  }}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:bg-gray-200 rounded-md px-2 py-1.5"
                  title="Εκτύπωση"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18.25 7.234l.004.005" />
                  </svg>
                  Print
                </button>
                <button
                  onClick={async () => {
                    if (!canvasRef || !selected) return;
                    const svg = await canvasRef.exportPrintSvgOutlined();
                    const blob = new Blob([svg], { type: "image/svg+xml" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${selected.id}-print.svg`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:bg-gray-200 rounded-md px-2 py-1.5"
                  title="Κατέβασμα SVG"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  SVG
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
