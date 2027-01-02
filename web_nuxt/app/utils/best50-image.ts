import { formatScore, type Lamp } from './arcaea-rating';
import { formatCount } from './count';
import type { DifficultyCode } from './difficulty';
import { potentialTier } from './potential';
import type { PlayerScoreItem } from '../types/leaderboard';

export interface Best50Data {
  name: string;
  friendCode: string;
  potential: number;
  best10: number;
  best50: number;
  level?: number;
  exp?: number;
  art?: string | null;
  /** In order of rank. */
  plays: PlayerScoreItem[];
  firstRank: number;
}

const WIDTH = 1600;
const MARGIN = 48;
const HEADER = 380;
const COLUMNS = 5;
const GAP = 14;
const CARD_W = (WIDTH - 2 * MARGIN - (COLUMNS - 1) * GAP) / COLUMNS;
const CARD_H = 116;
const FOOTER = 72;

const TEXT = '#f5f8ff';
const MUTED = '#a4b1cf';
const FONT = '"Exo 2", "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif';

/** The colours of `tailwind.config.ts`, which a canvas cannot read. */
const DIFFICULTY: Record<DifficultyCode, string> = {
  PST: '#03a8e6', PRS: '#acff82', FTR: '#f768dd', DRM: '#b0a6ff', STL: '#e0a03c',
  BYD: '#e14763', GLX: '#b070ff', ETR: '#8975a8', INS: '#7474dc',
};

/** Only the two lamps worth showing off. */
const LAMP: Partial<Record<Lamp, [text: string, color: string]>> = {
  pure_memory: ['PM', '#7fe3f5'],
  full_recall: ['FR', '#f3a6ff'],
};

async function loadImage(src: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!src) return null;
  const image = new Image();
  image.src = src;
  // A missing picture leaves a gap in the image, nothing more.
  return image.decode().then(() => image, () => null);
}

/** Draws the poster. The preview on the page is the same picture as the file. */
export async function drawBest50(data: Best50Data): Promise<HTMLCanvasElement> {
  const rows = Math.ceil(data.plays.length / COLUMNS);
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEADER + rows * CARD_H + Math.max(0, rows - 1) * GAP + FOOTER;
  const ctx = canvas.getContext('2d')!;

  const [art, ...jackets] = await Promise.all([
    loadImage(data.art),
    ...data.plays.map((p) => loadImage(p.jacketUrl.replace('size=md', 'size=sm'))),
    ...['500', '600', '700'].map((weight) => document.fonts.load(`${weight} 20px "Exo 2"`).then(() => null, () => null)),
  ]);

  const text = (value: string, x: number, y: number, size: number, weight = 500, color = TEXT, maxWidth = Infinity) => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    let shown = value;
    if (ctx.measureText(shown).width > maxWidth) {
      const letters = [...value];
      while (letters.length && ctx.measureText(`${letters.join('').trimEnd()}…`).width > maxWidth) letters.pop();
      shown = `${letters.join('').trimEnd()}…`;
    }
    ctx.fillText(shown, x, y);
    return ctx.measureText(shown).width;
  };
  const diamond = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
  };

  ctx.fillStyle = '#090d1e';
  ctx.fillRect(0, 0, WIDTH, canvas.height);

  // Header: the partner on the right, cut off below the waist.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, WIDTH, HEADER - 32);
  ctx.clip();
  ctx.fillStyle = '#111a36';
  ctx.fillRect(0, 0, WIDTH, HEADER);
  ctx.lineWidth = 2;
  for (const [r, alpha] of [[190, 0.2], [270, 0.12], [360, 0.07]] as const) {
    diamond(1250, 190, r);
    if (r === 190) {
      ctx.fillStyle = 'rgba(32, 62, 108, 0.7)';
      ctx.fill();
    }
    ctx.strokeStyle = `rgba(255, 250, 250, ${alpha})`;
    ctx.stroke();
  }
  if (art) {
    // Wide figures are made smaller, so that they stay clear of the text on the left.
    const scale = Math.min(820 / art.naturalHeight, 620 / art.naturalWidth);
    const width = art.naturalWidth * scale;
    const height = art.naturalHeight * scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(art, 1250 - width / 2, 12, width, height);
  }
  ctx.restore();

  const tier = potentialTier(data.potential);
  const [dx, dy, dr] = [MARGIN + 104, 178, 104];
  const fill = ctx.createLinearGradient(0, dy - dr, 0, dy + dr);
  fill.addColorStop(0.25, tier.dark);
  fill.addColorStop(1, tier.color);
  const edge = ctx.createLinearGradient(0, dy - dr, 0, dy + dr);
  edge.addColorStop(0.35, TEXT);
  edge.addColorStop(0.7, tier.color);
  diamond(dx, dy, dr);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.textAlign = 'center';
  text(data.potential.toFixed(3), dx, dy + 16, 46, 700);
  if (tier.stars) text('★'.repeat(tier.stars), dx, dy + 50, tier.stars > 3 ? 20 : 24, 500);
  ctx.textAlign = 'left';

  const left = dx + dr + 40;
  text(data.name, left, 142, 64, 700, TEXT, 980 - left);
  const line = [data.level && `Lv. ${data.level}`, data.exp && `${formatCount(data.exp)} EXP`, data.friendCode].filter(Boolean).join('   ·   ');
  text(line, left + 2, 186, 24, 500, MUTED, 980 - left);
  let x = left + 2;
  for (const [label, value] of [['Best 10 average', data.best10], ['Best 50 average', data.best50]] as const) {
    text(label, x, 240, 19, 500, MUTED);
    text(value.toFixed(3), x, 276, 34, 700);
    x += 210;
  }

  // The plays, left to right.
  data.plays.forEach((play, i) => {
    const cardX = MARGIN + (i % COLUMNS) * (CARD_W + GAP);
    const cardY = HEADER + Math.floor(i / COLUMNS) * (CARD_H + GAP);
    const color = DIFFICULTY[play.difficulty as DifficultyCode] ?? MUTED;

    ctx.fillStyle = '#141d3a';
    ctx.fillRect(cardX, cardY, CARD_W, CARD_H);
    const jacket = jackets[i];
    if (jacket) ctx.drawImage(jacket, cardX, cardY, CARD_H, CARD_H);
    ctx.fillStyle = 'rgba(9, 13, 30, 0.85)';
    ctx.fillRect(cardX, cardY, 42, 26);
    ctx.textAlign = 'center';
    text(`#${data.firstRank + i}`, cardX + 21, cardY + 19, 17, 700);
    ctx.textAlign = 'left';

    const inner = cardX + CARD_H + 12;
    const space = CARD_W - CARD_H - 22;
    text(play.songTitle, inner, cardY + 26, 18, 600, TEXT, space);
    const code = text(play.difficulty, inner, cardY + 48, 16, 700, color);
    text(play.constant.toFixed(1), inner + code + 6, cardY + 48, 16, 500, MUTED);
    text(formatScore(play.score), inner, cardY + 77, 23, 600);
    text(play.recalculatedRating.toFixed(3), inner, cardY + 102, 18, 600, '#ffd76a');
    ctx.textAlign = 'right';
    const [lamp, lampColor] = LAMP[play.lamp] ?? [];
    text(lamp === 'PM' ? 'PM' : play.grade, cardX + CARD_W - 10, cardY + 103, 21, 700, lampColor ?? TEXT);
    if (lamp === 'FR') text('FR', cardX + CARD_W - 10, cardY + 48, 16, 700, lampColor);
    ctx.textAlign = 'left';
  });

  const bottom = canvas.height - 27;
  text('Celest', MARGIN, bottom, 22, 700);
  text('Community server, not affiliated with lowiro', MARGIN + 84, bottom, 18, 500, MUTED);
  ctx.textAlign = 'right';
  text(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), WIDTH - MARGIN, bottom, 18, 500, MUTED);
  return canvas;
}
