// Tests for the content checker (scripts/contentCheck.js, review item R13).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  contentProblems,
  doseTablesWithoutHeadings,
  isValidBlock,
} from '../scripts/contentCheck.js';
import { withTableHeadings } from '../scripts/tableHeadings.js';
import { guidelineData } from '../content/guidelines.js';

const GREEN = '#00693C';
const guidelineWith = (blocks) => ({
  sections: [
    { name: 'One', items: [{ id: 'cpg-1-1', n: '1.1', t: 'Title', hc: GREEN, b: blocks }] },
  ],
});

test('the published content has nothing unexpected in it', () => {
  assert.deepEqual(contentProblems(guidelineData), []);
});

test('every kind of block is accepted in its expected shape', () => {
  const blocks = [
    ['h', 'Heading', GREEN],
    ['p', 'Text with <b>bold</b>,<br>a line break, &lt; and &amp;, and 5 > 3', 0],
    ['b', 'Bullet', 2, GREEN],
    ['k', 'I', 'Identify', GREEN],
    ['box', [['p', 'Inside', 0]], GREEN],
    ['tbl', [[{ t: 'Cell', bg: null, w: false }, null]]],
  ];
  assert.deepEqual(contentProblems(guidelineWith(blocks)), []);
});

test('markup other than <b> and <br> is refused wherever it appears', () => {
  assert.equal(isValidBlock(['p', '<script>alert(1)</script>', 0]), false);
  assert.equal(isValidBlock(['p', '<b onclick="x()">text</b>', 0]), false);
  assert.equal(isValidBlock(['p', 'an &quot;entity&quot;', 0]), false);
  assert.equal(isValidBlock(['k', '<i>I</i>', 'Identify', GREEN]), false);
  assert.equal(isValidBlock(['box', [['p', '<img src=x>', 0]], GREEN]), false);
  assert.equal(isValidBlock(['tbl', [[{ t: '<a href="x">link</a>', bg: null, w: false }]]]), false);
});

test('colours, levels and block shapes are checked', () => {
  assert.equal(isValidBlock(['h', 'Heading', 'red;background:url(x)']), false);
  assert.equal(isValidBlock(['p', 'Text', '0"><script>']), false);
  assert.equal(isValidBlock(['b', 'Bullet', 9, GREEN]), false);
  assert.equal(isValidBlock(['tbl', [[{ t: 'Cell', bg: 'blue', w: false }]]]), false);
  assert.equal(isValidBlock(['box', [['h', 'Heading', GREEN]], GREEN]), false);
  assert.equal(isValidBlock(['new', 'Text']), false);
  assert.equal(isValidBlock(['p', 'Text', 0, 'extra']), false);
});

test('problems name the guideline and the block', () => {
  const data = guidelineWith([
    ['p', 'fine', 0],
    ['p', '<u>no</u>', 0],
  ]);
  data.sections[0].items[0].id = 'Bad Id';
  assert.deepEqual(contentProblems(data), ['1.1: id, block 2']);
});

/* ---------- Column headings of dose tables (F3) ---------- */

const tableOf = (number, place = 0) =>
  guidelineData.sections
    .flatMap((section) => section.items)
    .find((item) => item.n === number)
    .b.filter((block) => block[0] === 'tbl')[place][1];
const textOf = (cell) => (cell ? cell.t.replace(/<[^>]*>/g, '').replace('&lt;', '<') : '');
const numberIn = (cell) => Number(/\d+(\.\d+)?/.exec(textOf(cell))[0]);

test('every table of doses has column headings', () => {
  assert.deepEqual(doseTablesWithoutHeadings(guidelineData), []);
  const row = ['50 kg', '30 mg'].map((t) => ({ t, bg: null, w: false }));
  assert.deepEqual(doseTablesWithoutHeadings(guidelineWith([['tbl', [row]]])), ['1.1']);
});

test('the RSI headings are over the right doses: weight times dose per kg', () => {
  for (const place of [0, 1]) {
    const [weights, fentanyl, ketamineOne, ketamineTwo] = tableOf('9.3', place);
    for (let column = 1; column < weights.length; column++) {
      const weight = numberIn(weights[column]);
      assert.equal(numberIn(fentanyl[column]), 2 * weight);
      assert.equal(numberIn(ketamineOne[column]), weight);
      assert.equal(numberIn(ketamineTwo[column]), 2 * weight);
    }
  }
});

test('the STEMI tables agree: 14.12 and 14.45 against 3.4, for both age groups', () => {
  const [, enoxaparinHeadings, ...enoxaparin] = tableOf('14.12');
  const [, , ...tenecteplase] = tableOf('14.45');
  assert.deepEqual(enoxaparinHeadings.map(textOf), [
    'Weight',
    'Enoxaparin (dose SC)',
    'Enoxaparin (volume SC)',
    'Enoxaparin (dose SC)',
    'Enoxaparin (volume SC)',
  ]);
  [0, 1].forEach((ageGroup) => {
    const [headings, ...rows] = tableOf('3.4', ageGroup); // under 75, then 75 and over
    assert.deepEqual(headings.map(textOf), ['', 'Tenecteplase IV', 'Enoxaparin SC']);
    const first = 1 + 2 * ageGroup;
    const together = (row) => `${textOf(row[first])} (${textOf(row[first + 1])})`;
    rows.forEach((row, i) => {
      assert.equal(textOf(row[1]), together(tenecteplase[i]));
      assert.equal(textOf(row[2]), together(enoxaparin[i]));
    });
  });
});

test('loose heading lines go into the table below them, and only a known one', () => {
  const cell = (t) => ({ t, bg: null, w: false });
  const table = ['tbl', [[cell('Fentanyl'), ...[20, 40, 60, 80].map((n) => cell(`${n} mcg`))]]];
  const known = withTableHeadings([['p', '<b>10 kg 20 kg 30 kg 40 kg</b>', 3], table]);
  assert.equal(known.length, 1);
  assert.deepEqual(known[0][1][0].map(textOf), ['', '10 kg', '20 kg', '30 kg', '40 kg']);
  assert.ok(isValidBlock(known[0]));
  assert.deepEqual(withTableHeadings(known), known, 'a second run changes nothing');
  const unknown = [['p', 'Some other line', 3], table];
  assert.deepEqual(withTableHeadings(unknown), unknown);
});
