import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

// Only starts the audit: it takes about a minute, longer than a proxy will wait.
export default defineEventHandler(() => gameApi('POST', '/system/audit', {}));
