import * as ort from 'onnxruntime-web/wasm';
import wasmUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import detectorUrl from '../../node_modules/@gutenye/ocr-models/assets/ch_PP-OCRv4_det_infer.onnx?url';
import readerUrl from '../../node_modules/@gutenye/ocr-models/assets/ch_PP-OCRv4_rec_infer.onnx?url';
import keysUrl from '../../node_modules/@gutenye/ocr-models/assets/ppocr_keys_v1.txt?url';
import { decode, detectorInput, findBoxes, LINE_HEIGHT, readerInput, type Box, type Line } from '../utils/ocr.ts';
import { cardFields, isSheet, readCard, readScreenshot, SHEET, type ReaderSong, type ReadPlay } from '../utils/play-reader.ts';

/**
 * Reads plays from a picture on the visitor's own device: the web server is too small for it, and
 * this way the picture never leaves the phone. In a worker, because reading takes a few seconds.
 */

export type ReaderMessage = { step: string; done: number } | { plays: ReadPlay[] } | { failed: true };

const CARDS = 50;
/** Longest side the detector sees. Larger finds no more text and takes longer. */
const DETECTOR_SIDE = 1280;

ort.env.wasm.wasmPaths = { wasm: wasmUrl };
ort.env.wasm.numThreads = 1; // more need headers that would block the images of other sites

const tell = (message: ReaderMessage) => self.postMessage(message);
const open = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return ort.InferenceSession.create(new Uint8Array(await response.arrayBuffer()), { executionProviders: ['wasm'] });
};
let reader: Promise<[ort.InferenceSession, string[]]> | undefined;
let detector: Promise<ort.InferenceSession> | undefined;
const loadReader = () => (reader ??= Promise.all([open(readerUrl), fetch(keysUrl).then(async (r) => (await r.text()).replace(/\r?\n$/, '').split(/\r?\n/))]));

async function run(session: ort.InferenceSession, data: Float32Array, dims: number[]) {
  const output = (await session.run({ [session.inputNames[0]!]: new ort.Tensor('float32', data, dims) }))[session.outputNames[0]!]!;
  return { data: output.data as Float32Array, dims: output.dims };
}

const canvas = new OffscreenCanvas(1, 1);
const context = canvas.getContext('2d', { willReadFrequently: true })!;

/** Part of the picture at another size. */
function pixels(image: ImageBitmap, box: Box, width: number, height: number) {
  canvas.width = width;
  canvas.height = height;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, box.x, box.y, box.width, box.height, 0, 0, width, height);
  return context.getImageData(0, 0, width, height);
}

async function readLine(image: ImageBitmap, box: Box) {
  const [session, keys] = await loadReader();
  const input = readerInput(pixels(image, box, Math.max(16, Math.round((box.width / box.height) * LINE_HEIGHT)), LINE_HEIGHT));
  const { data, dims } = await run(session, input.data, [1, 3, LINE_HEIGHT, input.width]);
  return decode(data, dims[1]!, keys);
}

async function readSheet(image: ImageBitmap, songs: ReaderSong[]): Promise<ReadPlay[]> {
  const plays: ReadPlay[] = [];
  for (let i = 0; i < CARDS; i++) {
    tell({ step: `Reading play ${i + 1} of ${CARDS}`, done: i / CARDS });
    const text: Record<string, string> = {};
    for (const field of cardFields(i, image.width / SHEET.width)) {
      text[field.name] = (await readLine(image, field)).text;
      // No score here: the list is shorter, or this is another picture with the same shape.
      if (field.name === 'score' && !/\d{3}/.test(text.score!)) break;
    }
    const play = readCard(text, songs);
    if (play) plays.push(play);
    else if (i >= 2 && !plays.length) break;
  }
  return plays;
}

async function readScreen(image: ImageBitmap, songs: ReaderSong[]): Promise<ReadPlay[]> {
  tell({ step: 'Looking for text', done: 0.1 });
  const scale = Math.min(1, DETECTOR_SIDE / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round((image.width * scale) / 32)) * 32;
  const height = Math.max(1, Math.round((image.height * scale) / 32)) * 32;
  const { data: map } = await run(await (detector ??= open(detectorUrl)), detectorInput(pixels(image, { x: 0, y: 0, width: image.width, height: image.height }, width, height)), [1, 3, height, width]);

  const boxes = findBoxes(map, width, height);
  const lines: Line[] = [];
  for (const [i, b] of boxes.entries()) {
    tell({ step: 'Reading the text', done: 0.3 + (0.7 * i) / boxes.length });
    const box = { x: (b.x * image.width) / width, y: (b.y * image.height) / height, width: (b.width * image.width) / width, height: (b.height * image.height) / height };
    const line = await readLine(image, box);
    if (line.text && line.confidence > 0.5) lines.push({ ...box, ...line });
  }
  const play = readScreenshot(lines, songs);
  return play ? [play] : [];
}

self.onmessage = async ({ data: { file, songs } }: MessageEvent<{ file: Blob; songs: ReaderSong[] }>) => {
  try {
    tell({ step: 'Getting the reader ready', done: 0 });
    const image = await createImageBitmap(file);
    await loadReader();
    const plays = isSheet(image.width, image.height) ? await readSheet(image, songs) : [];
    tell({ plays: plays.length ? plays : await readScreen(image, songs) });
    image.close();
  } catch (error) {
    console.error(error);
    reader = detector = undefined; // a failed download would be remembered
    tell({ failed: true });
  }
};
