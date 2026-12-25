/*
 * What tests/inChrome.test.js measures on a page: small tap areas, sideways scrolling, layout shift,
 * how fast taps are answered, and where the bar at the foot is. Depends on nothing; the functions
 * marked "in the page" are run there by Playwright, so each stands alone.
 */

// The gap that ends a burst of shifts, and the longest burst, as Core Web Vitals counts them.
const BURST_GAP_MS = 1000;
const BURST_LIMIT_MS = 5000;

/** In the page, before the app: keeps every layout shift and every tap's answering time. */
export function startMeasuring() {
  window.shifts = [];
  window.taps = [];
  new PerformanceObserver((list) => {
    for (const { value, startTime, hadRecentInput, sources } of list.getEntries()) {
      const moved = sources.map(({ node }) => node?.className || node?.nodeName).join(', ');
      window.shifts.push({ value, startTime, hadRecentInput, moved });
    }
  }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((list) => {
    for (const { interactionId, duration } of list.getEntries())
      if (interactionId) window.taps.push({ interactionId, duration });
  }).observe({ type: 'event', durationThreshold: 16, buffered: true });
}

/**
 * Cumulative Layout Shift as Core Web Vitals defines it: the largest burst of shifts, leaving out
 * those within half a second of a tap (`hadRecentInput`). `shifts` are in time order.
 */
export function layoutShiftScore(shifts) {
  let worst = 0;
  let burst = null;
  for (const { value, startTime, hadRecentInput } of shifts) {
    if (hadRecentInput) continue;
    const isSameBurst =
      burst && startTime - burst.last < BURST_GAP_MS && startTime - burst.first < BURST_LIMIT_MS;
    burst = isSameBurst
      ? { ...burst, last: startTime, total: burst.total + value }
      : { first: startTime, last: startTime, total: value };
    worst = Math.max(worst, burst.total);
  }
  return worst;
}

/** In the page: forgets what was measured so far, so only what follows counts. */
export function measureFromHere() {
  window.shifts = [];
  window.taps = [];
}

/**
 * How long taps took to be answered on the screen, in ms: `worst` is Interaction to Next Paint as Core
 * Web Vitals counts it (the slowest, leaving out one for every 50 taps), `usual` the middle one. A
 * tap answered in under 16 ms is not reported by Chrome, so is in neither.
 */
export function tapTimes(taps) {
  const slowest = new Map();
  for (const { interactionId, duration } of taps)
    slowest.set(interactionId, Math.max(duration, slowest.get(interactionId) || 0));
  const times = [...slowest.values()].sort((one, other) => other - one);
  return {
    worst: times[Math.floor(times.length / 50)] ?? 0,
    usual: times[Math.floor(times.length / 2)] ?? 0,
  };
}

/**
 * In the page, once axe-core is loaded: what breaks WCAG 2.2 A or AA, as
 * [{ rule, selector, html, why }].
 */
export async function accessibilityFaults() {
  const { violations } = await window.axe.run(document, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
    rules: { 'target-size': { enabled: true } }, // 24 px, WCAG 2.5.8: off unless asked for
    resultTypes: ['violations'],
  });
  return violations.flatMap(({ id, nodes }) =>
    nodes.map(({ html, target, failureSummary }) => ({
      rule: id,
      selector: target.join(' '),
      html: html.slice(0, 160),
      why: failureSummary.replace(/\s+/g, ' '),
    })),
  );
}

/**
 * In the page: the buttons, links and boxes whose tap area is under `size` px either way, leaving out
 * those matching an `accepted` selector, as [{ html, width, height }]. Where the element itself is smaller, the area is found by asking what is
 * under each point out from its middle, so padding, a ::after or a label counts.
 */
export function smallTapAreas({ size, accepted }) {
  const CONTROLS =
    'a[href], button, input, select, textarea, summary, [role="button"], [data-action]';
  // Hidden from sight for screen readers and the keyboard: a pixel or so each way.
  const UNSEEN_PX = 4;
  const root = document.querySelector('dialog[open]') || document;
  const allowed = accepted.join(', ');
  const isInSentence = (element) =>
    element.localName === 'a' &&
    getComputedStyle(element).display === 'inline' &&
    element.parentElement.textContent.trim().length > element.textContent.trim().length;
  const isSeen = (element) =>
    element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
    !element.closest('[inert], .visually-hidden');

  /** The area tapped as `parts` (a control and its labels), out from the middle of `box`. */
  const tapArea = (parts, box) => {
    const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const isOurs = (x, y) => {
      const hit = document.elementFromPoint(x, y);
      return Boolean(hit) && parts.some((part) => part.contains(hit));
    };
    if (!isOurs(middle.x, middle.y)) return { width: 0, height: 0 }; // something covers it
    const reach = (stepX, stepY) => {
      let steps = 0;
      while (steps < size && isOurs(middle.x + stepX * (steps + 1), middle.y + stepY * (steps + 1)))
        steps++;
      return steps;
    };
    return { width: reach(-1, 0) + reach(1, 0) + 1, height: reach(0, -1) + reach(0, 1) + 1 };
  };

  const small = [];
  const place = window.scrollY;
  for (const element of root.querySelectorAll(CONTROLS)) {
    if (!isSeen(element) || isInSentence(element) || element.closest(allowed)) continue;
    const parts = [element, ...(element.labels || [])];
    const boxOf = () =>
      parts
        .map((part) => part.getBoundingClientRect())
        .find(({ width, height }) => width > UNSEEN_PX && height > UNSEEN_PX);
    const box = boxOf();
    // Half a pixel is lost to rounding.
    if (!box || (box.width >= size - 0.5 && box.height >= size - 0.5)) continue;
    element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const area = tapArea(parts, boxOf());
    if (area.width < size || area.height < size)
      small.push({ html: element.outerHTML.replace(/\s+/g, ' ').slice(0, 160), ...area });
  }
  window.scrollTo({ top: place, behavior: 'instant' });
  return small;
}

/**
 * In the page: what makes it scroll sideways or is cut off at the screen's edge, as text. A part that
 * scrolls by itself (a wide table) is allowed (WCAG 1.4.10).
 */
export function sidewaysOverflow() {
  const width = window.innerWidth;
  const root = document.querySelector('dialog[open]') || document.body;
  const scrollsByItself = (element) => {
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (parent === document.body) return false;
      if (['auto', 'scroll'].includes(getComputedStyle(parent).overflowX)) return true;
    }
    return false;
  };
  const found = [];
  const pageWidth = document.documentElement.scrollWidth;
  if (pageWidth > width) found.push(`the page is ${pageWidth} px wide`);
  for (const element of root.querySelectorAll('*')) {
    const { left, right } = element.getBoundingClientRect();
    const isOutside = right > left && (right > width + 1 || left < -1);
    if (isOutside && element.checkVisibility() && !scrollsByItself(element))
      found.push(
        `${element.outerHTML.slice(0, 100)} from ${Math.round(left)} to ${Math.round(right)}`,
      );
  }
  return found;
}

/** In the page: where the bar at the foot, its row of buttons and End are, and
 * the End in End's question (`asking`); null without a bar. */
export function barPlaces() {
  const boxOf = (selector) => {
    const box = document.querySelector(selector)?.getBoundingClientRect();
    return box && { top: box.top, bottom: box.bottom, left: box.left, right: box.right };
  };
  if (!document.querySelector('.round-bar')) return null;
  const buttons = document.querySelectorAll('.round-bar__row button');
  return {
    bar: boxOf('.round-bar'),
    row: boxOf('.round-bar__row'),
    asking: boxOf('.round-bar--asking [data-action$="-end"]'),
    buttonTops: [...new Set([...buttons].map((button) => button.getBoundingClientRect().top))],
    end: boxOf('.round-bar__end'),
  };
}

/** Whether two boxes ({ top, bottom, left, right }) share any part of the screen. */
export const overlap = (one, other) =>
  one.left < other.right &&
  other.left < one.right &&
  one.top < other.bottom &&
  other.top < one.bottom;
