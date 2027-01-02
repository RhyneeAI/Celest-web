import { eq } from 'drizzle-orm';
import { db, schema } from '../database/index.ts';

/** The app players install. The admin fills this in, so a new release needs no deploy of the site. */
export interface ClientRelease {
    version: string;
    url: string;
    size: string;
    notes: string;
    /** Day of the last change, `2027-01-02`. */
    updatedAt: string;
}

const KEY = 'client-release';

export function getClientRelease(): ClientRelease | null {
    const row = db.select().from(schema.siteSettings).where(eq(schema.siteSettings.key, KEY)).get();
    return row ? JSON.parse(row.value) : null;
}

export function setClientRelease(release: ClientRelease): void {
    const value = JSON.stringify(release);
    db.insert(schema.siteSettings).values({ key: KEY, value }).onConflictDoUpdate({ target: schema.siteSettings.key, set: { value } }).run();
}
