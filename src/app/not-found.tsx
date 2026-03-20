import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center">
      <h1 className="text-8xl font-bold text-gray-200">404</h1>
      <h2 className="text-2xl font-semibold text-gray-700 mt-4">
        Η σελίδα δεν βρέθηκε
      </h2>
      <p className="text-gray-500 mt-2 max-w-md mx-auto">
        Η σελίδα που ψάχνετε δεν υπάρχει ή έχει μετακινηθεί.
      </p>
      <div className="mt-8 flex gap-4 justify-center">
        <Link
          href="/"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          Αρχική Σελίδα
        </Link>
        <Link
          href="/prosklitria"
          className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
        >
          Προσκλητήρια
        </Link>
      </div>
    </div>
  );
}
