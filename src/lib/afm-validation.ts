/**
 * Greek AFM (Tax ID) validation
 * Pure function — no server imports, usable on both client and server.
 */

/**
 * Validate a Greek AFM (9-digit Tax ID) using the mod-11 checksum algorithm.
 * Returns { valid: true } or { valid: false, error: string }.
 */
export function validateAfm(afm: string): { valid: true } | { valid: false; error: string } {
  if (!afm || typeof afm !== "string") {
    return { valid: false, error: "Παρακαλώ εισάγετε ΑΦΜ." };
  }

  const cleaned = afm.trim();

  if (!/^\d{9}$/.test(cleaned)) {
    return { valid: false, error: "Το ΑΦΜ πρέπει να αποτελείται από 9 ψηφία." };
  }

  if (/^0{9}$/.test(cleaned)) {
    return { valid: false, error: "Μη έγκυρο ΑΦΜ." };
  }

  // Greek mod-11 checksum: multiply digits 0-7 by powers of 2, sum mod 11, mod 10 = digit 8
  const digits = cleaned.split("").map(Number);
  let sum = 0;
  for (let i = 0; i < 8; i++) {
    sum += digits[i] * (1 << (8 - i)); // 256, 128, 64, 32, 16, 8, 4, 2
  }
  const checkDigit = (sum % 11) % 10;

  if (checkDigit !== digits[8]) {
    return { valid: false, error: "Μη έγκυρο ΑΦΜ (λάθος ψηφίο ελέγχου)." };
  }

  return { valid: true };
}
