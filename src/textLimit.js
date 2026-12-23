/*
 * Says so when a box is full (F39): the browser silently drops whatever is typed or pasted past a
 * box's limit, so long text could be lost unseen. The line sits under the box and goes once there is
 * room again. Depends on nothing.
 */
const NOTE_CLASS = 'box-full-note';

/** Shows or removes the line under `box`, the box just typed in. */
function noteFullBox(box) {
  const limit = box.maxLength;
  if (!(limit > 0)) return;
  const shown = box.nextElementSibling?.classList.contains(NOTE_CLASS)
    ? box.nextElementSibling
    : null;
  if (box.value.length < limit) {
    shown?.remove();
    return;
  }
  if (shown) return;
  const note = document.createElement('p');
  note.className = NOTE_CLASS;
  note.setAttribute('role', 'alert');
  note.textContent = `This box is full (${limit} characters). Check the end: anything past it was left out.`;
  box.after(note);
}

/** Listens on every box of the page, now and later. */
export function warnWhenBoxIsFull(page) {
  page.addEventListener('input', ({ target }) => {
    if (target.matches?.('input[maxlength], textarea[maxlength]')) noteFullBox(target);
  });
}
