/*
 * The app in a real Chrome on this computer, for the phone screenshots (screenshots.js) and the
 * checks in tests/inChrome.test.js: a small local server, the installed Chrome, and a phone that
 * reaches nothing but that server. Depends on playwright-core and an installed Chrome (or CHROME_PATH).
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { chromium } from 'playwright-core';

const CONTENT_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};
const NOT_THIS_COMPUTER = /^https?:\/\/(?!127\.0\.0\.1)/;

/** Serves the files under `root` on a free local port; returns { server, origin }. */
export async function serveFolder(root) {
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
    const file = join(root, path.endsWith('/') ? `${path}index.html` : path);
    if (!file.startsWith(root)) return response.writeHead(403).end();
    try {
      const body = await readFile(file);
      response.writeHead(200, { 'Content-Type': CONTENT_TYPES[extname(file)] || 'text/plain' });
      response.end(body);
    } catch {
      response.writeHead(404).end(); // a missing file is shown as a failed load in the picture
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

/** Starts Chrome: CHROME_PATH if set, otherwise the installed Chrome. */
export const launchChrome = () =>
  process.env.CHROME_PATH
    ? chromium.launch({ executablePath: process.env.CHROME_PATH })
    : chromium.launch({ channel: 'chrome' });

/** Whether launchChrome failed because no Chrome is installed, not for another reason. */
export const isChromeMissing = (error) =>
  !process.env.CHROME_PATH && /is not found at/.test(error.message);

/**
 * A fresh phone in `browser` (nothing saved on it). `options` are Playwright's. Only the local
 * server is reached: fonts and Supabase stay offline, the same every time.
 */
export async function newPhone(browser, options) {
  const phone = await browser.newContext(options);
  await phone.route(NOT_THIS_COMPUTER, (route) => route.abort());
  return phone;
}
