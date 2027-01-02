export interface Tab {
  to: string;
  label: string;
}

export const songTabs: Tab[] = [
  { to: '/', label: 'All songs' },
  { to: '/constants', label: 'By constant' },
];

export const leaderboardTabs: Tab[] = [
  { to: '/leaderboard', label: 'Players' },
  { to: '/leaderboard/scores', label: 'Song scores' },
  { to: '/leaderboard/songs', label: 'Most played' },
];

export const accountTabs: Tab[] = [
  { to: '/account', label: 'Overview' },
  { to: '/account/edit', label: 'Edit profile' },
  { to: '/account/preferences', label: 'Preferences' },
];
