/*
 * The Guideline of the day reminder sender (feature 33, GD-E), run every 15 minutes by pg_cron
 * through index.ts. For each phone in push_subscriptions it reads its account's roster, reminder
 * settings and guideline-of-the-day days (three entries), and sends a web push when a reminder
 * is due by the same rules as the app (shared/, copied from src/ by
 * scripts/copy-edge-shared.js). The push carries no message (so nothing needs encrypting); the
 * service worker shows the reminder text. Phones the push service no longer knows are removed.
 * Everything from outside is passed in, so it is tested in Node without Deno or a network.
 * Depends on shared/roster.js, shared/reminderRules.js, shared/guidelineOfDay.js and
 * shared/constants.js.
 */
import { parseDaysOff } from './shared/roster.js';
import { reminderDue, parseReminderSettings } from './shared/reminderRules.js';
import { parseGuidelineOfDay, doneOnDay, guidelineOfDayNumber } from './shared/guidelineOfDay.js';
import {
  DAYS_OFF_ENTRY_ID,
  REMINDER_ENTRY_ID,
  GUIDELINE_OF_DAY_ENTRY_ID,
  GUIDELINE_OF_DAY_TIME_ZONE,
  PUSH_PUBLIC_KEY,
} from './shared/constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;
// How long a push service keeps an undelivered reminder: it is no use after the shift's first
// hours.
export const REMINDER_TTL_SECONDS = 3 * 60 * 60;
const JWT_LIFETIME_SECONDS = 12 * 60 * 60;
// Who sends the pushes, as push services ask (a page about the app).
export const PUSH_CONTACT = 'https://dklapaukh.github.io/CPGstudy/';
// Push service replies meaning the phone's subscription has ended.
const GONE_STATUSES = [404, 410];

const clockFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: GUIDELINE_OF_DAY_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** New Zealand's calendar day number and clock time ('HH:MM') at `milliseconds`. */
export function newZealandClock(milliseconds) {
  const parts = Object.fromEntries(
    clockFormat.formatToParts(new Date(milliseconds)).map((part) => [part.type, part.value]),
  );
  const day = Date.parse(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`) / DAY_MS;
  return { day, time: `${parts.hour}:${parts.minute}` };
}

/** The entries notes of one account, by id, from rows { user_id, id, n }. */
function notesByAccount(entryRows) {
  const notes = {};
  entryRows.forEach((row) => {
    notes[row.user_id] = notes[row.user_id] || {};
    notes[row.user_id][row.id] = row.n;
  });
  return notes;
}

/**
 * The phones to remind now: the subscription rows whose account has a reminder due at `now`
 * (milliseconds) and has not done today's guideline. `entryRows` are the accounts' three entries.
 */
export function phonesToRemind(subscriptions, entryRows, now) {
  const { day, time } = newZealandClock(now);
  const notes = notesByAccount(entryRows);
  return subscriptions.filter((subscription) => {
    const account = notes[subscription.user_id] || {};
    const { roster, extraDays } = parseDaysOff(account[DAYS_OFF_ENTRY_ID]);
    const days = parseGuidelineOfDay(account[GUIDELINE_OF_DAY_ENTRY_ID]);
    return reminderDue({
      roster,
      extraDays,
      settings: parseReminderSettings(account[REMINDER_ENTRY_ID]),
      day,
      nowTime: time,
      lastSentDay: subscription.last_sent_day,
      isDone: doneOnDay(days, guidelineOfDayNumber(now)),
    });
  });
}

/** Bytes as base64url, as JSON Web Tokens and push services write them. */
const base64Url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/** Text as base64url of its UTF-8 bytes. */
const textBase64Url = (text) => base64Url(new TextEncoder().encode(text));

/** The private key (base64url `d`) with its public key, as a signing key. */
function signingKey(privateKey, publicKey) {
  const publicBytes = Uint8Array.from(
    atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')),
    (character) => character.charCodeAt(0),
  );
  const jwk = {
    kty: 'EC',
    crv: 'P-256',
    x: base64Url(publicBytes.slice(1, 33)),
    y: base64Url(publicBytes.slice(33, 65)),
    d: privateKey,
  };
  return crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, [
    'sign',
  ]);
}

/**
 * The VAPID token for one push service (`audience`, its origin): a JSON Web Token signed with
 * ES256, valid for 12 hours from `now` (milliseconds). `publicKey` is the app's, except in tests.
 */
export async function vapidToken(audience, privateKey, now, publicKey = PUSH_PUBLIC_KEY) {
  const header = textBase64Url(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const claims = textBase64Url(
    JSON.stringify({
      aud: audience,
      exp: Math.floor(now / 1000) + JWT_LIFETIME_SECONDS,
      sub: PUSH_CONTACT,
    }),
  );
  const unsigned = `${header}.${claims}`;
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    await signingKey(privateKey, publicKey),
    new TextEncoder().encode(unsigned),
  );
  return `${unsigned}.${base64Url(signature)}`;
}

/** Sends one empty push to a phone; returns the push service's status. */
export async function sendPush(endpoint, { privateKey, publicKey, now, fetchFn }) {
  const token = await vapidToken(new URL(endpoint).origin, privateKey, now, publicKey);
  const reply = await fetchFn(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `vapid t=${token}, k=${publicKey}`,
      TTL: String(REMINDER_TTL_SECONDS),
      Urgency: 'normal',
      'Content-Length': '0',
    },
  });
  return reply.status;
}

/**
 * One run: finds the phones to remind and sends to each. `database` has subscriptions(),
 * entries(userIds), markSent(endpoint, day) and remove(endpoint); `publicKey` is the app's except
 * in tests. Returns { sent, removed, failed }.
 */
export async function runReminders({
  database,
  privateKey,
  publicKey = PUSH_PUBLIC_KEY,
  now,
  fetchFn,
}) {
  const subscriptions = await database.subscriptions();
  if (subscriptions.length === 0) return { sent: 0, removed: 0, failed: 0 };
  const userIds = [...new Set(subscriptions.map((row) => row.user_id))];
  const due = phonesToRemind(subscriptions, await database.entries(userIds), now);
  const { day } = newZealandClock(now);
  const counts = { sent: 0, removed: 0, failed: 0 };
  for (const phone of due) {
    const keys = { privateKey, publicKey, now, fetchFn };
    const status = await sendPush(phone.endpoint, keys).catch((error) => {
      console.error('Push failed', error);
      return 0;
    });
    if (status >= 200 && status < 300) {
      await database.markSent(phone.endpoint, day);
      counts.sent += 1;
    } else if (GONE_STATUSES.includes(status)) {
      await database.remove(phone.endpoint);
      counts.removed += 1;
    } else {
      counts.failed += 1; // tried again at the next run, while the reminder is still due
    }
  }
  return counts;
}

/**
 * The database calls runReminders needs, through Supabase's REST interface with the secret key
 * (which bypasses row level security, so the sender sees every account's three entries).
 */
export function restDatabase(supabaseUrl, secretKey, fetchFn) {
  const request = async (path, options = {}) => {
    const reply = await fetchFn(`${supabaseUrl}/rest/v1/${path}`, {
      ...options,
      headers: { apikey: secretKey, 'Content-Type': 'application/json', ...options.headers },
    });
    if (!reply.ok) throw new Error(`Database replied ${reply.status} to ${path.split('?')[0]}`);
    return options.method ? null : reply.json();
  };
  const ids = [DAYS_OFF_ENTRY_ID, REMINDER_ENTRY_ID, GUIDELINE_OF_DAY_ENTRY_ID].join(',');
  const byEndpoint = (endpoint) => `push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`;
  return {
    subscriptions: () => request('push_subscriptions?select=endpoint,user_id,last_sent_day'),
    entries: (userIds) =>
      request(`entries?select=user_id,id,n&id=in.(${ids})&user_id=in.(${userIds.join(',')})`),
    markSent: (endpoint, day) =>
      request(byEndpoint(endpoint), {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ last_sent_day: day }),
      }),
    remove: (endpoint) => request(byEndpoint(endpoint), { method: 'DELETE' }),
  };
}
