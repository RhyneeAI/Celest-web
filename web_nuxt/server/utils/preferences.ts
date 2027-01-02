import { eq } from 'drizzle-orm';
import { db, schema } from '../database/index.ts';
import { DEFAULT_MUSIC, type MusicPreferences } from './music.ts';

/** What a signed-in player set up on the Preferences page. */
export interface Preferences {
    music: MusicPreferences;
    /** Load the chart preview as soon as the page of a song opens. */
    autoPreview: boolean;
}

export function loadPreferences(userId: number): Preferences {
    const { playerPreferences } = schema;
    const row = db.select().from(playerPreferences).where(eq(playerPreferences.userId, userId)).get();
    const saved: Partial<Preferences> = row ? JSON.parse(row.value) : {};
    return { music: { ...DEFAULT_MUSIC, ...saved.music }, autoPreview: saved.autoPreview ?? false };
}

export function savePreferences(userId: number, preferences: Preferences): void {
    const { playerPreferences } = schema;
    const value = JSON.stringify(preferences);
    db.insert(playerPreferences).values({ userId, value }).onConflictDoUpdate({ target: playerPreferences.userId, set: { value } }).run();
}
