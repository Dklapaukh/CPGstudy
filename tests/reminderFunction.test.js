// Tests for the Guideline of the day reminder Edge Function's logic
// (supabase/functions/guideline-reminder/reminders.js, feature 33 GD-E): which phones are due,
// the signed VAPID token, one whole run, and that its copies of the app's rules are up to date.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  newZealandClock,
  phonesToRemind,
  vapidToken,
  runReminders,
} from '../supabase/functions/guideline-reminder/reminders.js';
import { SHARED_FILES, SHARED_FOLDER } from '../scripts/copy-edge-shared.js';
import { PUSH_PUBLIC_KEY } from '../src/constants.js';
import { guidelineOfDayNumber } from '../src/guidelineOfDay.js';

// Wednesday 16 Dec 2026, 08:05 in New Zealand (UTC+13): 19:05 UTC on the 15th.
const NOW = Date.parse('2026-12-15T19:05:00Z');
const DAY = Date.parse('2026-12-16T00:00:00Z') / 86400000;
const weekdays = (settings = { on: true }) => [
  {
    user_id: 'u1',
    id: 'study-days-off',
    n: JSON.stringify({ roster: { pattern: 'weekly', daysOff: [5, 6] } }),
  },
  { user_id: 'u1', id: 'guideline-of-day-reminder', n: JSON.stringify(settings) },
];
const phone = { endpoint: 'https://push.example.test/a', user_id: 'u1', last_sent_day: null };

test('New Zealand clock: day and time', () => {
  assert.deepEqual(newZealandClock(NOW), { day: DAY, time: '08:05' });
});

test('a phone is due 2 hours into the shift, once, and not once the day is done', () => {
  const at = (iso) => phonesToRemind([phone], weekdays(), Date.parse(iso));
  assert.equal(at('2026-12-15T21:29:00Z').length, 0, '10:29, shift 08:30 to 16:30');
  assert.equal(at('2026-12-15T21:30:00Z').length, 1, '10:30');
  assert.equal(
    phonesToRemind(
      [{ ...phone, last_sent_day: DAY }],
      weekdays(),
      Date.parse('2026-12-15T21:45:00Z'),
    ).length,
    0,
    'already sent today',
  );
  const doneNote = JSON.stringify({
    days: { [guidelineOfDayNumber(NOW)]: { id: 'cpg-1-1', done: true } },
  });
  const done = [...weekdays(), { user_id: 'u1', id: 'guideline-of-day', n: doneNote }];
  assert.equal(phonesToRemind([phone], done, Date.parse('2026-12-15T21:30:00Z')).length, 0);
  assert.equal(
    phonesToRemind([phone], weekdays({ on: false }), Date.parse('2026-12-15T21:30:00Z')).length,
    0,
    'turned off',
  );
});

/** A fresh key pair: { privateKey (base64url d), publicKey (base64url point), verifyKey }. */
async function testKeys() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, [
    'sign',
    'verify',
  ]);
  const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
  const raw = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const publicKey = Buffer.from(raw).toString('base64url');
  return { privateKey: jwk.d, publicKey, verifyKey: pair.publicKey };
}

test('the VAPID token is an ES256 JSON Web Token for the push service, signed by the key', async () => {
  const keys = await testKeys();
  const token = await vapidToken('https://push.example.test', keys.privateKey, NOW, keys.publicKey);
  const [header, claims, signature] = token.split('.');
  assert.deepEqual(JSON.parse(Buffer.from(header, 'base64url')), { typ: 'JWT', alg: 'ES256' });
  const body = JSON.parse(Buffer.from(claims, 'base64url'));
  assert.equal(body.aud, 'https://push.example.test');
  assert.equal(body.exp, Math.floor(NOW / 1000) + 12 * 3600);
  const valid = await crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    keys.verifyKey,
    Buffer.from(signature, 'base64url'),
    new TextEncoder().encode(`${header}.${claims}`),
  );
  assert.ok(valid);
  const other = await testKeys();
  await assert.rejects(
    vapidToken('https://push.example.test', other.privateKey, NOW, keys.publicKey),
  );
  assert.equal(PUSH_PUBLIC_KEY.length, 87, 'the app key is a 65-byte point');
});

test('one run sends to due phones, marks them sent and removes ended ones', async () => {
  const keys = await testKeys();
  const calls = { sent: [], removed: [] };
  const phones = [phone, { ...phone, endpoint: 'https://push.example.test/gone' }];
  const database = {
    subscriptions: async () => phones,
    entries: async (userIds) => (userIds.includes('u1') ? weekdays() : []),
    markSent: async (endpoint, day) => calls.sent.push([endpoint, day]),
    remove: async (endpoint) => calls.removed.push(endpoint),
  };
  const fetchFn = async (endpoint, options) => {
    assert.match(options.headers.Authorization, new RegExp(`^vapid t=.+, k=${keys.publicKey}$`));
    assert.equal(options.headers['Content-Length'], '0', 'an empty push');
    return { status: endpoint.endsWith('gone') ? 410 : 201 };
  };
  const now = Date.parse('2026-12-15T21:30:00Z');
  const counts = await runReminders({ database, ...keys, now, fetchFn });
  assert.deepEqual(counts, { sent: 1, removed: 1, failed: 0 });
  assert.deepEqual(calls.sent, [[phone.endpoint, DAY]]);
  assert.deepEqual(calls.removed, ['https://push.example.test/gone']);
});

test('the function’s copies of the app’s rules are up to date (scripts/copy-edge-shared.js)', () => {
  SHARED_FILES.forEach((file) => {
    assert.equal(
      readFileSync(`${SHARED_FOLDER}/${file}`, 'utf8'),
      readFileSync(`src/${file}`, 'utf8'),
      `${file}: run node scripts/copy-edge-shared.js`,
    );
  });
});
