import { defineEventHandler, setHeader } from 'h3';
import { gameApi } from '../../utils/game-api.ts';
import { getPlayerId } from '../../utils/player-session.ts';

/** Who is signed in. `player` is null for a guest. */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const id = getPlayerId(event);
    if (!id) return { player: null };

    const { player } = await gameApi<{ player: any }>('GET', `/web/players/lookup?identifier=${id}`);
    // The lookup also matches names, and a name may be all digits.
    if (player?.user_id !== id) return { player: null };
    return { player: { name: player.name as string, ratingPtt: Number(player.rating_ptt) || 0 } };
});
