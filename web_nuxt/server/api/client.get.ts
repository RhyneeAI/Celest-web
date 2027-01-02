import { defineEventHandler } from 'h3';
import { getClientRelease } from '../utils/client-release.ts';

export default defineEventHandler(() => ({ release: getClientRelease() }));
