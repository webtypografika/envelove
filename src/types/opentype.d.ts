declare module "opentype.js" {
  namespace opentype {
    interface PathCommand {
      type: string;
      x?: number;
      y?: number;
      x1?: number;
      y1?: number;
      x2?: number;
      y2?: number;
    }

    class Path {
      commands: PathCommand[];
      toPathData(decimalPlaces?: number): string;
      toSVG(decimalPlaces?: number): string;
    }

    interface Glyph {
      advanceWidth: number;
      getPath(x: number, y: number, fontSize: number): Path;
      getBoundingBox(): { x1: number; y1: number; x2: number; y2: number };
    }

    class Font {
      unitsPerEm: number;
      ascender: number;
      descender: number;
      charToGlyph(char: string): Glyph;
      stringToGlyphs(str: string): Glyph[];
      getPath(text: string, x: number, y: number, fontSize: number, options?: Record<string, unknown>): Path;
      getKerningValue(leftGlyph: Glyph, rightGlyph: Glyph): number;
      getAdvanceWidth(text: string, fontSize: number, options?: Record<string, unknown>): number;
    }

    function load(url: string, callback: (err: Error | null, font?: Font) => void): void;
    function parse(buffer: ArrayBuffer): Font;
  }

  export default opentype;
}
