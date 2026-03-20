"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="el">
      <body>
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <h2>Κάτι πήγε στραβά</h2>
          <button onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.5rem 1rem" }}>
            Δοκιμάστε ξανά
          </button>
        </div>
      </body>
    </html>
  );
}
