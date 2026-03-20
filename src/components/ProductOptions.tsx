"use client";

import { useState } from "react";
import Image from "next/image";
import type { BodyColor, InkColor, CustomColor, CustomBodyColor } from "@/types/stamp";

const bodyColorMap: Record<BodyColor, { image: string; label: string }> = {
  black: { image: "/images/stamps/body/PR_4912_black-150x150.jpg", label: "Μαύρο" },
  grey: { image: "/images/stamps/body/PR_4912_grey-150x150.jpg", label: "Γκρι" },
  white: { image: "/images/stamps/body/PR_4912_white-150x150.jpg", label: "Λευκό" },
  blue: { image: "/images/stamps/body/PR_4912_blue-150x150.jpg", label: "Μπλε" },
  red: { image: "/images/stamps/body/PR_4912_red-150x150.jpg", label: "Κόκκινο" },
  green: { image: "/images/stamps/body/PR_4912_green-150x150.jpg", label: "Πράσινο" },
  pink: { image: "/images/stamps/body/PR_4912_pink-150x150.jpg", label: "Ροζ" },
};

const inkColorMap: Record<InkColor, { bg: string; label: string }> = {
  blue: { bg: "#2563eb", label: "Μπλε" },
  black: { bg: "#111827", label: "Μαύρο" },
  red: { bg: "#dc2626", label: "Κόκκινο" },
  green: { bg: "#16a34a", label: "Πράσινο" },
};

interface ProductOptionsProps {
  bodyColors: BodyColor[];
  inkColors: InkColor[];
  onInkColorChange?: (color: string) => void;
  onBodyColorChange?: (color: string) => void;
  onMainImageChange?: (image: string) => void;
  availableColors?: CustomColor[];
  customBodyColors?: CustomBodyColor[];
}

export function ProductOptions({ bodyColors, inkColors, onInkColorChange, onBodyColorChange, onMainImageChange, availableColors, customBodyColors }: ProductOptionsProps) {
  const useCustomBody = customBodyColors && customBodyColors.length > 0;
  const [selectedBody, setSelectedBody] = useState<BodyColor>(bodyColors[0] ?? "black");
  const [selectedCustomBody, setSelectedCustomBody] = useState(0);
  const [selectedInk, setSelectedInk] = useState<InkColor>(inkColors[0] ?? "blue");
  const [selectedCustomInk, setSelectedCustomInk] = useState<string>(
    availableColors?.[0]?.hex ?? ""
  );

  const useCustomColors = availableColors && availableColors.length > 0;

  const handleInkChange = (color: InkColor) => {
    setSelectedInk(color);
    onInkColorChange?.(inkColorMap[color].bg);
  };

  const handleCustomInkChange = (hex: string) => {
    setSelectedCustomInk(hex);
    onInkColorChange?.(hex);
  };

  return (
    <div className="space-y-4">
      {/* Body color selector */}
      {useCustomBody ? (
        <div>
          <div className="text-sm text-gray-500 mb-2">
            Χρώμα συσκευής: <span className="font-medium text-gray-700">{customBodyColors[selectedCustomBody]?.name}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {customBodyColors.map((c, i) => (
              <button
                key={i}
                onClick={() => { setSelectedCustomBody(i); onBodyColorChange?.(c.name); if (c.mainImage) onMainImageChange?.(c.mainImage); }}
                className={`relative w-16 h-16 rounded-lg border-2 overflow-hidden transition-all ${
                  selectedCustomBody === i
                    ? "border-blue-500 ring-2 ring-blue-200"
                    : "border-gray-200 hover:border-gray-400"
                }`}
                title={c.name}
              >
                <Image
                  src={c.image}
                  alt={c.name}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        </div>
      ) : bodyColors.length > 0 ? (
        <div>
          <div className="text-sm text-gray-500 mb-2">
            Χρώμα συσκευής: <span className="font-medium text-gray-700">{bodyColorMap[selectedBody].label}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {bodyColors.map((color) => (
              <button
                key={color}
                onClick={() => { setSelectedBody(color); onBodyColorChange?.(color); }}
                className={`relative w-16 h-16 rounded-lg border-2 overflow-hidden transition-all ${
                  selectedBody === color
                    ? "border-blue-500 ring-2 ring-blue-200"
                    : "border-gray-200 hover:border-gray-400"
                }`}
                title={bodyColorMap[color].label}
              >
                <Image
                  src={bodyColorMap[color].image}
                  alt={bodyColorMap[color].label}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Ink color selector */}
      <div>
        <div className="text-sm text-gray-500 mb-2">
          Χρώμα μελανιού: <span className="font-medium text-gray-700">
            {useCustomColors
              ? (availableColors.find(c => c.hex === selectedCustomInk)?.name ?? availableColors[0].name)
              : inkColorMap[selectedInk].label}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {useCustomColors
            ? availableColors.map((c) => (
                <button
                  key={c.hex}
                  onClick={() => handleCustomInkChange(c.hex)}
                  className={`w-9 h-9 rounded-full border-2 transition-all ${
                    selectedCustomInk === c.hex
                      ? "border-blue-500 scale-110 ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))
            : inkColors.map((color) => (
                <button
                  key={color}
                  onClick={() => handleInkChange(color)}
                  className={`w-9 h-9 rounded-full border-2 transition-all ${
                    selectedInk === color
                      ? "border-blue-500 scale-110 ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                  style={{ backgroundColor: inkColorMap[color].bg }}
                  title={inkColorMap[color].label}
                />
              ))}
        </div>
      </div>
    </div>
  );
}
