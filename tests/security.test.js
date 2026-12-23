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

test('nothing is fetched from Google or any other company: the fonts are in the app (F9)', () => {
  const policy = policyOf(readFileSync('index.html', 'utf8'));
  assert.deepEqual(policy['font-src'], ["'self'"]);
  assert.deepEqual(policy['style-src'], ["'self'", "'unsafe-inline'"]);
  for (const name of readdirSync('styles')) {
    const css = readFileSync(join('styles', name), 'utf8');
    assert.doesNotMatch(css, /url\(['"]?https?:|@import/, `${name} loads nothing from outside`);
    for (const [, file] of css.matchAll(/url\('\.\.\/(fonts\/[^']+)'\)/g)) {
      assert.ok(readFileSync(file).length > 1000, `${file} is in the app`);
    }
  }
});

// Names that show a page or script talking to an AI service or loading an AI library (R7, F21).
const AI_NAMES =
  /openai|anthropic\.com|claude\.ai|generativelanguage|gemini|huggingface|mistral\.ai|cohere\.|deepseek|openrouter|replicate\.com|langchain|tensorflow|onnxruntime|webllm|transformers\.js|\/v1\/(chat|completions|messages|embeddings)|api\.groq|perplexity/i;

test('no AI in the running app: no AI address, model or library anywhere in it (F21)', () => {
  const functions = sourceFiles('supabase/functions');
  const reminder = 'supabase/functions/guideline-reminder/index.ts';
  const running = [
    ...PAGES.map((name) => ({ name, text: readFileSync(name, 'utf8') })),
    { name: 'sw.js', text: readFileSync('sw.js', 'utf8') },
    { name: reminder, text: readFileSync(reminder, 'utf8') },
    ...sourceFiles('src'),
    ...functions,
  ];
  assert.ok(running.length > 100, 'the app’s files are found');
  for (const { name, text } of running) {
    assert.doesNotMatch(text, AI_NAMES, `${name}: names an AI service or library`);
  }
  const { dependencies = {} } = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.deepEqual(dependencies, {}, 'the app loads no library at all');
  assert.match('fetch("https://api.openai.com/v1/chat/completions")', AI_NAMES, 'the check works');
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
