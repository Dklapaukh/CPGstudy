/*
 * One way back (NV-R, docs/navigation.md): the phone's Back button or gesture and the app's own
 * "‹" links always return to the screen before, never to one already left.
 *   - The trail: the screens visited in this tab, one per history step. A "‹" link goes back along it instead of adding a new step.
 *   - Layers: something opened over a screen without an address of its own (a search page, a quiz
 *     round, a question box). Each takes one history step, so Back closes it first.
 * Depends on constants.js. Used by navigation.js, the event files, leaveForm.js, askFirst.js and mentoring/screen.js.
 */
import { SCREEN_TRAIL_KEY } from './constants.js';

// A history step used by a layer, not a screen: no "‹" link leads to it.
const LAYER_STEP = '(layer)';
// How long a step back may take before it is taken as impossible (a copied or trimmed history).
const TRAVEL_LIMIT_MS = 500;

let memoryTrail = { place: -1, screens: [] }; // used when this browser blocks storage
const layers = []; // what is open now, outermost first: [{ name, onBack }]
let travelling = null; // { finish } while a step back is under way

/** The trail kept for this tab: { place, screens }. */
function readTrail() {
  try {
    return JSON.parse(sessionStorage.getItem(SCREEN_TRAIL_KEY)) || memoryTrail;
  } catch {
    return memoryTrail;
  }
}

/** Keeps the trail for this tab. */
function keepTrail(trail) {
  memoryTrail = trail;
  try {
    sessionStorage.setItem(SCREEN_TRAIL_KEY, JSON.stringify(trail));
  } catch {
    // storage blocked: the trail then lasts until the page is left
  }
}

/** An address as the trail keeps it: the page and its hash, the same however it was written. */
export function screenAddress(address) {
  const url = new URL(address, location.href);
  const page = url.pathname.split('/').pop().replace('index.html', '');
  return page + (url.hash === '#' ? '' : url.hash);
}

/** Records the screen now showing. Call when a screen is drawn; the same step is only updated. */
export function noteScreen() {
  const trail = readTrail();
  const kept = history.state && history.state.place;
  const isKnown = Number.isInteger(kept);
  const place = isKnown ? kept : trail.place + 1;
  const screens = isKnown ? trail.screens : trail.screens.slice(0, place);
  if (!(history.state && history.state.layer)) screens[place] = screenAddress(location.href);
  if (!isKnown) history.replaceState({ ...history.state, place }, '');
  keepTrail({ place, screens });
}

/** Steps back through the history, resolving true once there, or false when it did not happen. */
function travel(steps) {
  return new Promise((resolve) => {
    const finish = (arrived) => {
      clearTimeout(timer);
      travelling = null;
      resolve(arrived);
    };
    const timer = setTimeout(() => finish(false), TRAVEL_LIMIT_MS);
    travelling = { finish };
    history.go(steps);
  });
}

/** Which step of the trail this is, or null for a screen just opened, not yet recorded. */
export function placeInTrail() {
  const place = history.state && history.state.place;
  return Number.isInteger(place) ? place : null;
}

/** Goes `steps` forward again, after a Back that is to be asked about first. */
export const stepForward = (steps) => travel(steps);

/** Changes the address in place, with no new history step, and draws its screen. */
export function replaceScreen(hash) {
  history.replaceState(history.state, '', hash);
  window.dispatchEvent(new Event('hashchange'));
}

/** Opens another page in place of this one, with no new history step. */
function replacePage(address) {
  const trail = readTrail();
  keepTrail({ ...trail, place: trail.place - 1 });
  location.replace(address);
}

/**
 * Goes back to `address` (a "‹" link's, or where a form was opened from): to the nearest step it
 * was shown at (or one of its pages: #skills/entries for #skills, unless `isExact`), or in place of
 * this screen when it never was, so Back does not return here.
 */
export async function goBackTo(address, isExact = false) {
  const { place, screens } = readTrail();
  const wanted = screenAddress(address);
  const isWanted = (screen = '') =>
    screen === wanted || (!isExact && wanted.includes('#') && screen.startsWith(`${wanted}/`));
  let target = place - 1;
  while (target >= 0 && !isWanted(screens[target])) target -= 1;
  layers.length = 0;
  if (target >= 0 && (await travel(target - place))) return;
  const url = new URL(address, location.href);
  if (url.pathname === location.pathname) replaceScreen(url.hash || '#');
  else replacePage(url.href);
}

/**
 * Forgets the open layers, when the screen under them has gone (a sign-in, a sign-out). The step they leave
 * is a screen's from now on, or Back would not close the next layer opened over it (NT-H).
 */
export function forgetLayers() {
  layers.length = 0;
  if (history.state?.layer) history.replaceState({ ...history.state, layer: 0 }, '');
}

/** Opens a layer over the screen: Back then calls `onBack`, which must put it away. */
export function openLayer(name, onBack) {
  if (layers.some((layer) => layer.name === name)) return;
  noteScreen();
  const { place, screens } = readTrail();
  layers.push({ name, onBack });
  const next = place + 1;
  history.pushState({ place: next, layer: layers.length }, '');
  keepTrail({ place: next, screens: [...screens.slice(0, next), LAYER_STEP] });
}

/**
 * The phone reloaded the page on a layer's step, and what it showed is on again: the layer takes
 * that step back, with no new one, so Back calls `onBack` as before.
 */
export function takeUpLayer(name, onBack) {
  if (layers.length > 0) return;
  layers.push({ name, onBack });
  history.replaceState({ ...history.state, layer: layers.length }, '');
}

/** A layer was put away by the app itself: takes its history step away too. Resolves once done. */
export async function closeLayer(name) {
  const index = layers.findIndex((layer) => layer.name === name);
  if (index < 0) return;
  const steps = layers.length - index;
  layers.length = index;
  await travel(-steps);
}

/** Opens or closes a layer to match whether it `isOpen` now. */
export function matchLayer(name, isOpen, onBack) {
  if (isOpen) openLayer(name, onBack);
  else closeLayer(name);
}

/** A step in the history: closes the layers above it, or skips one whose layer has gone. */
function handleStep() {
  const step = history.state;
  if (travelling) travelling.finish(true);
  if (!step || !Number.isInteger(step.place)) {
    layers.length = 0; // a link to a new screen: route() records it
    return;
  }
  const depth = step.layer || 0;
  const { screens } = readTrail();
  keepTrail({ place: step.place, screens });
  if (depth > layers.length) {
    history.back(); // the layer was put away long ago, so there is nothing to show here
    return;
  }
  // Taken off first: one may open again at once (End asking whether to end a round).
  layers
    .splice(depth)
    .reverse()
    .forEach((layer) => layer.onBack());
}

window.addEventListener('popstate', handleStep);

/** Makes every "‹" link (and any marked `data-goes-back`) under `root` go back along the trail. */
export function listenForBackLinks(root) {
  root.addEventListener('click', (event) => {
    const link = event.target.closest(':is(a.back-link, a[data-goes-back]):not([data-action])');
    if (!link) return;
    event.preventDefault();
    goBackTo(link.href);
  });
}
