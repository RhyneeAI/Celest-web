/** True while a chart preview plays. The player in the header is quiet until the preview is closed. */
export const useMusicHold = () => useState<boolean>('music-hold', () => false);

/** Raise it after the music preferences changed, and the player starts the new playlist. */
export const useMusicChange = () => useState<number>('music-change', () => 0);
