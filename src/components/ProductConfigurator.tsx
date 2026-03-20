"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import type { StampModel } from "@/types/stamp";
import { ProductOptions } from "./ProductOptions";
import { StampEditor } from "./editor/StampEditor";

interface ProductConfiguratorProps {
  stamp: StampModel;
}

const METAL_COLORS = [
  { id: "silver", label: "Ασημί", hex: "#1a1a2e" },
  { id: "gold", label: "Χρυσό", hex: "#1a1a2e" },
] as const;

export function ProductConfigurator({ stamp }: ProductConfiguratorProps) {
  const searchParams = useSearchParams();
  const reorderItemId = searchParams.get("reorderItem") ?? undefined;
  const adminEditItemId = searchParams.get("adminEditItem") ?? undefined;
  const isSign = stamp.category === "signs";
  const signColors = stamp.availableColors ?? [];
  const defaultSignColor = signColors.length > 0 ? signColors[0].hex : "#1a1a2e";
  const [inkColor, setInkColor] = useState(isSign ? defaultSignColor : "#2563eb");
  const [bodyColor, setBodyColor] = useState<string | undefined>(
    !isSign && stamp.bodyColors?.length > 0 ? stamp.bodyColors[0] : undefined
  );
  const [heroImage, setHeroImage] = useState(stamp.image);
  const [metalColor, setMetalColor] = useState<"silver" | "gold">("silver");
  const [withWood, setWithWood] = useState(false);
  const [templateJson, setTemplateJson] = useState<string | undefined>(undefined);
  const [templateLoaded, setTemplateLoaded] = useState(false);

  // Load canvas template (or reorder/admin-edit item design)
  useEffect(() => {
    setTemplateLoaded(false);

    const itemId = adminEditItemId || reorderItemId;
    if (itemId) {
      // Fetch the order item and use its canvasJson as the template
      const apiUrl = adminEditItemId
        ? `/api/admin/orders/items/${itemId}`
        : `/api/customer/orders/items/${itemId}`;
      fetch(apiUrl)
        .then((r) => r.json())
        .then(async (d) => {
          if (d.item) {
            if (d.item.canvasJson) {
              setTemplateJson(d.item.canvasJson);
            } else {
              // No design yet (manual order) — load the default template
              try {
                const tpl = await fetch(`/api/templates?stampId=${stamp.id}`).then((r) => r.json());
                if (tpl.canvasJson) setTemplateJson(tpl.canvasJson);
              } catch { /* ignore */ }
            }
            if (d.item.inkColor) setInkColor(d.item.inkColor);
            if (d.item.bodyColor) setBodyColor(d.item.bodyColor);
            if (d.item.metalColor) setMetalColor(d.item.metalColor as "silver" | "gold");
            if (d.item.withWood != null) setWithWood(d.item.withWood);
          }
        })
        .catch(() => {})
        .finally(() => setTemplateLoaded(true));
    } else {
      // Default: load canvas template for this stamp model
      fetch(`/api/templates?stampId=${stamp.id}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.canvasJson) setTemplateJson(d.canvasJson);
        })
        .catch(() => {})
        .finally(() => setTemplateLoaded(true));
    }
  }, [stamp.id, reorderItemId, adminEditItemId]);

  const woodPrice = stamp.woodBasePrice ?? 35;
  const goldExtra = stamp.goldSurcharge ?? 0;

  const features = isSign
    ? ["Αποστολή εντός 48 ωρών", "Laser χάραξη", "Εγγύηση ποιότητας"]
    : ["Αποστολή εντός 24 ωρών", "Ποιότητα Trodat", "Εγγύηση ικανοποίησης"];

  return (
    <>
      {/* Product info row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Product image */}
        <div className="relative bg-white rounded-xl border border-gray-200 aspect-square flex items-center justify-center overflow-hidden">
          <Image
            src={isSign ? "/images/stamps/sign metalic with wood.png" : heroImage}
            alt={`${stamp.name} — Σφραγίδα ${stamp.widthMm}×${stamp.heightMm}mm | Stamp.gr`}
            fill
            className="object-contain p-6"
            sizes="(max-width: 1024px) 100vw, 33vw"
            priority
          />
        </div>

        {/* Product details */}
        <div className="lg:col-span-2">
          <h1 className="text-3xl font-bold mb-2 text-gray-700">{stamp.name}</h1>
          <p className="text-gray-500 text-lg mb-4">{stamp.description}</p>

          <div className="text-3xl font-bold text-blue-600 mb-4">
            €{isSign ? stamp.price + (metalColor === "gold" ? goldExtra : 0) + (withWood ? woodPrice : 0) : stamp.price}
            <span className="text-sm font-normal text-gray-400 ml-2">
              με ΦΠΑ
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-sm text-gray-400">Διαστάσεις</div>
              <div className="font-semibold">{stamp.widthMm}×{stamp.heightMm}mm</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-sm text-gray-400">Γραμμές</div>
              <div className="font-semibold">έως {stamp.maxLines}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-sm text-gray-400">{isSign ? "Υλικό" : "Σχήμα"}</div>
              <div className="font-semibold">
                {isSign
                  ? "Μεταλλική πλάκα"
                  : stamp.shape === "rectangle"
                    ? "Ορθογώνιο"
                    : stamp.shape === "round"
                      ? "Στρογγυλό"
                      : "Τετράγωνο"}
              </div>
            </div>
          </div>

          {/* Sign-specific options */}
          {isSign ? (
            <div className="space-y-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  {METAL_COLORS.map((mc) => (
                    <button
                      key={mc.id}
                      onClick={() => setMetalColor(mc.id as "silver" | "gold")}
                      className={`px-6 py-3 rounded-lg border text-sm font-medium transition ${
                        metalColor === mc.id
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {mc.label}
                      {mc.id === "gold" && goldExtra > 0 && (
                        <span className="text-gray-400 text-xs ml-1">+€{goldExtra}</span>
                      )}
                    </button>
                  ))}

                  <span className="text-gray-300 text-lg mx-1">+</span>

                  <button
                    onClick={() => setWithWood(!withWood)}
                    className={`px-6 py-3 rounded-lg border text-sm font-medium transition ${
                      withWood
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    Ξύλινη βάση
                    <span className="text-gray-400 text-xs ml-1">+€{woodPrice}</span>
                  </button>
                </div>
              </div>

              {signColors.length > 0 && (
                <div>
                  <div className="text-sm text-gray-500 mb-2">
                    Χρώμα κειμένου: <span className="font-medium text-gray-700">{signColors.find(c => c.hex === inkColor)?.name ?? signColors[0].name}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {signColors.map((c) => (
                      <button
                        key={c.hex}
                        onClick={() => setInkColor(c.hex)}
                        className={`w-9 h-9 rounded-full border-2 transition-all ${
                          inkColor === c.hex
                            ? "border-blue-500 scale-110 ring-2 ring-blue-200"
                            : "border-gray-200 hover:border-gray-400"
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Color selectors for stamps */
            <ProductOptions
              bodyColors={stamp.bodyColors}
              inkColors={stamp.inkColors}
              onInkColorChange={setInkColor}
              onBodyColorChange={setBodyColor}
              onMainImageChange={setHeroImage}
              availableColors={stamp.availableColors}
              customBodyColors={stamp.customBodyColors}
            />
          )}

          {/* Features */}
          <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
            {features.map((f) => (
              <div key={f} className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Editor section — full width */}
      <div className="border-t border-gray-200 pt-10">
        <h2 className="text-2xl font-bold mb-2 text-gray-700">
          {isSign ? "Σχεδιάστε την Επιγραφή σας" : "Σχεδιάστε τη Σφραγίδα σας"}
        </h2>
        <p className="text-gray-500 mb-6">
          Προσθέστε κείμενο, εικόνα ή λογότυπο. Αυτό που βλέπετε είναι αυτό που
          θα χαραχτεί.
        </p>

        {templateLoaded ? (
          <StampEditor
            stamp={stamp}
            previewColor={inkColor}
            bodyColor={!isSign ? bodyColor : undefined}
            metalColor={isSign ? metalColor : undefined}
            withWood={isSign ? withWood : undefined}
            templateJson={templateJson}
            adminEditItemId={adminEditItemId}
          />
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-400">
            Φόρτωση editor...
          </div>
        )}
      </div>
    </>
  );
}
