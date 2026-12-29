/*
 * What the job-notices Edge Function does (feature 41): takes the notifications waiting in the
 * database (take_notices, which gives each only once), words them, and sends each to the person's
 * phones. A phone the push service no longer knows is removed. Everything from outside is passed
 * in, so it is tested in Node (tests/jobNotices.test.js). Depends on webPush.js.
 */
import { sendWebPush, isKeyPair, PUSH_PUBLIC_KEY } from './webPush.js';

// Push service replies meaning the phone's subscription has ended.
const GONE_STATUSES = [404, 410];
const TRIES = 2;
const AT_ONCE = 20; // phones sent to side by side

// The kinds that can be accepted from the notification itself (NT-G).
const ACCEPTABLE_KINDS = ['job', 'simulation'];
const SUPERVISING_BODY =
  'You’re down as supervising. Adding it confirms that. Tap to check it first.';

// The words by kind: who, never what the job was, as a phone shows them while locked.
const WORDS = {
  job: (name) => [`${name} logged a job with you`, 'Tap to check it and add it to your log.'],
  simulation: (name) => [
    `${name} logged a simulation with you`,
    'Tap to check it and add it to your log.',
  ],
  declined: (name) => [
    `${name} says a job wasn’t theirs`,
    'Tap to check who was on the job you logged.',
  ],
  debrief: (name) => [`${name} logged a debrief with you`, 'Tap to check and confirm it.'],
  // Written by the mentor, so nothing to confirm (NT-C).
  mentor_debrief: (name) => [`${name} logged a debrief with you`, 'Tap to see it in your log.'],
  // To the owner and managers (SK-CL).
  shift: (name) => [`${name} chose a shift colour`, 'Tap to say whether it is right.', 'manager'],
  // Never which scenario or how it went (CS-I).
  run: (name) => [
    `${name} ran a verbal scenario with you`,
    'Tap to see it and add it to your record.',
    'scenarios',
  ],
};

/**
 * What a phone shows for a notification: { title, body }, with the `page` a tap opens when it is not
 * Skills, or null for a kind not known here. A job to add also has its id (`job`), so the phone can offer
 * to accept it there, and `supervising` when the words said that accepting confirms supervising (NT-G).
 */
export function noticeWords({ kind, from_name: name, job, supervising }) {
  const words = WORDS[kind];
  if (!words) return null;
  const [title, body, page] = words(name || 'Someone');
  if (job && ACCEPTABLE_KINDS.includes(kind)) {
    return supervising
      ? { title, body: SUPERVISING_BODY, job, supervising: true }
      : { title, body, job };
  }
  return { title, body, ...(page ? { page } : {}) };
}

/**
 * Sends to one phone, once more if the push service fails, but not after its time ran out, as it may
 * have been shown; returns its last status, 0 for none.
 */
async function sendTo(phone, text, keys) {
  let status = 0;
  let isOutOfTime = false;
  for (let attempt = 0; attempt < TRIES && !isOutOfTime; attempt += 1) {
    status = await sendWebPush(phone, text, keys).catch((error) => {
      console.error('Push failed', error);
      isOutOfTime = error.name === 'TimeoutError';
      return 0;
    });
    if (status > 0 && status < 500) return status;
  }
  return status;
}

/** One run. Returns { sent, removed, failed }. `publicKey` is the app's, except in tests. */
export async function sendNotices({
  supabaseUrl,
  secretKey,
  privateKey,
  publicKey = PUSH_PUBLIC_KEY,
  now,
  fetchFn,
  limitMs,
}) {
  const request = async (path, options) => {
    const reply = await fetchFn(`${supabaseUrl}/rest/v1/${path}`, {
      ...options,
      headers: { apikey: secretKey, 'Content-Type': 'application/json' },
    });
    if (!reply.ok) throw new Error(`Database replied ${reply.status} to ${path.split('?')[0]}`);
    return reply;
  };
  const taken = await request('rpc/take_notices', { method: 'POST', body: '{}' });
  /** True once the database has forgotten a phone that has gone; false when it can't just now. */
  const forgetPhone = (endpoint) =>
    request(`notice_phones?endpoint=eq.${encodeURIComponent(endpoint)}`, { method: 'DELETE' }).then(
      () => true,
      (error) => {
        console.error('A phone that has gone was not forgotten', error);
        return false;
      },
    );
  const counts = { sent: 0, removed: 0, failed: 0 };
  const sendOne = async (notice) => {
    const words = noticeWords(notice);
    if (!words) return;
    const status = await sendTo(notice, JSON.stringify(words), {
      privateKey,
      publicKey,
      now,
      fetchFn,
      limitMs,
    });
    if (status >= 200 && status < 300) counts.sent += 1;
    else if (GONE_STATUSES.includes(status) && (await forgetPhone(notice.endpoint))) {
      counts.removed += 1;
    } else counts.failed += 1; // the app still shows it, with a dot on Skills
  };
  // Already taken from the database, so one phone that is slow or fails never holds up the others.
  const waiting = await taken.json();
  while (waiting.length > 0) await Promise.all(waiting.splice(0, AT_ONCE).map(sendOne));
  if (counts.failed > 0 && !(await isKeyPair({ privateKey, publicKey }))) {
    console.error('VAPID_PRIVATE_KEY is not the other half of the public key');
  }
  return counts;
}
