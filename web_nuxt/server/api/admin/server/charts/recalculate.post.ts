import { defineEventHandler } from 'h3';
import { recalculateRatings } from '../../../../utils/game-api.ts';

export default defineEventHandler(async () => {
    const startTime = Date.now();
    await recalculateRatings();

    return {
        success: true,
        message: 'Ratings & user PTT successfully recalculated using modern B50 formula',
        elapsed_ms: Date.now() - startTime,
    };
});
