"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect, useState, useCallback } from "react";
import { useCart } from "@/components/CartProvider";

type FinalizeState = "loading" | "success" | "pending_verification" | "error";

function SuccessContent() {
  const params = useSearchParams();
  const { refresh } = useCart();
  const orderNumber = params.get("order");
  const payment = params.get("payment");
  const isInStore = payment === "in_store";
  const isPayPal = payment === "paypal";
  const isGatewayReturn = params.has("provider") || params.has("token");

  const [state, setState] = useState<FinalizeState>(
    isGatewayReturn ? "loading" : "success"
  );
  const [finalizedOrderNumber, setFinalizedOrderNumber] = useState(orderNumber);
  const [errorMessage, setErrorMessage] = useState("");

  const finalize = useCallback(async (orderId: string, attempt = 1): Promise<void> => {
    try {
      const res = await fetch("/api/checkout/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const data = await res.json();

      if (data.success) {
        setFinalizedOrderNumber(data.orderNumber);
        setState("success");
        localStorage.removeItem("pending_order_id");
        refresh();
        return;
      }

      // Viva webhook may not have fired yet — retry a few times
      if (data.pending && attempt < 6) {
        setState("pending_verification");
        await new Promise((r) => setTimeout(r, 3000));
        return finalize(orderId, attempt + 1);
      }

      if (data.pending) {
        // After retries, show a message — webhook will handle it
        setState("pending_verification");
        localStorage.removeItem("pending_order_id");
        return;
      }

      setErrorMessage(data.error || "Σφάλμα ολοκλήρωσης πληρωμής");
      setState("error");
    } catch {
      setErrorMessage("Σφάλμα σύνδεσης. Παρακαλούμε επικοινωνήστε μαζί μας.");
      setState("error");
    }
  }, [refresh]);

  useEffect(() => {
    if (!isGatewayReturn) return;

    const orderId = localStorage.getItem("pending_order_id");
    if (!orderId) {
      setErrorMessage("Δεν βρέθηκαν στοιχεία παραγγελίας.");
      setState("error");
      return;
    }

    finalize(orderId);
  }, [isGatewayReturn, finalize]);

  // Loading state — finalizing payment
  if (state === "loading") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-6 animate-pulse">
          <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-700 mb-3">Ολοκλήρωση πληρωμής...</h1>
        <p className="text-gray-500">Παρακαλούμε περιμένετε.</p>
      </div>
    );
  }

  // Pending verification (Viva webhook delay)
  if (state === "pending_verification") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto bg-yellow-100 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-700 mb-3">Η πληρωμή επαληθεύεται</h1>
        <p className="text-gray-500 mb-8">
          Η πληρωμή σας βρίσκεται υπό επαλήθευση. Θα λάβετε email επιβεβαίωσης σύντομα.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/"
            className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 transition"
          >
            Αρχική Σελίδα
          </Link>
        </div>
      </div>
    );
  }

  // Error state
  if (state === "error") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-700 mb-3">Πρόβλημα με την πληρωμή</h1>
        <p className="text-gray-500 mb-2">{errorMessage}</p>
        <p className="text-gray-400 text-sm mb-8">
          Αν χρεωθήκατε, επικοινωνήστε μαζί μας στο 210 67 28 760 ή info@envelove.gr
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/checkout"
            className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 transition"
          >
            Δοκιμάστε ξανά
          </Link>
          <Link
            href="/"
            className="border border-gray-300 text-gray-700 font-semibold py-3 px-8 rounded-lg hover:bg-gray-50 transition"
          >
            Αρχική Σελίδα
          </Link>
        </div>
      </div>
    );
  }

  // Success state
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-6">
        <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold text-gray-700 mb-3">
        {isPayPal ? "Ευχαριστούμε! Η πληρωμή ολοκληρώθηκε." : "Η παραγγελία σας καταχωρήθηκε!"}
      </h1>

      {finalizedOrderNumber && (
        <p className="text-lg text-gray-500 mb-2">
          Αριθμός παραγγελίας: <span className="font-semibold text-gray-700">{finalizedOrderNumber}</span>
        </p>
      )}

      <p className="text-gray-500 mb-8">
        {isInStore
          ? "Θα ενημερωθείτε με email όταν η παραγγελία σας είναι έτοιμη για παραλαβή."
          : "Θα λάβετε email επιβεβαίωσης σύντομα. Το προσκλητήριό σας θα αποσταλεί εντός 24 ωρών."}
      </p>

      <div className="bg-gray-50 rounded-xl border border-gray-200 p-6 mb-8 text-left">
        <h2 className="font-semibold text-gray-700 mb-3">Τι ακολουθεί:</h2>
        {isInStore ? (
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex gap-2">
              <span className="text-blue-500">1.</span>
              Επιβεβαίωση παραγγελίας μέσω email
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500">2.</span>
              Κατασκευή & έλεγχος ποιότητας
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500">3.</span>
              Ειδοποίηση μέσω email ότι είναι έτοιμη
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500">4.</span>
              Παραλαβή & πληρωμή στο κατάστημα (κάρτα, μετρητά ή IRIS) — Καπετάν Χρονά 17, Αθήνα (Ελληνορώσων) 11525
            </li>
          </ul>
        ) : (
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex gap-2">
              <span className="text-blue-500">1.</span>
              Επιβεβαίωση παραγγελίας μέσω email
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500">2.</span>
              Κατασκευή & έλεγχος ποιότητας
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500">3.</span>
              Αποστολή με courier (tracking number μέσω email)
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500">4.</span>
              Παραλαβή εντός 1-2 εργάσιμων ημερών
            </li>
          </ul>
        )}
      </div>

      <div className="flex gap-4 justify-center">
        <Link
          href="/"
          className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 transition"
        >
          Αρχική Σελίδα
        </Link>
        <Link
          href="/prosklitria"
          className="border border-gray-300 text-gray-700 font-semibold py-3 px-8 rounded-lg hover:bg-gray-50 transition"
        >
          Συνέχεια Αγορών
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-4 py-16 text-center text-gray-400">Φόρτωση...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
