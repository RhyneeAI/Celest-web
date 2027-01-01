/** Sends guests to the sign-in page. The API checks the session again on its own. */
export default defineNuxtRouteMiddleware(async () => {
    const { player } = await useRequestFetch()<{ player: { name: string } | null }>('/api/account/me');
    if (!player) return navigateTo('/login');
});
