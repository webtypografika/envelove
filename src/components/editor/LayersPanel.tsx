"use client";

import { useState, useRef } from "react";
import type { FabricObject } from "fabric";
import type { CanvasRef } from "./StampCanvas";

interface LayersPanelProps {
  canvasRef: CanvasRef | null;
  activeObject: FabricObject | null;
}

export function LayersPanel({ canvasRef, activeObject }: LayersPanelProps) {
  const canvas = canvasRef?.canvas;
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [, forceUpdate] = useState(0);
  const dragRef = useRef<number | null>(null);

  if (!canvas) return null;

  // Reverse so top of list = top of canvas (highest z-index)
  const objects = canvas
    .getObjects()
    // @ts-expect-error - custom property
    .filter((obj: FabricObject) => !obj._isPrintingBox)
    .slice()
    .reverse();

  if (objects.length === 0) {
    return (
      <div>
        <h4 className="text-[10px] uppercase tracking-wider text-gray-400 mb-2 px-1">Στοιχεία</h4>
        <div className="text-sm text-gray-400 italic p-3">
          Κενό — Προσθέστε κείμενο ή εικόνα
        </div>
      </div>
    );
  }

  const toggleVisibility = (obj: FabricObject, e: React.MouseEvent) => {
    e.stopPropagation();
    obj.visible = !obj.visible;
    canvas.renderAll();
    forceUpdate((n) => n + 1);
  };

  const toggleLock = (obj: FabricObject, e: React.MouseEvent) => {
    e.stopPropagation();
    const locked = !obj.lockMovementX;
    obj.lockMovementX = locked;
    obj.lockMovementY = locked;
    obj.lockScalingX = locked;
    obj.lockScalingY = locked;
    obj.lockRotation = locked;
    obj.selectable = !locked;
    obj.evented = !locked;
    if (locked && obj === activeObject) {
      canvas.discardActiveObject();
    }
    canvas.renderAll();
    forceUpdate((n) => n + 1);
  };

  const handleDragStart = (i: number) => {
    setDragIdx(i);
    dragRef.current = i;
  };

  const handleDragOver = (e: React.DragEvent, i: number) => {
    e.preventDefault();
    setOverIdx(i);
  };

  const handleDrop = (i: number) => {
    const from = dragRef.current;
    if (from !== null && from !== i) {
      const obj = objects[from];
      const allObjects = canvas.getObjects();
      const targetObj = objects[i];
      let targetZIndex = allObjects.indexOf(targetObj);
      // When dragging upward in the list (lower index = higher z),
      // place above the target; when dragging downward, place below
      if (from > i) {
        // Moving up in list = moving to higher z-index (above target)
        targetZIndex = Math.min(allObjects.length - 1, targetZIndex + 1);
      }
      canvas.moveObjectTo(obj, targetZIndex);
      canvas.renderAll();
    }
    setDragIdx(null);
    setOverIdx(null);
    dragRef.current = null;
  };

  const handleDragEnd = () => {
    setDragIdx(null);
    setOverIdx(null);
    dragRef.current = null;
  };

  return (
    <div>
      <h4 className="text-[10px] uppercase tracking-wider text-gray-400 mb-2 px-1">
        Στοιχεία ({objects.length})
      </h4>
      <div className="space-y-1.5">
        {objects.map((obj: FabricObject, i: number) => {
          const isActive = obj === activeObject;
          const isText = obj.type === "text" || obj.type === "i-text";
          // @ts-expect-error - custom property
          const isCurved = obj._isCurvedText;
          // @ts-expect-error - custom property
          const layerName: string | undefined = obj._layerName;
          const label = isCurved
            // @ts-expect-error - custom property
            ? (obj._curvedTextValue as string)?.substring(0, 16) || "Κυκλικό"
            : isText
              ? (obj as any).text?.substring(0, 16) || "Κείμενο"
              : layerName || "Εικόνα";
          const isHidden = !obj.visible;
          const isLocked = obj.lockMovementX;
          const isDragging = dragIdx === i;
          const isOver = overIdx === i && dragIdx !== i;

          return (
            <div
              key={i}
              className={`rounded-lg overflow-hidden border transition ${
                isDragging
                  ? "opacity-40"
                  : isOver
                    ? "border-blue-400"
                    : isActive
                      ? "border-blue-300"
                      : "border-gray-200"
              } ${isHidden ? "opacity-50" : ""}`}
            >
              {/* Main row — label */}
              <div
                draggable
                onDragStart={() => handleDragStart(i)}
                onDragOver={(e) => handleDragOver(e, i)}
                onDrop={() => handleDrop(i)}
                onDragEnd={handleDragEnd}
                onClick={() => {
                  if (!isLocked) {
                    canvas.setActiveObject(obj);
                    canvas.renderAll();
                  }
                }}
                className={`flex items-center gap-1.5 px-2 py-1.5 cursor-grab active:cursor-grabbing ${
                  isActive ? "bg-blue-50 text-blue-700" : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                <span className="text-gray-300 cursor-grab shrink-0 text-xs select-none">⋮⋮</span>
                <span className={`text-xs shrink-0 ${isActive ? "text-blue-400" : "text-gray-400"}`}>
                  {isCurved ? "↺" : isText ? "T" : "🖼"}
                </span>
                <span className="truncate flex-1 text-xs">{label}</span>
              </div>

              {/* Actions sub-row */}
              <div className={`flex items-center justify-end gap-0.5 px-1.5 py-0.5 ${
                isActive ? "bg-blue-100/60" : "bg-gray-100/80"
              }`}>
                {/* Visibility */}
                <button
                  onClick={(e) => toggleVisibility(obj, e)}
                  className={`p-1 rounded ${isHidden ? "text-red-400" : "text-gray-400 hover:text-gray-600 hover:bg-white/60"}`}
                  title={isHidden ? "Εμφάνιση" : "Απόκρυψη"}
                >
                  {isHidden ? (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c1.292 4.338 5.31 7.5 10.066 7.5.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                  )}
                </button>

                {/* Lock */}
                <button
                  onClick={(e) => toggleLock(obj, e)}
                  className={`p-1 rounded ${isLocked ? "text-red-400" : "text-gray-400 hover:text-gray-600 hover:bg-white/60"}`}
                  title={isLocked ? "Ξεκλείδωμα" : "Κλείδωμα"}
                >
                  {isLocked ? (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H3.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                    </svg>
                  )}
                </button>

                {/* Duplicate */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    canvas.setActiveObject(obj);
                    canvasRef?.duplicateActive();
                    forceUpdate((n) => n + 1);
                  }}
                  className="p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-white/60"
                  title="Αντιγραφή"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
                  </svg>
                </button>

                {/* Delete */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    canvas.remove(obj);
                    canvas.renderAll();
                    forceUpdate((n) => n + 1);
                  }}
                  className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50/60"
                  title="Διαγραφή"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
