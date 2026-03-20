"use client";

import { useState, useEffect } from "react";
import { editorFonts, type EditorFont } from "./fonts";
import type { CanvasRef } from "./EditorCanvas";
import type * as fabric from "fabric";

interface EditorToolbarProps {
  canvasRef: React.RefObject<CanvasRef | null>;
  hasSelection: boolean;
  activeObject?: fabric.Object;
}

const TEXT_COLORS = [
  { name: "Σκούρο Γκρι", hex: "#555555" },
  { name: "Μαύρο", hex: "#1a1a1a" },
  { name: "Χρυσό", hex: "#b8860b" },
  { name: "Ασημί", hex: "#888888" },
  { name: "Teal", hex: "#00cccc" },
  { name: "Μπλε", hex: "#2563eb" },
  { name: "Ροζ", hex: "#e11d73" },
  { name: "Λευκό", hex: "#ffffff" },
];

const FONT_SIZES = [14, 16, 18, 20, 24, 28, 32, 36, 42, 48, 56, 64, 72];

export function EditorToolbar({ canvasRef, hasSelection, activeObject }: EditorToolbarProps) {
  const [currentFont, setCurrentFont] = useState("Comfortaa");
  const [currentSize, setCurrentSize] = useState(28);
  const [currentColor, setCurrentColor] = useState("#555555");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [textAlign, setTextAlign] = useState<"left" | "center" | "right">("center");

  // Sync toolbar state with active object
  useEffect(() => {
    if (!activeObject || (activeObject.type !== "i-text" && activeObject.type !== "textbox")) return;
    const text = activeObject as fabric.IText;
    setCurrentFont((text.fontFamily as string) || "Comfortaa");
    setCurrentSize((text.fontSize as number) || 28);
    setCurrentColor((text.fill as string) || "#555555");
    setIsBold(text.fontWeight === "bold");
    setIsItalic(text.fontStyle === "italic");
    setTextAlign((text.textAlign as "left" | "center" | "right") || "center");
  }, [activeObject]);

  const isText = hasSelection && activeObject && (activeObject.type === "i-text" || activeObject.type === "textbox");

  // Group fonts by category
  const fontsByCategory: Record<string, EditorFont[]> = {};
  for (const font of editorFonts) {
    if (!fontsByCategory[font.category]) fontsByCategory[font.category] = [];
    fontsByCategory[font.category].push(font);
  }
  const categoryLabels: Record<string, string> = {
    handwriting: "Χειρόγραφες",
    serif: "Κομψές",
    "sans-serif": "Μοντέρνες",
    display: "Διακοσμητικές",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
      {/* Add text button */}
      <div>
        <button
          onClick={() => canvasRef.current?.addText("Το κείμενό σας")}
          className="w-full bg-teal-500 text-white font-semibold py-3 px-4 rounded-lg hover:bg-teal-600 transition text-base"
        >
          + Προσθήκη Κειμένου
        </button>
      </div>

      {isText && (
        <>
          {/* Font family */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1.5">Γραμματοσειρά</label>
            <select
              value={currentFont}
              onChange={(e) => {
                setCurrentFont(e.target.value);
                canvasRef.current?.setFontFamily(e.target.value);
              }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-base bg-white"
            >
              {Object.entries(fontsByCategory).map(([category, fonts]) => (
                <optgroup key={category} label={categoryLabels[category] || category}>
                  {fonts.map((font) => (
                    <option key={font.name} value={font.name}>
                      {font.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Font size */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1.5">Μέγεθος</label>
            <select
              value={currentSize}
              onChange={(e) => {
                const size = Number(e.target.value);
                setCurrentSize(size);
                canvasRef.current?.setFontSize(size);
              }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-base bg-white"
            >
              {FONT_SIZES.map((s) => (
                <option key={s} value={s}>{s}pt</option>
              ))}
            </select>
          </div>

          {/* Bold / Italic / Align */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1.5">Μορφοποίηση</label>
            <div className="flex gap-1">
              <button
                onClick={() => { canvasRef.current?.toggleBold(); setIsBold(!isBold); }}
                className={`flex-1 py-2 rounded-lg border text-base font-bold transition ${isBold ? "bg-teal-50 border-teal-400 text-teal-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}
              >
                B
              </button>
              <button
                onClick={() => { canvasRef.current?.toggleItalic(); setIsItalic(!isItalic); }}
                className={`flex-1 py-2 rounded-lg border text-base italic transition ${isItalic ? "bg-teal-50 border-teal-400 text-teal-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}
              >
                I
              </button>
              {(["left", "center", "right"] as const).map((align) => (
                <button
                  key={align}
                  onClick={() => { canvasRef.current?.setTextAlign(align); setTextAlign(align); }}
                  className={`flex-1 py-2 rounded-lg border transition ${textAlign === align ? "bg-teal-50 border-teal-400 text-teal-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}
                >
                  <svg className="w-4 h-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    {align === "left" && <path strokeLinecap="round" d="M3 6h18M3 12h12M3 18h16" />}
                    {align === "center" && <path strokeLinecap="round" d="M3 6h18M6 12h12M4 18h16" />}
                    {align === "right" && <path strokeLinecap="round" d="M3 6h18M9 12h12M5 18h16" />}
                  </svg>
                </button>
              ))}
            </div>
          </div>

          {/* Text color */}
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1.5">Χρώμα κειμένου</label>
            <div className="flex flex-wrap gap-2">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => { setCurrentColor(c.hex); canvasRef.current?.setTextColor(c.hex); }}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${currentColor === c.hex ? "border-teal-500 scale-110 ring-2 ring-teal-200" : "border-gray-200 hover:border-gray-400"}`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Delete */}
          <button
            onClick={() => canvasRef.current?.deleteSelected()}
            className="w-full py-2.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition text-sm font-medium"
          >
            Διαγραφή επιλεγμένου
          </button>
        </>
      )}

      {!hasSelection && (
        <p className="text-sm text-gray-400 text-center py-4">
          Κάντε κλικ σε ένα στοιχείο για επεξεργασία ή προσθέστε κείμενο
        </p>
      )}
    </div>
  );
}
