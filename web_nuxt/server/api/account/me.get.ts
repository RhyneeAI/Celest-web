import { defineEventHandler, setHeader } from 'h3';
import { gameApi } from '../../utils/game-api.ts';
import { partnerIcon } from '../../utils/partners.ts';
import { getPlayerId } from '../../utils/player-session.ts';
import { loadPreferences } from '../../utils/preferences.ts';

/** Who is signed in. `player` is null for a guest. */
export default defineEventHandler(async (event) => {
    setHeader(event, 'Cache-Control', 'no-store');
    const id = getPlayerId(event);
    if (!id) return { player: null };

    // Every page asks this for its header, so it must not keep one waiting for long.
    const { player } = await gameApi<{ player: any }>('GET', `/web/players/lookup?identifier=${id}`, undefined, 5000);
    // The lookup also matches names, and a name may be all digits.
    if (player?.user_id !== id) return { player: null };
    return {
        player: {
            name: player.name as string,
            icon: partnerIcon(player.character_id, Boolean(player.is_uncapped)),
            ratingPtt: Number(player.rating_ptt) || 0,
            autoPreview: loadPreferences(id).autoPreview,
        },
    };
});
