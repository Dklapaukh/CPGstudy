// A simulated browser (jsdom) for the Supabase sign-in tests: the app's page at `url`, with any
// request to Supabase answered by `answer(path, options)` and none allowed to the Sheet's backend.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { SUPABASE_URL } from '../src/constants.js';

/** A fetch reply with this status and JSON body (null for none). */
export const reply = (status, body) => ({
  status,
  ok: status < 300,
  json: async () => body,
  text: async () => (body === null ? '' : JSON.stringify(body)),
});

/** Makes the page and its globals; `storage` is put in localStorage before the app starts. */
export function startFakeBrowser({ url, storage = {}, answer }) {
  const html = readFileSync('index.html', 'utf8').replace(/<script[^>]*><\/script>/, '');
  const dom = new JSDOM(html, { url, pretendToBeVisual: true });
  dom.window.scrollTo = () => {};
  Object.entries(storage).forEach(([key, value]) => dom.window.localStorage.setItem(key, value));
  const realSetInterval = globalThis.setInterval;
  const globals = {
    window: dom.window,
    document: dom.window.document,
    localStorage: dom.window.localStorage,
    location: dom.window.location,
    history: dom.window.history,
    Event: dom.window.Event,
    confirm: () => true,
    setInterval: (fn, ms) => realSetInterval(fn, ms).unref(),
    fetch: async (address, options = {}) => {
      if (String(address).startsWith('version.json')) {
        return reply(200, JSON.parse(readFileSync('version.json', 'utf8')));
      }
      if (String(address).startsWith(SUPABASE_URL)) {
        return answer(String(address).slice(SUPABASE_URL.length + 1), options);
      }
      throw new Error(`Unexpected request to ${address}`); // the Sheet's backend must not be used
    },
  };
  Object.entries(globals).forEach(([key, value]) => {
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  });
  Object.defineProperty(globalThis, 'navigator', {
    value: dom.window.navigator,
    configurable: true,
  });
  const fire = (type) => (element) =>
    element.dispatchEvent(new dom.window.Event(type, { bubbles: true }));
  return {
    dom,
    $: (selector) => dom.window.document.querySelector(selector),
    click: fire('click'),
    submit: fire('submit'),
  };
}
