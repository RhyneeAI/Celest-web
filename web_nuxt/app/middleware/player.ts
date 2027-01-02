/** Sends guests to the sign-in page. The API checks the session again on its own. */
export default defineNuxtRouteMiddleware(async () => {
    if (!(await refreshPlayer())) return navigateTo('/login');
});
