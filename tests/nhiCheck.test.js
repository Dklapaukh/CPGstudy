// What counts as an NHI number (feature 53, docs/nhi-block.md): the app's rule and the database's are given
// the same examples. The NHIs are made up; those starting with Z are kept for tests by Health NZ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { findNhi, findNhiIn, withoutNhi, withoutNhiIn } from '../src/nhiCheck.js';

const NHIS = [
  'ABC1234',
  'abc1234',
  'Abc1234',
  'ABC12DE',
  'abc12de',
  'Pt ZZZ0016, chest pain',
  '(ZZZ0016)',
  'NHI:ZZZ0016.',
  'NHIZZZ0016',
  'line one\nZZZ00AX',
  'pt_ZZZ0016_ambulance',
  'Dec2026 then ZZZ0016',
  'TXA10mg to ZZZ00AX',
  'ABC12MG',
  'JAN1234',
];
const NOT_NHIS = [
  '',
  'Dec2026',
  'DEC2026',
  'jan1999',
  'TXA10mg',
  'txa10mg',
  'TXA10MG',
  'GTN10mL',
  'ABC 1234',
  'ABC-1234',
  'ABC12345',
  'ABCD1234',
  'ABC123',
  'ABI1234', // no I or O in an NHI
  'ABO12DE',
  'SpO2 98, GCS 14, BGL 5.6',
  'Adrenaline 1000mcg',
  'cpg-1-10',
];

test('an NHI is found, old and new, in capitals or not; months, doses and spaced ones are not', () => {
  NHIS.forEach((text) => assert.ok(findNhi(text), text));
  NOT_NHIS.forEach((text) => assert.equal(findNhi(text), '', text));
});

test('only the NHI is cut out', () => {
  assert.equal(withoutNhi('Pt ZZZ0016 had chest pain'), 'Pt had chest pain');
  assert.equal(withoutNhi('Chest pain ZZZ0016'), 'Chest pain');
  assert.equal(withoutNhi('ZZZ0016 chest pain'), 'chest pain');
  assert.equal(withoutNhi('one\nZZZ00AX\ntwo (abc1234)'), 'one\n\ntwo ()');
  assert.equal(withoutNhi('ABC1234 ABC12DE TXA10mg Dec2026'), 'TXA10mg Dec2026');
  NOT_NHIS.forEach((text) => assert.equal(withoutNhi(text), text));
  NHIS.forEach((text) => assert.equal(findNhi(withoutNhi(text)), '', text));
});

test('a whole form is looked through; ids, codes and links are left alone', () => {
  const form = {
    id: 'abc1234',
    url: 'https://example.test/abc1234',
    taken: { notes: 'abc1234' },
    notes: 'Pt ZZZ0016 stable',
    quotes: [{ text: 'zzz00ax said' }],
    count: 2,
    none: null,
  };
  assert.equal(findNhiIn(form), 'ZZZ0016');
  const kept = withoutNhiIn(form);
  assert.deepEqual(kept, { ...form, notes: 'Pt stable', quotes: [{ text: 'said' }] });
  assert.equal(findNhiIn(kept), '');
  assert.equal(form.notes, 'Pt ZZZ0016 stable', 'the form itself still has it');
});

test('the database keeps the same rule, and its change file is what the schema has', async () => {
  const schema = readFileSync('supabase/schema.sql', 'utf8');
  const change = readFileSync('supabase/changes/2026-12-27-2-no-nhi.sql', 'utf8');
  const added = change.slice(change.indexOf('begin;') + 6, change.lastIndexOf('commit;')).trim();
  assert.ok(schema.includes(added), 'the change file and schema.sql are the same');
  const functions = added.slice(0, added.indexOf('-- Refuses a skills-log entry'));
  const db = new PGlite();
  try {
    await db.exec(`create schema private; ${functions}`);
    const hasNhi = async (name, value) =>
      (await db.query(`select private.${name}($1) as has`, [value])).rows[0].has;
    for (const text of NHIS) assert.equal(await hasNhi('has_nhi', text), true, text);
    for (const text of NOT_NHIS) assert.equal(await hasNhi('has_nhi', text), false, text);
    const inJson = (value) => hasNhi('has_nhi_in', JSON.stringify(value));
    assert.equal(await inJson({ notes: 'a\nZZZ0016' }), true, 'after a new line');
    assert.equal(await inJson({ quotes: [{ text: 'zzz00ax' }] }), true);
    const madeByApp = { id: 'abc1234', url: 'https://a.test/abc1234', taken: { a: 'abc1234' } };
    assert.equal(await inJson({ ...madeByApp, notes: 'a\nBC1234', none: null, count: 1 }), false);
  } finally {
    await db.close();
  }
});
