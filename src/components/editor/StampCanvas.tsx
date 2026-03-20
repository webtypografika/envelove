"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Canvas, FabricObject, FabricText, IText, FabricImage, Rect, Circle, Point, Group, loadSVGFromString } from "fabric";
import type { StampModel } from "@/types/stamp";
import { CANVAS_PADDING, createPtConverters, MIN_FONT_PT } from "@/types/editor";
import { convertSvgTextToOutlines, preloadFonts } from "@/lib/text-to-outlines";

export interface CanvasRef {
  canvas: Canvas | null;
  exportPrintSvg: (paddingMm?: number) => string;
  /** Export SVG with text converted to outlines (async) */
  exportPrintSvgOutlined: () => Promise<string>;
  addTextLine: (text?: string) => void;
  addCurvedText: (text: string, position: "top" | "bottom") => void;
  addImage: (file: File) => void;
  addImageFromUrl: (dataUrl: string, name?: string) => void;
  /** Add SVG design with ink color applied (replaces black with inkColor) */
  addDesignSvg: (url: string, inkColor: string, name?: string) => void;
  getActiveObject: () => FabricObject | null;
  setActiveProp: (prop: string, value: unknown) => void;
  /** Convert canvas px → real pt */
  pxToPt: (px: number) => number;
  /** Convert real pt → canvas px */
  ptToPx: (pt: number) => number;
  /** Align active object within the print area */
  alignActive: (align: "left" | "centerH" | "right" | "top" | "centerV" | "bottom") => void;
  /** Undo last action */
  undo: () => void;
  /** Redo last undone action */
  redo: () => void;
  /** Whether undo is available */
  canUndo: boolean;
  /** Whether redo is available */
  canRedo: boolean;
  /** Reset canvas to initial state */
  reset: () => void;
  /** Export full canvas state as JSON string */
  exportCanvasJson: () => string;
  /** Load template from another stamp model (fetches and rescales) */
  loadFromTemplate: (stampId: string) => Promise<void>;
  /** Zoom in */
  zoomIn: () => void;
  /** Zoom out */
  zoomOut: () => void;
  /** Reset zoom to 100% */
  zoomReset: () => void;
  /** Current zoom level (1 = 100%) */
  zoomLevel: number;
  /** Set stroke width on all children of the active Group object */
  setGroupStrokeWidth: (width: number) => void;
  /** Update curved text content */
  setCurvedText: (text: string) => void;
  /** Update curved text radius */
  setCurvedRadius: (radius: number) => void;
  /** Duplicate the active object */
  duplicateActive: () => void;
  /** Replace all stamp text lines with new text (for AFM lookup auto-fill) */
  replaceStampTexts: (lines: string[]) => void;
}

export interface FontConstraint {
  name: string;
  minFontPt: number;
  maxStretchPct: number;
}

// Custom properties to persist in Fabric.js JSON (undo/redo/export)
const CUSTOM_PROPS = [
  "_isPrintingBox", "_isBackground", "_isStampText", "_isCurvedText",
  "_curvePosition", "_curveRadius", "_curvedTextValue", "_layerName",
  "_curvedFontSize", "_curvedFontFamily", "_curvedFontWeight", "_curvedCharSpacing",
];

// Register custom properties so loadFromJSON restores them on deserialized objects
// (idempotent — safe with HMR/hot reload)
const _existing = new Set(FabricObject.customProperties || []);
for (const p of CUSTOM_PROPS) {
  if (!_existing.has(p)) _existing.add(p);
}
FabricObject.customProperties = [..._existing];

/**
 * Build a Group of individually-positioned characters along a circular arc.
 * Each character is a FabricText rotated to follow the curve.
 * The group has a natural bounding box that matches the visual layout.
 */
function buildCurvedTextGroup(
  text: string,
  radius: number,
  position: "top" | "bottom",
  fontSize: number,
  fontFamily: string,
  fontWeight: string,
  fill: string,
  charSpacing: number = 0,
): Group {
  const chars = text.split("");
  if (chars.length === 0) return new Group([]);

  // Measure character widths using canvas 2D
  const measureCanvas = document.createElement("canvas");
  const ctx = measureCanvas.getContext("2d")!;
  const cssWeight = fontWeight === "bold" ? "bold" : fontWeight === "500" ? "500" : "normal";
  ctx.font = `${cssWeight} ${fontSize}px "${fontFamily}"`;

  const charWidths = chars.map((c) => ctx.measureText(c).width);
  const extraSpacing = (charSpacing / 100) * fontSize;
  const totalWidth = charWidths.reduce((a, b) => a + b, 0) + extraSpacing * Math.max(0, chars.length - 1);
  const totalAngle = totalWidth / radius;

  const textObjects: FabricText[] = [];

  if (position === "top") {
    // Top arc: text centered at -90° (12 o'clock), reads left-to-right
    let angle = -Math.PI / 2 - totalAngle / 2;
    for (let i = 0; i < chars.length; i++) {
      const halfCharAngle = charWidths[i] / 2 / radius;
      angle += halfCharAngle;
      const x = radius * Math.cos(angle);
      const y = radius * Math.sin(angle);
      const rotDeg = (angle * 180) / Math.PI + 90;
      textObjects.push(
        new FabricText(chars[i], {
          left: x, top: y, originX: "center", originY: "center",
          fontSize, fontFamily, fontWeight: cssWeight, fill,
          angle: rotDeg, selectable: false, evented: false,
        }),
      );
      angle += halfCharAngle + (extraSpacing / radius);
    }
  } else {
    // Bottom arc: text centered at +90° (6 o'clock), reads left-to-right
    let angle = Math.PI / 2 + totalAngle / 2;
    for (let i = 0; i < chars.length; i++) {
      const halfCharAngle = charWidths[i] / 2 / radius;
      angle -= halfCharAngle;
      const x = radius * Math.cos(angle);
      const y = radius * Math.sin(angle);
      const rotDeg = (angle * 180) / Math.PI - 90;
      textObjects.push(
        new FabricText(chars[i], {
          left: x, top: y, originX: "center", originY: "center",
          fontSize, fontFamily, fontWeight: cssWeight, fill,
          angle: rotDeg, selectable: false, evented: false,
        }),
      );
      angle -= halfCharAngle + (extraSpacing / radius);
    }
  }

  return new Group(textObjects);
}

interface StampCanvasProps {
  stamp: StampModel;
  previewColor: string;
  metalColor?: "silver" | "gold";
  withWood?: boolean;
  /** Fabric.js JSON to load as initial template */
  templateJson?: string;
  /** Per-font constraints from fonts.json */
  fontConstraints?: FontConstraint[];
  onReady: (ref: CanvasRef) => void;
  onSelectionChange: (obj: FabricObject | null) => void;
}

export function StampCanvasComponent({
  stamp,
  previewColor,
  metalColor,
  withWood,
  templateJson,
  fontConstraints,
  onReady,
  onSelectionChange,
}: StampCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const clipRef = useRef<FabricObject | null>(null);
  const fontConstraintsRef = useRef(fontConstraints);
  const handleKeyDownRef = useRef<((e: KeyboardEvent) => void) | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Undo/Redo history
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef(-1);
  const isRestoringRef = useRef(false);
  const MAX_HISTORY = 50;
  const [dims, setDims] = useState<{
    pxPerMm: number;
    printW: number;
    printH: number;
    stageWidth: number;
    stageHeight: number;
    printX: number;
    printY: number;
  } | null>(null);

  // Measure container and calculate dimensions
  const measure = useCallback(() => {
    if (!containerRef.current) return;
    const containerWidth = containerRef.current.clientWidth;
    const padding = CANVAS_PADDING;
    const isSign = stamp.category === "signs";
    // Scale to fit width — round stamps are visually larger so use a smaller factor
    const scaleFactor = stamp.shape === "round" ? 0.55 : isSign ? 0.85 : 0.70;
    const pxPerMm = (containerWidth * scaleFactor - padding * 2) / stamp.widthMm;
    const printW = stamp.widthMm * pxPerMm;
    const printH = stamp.heightMm * pxPerMm;
    // Extra margin for signs to fit wood texture
    const margin = isSign ? padding * 3 : padding;
    const stageWidth = Math.round(printW + margin * 2);
    const stageHeight = Math.round(printH + margin * 2);
    setDims({
      pxPerMm,
      printW,
      printH,
      stageWidth,
      stageHeight,
      printX: margin,
      printY: margin,
    });
  }, [stamp.widthMm, stamp.heightMm, stamp.category, stamp.shape]);

  const saveState = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas || isRestoringRef.current) return;
    const json = JSON.stringify((canvas as any).toJSON(CUSTOM_PROPS));
    // Truncate any redo states ahead
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    historyRef.current.push(json);
    // Limit history size
    if (historyRef.current.length > MAX_HISTORY) {
      historyRef.current.shift();
    }
    historyIndexRef.current = historyRef.current.length - 1;
  }, []);

  // Keep fontConstraints ref in sync so event handlers always read latest value
  useEffect(() => {
    fontConstraintsRef.current = fontConstraints;
  }, [fontConstraints]);

  // Measure on mount
  useEffect(() => {
    measure();
  }, [measure]);

  // Initialize canvas once dimensions are known
  useEffect(() => {
    if (!dims || !canvasElRef.current) return;
    // Dispose previous canvas if re-initializing (e.g. templateJson changed)
    if (fabricRef.current) {
      fabricRef.current.dispose();
      fabricRef.current = null;
      setInitialized(false);
    }
    const canvasEl = canvasElRef.current;

    const { pxPerMm, printW, printH, stageWidth, stageHeight, printX, printY } = dims;
    const { ptToPx, minFontPx } = createPtConverters(pxPerMm);
    const isSign = stamp.category === "signs";

    const canvas = new Canvas(canvasEl, {
      width: stageWidth,
      height: stageHeight,
      backgroundColor: "#f3f4f6",
      selection: true,
      preserveObjectStacking: true,
    });

    fabricRef.current = canvas;

    const setupCanvas = async () => {
    // Draw printing box outline
    if (stamp.shape === "round") {
      const radius = printW / 2;
      const circle = new Circle({
        left: printX + radius,
        top: printY + radius,
        originX: "center",
        originY: "center",
        radius,
        fill: "#ffffff",
        stroke: "#d1d5db",
        strokeWidth: 1,
        strokeDashArray: [6, 3],
        selectable: false,
        evented: false,
      });
      canvas.add(circle);
      // @ts-expect-error - custom property
      circle._isPrintingBox = true;
    } else if (!isSign) {
      const rect = new Rect({
        left: printX + printW / 2,
        top: printY + printH / 2,
        originX: "center",
        originY: "center",
        width: printW,
        height: printH,
        fill: "#ffffff",
        stroke: "#d1d5db",
        strokeWidth: 1,
        strokeDashArray: [6, 3],
        rx: 2,
        ry: 2,
        selectable: false,
        evented: false,
      });
      canvas.add(rect);
      // @ts-expect-error - custom property
      rect._isPrintingBox = true;
    }

    // For signs: load wood (if selected) then metal texture
    if (isSign) {
      // Wood base — behind metal, slightly larger
      if (withWood) {
        try {
          const woodImg = await FabricImage.fromURL("/images/stamps/wood-base-2-3.png");
          const woodPad = 4;
          const woodOffsetX = 19; // offset right to compensate shadow
          const woodOffsetY = 18; // offset down to compensate shadow
          woodImg.set({
            left: printX + printW / 2 + woodOffsetX,
            top: printY + printH / 2 + woodOffsetY,
            originX: "center",
            originY: "center",
            scaleX: (printW * 1.15) / (woodImg.width || 1),
            scaleY: (printH * 1.20) / (woodImg.height || 1),
            selectable: false,
            evented: false,
          });
          // @ts-expect-error - custom property
          woodImg._isBackground = true;
          // @ts-expect-error - custom property
          woodImg._isPrintingBox = true;
          canvas.add(woodImg);
        } catch { /* ignore */ }
      }

      // Metal plate
      const metalSrc = metalColor === "gold"
        ? "/images/stamps/gold_plastic-1.png"
        : "/images/stamps/silver_plastic-1.png";
      try {
        const metalImg = await FabricImage.fromURL(metalSrc);
        metalImg.set({
          left: printX + printW / 2,
          top: printY + printH / 2,
          originX: "center",
          originY: "center",
          scaleX: printW / (metalImg.width || 1),
          scaleY: printH / (metalImg.height || 1),
          selectable: false,
          evented: false,
        });
        // @ts-expect-error - custom property
        metalImg._isBackground = true;
        // @ts-expect-error - custom property
        metalImg._isPrintingBox = true;
        canvas.add(metalImg);
      } catch { /* ignore */ }


    }

    // Clip path for content objects — clips rendering to the print area
    const printClip = stamp.shape === "round"
      ? new Circle({
          left: printX + printW / 2,
          top: printY + printH / 2,
          radius: printW / 2,
          originX: "center",
          originY: "center",
          absolutePositioned: true,
        })
      : new Rect({
          left: printX + printW / 2,
          top: printY + printH / 2,
          originX: "center",
          originY: "center",
          width: printW,
          height: printH,
          absolutePositioned: true,
        });
    clipRef.current = printClip;

    // Helper: restore custom properties after loading from JSON.
    // Uses object TYPE to reliably distinguish backgrounds from content:
    // - Groups (SVG designs, curved text) and Text objects are ALWAYS content
    // - Rect/Circle/Image at expected positions are backgrounds
    const restoreAfterLoad = () => {
      const expectedBgCount = isSign ? (withWood ? 2 : 1) : 1;

      canvas.getObjects().forEach((obj, idx) => {
        // Groups and text are ALWAYS user content, never backgrounds
        // (even if a corrupt saved template flagged them as _isPrintingBox)
        const isContentType = (obj instanceof FabricText) || obj.type === "group";
        const isBg = !isContentType && (idx < expectedBgCount || (obj as any)._isBackground === true);

        if (isBg) {
          // @ts-expect-error - custom property
          obj._isPrintingBox = true;
          obj.selectable = false;
          obj.evented = false;
        } else {
          // @ts-expect-error - custom property
          obj._isPrintingBox = false;
          if (clipRef.current) obj.clipPath = clipRef.current;
          if (obj instanceof FabricText) {
            const sx = obj.scaleX ?? 1;
            if (Math.abs(sx - 1) < 0.001) {
              obj.initDimensions();
            }
            obj.setCoords();
          }
          if ((obj as any)._isCurvedText && obj.type === "group") {
            const grp = obj as any;
            (grp._objects || []).forEach((child: any) => {
              child.selectable = false;
              child.evented = false;
            });
          }
        }
      });
    };

    // Selection events
    canvas.on("selection:created", (e) => onSelectionChange(e.selected?.[0] ?? null));
    canvas.on("selection:updated", (e) => onSelectionChange(e.selected?.[0] ?? null));
    canvas.on("selection:cleared", () => onSelectionChange(null));

    // Arrow keys to move selected object (Shift = 1px fine-tune)
    const handleKeyDown = (e: KeyboardEvent) => {
      const obj = canvas.getActiveObject();
      if (!obj) return;
      // Don't intercept if user is typing in an IText
      if ((obj as any).isEditing) return;
      const step = e.shiftKey ? 1 : 2;
      switch (e.key) {
        case "ArrowLeft":
          obj.set("left", (obj.left ?? 0) - step);
          break;
        case "ArrowRight":
          obj.set("left", (obj.left ?? 0) + step);
          break;
        case "ArrowUp":
          obj.set("top", (obj.top ?? 0) - step);
          break;
        case "ArrowDown":
          obj.set("top", (obj.top ?? 0) + step);
          break;
        default:
          return;
      }
      e.preventDefault();
      obj.setCoords();
      canvas.renderAll();
      saveState();
    };
    handleKeyDownRef.current = handleKeyDown;
    document.addEventListener("keydown", handleKeyDown);

    // Mouse wheel zoom
    const MIN_ZOOM = 0.5;
    const MAX_ZOOM = 5;
    canvas.on("mouse:wheel", (opt) => {
      const e = opt.e as WheelEvent;
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY;
      let zoom = canvas.getZoom();
      zoom *= 0.999 ** delta;
      zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
      // Zoom toward mouse pointer
      const pointer = canvas.getScenePoint(e);
      canvas.zoomToPoint(new Point(pointer.x, pointer.y), zoom);
      setZoomLevel(zoom);
    });

    // Real-time clamp on side handles: limit stretch to ±maxStretchPct%
    // Uses fontConstraintsRef so we always read the latest value (avoids stale closure)
    canvas.on("object:scaling", (e) => {
      const obj = e.target;
      const fc_list = fontConstraintsRef.current;
      if (obj && obj instanceof FabricText && fc_list?.length) {
        const sx = obj.scaleX ?? 1;
        const sy = obj.scaleY ?? 1;
        const bothChanged = Math.abs(sx - 1) > 0.001 && Math.abs(sy - 1) > 0.001;
        if (!bothChanged) {
          const fontName = (obj as any).fontFamily || "Arial";
          const fc = fc_list.find((c: FontConstraint) => c.name === fontName);
          if (fc) {
            const pct = fc.maxStretchPct / 100;
            const minScale = 1 - pct;
            const maxScale = 1 + pct;
            const clamp = (v: number) => Math.min(maxScale, Math.max(minScale, v));
            if (Math.abs(sx - 1) > 0.001) obj.set({ scaleX: clamp(sx) });
            if (Math.abs(sy - 1) > 0.001) obj.set({ scaleY: clamp(sy) });
          }
        }
      }
    });

    // Corner resize → change fontSize; side handles keep scaleX (stretch)
    // Only process scale actions — NOT drag/rotate/etc.
    canvas.on("object:modified", (e) => {
      const obj = e.target;
      const action = (e as any).transform?.action as string | undefined;
      if (obj && obj instanceof FabricText && action && (action === "scale" || action === "scaleX" || action === "scaleY")) {
        const sx = obj.scaleX ?? 1;
        const sy = obj.scaleY ?? 1;
        const bothChanged = Math.abs(sx - 1) > 0.001 && Math.abs(sy - 1) > 0.001;
        if (bothChanged) {
          // Corner handle → change fontSize, reset scale
          const scale = Math.max(sx, sy);
          const newSize = Math.max(minFontPx, Math.round((obj.fontSize ?? 16) * scale));
          obj.set({ fontSize: newSize, scaleX: 1, scaleY: 1 });
          obj.initDimensions();
          obj.setCoords();
        }
        // Side handles: keep scaleX as-is — bounding box = width*scaleX which is correct
        // Do NOT call initDimensions() here for side stretches since it can
        // recalculate width with inaccurate font metrics for custom fonts
        canvas.renderAll();
      }
      onSelectionChange(canvas.getActiveObject() ?? null);
    });

    // Load template or default text lines
    let templateLoaded = false;
    if (templateJson) {
      try {
        // Preload all fonts used in the template so text metrics are accurate.
        // Load each unique fontFamily+fontWeight combination.
        const parsed = JSON.parse(templateJson);
        const fontLoads: Promise<FontFace[]>[] = [];
        if (Array.isArray(parsed.objects)) {
          const seen = new Set<string>();
          for (const obj of parsed.objects) {
            if ((obj.type === "IText" || obj.type === "Text" || obj.type === "Textbox") && obj.fontFamily) {
              const w = obj.fontWeight || "normal";
              const key = `${w}|${obj.fontFamily}`;
              if (!seen.has(key)) {
                seen.add(key);
                fontLoads.push(document.fonts.load(`${w} 16px "${obj.fontFamily}"`));
              }
            }
          }
        }
        await Promise.all(fontLoads);
        await document.fonts.ready;
        await canvas.loadFromJSON(parsed);
        // After loadFromJSON, Fabric may have triggered additional font requests;
        // wait again and recalculate all text dimensions so bounding boxes are correct
        await document.fonts.ready;
        for (const obj of canvas.getObjects()) {
          if (obj instanceof FabricText) {
            obj.initDimensions();
            obj.setCoords();
          }
        }

        if (isSign) {
          // Signs: loadFromJSON replaced our correct backgrounds with old ones.
          // Strategy: detect original dims, remove old backgrounds, add fresh ones,
          // then rescale content.

          const loadedObjects = [...canvas.getObjects()];

          // Find original print dims from the template's metal plate
          // (the background image closest to the print area size, not the oversized wood)
          let origW = printW, origH = printH;
          let origCx = printX + printW / 2, origCy = printY + printH / 2;
          let foundRef = false;
          for (const obj of loadedObjects) {
            const isBg = (obj as any)._isBackground || (obj as any)._isPrintingBox;
            if (!isBg) continue;
            if (obj.type === "image") {
              const dw = (obj.width ?? 0) * (obj.scaleX ?? 1);
              const dh = (obj.height ?? 0) * (obj.scaleY ?? 1);
              // Metal plate = closest to print area (not oversized like wood)
              if (!foundRef || dw < origW) {
                origW = dw;
                origH = dh;
                origCx = obj.left ?? 0;
                origCy = obj.top ?? 0;
                foundRef = true;
              }
            } else if (obj.type === "rect") {
              origW = (obj as Rect).width ?? printW;
              origH = (obj as Rect).height ?? printH;
              origCx = obj.left ?? 0;
              origCy = obj.top ?? 0;
              foundRef = true;
            }
          }

          // Remove ALL background/printing-box objects from loaded template
          // Also remove non-text, non-group objects at index 0-2 as fallback
          // (in case _isBackground wasn't preserved)
          const contentObjects: FabricObject[] = [];
          for (let i = 0; i < loadedObjects.length; i++) {
            const obj = loadedObjects[i];
            const isBg = (obj as any)._isBackground || (obj as any)._isPrintingBox;
            const isContent = (obj instanceof FabricText) || obj.type === "group";
            if (isBg || (!isContent && i < 3)) {
              canvas.remove(obj);
            } else {
              contentObjects.push(obj);
            }
          }

          // Re-add fresh backgrounds at correct dimensions
          if (withWood) {
            try {
              const woodImg = await FabricImage.fromURL("/images/stamps/wood-base-2-3.png");
              woodImg.set({
                left: printX + printW / 2 + 19,
                top: printY + printH / 2 + 18,
                originX: "center",
                originY: "center",
                scaleX: (printW * 1.15) / (woodImg.width || 1),
                scaleY: (printH * 1.20) / (woodImg.height || 1),
                selectable: false,
                evented: false,
              });
              // @ts-expect-error - custom property
              woodImg._isBackground = true;
              // @ts-expect-error - custom property
              woodImg._isPrintingBox = true;
              canvas.add(woodImg);
              canvas.sendObjectToBack(woodImg);
            } catch { /* ignore */ }
          }

          const metalSrc = metalColor === "gold"
            ? "/images/stamps/gold_plastic-1.png"
            : "/images/stamps/silver_plastic-1.png";
          try {
            const metalImg = await FabricImage.fromURL(metalSrc);
            metalImg.set({
              left: printX + printW / 2,
              top: printY + printH / 2,
              originX: "center",
              originY: "center",
              scaleX: printW / (metalImg.width || 1),
              scaleY: printH / (metalImg.height || 1),
              selectable: false,
              evented: false,
            });
            // @ts-expect-error - custom property
            metalImg._isBackground = true;
            // @ts-expect-error - custom property
            metalImg._isPrintingBox = true;
            canvas.add(metalImg);
            // Metal should be behind content but in front of wood
            const objs = canvas.getObjects();
            const metalIdx = objs.indexOf(metalImg);
            const woodCount = withWood ? 1 : 0;
            if (metalIdx > woodCount) {
              for (let i = metalIdx; i > woodCount; i--) {
                canvas.sendObjectBackwards(metalImg);
              }
            }
          } catch { /* ignore */ }

          // Rescale content objects if dimensions changed
          const origX = origCx - origW / 2;
          const origY = origCy - origH / 2;
          const needsScale = foundRef && (Math.abs(origW - printW) > 2 || Math.abs(origH - printH) > 2);

          if (needsScale) {
            const sx = printW / origW;
            const sy = printH / origH;
            for (const obj of contentObjects) {
              const relX = ((obj.left ?? 0) - origX) / origW;
              const relY = ((obj.top ?? 0) - origY) / origH;
              obj.set({
                left: printX + relX * printW,
                top: printY + relY * printH,
              });
              if (obj instanceof FabricText) {
                obj.set({ fontSize: Math.round((obj.fontSize ?? 16) * Math.min(sx, sy)) });
                obj.initDimensions();
                obj.setCoords();
              } else {
                obj.set({
                  scaleX: (obj.scaleX ?? 1) * sx,
                  scaleY: (obj.scaleY ?? 1) * sy,
                });
              }
            }
          }

          // Apply clip paths to content
          for (const obj of contentObjects) {
            if (clipRef.current) obj.clipPath = clipRef.current;
            obj.setCoords();
          }

          restoreAfterLoad();
          templateLoaded = true;

        } else {
          // Stamps (non-signs): original rescaling logic
          const loadedObjects = canvas.getObjects();
          const loadedBox = loadedObjects[0];

          if (loadedBox) {
            let origW: number, origH: number, origCx: number, origCy: number;
            if (loadedBox.type === "circle") {
              const r = (loadedBox as Circle).radius ?? printW / 2;
              origW = r * 2;
              origH = r * 2;
              origCx = loadedBox.left ?? 0;
              origCy = loadedBox.top ?? 0;
            } else {
              origW = (loadedBox as Rect).width ?? printW;
              origH = (loadedBox as Rect).height ?? printH;
              origCx = loadedBox.left ?? 0;
              origCy = loadedBox.top ?? 0;
            }
            const origX = origCx - origW / 2;
            const origY = origCy - origH / 2;

            const needsScale = Math.abs(origW - printW) > 2 || Math.abs(origH - printH) > 2;

            if (needsScale) {
              const sx = printW / origW;
              const sy = printH / origH;

              for (let i = 1; i < loadedObjects.length; i++) {
                const obj = loadedObjects[i];
                const relX = ((obj.left ?? 0) - origX) / origW;
                const relY = ((obj.top ?? 0) - origY) / origH;
                obj.set({
                  left: printX + relX * printW,
                  top: printY + relY * printH,
                });
                if (obj instanceof FabricText) {
                  obj.set({ fontSize: Math.round((obj.fontSize ?? 16) * Math.min(sx, sy)) });
                  obj.initDimensions();
                  obj.setCoords();
                } else {
                  obj.set({
                    scaleX: (obj.scaleX ?? 1) * sx,
                    scaleY: (obj.scaleY ?? 1) * sy,
                  });
                }
              }
            }

            // Reset the printing box to exact current dimensions
            if (stamp.shape === "round") {
              loadedBox.set({
                left: printX + printW / 2,
                top: printY + printH / 2,
                originX: "center",
                originY: "center",
                radius: printW / 2,
                fill: "#ffffff",
                stroke: "#d1d5db",
              });
            } else {
              loadedBox.set({
                left: printX + printW / 2,
                top: printY + printH / 2,
                originX: "center",
                originY: "center",
                width: printW,
                height: printH,
                fill: "#ffffff",
                stroke: "#d1d5db",
              });
            }
          }

          restoreAfterLoad();
          templateLoaded = true;
        }
      } catch (err) {
        console.warn("Failed to load canvas template:", err);
      }
    }
    if (!templateLoaded) {
      // Explicitly load the default font so text metrics are accurate
      const defaultFontName = fontConstraints?.[0]?.name || "Arial";
      await document.fonts.load(`normal 16px "${defaultFontName}"`);
      await document.fonts.load(`bold 16px "${defaultFontName}"`);
      await document.fonts.ready;

      // Default text lines
      const lineHeight = printH / (stamp.maxLines + 1);
      const defaultTexts = ["ΕΠΩΝΥΜΙΑ", "ΔΙΕΥΘΥΝΣΗ", "ΤΗΛ: 210 1234567", "ΑΦΜ: 123456789", "EMAIL"];
      const defaultLines = Math.min(defaultTexts.length, stamp.maxLines);
      const defaultFontPx = Math.max(minFontPx, Math.min(Math.round(lineHeight * 0.55), ptToPx(14)));
      const boldFontPx = Math.max(minFontPx, Math.min(Math.round(lineHeight * 0.65), ptToPx(16)));

      for (let i = 0; i < defaultLines; i++) {
        const itext = new IText(defaultTexts[i] || "", {
          left: printX + printW / 2,
          top: printY + lineHeight * (i + 1),
          originX: "center",
          originY: "center",
          fontSize: i === 0 ? boldFontPx : defaultFontPx,
          fontFamily: defaultFontName,
          fontWeight: i === 0 ? "bold" : "normal",
          fill: previewColor,
          textAlign: "center",
        });
        // @ts-expect-error - custom property
        itext._isStampText = true;

        itext.clipPath = printClip;
        canvas.add(itext);
      }
    }

    // Preload outline fonts in background
    preloadFonts().catch(() => {});

    // Undo/redo: listen for changes
    canvas.on("object:added", () => saveState());
    canvas.on("object:modified", () => saveState());
    canvas.on("object:removed", () => saveState());

    canvas.renderAll();

    // Signs use a larger scaleFactor (0.85) so no default zoom needed

    // Save initial state
    const initialJson = JSON.stringify((canvas as any).toJSON(CUSTOM_PROPS));
    historyRef.current = [initialJson];
    historyIndexRef.current = 0;

    setInitialized(true);
    }; // end setupCanvas
    setupCanvas();

    return () => {
      if (handleKeyDownRef.current) {
        document.removeEventListener("keydown", handleKeyDownRef.current);
      }
      if (fabricRef.current) {
        fabricRef.current.dispose();
        fabricRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dims, saveState, metalColor, withWood, templateJson]);

  // Update text & SVG design colors when preview color changes
  useEffect(() => {
    if (!fabricRef.current || !initialized) return;
    const canvas = fabricRef.current;
    canvas.getObjects().forEach((obj) => {
      // @ts-expect-error - custom property
      if (obj._isPrintingBox) return;
      if (obj instanceof FabricText) {
        obj.set("fill", previewColor);
      } else if (obj.type === "group") {
        const grp = obj as Group;
        // Curved text group — update fill on each character
        if ((grp as any)._isCurvedText) {
          (grp.getObjects() || []).forEach((child) => {
            if (child instanceof FabricText) child.set("fill", previewColor);
          });
        } else {
          // SVG design group — update fill & stroke on children
          (grp.getObjects() || []).forEach((child) => {
            if (child.fill && child.fill !== "none" && child.fill !== "transparent") {
              child.set("fill", previewColor);
            }
            if (child.stroke && child.stroke !== "none" && child.stroke !== "transparent") {
              child.set("stroke", previewColor);
            }
          });
        }
      }
    });
    canvas.renderAll();
  }, [previewColor, initialized]);

  // Build the ref API
  useEffect(() => {
    if (!initialized || !fabricRef.current || !dims) return;

    const canvas = fabricRef.current;
    const { pxPerMm, printW, printH, printX, printY } = dims;
    const converters = createPtConverters(pxPerMm);

    /** Re-apply custom properties after loading from JSON (undo/redo/reset) */
    const isSign = stamp.category === "signs";
    const expectedBgCount = isSign ? (withWood ? 2 : 1) : 1;
    const restoreCustomProps = () => {
      canvas.getObjects().forEach((obj, idx) => {
        // Groups and text are ALWAYS user content, never backgrounds
        const isContentType = (obj instanceof FabricText) || obj.type === "group";
        const isBg = !isContentType && (idx < expectedBgCount || (obj as any)._isBackground === true);

        if (isBg) {
          // @ts-expect-error - custom property
          obj._isPrintingBox = true;
          obj.selectable = false;
          obj.evented = false;
        } else {
          // @ts-expect-error - custom property
          obj._isPrintingBox = false;
          if (clipRef.current) obj.clipPath = clipRef.current;
          if (obj instanceof FabricText) {
            const sx = obj.scaleX ?? 1;
            if (Math.abs(sx - 1) < 0.001) {
              obj.initDimensions();
            }
            obj.setCoords();
          }
          if ((obj as any)._isCurvedText && obj.type === "group") {
            const grp = obj as any;
            (grp._objects || []).forEach((child: any) => {
              child.selectable = false;
              child.evented = false;
            });
          }
        }
      });
    };

    // Rebuild a curved-text Group in-place (remove old, create new at same position)
    const rebuildCurvedText = (obj: FabricObject) => {
      const p = obj as any;
      if (!p._isCurvedText) return;
      const text = p._curvedTextValue || "ΚΥΚΛΙΚΟ ΚΕΙΜΕΝΟ";
      const radius = p._curveRadius || printW * 0.42;
      const position = p._curvePosition || "top";
      const fontSize = p._curvedFontSize || converters.ptToPx(10);
      const fontFamily = p._curvedFontFamily || fontConstraints?.[0]?.name || "Arial";
      const fontWeight = p._curvedFontWeight || "bold";
      const charSpacing = p._curvedCharSpacing || 0;
      const fill = previewColor;

      // Preserve position & scale
      const { left, top, scaleX, scaleY, angle: objAngle } = obj;

      canvas.remove(obj);

      const newGroup = buildCurvedTextGroup(text, radius, position, fontSize, fontFamily, fontWeight, fill, charSpacing);
      (newGroup as any)._isCurvedText = true;
      (newGroup as any)._curvedTextValue = text;
      (newGroup as any)._curvePosition = position;
      (newGroup as any)._curveRadius = radius;
      (newGroup as any)._curvedFontSize = fontSize;
      (newGroup as any)._curvedFontFamily = fontFamily;
      (newGroup as any)._curvedFontWeight = fontWeight;
      (newGroup as any)._curvedCharSpacing = charSpacing;

      newGroup.set({ left, top, scaleX, scaleY, angle: objAngle, originX: "center", originY: "center" });
      if (clipRef.current) newGroup.clipPath = clipRef.current;
      canvas.add(newGroup);
      canvas.setActiveObject(newGroup);
      canvas.renderAll();
      onSelectionChange(newGroup);
    };

    const ref: CanvasRef = {
      canvas,
      pxToPt: converters.pxToPt,
      ptToPx: converters.ptToPx,

      exportPrintSvg: (paddingMm = 0) => {
        const padPx = paddingMm * pxPerMm;
        const origBg = canvas.backgroundColor;

        // Remove printing-box objects entirely (not just hide) so they never appear in SVG
        const removedObjects: { obj: FabricObject; index: number }[] = [];
        const allObjects = canvas.getObjects();
        for (let i = allObjects.length - 1; i >= 0; i--) {
          const obj = allObjects[i];
          // @ts-expect-error - custom property
          if (obj._isPrintingBox) {
            removedObjects.push({ obj, index: i });
            canvas.remove(obj);
          }
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const savedProps = new Map<FabricObject, { fill: unknown; stroke: unknown; clipPath: any; styles?: any }>();
        canvas.getObjects().forEach((obj) => {
          savedProps.set(obj, {
            fill: obj.fill,
            stroke: obj.stroke,
            clipPath: obj.clipPath,
            // Deep-copy per-character styles so we can restore them
            styles: obj instanceof IText && (obj as any).styles
              ? JSON.parse(JSON.stringify((obj as any).styles))
              : undefined,
          });
          // Remove clipPath for export (viewBox handles cropping)
          obj.clipPath = undefined;
          if (obj instanceof FabricText) {
            obj.set("fill", "#000000");
            // Clear per-character fill overrides so all text exports as black
            if (obj instanceof IText && (obj as any).styles) {
              for (const lineKey of Object.keys((obj as any).styles)) {
                for (const charKey of Object.keys((obj as any).styles[lineKey])) {
                  delete (obj as any).styles[lineKey][charKey].fill;
                }
              }
            }
          }
          if (obj.stroke) obj.set("stroke", "#000000");
        });

        canvas.backgroundColor = "";

        const svg = canvas.toSVG({
          viewBox: {
            x: printX - padPx,
            y: printY - padPx,
            width: printW + padPx * 2,
            height: printH + padPx * 2,
          },
          width: `${stamp.widthMm + paddingMm * 2}mm`,
          height: `${stamp.heightMm + paddingMm * 2}mm`,
        });

        // Restore content object props
        canvas.backgroundColor = origBg;
        canvas.getObjects().forEach((obj) => {
          const saved = savedProps.get(obj);
          if (saved) {
            obj.set("fill", saved.fill as string);
            obj.set("stroke", saved.stroke as string);
            obj.clipPath = saved.clipPath;
            // Restore per-character styles
            if (saved.styles && obj instanceof IText) {
              (obj as any).styles = saved.styles;
            }
          }
        });

        // Re-add printing-box objects at their original positions
        for (const { obj, index } of removedObjects.reverse()) {
          canvas.insertAt(index, obj);
        }
        canvas.renderAll();

        // Ensure SVG image elements have both href and xlink:href for compatibility
        const fixedSvg = svg.replace(
          /<image([^>]*)\shref="([^"]+)"([^>]*?)(?:\s*\/>|>)/g,
          (match, before, href, after) => {
            if (match.includes("xlink:href")) return match;
            return `<image${before} href="${href}" xlink:href="${href}"${after}/>`;
          }
        );

        return fixedSvg;
      },

      exportPrintSvgOutlined: async () => {
        const svg = ref.exportPrintSvg(3);
        return convertSvgTextToOutlines(svg);
      },

      addTextLine: (text = "") => {
        // Count all straight text objects (excludes curved text and backgrounds)
        const existingLines = canvas.getObjects().filter((obj) => {
          if (!(obj instanceof FabricText)) return false;
          // @ts-expect-error - custom property
          if (obj._isPrintingBox) return false;
          // @ts-expect-error - custom property
          if (obj._isCurvedText) return false;
          return true;
        });
        // maxLines limit for stamps (not signs — signs have unlimited lines)
        const isSign = stamp.category === "signs";
        if (!isSign && stamp.shape === "rectangle" && existingLines.length >= stamp.maxLines) return;

        const lineHeight = printH / (stamp.maxLines + 1);
        const yPos = printY + lineHeight * (existingLines.length + 1);

        const firstFont = fontConstraints?.[0];
        const defaultFontName = firstFont?.name || "Arial";
        const itext = new IText(text || "Νέα γραμμή", {
          left: printX + printW / 2,
          top: yPos,
          originX: "center",
          originY: "center",
          fontSize: Math.max(converters.minFontPx, Math.min(Math.round(lineHeight * 0.55), converters.ptToPx(12))),
          fontFamily: defaultFontName,
          fontWeight: "normal",
          fill: previewColor,
          textAlign: "center",
        });
        // @ts-expect-error - custom property
        itext._isStampText = true;

        if (clipRef.current) itext.clipPath = clipRef.current;
        canvas.add(itext);
        canvas.setActiveObject(itext);
        canvas.renderAll();
      },

      addCurvedText: (text: string, position: "top" | "bottom") => {
        const inputText = text || "ΚΥΚΛΙΚΟ ΚΕΙΜΕΝΟ";
        const radius = printW * 0.42;
        const cx = printX + printW / 2;
        const cy = printY + printH / 2;
        const fontSize = converters.ptToPx(10);
        const defaultFontName = fontConstraints?.[0]?.name || "Arial";

        const group = buildCurvedTextGroup(inputText, radius, position, fontSize, defaultFontName, "bold", previewColor);
        (group as any)._isCurvedText = true;
        (group as any)._curvedTextValue = inputText;
        (group as any)._curvePosition = position;
        (group as any)._curveRadius = radius;
        (group as any)._curvedFontSize = fontSize;
        (group as any)._curvedFontFamily = defaultFontName;
        (group as any)._curvedFontWeight = "bold";
        (group as any)._curvedCharSpacing = 0;

        group.set({ left: cx, top: cy, originX: "center", originY: "center" });
        if (clipRef.current) group.clipPath = clipRef.current;
        canvas.add(group);
        canvas.setActiveObject(group);
        canvas.renderAll();
      },

      addImage: (file: File) => {
        const fileName = file.name.replace(/\.[^.]+$/, "");
        const reader = new FileReader();
        reader.onload = async (e) => {
          const src = e.target?.result as string;
          const img = await FabricImage.fromURL(src);
          const maxW = printW * 0.4;
          const scale = maxW / (img.width || 100);
          img.set({
            left: printX + printW / 2,
            top: printY + printH / 2,
            originX: "center",
            originY: "center",
            scaleX: scale,
            scaleY: scale,
          });
          (img as any)._layerName = fileName;
          if (clipRef.current) img.clipPath = clipRef.current;
          canvas.add(img);
          canvas.setActiveObject(img);
          canvas.renderAll();
        };
        reader.readAsDataURL(file);
      },

      addImageFromUrl: async (url: string, name?: string) => {
        // For SVG files, render to a high-res canvas first so Fabric gets correct dimensions
        const isSvg = url.endsWith(".svg") || url.startsWith("data:image/svg");
        let src = url;

        if (isSvg && !url.startsWith("data:")) {
          // Fetch the SVG, render it on an offscreen canvas at a known size
          try {
            const resp = await fetch(url);
            const svgText = await resp.text();
            const blob = new Blob([svgText], { type: "image/svg+xml" });
            const blobUrl = URL.createObjectURL(blob);
            const htmlImg = new Image();
            htmlImg.width = 256;
            htmlImg.height = 256;
            await new Promise<void>((resolve, reject) => {
              htmlImg.onload = () => resolve();
              htmlImg.onerror = reject;
              htmlImg.src = blobUrl;
            });
            // Draw onto an offscreen canvas
            const offscreen = document.createElement("canvas");
            offscreen.width = 256;
            offscreen.height = 256;
            const ctx = offscreen.getContext("2d")!;
            ctx.drawImage(htmlImg, 0, 0, 256, 256);
            src = offscreen.toDataURL("image/png");
            URL.revokeObjectURL(blobUrl);
          } catch {
            // Fallback to direct URL
            src = url;
          }
        }

        const img = await FabricImage.fromURL(src);
        const maxW = printW * 0.4;
        const scale = maxW / (img.width || 100);
        img.set({
          left: printX + printW / 2,
          top: printY + printH / 2,
          originX: "center",
          originY: "center",
          scaleX: scale,
          scaleY: scale,
        });
        if (name) (img as any)._layerName = name;
        if (clipRef.current) img.clipPath = clipRef.current;
        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
      },

      addDesignSvg: async (url: string, inkColor: string, name?: string) => {
        try {
          const resp = await fetch(url);
          let svgText = await resp.text();

          // Replace black colors with the ink color
          svgText = svgText
            .replace(/fill="#000000"/g, `fill="${inkColor}"`)
            .replace(/fill="#000"/g, `fill="${inkColor}"`)
            .replace(/fill="black"/g, `fill="${inkColor}"`)
            .replace(/stroke="#000000"/g, `stroke="${inkColor}"`)
            .replace(/stroke="#000"/g, `stroke="${inkColor}"`)
            .replace(/stroke="black"/g, `stroke="${inkColor}"`);

          // Load as vector SVG group (not raster) so strokes stay crisp at any scale
          const { objects } = await loadSVGFromString(svgText);
          const validObjects = objects.filter((o): o is FabricObject => o !== null);

          // Set strokeUniform on all objects so stroke width stays constant during scaling
          validObjects.forEach((obj) => {
            obj.set({ strokeUniform: true });
          });

          const group = new Group(validObjects);
          const maxW = printW * 0.4;
          const scale = maxW / (group.width || 100);
          group.set({
            left: printX + printW / 2,
            top: printY + printH / 2,
            originX: "center",
            originY: "center",
            scaleX: scale,
            scaleY: scale,
          });
          if (name) (group as any)._layerName = name;
          if (clipRef.current) group.clipPath = clipRef.current;
          canvas.add(group);
          canvas.setActiveObject(group);
          canvas.renderAll();
        } catch (err) {
          console.error("Failed to load SVG design:", err);
          // Fallback: use addImageFromUrl without color
          ref.addImageFromUrl(url);
        }
      },

      getActiveObject: () => canvas.getActiveObject() ?? null,

      alignActive: (align) => {
        const obj = canvas.getActiveObject();
        if (!obj) return;
        const bound = obj.getBoundingRect();
        const objW = bound.width;
        const objH = bound.height;

        switch (align) {
          case "left":
            obj.set("left", printX + objW / 2);
            break;
          case "centerH":
            obj.set("left", printX + printW / 2);
            break;
          case "right":
            obj.set("left", printX + printW - objW / 2);
            break;
          case "top":
            obj.set("top", printY + objH / 2);
            break;
          case "centerV":
            obj.set("top", printY + printH / 2);
            break;
          case "bottom":
            obj.set("top", printY + printH - objH / 2);
            break;
        }
        obj.setCoords();
        canvas.renderAll();
      },

      setActiveProp: (prop: string, value: unknown) => {
        const obj = canvas.getActiveObject();
        if (!obj) return;

        // Curved-text groups: store prop & rebuild
        if ((obj as any)._isCurvedText && obj.type === "group") {
          if (prop === "fontSize" && typeof value === "number") {
            (obj as any)._curvedFontSize = Math.max(converters.minFontPx, value);
          } else if (prop === "fontFamily") {
            (obj as any)._curvedFontFamily = value;
          } else if (prop === "fontWeight") {
            (obj as any)._curvedFontWeight = value;
          } else if (prop === "charSpacing") {
            (obj as any)._curvedCharSpacing = value;
          }
          rebuildCurvedText(obj);
          return;
        }

        // Enforce min font size
        if (prop === "fontSize" && typeof value === "number") {
          value = Math.max(converters.minFontPx, value);
        }
        obj.set(prop as keyof typeof obj, value as never);

        // When changing font properties, ensure the font variant is loaded
        // then recalculate dimensions so bounding box fits tightly
        if (obj instanceof FabricText && (prop === "fontWeight" || prop === "fontFamily" || prop === "fontStyle")) {
          const fontFamily = (obj as any).fontFamily || "Arial";
          const fontWeight = (obj as any).fontWeight || "normal";
          const fontStyle = (obj as any).fontStyle || "normal";
          // Clear Fabric.js internal caches so dimensions recalculate correctly
          if (typeof (obj as any)._clearCache === "function") (obj as any)._clearCache();
          (obj as any).dirty = true;
          // Ensure the browser font variant is loaded before recalculating
          document.fonts.load(`${fontStyle} ${fontWeight} 16px "${fontFamily}"`).then(() => {
            // Double recalculation: first to update internal metrics, second after render
            if (typeof (obj as any)._clearCache === "function") (obj as any)._clearCache();
            (obj as any).dirty = true;
            obj.initDimensions();
            obj.setCoords();
            canvas.renderAll();
            // Some fonts need an extra frame to settle
            requestAnimationFrame(() => {
              obj.initDimensions();
              obj.setCoords();
              canvas.renderAll();
              saveState();
            });
          });
        }

        canvas.renderAll();
        onSelectionChange(obj);
      },

      get canUndo() {
        return historyIndexRef.current > 0;
      },

      get canRedo() {
        return historyIndexRef.current < historyRef.current.length - 1;
      },

      undo: () => {
        if (historyIndexRef.current <= 0) return;
        historyIndexRef.current--;
        const json = historyRef.current[historyIndexRef.current];
        isRestoringRef.current = true;
        canvas.loadFromJSON(JSON.parse(json)).then(() => {
          restoreCustomProps();
          canvas.renderAll();
          isRestoringRef.current = false;
          onSelectionChange(null);
        });
      },

      redo: () => {
        if (historyIndexRef.current >= historyRef.current.length - 1) return;
        historyIndexRef.current++;
        const json = historyRef.current[historyIndexRef.current];
        isRestoringRef.current = true;
        canvas.loadFromJSON(JSON.parse(json)).then(() => {
          restoreCustomProps();
          canvas.renderAll();
          isRestoringRef.current = false;
          onSelectionChange(null);
        });
      },

      reset: () => {
        if (historyRef.current.length === 0) return;
        const initialJson = historyRef.current[0];
        isRestoringRef.current = true;
        canvas.loadFromJSON(JSON.parse(initialJson)).then(() => {
          restoreCustomProps();
          canvas.renderAll();
          isRestoringRef.current = false;
          // Add this reset as a new history entry
          const json = JSON.stringify((canvas as any).toJSON(CUSTOM_PROPS));
          historyRef.current.push(json);
          historyIndexRef.current = historyRef.current.length - 1;
          onSelectionChange(null);
        });
      },

      exportCanvasJson: () => {
        return JSON.stringify((canvas as any).toJSON(CUSTOM_PROPS));
      },

      loadFromTemplate: async (stampId: string) => {
        try {
          const res = await fetch(`/api/templates?stampId=${encodeURIComponent(stampId)}`);
          const data = await res.json();
          if (!data.canvasJson) return;

          // Preload all fonts used in the template (each weight+family combo)
          const parsed = JSON.parse(data.canvasJson);
          const fontLoads: Promise<FontFace[]>[] = [];
          if (Array.isArray(parsed.objects)) {
            const seen = new Set<string>();
            for (const obj of parsed.objects) {
              if ((obj.type === "IText" || obj.type === "Text" || obj.type === "Textbox") && obj.fontFamily) {
                const w = obj.fontWeight || "normal";
                const key = `${w}|${obj.fontFamily}`;
                if (!seen.has(key)) {
                  seen.add(key);
                  fontLoads.push(document.fonts.load(`${w} 16px "${obj.fontFamily}"`));
                }
              }
            }
          }
          await Promise.all(fontLoads);
          await document.fonts.ready;
          await canvas.loadFromJSON(parsed);
          // After loadFromJSON, wait for any newly triggered font loads
          // and recalculate text dimensions so bounding boxes are correct
          await document.fonts.ready;
          for (const obj of canvas.getObjects()) {
            if (obj instanceof FabricText) {
              obj.initDimensions();
              obj.setCoords();
            }
          }

          if (isSign) {
            // Signs: same approach as setupCanvas — remove old backgrounds, add fresh ones
            const loadedObjects = [...canvas.getObjects()];
            let origW = printW, origH = printH;
            let origCx = printX + printW / 2, origCy = printY + printH / 2;
            let foundRef = false;
            for (const obj of loadedObjects) {
              const isBg = (obj as any)._isBackground || (obj as any)._isPrintingBox;
              if (!isBg) continue;
              if (obj.type === "image") {
                const dw = (obj.width ?? 0) * (obj.scaleX ?? 1);
                const dh = (obj.height ?? 0) * (obj.scaleY ?? 1);
                if (!foundRef || dw < origW) {
                  origW = dw; origH = dh;
                  origCx = obj.left ?? 0; origCy = obj.top ?? 0;
                  foundRef = true;
                }
              } else if (obj.type === "rect") {
                origW = (obj as Rect).width ?? printW;
                origH = (obj as Rect).height ?? printH;
                origCx = obj.left ?? 0; origCy = obj.top ?? 0;
                foundRef = true;
              }
            }

            const contentObjects: FabricObject[] = [];
            for (let i = 0; i < loadedObjects.length; i++) {
              const obj = loadedObjects[i];
              const isBg = (obj as any)._isBackground || (obj as any)._isPrintingBox;
              const isContent = (obj instanceof FabricText) || obj.type === "group";
              if (isBg || (!isContent && i < 3)) {
                canvas.remove(obj);
              } else {
                contentObjects.push(obj);
              }
            }

            // Re-add fresh backgrounds
            if (withWood) {
              try {
                const woodImg = await FabricImage.fromURL("/images/stamps/wood-base-2-3.png");
                woodImg.set({
                  left: printX + printW / 2 + 19, top: printY + printH / 2 + 18,
                  originX: "center", originY: "center",
                  scaleX: (printW * 1.15) / (woodImg.width || 1),
                  scaleY: (printH * 1.20) / (woodImg.height || 1),
                  selectable: false, evented: false,
                });
                // @ts-expect-error - custom property
                woodImg._isBackground = true;
                // @ts-expect-error - custom property
                woodImg._isPrintingBox = true;
                canvas.add(woodImg);
                canvas.sendObjectToBack(woodImg);
              } catch { /* ignore */ }
            }
            const metalSrc2 = metalColor === "gold"
              ? "/images/stamps/gold_plastic-1.png"
              : "/images/stamps/silver_plastic-1.png";
            try {
              const metalImg = await FabricImage.fromURL(metalSrc2);
              metalImg.set({
                left: printX + printW / 2, top: printY + printH / 2,
                originX: "center", originY: "center",
                scaleX: printW / (metalImg.width || 1),
                scaleY: printH / (metalImg.height || 1),
                selectable: false, evented: false,
              });
              // @ts-expect-error - custom property
              metalImg._isBackground = true;
              // @ts-expect-error - custom property
              metalImg._isPrintingBox = true;
              canvas.add(metalImg);
              const objs = canvas.getObjects();
              const mIdx = objs.indexOf(metalImg);
              const wCount = withWood ? 1 : 0;
              if (mIdx > wCount) {
                for (let j = mIdx; j > wCount; j--) canvas.sendObjectBackwards(metalImg);
              }
            } catch { /* ignore */ }

            // Rescale content
            const origX = origCx - origW / 2;
            const origY = origCy - origH / 2;
            const needsScale = foundRef && (Math.abs(origW - printW) > 2 || Math.abs(origH - printH) > 2);
            if (needsScale) {
              const sx = printW / origW;
              const sy = printH / origH;
              for (const obj of contentObjects) {
                const relX = ((obj.left ?? 0) - origX) / origW;
                const relY = ((obj.top ?? 0) - origY) / origH;
                obj.set({ left: printX + relX * printW, top: printY + relY * printH });
                if (obj instanceof FabricText) {
                  obj.set({ fontSize: Math.round((obj.fontSize ?? 16) * Math.min(sx, sy)) });
                  obj.initDimensions(); obj.setCoords();
                } else {
                  obj.set({ scaleX: (obj.scaleX ?? 1) * sx, scaleY: (obj.scaleY ?? 1) * sy });
                }
              }
            }

            for (const obj of contentObjects) {
              if (clipRef.current) obj.clipPath = clipRef.current;
              obj.setCoords();
            }
            restoreCustomProps();
          } else {
            // Stamps: original rescaling
            const loadedObjects = canvas.getObjects();
            const loadedBox = loadedObjects[0];
            if (loadedBox) {
              let origW: number, origH: number, origCx: number, origCy: number;
              if (loadedBox.type === "circle") {
                const r = (loadedBox as Circle).radius ?? printW / 2;
                origW = r * 2; origH = r * 2;
                origCx = loadedBox.left ?? 0; origCy = loadedBox.top ?? 0;
              } else {
                origW = (loadedBox as Rect).width ?? printW;
                origH = (loadedBox as Rect).height ?? printH;
                origCx = loadedBox.left ?? 0; origCy = loadedBox.top ?? 0;
              }
              const origX = origCx - origW / 2;
              const origY = origCy - origH / 2;
              const needsScale = Math.abs(origW - printW) > 2 || Math.abs(origH - printH) > 2;
              if (needsScale) {
                const sx = printW / origW;
                const sy = printH / origH;
                for (let i = 1; i < loadedObjects.length; i++) {
                  const obj = loadedObjects[i];
                  const relX = ((obj.left ?? 0) - origX) / origW;
                  const relY = ((obj.top ?? 0) - origY) / origH;
                  obj.set({ left: printX + relX * printW, top: printY + relY * printH });
                  if (obj instanceof FabricText) {
                    obj.set({ fontSize: Math.round((obj.fontSize ?? 16) * Math.min(sx, sy)) });
                  } else {
                    obj.set({ scaleX: (obj.scaleX ?? 1) * sx, scaleY: (obj.scaleY ?? 1) * sy });
                  }
                }
              }
              if (stamp.shape === "round") {
                loadedBox.set({
                  left: printX + printW / 2, top: printY + printH / 2,
                  originX: "center", originY: "center",
                  radius: printW / 2, fill: "#ffffff", stroke: "#d1d5db",
                });
              } else {
                loadedBox.set({
                  left: printX + printW / 2, top: printY + printH / 2,
                  originX: "center", originY: "center",
                  width: printW, height: printH, fill: "#ffffff", stroke: "#d1d5db",
                });
              }
            }
            restoreCustomProps();
          }

          canvas.renderAll();
          saveState();
        } catch (err) {
          console.error("Failed to load template:", err);
        }
      },

      zoomIn: () => {
        let zoom = canvas.getZoom() * 1.2;
        zoom = Math.min(5, zoom);
        const cx = (canvas.width ?? dims.stageWidth) / 2;
        const cy = (canvas.height ?? dims.stageHeight) / 2;
        canvas.zoomToPoint(new Point(cx, cy), zoom);
        setZoomLevel(zoom);
      },

      zoomOut: () => {
        let zoom = canvas.getZoom() / 1.2;
        zoom = Math.max(0.5, zoom);
        const cx = (canvas.width ?? dims.stageWidth) / 2;
        const cy = (canvas.height ?? dims.stageHeight) / 2;
        canvas.zoomToPoint(new Point(cx, cy), zoom);
        setZoomLevel(zoom);
      },

      zoomReset: () => {
        canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
        setZoomLevel(1);
      },

      setGroupStrokeWidth: (width: number) => {
        const obj = canvas.getActiveObject();
        if (obj && obj.type === "group") {
          const group = obj as any;
          const children = group._objects || [];
          children.forEach((child: any) => {
            if (child.stroke) {
              child.set({ strokeWidth: Math.max(0.5, width) });
            }
          });
          canvas.renderAll();
          onSelectionChange(obj);
        }
      },

      setCurvedText: (text: string) => {
        const obj = canvas.getActiveObject();
        if (!obj || !(obj as any)._isCurvedText) return;
        (obj as any)._curvedTextValue = text;
        rebuildCurvedText(obj);
      },

      setCurvedRadius: (radius: number) => {
        const obj = canvas.getActiveObject();
        if (!obj || !(obj as any)._isCurvedText) return;
        (obj as any)._curveRadius = radius;
        rebuildCurvedText(obj);
      },

      duplicateActive: () => {
        const obj = canvas.getActiveObject();
        if (!obj) return;
        obj.clone().then((cloned: FabricObject) => {
          // Offset so the duplicate is visually distinct
          cloned.set({
            left: (cloned.left ?? 0) + 15,
            top: (cloned.top ?? 0) + 15,
          });
          if (clipRef.current) cloned.clipPath = clipRef.current;
          // For curved text groups, make children non-interactive
          if ((cloned as any)._isCurvedText && cloned.type === "group") {
            ((cloned as any)._objects || []).forEach((child: any) => {
              child.selectable = false;
              child.evented = false;
            });
          }
          canvas.add(cloned);
          canvas.setActiveObject(cloned);
          canvas.renderAll();
          saveState();
        });
      },

      replaceStampTexts: (lines: string[]) => {
        // Remove ALL text objects (IText) and curved-text groups,
        // keeping only backgrounds and printing-box objects
        const existing = canvas.getObjects().filter((obj) => {
          if ((obj as any)._isPrintingBox || (obj as any)._isBackground) return false;
          return obj instanceof FabricText || (obj as any)._isCurvedText;
        });
        for (const obj of existing) {
          canvas.remove(obj);
        }

        // Respect maxLines constraint (not for signs)
        const isSignLocal = stamp.category === "signs";
        const effectiveLines = isSignLocal ? lines : lines.slice(0, stamp.maxLines);
        const lineCount = effectiveLines.length;
        const lineHeight = printH / (lineCount + 1);

        const firstFont = fontConstraints?.[0];
        const defaultFontName = firstFont?.name || "Arial";
        const defaultFontPx = Math.max(converters.minFontPx, Math.min(Math.round(lineHeight * 0.55), converters.ptToPx(14)));
        const boldFontPx = Math.max(converters.minFontPx, Math.min(Math.round(lineHeight * 0.65), converters.ptToPx(16)));

        for (let i = 0; i < lineCount; i++) {
          const itext = new IText(effectiveLines[i] || "", {
            left: printX + printW / 2,
            top: printY + lineHeight * (i + 1),
            originX: "center",
            originY: "center",
            fontSize: i === 0 ? boldFontPx : defaultFontPx,
            fontFamily: defaultFontName,
            fontWeight: i === 0 ? "bold" : "normal",
            fill: previewColor,
            textAlign: "center",
          });
          // @ts-expect-error - custom property
          itext._isStampText = true;
          if (clipRef.current) itext.clipPath = clipRef.current;
          canvas.add(itext);
        }

        canvas.discardActiveObject();
        canvas.renderAll();
        saveState();
      },

      get zoomLevel() {
        return canvas.getZoom();
      },
    };

    onReady(ref);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialized, dims]);

  const isSign = stamp.category === "signs";

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col items-center justify-center">
      {dims && (
        <>
          <div className="text-xs text-gray-400 pointer-events-none select-none text-center mb-1">
            {isSign
              ? `Επιφάνεια χάραξης ${stamp.widthMm}×${stamp.heightMm}mm`
              : `Περιοχή αποτύπωσης ${stamp.widthMm}×${stamp.heightMm}mm`}
          </div>
          <div
            className="relative mx-auto"
            style={{ width: `${dims.stageWidth}px`, height: `${dims.stageHeight}px` }}
          >
            <canvas ref={canvasElRef} />
          </div>
          {/* Zoom controls */}
          <div className="flex items-center gap-1 mt-2">
            <button
              onClick={() => {
                const c = fabricRef.current;
                if (!c) return;
                let z = c.getZoom() / 1.2;
                z = Math.max(0.5, z);
                const cx = (c.width ?? dims.stageWidth) / 2;
                const cy = (c.height ?? dims.stageHeight) / 2;
                c.zoomToPoint(new Point(cx, cy), z);
                setZoomLevel(z);
              }}
              className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded p-1"
              title="Σμίκρυνση"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
              </svg>
            </button>
            <button
              onClick={() => {
                const c = fabricRef.current;
                if (!c) return;
                c.setViewportTransform([1, 0, 0, 1, 0, 0]);
                setZoomLevel(1);
              }}
              className="text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded px-1.5 py-0.5 min-w-[3rem] text-center tabular-nums"
              title="Επαναφορά zoom"
            >
              {Math.round(zoomLevel * 100)}%
            </button>
            <button
              onClick={() => {
                const c = fabricRef.current;
                if (!c) return;
                let z = c.getZoom() * 1.2;
                z = Math.min(5, z);
                const cx = (c.width ?? dims.stageWidth) / 2;
                const cy = (c.height ?? dims.stageHeight) / 2;
                c.zoomToPoint(new Point(cx, cy), z);
                setZoomLevel(z);
              }}
              className="text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded p-1"
              title="Μεγέθυνση"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
