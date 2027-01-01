import path from 'path';
import { getSonglist } from '../../utils/songlist.ts';
import { isOfficialSong } from '../../utils/official-songs.ts';
import { getSongPackageLocation, getSongPackNames, getOggDurationFormatted } from '../../utils/server-paths.ts';

function getDiffCode(rc: number): string {
    switch (rc) {
        case 0: return 'PST';
        case 1: return 'PRS';
        case 2: return 'FTR';
        case 3: return 'BYD';
        case 4: return 'ETR';
        case 5: return 'INS';
        default: return `RC${rc}`;
    }
}

export default defineEventHandler(async (event) => {
    const slug = getRouterParam(event, 'slug');
    if (!slug) {
        throw createError({ statusCode: 400, message: 'Missing song slug' });
    }

    const { songs } = await getSonglist({ allowStale: true });
    const s = songs.find((item: any) => item.id === slug || item.id === slug.toLowerCase());
    if (s && !(await isOfficialSong(s.id))) {
        const unofficialPkg = getSongPackageLocation(s.id, 'unofficial');
        const targetDir = unofficialPkg?.dir || null;
        let length = null;
        if (targetDir) {
            length = getOggDurationFormatted(path.join(targetDir, 'base.ogg'));
        }

        const order = ['PST', 'PRS', 'FTR', 'BYD', 'ETR', 'INS'];
        const customCharts = (s.difficulties || []).map((d: any) => ({
            difficulty: getDiffCode(d.ratingClass),
            ratingClass: d.ratingClass,
            level: `${d.rating}${d.ratingPlus ? '+' : ''}`,
            constant: d.constant ?? d.rating,
            chartDesigner: d.chartDesigner || '-',
            jacketDesigner: d.jacketDesigner || '',
            noteCount: null,
        })).sort((a: any, b: any) => order.indexOf(a.difficulty) - order.indexOf(b.difficulty));

        const sideText =
            s.side === 0 ? 'Light' :
            s.side === 1 ? 'Conflict' :
            s.side === 2 ? 'Colorless' :
            s.side === 3 ? 'Lephon' :
            s.side === 4 ? 'Catastrophe' : 'Other';

        const customSong = {
            id: 100000 + (s.date || 0),
            slug: s.id,
            title: s.title_localized?.en || s.id,
            titleLocalized: JSON.stringify(s.title_localized || {}),
            artist: s.artist || 'Unknown Artist',
            composer: s.artist || 'Unknown Artist',
            jacketDesigner: '',
            side: sideText,
            category: s.category || null,
            sourceCopyright: s.source_copyright || null,
            bpm: s.bpm || '—',
            bpmBase: Number(s.bpm_base) || null,
            length,
            version: s.version || '1.0',
            releasedAt: s.date ? new Date(s.date * 1000).toISOString().split('T')[0] : null,
            jacketPath: `/api/jacket/${s.id}`,
            jacketThumbPath: `/api/jacket/${s.id}`,
            packSlug: s.set || 'single',
            packName: getSongPackNames().get(s.set) ?? 'Single',
            hasServerPackage: Boolean(unofficialPkg),
        };

        return {
            song: customSong,
            charts: customCharts,
        };
    }

    throw createError({ statusCode: 404, message: `Song '${slug}' not found` });
});
