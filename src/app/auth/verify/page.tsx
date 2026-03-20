"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function VerifyContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const redirect = searchParams.get("redirect") || "/account";

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setError("Δεν βρέθηκε σύνδεσμος.");
      return;
    }

    fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.ok) {
          setStatus("success");
          // Full page navigation so Header re-fetches auth state
          setTimeout(() => {
            window.location.href = redirect;
          }, 1500);
        } else {
          setStatus("error");
          setError(data.error || "Σφάλμα επαλήθευσης.");
        }
      })
      .catch(() => {
        setStatus("error");
        setError("Σφάλμα σύνδεσης.");
      });
  }, [token, redirect]);

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
        {status === "loading" && (
          <>
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-6" />
            <h1 className="text-xl font-bold text-gray-700 mb-2">Επαλήθευση...</h1>
            <p className="text-gray-500">Παρακαλώ περιμένετε.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-700 mb-2">Συνδεθήκατε!</h1>
            <p className="text-gray-500">Ανακατεύθυνση...</p>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-gray-700 mb-2">Αποτυχία σύνδεσης</h1>
            <p className="text-gray-500 mb-6">{error}</p>
            <Link
              href="/auth/login"
              className="inline-block bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-700 transition"
            >
              Ζητήστε νέο σύνδεσμο
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense>
      <VerifyContent />
    </Suspense>
  );
}
