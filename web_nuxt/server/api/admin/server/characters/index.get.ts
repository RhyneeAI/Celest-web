import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';
import {
    getCharacterSkillInfo,
    getCharacterTypeInfo,
    getCharacterMeta,
    getCharacterPortraits,
    formatCharacterDisplayName,
    type CharacterSkillInfo,
    type CharacterTypeInfo,
    type UncapCoreInfo,
} from '../../../../utils/characters-meta.ts';

export interface AdminCharacterItem {
    characterId: number;
    name: string;
    displayName: string;
    searchStrings: string[];
    charType: number;
    charTypeInfo: CharacterTypeInfo;
    maxLevel: number;
    isUncapped: boolean;
    skillId: string;
    skillInfo: CharacterSkillInfo;
    skillUnlockLevel: number;
    skillIdUncap: string;
    skillUncapInfo: CharacterSkillInfo;
    uncapCores: UncapCoreInfo[];
    activeUsersCount: number;
    stats: {
        frag1: number;
        prog1: number;
        overdrive1: number;
        frag20: number;
        prog20: number;
        overdrive20: number;
        frag30: number;
        prog30: number;
        overdrive30: number;
    };
    portraitNormal: string;
    portraitUncapped: string;
    hasUncappedPortrait: boolean;
    portraitAlt: string;
    hasAltPortrait: boolean;
    iconNormal: string;
    iconUncapped: string;
    hasUncappedIcon: boolean;
}

export default defineEventHandler(async () => {
    const data = await gameApi<{ characters: any[] }>('GET', '/web/characters');

    const characters: AdminCharacterItem[] = data.characters.map((r) => {
        const id = Number(r.character_id);
        const rawName = r.name || `Partner ${id}`;
        const displayName = formatCharacterDisplayName(rawName, id);
        const meta = getCharacterMeta(id);
        const portraits = getCharacterPortraits(id);
        const charType = Number(r.char_type ?? 0);
        const charTypeInfo = getCharacterTypeInfo(charType);
        const skillInfo = getCharacterSkillInfo(r.skill_id || '');
        const skillUncapInfo = getCharacterSkillInfo(r.skill_id_uncap || '');

        return {
            characterId: id,
            name: rawName,
            displayName,
            searchStrings: meta.searchStrings,
            charType,
            charTypeInfo,
            maxLevel: Number(r.max_level ?? 20),
            isUncapped: Boolean(r.is_uncapped),
            skillId: r.skill_id || 'none',
            skillInfo,
            skillUnlockLevel: Number(r.skill_unlock_level ?? 0),
            skillIdUncap: r.skill_id_uncap || '',
            skillUncapInfo,
            uncapCores: meta.uncapCores,
            activeUsersCount: r.user_count,
            stats: {
                frag1: Number(r.frag1 ?? 0),
                prog1: Number(r.prog1 ?? 0),
                overdrive1: Number(r.overdrive1 ?? 0),
                frag20: Number(r.frag20 ?? 0),
                prog20: Number(r.prog20 ?? 0),
                overdrive20: Number(r.overdrive20 ?? 0),
                frag30: Number(r.frag30 ?? 0),
                prog30: Number(r.prog30 ?? 0),
                overdrive30: Number(r.overdrive30 ?? 0),
            },
            ...portraits,
        };
    });

    return {
        success: true,
        total: characters.length,
        uncappedCount: characters.filter(c => c.isUncapped).length,
        characters,
    };
});
