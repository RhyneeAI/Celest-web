/** Everyone or only friends. Shared by the leaderboards, so the choice stays when you go to the next one. */
export function useFriendsBoard() {
  const friends = useState('friends-board', () => false);
  const player = usePlayer();
  return {
    friends,
    /** Guests have no friends list, so they get a link to sign in instead of a board. */
    signInFirst: computed(() => friends.value && !player.value),
    friendsQuery: computed(() => (friends.value && player.value ? '1' : undefined)),
  };
}
