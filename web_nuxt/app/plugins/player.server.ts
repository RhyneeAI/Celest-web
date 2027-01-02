/** So the header already shows the player's name in the first HTML. */
export default defineNuxtPlugin(async () => {
  if (!useCookie('celest_player_session', { readonly: true }).value) return;
  // A page must not fail because the name in its header is missing.
  await refreshPlayer().catch(() => null);
});
