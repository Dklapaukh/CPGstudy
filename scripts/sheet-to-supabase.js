// Copies the Sheet's data into Supabase's legacy tables (feature 25, SB-B, docs/supabase.md):
// reads the Trackers, Data and History tabs downloaded as CSV files and writes SQL files to paste,
// in order, into Supabase's SQL Editor. Passcodes are written only as a SHA-256 of the lower-case,
// trimmed passcode, as claim_old_passcode in supabase/schema.sql looks them up.
// The Edits tab (the editors' question and scenario changes) is copied too when its CSV is in
// the folder: it replaces the edits table, so copy it just before the switch-over (SB-I).
// Usage: node scripts/sheet-to-supabase.js <folder holding the CSV files>
// The SQL files go into the same folder. They hold everyone's progress: never commit them.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const STATEMENT_ROWS = 500; // rows per insert statement
const MAX_FILE_BYTES = 500 * 1024; // keeps each file small enough for the SQL Editor
const DEMO_LABEL = 'demo';
const STATUSES = new Set(['i', 'v', 'c']);
// Column numbers (from 0) of each tab, as backend/Code.gs (TRACKER_COLUMN and the others).
const TRACKER = { LABEL: 0, PASSCODE: 1 };
const DATA = { PASSCODE: 1, ID: 2, STATUS: 3, NOTE: 4, UPDATED: 5 };
const HISTORY = { PASSCODE: 0, ENTRY: 1, VALUE: 2, TIME: 3, SOURCE: 4 };
const EDIT = { ID: 0, EDIT: 1, UPDATED: 3 };
// As the edits table's checks in supabase/schema.sql.
const EDIT_ID_PATTERN = /^[A-Za-z0-9_.|-]{1,120}$/;
const MAX_EDIT_LENGTH = 20000;
const CLEAR_EDITS = 'delete from public.edits;\n';
// Clears the tables first, so running every file again from the first starts afresh. Claims
// already made are kept.
const CLEAR_TABLES =
  'delete from public.legacy_history;\ndelete from public.legacy_entries;\n' +
  'delete from public.legacy_trackers;\n';

/** Rows of a CSV text (quoted fields may hold commas, quotes and line breaks). */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted && char === '"' && text[i + 1] === '"') field += text[i++];
    else if (char === '"') quoted = !quoted;
    else if (!quoted && char === ',') [row, field] = [[...row, field], ''];
    else if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      rows.push([...row, field]);
      [row, field] = [[], ''];
    } else field += char;
  }
  if (field || row.length) rows.push([...row, field]);
  return rows;
}

/** A passcode as the database keeps it: SHA-256 (hex) of the lower-case, trimmed passcode. */
export const passcodeHash = (passcode) =>
  createHash('sha256').update(String(passcode).trim().toLowerCase()).digest('hex');

/** A number from the Sheet (thousands commas allowed), or 0. */
const sheetNumber = (value) => Math.round(Number(String(value).replace(/,/g, ''))) || 0;

/** True when a number was written in E notation, which loses digits (the Sheet's display). */
const isRounded = (value) => /e\+?\d/i.test(String(value));

/** The trackers worth copying: { hash -> label }, leaving out the demo and blank passcodes. */
function trackersOf(trackerRows) {
  const trackers = new Map();
  trackerRows.slice(1).forEach((row) => {
    const passcode = String(row[TRACKER.PASSCODE] || '').trim();
    const label = String(row[TRACKER.LABEL] || '').trim();
    if (!passcode || label.toLowerCase() === DEMO_LABEL) return;
    trackers.set(passcodeHash(passcode), label);
  });
  return trackers;
}

/** legacy_entries rows from the Data tab's rows: [hash, id, status, note, time]. */
function entryRowsOf(dataRows, isKnown, countRounded) {
  return dataRows
    .slice(1)
    .filter((row) => isKnown(row[DATA.PASSCODE]) && row[DATA.ID])
    .map((row) => {
      countRounded(row[DATA.UPDATED]);
      const status = STATUSES.has(row[DATA.STATUS]) ? row[DATA.STATUS] : 'i';
      const note = String(row[DATA.NOTE] || '');
      return [
        passcodeHash(row[DATA.PASSCODE]),
        row[DATA.ID],
        status,
        note,
        sheetNumber(row[DATA.UPDATED]),
      ];
    });
}

/** legacy_history rows from the History tab's rows: [hash, entry, value, time, source]. */
function historyRowsOf(historyRows, isKnown, countRounded) {
  const { PASSCODE, ENTRY, VALUE, TIME, SOURCE } = HISTORY;
  return historyRows
    .slice(1)
    .filter((row) => isKnown(row[PASSCODE]) && row[ENTRY])
    .map((row) => {
      countRounded(row[TIME]);
      const value = String(row[VALUE] ?? '');
      return [
        passcodeHash(row[PASSCODE]),
        row[ENTRY],
        value,
        sheetNumber(row[TIME]),
        row[SOURCE] || '',
      ];
    });
}

/**
 * edits rows from the Edits tab's rows: [id, edit JSON, updated time]. Rows the table would
 * refuse (a bad id, not a JSON object, too long) are counted in `skipped` and left out.
 */
export function editRowsOf(editRows) {
  const rows = [];
  let skipped = 0;
  editRows.slice(1).forEach((row) => {
    const id = String(row[EDIT.ID] || '').trim();
    if (!id) return;
    let edit = null;
    try {
      edit = JSON.parse(row[EDIT.EDIT]);
    } catch {
      // counted below
    }
    const isObject = edit && typeof edit === 'object' && !Array.isArray(edit);
    const text = isObject ? JSON.stringify(edit) : '';
    if (!EDIT_ID_PATTERN.test(id) || !isObject || text.length > MAX_EDIT_LENGTH) {
      skipped++;
      return;
    }
    const updated = Date.parse(row[EDIT.UPDATED]);
    rows.push([id, text, new Date(Number.isNaN(updated) ? Date.now() : updated).toISOString()]);
  });
  return { rows, skipped };
}

/**
 * The legacy tables' rows from the three tabs' CSV rows (each with its header row):
 * { trackers, entries, history, rounded } where `rounded` counts times the Sheet shortened.
 */
export function legacyRows({ trackerRows, dataRows, historyRows }) {
  const trackers = trackersOf(trackerRows);
  let rounded = 0;
  const isKnown = (passcode) => trackers.has(passcodeHash(passcode || ''));
  const countRounded = (time) => {
    if (isRounded(time)) rounded++;
  };
  const entries = entryRowsOf(dataRows, isKnown, countRounded);
  const history = historyRowsOf(historyRows, isKnown, countRounded);
  return { trackers: [...trackers], entries, history, rounded };
}

/** A value written as SQL: a number as it is, text in single quotes (with NUL removed). */
const sqlValue = (value) =>
  typeof value === 'number'
    ? String(value)
    : `'${String(value).replace(/\0/g, '').replace(/'/g, "''")}'`;

/** Insert statements for one table, STATEMENT_ROWS rows each. */
function insertStatements(table, columns, rows) {
  const statements = [];
  for (let start = 0; start < rows.length; start += STATEMENT_ROWS) {
    const values = rows
      .slice(start, start + STATEMENT_ROWS)
      .map((row) => `(${row.map(sqlValue).join(', ')})`);
    statements.push(
      `insert into public.${table} (${columns}) values\n${values.join(',\n')}\non conflict do nothing;\n`,
    );
  }
  return statements;
}

/** The SQL files' texts: the clearing first, then the inserts, at most maxBytes each. */
export function sqlFiles(tables, maxBytes = MAX_FILE_BYTES) {
  const hasEdits = Array.isArray(tables.edits);
  const statements = [
    CLEAR_TABLES,
    ...(hasEdits ? [CLEAR_EDITS] : []),
    ...(hasEdits ? insertStatements('edits', 'id, edit, updated_at', tables.edits) : []),
    ...insertStatements('legacy_trackers', 'passcode_hash, label', tables.trackers),
    ...insertStatements('legacy_entries', 'passcode_hash, id, s, n, t', tables.entries),
    ...insertStatements(
      'legacy_history',
      'passcode_hash, entry_id, value, at, source',
      tables.history,
    ),
  ];
  const files = [''];
  statements.forEach((statement) => {
    const last = files.length - 1;
    if (files[last] && Buffer.byteLength(files[last] + statement) > maxBytes) files.push('');
    files[files.length - 1] += statement;
  });
  return files;
}

/**
 * The CSV file in `folder` whose name ends with `tab`.csv (Sheets names them "<Sheet> - <tab>.csv"),
 * or null for a missing optional tab.
 */
function readTab(folder, tab, optional = false) {
  const name = readdirSync(folder).find((file) => file.toLowerCase().endsWith(`${tab}.csv`));
  if (!name && optional) return null;
  if (!name) throw new Error(`No ${tab}.csv in ${folder}: download the ${tab} tab as CSV.`);
  return parseCsv(readFileSync(join(folder, name), 'utf8').replace(/^\uFEFF/, ''));
}

/** Reads the CSV files, writes the SQL files and says what to do next. */
function main(folder) {
  const tables = legacyRows({
    trackerRows: readTab(folder, 'trackers'),
    dataRows: readTab(folder, 'data'),
    historyRows: readTab(folder, 'history'),
  });
  const editRows = readTab(folder, 'edits', true);
  const edits = editRows ? editRowsOf(editRows) : null;
  if (edits) tables.edits = edits.rows;
  const files = sqlFiles(tables);
  files.forEach((text, index) => {
    writeFileSync(join(folder, `supabase-copy-${index + 1}.sql`), text);
  });
  console.log(
    `${tables.trackers.length} trackers, ${tables.entries.length} entries and ` +
      `${tables.history.length} history rows in ${files.length} file(s): paste each into the ` +
      'SQL Editor and press Run, in order (supabase-copy-1.sql first).',
  );
  if (edits) {
    console.log(`${edits.rows.length} editors' edits copied too (${edits.skipped} left out).`);
  } else {
    console.log("No Edits.csv: the editors' edits were not copied (needed at the switch-over).");
  }
  if (tables.rounded) {
    console.log(`Warning: ${tables.rounded} times were shortened by the Sheet (E notation).`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) {
    console.log('Usage: node scripts/sheet-to-supabase.js <folder holding the CSV files>');
    process.exit(1);
  }
  main(process.argv[2]);
}
