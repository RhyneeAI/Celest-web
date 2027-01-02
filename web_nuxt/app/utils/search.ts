/**
 * Folds text so that different ways to type it compare equal: case, full width,
 * accents, katakana against hiragana, spaces, and punctuation.
 */
export function foldText(text: string): string {
    return text
        .normalize('NFKC')
        .toLowerCase()
        .normalize('NFD')
        // Only the Latin accents. The marks that turn か into が are letters of their own.
        .replace(/[\u0300-\u036f]/g, '')
        .normalize('NFC')
        .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
        .replace(/[\s\p{P}]/gu, '');
}

/** One searchable string out of every name of a song, without names that another one already contains. */
export function searchIndex(names: unknown[]): string {
    const folded = [...new Set(names.filter((n): n is string => typeof n === 'string').map(foldText))]
        .filter(Boolean)
        .sort((a, b) => b.length - a.length);
    const kept: string[] = [];
    for (const name of folded) if (!kept.some((k) => k.includes(name))) kept.push(name);
    return kept.join(' ');
}

/**
 * Test for a typed query against `searchIndex()` strings. Every word has to appear, in any
 * order, so "yuki hana" finds "Hana to Yuki". Returns null when there is nothing to search for.
 */
export function searchTest(query: string): ((index: string) => boolean) | null {
    const words = query.split(/\s+/).map(foldText).filter(Boolean);
    return words.length ? (index) => words.every((w) => index.includes(w)) : null;
}
