/**
 * Pure decision logic for syncing the local save with the cloud.
 * Kept free of Convex/React so it can be unit-tested directly.
 */

export type SyncDecision = 'pull' | 'push' | 'none';

/** Newest save wins; a device with no save at all always adopts the cloud café. */
export function resolveSync(opts: {
  localSavedAt: number;
  localHasSave: boolean;
  cloud: { savedAt: number } | null;
}): SyncDecision {
  const { localSavedAt, localHasSave, cloud } = opts;
  if (!cloud) return localHasSave ? 'push' : 'none';
  if (!localHasSave) return 'pull';
  if (cloud.savedAt > localSavedAt) return 'pull';
  if (cloud.savedAt < localSavedAt) return 'push';
  return 'none';
}

/** Overlay a cloud blob on current defaults so saves from older game versions load safely. */
export function mergeSave<T extends { hasSave: boolean }>(defaults: T, data: unknown): T {
  const overlay = typeof data === 'object' && data !== null ? data : {};
  return { ...defaults, ...overlay, hasSave: true };
}
