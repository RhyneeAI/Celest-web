import path from 'path';
import fs from 'fs';

// Only files that the API does not serve (audio, packages, pack names) are read from disk.
// Accounts, scores, charts and the songlist come from `game-api.ts` and `songlist.ts`.

export function getServerSongsDir(): string | null {
    const candidates = [
        path.resolve(process.cwd(), 'ArcaeaServerFork/database/songs'),
        path.resolve(process.cwd(), '../ArcaeaServerFork/database/songs'),
    ];
    for (const c of candidates) {
        if (fs.existsSync(c)) return c;
    }
    return null;
}

/** Arcaea's own backgrounds. In production `docker-compose.yml` mounts them; without them those charts have none. */
export function getNativeBackgroundsDir(): string | null {
    const candidates = [
        path.resolve(process.cwd(), 'data/native-backgrounds'),
        path.resolve(process.cwd(), '../data/native-backgrounds'),
    ];
    return candidates.find((c) => fs.existsSync(c)) ?? null;
}

/** Partner icons, named `<character id>_icon.png` and `<character id>u_icon.png` after uncapping. */
export function getPartnerIconsDir(): string | null {
    const candidates = [
        path.resolve(process.cwd(), 'data/partner-icons'),
        path.resolve(process.cwd(), '../data/partner-icons'),
    ];
    return candidates.find((c) => fs.existsSync(c)) ?? null;
}

export function getPacklistPath(): string | null {
    const candidates = [
        path.resolve(process.cwd(), 'data/packlist.json'),
        path.resolve(process.cwd(), '../data/packlist.json'),
        path.resolve(process.cwd(), 'ArcaeaServerFork/database/init/packs.json'),
        path.resolve(process.cwd(), '../ArcaeaServerFork/database/init/packs.json'),
    ];
    for (const c of candidates) {
        if (fs.existsSync(c)) return c;
    }
    return null;
}

/** Names of the song packs on the Celest server. Packs that come with the game itself are left out. */
/** The cover of a pack in the files of the server, or null. */
export function getPackArt(id: string): string | null {
    const dir = getServerSongsDir();
    if (!dir || !/^\w+$/.test(id)) return null;
    return [`1080_select_${id}.png`, `select_${id}.png`].map((name) => path.join(dir, name)).find((file) => fs.existsSync(file)) ?? null;
}

export function getSongPackNames(): Map<string, string> {
    try {
        const { packs } = JSON.parse(fs.readFileSync(path.join(getServerSongsDir()!, 'packlist'), 'utf8'));
        return new Map(packs.filter((p: any) => p.section !== 'arcaea').map((p: any) => [p.id, p.name_localized?.en || p.id]));
    } catch {
        return new Map();
    }
}

export function getOfficialSongsDir(): string | null {
    const candidates = [
        path.resolve(process.cwd(), 'ArcaeaServerFork/database/songs_official'),
        path.resolve(process.cwd(), '../ArcaeaServerFork/database/songs_official'),
    ];
    for (const c of candidates) {
        if (fs.existsSync(c)) return c;
    }
    return null;
}

export interface SongPackageLocation {
    dir: string;
    source: 'official' | 'unofficial';
    relativePath: string;
}

export function getSongPackageLocation(
    slug: string,
    preferredSource?: 'official' | 'unofficial'
): SongPackageLocation | null {
    const cleanSlug = slug.trim();
    if (!cleanSlug) return null;

    const officialCandidates: SongPackageLocation[] = [];
    const officialRoot = getOfficialSongsDir();
    if (officialRoot) {
        officialCandidates.push({
            dir: path.join(officialRoot, cleanSlug),
            source: 'official',
            relativePath: `ArcaeaServerFork/database/songs_official/${cleanSlug}`,
        });
    }

    const unofficialCandidates: SongPackageLocation[] = [];
    const unofficialRoot = getServerSongsDir();
    if (unofficialRoot) {
        unofficialCandidates.push(
            {
                dir: path.join(unofficialRoot, cleanSlug),
                source: 'unofficial',
                relativePath: `ArcaeaServerFork/database/songs/${cleanSlug}`,
            },
            {
                dir: path.join(unofficialRoot, `dl_${cleanSlug}`),
                source: 'unofficial',
                relativePath: `ArcaeaServerFork/database/songs/dl_${cleanSlug}`,
            }
        );
    }

    const ordered =
        preferredSource === 'official'
            ? [...officialCandidates, ...unofficialCandidates]
            : preferredSource === 'unofficial'
              ? [...unofficialCandidates]
              : [...unofficialCandidates, ...officialCandidates];

    for (const item of ordered) {
        if (fs.existsSync(item.dir) && fs.statSync(item.dir).isDirectory()) {
            return item;
        }
    }
    return null;
}

export function getSongDir(slug: string, preferredSource?: 'official' | 'unofficial'): string | null {
    return getSongPackageLocation(slug, preferredSource)?.dir || null;
}

const durationCache = new Map<string, { mtime: number; duration: string }>();

/**
 * Extracts and formats Vorbis audio duration (m:ss) from an Ogg file
 * by parsing BOS page sample rate and EOS page granule position.
 */
export function getOggDurationFormatted(filePath: string): string | null {
    try {
        if (!fs.existsSync(filePath)) return null;
        const stat = fs.statSync(filePath);
        if (stat.size < 256) return null;

        const cached = durationCache.get(filePath);
        if (cached && cached.mtime === stat.mtimeMs) {
            return cached.duration;
        }

        const fd = fs.openSync(filePath, 'r');
        try {
            const headBuf = Buffer.alloc(256);
            fs.readSync(fd, headBuf, 0, 256, 0);
            if (headBuf.toString('ascii', 0, 4) !== 'OggS') return null;

            const pageSegments = headBuf[26];
            const bodyOffset = 27 + pageSegments;
            if (headBuf.toString('ascii', bodyOffset, bodyOffset + 7) !== '\x01vorbis') return null;

            const sampleRate = headBuf.readUInt32LE(bodyOffset + 12);
            if (!sampleRate) return null;

            const tailSize = Math.min(stat.size, 65536);
            const tailBuf = Buffer.alloc(tailSize);
            fs.readSync(fd, tailBuf, 0, tailSize, stat.size - tailSize);

            const needle = Buffer.from('OggS');
            let lastOggs = tailBuf.lastIndexOf(needle);
            if (lastOggs === -1) return null;

            let granule = tailBuf.readBigUInt64LE(lastOggs + 6);
            while (granule === 0xffffffffffffffffn || granule === 0n) {
                lastOggs = tailBuf.subarray(0, lastOggs).lastIndexOf(needle);
                if (lastOggs === -1) break;
                granule = tailBuf.readBigUInt64LE(lastOggs + 6);
            }

            if (granule === 0xffffffffffffffffn || granule === 0n) return null;

            const sec = Math.round(Number(granule) / sampleRate);
            const m = Math.floor(sec / 60);
            const s = Math.floor(sec % 60);
            const formatted = `${m}:${s.toString().padStart(2, '0')}`;

            durationCache.set(filePath, { mtime: stat.mtimeMs, duration: formatted });
            return formatted;
        } finally {
            fs.closeSync(fd);
        }
    } catch {
        return null;
    }
}
