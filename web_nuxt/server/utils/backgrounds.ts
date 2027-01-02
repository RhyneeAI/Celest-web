import fs from 'node:fs';
import path from 'node:path';
import { officialSongIds } from './official-songs.ts';
import { getNativeBackgroundsDir, getServerSongsDir } from './server-paths.ts';

/**
 * Backgrounds that belong to Arcaea. They are only ever sent blurred (see `official-songs.ts`),
 * also when a song folder on the server holds a copy of one.
 */
const OFFICIAL = new Set(`
    aegleseeker aegleseeker_grey aethercrest alexandrite alice_conflict alice_light alterego altergate
    anima_conflict anima_light apophenia arcahv arcanaeden arghena aterlbus auxesia axiumcrisis axiumcrisis3
    azalea base_conflict base_light byd_2_conflict byd_2_light byd_conflict byd_light cataclysmcry
    chuni-garakuta chuni-ikazuchi chuni-worldvanquisher chunithmnew_conflict chunithmnew_light
    chunithmthird_conflict codeoblivion cyaegha cytus_boss cytus_conflict cytus_light deinosphainein
    designant diversesystem_conflict diversesystem_light djmax_conflict djmax_light djmax_nightmare
    djmax_wagd dynamix_conflict dynamix_light eclipse_conflict eclipse_light eden_append_conflict
    eden_append_light eden_boss eden_conflict eden_light epilogue etherstrike extradimensional felis
    finale_conflict finale_light fractureray gc_buchigire gc_conflict gc_lance gc_light gc_ouroboros gou
    grievouslady hime_conflict hime_light konzetsu-a konzetsu-b lamentrain lamia lanota-conflict
    lanota-light lephon lethaeus macula_conflict_a macula_conflict_b macula_light_a macula_light_b magnolia
    maimai_boss maimai_conflict maimai_light megalovaniarmx megarex_conflict megarex_light megarex_signal
    meta_mysteria mirai_awakened mirai_conflict mirai_light modelista musedash_conflict musedash_light
    nextstage_conflict nextstage_light nihil nijuusei-conflict-b nijuusei-light-b nijuusei2_conflict
    nijuusei2_light nirvluce observer_conflict observer_light omatsuri_conflict omatsuri_light omegafour
    ongeki_conflict ongeki_light parallax pentiment pragmatism pragmatism3 prelude_conflict prelude_light
    quon rei ringedgenesis rotaeno_conflict rotaeno_light sacrosanct saikyostronger sheriruth shiawase
    shiawase2 single2_conflict single2_light single_conflict single_light solitarydream spidersthread
    tanoc_conflict tanoc_light tanoc_red tempestissimo tempestissimo_red temptation testify tiferet
    tonesphere-darksphere tonesphere-solarsphere touhou_conflict touhou_light undertale_conflict
    undertale_light viciousheroism3 virtualsingers_conflict virtualsingers_light virtus vs_conflict vs_light
    vulcanus wacca_boss wacca_conflict wacca_light xterfusion yugamu zettai zettai_light
`.trim().split(/\s+/));

const IMAGE = /^\.(jpe?g|png)$/i;

export interface Background {
    file: string;
    /** One of Arcaea's own pictures, which may only be sent blurred. */
    native: boolean;
}

let known: { files: Map<string, Background>; until: number } | null = null;

/**
 * Background files of the Celest server by name, and by `folder/name` for the copy of one song.
 * Pictures that several songs share lie next to the song folders, or in the folder of only one of them.
 */
async function backgroundFiles(): Promise<Map<string, Background>> {
    if (known && known.until > Date.now()) return known.files;
    const files = new Map<string, Background>();
    const root = getServerSongsDir();
    if (root) {
        const official = await officialSongIds();
        const entries = await fs.promises.readdir(root, { withFileTypes: true });
        const add = (folder: string, file: string) => {
            const { name, ext } = path.parse(file);
            if (!IMAGE.test(ext) || OFFICIAL.has(name)) return;
            // Whatever an official song brings along counts as Arcaea's, even under another name.
            const background = { file: path.join(root, folder, file), native: official.has(folder) };
            if (folder) files.set(`${folder}/${name}`, background);
            if (!files.has(name)) files.set(name, background);
        };
        for (const entry of entries) if (entry.isFile()) add('', entry.name);
        for (const entry of entries) {
            if (!entry.isDirectory()) continue;
            for (const file of await fs.promises.readdir(path.join(root, entry.name))) add(entry.name, file);
        }
    }
    known = { files, until: Date.now() + 10 * 60_000 };
    return files;
}

/**
 * The background of a chart. `base.jpg` is the jacket and never one; the songlist names the
 * background, and a song whose entry names one of Arcaea's may still bring `<id>.jpg` itself.
 */
export async function findBackground(song: any, ratingClass: number): Promise<Background | null> {
    const chart = (song.difficulties || []).find((d: any) => d.ratingClass === ratingClass);
    const name = String(chart?.bg || song.bg || '');
    const files = await backgroundFiles();
    const own = files.get(`${song.id}/${name}`) ?? files.get(name) ?? files.get(`${song.id}/${song.id}`);
    if (own) return own;

    const dir = getNativeBackgroundsDir();
    const file = dir && OFFICIAL.has(name) ? path.join(dir, `${name}.jpg`) : null;
    return file && fs.existsSync(file) ? { file, native: true } : null;
}
