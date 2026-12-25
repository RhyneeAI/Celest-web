import { defineEventHandler } from 'h3';
import { recalculateRatings } from '../../../../utils/game-api.ts';

export default defineEventHandler(async () => {
    await recalculateRatings();

    return {
        success: true,
        message: 'Modern B50 Potential ratings recomputed for all registered players.',
    };
});
