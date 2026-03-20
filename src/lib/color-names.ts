/**
 * Hex-to-Greek-name mappings for ink and body colors.
 * Single source of truth — used in cart, account, admin orders.
 */

export const inkHexToName: Record<string, string> = {
  "#2563eb": "Μπλε",
  "#0033ff": "Μπλε",
  "#0000ff": "Μπλε",
  "#0066ff": "Μπλε",
  "#3b82f6": "Μπλε",
  "#111827": "Μαύρο",
  "#000000": "Μαύρο",
  "#1a1a1a": "Μαύρο",
  "#333333": "Μαύρο",
  "#dc2626": "Κόκκινο",
  "#ef4444": "Κόκκινο",
  "#ff0000": "Κόκκινο",
  "#cc0000": "Κόκκινο",
  "#16a34a": "Πράσινο",
  "#22c55e": "Πράσινο",
  "#008000": "Πράσινο",
  "#00ff00": "Πράσινο",
  "#1a1a2e": "Σκούρο Μπλε",
};

export const bodyColorNames: Record<string, string> = {
  black: "Μαύρο",
  grey: "Γκρι",
  white: "Λευκό",
  blue: "Μπλε",
  red: "Κόκκινο",
  green: "Πράσινο",
  pink: "Ροζ",
};

/** Short English name for filenames (SVG downloads etc.) */
export const inkHexToShortName: Record<string, string> = {
  "#2563eb": "blue",
  "#0033ff": "blue",
  "#0000ff": "blue",
  "#0066ff": "blue",
  "#3b82f6": "blue",
  "#111827": "black",
  "#000000": "black",
  "#1a1a1a": "black",
  "#333333": "black",
  "#dc2626": "red",
  "#ef4444": "red",
  "#ff0000": "red",
  "#cc0000": "red",
  "#16a34a": "green",
  "#22c55e": "green",
  "#008000": "green",
  "#00ff00": "green",
  "#1a1a2e": "darkblue",
};

/** Resolve ink color hex to Greek name, with fallback */
export function getInkName(hex: string): string {
  const lower = hex.toLowerCase();
  if (inkHexToName[lower]) return inkHexToName[lower];
  if (inkHexToName[hex]) return inkHexToName[hex];
  // Fuzzy: classify by dominant channel
  const m = lower.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/);
  if (m) {
    const [r, g, b] = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    if (r + g + b < 100) return "Μαύρο";
    if (b > r && b > g) return "Μπλε";
    if (r > g && r > b) return "Κόκκινο";
    if (g > r && g > b) return "Πράσινο";
  }
  return hex;
}

/** Resolve body color to Greek name, with fallback */
export function getBodyColorName(color: string): string {
  return bodyColorNames[color] ?? color;
}
