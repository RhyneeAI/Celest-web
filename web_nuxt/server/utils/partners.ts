import fs from 'fs';
import path from 'path';
import { formatCharacterDisplayName, getCharacterSkillInfo } from './characters-meta.ts';
import { getPartnerIconsDir } from './server-paths.ts';

/** The uncapped picture if there is one, otherwise the normal one. Null if neither exists. */
function findFile(id: number | null, uncapped: boolean, fileOf: (name: string) => string): string | null {
    const dir = getPartnerIconsDir();
    if (!dir || id === null) return null;
    const names = uncapped ? [`${id}u`, `${id}`] : [`${id}`];
    return names.find((name) => fs.existsSync(path.join(dir, fileOf(name)))) ?? null;
}

export function partnerIcon(id: number | null, uncapped: boolean): string | null {
    const name = findFile(id, uncapped, (n) => `${n}_icon.png`);
    return name && `/api/partner/${name}?size=sm`;
}

/** The whole figure on a transparent background. */
export function partnerArt(id: number | null, uncapped: boolean): string | null {
    const name = findFile(id, uncapped, (n) => `1080/${n}.png`);
    return name && `/api/partner/art/${name}?v=2`; // v: raise it when the copies are made differently
}

/** A partner as `/api/v1/web/account/<id>` sends it. */
export interface OwnedPartnerRow {
    character_id: number;
    name: string;
    level: number;
    frag: number;
    prog: number;
    overdrive: number;
    skill_id: string | null;
    skill_id_uncap: string | null;
    can_uncap: boolean;
    is_uncapped: boolean;
}

export function toPartner(row: OwnedPartnerRow) {
    const look = (uncapped: boolean) => {
        const skillId = (uncapped && row.skill_id_uncap) || row.skill_id || '';
        const skill = skillId ? getCharacterSkillInfo(skillId) : null;
        return {
            icon: partnerIcon(row.character_id, uncapped),
            art: partnerArt(row.character_id, uncapped),
            // Without a written description the lookup makes one up from the id, which tells a player nothing.
            skill: skill && { name: skill.name, description: skill.description.startsWith('Custom partner skill (') ? '' : skill.description },
        };
    };
    return {
        id: row.character_id,
        name: formatCharacterDisplayName(row.name, row.character_id),
        level: row.level,
        frag: row.frag,
        step: row.prog,
        over: row.overdrive,
        isUncapped: row.is_uncapped,
        normal: look(false),
        uncapped: row.can_uncap ? look(true) : null,
    };
}
