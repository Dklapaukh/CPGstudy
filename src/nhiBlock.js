/*
 * The pop-up that stops a save with an NHI number in it (feature 53, docs/nhi-block.md). There is no way
 * to save anyway: the only button goes back to the text, with the NHI selected ready to delete.
 * Depends on nhiCheck.js, askFirst.js and constants.js.
 */
import { findNhiIn } from './nhiCheck.js';
import { askChoice } from './askFirst.js';
import { NHI_BLOCKED } from './constants.js';

/** Selects `nhi` in the first box on the screen that has it, if any is showing. */
function selectInBox(nhi) {
  const box = [...document.querySelectorAll('textarea, input')].find(({ value }) =>
    value.includes(nhi),
  );
  if (!box) return;
  box.focus();
  const start = box.value.indexOf(nhi);
  box.setSelectionRange?.(start, start + nhi.length);
}

/** Shows the pop-up, then goes to the box. */
async function askToTakeOut(nhi) {
  await askChoice(NHI_BLOCKED(nhi));
  selectInBox(nhi);
}

/**
 * True when `typed` (a text, a list or a whole form) has an NHI, so it must not be saved or sent; the
 * pop-up then says so. False, with nothing shown, when there is nothing to stop.
 */
export function stoppedForNhi(typed) {
  const nhi = findNhiIn(typed);
  if (nhi) askToTakeOut(nhi);
  return Boolean(nhi);
}
