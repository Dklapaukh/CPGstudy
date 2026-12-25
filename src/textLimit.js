/*
 * Shows how much room a box has left (F39, feature 48): the browser silently drops whatever is typed
 * or pasted past a box's limit, so long text could be lost unseen. A line under the box counts down
 * the last characters, then says the box is full, and goes once there is plenty of room again.
 * Depends on nothing.
 */
const NOTE_CLASS = 'box-limit-note';
const COUNTDOWN_FROM = 100; // characters left when the countdown starts (owner, 26 Dec 2026)

/**
 * What the line says for a box of `limit` characters holding `length`, or '' for no line. A box no
 * longer than the countdown itself (a code, a name) has none, as it would show from the first letter,
 * unless `countsShort`.
 */
export function limitText(length, limit, countsShort = false) {
  const left = limit - length;
  if (left <= 0) {
    return `This box is full (${limit} characters). Check the end: anything past it was left out.`;
  }
  if (left > COUNTDOWN_FROM || (limit <= COUNTDOWN_FROM && !countsShort)) return '';
  return `${left} ${left === 1 ? 'character' : 'characters'} left`;
}

/**
 * Shows, changes or removes the line under `box`, the box just typed in. A box with
 * data-count-short counts down however short its limit is.
 */
function noteRoomLeft(box) {
  const limit = box.maxLength;
  const text = limit > 0 ? limitText(box.value.length, limit, 'countShort' in box.dataset) : '';
  const isFull = box.value.length >= limit;
  const shown = box.nextElementSibling?.classList.contains(NOTE_CLASS)
    ? box.nextElementSibling
    : null;
  if (shown?.textContent === text) return;
  // Only "full" is read out: a countdown read at every letter would drown out the typing. A new
  // line is made when that changes, as screen readers announce an alert when it is added.
  if (shown && text && !isFull && !shown.hasAttribute('role')) {
    shown.textContent = text;
    return;
  }
  shown?.remove();
  if (!text) return;
  const note = document.createElement('p');
  note.className = NOTE_CLASS;
  if (isFull) note.setAttribute('role', 'alert');
  note.textContent = text;
  box.after(note);
}

/** Listens on every box of the page, now and later. */
export function warnWhenBoxFills(page) {
  page.addEventListener('input', ({ target }) => {
    if (target.matches?.('input[maxlength], textarea[maxlength]')) noteRoomLeft(target);
  });
}
