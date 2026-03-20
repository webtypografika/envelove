/**
 * Color name utilities.
 * Previously used for stamp ink/body colors. Kept as a utility for future use.
 */

/** Resolve a color name to Greek, with fallback */
export function getColorName(color: string): string {
  const names: Record<string, string> = {
    black: "Μαύρο",
    white: "Λευκό",
    grey: "Γκρι",
    blue: "Μπλε",
    red: "Κόκκινο",
    green: "Πράσινο",
    pink: "Ροζ",
    gold: "Χρυσό",
    silver: "Ασημί",
  };
  return names[color] ?? color;
}
