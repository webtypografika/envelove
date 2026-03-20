"use client";

import { useState, useRef, useEffect } from "react";
import type { FabricObject } from "fabric";
import { AVAILABLE_FONTS, MIN_FONT_PT } from "@/types/editor";
import type { CanvasRef } from "./StampCanvas";
import { QrCodeDialog } from "./QrCodeDialog";
import { TemplatesDialog } from "./TemplatesDialog";

export interface FontInfo {
  name: string;
  minFontPt: number;
  maxStretchPct: number;
  defaultWeight?: "normal" | "500" | "bold";
}

interface EditorToolbarProps {
  canvasRef: CanvasRef | null;
  activeObject: FabricObject | null;
  productId?: string;
  isRound?: boolean;
  fontData?: FontInfo[];
  previewColor?: string;
  /** Show "load from another model" — admin only */
  showTemplateImport?: boolean;
}

export function EditorToolbar({
  canvasRef,
  activeObject,
  productId,
  isRound = false,
  fontData,
  previewColor,
  showTemplateImport,
}: EditorToolbarProps) {
  const stampId = productId || "";
  const isText = activeObject?.type === "text" || activeObject?.type === "i-text";
  const isCurved = !!(activeObject as any)?._isCurvedText;
  // Show text formatting controls for both regular text and curved text
  const showTextFormat = isText || isCurved;
  const pxToPt = canvasRef?.pxToPt ?? ((px: number) => px);
  const ptToPx = canvasRef?.ptToPx ?? ((pt: number) => pt);
  const fonts = fontData && fontData.length > 0 ? fontData : AVAILABLE_FONTS.map((n) => ({ name: n, minFontPt: MIN_FONT_PT, maxStretchPct: 200, defaultWeight: "normal" as const }));
  const firstFontName = fonts[0]?.name || "Arial";
  // Read font name from curved text custom props or from text object directly
  const currentFontName = isCurved
    ? ((activeObject as any)._curvedFontFamily || firstFontName)
    : isText
      ? ((activeObject as any).fontFamily || firstFontName)
      : firstFontName;
  const currentFontInfo = fonts.find((f) => f.name === currentFontName) ?? fonts[0];
  const minPt = currentFontInfo?.minFontPt ?? MIN_FONT_PT;
  const hasSelection = !!activeObject;
  // Read font size: curved text stores in custom prop, regular text in fontSize
  const currentFontSizePt = isCurved
    ? Math.round(pxToPt((activeObject as any)._curvedFontSize || 16))
    : isText
      ? Math.round(pxToPt((activeObject as any).fontSize || 16))
      : 0;
  const currentFontWeight = isCurved
    ? ((activeObject as any)._curvedFontWeight || "normal")
    : isText
      ? ((activeObject as any).fontWeight || "normal")
      : "normal";

  const [qrOpen, setQrOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [fontDropdownOpen, setFontDropdownOpen] = useState(false);
  const [templateList, setTemplateList] = useState<string[]>([]);
  const [templateDropdownOpen, setTemplateDropdownOpen] = useState(false);
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const fontBtnRef = useRef<HTMLButtonElement>(null);
  const fontListRef = useRef<HTMLDivElement>(null);

  // Fetch available templates list (admin only)
  useEffect(() => {
    if (!showTemplateImport) return;
    fetch("/api/templates?list=1")
      .then((r) => r.json())
      .then((d) => setTemplateList(d.templates || []))
      .catch(() => {});
  }, [showTemplateImport]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        fontBtnRef.current && !fontBtnRef.current.contains(e.target as Node) &&
        fontListRef.current && !fontListRef.current.contains(e.target as Node)
      ) {
        setFontDropdownOpen(false);
      }
    };
    if (fontDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [fontDropdownOpen]);

  const setProp = (prop: string, value: unknown) => {
    canvasRef?.setActiveProp(prop, value);
  };

  return (
    <div className="space-y-4">
      {/* Dialogs */}
      <QrCodeDialog
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        onInsert={(dataUrl) => canvasRef?.addImageFromUrl(dataUrl, "QR Code")}
      />
      <TemplatesDialog
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        inkColor={previewColor || "#1a56db"}
        onInsert={(src, color, name) => {
          if (color) {
            canvasRef?.addDesignSvg(src, color, name);
          } else {
            canvasRef?.addImageFromUrl(src, name);
          }
        }}
      />

      {/* Add objects */}
      <div>
        <h4 className="text-[10px] uppercase tracking-wider text-gray-400 mb-2 px-1">Προσθήκη</h4>
        <div className="space-y-1.5">
          <button
            onClick={() => canvasRef?.addTextLine()}
            className="w-full bg-blue-600 text-white text-sm px-3 py-2 rounded-md hover:bg-blue-700 transition text-left"
          >
            + Κείμενο
          </button>

          {isRound && (
            <>
              <button
                onClick={() => canvasRef?.addCurvedText("", "top")}
                className="w-full bg-white text-gray-700 border border-gray-200 text-sm px-3 py-2 rounded-md hover:bg-gray-100 transition text-left"
              >
                + Κυκλικό πάνω
              </button>
              <button
                onClick={() => canvasRef?.addCurvedText("", "bottom")}
                className="w-full bg-white text-gray-700 border border-gray-200 text-sm px-3 py-2 rounded-md hover:bg-gray-100 transition text-left"
              >
                + Κυκλικό κάτω
              </button>
            </>
          )}

          <label className="w-full bg-white text-gray-700 border border-gray-200 text-sm px-3 py-2 rounded-md hover:bg-gray-100 cursor-pointer transition block text-left">
            + Εικόνα
            <input
              type="file"
              accept="image/png,image/jpeg,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) canvasRef?.addImage(file);
              }}
            />
          </label>

          <button
            onClick={() => setQrOpen(true)}
            className="w-full bg-white text-gray-700 border border-gray-200 text-sm px-3 py-2 rounded-md hover:bg-gray-100 transition text-left flex items-center gap-2"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75ZM6.75 16.5h.75v.75h-.75v-.75ZM16.5 6.75h.75v.75h-.75v-.75ZM13.5 13.5h.75v.75h-.75v-.75ZM13.5 19.5h.75v.75h-.75v-.75ZM19.5 13.5h.75v.75h-.75v-.75ZM19.5 19.5h.75v.75h-.75v-.75ZM16.5 16.5h.75v.75h-.75v-.75Z" />
            </svg>
            + QR Code
          </button>

          <button
            onClick={() => setTemplatesOpen(true)}
            className="w-full bg-white text-gray-700 border border-gray-200 text-sm px-3 py-2 rounded-md hover:bg-gray-100 transition text-left flex items-center gap-2"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
            </svg>
            + Έτοιμο σχέδιο
          </button>

          {/* Load template from another model — admin only */}
          {showTemplateImport && templateList.filter((t) => t !== stampId).length > 0 && (
            <div className="relative">
              <button
                onClick={() => setTemplateDropdownOpen(!templateDropdownOpen)}
                disabled={loadingTemplate}
                className="w-full bg-white text-gray-700 border border-gray-200 text-sm px-3 py-2 rounded-md hover:bg-gray-100 transition text-left flex items-center gap-2 disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
                {loadingTemplate ? "Φόρτωση..." : "Από άλλο μοντέλο"}
              </button>
              {templateDropdownOpen && (
                <div className="absolute left-0 top-full mt-1 z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg py-1 max-h-48 overflow-y-auto">
                  {templateList
                    .filter((t) => t !== stampId)
                    .map((t) => (
                      <button
                        key={t}
                        className="w-full text-left px-3 py-1.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                        onClick={async () => {
                          setTemplateDropdownOpen(false);
                          setLoadingTemplate(true);
                          await canvasRef?.loadFromTemplate(t);
                          setLoadingTemplate(false);
                        }}
                      >
                        {t}
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Alignment */}
      <div className={`transition-opacity ${!hasSelection ? "opacity-30 pointer-events-none" : ""}`}>
        <h4 className="text-[10px] uppercase tracking-wider text-gray-400 mb-2 px-1">Στοίχιση</h4>
        <div className="grid grid-cols-3 gap-1">
          <button
            onClick={() => canvasRef?.alignActive("left")}
            className="w-full h-8 rounded-md flex items-center justify-center bg-white border border-gray-200 text-gray-500 hover:bg-gray-100"
            title="Αριστερά"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4 22V2h2v20H4zM8 7h12v4H8V7zm0 6h8v4H8v-4z" />
            </svg>
          </button>
          <button
            onClick={() => canvasRef?.alignActive("centerH")}
            className="w-full h-8 rounded-md flex items-center justify-center bg-white border border-gray-200 text-gray-500 hover:bg-gray-100"
            title="Κέντρο οριζόντια"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M11 2h2v4h5v4h-5v4h3v4h-3v4h-2v-4H8v-4h3v-4H6V6h5V2z" />
            </svg>
          </button>
          <button
            onClick={() => canvasRef?.alignActive("right")}
            className="w-full h-8 rounded-md flex items-center justify-center bg-white border border-gray-200 text-gray-500 hover:bg-gray-100"
            title="Δεξιά"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18 22V2h2v20h-2zM4 7h12v4H4V7zm4 6h8v4H8v-4z" />
            </svg>
          </button>
          <button
            onClick={() => canvasRef?.alignActive("top")}
            className="w-full h-8 rounded-md flex items-center justify-center bg-white border border-gray-200 text-gray-500 hover:bg-gray-100"
            title="Πάνω"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2 4V2h20v2H2zm5 4h4v12H7V8zm6 0h4v8h-4V8z" />
            </svg>
          </button>
          <button
            onClick={() => canvasRef?.alignActive("centerV")}
            className="w-full h-8 rounded-md flex items-center justify-center bg-white border border-gray-200 text-gray-500 hover:bg-gray-100"
            title="Κέντρο κάθετα"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2 11v2h4v3h4v-3h4v5h4v-5h4v-2h-4V6h-4v5h-4V8H6v3H2z" />
            </svg>
          </button>
          <button
            onClick={() => canvasRef?.alignActive("bottom")}
            className="w-full h-8 rounded-md flex items-center justify-center bg-white border border-gray-200 text-gray-500 hover:bg-gray-100"
            title="Κάτω"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2 20v2h20v-2H2zM7 4h4v12H7V4zm6 4h4v8h-4V8z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Frame stroke width — visible only for SVG design Groups, not curved text */}
      {activeObject?.type === "group" && !isCurved && (
        <div>
          <h4 className="text-[10px] uppercase tracking-wider text-gray-400 mb-2 px-1">Πλαίσιο</h4>
          <label className="block text-[10px] text-gray-400 mb-1">Πάχος γραμμής</label>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                const group = activeObject as any;
                const children = group._objects || [];
                const current = children.find((c: any) => c.stroke)?.strokeWidth || 1;
                canvasRef?.setGroupStrokeWidth(Math.max(0.5, current - 0.5));
              }}
              className="bg-white border border-gray-200 text-gray-600 w-8 h-8 rounded-md text-sm hover:bg-gray-100"
            >
              −
            </button>
            <input
              type="number"
              step={0.5}
              min={0.5}
              max={10}
              value={(() => {
                const group = activeObject as any;
                const children = group._objects || [];
                return children.find((c: any) => c.stroke)?.strokeWidth || 1;
              })()}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val)) canvasRef?.setGroupStrokeWidth(val);
              }}
              className="flex-1 bg-white text-gray-700 border border-gray-200 rounded-md px-2 py-1.5 text-sm text-center"
            />
            <button
              onClick={() => {
                const group = activeObject as any;
                const children = group._objects || [];
                const current = children.find((c: any) => c.stroke)?.strokeWidth || 1;
                canvasRef?.setGroupStrokeWidth(Math.min(10, current + 0.5));
              }}
              className="bg-white border border-gray-200 text-gray-600 w-8 h-8 rounded-md text-sm hover:bg-gray-100"
            >
              +
            </button>
          </div>
        </div>
      )}

      {/* Curved text controls */}
      {isCurved && (
        <div>
          <h4 className="text-[10px] uppercase tracking-wider text-gray-400 mb-2 px-1">Κυκλικό κείμενο</h4>
          <div className="space-y-2">
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">Κείμενο</label>
              <input
                type="text"
                value={(activeObject as any)._curvedTextValue || (activeObject as any).text || ""}
                onChange={(e) => canvasRef?.setCurvedText(e.target.value)}
                className="w-full bg-white text-gray-700 border border-gray-200 rounded-md px-2 py-1.5 text-sm"
                placeholder="Πληκτρολογήστε..."
              />
            </div>
            <div>
              <label className="block text-[10px] text-gray-400 mb-1">Ακτίνα καμπύλης</label>
              <input
                type="range"
                min={Math.round(ptToPx(15))}
                max={Math.round(ptToPx(80))}
                step={1}
                value={Math.round((activeObject as any)._curveRadius || ptToPx(30))}
                onChange={(e) => canvasRef?.setCurvedRadius(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Text formatting — for regular text AND curved text */}
      <div className={`transition-opacity ${!showTextFormat ? "opacity-30 pointer-events-none" : ""}`}>
        <h4 className="text-[10px] uppercase tracking-wider text-gray-400 mb-2 px-1">Γραμματοσειρά</h4>
        <div className="space-y-2">
          <div className="relative">
            <button
              ref={fontBtnRef}
              type="button"
              onClick={() => showTextFormat && setFontDropdownOpen(!fontDropdownOpen)}
              disabled={!showTextFormat}
              className="w-full bg-white text-gray-700 border border-gray-200 rounded-md px-2 py-1.5 text-sm text-left flex items-center justify-between"
            >
              <span style={{ fontFamily: `"${currentFontName}", sans-serif` }}>{currentFontName}</span>
              <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
              </svg>
            </button>
            {fontDropdownOpen && fontBtnRef.current && (() => {
              const rect = fontBtnRef.current!.getBoundingClientRect();
              const canvasEl = fontBtnRef.current!.closest(".flex")?.querySelector(".bg-gray-100.flex-1") as HTMLElement | null;
              const canvasRect = canvasEl?.getBoundingClientRect();
              const centerY = canvasRect
                ? canvasRect.top + canvasRect.height / 2
                : window.innerHeight / 2;
              return (
                <div
                  ref={fontListRef}
                  className="fixed z-[9999] bg-white border border-gray-200 rounded-xl shadow-2xl max-h-[70vh] overflow-y-auto w-64"
                  style={{
                    top: `${centerY}px`,
                    left: rect.right + 12,
                    transform: "translateY(-50%)",
                  }}
                >
                  {fonts.map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => {
                        setProp("fontFamily", f.name);
                        const dw = f.defaultWeight || "normal";
                        setProp("fontWeight", dw === "500" ? "500" : dw);
                        setFontDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2.5 hover:bg-blue-50 ${
                        f.name === currentFontName ? "bg-blue-50 text-blue-700" : "text-gray-700"
                      }`}
                      style={{ fontFamily: `"${f.name}", sans-serif`, fontSize: "15px", fontWeight: f.defaultWeight === "bold" ? "bold" : f.defaultWeight === "500" ? 500 : "normal" }}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setProp("fontSize", ptToPx(Math.max(minPt, currentFontSizePt - 1)));
              }}
              disabled={!showTextFormat}
              className="bg-white border border-gray-200 text-gray-600 w-8 h-8 rounded-md text-sm hover:bg-gray-100"
            >
              -
            </button>
            <input
              type="number"
              value={showTextFormat ? currentFontSizePt : ""}
              onChange={(e) =>
                setProp("fontSize", ptToPx(Math.max(minPt, parseInt(e.target.value) || 12)))
              }
              disabled={!showTextFormat}
              className="flex-1 bg-white text-gray-700 border border-gray-200 rounded-md px-2 py-1.5 text-sm text-center"
              min={minPt}
              max={72}
            />
            <button
              onClick={() => {
                setProp("fontSize", ptToPx(Math.min(72, currentFontSizePt + 1)));
              }}
              disabled={!showTextFormat}
              className="bg-white border border-gray-200 text-gray-600 w-8 h-8 rounded-md text-sm hover:bg-gray-100"
            >
              +
            </button>
          </div>

          {/* Letter spacing */}
          <label className="block text-[10px] text-gray-400 mb-1">Απόσταση γραμμάτων</label>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                const current = isCurved ? ((activeObject as any)._curvedCharSpacing || 0) : ((activeObject as any).charSpacing || 0);
                const step = isCurved ? 2 : 10;
                setProp("charSpacing", Math.max(-200, current - step));
              }}
              disabled={!showTextFormat}
              className="bg-white border border-gray-200 text-gray-600 w-8 h-8 rounded-md text-sm hover:bg-gray-100"
            >
              −
            </button>
            <input
              type="number"
              disabled={!showTextFormat}
              value={showTextFormat
                ? Math.round(isCurved ? ((activeObject as any)._curvedCharSpacing || 0) : ((activeObject as any).charSpacing || 0))
                : ""
              }
              onChange={(e) => setProp("charSpacing", parseInt(e.target.value) || 0)}
              className="flex-1 bg-white text-gray-700 border border-gray-200 rounded-md px-2 py-1.5 text-sm text-center"
              min={-200}
              max={1000}
            />
            <button
              onClick={() => {
                const current = isCurved ? ((activeObject as any)._curvedCharSpacing || 0) : ((activeObject as any).charSpacing || 0);
                const step = isCurved ? 2 : 10;
                setProp("charSpacing", Math.min(1000, current + step));
              }}
              disabled={!showTextFormat}
              className="bg-white border border-gray-200 text-gray-600 w-8 h-8 rounded-md text-sm hover:bg-gray-100"
            >
              +
            </button>
          </div>

          {/* Bold — works for both regular and curved text */}
          <div className="flex gap-1">
            <button
              onClick={() =>
                setProp("fontWeight", currentFontWeight === "bold" ? "normal" : "bold")
              }
              disabled={!showTextFormat}
              className={`flex-1 h-8 rounded-md text-sm font-bold flex items-center justify-center border ${
                showTextFormat && currentFontWeight === "bold"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
              }`}
            >
              B
            </button>
            {/* Italic & Underline — only for regular (straight) text */}
            {isText && !isCurved && (
              <>
                <button
                  onClick={() =>
                    setProp("fontStyle", (activeObject as any).fontStyle === "italic" ? "normal" : "italic")
                  }
                  className={`flex-1 h-8 rounded-md text-sm italic flex items-center justify-center border ${
                    (activeObject as any).fontStyle === "italic"
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  I
                </button>
                <button
                  onClick={() => setProp("underline", !(activeObject as any).underline)}
                  className={`flex-1 h-8 rounded-md text-sm underline flex items-center justify-center border ${
                    (activeObject as any).underline
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  U
                </button>
              </>
            )}
          </div>

          {/* Text alignment — only for regular (straight) text */}
          {isText && !isCurved && (
            <div className="flex gap-1">
              <button
                onClick={() => setProp("textAlign", "left")}
                className={`flex-1 h-8 rounded-md flex items-center justify-center border ${
                  (activeObject as any).textAlign === "left"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 5A.75.75 0 012.75 9h9.5a.75.75 0 010 1.5h-9.5A.75.75 0 012 9.75zm0 5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" />
                </svg>
              </button>
              <button
                onClick={() => setProp("textAlign", "center")}
                className={`flex-1 h-8 rounded-md flex items-center justify-center border ${
                  (activeObject as any).textAlign === "center"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm3 5A.75.75 0 015.75 9h8.5a.75.75 0 010 1.5h-8.5A.75.75 0 015 9.75zm-3 5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" />
                </svg>
              </button>
              <button
                onClick={() => setProp("textAlign", "right")}
                className={`flex-1 h-8 rounded-md flex items-center justify-center border ${
                  (activeObject as any).textAlign === "right"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm5 5A.75.75 0 017.75 9h9.5a.75.75 0 010 1.5h-9.5A.75.75 0 017 9.75zm-5 5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" />
                </svg>
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
