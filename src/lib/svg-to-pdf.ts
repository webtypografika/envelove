import { JSDOM } from "jsdom";
import { jsPDF } from "jspdf";
import "svg2pdf.js";

/**
 * Convert an outlined SVG string to a PDF buffer (server-side).
 * Uses jsdom for DOM parsing since Node.js has no DOMParser.
 */
export async function svgToPdfBuffer(svgString: string): Promise<Buffer> {
  // Parse SVG using jsdom
  const dom = new JSDOM(svgString, { contentType: "image/svg+xml" });
  const svgEl = dom.window.document.documentElement;

  // Extract dimensions from viewBox or width/height attributes
  const vb = svgEl.getAttribute("viewBox")?.split(/[\s,]+/).map(Number);
  const w = parseFloat(svgEl.getAttribute("width") || "") || vb?.[2] || 200;
  const h = parseFloat(svgEl.getAttribute("height") || "") || vb?.[3] || 200;

  // Create PDF matching SVG dimensions
  const pdf = new jsPDF({
    orientation: w > h ? "landscape" : "portrait",
    unit: "px",
    format: [w, h],
  });

  // Render SVG into PDF (svg2pdf.js adds .svg() method to jsPDF)
  await pdf.svg(svgEl as unknown as Element, { x: 0, y: 0, width: w, height: h });

  // Return as Node.js Buffer
  const arrayBuffer = pdf.output("arraybuffer");
  return Buffer.from(arrayBuffer);
}
