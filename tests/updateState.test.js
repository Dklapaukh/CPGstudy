// The "new version" bar (src/updateState.js, F8): shown once the service worker has the new build
// whole, and what it says. Runs in a simulated browser with a stand-in worker.
import { test, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { startFakeBrowser, reply } from './fakeSupabaseBrowser.js';
import { documentInfo } from '../content/guidelines.js';

// The app as published, with a build number.
registerHooks({
  load(url, context, nextLoad) {
    if (!url.endsWith('/src/build.js')) return nextLoad(url, context);
    return { format: 'module', source: "export const BUILD = 'a';", shortCircuit: true };
  },
});

let $;
let state;
let checkForUpdate;
let published;
let workerAnswer;

before(async () => {
  ({ $ } = startFakeBrowser({
    url: 'https://app.test/',
    other: (address) => (address.startsWith('version.json') ? reply(200, published) : undefined),
  }));
  const controller = { postMessage: (_, [port]) => port.postMessage(workerAnswer) };
  Object.defineProperty(navigator, 'serviceWorker', {
    value: { controller },
    configurable: true,
    writable: true,
  });
  ({ state } = await import('../src/state.js'));
  ({ checkForUpdate } = await import('../src/updateState.js'));
});

beforeEach(() => {
  state.lastUpdateCheckAt = 0;
  published = { build: 'b', guidelinesExportedOn: documentInfo.exportedOn, files: [] };
  workerAnswer = true;
});

test('the same build shows no bar', async () => {
  published.build = 'a';
  await checkForUpdate();
  assert.equal($('#update-banner').hidden, true);
});

test('a different build shows the bar once it is whole on the phone', async () => {
  workerAnswer = false;
  await checkForUpdate();
  assert.equal($('#update-banner').hidden, true, 'not while it is still coming');
  state.lastUpdateCheckAt = 0;
  workerAnswer = true;
  await checkForUpdate();
  assert.match($('#update-banner').textContent, /A new version of the app is ready/);
});

test('the bar names new guidelines, and goes when the build in use is published again', async () => {
  published.guidelinesExportedOn = '01.01.2099';
  await checkForUpdate();
  assert.match($('#update-banner').textContent, /New guidelines are ready/);
  published = { ...published, build: 'a', guidelinesExportedOn: documentInfo.exportedOn };
  state.lastUpdateCheckAt = 0;
  await checkForUpdate();
  assert.equal($('#update-banner').hidden, true);
});

test('without a service worker a different build is offered straight away', async () => {
  navigator.serviceWorker = { controller: null };
  await checkForUpdate();
  assert.equal($('#update-banner').hidden, false);
});
