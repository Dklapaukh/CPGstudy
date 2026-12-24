// The published folder (scripts/build-site.js, F8 and F22): only the app's files, each page's
// scripts and styles included, and a build number that changes when any of them does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSite, filesToPublish } from '../scripts/build-site.js';
import { BUILD } from '../src/build.js';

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
