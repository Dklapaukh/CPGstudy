// A simulated browser (jsdom) for the screen tests: a page of the app (the study app by default)
// at `url`, with any request to Supabase answered by `answer(path, options)`. Also a small fake
// account database (`fakeAccountDatabase`) for tests that sign in and sync.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { fakeToken } from './fakeToken.js';
import { SUPABASE_URL, INSTALL_RECORD_KEY, TOUR_SEEN_KEY } from '../src/constants.js';

const LONG_WAIT_MS = 10000;

/** A fetch reply with this status and JSON body (null for none). */
export const reply = (status, body, serverTime) => ({
  headers: new Headers(serverTime ? { date: new Date(serverTime).toUTCString() } : {}),
  status,
  ok: status < 300,
  json: async () => body,
  text: async () => (body === null ? '' : JSON.stringify(body)),
});

/**
 * Makes the page and its globals. `page` is the HTML file ('index.html', 'manager.html' or
 * 'editor.html'); `storage` is put in localStorage before the app starts; `other(address,
 * options)` may answer any request that is not to Supabase (it returns undefined to pass).
 * The Get the app screen counts as shown already, unless `installRecord` says otherwise (feature
 * 40), and the walkthrough too, unless `isTourSeen` is false (feature 60); `phone` is { userAgent, maxTouchPoints, standalone } for a phone rather than a computer.
 */
export function startFakeBrowser({
  url,
  storage = {},
  answer,
  page = 'index.html',
  other,
  installRecord = { shown: true },
  isTourSeen = true,
  phone = {},
}) {
  const html = readFileSync(page, 'utf8').replace(/<script[^>]*><\/script>/, '');
  const dom = new JSDOM(html, { url, pretendToBeVisual: true });
  dom.window.scrollTo = () => {};
  dom.window.localStorage.setItem(INSTALL_RECORD_KEY, JSON.stringify(installRecord));
  if (isTourSeen) dom.window.localStorage.setItem(TOUR_SEEN_KEY, '1');
  Object.entries(phone).forEach(([name, value]) =>
    Object.defineProperty(dom.window.navigator, name, { value, configurable: true }),
  );
  Object.entries(storage).forEach(([key, value]) => dom.window.localStorage.setItem(key, value));
  const realSetInterval = globalThis.setInterval;
  const realSetTimeout = globalThis.setTimeout;
  const globals = {
    window: dom.window,
    document: dom.window.document,
    localStorage: dom.window.localStorage,
    sessionStorage: dom.window.sessionStorage,
    location: dom.window.location,
    history: dom.window.history,
    Event: dom.window.Event,
    MutationObserver: dom.window.MutationObserver,
    setInterval: (fn, ms) => realSetInterval(fn, ms).unref(),
    // The app's long waits must not keep a finished test file open.
    setTimeout: (fn, ms, ...rest) => {
      const timer = realSetTimeout(fn, ms, ...rest);
      return ms >= LONG_WAIT_MS ? timer.unref() : timer;
    },
    fetch: async (address, options = {}) => {
      const answered = other && other(String(address), options);
      if (answered !== undefined) return answered;
      if (String(address).startsWith('version.json')) {
        return reply(200, JSON.parse(readFileSync('version.json', 'utf8')));
      }
      if (String(address).startsWith(SUPABASE_URL)) {
        return answer(String(address).slice(SUPABASE_URL.length + 1), options);
      }
      throw new Error(`Unexpected request to ${address}`); // nothing else may be reached
    },
  };
  Object.entries(globals).forEach(([key, value]) => {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  });
  Object.defineProperty(globalThis, 'navigator', {
    value: dom.window.navigator,
    configurable: true,
  });
  const fire = (type) => (element) =>
    element.dispatchEvent(new dom.window.Event(type, { bubbles: true }));
  return {
    dom,
    $: (selector) => dom.window.document.querySelector(selector),
    click: fire('click'),
    submit: fire('submit'),
  };
}

/* ---------- A fake database of accounts ---------- */

const ENTRIES_PAGE_PATH = 'rest/v1/entries?select';
const ENTRIES_SAVE_PATH = 'rest/v1/entries?on_conflict';
const PROFILES_PATH = 'rest/v1/profiles';
const PUSH_PATH = 'rest/v1/push_subscriptions';
const FAR_FUTURE_SECONDS = 4000000000;

/** The account id inside a request's `Authorization: Bearer <token>` header, or ''. */
function userIdOfRequest(options) {
  const token = String((options.headers || {}).Authorization || '').replace('Bearer ', '');
  try {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).sub || '';
  } catch {
    return ''; // not a token: no account
  }
}

/**
 * A fake Supabase with accounts. `accounts` is [{ email, password, userId, name }]. It answers
 * sign-up, sign-in (a wrong email or password is refused), sign-out, each account's entries (saved with
 * the newest edit of an entry winning, read page by page after `t`) and its profile name.
 * `rowsOf(userId)` is the live { id: { s, n, t } } of an account's saved entries; `requests` is
 * every request seen, as { path, method, body, headers }. With `emailCode`, "Confirm email" is on: a
 * new account signs in only after that code.
 */
export function fakeAccountDatabase(startingAccounts, { emailCode } = {}) {
  const accounts = [...startingAccounts];
  const rows = {};
  const names = Object.fromEntries(accounts.map((account) => [account.userId, account.name]));
  const requests = [];
  const rowsOf = (userId) => (rows[userId] = rows[userId] || {});

  /** Sign-in tokens for an account, as Supabase gives them. */
  const tokensOf = (account) => ({
    access_token: fakeToken({
      sub: account.userId,
      exp: FAR_FUTURE_SECONDS,
      email: account.email,
      user_metadata: { name: account.name },
    }),
    refresh_token: `refresh-${account.userId}`,
    expires_in: 3600,
  });

  /** One page of the signed-in account's entries, edited after the address's `t=gt.` value. */
  function entriesPage(path, userId) {
    const query = new URLSearchParams(path.split('?')[1]);
    // Either t=gt.<time>, or or=(t.gt.<time>,id.in.("a","b")) with ids wanted whatever their time.
    const [, orAfter, orIds] =
      (query.get('or') || '').match(/^\(t\.gt\.(\d+),id\.in\.\((.*)\)\)$/) || [];
    const after = Number(orAfter || String(query.get('t') || 'gt.0').slice(3));
    const wanted = (orIds || '').split(',').map((id) => id.replace(/"/g, ''));
    const offset = Number(query.get('offset') || 0);
    const limit = Number(query.get('limit') || 1000);
    const list = Object.entries(rowsOf(userId))
      .filter(([id, entry]) => entry.t > after || wanted.includes(id))
      .sort(([first], [second]) => (first < second ? -1 : 1))
      .map(([id, entry]) => ({ id, ...entry }));
    return list.slice(offset, offset + limit);
  }

  function answer(path, options) {
    const body = options.body ? JSON.parse(options.body) : null;
    requests.push({ path, method: options.method, body, headers: options.headers });
    const userId = userIdOfRequest(options);
    if (path.startsWith('auth/v1/token?grant_type=password')) {
      const account = accounts.find(
        (candidate) => candidate.email === body.email && candidate.password === body.password,
      );
      if (account && account.isWaiting) return reply(400, { error_code: 'email_not_confirmed' });
      return account
        ? reply(200, tokensOf(account))
        : reply(400, { error_code: 'invalid_credentials' });
    }
    if (path === 'auth/v1/resend') return reply(200, {});
    if (path === 'auth/v1/verify') {
      const account = accounts.find((candidate) => candidate.email === body.email);
      if (!account || body.token !== emailCode) return reply(403, { error_code: 'otp_expired' });
      account.isWaiting = false;
      return reply(200, tokensOf(account));
    }
    if (path === 'auth/v1/signup') {
      if (emailCode && accounts.some(({ email }) => email === body.email)) {
        return reply(200, { id: 'made-up', identities: [] });
      }
      const account = {
        email: body.email,
        password: body.password,
        userId: `user-${accounts.length + 1}`,
        name: (body.data || {}).name || '',
        isWaiting: Boolean(emailCode),
      };
      accounts.push(account);
      names[account.userId] = account.name;
      if (emailCode) return reply(200, { id: account.userId, identities: [{}] });
      return reply(200, { ...tokensOf(account), user: { id: account.userId } });
    }
    if (path === 'auth/v1/logout') return reply(204, null);
    if (path.startsWith(ENTRIES_PAGE_PATH)) return reply(200, entriesPage(path, userId));
    if (path.startsWith(ENTRIES_SAVE_PATH)) {
      body.forEach(({ id, s, n, t }) => {
        const saved = rowsOf(userId)[id];
        if (!saved || saved.t <= t) rowsOf(userId)[id] = { s, n, t };
      });
      return reply(201, null);
    }
    if (path.startsWith(PROFILES_PATH)) {
      if (options.method === 'PATCH') names[userId] = body.name;
      return reply(200, [{ name: names[userId] || '' }]);
    }
    if (path.startsWith(PUSH_PATH)) return answerPush(path, options.method, body, userId);
    return reply(404, null);
  }

  // Push subscriptions (Guideline of the day reminder), by endpoint: { user_id, p256dh, auth }.
  const pushSubscriptions = {};

  /** Adds or replaces a phone's subscription, or removes one by its endpoint. */
  function answerPush(path, method, body, userId) {
    if (method === 'DELETE') {
      delete pushSubscriptions[decodeURIComponent(path.split('endpoint=eq.')[1])];
      return reply(204, null);
    }
    if (!body) {
      const own = Object.entries(pushSubscriptions).filter(([, row]) => row.user_id === userId);
      return reply(
        200,
        own.map(([endpoint]) => ({ endpoint })),
      );
    }
    pushSubscriptions[body.endpoint] = { user_id: userId, p256dh: body.p256dh, auth: body.auth };
    return reply(201, null);
  }

  return { answer, requests, rowsOf, pushSubscriptions };
}
