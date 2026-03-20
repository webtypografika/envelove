"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center">
      <h1 className="text-8xl font-bold text-gray-200">500</h1>
      <h2 className="text-2xl font-semibold text-gray-700 mt-4">
        Κάτι πήγε στραβά
      </h2>
      <p className="text-gray-500 mt-2 max-w-md mx-auto">
        Παρουσιάστηκε ένα σφάλμα. Παρακαλώ δοκιμάστε ξανά.
      </p>
      <div className="mt-8 flex gap-4 justify-center">
        <button
          onClick={reset}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Δοκιμάστε Ξανά
        </button>
      </div>
    </div>
  );
}
