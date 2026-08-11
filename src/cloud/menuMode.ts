export type MenuMode = 'loading' | 'gate' | 'normal';

/** What the main-menu button stack should show while cloud saves are enabled. */
export function menuMode(o: {
  isLoading: boolean;
  isAuthenticated: boolean;
  guestChosen: boolean;
}): MenuMode {
  if (o.isAuthenticated) return 'normal';
  if (o.isLoading) return 'loading';
  return o.guestChosen ? 'normal' : 'gate';
}
