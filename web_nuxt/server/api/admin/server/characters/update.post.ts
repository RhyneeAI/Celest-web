import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

interface UpdateCharacterBody {
    characterId: number;
    maxLevel: number;
    isUncapped: boolean;
    frag1: number;
    prog1: number;
    overdrive1: number;
    frag20: number;
    prog20: number;
    overdrive20: number;
    frag30: number;
    prog30: number;
    overdrive30: number;
}

const STATS = ['frag1', 'prog1', 'overdrive1', 'frag20', 'prog20', 'overdrive20', 'frag30', 'prog30', 'overdrive30'] as const;

export default defineEventHandler(async (event) => {
    const body = await readBody<UpdateCharacterBody>(event);
    if (!body || !Number.isInteger(body.characterId)) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid characterId parameter' });
    }
    if (!Number.isInteger(body.maxLevel) || STATS.some((key) => !Number.isFinite(body[key]))) {
        throw createError({ statusCode: 400, statusMessage: 'Every level and stat field needs a number' });
    }

    await gameApi('PUT', `/characters/${body.characterId}`, {
        max_level: body.maxLevel,
        is_uncapped: body.isUncapped ? 1 : 0,
        ...Object.fromEntries(STATS.map((key) => [key, body[key]])),
    });

    return {
        success: true,
        characterId: body.characterId,
        message: `Partner ${body.characterId} stats updated.`,
    };
});
