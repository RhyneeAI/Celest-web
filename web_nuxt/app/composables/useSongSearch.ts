/** What is typed in the search field of the header. The song list and the constant table filter by it. */
export const useSongSearch = () => useState<string>('song-search', () => String(useRoute().query.q ?? ''));
