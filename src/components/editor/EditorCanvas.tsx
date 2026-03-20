"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from "react";
import * as fabric from "fabric";

export interface CanvasRef {
  addText: (text: string, options?: Partial<fabric.ITextOptions>) => void;
  setFontFamily: (fontFamily: string) => void;
  setFontSize: (size: number) => void;
  setTextColor: (color: string) => void;
  toggleBold: () => void;
  toggleItalic: () => void;
  setTextAlign: (align: "left" | "center" | "right") => void;
  deleteSelected: () => void;
  getCanvas: () => fabric.Canvas | null;
  toDataURL: () => string;
  toJSON: () => string;
}

interface EditorCanvasProps {
  width: number;
  height: number;
  backgroundColor?: string;
  onSelectionChange?: (hasSelection: boolean, activeObject?: fabric.Object) => void;
}

export const EditorCanvas = forwardRef<CanvasRef, EditorCanvasProps>(
  function EditorCanvas({ width, height, backgroundColor = "#ffffff", onSelectionChange }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fabricRef = useRef<fabric.Canvas | null>(null);

    useEffect(() => {
      if (!canvasRef.current || fabricRef.current) return;

      const canvas = new fabric.Canvas(canvasRef.current, {
        width,
        height,
        backgroundColor,
        selection: true,
      });

      // Selection events
      canvas.on("selection:created", (e) => {
        onSelectionChange?.(true, e.selected?.[0]);
      });
      canvas.on("selection:updated", (e) => {
        onSelectionChange?.(true, e.selected?.[0]);
      });
      canvas.on("selection:cleared", () => {
        onSelectionChange?.(false);
      });
      // Update toolbar when text is edited
      canvas.on("object:modified", () => {
        const obj = canvas.getActiveObject();
        if (obj) onSelectionChange?.(true, obj);
      });

      fabricRef.current = canvas;

      return () => {
        canvas.dispose();
        fabricRef.current = null;
      };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Update canvas size if props change
    useEffect(() => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      canvas.setDimensions({ width, height });
      canvas.backgroundColor = backgroundColor;
      canvas.renderAll();
    }, [width, height, backgroundColor]);

    const getActiveText = useCallback((): fabric.IText | null => {
      const canvas = fabricRef.current;
      if (!canvas) return null;
      const obj = canvas.getActiveObject();
      if (obj && (obj.type === "i-text" || obj.type === "textbox")) {
        return obj as fabric.IText;
      }
      return null;
    }, []);

    useImperativeHandle(ref, () => ({
      addText(text: string, options?: Partial<fabric.ITextOptions>) {
        const canvas = fabricRef.current;
        if (!canvas) return;
        const itext = new fabric.IText(text, {
          left: width / 2,
          top: height / 2,
          originX: "center",
          originY: "center",
          fontFamily: "Comfortaa",
          fontSize: 28,
          fill: "#555555",
          textAlign: "center",
          ...options,
        });
        canvas.add(itext);
        canvas.setActiveObject(itext);
        canvas.renderAll();
      },

      setFontFamily(fontFamily: string) {
        const text = getActiveText();
        if (!text) return;
        text.set("fontFamily", fontFamily);
        fabricRef.current?.renderAll();
      },

      setFontSize(size: number) {
        const text = getActiveText();
        if (!text) return;
        text.set("fontSize", size);
        fabricRef.current?.renderAll();
      },

      setTextColor(color: string) {
        const text = getActiveText();
        if (!text) return;
        text.set("fill", color);
        fabricRef.current?.renderAll();
      },

      toggleBold() {
        const text = getActiveText();
        if (!text) return;
        text.set("fontWeight", text.fontWeight === "bold" ? "normal" : "bold");
        fabricRef.current?.renderAll();
      },

      toggleItalic() {
        const text = getActiveText();
        if (!text) return;
        text.set("fontStyle", text.fontStyle === "italic" ? "normal" : "italic");
        fabricRef.current?.renderAll();
      },

      setTextAlign(align: "left" | "center" | "right") {
        const text = getActiveText();
        if (!text) return;
        text.set("textAlign", align);
        fabricRef.current?.renderAll();
      },

      deleteSelected() {
        const canvas = fabricRef.current;
        if (!canvas) return;
        const obj = canvas.getActiveObject();
        if (obj) {
          canvas.remove(obj);
          canvas.discardActiveObject();
          canvas.renderAll();
        }
      },

      getCanvas() {
        return fabricRef.current;
      },

      toDataURL() {
        return fabricRef.current?.toDataURL({ format: "png", multiplier: 2 }) || "";
      },

      toJSON() {
        return JSON.stringify(fabricRef.current?.toJSON() || {});
      },
    }));

    return (
      <div className="border border-gray-200 rounded-xl overflow-hidden inline-block shadow-sm">
        <canvas ref={canvasRef} />
      </div>
    );
  }
);
