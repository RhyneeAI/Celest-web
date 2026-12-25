import { defineEventHandler, readBody, createError } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

interface UpdateMemoriesBody {
    userId: number;
    amount: number;
    mode: 'set' | 'add';
}

export default defineEventHandler(async (event) => {
    const body = await readBody<UpdateMemoriesBody>(event);
    if (!body || !Number.isInteger(body.userId) || !Number.isInteger(body.amount)) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid parameters: userId and amount required' });
    }

    const player = await gameApi<{ ticket: number | null }>('GET', `/users/${body.userId}/brief`);
    const oldBalance = player.ticket || 0;
    const newBalance = Math.max(0, body.mode === 'add' ? oldBalance + body.amount : body.amount);

    await gameApi('PUT', `/users/${body.userId}`, { ticket: newBalance });

    return {
        success: true,
        userId: body.userId,
        oldBalance,
        newBalance,
        message: `Memories updated to ${newBalance} for User ID ${body.userId}`,
    };
});
