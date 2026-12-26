/* When a skills-log entry locks (feature 51, src/entryLock.js), and what of it is kept to tell. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  locksAt,
  ownPartLocksAt,
  lockStage,
  isLocked,
  isTooLateToSave,
  lockTimeInWords,
} from '../src/entryLock.js';
import { OLD_ENTRIES_LOCK_AT, SKILL_LOG_VERSION } from '../src/constants.js';
import { copyFor, recordFromShared } from '../src/sharedJobs.js';
import { ownPartOf, withOwnPart, debriefEntryWrites, debriefEntryId } from '../src/debriefLog.js';
import { mergeVersions } from '../src/entryMerge.js';

const OLD = Date.parse(OLD_ENTRIES_LOCK_AT);
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const SAVED = OLD + 10 * DAY;

test('an entry locks 24 hours after it was first saved', () => {
  const entry = { savedAt: SAVED };
  assert.equal(locksAt(entry), SAVED + DAY);
  assert.equal(lockStage(entry, SAVED + DAY - 1), 'open');
  assert.equal(lockStage(entry, SAVED + DAY), 'locked');
});

test('entries from before the feature all lock at one moment', () => {
  [{}, { savedAt: 0 }, { savedAt: OLD - 5 * DAY }, { savedAt: 'x' }].forEach((entry) => {
    assert.equal(locksAt(entry), OLD);
    assert.equal(isLocked(entry, OLD - 1), false);
    assert.equal(lockStage(entry, OLD), 'locked');
  });
});

test('someone else’s job leaves your own part open for 24 hours from when it reached you', () => {
  const late = { savedAt: SAVED, addedAt: SAVED + 3 * DAY };
  assert.equal(lockStage(late, SAVED + 3 * DAY), 'own');
  assert.equal(ownPartLocksAt(late), SAVED + 4 * DAY);
  assert.equal(lockStage(late, SAVED + 4 * DAY), 'locked');
  assert.equal(lockStage({ savedAt: SAVED, addedAt: SAVED + HOUR }, SAVED + HOUR), 'open');
});

test('an open form is too late to save an hour after the lock', () => {
  assert.equal(isTooLateToSave(SAVED, SAVED + HOUR), false);
  assert.equal(isTooLateToSave(SAVED, SAVED + HOUR + 1), true);
});

test('the time it locks is said as people say it', () => {
  const now = new Date('2026-12-28T09:00').getTime();
  const at = (text) => lockTimeInWords(new Date(text).getTime(), now).replace(/\s/g, ' ');
  assert.equal(at('2026-12-28T10:20'), '10:20 am today');
  assert.equal(at('2026-12-29T10:20'), '10:20 am tomorrow');
  assert.equal(at('2026-12-30T10:20'), '10:20 am on 30 Dec');
});

test('a shared copy carries when the job was first saved, and nobody’s own part', () => {
  const record = {
    v: SKILL_LOG_VERSION,
    type: 'job',
    at: SAVED,
    savedAt: SAVED,
    addedAt: SAVED + 5,
    crew: 'oncare',
    people: [{ id: 'dana', name: 'Dana' }],
    skills: [{ id: 'iv', attempts: 1, success: true, complication: '', doers: [[0, -1, 1, 1]] }],
    meds: [],
    guidelines: [],
  };
  const copy = copyFor(record, { id: 'me', name: 'Me' }, { id: 'dana', name: 'Dana' });
  assert.equal(copy.savedAt, SAVED);
  assert.equal(copy.addedAt, undefined);
  assert.equal(recordFromShared(copy).savedAt, SAVED);
});

test('the own part goes in and comes out of an entry’s note, the rest untouched', () => {
  const note = JSON.stringify({ v: 1, type: 'job', skills: [], privateNotes: 'old', addedAt: 5 });
  assert.deepEqual(ownPartOf(note), { privateNotes: 'old', addedAt: 5 });
  assert.deepEqual(JSON.parse(withOwnPart(note, { privateNotes: 'new', addedAt: 5 })), {
    v: 1,
    type: 'job',
    skills: [],
    addedAt: 5,
    privateNotes: 'new',
  });
  assert.deepEqual(ownPartOf(''), { privateNotes: '', addedAt: 0 });
});

test('a debrief keeps when it first reached the log of whoever did not write it', () => {
  const item = {
    id: '0a1b2c3d-1111-4222-8333-444455556666',
    mentor_id: 'dana',
    mentee_id: 'kim',
    body: {
      date: '2027-01-06',
      notes: [],
      guidelines: [],
      log: { at: SAVED, savedAt: SAVED, skills: [] },
    },
    created_by: 'dana',
  };
  const args = { items: [item], pairKeys: new Set(['dana:kim']), entries: {} };
  const [first] = debriefEntryWrites({ ...args, me: 'kim', now: SAVED + 2 * DAY });
  const record = JSON.parse(first.note);
  assert.deepEqual([record.savedAt, record.addedAt], [SAVED, SAVED + 2 * DAY]);
  const entries = { [debriefEntryId(item.id)]: { n: first.note } };
  assert.deepEqual(debriefEntryWrites({ ...args, me: 'kim', entries, now: SAVED + 9 * DAY }), []);
  const [writers] = debriefEntryWrites({ ...args, me: 'dana', now: SAVED + 2 * DAY });
  assert.equal(JSON.parse(writers.note).addedAt, undefined, 'it was there from the start');
  const at = (addedAt, t) => ({ s: 'i', n: JSON.stringify({ ...record, addedAt }), t });
  const merged = mergeVersions(first.entryId, null, at(SAVED + 5, 2), at(SAVED + 1, 1));
  assert.equal(JSON.parse(merged.n).addedAt, SAVED + 1, 'two phones keep the earlier');
});

test('the database locks old entries at the same moment as the app', () => {
  const inSql = (text) => [...text.matchAll(/timestamptz '([^']+)' -- OLD_ENTRIES_LOCK_AT/g)];
  const change = readdirSync('supabase/changes').find((name) => name.endsWith('-entry-lock.sql'));
  ['supabase/schema.sql', `supabase/changes/${change}`].forEach((path) => {
    const found = inSql(readFileSync(path, 'utf8'));
    assert.equal(found.length, 1, path);
    assert.equal(found[0][1], OLD_ENTRIES_LOCK_AT, path);
  });
});
