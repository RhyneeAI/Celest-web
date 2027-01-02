/** Every difficulty name, in the order the site lists them. */
export const DIFFICULTY_ORDER = [
    'PST',
    'PRS',
    'FTR',
    'DRM',
    'STL',
    'BYD',
    'GLX',
    'ETR',
    'INS',
] as const;

export type DifficultyCode = (typeof DIFFICULTY_ORDER)[number];

export const DIFFICULTY_COLOR: Record<
    DifficultyCode,
    [text: string, bg: string]
> = {
    PST: ['text-pst', 'bg-pst'],
    PRS: ['text-prs', 'bg-prs'],
    FTR: ['text-ftr', 'bg-ftr'],
    DRM: ['text-drm', 'bg-drm'],
    STL: ['text-stl', 'bg-stl'],
    BYD: ['text-byd', 'bg-byd'],
    GLX: ['text-glx', 'bg-glx'],
    ETR: ['text-etr', 'bg-etr'],
    INS: ['text-ins', 'bg-ins'],
};

/** Name of a ratingClass when nothing in the songlist renames it. */
const BY_RATING_CLASS = ['PST', 'PRS', 'FTR', 'BYD', 'ETR', 'INS'];

export function ratingClassCode(rc: number): string {
    return BY_RATING_CLASS[rc] ?? `RC${rc}`;
}

/**
 * Name of a `difficulties[]` entry of the songlist. Dream and Stella are other names for
 * the Future slot, Galaxy and Inscribed for the Beyond slot.
 *
 * `legacy11` only means Inscribed on Beyond. Three Future charts (Grievous Lady, Fracture
 * Ray, Aegleseeker) carry it too, because they were level 11 before the level scale changed.
 */
export function difficultyCode(d: {
    ratingClass: number;
    ratingClassAlias?: number;
    legacyftr?: string;
    legacybyd?: string;
    legacy11?: boolean | string;
}): string {
    if (d.ratingClass === 2) {
        if (d.legacyftr === 'dream') return 'DRM';
        if (d.legacyftr === 'stella') return 'STL';
    }
    if (d.ratingClass === 3) {
        if (d.legacybyd === 'galaxy') return 'GLX';
        if (String(d.legacy11) === 'true' || d.ratingClassAlias === 1) return 'INS';
    }
    return ratingClassCode(d.ratingClass);
}
