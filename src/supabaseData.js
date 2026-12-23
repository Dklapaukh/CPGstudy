/*
 * The signed-in person's data in the Supabase database (feature 25, docs/supabase.md): loading
 * and saving entries, their name, and the functions the database offers (for example
 * add_mentor). Row level security lets each person reach only their own rows.
 * Depends on constants.js, clock.js, fetchWithTimeout.js and supabaseAuth.js.
 */
import { fetchWithTimeout } from './fetchWithTimeout.js';
import { noteServerTime } from './clock.js';
import { currentAccessToken, renewNow, tokenClaims } from './supabaseAuth.js';
import {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  ENTRIES_PAGE_SIZE,
  STORABLE_ENTRY_ID,
  MAX_ENTRY_NOTE_LENGTH,
} from './constants.js';

/** Thrown when nobody is signed in any more, so the app must ask them to sign in again. */
export class SignedOutError extends Error {}

/** Thrown when the sign-in on this browser now belongs to a different account. */
export class AccountChangedError extends SignedOutError {}

/** Thrown when the database answered but refused (a rule or a function said no), with its status. */
export class DatabaseRefusedError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Replies that mean something in the request itself will never be accepted, however often it is
// sent (bad text, a broken rule, too long), unlike a busy server or a sign-in problem.
const REFUSED_FOR_GOOD_STATUSES = [400, 409, 413, 422];

/* ---------- Pure helpers ---------- */

/** True when the database will accept this change (see STORABLE_ENTRY_ID). */
export const isStorableChange = (change) =>
  STORABLE_ENTRY_ID.test(change.id) &&
  typeof change.n === 'string' &&
  change.n.length <= MAX_ENTRY_NOTE_LENGTH;

/** Database rows [{ id, s, n, t }] as the app's entries { id: { s, n, t } }. */
export function entriesFromRows(rows) {
  const entries = {};
  rows.forEach((row) => {
    entries[row.id] = { s: row.s, n: row.n, t: Number(row.t) };
  });
  return entries;
}

/**
 * The address that asks for one page of entries edited after `since` (0 = all), with those named
 * in `ids` whenever they were edited.
 */
export function entriesPageAddress(since, offset, ids = []) {
  const query = new URLSearchParams({ select: 'id,s,n,t', order: 'id' });
  const quotedIds = ids.map((id) => `"${id}"`).join(',');
  if (since > 0 && ids.length) query.set('or', `(t.gt.${since},id.in.(${quotedIds}))`);
  else if (since > 0) query.set('t', `gt.${since}`);
  query.set('limit', String(ENTRIES_PAGE_SIZE));
  query.set('offset', String(offset));
  return `entries?${query}`;
}

/* ---------- Requests ---------- */

/** One request to the database with the given sign-in token. */
function databaseFetch(path, options, accessToken) {
  return fetchWithTimeout(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: options.method || 'GET',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.prefer ? { Prefer: options.prefer } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
}

/**
 * The token, once it is checked to belong to `userId` (not checked when that is undefined). The
 * sign-in is shared with the manager and editor pages, so it can change while a tracker is open.
 */
function tokenFor(accessToken, userId) {
  if (!accessToken) throw new SignedOutError();
  const claims = tokenClaims(accessToken);
  if (userId !== undefined && (!claims || claims.sub !== userId)) throw new AccountChangedError();
  return accessToken;
}

/**
 * Sends a request to the database and returns its JSON reply (null when it has none). A refused
 * token is renewed once and the request repeated. Throws SignedOutError when nobody is signed
 * in, AccountChangedError when `options.userId` is not who is signed in, and an Error when
 * offline or refused.
 */
async function databaseRequest(path, options = {}) {
  const accessToken = tokenFor(await currentAccessToken(), options.userId);
  let response = await databaseFetch(path, options, accessToken);
  if (response.status === 401) {
    const renewedToken = tokenFor(await renewNow(), options.userId);
    response = await databaseFetch(path, options, renewedToken);
  }
  if (!response.ok) {
    throw new DatabaseRefusedError(
      `The database refused the request (${response.status})`,
      response.status,
    );
  }
  noteServerTime(Date.parse(response.headers?.get('date')));
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

/**
 * Every row a table or function gives for `path` (a PostgREST address with its own select and
 * order), page by page, since the database sends at most ENTRIES_PAGE_SIZE rows at a time.
 */
export async function readAllRows(path, userId) {
  const rows = [];
  const joiner = path.includes('?') ? '&' : '?';
  for (let offset = 0; ; offset += ENTRIES_PAGE_SIZE) {
    const page = await databaseRequest(
      `${path}${joiner}limit=${ENTRIES_PAGE_SIZE}&offset=${offset}`,
      { userId },
    );
    rows.push(...(page || []));
    if (!page || page.length < ENTRIES_PAGE_SIZE) return rows;
  }
}

/**
 * Changes rows of a table: `method` POST (add, or with ?on_conflict= and `merge` replace),
 * PATCH or DELETE; `path` names the table and its filters.
 */
export function changeRows(path, method, body, merge = false, userId) {
  const prefer = merge ? 'resolution=merge-duplicates,return=minimal' : 'return=minimal';
  return databaseRequest(path, { method, prefer, body, userId });
}

export const ALREADY_THERE_STATUS = 409; // the database has a row with this id

/**
 * Adds `row` ({ id, … }) once, however often it is sent: when an earlier try did reach the database
 * and only its reply was lost, the row is changed to this version instead (F30, T11).
 */
export async function addRowOnce(table, row, changes, userId) {
  try {
    await changeRows(table, 'POST', { ...row, ...changes }, false, userId);
  } catch (error) {
    if (error.status !== ALREADY_THERE_STATUS) throw error;
    const address = `${table}?id=eq.${encodeURIComponent(row.id)}&select=id`;
    const options = { method: 'PATCH', prefer: 'return=representation', body: changes, userId };
    const changed = await databaseRequest(address, options);
    // No such row after all: it was refused for another reason, as when the link has ended.
    if (Array.isArray(changed) && changed.length === 0) throw error;
  }
}

/** Thrown when a shared mentoring item was changed or deleted since it was read (F33). */
export class ItemChangedError extends Error {}

/**
 * Changes a mentoring item's `fields` only if it is still as it was read, so nobody's newer text
 * is replaced unseen. `item` is the row as read, with its updated_at.
 */
export async function changeItemIfSame(item, fields, userId) {
  const isSame = item.updated_at ? `&updated_at=eq.${encodeURIComponent(item.updated_at)}` : '';
  const changed = await databaseRequest(
    `mentoring_items?id=eq.${encodeURIComponent(item.id)}${isSame}&select=id`,
    { method: 'PATCH', prefer: 'return=representation', body: fields, userId },
  );
  if (Array.isArray(changed) && changed.length === 0) throw new ItemChangedError();
}

/** Account `userId`'s entries edited after `since` (0 = all) and those in `ids`, page by page. */
export async function loadEntries(since, userId, ids = []) {
  const rows = [];
  for (let offset = 0; ; offset += ENTRIES_PAGE_SIZE) {
    const page = await databaseRequest(entriesPageAddress(since, offset, ids), { userId });
    rows.push(...page);
    if (page.length < ENTRIES_PAGE_SIZE) return entriesFromRows(rows);
  }
}

/** Sends entries [{ id, s, n, t }] in one request; the database keeps the newest edit of each. */
const sendEntries = (changes, userId) =>
  databaseRequest('entries?on_conflict=user_id,id', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates,return=minimal',
    userId,
    body: changes.map(({ id, s, n, t }) => ({ id, s, n, t })),
  });

/** True for a refusal that sending the same thing again can't change. */
export const isRefusedForGood = (error) =>
  error instanceof DatabaseRefusedError && REFUSED_FOR_GOOD_STATUSES.includes(error.status);

/**
 * Saves changes [{ id, s, n, t }]. One request is refused whole when the database will not take
 * one of them, so they are then sent one by one (F37). Resolves to the ids it would not take;
 * those it could never store (isStorableChange) are skipped.
 */
export async function uploadEntries(changes, userId) {
  const storable = changes.filter(isStorableChange);
  if (storable.length === 0) return [];
  try {
    await sendEntries(storable, userId);
    return [];
  } catch (error) {
    if (!isRefusedForGood(error)) throw error;
    if (storable.length === 1) return [storable[0].id];
  }
  const refused = [];
  for (const change of storable) refused.push(...(await uploadEntries([change], userId)));
  return refused;
}

/** The name on account `userId`'s profile ('' when not set). */
export async function loadProfileName(userId) {
  const rows = await databaseRequest(`profiles?select=name&id=eq.${userId}`, { userId });
  return rows && rows[0] ? rows[0].name : '';
}

/** Changes account `userId`'s name (at most 60 characters, as the database allows). */
export async function saveProfileName(name, userId) {
  await databaseRequest(`profiles?id=eq.${userId}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    userId,
    body: { name: name.slice(0, 60) },
  });
}

/** Calls one of the database's functions (for example add_mentor) and returns its reply. */
export function callDatabaseFunction(name, args, userId) {
  return databaseRequest(`rpc/${name}`, { method: 'POST', body: args, userId });
}
