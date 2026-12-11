// The Content Security Policy in every page (feature 27, docs/security.md): scripts only from the
// app, requests only to the app and Supabase, and nothing in the code the policy would block.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SUPABASE_URL } from '../src/constants.js';

const PAGES = readdirSync('.').filter((name) => name.endsWith('.html'));
const POLICY_PATTERN = /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/;

/** Every .js file under `folder`, with its text. */
const sourceFiles = (folder) =>
  readdirSync(folder, { recursive: true })
    .filter((name) => name.endsWith('.js'))
    .map((name) => ({ name: join(folder, name), text: readFileSync(join(folder, name), 'utf8') }));

/** A page's policy as { directive: [sources] }, or null when it has none. */
function policyOf(html) {
  const found = html.match(POLICY_PATTERN);
  if (!found) return null;
  const pairs = found[1]
    .split(';')
    .map((part) => part.trim().split(/\s+/))
    .filter((words) => words[0]);
  return Object.fromEntries(pairs.map(([name, ...sources]) => [name, sources]));
}

test('every page has the same policy, before anything it loads', () => {
  assert.ok(PAGES.length >= 5, 'the app’s pages are found');
  const policies = PAGES.map((page) => {
    const html = readFileSync(page, 'utf8');
    const policy = html.match(POLICY_PATTERN);
    assert.ok(policy, `${page} has a Content-Security-Policy`);
    assert.ok(
      html.indexOf(policy[0]) < html.search(/<link|<script|<style/),
      `${page}: the policy comes before any link, script or style`,
    );
    return policy[1];
  });
  assert.equal(new Set(policies).size, 1, 'the same policy in every page');
});

test('the policy: scripts only from the app, requests only to the app and Supabase', () => {
  const policy = policyOf(readFileSync('index.html', 'utf8'));
  assert.deepEqual(policy['default-src'], ["'self'"]);
  assert.deepEqual(policy['script-src'], ["'self'"], 'no inline or outside scripts');
  assert.deepEqual(policy['connect-src'], ["'self'", SUPABASE_URL]);
  assert.deepEqual(policy['object-src'], ["'none'"]);
  assert.deepEqual(policy['base-uri'], ["'self'"]);
  assert.deepEqual(policy['form-action'], ["'self'"]);
});

test('no page or source file needs what the policy blocks', () => {
  const pages = PAGES.map((name) => ({ name, text: readFileSync(name, 'utf8') }));
  const files = [...pages, ...sourceFiles('src')];
  for (const { name, text } of files) {
    assert.doesNotMatch(text, /\son[a-z]+=["'$]/, `${name}: no inline event handlers (onclick=…)`);
    assert.doesNotMatch(text, /javascript:/i, `${name}: no javascript: links`);
    assert.doesNotMatch(text, /\beval\(|new Function\(/, `${name}: no eval`);
  }
  for (const { name, text } of pages) {
    const inline = [...text.matchAll(/<script(?![^>]*\ssrc=)[^>]*>/g)];
    assert.equal(inline.length, 0, `${name}: no inline scripts`);
  }
});
