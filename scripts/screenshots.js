/*
 * Phone screenshots of the study app at 390 px wide, in light and dark (plan section 14), and
 * labelled Before/After pictures side by side for the owner's OK.
 * Depends on playwright-core and an installed Chrome (or CHROME_PATH); serves the files itself.
 *
 *   node scripts/screenshots.js shoot <outDir> [--root <dir>] [--full] [--query <q>] [name=hash[!click][@scroll]...]
 *   node scripts/screenshots.js compare <beforeDir> <afterDir> <outDir> [before:after...]
 *
 * `shoot` opens each named shot on the demo tracker (first visit) and saves <name>-light.png and
 * <name>-dark.png. `!selector` is clicked once before the picture (for example a menu button);
 * `@selector` is scrolled to the middle of the screen (for example the status buttons).
 * `--query` opens the app with that query string, such as skills-look=slate.
 * `compare` pairs files of the same name (or the given before:after names) into one picture.
 */
import { createServer } from 'node:http';
import { readFile, mkdir, readdir } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { THEME_STORAGE_KEY } from '../src/constants.js';

const PHONE = { width: 390, height: 844 };
const PIXEL_RATIO = 2;
const SETTLE_MS = 400; // lets fonts fall back and the first drawing finish
const THEMES = ['light', 'dark'];
const CONTENT_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
// The shots used when none are named: the screens the navigation work touches.
const DEFAULT_SHOTS = ['home=', 'guideline=1.1', 'medicines-quiz=quiz', 'settings=settings'];

/** Serves the files under `root` on a free local port; returns { server, origin }. */
async function serveFolder(root) {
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
const launchChrome = () =>
  process.env.CHROME_PATH
    ? chromium.launch({ executablePath: process.env.CHROME_PATH })
    : chromium.launch({ channel: 'chrome' });

/** Turns "name=hash!click@scroll" into { name, hash, click, scroll } (both selectors optional). */
function parseShot(text) {
  // Split at the first of each mark only, so a selector may hold "=" (an attribute value).
  const at = (whole, mark) => {
    const index = whole.indexOf(mark);
    return index < 0 ? [whole, undefined] : [whole.slice(0, index), whole.slice(index + 1)];
  };
  const [name, rest = ''] = at(text, '=');
  const [beforeScroll, scroll] = at(rest, '@');
  const [hash, click] = at(beforeScroll, '!');
  return { name, hash, click, scroll };
}

/** Takes one shot in one theme on a fresh phone (so every shot starts on the first visit). */
async function takeShot(browser, origin, shot, theme, outDir, fullPage, query = '') {
  const context = await browser.newContext({ viewport: PHONE, deviceScaleFactor: PIXEL_RATIO });
  // Only the local server is reached: fonts and Supabase stay offline, the same for both sides.
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  await context.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [THEME_STORAGE_KEY, theme],
  );
  const page = await context.newPage();
  await page.goto(`${origin}/index.html${query ? `?${query}` : ''}`);
  await page.waitForSelector('#app > *');
  if (shot.hash) await page.evaluate((hash) => (location.hash = hash), shot.hash);
  if (shot.click) await page.click(shot.click);
  if (shot.scroll) {
    await page.evaluate((selector) => {
      document.querySelector(selector).scrollIntoView({ block: 'center' });
    }, shot.scroll);
  }
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: join(outDir, `${shot.name}-${theme}.png`), fullPage });
  await context.close();
}

/** The `shoot` command: every shot in light and dark. */
async function shoot(args) {
  const outDir = resolve(args.shift());
  const rootIndex = args.indexOf('--root');
  const root = resolve(rootIndex >= 0 ? args.splice(rootIndex, 2)[1] : '.');
  const fullIndex = args.indexOf('--full');
  const fullPage = fullIndex >= 0 && Boolean(args.splice(fullIndex, 1));
  const queryIndex = args.indexOf('--query');
  const query = queryIndex >= 0 ? args.splice(queryIndex, 2)[1] : '';
  const shots = (args.length ? args : DEFAULT_SHOTS).map(parseShot);
  await mkdir(outDir, { recursive: true });
  const { server, origin } = await serveFolder(root);
  const browser = await launchChrome();
  try {
    for (const shot of shots) {
      for (const theme of THEMES)
        await takeShot(browser, origin, shot, theme, outDir, fullPage, query);
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`${shots.length * THEMES.length} pictures in ${outDir}`);
}

/** The page that puts one Before and one After picture side by side, each labelled. */
function comparePageHtml(beforeData, afterData) {
  const side = (label, data) =>
    `<figure><figcaption>${label}</figcaption><img src="data:image/png;base64,${data}"></figure>`;
  return `<!doctype html><style>
    body { margin: 0; display: flex; gap: 24px; padding: 16px; background: #d9ddda;
      font: 700 28px system-ui, sans-serif; width: max-content; }
    figure { margin: 0; } figcaption { margin-bottom: 8px; color: #1b1f1d; }
    img { width: ${PHONE.width}px; display: block; border: 1px solid #8a918d; }
    </style>${side('Before', beforeData)}${side('After', afterData)}`;
}

/** The `compare` command: one side-by-side picture per pair of names. */
async function compare(args) {
  const [beforeDir, afterDir, outDir] = args.splice(0, 3).map((dir) => resolve(dir));
  const pairs = args.length
    ? args.map((pair) => pair.split(':'))
    : (await readdir(beforeDir)).filter((file) => file.endsWith('.png')).map((f) => [f, f]);
  await mkdir(outDir, { recursive: true });
  const browser = await launchChrome();
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  try {
    for (const [beforeName, afterName] of pairs) {
      const before = (await readFile(join(beforeDir, beforeName))).toString('base64');
      const after = (await readFile(join(afterDir, afterName))).toString('base64');
      await page.setContent(comparePageHtml(before, after));
      await page.locator('body').screenshot({ path: join(outDir, afterName) });
    }
  } finally {
    await browser.close();
  }
  console.log(`${pairs.length} side-by-side pictures in ${outDir}`);
}

const [command, ...rest] = process.argv.slice(2);
if (command === 'shoot') await shoot(rest);
else if (command === 'compare') await compare(rest);
else console.log('Use: node scripts/screenshots.js shoot|compare … (see the top of this file)');
