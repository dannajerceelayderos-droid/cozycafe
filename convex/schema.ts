import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';
import { authTables } from '@convex-dev/auth/server';

export default defineSchema({
  ...authTables,
  // One cloud save per player. `data` is the game's Persisted blob; its shape
  // is owned by the client (gameStore) so old and new game versions can both load.
  saves: defineTable({
    userId: v.id('users'),
    data: v.any(),
    savedAt: v.number(),
  }).index('by_user', ['userId']),
});
