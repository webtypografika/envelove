"use client";

import { useState, useEffect } from "react";

interface CurvedTextDialogProps {
  open: boolean;
  position: "top" | "bottom";
  initialText?: string;
  onClose: () => void;
  onInsert: (text: string, position: "top" | "bottom") => void;
}

export function CurvedTextDialog({
  open,
  position,
  initialText = "",
  onClose,
  onInsert,
}: CurvedTextDialogProps) {
  const [text, setText] = useState(initialText);

  useEffect(() => {
    if (open) setText(initialText);
  }, [open, initialText]);

  const handleInsert = () => {
    if (text.trim()) {
      onInsert(text.trim(), position);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleInsert();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-[380px] max-w-[95vw] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700">
            Κυκλικό κείμενο ({position === "top" ? "πάνω" : "κάτω"})
          </h3>
          <button
            onClick={onClose}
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
              Κείμενο
            </label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value.toUpperCase())}
              onKeyDown={handleKeyDown}
              placeholder={position === "top" ? "π.χ. ΟΝΟΜΑΤΕΠΩΝΥΜΟ" : "π.χ. ΕΙΔΙΚΟΤΗΤΑ"}
              className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 uppercase"
              autoFocus
              maxLength={40}
            />
            <p className="text-[10px] text-gray-400 mt-1">
              Συνιστάται κεφαλαία για καλύτερη αναγνωσιμότητα
            </p>
          </div>

          {/* Preview arc illustration */}
          <div className="flex justify-center">
            <svg viewBox="0 0 200 100" className="w-48 h-24 text-gray-300">
              {position === "top" ? (
                <>
                  <path
                    d="M 20 80 A 80 80 0 0 1 180 80"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                  {text && (
                    <text fontSize="11" fill="#374151" textAnchor="middle">
                      <textPath href="#topArc" startOffset="50%">
                        {text}
                      </textPath>
                    </text>
                  )}
                  <defs>
                    <path id="topArc" d="M 20 80 A 80 80 0 0 1 180 80" />
                  </defs>
                </>
              ) : (
                <>
                  <path
                    d="M 20 20 A 80 80 0 0 0 180 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                  {text && (
                    <text fontSize="11" fill="#374151" textAnchor="middle">
                      <textPath href="#bottomArc" startOffset="50%">
                        {text}
                      </textPath>
                    </text>
                  )}
                  <defs>
                    <path id="bottomArc" d="M 20 20 A 80 80 0 0 0 180 20" />
                  </defs>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
          >
            Ακύρωση
          </button>
          <button
            onClick={handleInsert}
            disabled={!text.trim()}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {initialText ? "Ενημέρωση" : "Εισαγωγή"}
          </button>
        </div>
      </div>
    </div>
  );
}
