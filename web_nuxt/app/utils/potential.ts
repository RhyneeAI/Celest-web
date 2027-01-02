/**
 * The steps of the Potential badge: its colour, and its stars from 12.00 on. The limits are the ones
 * the game client uses; 13.50 with four stars is the step that the Celest client adds.
 */
const TIERS: [from: number, color: string, dark: string, stars: number][] = [
  [13.5, '#ff6fae', '#7d1145', 4],
  [13, '#f04a92', '#6b0f3e', 3],
  [12.5, '#ec1f84', '#4f0d3e', 2],
  [12, '#dc0f55', '#3f0f38', 1],
  [11, '#d4102f', '#351330', 0],
  [10, '#a21fd6', '#2e1640', 0],
  [7, '#8d55b0', '#2b2140', 0],
  [3.5, '#46a024', '#1e2a2a', 0],
  [0, '#2b9bb0', '#1f2540', 0],
];

export function potentialTier(potential: number) {
  const [, color, dark, stars] = TIERS.find(([from]) => potential >= from) ?? TIERS.at(-1)!;
  return { color, dark, stars };
}
