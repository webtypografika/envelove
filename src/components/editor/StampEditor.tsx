"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { FabricObject } from "fabric";
import type { StampModel } from "@/types/stamp";
import { StampCanvasComponent, type CanvasRef } from "./StampCanvas";
import { EditorToolbar } from "./EditorToolbar";
import { LayersPanel } from "./LayersPanel";
import { AfmLookupPanel } from "./AfmLookupPanel";
import { useCart } from "@/components/CartProvider";
import { gtagEvent } from "@/lib/gtag";
import { categorySlug } from "@/data/stamps";

interface StampEditorProps {
  stamp: StampModel;
  previewColor: string;
  bodyColor?: string;
  metalColor?: "silver" | "gold";
  withWood?: boolean;
  templateJson?: string;
  adminEditItemId?: string;
}

export function StampEditor({ stamp, previewColor, bodyColor, metalColor, withWood, templateJson, adminEditItemId }: StampEditorProps) {
  const [canvasRef, setCanvasRef] = useState<CanvasRef | null>(null);
  const [activeObject, setActiveObject] = useState<FabricObject | null>(null);
  const [, setRefreshKey] = useState(0);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [designService, setDesignService] = useState(false);
  const [cartModal, setCartModal] = useState<{ designSvg: string; printSvg: string } | null>(null);
  const [fontData, setFontData] = useState<{ name: string; minFontPt: number; maxStretchPct: number }[]>([]);
  const [fontsReady, setFontsReady] = useState(false);
  const { addItem } = useCart();
  const router = useRouter();
  const editorStarted = useRef(false);

  // Load editor font CSS + fetch font constraints
  useEffect(() => {
    const loadFonts = async () => {
      // Inject @font-face stylesheet if not already present
      if (!document.querySelector('link[href="/api/fonts/css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/api/fonts/css";
        document.head.appendChild(link);
        // Wait for stylesheet to load
        await new Promise<void>((resolve) => {
          link.onload = () => resolve();
          link.onerror = () => resolve();
        });
      }
      // Wait for all font-face declarations to be parsed
      await document.fonts.ready;
      setFontsReady(true);
    };

    loadFonts();

    fetch("/api/fonts")
      .then((r) => r.json())
      .then((fonts: { name: string; minFontPt: number; maxStretchPct: number }[]) =>
        setFontData(fonts)
      )
      .catch(() => {});
  }, []);

  const handleReady = useCallback((ref: CanvasRef) => {
    setCanvasRef(ref);
  }, []);

  const handleSelectionChange = useCallback((obj: FabricObject | null) => {
    setActiveObject(obj);
    setRefreshKey((k) => k + 1);
    if (obj && !editorStarted.current) {
      editorStarted.current = true;
      gtagEvent("editor_start", {
        stamp_model: stamp.id,
        stamp_category: stamp.category,
      });
    }
  }, [stamp.id, stamp.category]);

  const handleDownloadSvg = useCallback(async () => {
    if (!canvasRef) return;
    const svg = await canvasRef.exportPrintSvgOutlined();
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${stamp.slug}-print.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [canvasRef, stamp.slug]);

  return (
    <>
    {/* AFM Lookup — above editor, right-aligned */}
    <div className="mb-2">
      <AfmLookupPanel canvasRef={canvasRef} maxLines={stamp.maxLines} />
    </div>

    <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
      {/* 3-column layout */}
      <div className="flex">
        {/* Left: Tools */}
        <div className="w-56 shrink-0 bg-gray-50 border-r border-gray-200 p-3 overflow-auto max-h-[700px]">
          <EditorToolbar
            canvasRef={canvasRef}
            activeObject={activeObject}
            stampId={stamp.id}
            isRound={stamp.shape === "round"}
            maxLines={stamp.maxLines}
            fontData={fontData}
            previewColor={previewColor}
          />
        </div>

        {/* Center: Canvas */}
        <div className="flex-1 min-w-0 p-4 bg-gray-100 flex flex-col items-center justify-center min-h-[400px]">
          {stamp.designServicePrice != null && stamp.designServicePrice > 0 && (
            <label className="flex items-center gap-2 mb-3 cursor-pointer select-none bg-white border border-gray-200 rounded-lg px-4 py-2 shadow-sm hover:border-blue-300 transition">
              <input
                type="checkbox"
                checked={designService}
                onChange={(e) => setDesignService(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">
                Να τη σχεδιάσουμε εμείς{" "}
                <span className="font-medium text-blue-600">(+{stamp.designServicePrice.toFixed(2).replace(".", ",")}€)</span>
              </span>
            </label>
          )}
          {fontsReady ? (
            <StampCanvasComponent
              stamp={stamp}
              previewColor={previewColor}
              metalColor={metalColor}
              withWood={withWood}
              templateJson={templateJson}
              fontConstraints={fontData}
              onReady={handleReady}
              onSelectionChange={handleSelectionChange}
            />
          ) : (
            <div className="flex items-center justify-center bg-gray-50 rounded-lg" style={{ height: 300 }}>
              <p className="text-gray-400 text-sm">Φόρτωση γραμματοσειρών...</p>
            </div>
          )}
          <div className="flex gap-4 mt-3 text-xs text-gray-400">
            <span>Κλικ για επεξεργασία</span>
            <span>Drag για μετακίνηση</span>
            <span>Γωνίες για resize</span>
          </div>
        </div>

        {/* Right: Layers */}
        <div className="w-60 shrink-0 bg-gray-50 border-l border-gray-200 p-3 overflow-auto max-h-[700px]">
          <LayersPanel
            canvasRef={canvasRef}
            activeObject={activeObject}
          />
        </div>
      </div>

      {/* Bottom actions bar — 3 columns matching layout */}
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
            title="Επαναφορά στην αρχική κατάσταση"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" />
            </svg>
            Reset
          </button>
        </div>

        {/* Center: Add to cart / Save changes */}
        <div className="flex-1 p-2 bg-gray-100 flex items-center justify-center">
          {adminEditItemId ? (
            <button
              disabled={saving}
              onClick={async () => {
                if (!canvasRef) return;
                setSaving(true);
                setSaved(false);
                try {
                  const designSvg = canvasRef.exportPrintSvg();
                  const printSvg = await canvasRef.exportPrintSvgOutlined();
                  const canvasJson = canvasRef.exportCanvasJson();
                  const res = await fetch(`/api/admin/orders/items/${adminEditItemId}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ designSvg, printSvg, canvasJson }),
                  });
                  if (!res.ok) throw new Error("Save failed");
                  setSaved(true);
                } catch {
                  alert("Αποτυχία αποθήκευσης");
                } finally {
                  setSaving(false);
                }
              }}
              className={`font-semibold py-2.5 px-8 rounded-lg transition disabled:opacity-50 ${
                saved
                  ? "bg-green-100 text-green-700 border border-green-300"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
            >
              {saving ? "Αποθήκευση..." : saved ? "Αποθηκεύτηκε!" : "Αποθήκευση Αλλαγών"}
            </button>
          ) : (
            <button
              disabled={adding}
              onClick={async () => {
                if (!canvasRef) return;
                setAdding(true);
                try {
                  const designSvg = canvasRef.exportPrintSvg();
                  const printSvg = await canvasRef.exportPrintSvgOutlined();
                  const canvasJson = canvasRef.exportCanvasJson();
                  const isSign = stamp.category === "signs";
                  const designFee = designService && stamp.designServicePrice ? stamp.designServicePrice : 0;
                  const price = (isSign && withWood ? stamp.price + 35 : stamp.price) + designFee;
                  await addItem({
                    stampModelId: stamp.id,
                    designSvg,
                    printSvg,
                    canvasJson,
                    inkColor: isSign ? undefined : previewColor,
                    bodyColor: isSign ? undefined : bodyColor,
                    metalColor: isSign ? metalColor : undefined,
                    withWood: isSign ? withWood : undefined,
                    designService,
                    unitPrice: price,
                  });
                  setCartModal({ designSvg, printSvg });
                } catch {
                  setCartModal(null);
                } finally {
                  setAdding(false);
                }
              }}
              className="bg-blue-600 text-white font-semibold py-2.5 px-8 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {adding ? "Προσθήκη..." : "Προσθήκη στο Καλάθι"}
            </button>
          )}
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
            onClick={handleDownloadSvg}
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

    {/* "Προστέθηκε στο Καλάθι" modal */}
    {cartModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setCartModal(null)}>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl mx-4 overflow-hidden" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900">Προστέθηκε στο Καλάθι!</h3>
            </div>
            <button onClick={() => setCartModal(null)} className="text-gray-400 hover:text-gray-600 p-1 rounded-md hover:bg-gray-100 transition">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* SVG Preview */}
          <div className="px-5 py-4">
            <div
              className="border border-gray-200 rounded-lg p-8 bg-gray-50 flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: cartModal.designSvg }}
            />
          </div>

          {/* Print & Download */}
          <div className="flex items-center justify-center gap-4 px-5 pb-3">
            <button
              onClick={() => {
                const svgBlob = new Blob([cartModal.printSvg], { type: "image/svg+xml;charset=utf-8" });
                const svgUrl = URL.createObjectURL(svgBlob);
                const img = new Image();
                img.onload = () => {
                  const scale = 3;
                  const canvas = document.createElement("canvas");
                  canvas.width = img.naturalWidth * scale;
                  canvas.height = img.naturalHeight * scale;
                  const ctx = canvas.getContext("2d")!;
                  ctx.fillStyle = "#fff";
                  ctx.fillRect(0, 0, canvas.width, canvas.height);
                  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                  const pngData = canvas.toDataURL("image/png");
                  URL.revokeObjectURL(svgUrl);
                  const printWindow = window.open("", "_blank");
                  if (printWindow) {
                    printWindow.document.write(`<html><body style="display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0"><img src="${pngData}" style="max-width:100%;max-height:100vh" /></body></html>`);
                    printWindow.document.close();
                    printWindow.print();
                  }
                };
                img.src = svgUrl;
              }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md px-3 py-1.5 transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18.25 7.234l.004.005" />
              </svg>
              Εκτύπωση
            </button>
            <button
              onClick={async () => {
                const { jsPDF } = await import("jspdf");
                await import("svg2pdf.js");
                const parser = new DOMParser();
                const svgDoc = parser.parseFromString(cartModal.printSvg, "image/svg+xml");
                const svgEl = svgDoc.documentElement;
                const vb = svgEl.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
                const w = parseFloat(svgEl.getAttribute("width") || "") || vb?.[2] || 200;
                const h = parseFloat(svgEl.getAttribute("height") || "") || vb?.[3] || 200;
                const pdf = new jsPDF({ orientation: w > h ? "landscape" : "portrait", unit: "px", format: [w, h] });
                await pdf.svg(svgEl, { x: 0, y: 0, width: w, height: h });
                pdf.save(`${stamp.slug}-design.pdf`);
              }}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md px-3 py-1.5 transition"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Λήψη PDF
            </button>
          </div>

          {/* Navigation buttons */}
          <div className="flex gap-3 px-5 pb-5 pt-2">
            <button
              onClick={() => { setCartModal(null); router.push(`/sfragides/${categorySlug[stamp.category]}`); }}
              className="flex-1 py-2.5 px-4 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition text-sm"
            >
              Συνέχεια Αγορών
            </button>
            <button
              onClick={() => { setCartModal(null); router.push("/cart"); }}
              className="flex-1 py-2.5 px-4 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition text-sm flex items-center justify-center gap-1"
            >
              Μετάβαση στο Καλάθι
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
