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

export interface StampDesign {
  widthMm: number;
  heightMm: number;
  shape: "rectangle" | "round" | "square";
  lines: TextLine[];
  circularTexts: CircularText[];
  images: UploadedImage[];
  previewColor: string;
}

// 1pt = 0.3528mm
export const PT_TO_MM = 0.3528;

// Minimum engraving font size
export const MIN_FONT_PT = 9;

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
  // --- Sans-serif ---
  "Inter",
  "Roboto",
  "Open Sans",
  "Noto Sans",
  "Arial",
  "Gidole",
  "Advent Pro",
  "Comfortaa",
  "Sofia Sans Condensed",
  // --- Serif ---
  "Times New Roman",
  "Georgia",
  "Literata",
  // --- Monospace ---
  "Courier New",
  // --- Handwriting / Script ---
  "Alexander",
  "Miama",
  "Mynerve",
  "Phorssa",
  "Mansalva",
  "Segoe Print",
  "Segoe Script",
  // --- Display / Decorative ---
  "5 Years Old",
  "After Diet",
  "Angry Joe",
  "Around",
  "Bad Kitty",
  "Big In Japan",
  "Nixie",
  "Arima",
  "Llawysgrifen",
  "Margot",
  "Margot SC",
  "Margot Xtrafette",
  "Romance Fatal",
  "Zen Kurenaido",
  "Zen Maru Gothic",
];

export const PREVIEW_COLORS: { label: string; value: string }[] = [
  { label: "Μπλε", value: "#2563eb" },
  { label: "Μαύρο", value: "#111827" },
  { label: "Κόκκινο", value: "#dc2626" },
  { label: "Πράσινο", value: "#16a34a" },
  { label: "Μωβ", value: "#7c3aed" },
];
