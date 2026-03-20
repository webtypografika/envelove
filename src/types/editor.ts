export interface TextLine {
  id: string;
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: "normal" | "bold";
  fontStyle: "normal" | "italic";
  textAlign: "left" | "center" | "right";
  y: number;
}

export interface CircularText {
  id: string;
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: "normal" | "bold";
  radius: number;
  startAngle: number;
  position: "top" | "bottom";
}

export interface UploadedImage {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface InvitationDesign {
  widthMm: number;
  heightMm: number;
  lines: TextLine[];
  circularTexts: CircularText[];
  images: UploadedImage[];
  previewColor: string;
}

// 1pt = 0.3528mm
export const PT_TO_MM = 0.3528;

// Minimum font size
export const MIN_FONT_PT = 6;

// Canvas padding around print area (px)
export const CANVAS_PADDING = 20;

/** Create pt↔px converters for a given pxPerMm scale */
export function createPtConverters(pxPerMm: number) {
  const ptInPx = PT_TO_MM * pxPerMm;
  return {
    ptToPx: (pt: number) => pt * ptInPx,
    pxToPt: (px: number) => px / ptInPx,
    minFontPx: MIN_FONT_PT * ptInPx,
  };
}

export const AVAILABLE_FONTS = [
  // --- Sans-serif / Modern ---
  "Comfortaa",
  "Gidole",
  "Sofia Sans Condensed",
  "Uni Neue Light",
  "Zen Maru Gothic",
  "Zen Kurenaido",
  // --- Serif / Elegant ---
  "Literata",
  "Ifigeneia",
  "Majestic",
  "Splendid Serano",
  "Astir",
  "Phorssa",
  "Arima",
  // --- Handwriting / Script ---
  "Miama",
  "Llawysgrifen",
  "Mynerve",
  "5 Years Old",
  "Bad Kitty",
  "VAG HandWritten",
  // --- Display / Decorative ---
  "Nixie",
  "Bad Font",
  "VAG Typewriter",
];

export const PREVIEW_COLORS: { label: string; value: string }[] = [
  { label: "Σκούρο Γκρι", value: "#555555" },
  { label: "Μαύρο", value: "#1a1a1a" },
  { label: "Χρυσό", value: "#b8860b" },
  { label: "Teal", value: "#00cccc" },
  { label: "Μπλε", value: "#2563eb" },
  { label: "Ροζ", value: "#e11d73" },
];
