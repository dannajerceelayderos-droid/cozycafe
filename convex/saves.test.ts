// @vitest-environment edge-runtime
import { describe, expect, test } from 'vitest';
import { convexTest } from 'convex-test';
import { api } from './_generated/api';
import type { Id } from './_generated/dataModel';
import schema from './schema';

const modules = import.meta.glob(['./**/*.ts', './**/*.js', '!./**/*.test.ts']);

function setup() {
  return convexTest(schema, modules);
}

/** Insert a user row and return a test harness authenticated as that user. */
async function signedIn(t: ReturnType<typeof setup>, name: string) {
  const userId: Id<'users'> = await t.run(async (ctx) => {
    return await ctx.db.insert('users', { email: `${name}@example.com` });
  });
  // Convex Auth encodes identity.subject as `${userId}|${sessionId}`
  return { userId, as: t.withIdentity({ subject: `${userId}|session-${name}` }) };
}

const SAVE = { coins: 420, day: 7, theme: 'classic' };

describe('saves.put', () => {
  test('creates a save that saves.get returns', async () => {
    const t = setup();
    const { as } = await signedIn(t, 'mira');

    await as.mutation(api.saves.put, { data: SAVE, savedAt: 1000 });

    const save = await as.query(api.saves.get, {});
    expect(save?.data).toEqual(SAVE);
    expect(save?.savedAt).toBe(1000);
  });

  test('overwrites the previous save instead of adding a second row', async () => {
    const t = setup();
    const { as, userId } = await signedIn(t, 'mira');

    await as.mutation(api.saves.put, { data: SAVE, savedAt: 1000 });
    await as.mutation(api.saves.put, { data: { ...SAVE, coins: 999 }, savedAt: 2000 });

    const rows = await t.run(async (ctx) =>
      ctx.db
        .query('saves')
        .withIndex('by_user', (q) => q.eq('userId', userId))
        .collect(),
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].data.coins).toBe(999);
    expect(rows[0].savedAt).toBe(2000);
  });

  test('rejects when not signed in', async () => {
    const t = setup();
    await expect(t.mutation(api.saves.put, { data: SAVE, savedAt: 1000 })).rejects.toThrow(
      'Not signed in',
    );
  });
});

describe('saves.get', () => {
  test('returns null when the player has no cloud save yet', async () => {
    const t = setup();
    const { as } = await signedIn(t, 'mira');
    expect(await as.query(api.saves.get, {})).toBeNull();
  });

  test('returns null when not signed in', async () => {
    const t = setup();
    expect(await t.query(api.saves.get, {})).toBeNull();
  });

  test('never returns another player’s save', async () => {
    const t = setup();
    const mira = await signedIn(t, 'mira');
    const juno = await signedIn(t, 'juno');

    await mira.as.mutation(api.saves.put, { data: SAVE, savedAt: 1000 });

    expect(await juno.as.query(api.saves.get, {})).toBeNull();
  });
});
