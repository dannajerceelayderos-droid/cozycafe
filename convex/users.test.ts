// @vitest-environment edge-runtime
import { expect, test } from 'vitest';
import { convexTest } from 'convex-test';
import { api } from './_generated/api';
import schema from './schema';

const modules = import.meta.glob(['./**/*.ts', './**/*.js', '!./**/*.test.ts']);

test('viewer returns null when not signed in', async () => {
  const t = convexTest(schema, modules);
  expect(await t.query(api.users.viewer, {})).toBeNull();
});

test('viewer returns the signed-in user’s own record', async () => {
  const t = convexTest(schema, modules);
  const userId = await t.run(async (ctx) => ctx.db.insert('users', { email: 'mira@example.com' }));
  const as = t.withIdentity({ subject: `${userId}|session` });
  const viewer = await as.query(api.users.viewer, {});
  expect(viewer?.email).toBe('mira@example.com');
});
