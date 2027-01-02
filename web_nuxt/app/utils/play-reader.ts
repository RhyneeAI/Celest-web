import { modifier, CLEAR_BONUS, type Lamp } from './arcaea-rating.ts';
import type { Box, Line } from './ocr.ts';
import { foldText } from './search.ts';

/** Turns lines of text from a picture into plays: which song, which score, which clear. */

export interface ReaderSong {
  slug: string;
  title: string;
  artist: string;
  charts: { difficulty: string; level: string; constant: number | null }[];
}

export interface ReadPlay {
  /** The title as it was read, also when no song fits. */
  title: string;
  song: ReaderSong | null;
  difficulty: string | null;
  score: number;
  lamp: Lamp | null;
  /** Printed on an official Best 50 only. */
  rating: number | null;
}

/** `09'900'167`, whatever the apostrophes were read as. */
export function readScore(text: string): number | null {
  const digits = text.replace(/[oO]/g, '0').match(/(?<!\d)([01]?\d)\D{0,2}(\d{3})\D{0,2}(\d{3})(?!\d)/);
  if (!digits || /[a-z]/i.test(text.replace(/[oO]/g, ''))) return null;
  const score = Number(digits[1]! + digits[2]! + digits[3]!);
  return score <= 10_010_000 ? score : null;
}

const letters = (text: string) => foldText(text).replace(/[^\p{L}\p{N}]/gu, '');

/** How many letters have to change to get from one text to the other. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]!;
}

/** From 0 to 1. Long titles are cut off on a Best 50, so there the start is enough. */
export function likeness(read: string, title: string, cut = false): number {
  const a = letters(read);
  let b = letters(title);
  if (!a || !b) return read.trim() && read.trim() === title.trim() ? 1 : 0;
  if (cut && a.length >= 8 && b.length > a.length) b = b.slice(0, a.length);
  return 1 - distance(a, b) / Math.max(a.length, b.length);
}

// ---------------------------------------------------------------------------------------------
// The official Best 50: always 1800 x 3208 with 5 x 10 cards, so every text is at a known place.

export const SHEET = { width: 1800, height: 3208 };
const PITCH = { x: 334.3, y: 272 };
const FIELDS: Record<'score' | 'title' | 'rating' | 'level' | 'lamp', Box> = {
  score: { x: 190, y: 513, width: 142, height: 33 },
  title: { x: 97, y: 547, width: 232, height: 33 },
  rating: { x: 100, y: 437, width: 72, height: 31 },
  level: { x: 336, y: 344, width: 50, height: 36 },
  lamp: { x: 338, y: 520, width: 44, height: 42 },
};

export const isSheet = (width: number, height: number) => width >= 900 && Math.abs(width / height / (SHEET.width / SHEET.height) - 1) < 0.01;

/** Where to read on card `i` (from 0), for an image that is `scale` times the official size. */
export function cardFields(i: number, scale: number) {
  const x = (i % 5) * PITCH.x;
  const y = Math.floor(i / 5) * PITCH.y;
  return Object.entries(FIELDS).map(([name, f]) => ({ name, x: (f.x + x) * scale, y: (f.y + y) * scale, width: f.width * scale, height: f.height * scale }));
}

/** Only three letters are printed: every kind of clear is a C. */
const SHEET_LAMPS: Record<string, Lamp> = { C: 'normal_clear', F: 'full_recall', P: 'pure_memory' };

export function readCard(text: Record<string, string>, songs: ReaderSong[]): ReadPlay | null {
  const score = readScore(text.score ?? '');
  if (score === null) return null;
  const printed = text.rating?.match(/(\d{1,2})\D?(\d{3})/);
  const rating = printed ? Number(`${printed[1]}.${printed[2]}`) : null;
  const level = text.level?.match(/\d{1,2}\+?/)?.[0];

  let best: { song: ReaderSong; difficulty: string; points: number } | null = null;
  for (const song of songs) {
    const like = likeness(text.title ?? '', song.title, true);
    if (like < 0.6) continue;
    for (const c of song.charts) {
      // The printed rating gives the constant away, which settles the difficulty and songs with similar names.
      const off = rating !== null && c.constant ? Math.abs(c.constant + modifier(score) + CLEAR_BONUS - rating) : 1;
      const points = like + (off < 0.06 ? 0.5 : 0) + (c.level === level ? 0.2 : 0);
      if (!best || points > best.points) best = { song, difficulty: c.difficulty, points };
    }
  }
  return {
    title: text.title ?? '',
    song: best?.song ?? null,
    difficulty: best?.difficulty ?? null,
    score,
    lamp: score >= 10_000_000 ? 'pure_memory' : SHEET_LAMPS[(text.lamp ?? '').trim()[0]?.toUpperCase() ?? ''] ?? null,
    rating,
  };
}

// ---------------------------------------------------------------------------------------------
// A screenshot of the game: the result of a play, or the song list. Found by its words, not by place.

const LAMP_WORDS: [Lamp, string][] = [
  ['pure_memory', 'purememory'],
  ['full_recall', 'fullrecall'],
  ['hard_clear', 'hardclear'],
  ['easy_clear', 'easyclear'],
  ['normal_clear', 'trackcomplete'],
  ['lost', 'tracklost'],
];
const DIFFICULTY_WORDS = { past: 'PST', present: 'PRS', future: 'FTR', beyond: 'BYD', eternal: 'ETR', inscribed: 'INS', dream: 'DRM', stella: 'STL', galaxy: 'GLX' } as const;

export function readScreenshot(lines: Line[], songs: ReaderSong[]): ReadPlay | null {
  // The score of this play is the largest one. The best score and friends are printed smaller.
  const scores = lines.flatMap((line) => {
    const score = readScore(line.text);
    return score === null ? [] : [{ score, size: line.height }];
  }).sort((a, b) => b.size - a.size);
  if (!scores.length) return null;
  const score = scores[0]!.score;

  // Every line could be the title. A large one that fits, with its artist in the picture, wins.
  const tallest = Math.max(...lines.map((l) => l.height));
  let best: { song: ReaderSong; points: number; title: string } | null = null;
  const artists = new Map<string, number>();
  const artistSeen = (artist: string) => {
    if (!artists.has(artist)) artists.set(artist, Math.max(0, ...lines.map((l) => likeness(l.text, artist))));
    return artists.get(artist)!;
  };
  for (const line of lines) {
    if (readScore(line.text) !== null) continue;
    for (const song of songs) {
      const like = likeness(line.text, song.title);
      if (like < 0.72) continue;
      const artist = artistSeen(song.artist);
      const points = like + (artist > 0.7 ? 0.5 * artist : 0) + 0.3 * (line.height / tallest);
      if (!best || points > best.points) best = { song, points, title: line.text };
    }
  }

  const words = lines.map((l) => ({ ...l, word: letters(l.text) }));
  const lamp = LAMP_WORDS.find(([, word]) => words.some((l) => l.word.length > 5 && likeness(l.word, word) > 0.8))?.[0] ?? null;

  // The result screen prints "Future 11". The song list prints all of them, and then none is certain.
  const charts = best?.song.charts ?? [];
  const named = words.flatMap((l) => {
    const match = l.word.match(/^(past|present|future|beyond|eternal|inscribed|dream|stella|galaxy)(\d{0,2})/);
    return match ? [DIFFICULTY_WORDS[match[1] as keyof typeof DIFFICULTY_WORDS]] : [];
  });
  const only = new Set(named).size === 1 ? named[0]! : null;

  return {
    title: best?.title ?? '',
    song: best?.song ?? null,
    difficulty: charts.find((c) => c.difficulty === only)?.difficulty ?? null,
    score,
    lamp: score >= 10_000_000 ? 'pure_memory' : lamp,
    rating: null,
  };
}
