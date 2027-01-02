/**
 * The number work around the two PP-OCR models: what goes in, and what comes out.
 * No browser or model code here, so it also runs in Node for tests.
 *
 * Two models, because they answer different questions. The detector says *where* text is, one
 * probability per pixel. The recogniser reads *one line*, 48 pixels high.
 */

/** RGBA pixels, as `getImageData` gives them. */
export interface Pixels {
  data: Uint8ClampedArray | Uint8Array;
  width: number;
  height: number;
}

export interface Box { x: number; y: number; width: number; height: number }
export interface Line extends Box { text: string; confidence: number }

export const LINE_HEIGHT = 48;

/** The models were trained on OpenCV images, which store blue first. */
function planes({ data, width, height }: Pixels, mean: number[], std: number[], fullWidth = width): Float32Array {
  const out = new Float32Array(3 * height * fullWidth);
  for (let c = 0; c < 3; c++) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        out[(c * height + y) * fullWidth + x] = (data[(y * width + x) * 4 + 2 - c]! / 255 - mean[c]!) / std[c]!;
      }
    }
  }
  return out;
}

export const detectorInput = (image: Pixels) => planes(image, [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]);

/** A short line is padded, because the recogniser guesses wildly on a very narrow picture. */
export function readerInput(line: Pixels): { data: Float32Array; width: number } {
  const width = Math.max(line.width, 96);
  return { data: planes(line, [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], width), width };
}

/** Turns the probability map into boxes: every connected patch of likely text is one line. */
export function findBoxes(map: Float32Array, width: number, height: number): Box[] {
  const seen = new Uint8Array(width * height);
  const boxes: Box[] = [];
  const stack: number[] = [];
  for (let start = 0; start < map.length; start++) {
    if (seen[start] || map[start]! < 0.3) continue;
    let [left, right, top, bottom, area, sum] = [width, 0, height, 0, 0, 0];
    seen[start] = 1;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % width;
      const y = (i - x) / width;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      area++;
      sum += map[i]!;
      for (const [next, inside] of [[i - 1, x > 0], [i + 1, x < width - 1], [i - width, y > 0], [i + width, y < height - 1]] as const) {
        if (inside && !seen[next] && map[next]! >= 0.3) {
          seen[next] = 1;
          stack.push(next);
        }
      }
    }
    const [w, h] = [right - left + 1, bottom - top + 1];
    if (w < 4 || h < 4 || sum / area < 0.5) continue;
    // The model marks only the core of a line, on purpose, so that lines stay apart. Grow it back.
    const grow = (w * h * 1.7) / (2 * (w + h));
    const x = Math.max(0, left - grow);
    const y = Math.max(0, top - grow);
    boxes.push({ x, y, width: Math.min(width, right + 1 + grow) - x, height: Math.min(height, bottom + 1 + grow) - y });
  }
  return boxes;
}

/**
 * Reads the output of the recogniser: for every step to the right, one probability per character.
 * A character that spans several steps repeats, and "blank" (0) separates real doubles ("00").
 */
export function decode(output: Float32Array, steps: number, characters: string[]): { text: string; confidence: number } {
  const size = output.length / steps;
  let text = '';
  let sum = 0;
  let count = 0;
  let last = 0;
  for (let t = 0; t < steps; t++) {
    let best = 0;
    for (let i = 1; i < size; i++) if (output[t * size + i]! > output[t * size + best]!) best = i;
    if (best && best !== last) {
      text += characters[best - 1] ?? ' ';
      sum += output[t * size + best]!;
      count++;
    }
    last = best;
  }
  return { text: text.trim(), confidence: count ? sum / count : 0 };
}
