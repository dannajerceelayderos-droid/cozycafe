import { ConvexReactClient } from 'convex/react';

/**
 * The game is always cloud-ready: a Convex URL must be baked into every build.
 * Locally `npx convex dev` writes it to .env.local; on Vercel the build command
 * (`npx convex deploy --cmd 'npm run build'`) injects the production URL.
 */
const url = import.meta.env.VITE_CONVEX_URL as string | undefined;

if (!url) {
  throw new Error(
    'VITE_CONVEX_URL is missing. Run `npx convex dev` for local play, or build via `npx convex deploy` so the cloud backend is wired in.',
  );
}

export const convex = new ConvexReactClient(url);
