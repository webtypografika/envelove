// Editor font definitions — maps display names to font files in /public/fonts/
export interface EditorFont {
  name: string;
  file: string;
  category: "serif" | "sans-serif" | "handwriting" | "display";
}

export const editorFonts: EditorFont[] = [
  // Handwriting / Script
  { name: "Miama", file: "Miama.ttf", category: "handwriting" },
  { name: "Llawysgrifen", file: "Llawysgrifen.ttf", category: "handwriting" },
  { name: "Mynerve", file: "Mynerve-Regular.ttf", category: "handwriting" },
  { name: "5 Years Old", file: "AC-5yearsold_unicode.ttf", category: "handwriting" },
  { name: "Bad Kitty", file: "AC-BadKitty.ttf", category: "handwriting" },
  { name: "VAG HandWritten", file: "VAG-HandWritten.otf", category: "handwriting" },

  // Serif / Elegant
  { name: "Literata", file: "Literata-Regular.ttf", category: "serif" },
  { name: "Ifigeneia", file: "Ifigeneia-Regular.otf", category: "serif" },
  { name: "Majestic", file: "Majestic-Regular.otf", category: "serif" },
  { name: "Splendid Serano", file: "Splendid-Serano.otf", category: "serif" },
  { name: "Astir", file: "Astir-Regular.otf", category: "serif" },
  { name: "Phorssa", file: "Phorssa.ttf", category: "serif" },
  { name: "Arima", file: "Arima-Thin.ttf", category: "serif" },

  // Sans-serif / Modern
  { name: "Comfortaa", file: "Comfortaa-Regular.ttf", category: "sans-serif" },
  { name: "Gidole", file: "Gidole-Regular.ttf", category: "sans-serif" },
  { name: "Sofia Sans", file: "SofiaSansCondensed-Regular.ttf", category: "sans-serif" },
  { name: "Zen Maru Gothic", file: "ZenMaruGothic-Regular.ttf", category: "sans-serif" },
  { name: "Zen Kurenaido", file: "ZenKurenaido-Regular.ttf", category: "sans-serif" },
  { name: "Uni Neue Light", file: "unineue-light.otf", category: "sans-serif" },

  // Display / Decorative
  { name: "Nixie", file: "AC-Nixie.ttf", category: "display" },
  { name: "Bad Font", file: "AC-BadFont.ttf", category: "display" },
  { name: "VAG Typewriter", file: "VAG-Typewriter.otf", category: "display" },
];

// Load a font into the browser
export async function loadFont(font: EditorFont): Promise<void> {
  const fontFace = new FontFace(font.name, `url(/fonts/${font.file})`);
  await fontFace.load();
  document.fonts.add(fontFace);
}

// Load all editor fonts
export async function loadAllFonts(): Promise<void> {
  await Promise.all(editorFonts.map(loadFont));
}
