import { defineEventHandler } from 'h3';
import { loadAccount, requirePlayerId } from '../../utils/account.ts';

export default defineEventHandler((event) => loadAccount(requirePlayerId(event)));
