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

/** Tinted label. Spelled out so Tailwind can see the class names. */
export const DIFFICULTY_CHIP: Record<DifficultyCode, string> = {
    PST: 'border-pst/40 bg-pst/15 text-pst',
    PRS: 'border-prs/40 bg-prs/15 text-prs',
    FTR: 'border-ftr/40 bg-ftr/15 text-ftr',
    DRM: 'border-drm/40 bg-drm/15 text-drm',
    STL: 'border-stl/40 bg-stl/15 text-stl',
    BYD: 'border-byd/40 bg-byd/15 text-byd',
    GLX: 'border-glx/40 bg-glx/15 text-glx',
    ETR: 'border-etr/40 bg-etr/15 text-etr',
    INS: 'border-ins/40 bg-ins/15 text-ins',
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
