import opentype from "opentype.js";

// Map editor font names to font file paths (in /public/fonts/)
// For fonts without a bold variant, regular is used for both.
const f = (regular: string, bold?: string) => ({ regular, bold: bold || regular });

const FONT_MAP: Record<string, { regular: string; bold: string }> = {
  // Google Fonts / System equivalents
  Inter:              f("/fonts/inter-400.ttf",       "/fonts/inter-700.ttf"),
  Roboto:             f("/fonts/roboto-400.ttf",      "/fonts/roboto-700.ttf"),
  "Open Sans":        f("/fonts/opensans-400.ttf",    "/fonts/opensans-700.ttf"),
  "Noto Sans":        f("/fonts/notosans-400.ttf",    "/fonts/notosans-700.ttf"),
  Arial:              f("/fonts/arimo-400.ttf",       "/fonts/arimo-700.ttf"),
  "Times New Roman":  f("/fonts/tinos-400.ttf",       "/fonts/tinos-700.ttf"),
  "Courier New":      f("/fonts/cousine-400.ttf",     "/fonts/cousine-700.ttf"),
  Georgia:            f("/fonts/ebgaramond-400.ttf",  "/fonts/ebgaramond-700.ttf"),
  Literata:           f("/fonts/Literata-VariableFont_opsz,wght.ttf"),
  // Sans-serif
  Gidole:             f("/fonts/Gidole-Regular.ttf"),
  "Advent Pro":       f("/fonts/AdventPro-VariableFont_wdth,wght.ttf"),
  Comfortaa:          f("/fonts/Comfortaa-VariableFont_wght.ttf"),
  "Sofia Sans Condensed": f("/fonts/SofiaSansCondensed-VariableFont_wght.ttf"),
  // Handwriting / Script
  Alexander:          f("/fonts/Alexander.ttf"),
  Miama:              f("/fonts/Miama.ttf"),
  Mynerve:            f("/fonts/Mynerve-Regular.ttf"),
  Phorssa:            f("/fonts/Phorssa.ttf"),
  Mansalva:           f("/fonts/Mansalva-Regular.ttf"),
  "Segoe Print":      f("/fonts/segoepr.ttf",         "/fonts/segoeprb.ttf"),
  "Segoe Script":     f("/fonts/segoesc.ttf",         "/fonts/segoescb.ttf"),
  // Display / Decorative
  "5 Years Old":      f("/fonts/AC-5yearsold_unicode.ttf"),
  "After Diet":       f("/fonts/AC-AfterDiet_Unicode.ttf"),
  "Angry Joe":        f("/fonts/AC-AngryJoe.ttf"),
  Around:             f("/fonts/AC-Around_unicode.ttf"),
  "Bad Kitty":        f("/fonts/AC-BadKitty.ttf"),
  "Big In Japan":     f("/fonts/AC-BigInJapan.ttf"),
  Nixie:              f("/fonts/AC-Nixie.ttf"),
  Arima:              f("/fonts/Arima-VariableFont_wght.ttf"),
  Llawysgrifen:       f("/fonts/Llawysgrifen.ttf"),
  Margot:             f("/fonts/Margot Bold.ttf"),
  "Margot SC":        f("/fonts/Margot Small Capitals.ttf"),
  "Margot Xtrafette": f("/fonts/Margot Xtrafette.ttf"),
  "Romance Fatal":    f("/fonts/RomanceFatalW1G.ttf"),
  "Zen Kurenaido":    f("/fonts/ZenKurenaido-Regular.ttf"),
  "Zen Maru Gothic":  f("/fonts/ZenMaruGothic-Regular.ttf", "/fonts/ZenMaruGothic-Bold.ttf"),
};

// Dynamic font map loaded from API (for uploaded fonts not in FONT_MAP)
let dynamicFontMap: Record<string, { regular: string; bold: string }> | null = null;

async function loadDynamicFontMap() {
  if (dynamicFontMap) return;
  try {
    const res = await fetch("/api/fonts");
    const fonts: { name: string; regular: string; bold: string | null }[] = await res.json();
    dynamicFontMap = {};
    for (const f of fonts) {
      if (f.regular) {
        dynamicFontMap[f.name] = { regular: f.regular, bold: f.bold || f.regular };
      }
    }
  } catch {
    dynamicFontMap = {};
  }
}

// Cache loaded fonts
const fontCache = new Map<string, opentype.Font>();

async function loadFont(url: string): Promise<opentype.Font> {
  const cached = fontCache.get(url);
  if (cached) return cached;

  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  const font = opentype.parse(buffer);
  fontCache.set(url, font);
  return font;
}

/** Preload the most common fonts and dynamic font map (call on editor mount) */
export async function preloadFonts(): Promise<void> {
  // Load the dynamic font map for uploaded fonts
  await loadDynamicFontMap();
  // Preload the default/common fonts, others load on demand
  const commonFonts = ["Inter", "Arial", "Roboto"];
  const urls = new Set<string>();
  for (const name of commonFonts) {
    const entry = FONT_MAP[name];
    if (entry) {
      urls.add(entry.regular);
      urls.add(entry.bold);
    }
  }
  await Promise.all([...urls].map((url) => loadFont(url).catch(() => {})));
}

function getFontUrl(fontFamily: string, isBold: boolean): string {
  // Clean up font family name (remove quotes, whitespace)
  const clean = fontFamily.replace(/['"]/g, "").trim();
  const entry = FONT_MAP[clean] || dynamicFontMap?.[clean] || FONT_MAP["Arial"];
  return isBold ? entry.bold : entry.regular;
}

/**
 * Convert all <text> elements in an SVG string to <path> outlines.
 * Uses opentype.js to generate glyph paths from font files.
 */
export async function convertSvgTextToOutlines(svgString: string): Promise<string> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, "image/svg+xml");

  const textElements = Array.from(doc.querySelectorAll("text"));

  for (const textEl of textElements) {
    try {
      const fontFamily = textEl.getAttribute("font-family") || "Arial";
      const fontSize = parseFloat(textEl.getAttribute("font-size") || "16");
      const fontWeight = textEl.getAttribute("font-weight") || "normal";
      const textAnchor = textEl.getAttribute("text-anchor") || "start";

      // Extract fill from style attribute or direct attribute
      let fill = textEl.getAttribute("fill") || "#000000";
      const styleAttr = textEl.getAttribute("style") || "";
      const fillMatch = styleAttr.match(/fill:\s*([^;]+)/);
      if (fillMatch) fill = fillMatch[1].trim();

      // Extract letter-spacing if present
      let letterSpacing = 0;
      const lsMatch = styleAttr.match(/letter-spacing:\s*([\d.]+)px/);
      if (lsMatch) letterSpacing = parseFloat(lsMatch[1]);

      const isBold = fontWeight === "bold" || Number(fontWeight) >= 700;

      let font: opentype.Font;
      try {
        font = await loadFont(getFontUrl(fontFamily, isBold));
      } catch {
        font = await loadFont(getFontUrl("Arial", isBold));
      }

      // Collect tspans (or direct text content)
      const tspans = textEl.querySelectorAll("tspan");
      const allCommands: opentype.PathCommand[] = [];

      if (tspans.length > 0) {
        for (const tspan of tspans) {
          const x = parseFloat(tspan.getAttribute("x") || "0");
          const y = parseFloat(tspan.getAttribute("y") || "0");
          const text = tspan.textContent || "";
          if (!text) continue;

          // Per-tspan style overrides (Fabric.js emits per-character styles as tspan inline styles)
          const spanStyle = tspan.getAttribute("style") || "";

          // Per-tspan font override
          let spanFont = font;
          const spanFontMatch = spanStyle.match(/font-family:\s*['"]?([^;'"]+?)['"]?\s*[;$]/);
          const spanWeightMatch = spanStyle.match(/font-weight:\s*(\w+)/);
          if (spanFontMatch) {
            const spanFontFamily = spanFontMatch[1].trim();
            const spanIsBold = spanWeightMatch
              ? spanWeightMatch[1] === "bold" || Number(spanWeightMatch[1]) >= 700
              : isBold;
            try {
              spanFont = await loadFont(getFontUrl(spanFontFamily, spanIsBold));
            } catch {
              // Fall back to text-level font
            }
          }

          // Per-tspan font-size override
          let spanFontSize = fontSize;
          const spanSizeMatch = spanStyle.match(/font-size:\s*([\d.]+)px/);
          if (spanSizeMatch) spanFontSize = parseFloat(spanSizeMatch[1]);

          // Per-tspan letter-spacing override
          let spanLS = letterSpacing;
          const spanLsMatch = spanStyle.match(/letter-spacing:\s*([\d.]+)px/);
          if (spanLsMatch) spanLS = parseFloat(spanLsMatch[1]);

          renderTextToCommands(spanFont, text, x, y, spanFontSize, textAnchor, spanLS, allCommands);
        }
      } else {
        // Direct text content (no tspan)
        const text = textEl.textContent || "";
        if (text) {
          const x = parseFloat(textEl.getAttribute("x") || "0");
          const y = parseFloat(textEl.getAttribute("y") || "0");
          renderTextToCommands(font, text, x, y, fontSize, textAnchor, letterSpacing, allCommands);
        }
      }

      if (allCommands.length === 0) continue;

      // Create combined path
      const combinedPath = new opentype.Path();
      combinedPath.commands = allCommands;
      const pathData = combinedPath.toPathData(2);

      // Create <path> element to replace <text>
      const pathEl = doc.createElementNS("http://www.w3.org/2000/svg", "path");
      pathEl.setAttribute("d", pathData);
      pathEl.setAttribute("fill", fill);

      // Copy over the style attribute but remove font-related properties
      if (styleAttr) {
        const cleanedStyle = styleAttr
          .replace(/font-[^;]+;?\s*/g, "")
          .replace(/letter-spacing[^;]+;?\s*/g, "")
          .replace(/white-space[^;]+;?\s*/g, "")
          .trim();
        if (cleanedStyle) pathEl.setAttribute("style", cleanedStyle);
      }

      textEl.parentNode?.replaceChild(pathEl, textEl);
    } catch (err) {
      console.warn("Failed to convert text to outline:", err);
      // Leave the <text> element as-is
    }
  }

  // Convert stroked shapes to filled outlines
  convertStrokesToFills(doc);

  return new XMLSerializer().serializeToString(doc);
}

/**
 * Convert stroked shapes (circle, ellipse, rect, line, path) to filled paths.
 * This removes stroke dependency so the SVG renders correctly without stroke expansion in Illustrator.
 */
function convertStrokesToFills(doc: Document): void {
  const NS = "http://www.w3.org/2000/svg";

  // Process circles
  for (const el of Array.from(doc.querySelectorAll("circle"))) {
    const stroke = getStroke(el);
    if (!stroke) continue;
    const cx = num(el, "cx"), cy = num(el, "cy"), r = num(el, "r");
    const sw = stroke.width;
    const outer = r + sw / 2, inner = r - sw / 2;
    // Ring path: outer circle CW + inner circle CCW
    const d = inner > 0
      ? `M${cx-outer},${cy} A${outer},${outer} 0 1,1 ${cx+outer},${cy} A${outer},${outer} 0 1,1 ${cx-outer},${cy} Z ` +
        `M${cx-inner},${cy} A${inner},${inner} 0 1,0 ${cx+inner},${cy} A${inner},${inner} 0 1,0 ${cx-inner},${cy} Z`
      : `M${cx-outer},${cy} A${outer},${outer} 0 1,1 ${cx+outer},${cy} A${outer},${outer} 0 1,1 ${cx-outer},${cy} Z`;
    replaceWithPath(doc, NS, el, d, stroke.color, el.getAttribute("fill"));
  }

  // Process ellipses
  for (const el of Array.from(doc.querySelectorAll("ellipse"))) {
    const stroke = getStroke(el);
    if (!stroke) continue;
    const cx = num(el, "cx"), cy = num(el, "cy"), rx = num(el, "rx"), ry = num(el, "ry");
    const sw = stroke.width;
    const orx = rx + sw / 2, ory = ry + sw / 2;
    const irx = rx - sw / 2, iry = ry - sw / 2;
    const d = irx > 0 && iry > 0
      ? `M${cx-orx},${cy} A${orx},${ory} 0 1,1 ${cx+orx},${cy} A${orx},${ory} 0 1,1 ${cx-orx},${cy} Z ` +
        `M${cx-irx},${cy} A${irx},${iry} 0 1,0 ${cx+irx},${cy} A${irx},${iry} 0 1,0 ${cx-irx},${cy} Z`
      : `M${cx-orx},${cy} A${orx},${ory} 0 1,1 ${cx+orx},${cy} A${orx},${ory} 0 1,1 ${cx-orx},${cy} Z`;
    replaceWithPath(doc, NS, el, d, stroke.color, el.getAttribute("fill"));
  }

  // Process rects
  for (const el of Array.from(doc.querySelectorAll("rect"))) {
    const stroke = getStroke(el);
    if (!stroke) continue;
    const x = num(el, "x"), y = num(el, "y"), w = num(el, "width"), h = num(el, "height");
    const sw = stroke.width;
    const ox = x - sw / 2, oy = y - sw / 2, ow = w + sw, oh = h + sw;
    const ix = x + sw / 2, iy = y + sw / 2, iw = w - sw, ih = h - sw;
    const outer = `M${ox},${oy} h${ow} v${oh} h${-ow} Z`;
    const inner = iw > 0 && ih > 0 ? ` M${ix},${iy} h${iw} v${ih} h${-iw} Z` : "";
    replaceWithPath(doc, NS, el, outer + inner, stroke.color, el.getAttribute("fill"));
  }

  // Process lines
  for (const el of Array.from(doc.querySelectorAll("line"))) {
    const stroke = getStroke(el);
    if (!stroke) continue;
    const x1 = num(el, "x1"), y1 = num(el, "y1"), x2 = num(el, "x2"), y2 = num(el, "y2");
    const sw = stroke.width;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = (-dy / len) * sw / 2, ny = (dx / len) * sw / 2;
    const d = `M${x1+nx},${y1+ny} L${x2+nx},${y2+ny} L${x2-nx},${y2-ny} L${x1-nx},${y1-ny} Z`;
    replaceWithPath(doc, NS, el, d, stroke.color, null);
  }
}

function getStroke(el: Element): { color: string; width: number } | null {
  const style = el.getAttribute("style") || "";
  let color = el.getAttribute("stroke") || "";
  let widthStr = el.getAttribute("stroke-width") || "";

  // Check style attribute overrides
  const strokeMatch = style.match(/(?:^|;)\s*stroke:\s*([^;]+)/);
  if (strokeMatch) color = strokeMatch[1].trim();
  const swMatch = style.match(/stroke-width:\s*([^;]+)/);
  if (swMatch) widthStr = swMatch[1].trim();

  if (!color || color === "none" || color === "transparent") return null;
  const width = parseFloat(widthStr) || 1;
  return { color, width };
}

function num(el: Element, attr: string): number {
  return parseFloat(el.getAttribute(attr) || "0");
}

function replaceWithPath(doc: Document, NS: string, el: Element, d: string, strokeColor: string, existingFill: string | null): void {
  const g = doc.createElementNS(NS, "g");

  // If element had a fill, add it as a separate filled shape first
  if (existingFill && existingFill !== "none" && existingFill !== "transparent") {
    const fillPath = doc.createElementNS(NS, "path");
    // Reuse outer shape only for fill
    const outerOnly = d.split(" Z")[0] + " Z";
    fillPath.setAttribute("d", outerOnly);
    fillPath.setAttribute("fill", existingFill);
    g.appendChild(fillPath);
  }

  // Add stroke-as-fill path
  const strokePath = doc.createElementNS(NS, "path");
  strokePath.setAttribute("d", d);
  strokePath.setAttribute("fill", strokeColor);
  strokePath.setAttribute("fill-rule", "evenodd");
  g.appendChild(strokePath);

  // Copy transform if present
  const transform = el.getAttribute("transform");
  if (transform) g.setAttribute("transform", transform);

  el.parentNode?.replaceChild(g, el);
}

/**
 * Render text into opentype path commands at the given position,
 * accounting for text-anchor alignment and letter-spacing.
 */
function renderTextToCommands(
  font: opentype.Font,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  textAnchor: string,
  letterSpacing: number,
  outCommands: opentype.PathCommand[]
): void {
  // Calculate text width for alignment
  let textWidth = font.getAdvanceWidth(text, fontSize);
  if (letterSpacing && text.length > 1) {
    textWidth += letterSpacing * (text.length - 1);
  }

  // Adjust X for text-anchor
  let drawX = x;
  if (textAnchor === "middle") {
    drawX = x - textWidth / 2;
  } else if (textAnchor === "end") {
    drawX = x - textWidth;
  }

  if (letterSpacing && text.length > 0) {
    // Render character by character with spacing
    let cx = drawX;
    for (let i = 0; i < text.length; i++) {
      const glyph = font.charToGlyph(text[i]);
      const glyphPath = glyph.getPath(cx, y, fontSize);
      outCommands.push(...glyphPath.commands);
      cx += ((glyph.advanceWidth || 0) / font.unitsPerEm) * fontSize + letterSpacing;
    }
  } else {
    const path = font.getPath(text, drawX, y, fontSize);
    outCommands.push(...path.commands);
  }
}
