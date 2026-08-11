import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';
import { mutation, query } from './_generated/server';

/** The signed-in player's cloud save, or null when signed out / never saved. */
export const get = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    return await ctx.db
      .query('saves')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .unique();
  },
});

/** Upsert the signed-in player's cloud save (one row per player). */
export const put = mutation({
  args: { data: v.any(), savedAt: v.number() },
  handler: async (ctx, { data, savedAt }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error('Not signed in');
    const existing = await ctx.db
      .query('saves')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { data, savedAt });
    } else {
      await ctx.db.insert('saves', { userId, data, savedAt });
    }
  },
});
