import { defineEventHandler } from 'h3';
import { endPlayerSession } from '../../utils/player-session.ts';

export default defineEventHandler((event) => {
    endPlayerSession(event);
    return { success: true };
});
