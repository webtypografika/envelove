"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("cookie_consent");
    if (!consent) setVisible(true);
  }, []);

  function accept() {
    localStorage.setItem("cookie_consent", "accepted");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900 text-white px-4 py-4 shadow-lg">
      <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-gray-300">
          Χρησιμοποιούμε cookies για τη σωστή λειτουργία του ιστοτόπου.{" "}
          <Link href="/privacy" className="underline hover:text-white">
            Πολιτική Απορρήτου
          </Link>
        </p>
        <button
          onClick={accept}
          className="shrink-0 bg-blue-600 text-white text-sm font-semibold px-6 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Αποδοχή
        </button>
      </div>
    </div>
  );
}
