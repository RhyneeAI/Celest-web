/** The colours of the Potential badge, and from 11.00 on its stars, like in the game. */
const TIERS: [from: number, light: string, dark: string, stars: number][] = [
  [13, '#c2355f', '#4b1030', 3],
  [12, '#b02c5c', '#4b1030', 2],
  [11, '#a3285a', '#45102f', 1],
  [10, '#9c2f4f', '#47132a', 0],
  [7, '#7b4bab', '#33205a', 0],
  [3.5, '#33895f', '#12412f', 0],
  [0, '#2c7cae', '#12385a', 0],
];

export function potentialTier(potential: number) {
  const [, light, dark, stars] = TIERS.find(([from]) => potential >= from) ?? TIERS.at(-1)!;
  return { light, dark, stars };
}
