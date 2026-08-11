import { ConvexReactClient } from 'convex/react';

/**
 * Cloud saves are optional: without a VITE_CONVEX_URL (e.g. the single-file
 * build) the game runs exactly as before, saving to this browser only.
 */
const url = import.meta.env.VITE_CONVEX_URL as string | undefined;

export const cloudEnabled = Boolean(url);
export const convex = url ? new ConvexReactClient(url) : null;
