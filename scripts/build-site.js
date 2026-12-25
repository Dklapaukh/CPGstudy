/*
 * Makes the folder that is published (F8, F22): only the files the app uses, never the whole
 * repository, with a build number and each file's fingerprint in version.json so that phones fetch
 * a new version whole (sw.js). The same files always give the same build number.
 *
 *   node scripts/build-site.js <output folder> [--preview]
 *
 * The preview (--preview, or a folder named "preview", as GitHub Pages' copy is) uses the test
 * database instead of the live one (docs/supabase.md, "The test database").
 *
 * Which files: version.json's list (what a phone keeps), and everything the pages lead to: their
 * scripts and what those import, styles, fonts and icons. Depends on node: modules only.
 */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, posix } from 'node:path';
import { PUSH_PUBLIC_KEY, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../src/constants.js';

export const PAGES = [
  'index.html',
  'mentoring.html',
  'privacy.html',
  'manager.html',
  'editor.html',
];
// Published because the browser or a licence asks for them, though no page names them.
const ALSO_PUBLISHED = ['sw.js', '_headers', 'fonts/LICENSE.txt'];
const BUILD_FILE = 'src/build.js';
const VERSION_FILE = 'version.json';
// Kept on the phone besides version.json's own list, so the app opens offline from its icon.
const HOME_SCREEN_FILES = [
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/apple-touch-icon.png',
  'icons/badge-96.png',
  'icons/favicon.svg',
];
// The preview's own Supabase project, cpg-study-test, and the public half of its own notification
// keys. All are public by design, as the live ones are.
export const TEST_DATABASE = {
  url: 'https://xmgxouyqcojacdvagxdl.supabase.co',
  publishableKey: 'sb_publishable_h9zaS6Nq4wynTVADzecj1w_KHBipb-X',
  pushPublicKey:
    'BHZAoPtv2_e6YsFVoA7hf6E0epFdOjIyNeNXG9XqPrR6_Ld9ulKtLprBc_Uux8zSZO1iaBGe6v9pSV_W7rFgrfY',
};
// The files that name the live database: the app's settings, and each page's security line.
const DATABASE_FILES = ['src/constants.js', ...PAGES];
// How each kind of file names another file.
const REFERENCES = {
  html: /(?:src|href)="([^"]+)"/g,
  js: /(?:^|\n)\s*(?:import|export)\b[^;'"]*?(?:from\s*)?'(\.{1,2}\/[^']+)'/g,
  css: /url\(\s*['"]?([^'")]+)['"]?\s*\)/g,
  webmanifest: /"src":\s*"([^"]+)"/g,
};

/** The files one file names, as paths from the app's folder. Addresses and anchors are left out. */
function filesNamedIn(file) {
  const pattern = REFERENCES[file.split('.').pop()];
  if (!pattern) return [];
  const text = readFileSync(file, 'utf8');
  return [...text.matchAll(pattern)]
    .map(([, name]) => name.split(/[?#]/)[0])
    .filter((name) => name && !name.endsWith('/') && !/^[a-z]+:/i.test(name))
    .map((name) => posix.join(posix.dirname(file), name));
}

/** Every file to publish but version.json, in order. Throws when a file named is not there. */
export function filesToPublish() {
  const kept = JSON.parse(readFileSync(VERSION_FILE, 'utf8')).files;
  const waiting = [...PAGES, ...ALSO_PUBLISHED, ...HOME_SCREEN_FILES, ...kept];
  const found = new Set();
  while (waiting.length > 0) {
    const file = waiting.pop();
    if (found.has(file)) continue;
    if (!existsSync(file)) throw new Error(`Not in the repository: ${file}`);
    found.add(file);
    waiting.push(...filesNamedIn(file));
  }
  return [...found].sort();
}

/** A file's fingerprint: its SHA-256 in hex, as sw.js works it out on the phone. */
const fingerprint = (contents) => createHash('sha256').update(contents).digest('hex');

/** Points the copy in `folder` at the test database. Throws if a file does not name the live one. */
function useTestDatabase(folder) {
  DATABASE_FILES.forEach((file) => {
    const text = readFileSync(join(folder, file), 'utf8');
    if (!text.includes(SUPABASE_URL)) throw new Error(`${file} does not name the database`);
    const changed = text
      .replaceAll(SUPABASE_URL, TEST_DATABASE.url)
      .replaceAll(SUPABASE_PUBLISHABLE_KEY, TEST_DATABASE.publishableKey)
      .replaceAll(PUSH_PUBLIC_KEY, TEST_DATABASE.pushPublicKey);
    writeFileSync(join(folder, file), changed);
  });
}

/** Copies the files into `folder` with the build number written in; returns the number. */
export function buildSite(folder, { isPreview = basename(folder) === 'preview' } = {}) {
  if (existsSync(folder) && readdirSync(folder).length > 0) {
    throw new Error(`${folder} is not empty`);
  }
  const files = filesToPublish();
  const contents = files.map((file) => `${file} ${fingerprint(readFileSync(file))}`).join('\n');
  const version = JSON.parse(readFileSync(VERSION_FILE, 'utf8'));
  const build = fingerprint(
    contents + JSON.stringify(version) + (isPreview ? JSON.stringify(TEST_DATABASE) : ''),
  ).slice(0, 12);
  files.forEach((file) => {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    cpSync(file, join(folder, file));
  });
  if (isPreview) useTestDatabase(folder);
  const buildText = readFileSync(BUILD_FILE, 'utf8').replace(
    "BUILD = ''",
    () => `BUILD = '${build}'`,
  );
  writeFileSync(join(folder, BUILD_FILE), buildText);
  const kept = [...new Set([...version.files, ...HOME_SCREEN_FILES])];
  const hashes = Object.fromEntries(
    kept.map((file) => [file, fingerprint(readFileSync(join(folder, file)))]),
  );
  const published = { ...version, build, files: kept, hashes };
  writeFileSync(join(folder, VERSION_FILE), `${JSON.stringify(published, null, 1)}\n`);
  return build;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [folder, option] = process.argv.slice(2);
  if (!folder || (option && option !== '--preview')) {
    throw new Error('Usage: node scripts/build-site.js <output folder> [--preview]');
  }
  const build = option ? buildSite(folder, { isPreview: true }) : buildSite(folder);
  console.log(`Build ${build} in ${folder}`);
}
