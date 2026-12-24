// Tests for web push set-up (src/pushSetup.js, feature 33 GD-C): which devices need the
// "Add to Home Screen" prompt, its 30 quiet days, the key bytes, and the web app files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  isAppleMobile,
  isAndroid,
  installPromptNeeded,
  keyBytes,
  permissionHelp,
} from '../src/pushSetup.js';
import { PUSH_PUBLIC_KEY } from '../src/constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_2) AppleWebKit/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120';

test('iPhones and iPads (which say Macintosh but have touch) are Apple mobiles', () => {
  assert.equal(isAppleMobile(IPHONE, 5), true);
  assert.equal(isAppleMobile(MAC, 5), true, 'an iPad');
  assert.equal(isAppleMobile(MAC, 0), false, 'a Mac');
  assert.equal(isAppleMobile(ANDROID, 5), false);
});

test('the prompt shows on Apple mobiles outside the Home Screen app, then rests 30 days', () => {
  const now = Date.parse('2026-12-20T00:00:00Z');
  const base = { isApple: true, isHomeScreenApp: false, closedAt: 0, now };
  assert.equal(installPromptNeeded(base), true);
  assert.equal(installPromptNeeded({ ...base, isHomeScreenApp: true }), false);
  assert.equal(installPromptNeeded({ ...base, isApple: false }), false);
  assert.equal(installPromptNeeded({ ...base, closedAt: now - 29 * DAY_MS }), false);
  assert.equal(installPromptNeeded({ ...base, closedAt: now - 30 * DAY_MS }), true);
});

test('Android is told apart from Apple and computers', () => {
  assert.equal(isAndroid(ANDROID), true);
  assert.equal(isAndroid(IPHONE), false);
  assert.equal(isAndroid(MAC), false);
});

test('permission help: allowed, ask, or the steps for where it is blocked (GD-39, GD-40)', () => {
  const base = {
    permission: 'denied',
    isApple: false,
    isAndroidPhone: false,
    isHomeScreenApp: false,
  };
  assert.equal(permissionHelp({ ...base, permission: 'granted' }), 'allowed');
  assert.equal(permissionHelp({ ...base, permission: 'default' }), 'ask');
  assert.equal(permissionHelp({ ...base, isAndroidPhone: true }), 'android-browser');
  assert.equal(
    permissionHelp({ ...base, isAndroidPhone: true, isHomeScreenApp: true }),
    'android-app',
  );
  assert.equal(permissionHelp({ ...base, isApple: true, isHomeScreenApp: true }), 'apple-app');
  assert.equal(permissionHelp(base), 'browser');
});

test('the public key is a 65-byte uncompressed P-256 point', () => {
  const bytes = keyBytes(PUSH_PUBLIC_KEY);
  assert.equal(bytes.length, 65);
  assert.equal(bytes[0], 4);
});

/** A PNG's width, height and whether it can be see-through, from its header. */
function pngHeader(file) {
  const bytes = readFileSync(file);
  return {
    size: [bytes.readUInt32BE(16), bytes.readUInt32BE(20)],
    seeThrough: [4, 6].includes(bytes[25]),
  };
}

test('the logo is in place at every size (feature 39)', () => {
  const { icons } = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
  icons.forEach(({ src, sizes }) => assert.equal(pngHeader(src).size.join('x'), sizes));
  const maskable = icons.find(({ purpose }) => purpose === 'maskable');
  assert.equal(maskable.src, 'icons/icon-maskable-512.png', 'its own drawing, clear of the crop');
  assert.equal(pngHeader(maskable.src).seeThrough, false);
  assert.deepEqual(pngHeader('icons/apple-touch-icon.png'), {
    size: [180, 180],
    seeThrough: false,
  });
  // Android shows only the badge's outline: a solid square would be a white block.
  assert.match(readFileSync('sw.js', 'utf8'), /badge: 'icons\/badge-96\.png'/);
  assert.deepEqual(pngHeader('icons/badge-96.png'), { size: [96, 96], seeThrough: true });
  for (const page of ['index.html', 'manager.html', 'editor.html', 'privacy.html']) {
    assert.match(readFileSync(page, 'utf8'), /<link rel="icon" href="icons\/favicon\.svg"/, page);
  }
});

test('the web app manifest, icons and service worker are in place', () => {
  const manifest = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.scope, './', 'relative, so the preview gets its own');
  manifest.icons.forEach((icon) => assert.ok(readFileSync(icon.src).length > 0));
  const page = readFileSync('index.html', 'utf8');
  assert.match(page, /<link rel="manifest" href="manifest.webmanifest" \/>/);
  assert.match(page, /<link rel="apple-touch-icon" href="icons\/apple-touch-icon.png" \/>/);
  const worker = readFileSync('sw.js', 'utf8');
  assert.match(worker, /addEventListener\('push'/);
  assert.match(
    worker,
    /if \(path === VERSION_FILE\) return false/,
    'the update check always asks the network',
  );
});
