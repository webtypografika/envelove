"use client";

import { useState, useCallback } from "react";
import QRCode from "qrcode";

interface QrCodeDialogProps {
  open: boolean;
  onClose: () => void;
  onInsert: (dataUrl: string) => void;
}

export function QrCodeDialog({ open, onClose, onInsert }: QrCodeDialogProps) {
  const [url, setUrl] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  const generatePreview = useCallback(async (text: string) => {
    if (!text.trim()) {
      setPreview(null);
      setError("");
      return;
    }
    try {
      const dataUrl = await QRCode.toDataURL(text, {
        width: 256,
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
        errorCorrectionLevel: "M",
      });
      setPreview(dataUrl);
      setError("");
    } catch {
      setPreview(null);
      setError("Μη έγκυρο URL / κείμενο");
    }
  }, []);

  const handleUrlChange = (value: string) => {
    setUrl(value);
    generatePreview(value);
  };

  const handleInsert = () => {
    if (preview) {
      onInsert(preview);
      setUrl("");
      setPreview(null);
      onClose();
    }
  };

  const handleClose = () => {
    setUrl("");
    setPreview(null);
    setError("");
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-[380px] max-w-[95vw] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700">
            Προσθήκη QR Code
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
              URL ή κείμενο
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://www.example.gr"
              className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
              autoFocus
            />
            {error && (
              <p className="text-xs text-red-500 mt-1">{error}</p>
            )}
          </div>

          {/* Preview */}
          <div className="flex justify-center">
            {preview ? (
              <img
                src={preview}
                alt="QR Preview"
                className="w-40 h-40 border border-gray-200 rounded-lg"
              />
            ) : (
              <div className="w-40 h-40 border border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 text-sm">
                Προεπισκόπηση
              </div>
            )}
          </div>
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
            disabled={!preview}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Εισαγωγή στη σφραγίδα
          </button>
        </div>
      </div>
    </div>
  );
}
