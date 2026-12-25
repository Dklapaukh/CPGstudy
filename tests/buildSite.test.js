// The published folder (scripts/build-site.js, F8 and F22): only the app's files, each page's
// scripts and styles included, and a build number that changes when any of them does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PAGES, TEST_DATABASE, buildSite, filesToPublish } from '../scripts/build-site.js';
import { BUILD } from '../src/build.js';
import { PUSH_PUBLIC_KEY, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../src/constants.js';

test('only what the app uses is published', () => {
  const files = filesToPublish();
  const outside = files.filter(
    (file) => !/^(?:src|content|styles|fonts|icons)\//.test(file) && !/^[a-z]+\.html$/.test(file),
  );
  // The editor page checks its lists with two of the scripts.
  assert.deepEqual(outside, [
    '_headers',
    'manifest.webmanifest',
    'scripts/lookupText.js',
    'scripts/relatedCheck.js',
    'sw.js',
  ]);
  assert.equal(
    files.some((file) => /\.(?:md|yaml|sql)$/.test(file)),
    false,
    'no notes or drafts',
  );
});

test('Cloudflare is told not to add its visitor-counting script to any page (HO-G)', () => {
  const rules = readFileSync('_headers', 'utf8');
  const pages = filesToPublish().filter((file) => file.endsWith('.html'));
  for (const page of pages) {
    const address = `/${page.replace(/^index\.html$|\.html$/, '')}`; // Cloudflare drops ".html"
    assert.match(rules, new RegExp(`^${address}\\n  Cache-Control: .*no-transform$`, 'm'), page);
  }
});

test('no script or style of the app is left out', () => {
  const files = filesToPublish();
  const inFolder = (folder) =>
    readdirSync(folder, { recursive: true })
      .filter((name) => /\.(?:js|css|woff2)$/.test(name))
      .map((name) => `${folder}/${name}`);
  const leftOut = ['src', 'styles', 'fonts'].flatMap(inFolder).filter((f) => !files.includes(f));
  assert.deepEqual(leftOut, []);
});

test('the build number is written in, with a fingerprint of every kept file', () => {
  const folder = mkdtempSync(join(tmpdir(), 'site-'));
  try {
    const build = buildSite(folder);
    const read = (file) => readFileSync(join(folder, file));
    const version = JSON.parse(read('version.json'));
    assert.match(build, /^[0-9a-f]{12}$/);
    assert.equal(version.build, build);
    assert.ok(read('src/build.js').includes(`BUILD = '${build}'`));
    assert.deepEqual(Object.keys(version.hashes), version.files);
    version.files.forEach((file) => {
      const fingerprint = createHash('sha256').update(read(file)).digest('hex');
      assert.equal(version.hashes[file], fingerprint, file);
    });
    assert.equal(existsSync(join(folder, 'CLAUDE.md')), false);
    assert.throws(() => buildSite(folder), /not empty/);
  } finally {
    rmSync(folder, { recursive: true });
  }
  assert.equal(BUILD, '', 'the repository itself has none');
});

/** Builds the site into a new folder named `name` and returns its files' text, by path. */
function builtText(name, options) {
  const parent = mkdtempSync(join(tmpdir(), 'site-'));
  const folder = join(parent, name);
  try {
    const build = buildSite(folder, options);
    const files = readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name));
    const text = Object.fromEntries(
      files.map((file) => [file.slice(folder.length + 1), readFileSync(file, 'utf8')]),
    );
    return { build, text };
  } finally {
    rmSync(parent, { recursive: true });
  }
}

/** The files that hold any of `words`. */
const filesWith = (text, words) =>
  Object.keys(text)
    .filter((file) => words.some((word) => text[file].includes(word)))
    .sort();

const LIVE = [new URL(SUPABASE_URL).host, SUPABASE_PUBLISHABLE_KEY, PUSH_PUBLIC_KEY];
const TEST = [
  new URL(TEST_DATABASE.url).host,
  TEST_DATABASE.publishableKey,
  TEST_DATABASE.pushPublicKey,
];

test('the live app never uses the test database', () => {
  const { text } = builtText('site');
  assert.deepEqual(filesWith(text, TEST), []);
  assert.deepEqual(filesWith(text, LIVE), [...PAGES, 'src/constants.js'].sort());
});

test('the preview uses only the test database, in its pages’ security lines too', () => {
  const live = builtText('site');
  [builtText('site', { isPreview: true }), builtText('preview')].forEach(({ build, text }) => {
    assert.deepEqual(filesWith(text, LIVE), []);
    assert.deepEqual(filesWith(text, TEST), [...PAGES, 'src/constants.js'].sort());
    assert.ok(text['src/constants.js'].includes(`'${TEST_DATABASE.publishableKey}'`));
    assert.ok(text['src/constants.js'].includes(`'${TEST_DATABASE.pushPublicKey}'`));
    PAGES.forEach((page) =>
      assert.ok(text[page].includes(`connect-src 'self' ${TEST_DATABASE.url};`)),
    );
    assert.notEqual(build, live.build, 'phones see it as another version');
    const { hashes } = JSON.parse(text['version.json']);
    const fingerprint = createHash('sha256').update(text['src/constants.js']).digest('hex');
    assert.equal(hashes['src/constants.js'], fingerprint);
  });
});

test('only `dev` is published with the test database', () => {
  const steps = readFileSync('.github/workflows/checks.yml', 'utf8').match(/.*--preview.*/g);
  assert.deepEqual(
    steps.map((step) => step.trim()),
    ["run: node scripts/build-site.js site ${{ github.ref_name == 'dev' && '--preview' || '' }}"],
  );
});
