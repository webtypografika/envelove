"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { stampModels } from "@/data/stamps";
import { inkHexToName, bodyColorNames } from "@/lib/color-names";

export default function CartPage() {
  const router = useRouter();
  const { cart, loading, count, total, updateItem, removeItem } = useCart();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-gray-400">
        Φόρτωση καλαθιού...
      </div>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
        </svg>
        <h1 className="text-2xl font-bold text-gray-700 mb-2">Το καλάθι σας είναι άδειο</h1>
        <p className="text-gray-500 mb-6">Προσθέστε προϊόντα για να ξεκινήσετε.</p>
        <Link
          href="/sfragides"
          className="inline-block bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 transition"
        >
          Δείτε τις Σφραγίδες
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-blue-500">Αρχική</Link>
        {" / "}
        <span className="text-gray-700">Καλάθι</span>
      </nav>

      <h1 className="text-3xl font-bold text-gray-700 mb-8">
        Καλάθι Αγορών
        <span className="text-lg font-normal text-gray-400 ml-2">({count} {count === 1 ? "προϊόν" : "προϊόντα"})</span>
      </h1>

      {/* Items */}
      <div className="space-y-4 mb-8">
        {items.map((item) => {
          const model = stampModels.find((m) => m.id === item.stampModelId);
          const isSign = model?.category === "signs";

          return (
            <div key={item.id} className="flex gap-4 p-4 bg-white rounded-xl border border-gray-200">
              {/* Design preview */}
              <div className="w-28 h-20 shrink-0 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                {item.designSvg ? (
                  <div
                    className="w-full h-full flex items-center justify-center p-2"
                    dangerouslySetInnerHTML={{ __html: item.designSvg }}
                  />
                ) : (
                  <span className="text-xs text-gray-400">Χωρίς σχέδιο</span>
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800">
                  {model?.name ?? item.stampModelId}
                </h3>
                <div className="text-sm text-gray-500 mt-0.5">
                  {model && `${model.widthMm}×${model.heightMm}mm`}
                  {isSign && item.metalColor && ` · ${item.metalColor === "gold" ? "Χρυσό" : "Ασημί"}`}
                  {isSign && item.withWood && " · Ξύλινη βάση"}
                  {!isSign && item.bodyColor && ` · Συσκευή: ${bodyColorNames[item.bodyColor] ?? item.bodyColor}`}
                  {!isSign && item.inkColor && (
                    <span className="inline-flex items-center gap-1 ml-1">
                      · Μελάνι: {inkHexToName[item.inkColor] ?? item.inkColor}
                      <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: item.inkColor }} />
                    </span>
                  )}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    if (item.quantity <= 1) {
                      removeItem(item.id);
                    } else {
                      updateItem(item.id, item.quantity - 1);
                    }
                  }}
                  className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                <button
                  onClick={() => updateItem(item.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-100"
                >
                  +
                </button>
              </div>

              {/* Price */}
              <div className="flex flex-col items-end shrink-0 justify-center">
                <span className="font-bold text-gray-800">€{(item.unitPrice * item.quantity).toFixed(2)}</span>
                {item.quantity > 1 && (
                  <span className="text-xs text-gray-400">€{item.unitPrice.toFixed(2)} / τεμ.</span>
                )}
              </div>

              {/* Remove */}
              <button
                onClick={() => removeItem(item.id)}
                className="self-center text-gray-400 hover:text-red-500 transition shrink-0"
                title="Αφαίρεση"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-3">
          <span className="text-gray-600">Υποσύνολο</span>
          <span className="font-medium">€{total.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center mb-3">
          <span className="text-gray-600">Αποστολή</span>
          <span className="text-sm text-gray-500">Υπολογίζεται στο checkout</span>
        </div>
        <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between items-center">
          <span className="text-lg font-bold text-gray-800">Σύνολο</span>
          <span className="text-lg font-bold text-blue-600">€{total.toFixed(2)}</span>
        </div>

        <button
          onClick={() => router.push("/checkout")}
          className="w-full mt-5 bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Ολοκλήρωση Παραγγελίας
        </button>

        <Link
          href="/sfragides"
          className="block text-center mt-3 text-sm text-gray-500 hover:text-blue-600"
        >
          Συνέχεια αγορών
        </Link>
      </div>
    </div>
  );
}
