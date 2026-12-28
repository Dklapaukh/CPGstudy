/*
 * The job-notices Edge Function's logic (supabase/functions/job-notices, feature 41): the words of
 * each notification, that only the phone it is for can read it, one whole run, and what the
 * service worker shows and opens.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDecipheriv, createECDH, hkdfSync, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { noticeWords, sendNotices } from '../supabase/functions/job-notices/notices.js';
import {
  encryptFor,
  isKeyPair,
  isPushService,
  PUSH_PUBLIC_KEY as SENDERS_KEY,
  SEND_LIMIT_MS,
} from '../supabase/functions/job-notices/webPush.js';
import { PUSH_PUBLIC_KEY } from '../src/constants.js';
import { ACCEPTED_MESSAGE } from '../src/acceptedJobs.js';
import { RUN_SENT_MESSAGE } from '../src/runOffers.js';

const NOW = Date.parse('2026-12-25T00:00:00Z');

/** A phone's push keys, and `read`, which opens a message as its browser would (RFC 8291). */
function fakePhone(endpoint) {
  const pair = createECDH('prime256v1');
  const publicKey = pair.generateKeys();
  const auth = randomBytes(16);
  const read = (body) => {
    const bytes = Buffer.from(body);
    const salt = bytes.subarray(0, 16);
    const senderKey = bytes.subarray(21, 21 + bytes[20]);
    const sealed = bytes.subarray(21 + bytes[20]);
    const info = Buffer.concat([Buffer.from('WebPush: info\0'), publicKey, senderKey]);
    const derive = (secret, itsSalt, itsInfo, length) =>
      Buffer.from(hkdfSync('sha256', secret, itsSalt, itsInfo, length));
    const secret = derive(pair.computeSecret(senderKey), auth, info, 32);
    const key = derive(secret, salt, 'Content-Encoding: aes128gcm\0', 16);
    const nonce = derive(secret, salt, 'Content-Encoding: nonce\0', 12);
    const opener = createDecipheriv('aes-128-gcm', key, nonce);
    opener.setAuthTag(sealed.subarray(-16));
    const record = Buffer.concat([opener.update(sealed.subarray(0, -16)), opener.final()]);
    assert.equal(record.at(-1), 2, 'the last record');
    return record.subarray(0, -1).toString();
  };
  const row = {
    endpoint,
    p256dh: publicKey.toString('base64url'),
    auth: auth.toString('base64url'),
  };
  return { row, read };
}

test('each kind says who, and nothing of the job', () => {
  assert.equal(noticeWords({ kind: 'job', from_name: 'Dana' }).title, 'Dana logged a job with you');
  assert.match(noticeWords({ kind: 'declined', from_name: 'Dana' }).title, /wasn’t theirs/);
  assert.match(noticeWords({ kind: 'debrief', from_name: '' }).title, /^Someone logged a debrief/);
  const fromMentor = noticeWords({ kind: 'mentor_debrief', from_name: 'Dana' });
  assert.equal(fromMentor.title, 'Dana logged a debrief with you');
  assert.doesNotMatch(fromMentor.body, /confirm/, 'a mentee has nothing to confirm (NT-C)');
  const shift = noticeWords({ kind: 'shift', from_name: 'Dana' });
  assert.equal(shift.title, 'Dana chose a shift colour');
  assert.equal(shift.page, 'manager', 'opens where it is confirmed (SK-CL)');
  const run = noticeWords({ kind: 'run', from_name: 'Dana', job: 'x' });
  assert.equal(run.title, 'Dana ran a verbal scenario with you');
  assert.deepEqual([run.page, run.job], ['scenarios', undefined], 'answered in the app (CS-I)');
  assert.equal(noticeWords({ kind: 'from-later' }), null);
});

test('a job can be accepted on its notification, which says when that confirms supervising (NT-G)', () => {
  const plain = noticeWords({ kind: 'job', from_name: 'Dana', job: 'offer-1', supervising: false });
  assert.equal(plain.job, 'offer-1');
  assert.doesNotMatch(plain.body, /supervising/);
  const supervising = noticeWords({ kind: 'simulation', job: 'offer-1', supervising: true });
  assert.match(supervising.body, /You’re down as supervising\. Adding it confirms that\./);
  assert.equal(supervising.supervising, true);
  assert.equal(noticeWords({ kind: 'debrief', job: 'x' }).job, undefined, 'only what is added');
  assert.equal(noticeWords({ kind: 'job', from_name: 'Dana' }).job, undefined, 'an older database');
});

test('only the phone it is for can read a message', async () => {
  const phone = fakePhone('https://push.test/a');
  const body = await encryptFor(phone.row, 'Dana logged a job – kia ora');
  assert.equal(phone.read(body), 'Dana logged a job – kia ora');
  assert.throws(() => fakePhone('x').read(body));
  assert.doesNotMatch(Buffer.from(body).toString('latin1'), /Dana/);
});

test('a run sends each notification, removes phones that have gone, and tries a failure again', async () => {
  const signing = createECDH('prime256v1');
  const publicKey = signing.generateKeys().toString('base64url');
  const privateKey = Buffer.concat([Buffer.alloc(32), signing.getPrivateKey()])
    .subarray(-32)
    .toString('base64url'); // always 32 bytes, as a short one is refused
  const phones = ['ok', 'gone', 'busy'].map((name) =>
    fakePhone(`https://fcm.googleapis.com/${name}`),
  );
  const notices = phones.map(({ row }) => ({ kind: 'job', from_name: 'Dana', ...row }));
  const asked = [];
  const fetchFn = async (url, options) => {
    asked.push([options.method, url, options]);
    if (url.endsWith('/rpc/take_notices')) return new Response(JSON.stringify(notices));
    if (url.includes('/rest/v1/')) return new Response(null, { status: 204 });
    return new Response(null, { status: { ok: 201, gone: 410, busy: 503 }[url.split('/').pop()] });
  };
  const counts = await sendNotices({
    supabaseUrl: 'https://db.test',
    secretKey: 'secret',
    privateKey,
    publicKey,
    now: NOW,
    fetchFn,
  });
  assert.deepEqual(counts, { sent: 1, removed: 1, failed: 1 });
  const [, , sent] = asked.find(([, url]) => url === 'https://fcm.googleapis.com/ok');
  assert.equal(JSON.parse(phones[0].read(sent.body)).title, 'Dana logged a job with you');
  assert.equal(sent.headers['Content-Encoding'], 'aes128gcm');
  assert.match(sent.headers.Authorization, /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=/);
  assert.equal(sent.headers.apikey, undefined, 'the secret key never goes to a push service');
  assert.equal(asked.filter(([, url]) => url === 'https://fcm.googleapis.com/busy').length, 2);
  assert.ok(
    asked.some(([method, url]) => method === 'DELETE' && url.includes('fcm.googleapis.com%2Fgone')),
    'the phone that has gone is forgotten',
  );
});

/** One run with one notification, to a phone at `endpoint`; `push` answers as its push service. */
async function runFor(endpoint, push) {
  const signing = createECDH('prime256v1');
  const publicKey = signing.generateKeys().toString('base64url');
  const privateKey = Buffer.concat([Buffer.alloc(32), signing.getPrivateKey()])
    .subarray(-32)
    .toString('base64url');
  const asked = [];
  const fetchFn = async (url, options) => {
    asked.push([options.method, url]);
    if (url.endsWith('/rpc/take_notices')) {
      return new Response(JSON.stringify([{ kind: 'job', ...fakePhone(endpoint).row }]));
    }
    if (url.includes('/rest/v1/')) return new Response(null, { status: 204 });
    return push(options);
  };
  const keys = { secretKey: 'secret', privateKey, publicKey, now: NOW, fetchFn, limitMs: 20 };
  const counts = await sendNotices({ supabaseUrl: 'https://db.test', ...keys });
  return { counts, asked };
}

test('a push service that never answers is given up on', { timeout: 2000 }, async () => {
  assert.equal(SEND_LIMIT_MS, 5000);
  const never = ({ signal }) =>
    new Promise((resolve, reject) => {
      const alive = setTimeout(resolve, 1500, new Response(null, { status: 201 }));
      signal?.addEventListener('abort', () => {
        clearTimeout(alive);
        reject(signal.reason);
      });
    });
  const { counts } = await runFor('https://fcm.googleapis.com/fcm/send/slow', never);
  assert.deepEqual(counts, { sent: 0, removed: 0, failed: 1 });
});

test('a slow phone, or a clean-up that fails, never holds up or loses anyone else’s', async () => {
  const phones = ['slow1', 'slow2', 'slow3', 'gone', 'ok'].map(
    (name) => fakePhone(`https://fcm.googleapis.com/${name}`).row,
  );
  const signing = createECDH('prime256v1');
  const publicKey = signing.generateKeys().toString('base64url');
  const privateKey = Buffer.concat([Buffer.alloc(32), signing.getPrivateKey()])
    .subarray(-32)
    .toString('base64url');
  const tried = [];
  const fetchFn = async (url, { signal }) => {
    if (url.endsWith('/rpc/take_notices')) {
      return new Response(JSON.stringify(phones.map((phone) => ({ kind: 'job', ...phone }))));
    }
    if (url.includes('/rest/v1/')) return new Response(null, { status: 503 });
    tried.push(url.split('/').pop());
    if (url.endsWith('ok')) return new Response(null, { status: 201 });
    if (url.endsWith('gone')) return new Response(null, { status: 410 });
    return new Promise((resolve, reject) => {
      const alive = setTimeout(resolve, 3000);
      signal.addEventListener('abort', () => {
        clearTimeout(alive);
        reject(signal.reason);
      });
    });
  };
  const began = Date.now();
  const keys = { secretKey: 's', privateKey, publicKey, now: NOW, fetchFn, limitMs: 200 };
  const counts = await sendNotices({ supabaseUrl: 'https://db.test', ...keys });
  assert.deepEqual(counts, { sent: 1, removed: 0, failed: 4 });
  assert.equal(tried.length, 5, 'one that took too long is not tried again, so never shown twice');
  assert.ok(Date.now() - began < 550, 'side by side');
});

test('only known push services are sent to; a phone at any other address is forgotten', async () => {
  for (const known of [
    'https://fcm.googleapis.com/fcm/send/a',
    'https://updates.push.services.mozilla.com/wpush/v2/a',
    'https://web.push.apple.com/a',
    'https://wns2-sg2p.notify.windows.com/w/?token=a',
  ]) {
    assert.equal(isPushService(known), true, known);
  }
  for (const other of [
    'https://example.test/a',
    'http://fcm.googleapis.com/a',
    'https://fcm.googleapis.com:8443/a',
    'https://fcm.googleapis.com@example.test/a',
    'https://fcm.googleapis.com.example.test/a',
    'https://evilnotify.windows.com/a',
    'https://notify.windows.com.example.test/a',
    'https://127.0.0.1/a',
    'not an address',
  ]) {
    assert.equal(isPushService(other), false, other);
  }
  const { counts, asked } = await runFor('https://example.test/hook', () => new Response());
  assert.deepEqual(counts, { sent: 0, removed: 1, failed: 0 });
  assert.ok(!asked.some(([, url]) => url.startsWith('https://example.test')), 'nothing sent there');
});

test('a push service that sends the request on elsewhere is not followed', async () => {
  let asked;
  await runFor('https://fcm.googleapis.com/a', (options) => {
    asked = options.redirect;
    return new Response(null, { status: 201 });
  });
  assert.equal(asked, 'manual');
});

test('a private key that is not the public key’s other half is noticed', async () => {
  const [one, two] = [0, 1].map(() => {
    const pair = createECDH('prime256v1');
    const publicKey = pair.generateKeys().toString('base64url');
    const bytes = Buffer.concat([Buffer.alloc(32), pair.getPrivateKey()]).subarray(-32);
    return { publicKey, privateKey: bytes.toString('base64url') };
  });
  assert.equal(await isKeyPair(one), true);
  assert.equal(await isKeyPair({ ...one, publicKey: two.publicKey }), false);
  assert.equal(await isKeyPair({ ...one, privateKey: 'not a key' }), false);
});

test('the sender signs with the app’s own key', () => assert.equal(SENDERS_KEY, PUSH_PUBLIC_KEY));

test('the phone shows it, and a tap opens Skills; the reminder still opens Activities', async () => {
  const heard = {};
  const shown = [];
  const opened = [];
  const self = {
    addEventListener: (name, listener) => (heard[name] = listener),
    registration: {
      scope: 'https://app.test/',
      showNotification: async (title, options) => shown.push({ title, ...options }),
    },
    clients: { matchAll: async () => [], openWindow: async (url) => opened.push(url) },
  };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), { self, URL, Response, console });
  const waits = [];
  const push = (data) =>
    heard.push({ data: data && { json: () => data }, waitUntil: (work) => waits.push(work) });
  push({ title: 'Dana logged a job with you', body: 'Tap to check it.' });
  push(null);
  push({ title: 'Dana chose a shift colour', page: 'manager' });
  push({ title: 'Dana ran a verbal scenario with you', page: 'scenarios' });
  await Promise.all(waits);
  assert.equal(shown[0].title, 'Dana logged a job with you');
  assert.equal(shown[0].tag, undefined, 'one for each job, never replacing another');
  assert.equal(shown[1].title, 'Guideline of the day');
  for (const { data } of shown) {
    heard.notificationclick({
      notification: { close() {}, data },
      waitUntil: (work) => waits.push(work),
    });
  }
  await Promise.all(waits);
  assert.deepEqual(opened, [
    'https://app.test/#skills',
    'https://app.test/#activities',
    'https://app.test/manager.html#shifts',
    'https://app.test/#scenarios',
  ]);
});

test('an open app is told of a scenario run as it comes and when it is tapped, and of nothing else (CS-J)', async () => {
  const heard = {};
  const told = [];
  const open = { url: 'https://app.test/#scenarios', postMessage: (message) => told.push(message) };
  Object.assign(open, { focus: async () => {}, navigate: async () => {} });
  const self = {
    addEventListener: (name, listener) => (heard[name] = listener),
    registration: { scope: 'https://app.test/', showNotification: async () => {} },
    clients: { matchAll: async () => [open], openWindow: async () => {} },
  };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), { self, URL, Response, console });
  const push = async (data) => {
    const waits = [];
    heard.push({ data: { json: () => data }, waitUntil: (work) => waits.push(work) });
    await Promise.all(waits);
  };
  await push({ title: 'Dana logged a job with you' });
  assert.deepEqual(told, []);
  await push({ title: 'Dana ran a verbal scenario with you', page: 'scenarios' });
  assert.deepEqual(told, [RUN_SENT_MESSAGE]);
  const waits = [];
  heard.notificationclick({
    notification: { close() {}, data: { address: './#scenarios' } },
    waitUntil: (work) => waits.push(work),
  });
  await Promise.all(waits);
  assert.deepEqual(told, [RUN_SENT_MESSAGE, RUN_SENT_MESSAGE], 'the page may have been asleep');
});

test('Add to my log on the notification notes the job for the app, and opens nothing (NT-G)', async () => {
  const heard = {};
  const shown = [];
  const opened = [];
  const told = [];
  const kept = new Map();
  let isFull = false;
  const self = {
    addEventListener: (name, listener) => (heard[name] = listener),
    registration: {
      scope: 'https://app.test/',
      showNotification: async (title, options) => shown.push({ title, ...options }),
    },
    clients: {
      matchAll: async () =>
        isFull ? [] : [{ url: 'https://app.test/', postMessage: (message) => told.push(message) }],
      openWindow: async (url) => opened.push(url),
    },
  };
  const caches = {
    open: async (name) => {
      if (isFull) throw new Error('full');
      return { put: async (key, note) => kept.set(`${name} ${key}`, await note.json()) };
    },
  };
  vm.runInNewContext(readFileSync('sw.js', 'utf8'), { self, caches, URL, Response, console });
  const waits = [];
  const waitUntil = (work) => waits.push(work);
  const json = () => ({ title: 'Dana logged a job with you', job: 'offer-1', supervising: true });
  heard.push({ data: { json }, waitUntil });
  const [{ actions, data }] = shown;
  assert.equal(actions[0].title, 'Add to my log');
  const press = async () => {
    const notification = { close() {}, data };
    heard.notificationclick({ notification, action: actions[0].action, waitUntil });
    await Promise.all(waits);
  };
  await press();
  const [[name, note]] = [...kept];
  assert.equal(name, 'cpg-accepted https://app.test/ https://app.test/accepted-offer-1');
  assert.deepEqual([note.job, note.isToldSupervising], ['offer-1', true]);
  assert.deepEqual(told, [ACCEPTED_MESSAGE], 'an open app adds it at once');
  assert.deepEqual(opened, []);
  isFull = true;
  await press();
  assert.deepEqual(opened, ['https://app.test/#skills'], 'could not be noted: the app asks');
});

// Supabase refuses these from the API ("DELETE requires a WHERE clause"); other databases do not, so
// `npm run check:schema` can't see it.
test('every delete and update in the database file says which rows', () => {
  const sql = readFileSync('supabase/schema.sql', 'utf8').replace(/--.*/g, '');
  const statements = sql.match(/\b(?:delete from|update) (?:public|auth)\.[^;]*/g);
  assert.ok(statements.length > 10);
  const whole = statements.filter((text) => !/\bwhere\b/.test(text.split(/\breturning\b/)[0]));
  assert.deepEqual(whole, []);
});
