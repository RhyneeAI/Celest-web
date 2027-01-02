interface Stars {
  counts: Record<string, number>;
  mine: string[];
}

/** Stars per song, shared by the song list and the song page. The server waits for it, so the first HTML has them too. */
export function useStars() {
  const { data } = useFetch<Stars>('/api/stars', { key: 'stars', lazy: true, default: () => ({ counts: {}, mine: [] }) });
  const player = usePlayer();

  const starsOf = (id: string) => data.value.counts[id] ?? 0;
  const isStarred = (id: string) => data.value.mine.includes(id);
  function put(id: string, starred: boolean, stars: number) {
    data.value = {
      counts: { ...data.value.counts, [id]: stars },
      mine: starred ? [...new Set([...data.value.mine, id])] : data.value.mine.filter((s) => s !== id),
    };
  }

  /** Changes the star at once and puts it back if the server refuses. Guests go to the sign-in page first. */
  async function toggleStar(id: string) {
    if (!player.value) return navigateTo({ path: '/login', query: { from: `/songs/${id}` } });
    const [was, before] = [isStarred(id), starsOf(id)];
    put(id, !was, Math.max(0, before + (was ? -1 : 1)));
    try {
      const now = await $fetch<{ starred: boolean; stars: number }>(`/api/stars/${id}`, { method: 'PUT', body: { starred: !was } });
      put(id, now.starred, now.stars);
    } catch (err) {
      put(id, was, before);
      throw err;
    }
  }

  return { starsOf, isStarred, toggleStar };
}
