import path from 'path';
import { difficultyCode } from '../../../app/utils/difficulty.ts';
import { findBackground } from '../../utils/backgrounds.ts';
import { countNotes } from '../../utils/chart-notes.ts';
import { getSonglist, printedLevel } from '../../utils/songlist.ts';
import { isOfficialSong } from '../../utils/official-songs.ts';
import { getSongPackageLocation, getSongPackNames, getOggDurationFormatted } from '../../utils/server-paths.ts';

export default defineEventHandler(async (event) => {
    const slug = getRouterParam(event, 'slug');
    if (!slug) {
        throw createError({ statusCode: 400, message: 'Missing song slug' });
    }

    const { songs } = await getSonglist({ allowStale: true });
    const s = songs.find((item: any) => item.id === slug || item.id === slug.toLowerCase());
    if (s) {
        const unofficialPkg = getSongPackageLocation(s.id, 'unofficial');
        const targetDir = unofficialPkg?.dir || null;
        let length = null;
        if (targetDir) {
            length = getOggDurationFormatted(path.join(targetDir, 'base.ogg'));
        }

        const customCharts = (await Promise.all((s.difficulties || []).map(async (d: any) => ({
            difficulty: difficultyCode(d),
            ratingClass: d.ratingClass,
            level: printedLevel(d),
            constant: d.constant ?? d.rating,
            chartDesigner: d.chartDesigner || '-',
            jacketDesigner: d.jacketDesigner || '',
            // A difficulty that does not exist has a placeholder file with one note in it.
            noteCount: targetDir && printedLevel(d) !== '0' ? await countNotes(path.join(targetDir, `${d.ratingClass}.aff`)) : null,
            background: Boolean(await findBackground(s, d.ratingClass)),
        })))).sort((a: any, b: any) => a.ratingClass - b.ratingClass);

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
            /** Arcaea's own song: its chart is shown, but its music and files are not handed out. */
            official: await isOfficialSong(s.id),
        };

        return {
            song: customSong,
            charts: customCharts,
        };
    }

    throw createError({ statusCode: 404, message: `Song '${slug}' not found` });
});
