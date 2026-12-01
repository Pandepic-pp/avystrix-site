export type RingShape = {
  /** Centre of the letter, measured from the glyph origin (x) and baseline (y). */
  cx: number;
  cy: number;
  outerRx: number;
  outerRy: number;
  innerRx: number;
  innerRy: number;
};

/**
 * Draws the letter "o" on a hidden canvas and measures its outer edge and its hole.
 * Results are for a font size of 1px, so multiply by the real font size.
 */
export function measureO(fontFamily: string, fontWeight: string): RingShape | null {
  const size = 400;
  const originX = 100;
  const baseline = 450;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 600;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
  ctx.fillText("o", originX, baseline);
  const { data, width, height } = ctx.getImageData(0, 0, 600, 600);
  const ink = (x: number, y: number) => data[(y * width + x) * 4 + 3] > 127;

  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!ink(x, y)) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX <= minX) return null;

  const midX = Math.round((minX + maxX) / 2);
  const midY = Math.round((minY + maxY) / 2);
  const reach = (dx: number, dy: number) => {
    let n = 0;
    while (n < 300 && !ink(midX + dx * n, midY + dy * n)) n++;
    return n;
  };
  const innerRx = (reach(1, 0) + reach(-1, 0)) / 2;
  const innerRy = (reach(0, 1) + reach(0, -1)) / 2;
  if (innerRx < 2 || innerRy < 2) return null;

  return {
    cx: ((minX + maxX + 1) / 2 - originX) / size,
    cy: ((minY + maxY + 1) / 2 - baseline) / size,
    outerRx: (maxX - minX + 1) / 2 / size,
    outerRy: (maxY - minY + 1) / 2 / size,
    innerRx: innerRx / size,
    innerRy: innerRy / size,
  };
}
