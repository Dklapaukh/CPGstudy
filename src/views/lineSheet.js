/*
 * The guideline's line after an answer (DD-N): a strip at the foot of the quiz showing the line
 * the question came from. Pulled up or tapped, the guideline's page rises over the quiz, open at
 * that line; pulled down, tapped, Escape or Back returns to the question.
 * The page is only drawn when it is first opened. A finger moves the strip by setting --line-y;
 * everything else is the open class and CSS. Depends on guidelines.js, guidelineLine.js,
 * templates.js, screenTrail.js, constants.js and logic.js.
 */
import { guidelines, guidelineById } from '../guidelines.js';
import { escapeHtml } from '../logic.js';
import { guidelineOfPage, placesOfLines } from '../guidelineLine.js';
import { openLayer, closeLayer } from '../screenTrail.js';
import { bodyHtml } from './templates.js';
import { DEFAULT_HEADER_COLOUR } from '../constants.js';

const LAYER = 'guideline-line';
const OPEN_CLASS = 'line-sheet--open';
const DRAGGING_CLASS = 'line-sheet--dragging';
const POINT_SELECTOR = '.heading-bar, .bullet-row, .key-row, p, th, td';
// A press that moves less than this is a tap.
const DRAG_START_PX = 6;
// Faster than this (pixels a millisecond) a flick decides, however far it went.
const FLICK_SPEED = 0.4;
// The line is put a third of the way down the page, with what comes before it in view.
const LINE_PLACE = 3;

let shownPage = null; // where the strip now drawn has its line (see guidelineLine.js)
let wasDragged = false; // a drag ends with a click on the strip, which must not also toggle it

const sheetElement = () => document.querySelector('.line-sheet');

/** The strip for an answered question's `page`, or nothing when its line is not on the page. */
export function lineSheetHtml(page) {
  const guideline = guidelineOfPage(page, guidelines);
  if (!guideline) return '';
  shownPage = page;
  return `<section class="line-sheet" data-guideline="${escapeHtml(guideline.id)}"
    aria-label="From the guideline" style="--header-colour:${escapeHtml(guideline.hc || DEFAULT_HEADER_COLOUR)}">
    <button class="line-sheet__grip" type="button" data-action="line-sheet-toggle" aria-expanded="false">
      <span class="line-sheet__peek"><small>${escapeHtml(guideline.n)} ${escapeHtml(guideline.t)}</small>
        <b>${escapeHtml(page.lines[0])}</b></span>
      <span class="line-sheet__back" aria-hidden="true">Back to the question</span></button>
    <div class="line-sheet__page" tabindex="-1" hidden></div></section>`;
}

/** Marks the question's lines on the page, unfolds their headings and scrolls to the first. */
function showLines(pageElement) {
  const points = [...pageElement.querySelectorAll(POINT_SELECTOR)];
  const texts = points.map((point) => point.textContent);
  const found = placesOfLines(texts, shownPage).flatMap((place) => points[place] || []);
  for (const point of found) {
    point.classList.add('line-sheet__line');
    const section = point.closest('.heading-section');
    if (!section) continue;
    section.hidden = false;
    section.previousElementSibling.setAttribute('aria-expanded', true);
  }
  if (!found.length) return;
  const top = found[0].getBoundingClientRect().top - pageElement.getBoundingClientRect().top;
  pageElement.scrollTop += top - pageElement.clientHeight / LINE_PLACE;
}

/** Draws the guideline in the sheet, the first time it is opened. */
function fillPage(sheet) {
  const pageElement = sheet.querySelector('.line-sheet__page');
  pageElement.hidden = false;
  if (pageElement.firstElementChild) return;
  const guideline = guidelineById(sheet.dataset.guideline);
  pageElement.innerHTML = `<div class="guideline-header"><h1>${escapeHtml(guideline.t)}</h1>
    <div class="guideline-meta">CPG EAS ${escapeHtml(guideline.n)}</div></div>
    <div class="guideline-body">${bodyHtml(guideline.b, '')}</div>`;
  showLines(pageElement);
}

/** Opens or closes the sheet; the quiz behind an open one cannot be reached. */
function setOpen(sheet, isOpen) {
  if (isOpen) fillPage(sheet);
  sheet.classList.toggle(OPEN_CLASS, isOpen);
  const grip = sheet.querySelector('.line-sheet__grip');
  grip.setAttribute('aria-expanded', isOpen);
  if (isOpen) grip.setAttribute('aria-label', 'Back to the question');
  else grip.removeAttribute('aria-label');
  // Kept on screen while it slides down, but not reachable.
  sheet.querySelector('.line-sheet__page').inert = !isOpen;
  for (const other of sheet.parentElement.children) if (other !== sheet) other.inert = isOpen;
  if (isOpen) openLayer(LAYER, () => sheet.isConnected && setOpen(sheet, false));
  else closeLayer(LAYER);
}

/** A tap (or Enter) on the strip. */
export function toggleLineSheet() {
  const sheet = sheetElement();
  if (wasDragged || !sheet) return;
  setOpen(sheet, !sheet.classList.contains(OPEN_CLASS));
}

/** Escape closes an open sheet. */
export function closeLineSheet() {
  const sheet = sheetElement();
  if (sheet && sheet.classList.contains(OPEN_CLASS)) setOpen(sheet, false);
}

/** After an answer: scrolls the verdict and Next out from under the strip, if it covers them. */
export function keepVerdictInView() {
  const sheet = sheetElement();
  const verdict = document.querySelector('.quiz-verdict');
  if (!sheet || !verdict) return;
  const stripHeight = sheet.querySelector('.line-sheet__grip').offsetHeight;
  const covered = verdict.getBoundingClientRect().bottom - (window.innerHeight - stripHeight);
  if (covered > 0) window.scrollBy(0, covered);
}

/** Starts watching a press on the strip (`event` is its pointerdown): the sheet follows it. */
export function startLineSheetDrag(event) {
  const sheet = sheetElement();
  wasDragged = false;
  if (!sheet || event.button > 0) return;
  const startY = event.clientY;
  const startTop = sheet.getBoundingClientRect().top;
  const restTop = window.innerHeight - sheet.querySelector('.line-sheet__grip').offsetHeight;
  let last = { y: startY, time: event.timeStamp };
  let speed = 0;

  const onMove = (moveEvent) => {
    if (!wasDragged && Math.abs(moveEvent.clientY - startY) < DRAG_START_PX) return;
    if (!wasDragged) {
      wasDragged = true;
      fillPage(sheet);
      sheet.classList.add(DRAGGING_CLASS);
    }
    const time = moveEvent.timeStamp - last.time;
    if (time > 0) speed = (moveEvent.clientY - last.y) / time;
    last = { y: moveEvent.clientY, time: moveEvent.timeStamp };
    const top = Math.min(Math.max(startTop + moveEvent.clientY - startY, 0), restTop);
    sheet.style.setProperty('--line-y', `${top}px`);
  };
  const onEnd = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
    if (!wasDragged) return;
    // Forgotten once the click that ends the drag has passed.
    setTimeout(() => (wasDragged = false));
    if (!sheet.isConnected) return;
    const isUpperHalf = sheet.getBoundingClientRect().top < restTop / 2;
    const isFlick = Math.abs(speed) > FLICK_SPEED;
    sheet.classList.remove(DRAGGING_CLASS);
    sheet.style.removeProperty('--line-y');
    setOpen(sheet, isFlick ? speed < 0 : isUpperHalf);
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onEnd);
  window.addEventListener('pointercancel', onEnd);
}
