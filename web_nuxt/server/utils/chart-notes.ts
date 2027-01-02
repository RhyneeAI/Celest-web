import fs from 'node:fs';
import { parseAff } from '../../app/utils/aff.ts';
import { noteTimes } from '../../app/utils/note-count.ts';

const counted = new Map<string, { changed: number; notes: number }>();

/** Full combo of a chart file, or null when there is no such file. Counted again only when the file changes. */
export async function countNotes(file: string): Promise<number | null> {
    try {
        const { mtimeMs } = await fs.promises.stat(file);
        const known = counted.get(file);
        if (known?.changed === mtimeMs) return known.notes;
        const notes = noteTimes(parseAff(await fs.promises.readFile(file, 'utf8'))).length;
        counted.set(file, { changed: mtimeMs, notes });
        return notes;
    } catch {
        return null;
    }
}
