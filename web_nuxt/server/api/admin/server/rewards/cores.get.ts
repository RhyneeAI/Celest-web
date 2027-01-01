import { defineEventHandler } from 'h3';
import { gameApi } from '../../../../utils/game-api.ts';

export interface CoreOption {
    id: string;
    label: string;
}

const CORE_LABELS: Record<string, string> = {
    core_generic: 'Ether Drop (core_generic)',
    core_course_skip_purchase: 'Course Skip / Bypass (core_course_skip_purchase)',
};

function formatCoreLabel(id: string): string {
    if (CORE_LABELS[id]) return CORE_LABELS[id];
    const name = id.replace(/^core_/, '').replace(/_/g, ' ');
    const titled = name.replace(/\b\w/g, (c) => c.toUpperCase());
    return `${titled} Core (${id})`;
}

export default defineEventHandler(async () => {
    const data = await gameApi<{ cores: string[] }>('GET', '/web/cores');
    const cores: CoreOption[] = data.cores.map((id) => ({ id, label: formatCoreLabel(id) }));
    return { success: true, cores };
});
