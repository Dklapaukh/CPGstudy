/*
 * The screen that offers notifications (NT-H, docs/notifications.md) for someone already signed in: it shows
 * as the installed app next opens from its icon, over the screen it opens on.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startFakeBrowser, fakeAccountDatabase } from './fakeSupabaseBrowser.js';
import { fakeToken } from './fakeToken.js';
import { STORAGE_KEY, SUPABASE_SESSION_KEY, PUSH_USES_KEY } from '../src/constants.js';

const ME = 'user-kim';
const FAR_FUTURE_SECONDS = 4000000000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const { answer } = fakeAccountDatabase([
  { email: 'kim@example.test', password: 'long-password', userId: ME, name: 'Kim Example' },
]);

test('asks as the app opens from its icon, then leaves the app as it opened', async () => {
  const { dom, $, click } = startFakeBrowser({
    url: 'https://example.test/#activities',
    storage: {
      [STORAGE_KEY]: JSON.stringify({ c: ME, l: 'Kim Example', a: 1, s: {}, p: {} }),
      [SUPABASE_SESSION_KEY]: JSON.stringify({
        accessToken: fakeToken({ sub: ME, exp: FAR_FUTURE_SECONDS }),
        refreshToken: 'r',
        userId: ME,
        expiresAt: FAR_FUTURE_SECONDS * 1000,
      }),
    },
    answer,
    phone: { standalone: true },
  });
  dom.window.PushManager = function PushManager() {};
  dom.window.Notification = { permission: 'default' };
  Object.defineProperty(dom.window.navigator, 'serviceWorker', {
    value: { register: async () => {}, getRegistration: async () => {}, addEventListener() {} },
  });
  await import('../src/main.js');
  await sleep(80);
  assert.ok($('.notice-ask'));
  assert.equal(JSON.parse(localStorage.getItem(PUSH_USES_KEY))[ME].noticesAsked, true);
  click($('[data-action="notices-not-now"]'));
  await sleep(80);
  assert.ok($('.activities-screen'));
  assert.equal(location.hash, '#activities');
});
