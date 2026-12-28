/*
 * The marked syringe of "Draw up the dose", for the doses not drawn up by hand (DU-Q): its markup, moving its plunger without a redraw (so a drag
 * stays under the finger and a pressed button keeps its focus), and dragging it. The needle is at
 * the top; pulling the plunger down draws up more. Marked in the dose, never in ml (DD-G).
 * DOM only: the round is changed by the `setMarks` function each caller passes.
 * Depends on logic.js and drawUp.js.
 */
import { escapeHtml } from '../logic.js';
import { amountAt, volumeOf, answerMarks, doseText } from '../drawUp.js';

// The drawing's own measurements. The plunger pulled right out needs a barrel's length below it.
const WIDTH = 150;
const HEIGHT = 440;
const BARREL = { LEFT: 66, WIDTH: 68, TOP: 44, LENGTH: 180 };
const BARREL_RIGHT = BARREL.LEFT + BARREL.WIDTH;
const MARK_END = BARREL.LEFT + 26;
const SHORT_MARK = 12;
const LABEL_GAP = 6;
const TEXT_DROP = 4.5; // from a line's middle to its text's baseline
const PAGE_KEY_MARKS = 5;
const FINE_MARKS = 40; // with more marks than this the lines are thinner
const MIDDLE_MARK = 5; // on a finely marked syringe, a longer line every so many
const MIDDLE_LENGTH = 19;
// A pull fills the syringe before the finger reaches this close to the bottom of the screen, but
// marks are never closer than a finger can tell apart: with less room, a second pull goes on.
const SCREEN_EDGE = 32;
const MIN_MARK_HEIGHT = 4;

const yOf = (marks, scale) => BARREL.TOP + (marks / scale.count) * BARREL.LENGTH;

/** The marks down the barrel: longer ones, with the amount beside them, at every label. */
function marksHtml(scale) {
  const marks = [];
  const isFine = scale.count > FINE_MARKS;
  for (let mark = 0; mark <= scale.count; mark++) {
    const y = yOf(mark, scale);
    const isLabelled = mark % scale.labelEvery === 0;
    const isMiddle = isFine && mark % MIDDLE_MARK === 0;
    const length = isMiddle ? MIDDLE_LENGTH : SHORT_MARK;
    const start = isLabelled ? BARREL.LEFT : MARK_END - length;
    marks.push(`<path d="M${start} ${y}H${MARK_END}"/>`);
    if (isLabelled)
      marks.push(
        `<text x="${BARREL.LEFT - LABEL_GAP}" y="${y + TEXT_DROP}">${amountAt(scale, mark)}</text>`,
      );
  }
  return `<g class="syringe__marks${isFine ? ' syringe__marks--fine' : ''}">${marks.join('')}</g>`;
}

/** The needle and hub above the barrel. */
const needleHtml = () => {
  const middle = BARREL.LEFT + BARREL.WIDTH / 2;
  return `<path class="syringe__needle" d="M${middle} 2V24"/>
    <path class="syringe__hub" d="M${middle - 6} 22h12l4 ${BARREL.TOP - 24}h-20z"/>`;
};

/** The plunger, drawn at the top of the barrel and moved down by its transform. */
const plungerHtml = (marks, scale) => {
  const middle = BARREL.LEFT + BARREL.WIDTH / 2;
  const rodEnd = BARREL.LENGTH + 22;
  return `<g class="syringe__plunger" transform="translate(0 ${yOf(marks, scale)})">
    <rect class="syringe__rod" x="${middle - 7}" y="10" width="14" height="${rodEnd - 10}"/>
    <rect class="syringe__bung" x="${BARREL.LEFT + 2}" y="0" width="${BARREL.WIDTH - 4}" height="12" rx="2"/>
    <rect class="syringe__thumb" x="${BARREL.LEFT - 8}" y="${rodEnd}" width="${BARREL.WIDTH + 16}" height="13" rx="4"/></g>`;
};

/** After Check: a line across the barrel at the right dose. */
const answerHtml = (question) => {
  const y = yOf(answerMarks(question), question.scale);
  return `<g class="syringe__answer"><path d="M${BARREL.LEFT - 4} ${y}H${BARREL_RIGHT + 4}"/>
    <text x="${BARREL_RIGHT + 5}" y="${y + TEXT_DROP}">✓</text></g>`;
};

/** What the plunger's place says to a screen reader: "0.5 mg, 0.5 ml". */
const valueText = (question, marks) => doseText(amountAt(question.scale, marks), question);

/** The syringe. While drawing up it is a slider; checked, a picture with the right mark on it. */
export function syringeHtml(question, marks, checked) {
  const { scale, dose } = question;
  const top = yOf(0, scale);
  const role = checked
    ? `role="img" aria-label="${escapeHtml(`Drawn up: ${valueText(question, marks)}`)}"`
    : `role="slider" tabindex="0" data-syringe aria-label="Dose drawn up, in ${escapeHtml(dose.unit)}"
      aria-orientation="vertical" aria-valuemin="0" aria-valuemax="${amountAt(scale, scale.count)}"
      aria-valuenow="${amountAt(scale, marks)}" aria-valuetext="${escapeHtml(valueText(question, marks))}"`;
  return `<svg class="syringe${checked ? ' syringe--checked' : ''}" viewBox="0 0 ${WIDTH} ${HEIGHT}" ${role}>
    ${needleHtml()}
    <rect class="syringe__glass" x="${BARREL.LEFT}" y="${top}" width="${BARREL.WIDTH}" height="${BARREL.LENGTH + 14}" rx="3"/>
    <rect class="syringe__liquid" x="${BARREL.LEFT + 2}" y="${top}" width="${BARREL.WIDTH - 4}" height="${yOf(marks, scale) - top}"/>
    ${plungerHtml(marks, scale)}${marksHtml(scale)}
    <rect class="syringe__flange" x="${BARREL.LEFT - 12}" y="${top + BARREL.LENGTH + 12}" width="${BARREL.WIDTH + 24}" height="7" rx="3"/>
    ${checked ? answerHtml(question) : ''}</svg>`;
}

/** The amount drawn up, large, with its volume under it (none for a dose given in ml). */
export function readingHtml(question, marks) {
  const { dose, prep, scale } = question;
  const amount = amountAt(scale, marks);
  const volume =
    dose.unit === 'ml'
      ? ''
      : `<span class="draw-up-reading__volume">${volumeOf(amount, prep)} ml</span>`;
  return `<b>${amount}</b> ${escapeHtml(dose.unit)}${volume}`;
}

/** Shows the plunger at a new mark: the drawing, its slider value, the reading and Check. */
export function showMarks(question, marks) {
  const syringe = document.querySelector('[data-syringe]');
  if (!syringe) return;
  const y = yOf(marks, question.scale);
  syringe.querySelector('.syringe__plunger').setAttribute('transform', `translate(0 ${y})`);
  syringe.querySelector('.syringe__liquid').setAttribute('height', y - BARREL.TOP);
  syringe.setAttribute('aria-valuenow', amountAt(question.scale, marks));
  syringe.setAttribute('aria-valuetext', valueText(question, marks));
  document.querySelector('.draw-up-reading').innerHTML = readingHtml(question, marks);
  document.querySelector('[data-action="draw-up-check"]').disabled = marks === 0;
}

/**
 * How far a finger at `fingerY` moves for one mark: as far as the marks are apart, less when the
 * rest of the pull would run off the bottom of a short screen, and never less than a finger can
 * tell apart (the marks of a 1 ml syringe are closer than that).
 */
function pullPerMark(fingerY, startMarks, scale, markHeight) {
  const marksLeft = scale.count - startMarks;
  if (marksLeft <= 0) return Math.max(MIN_MARK_HEIGHT, markHeight);
  const roomPerMark = (window.innerHeight - SCREEN_EDGE - fingerY) / marksLeft;
  return Math.max(MIN_MARK_HEIGHT, Math.min(markHeight, roomPerMark));
}

/**
 * Starts pulling the plunger (`event` is a pointerdown on the syringe): it moves with the finger
 * from where it was, mark by mark. `setMarks(marks)` is called with each new place.
 */
export function startPlungerDrag(event, startMarks, scale, setMarks) {
  if (event.button > 0) return;
  event.preventDefault();
  const syringe = event.target.closest('[data-syringe]');
  const shownAt = syringe.getBoundingClientRect().height / HEIGHT || 1;
  const markHeight = (BARREL.LENGTH * shownAt) / scale.count;
  const perMark = pullPerMark(event.clientY, startMarks, scale, markHeight);
  const onMove = (moveEvent) => {
    moveEvent.preventDefault();
    setMarks(startMarks + (moveEvent.clientY - event.clientY) / perMark);
  };
  const onEnd = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    window.removeEventListener('pointercancel', onEnd);
  };
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onEnd);
  window.addEventListener('pointercancel', onEnd);
}

/**
 * The mark a key on the syringe moves to, or null for any other key. Up and Right are more, as on
 * every slider, although the plunger is drawn being pulled down.
 */
export function marksForKey(key, marks, scale) {
  const moves = {
    ArrowUp: marks + 1,
    ArrowRight: marks + 1,
    ArrowDown: marks - 1,
    ArrowLeft: marks - 1,
    PageUp: marks + PAGE_KEY_MARKS,
    PageDown: marks - PAGE_KEY_MARKS,
    Home: 0,
    End: scale.count,
  };
  return key in moves ? moves[key] : null;
}
