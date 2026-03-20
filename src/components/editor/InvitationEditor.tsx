"use client";

import { useRef, useState, useEffect } from "react";
import { EditorCanvas, type CanvasRef } from "./EditorCanvas";
import { EditorToolbar } from "./EditorToolbar";
import { loadAllFonts } from "./fonts";
import type * as fabric from "fabric";

interface InvitationEditorProps {
  productName: string;
  onAddToCart?: (canvasJson: string, previewDataUrl: string) => void;
}

export function InvitationEditor({ productName, onAddToCart }: InvitationEditorProps) {
  const canvasRef = useRef<CanvasRef>(null);
  const [hasSelection, setHasSelection] = useState(false);
  const [activeObject, setActiveObject] = useState<fabric.Object | undefined>();
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // Load all fonts on mount
  useEffect(() => {
    loadAllFonts()
      .then(() => setFontsLoaded(true))
      .catch((err) => {
        console.error("Failed to load some fonts:", err);
        setFontsLoaded(true); // continue anyway
      });
  }, []);

  const handleSelectionChange = (selected: boolean, obj?: fabric.Object) => {
    setHasSelection(selected);
    setActiveObject(obj);
  };

  const handleAddToCart = () => {
    if (!canvasRef.current) return;
    const json = canvasRef.current.toJSON();
    const preview = canvasRef.current.toDataURL();
    onAddToCart?.(json, preview);
  };

  if (!fontsLoaded) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-400">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Φόρτωση editor...
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Canvas area */}
        <div className="flex-1 flex justify-center">
          <EditorCanvas
            ref={canvasRef}
            width={500}
            height={700}
            backgroundColor="#ffffff"
            onSelectionChange={handleSelectionChange}
          />
        </div>

        {/* Toolbar */}
        <div className="w-full lg:w-72 shrink-0">
          <EditorToolbar
            canvasRef={canvasRef}
            hasSelection={hasSelection}
            activeObject={activeObject}
          />

          {/* Add to cart */}
          <button
            onClick={handleAddToCart}
            className="w-full mt-4 bg-teal-500 text-white font-semibold py-4 px-4 rounded-xl hover:bg-teal-600 transition text-lg"
          >
            Προσθήκη στο Καλάθι
          </button>
        </div>
      </div>
    </div>
  );
}
