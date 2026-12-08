/*
 * Cards gliding to their new place after a redraw (plan section 14 item 16, docs/motion.md MO-H).
 * Before a change the caller notes where each card is (placesOf); after the screen is redrawn,
 * glideFrom moves each new card from its old place to its new one, so a card moved with the
 * arrows, or dropped after a drag, is seen settling rather than jumping. Cards are matched by a
 * data attribute (the card or piece index). Nothing happens when the phone asks for less motion
 * or the browser cannot animate elements.
 * DOM only. Depends on nothing.
 */

// Closer than this (in pixels) counts as not moved.
const STILL_PX = 1;
const FALLBACK_MS = 250;

/** Each element matching `selector`, by its `data-<key>` value, with where it is on screen now. */
export function placesOf(selector, key) {
  const places = new Map();
  for (const element of document.querySelectorAll(selector)) {
    places.set(element.dataset[key], element.getBoundingClientRect());
  }
  return places;
}

/** How far an element must be shifted to appear back at `from` when it now sits at `to`. */
export function glideOffset(from, to) {
  const x = from.left - to.left;
  const y = from.top - to.top;
  return Math.abs(x) < STILL_PX && Math.abs(y) < STILL_PX ? null : { x, y };
}

/** True when elements may glide: the browser can animate and no less motion is asked for. */
function canGlide() {
  if (!window.Element || !window.Element.prototype.animate) return false;
  const query = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  return !(query && query.matches);
}

/** The shared settle time and easing (--motion-settle, --motion-ease in app.css). */
function settleTiming() {
  const style = window.getComputedStyle(document.documentElement);
  const duration = parseFloat(style.getPropertyValue('--motion-settle')) || FALLBACK_MS;
  const easing = style.getPropertyValue('--motion-ease').trim() || 'ease-out';
  return { duration, easing };
}

/**
 * After a redraw: each element matching `selector` that was somewhere else in `places` glides
 * from there into its new place. Returns how many glide (for tests).
 */
export function glideFrom(places, selector, key) {
  if (!places.size || !canGlide()) return 0;
  const timing = settleTiming();
  let count = 0;
  for (const element of document.querySelectorAll(selector)) {
    const from = places.get(element.dataset[key]);
    const offset = from && glideOffset(from, element.getBoundingClientRect());
    if (!offset) continue;
    element.animate(
      [{ transform: `translate(${offset.x}px, ${offset.y}px)` }, { transform: 'none' }],
      timing,
    );
    count++;
  }
  return count;
}
