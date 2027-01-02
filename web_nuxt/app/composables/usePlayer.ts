export interface SignedInPlayer {
  name: string;
  icon: string | null;
  /** Load the chart preview as soon as the page of a song opens. */
  autoPreview: boolean;
}

/** The signed-in player, or null for a guest. Filled by `plugins/player.server.ts`. */
export const usePlayer = () => useState<SignedInPlayer | null>('player', () => null);

/** Asks the server again. Call it after signing in or out and after a profile change. */
export async function refreshPlayer(): Promise<SignedInPlayer | null> {
  const state = usePlayer();
  const { player } = await useRequestFetch()<{ player: SignedInPlayer | null }>('/api/account/me');
  return (state.value = player);
}
