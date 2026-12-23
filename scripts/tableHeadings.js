/*
 * Gives back the column headings of tables whose headings the converter reads as loose lines
 * above the table (F3): "50 kg 60 kg 70 kg …" over the RSI doses. Such a line cannot be split
 * into columns safely by rule, so each one is written out here with the columns it stands for.
 * Pure. Used by scripts/contentUpdate.js, after the rebuilt text is fingerprinted, so a table
 * alone never makes a guideline look changed. A dose table with no headings fails the check
 * (scripts/contentCheck.js, doseTablesWithoutHeadings): add its lines here.
 * Depends on src/constants.js and src/quizDoses.js.
 */
import { BLOCK } from '../src/constants.js';
import { blockText } from '../src/quizDoses.js';

const YOUNGER = 'Age less than 75 years';
const OLDER = 'Age 75 years or older';

/** The two heading rows of a dose table by weight, for two age groups (CPG 14.12 and 14.45). */
const byWeightAndAge = (medicine, route) => [
  ['', { text: YOUNGER, span: 2 }, { text: OLDER, span: 2 }],
  [
    'Weight',
    ...[1, 2].flatMap(() => [`${medicine} (dose ${route})`, `${medicine} (volume ${route})`]),
  ],
];

// `lines` are the loose lines above the table, `columns` its width and `rows` its heading rows:
// each cell a text, or { text, span } over several columns.
const KNOWN_HEADINGS = [
  {
    lines: ['50 kg 60 kg 70 kg 80 kg 90 kg ≥ 100 kg'],
    columns: 7,
    rows: [['', '50 kg', '60 kg', '70 kg', '80 kg', '90 kg', '≥ 100 kg']],
  },
  {
    lines: ['10 kg 20 kg 30 kg 40 kg'],
    columns: 5,
    rows: [['', '10 kg', '20 kg', '30 kg', '40 kg']],
  },
  {
    lines: ['Tenecteplase IV Enoxaparin SC'],
    columns: 3,
    rows: [['', 'Tenecteplase IV', 'Enoxaparin SC']],
  },
  ...[
    ['Enoxaparin', 'SC'],
    ['Tenecteplase', 'IV'],
  ].map(([medicine, route]) => ({
    lines: [
      `${YOUNGER} ${OLDER}`,
      Array(4).fill(medicine).join(' '),
      'Weight',
      `(dose ${route}) (volume ${route}) (dose ${route}) (volume ${route})`,
    ],
    columns: 5,
    rows: byWeightAndAge(medicine, route),
  })),
  {
    lines: [
      'Obstructive lung Restrictive lung',
      'Normal lung',
      '(e.g. Asthma, COPD) (e.g. Aspiration)',
    ],
    columns: 4,
    rows: [
      [
        '',
        'Normal lung',
        'Obstructive lung (e.g. Asthma, COPD)',
        'Restrictive lung (e.g. Aspiration)',
      ],
    ],
  },
  {
    lines: ['Sign/symptom Mild Moderate Severe'],
    columns: 4,
    rows: [['Sign/symptom', 'Mild', 'Moderate', 'Severe']],
  },
  {
    lines: ['Status Triage priority Triage tag colour'],
    columns: 3,
    rows: [['Status', 'Triage priority', 'Triage tag colour']],
  },
];

/** A heading cell in the content format: bold, marked `h`, with its `span` when over 1 column. */
function headingCell(cell) {
  const { text, span = 1 } = typeof cell === 'string' ? { text: cell } : cell;
  const made = { t: text && `<b>${text}</b>`, bg: null, w: false, h: true };
  return span > 1 ? { ...made, span } : made;
}

/** The known headings whose lines end `blocksAbove`, for a table of `columns` columns, or null. */
function headingsAbove(blocksAbove, columns) {
  const matches = ({ lines }) => {
    const above = blocksAbove.slice(-lines.length);
    return (
      above.length === lines.length &&
      above.every(
        (block, i) => block[0] === BLOCK.PARAGRAPH && blockText(block).trim() === lines[i],
      )
    );
  };
  return KNOWN_HEADINGS.find((known) => known.columns === columns && matches(known)) || null;
}

/** The blocks with loose heading lines moved into their tables; other blocks are unchanged. */
export function withTableHeadings(blocks) {
  const made = [];
  for (const block of blocks) {
    const known = block[0] === BLOCK.TABLE && headingsAbove(made, block[1][0].length);
    if (!known) {
      made.push(block);
      continue;
    }
    made.splice(-known.lines.length);
    made.push([BLOCK.TABLE, [...known.rows.map((row) => row.map(headingCell)), ...block[1]]]);
  }
  return made;
}
