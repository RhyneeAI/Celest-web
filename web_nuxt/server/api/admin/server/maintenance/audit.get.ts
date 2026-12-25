import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export default defineEventHandler(() => gameApi('GET', '/system/audit'));
