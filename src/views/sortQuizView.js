/*
 * The "Pick the guideline" quiz screen (address #pick-guideline). Drawn from state.sortQuiz: a
 * start screen (two or three guidelines), the round being sorted, or the marked round. Each
 * guideline is one box headed by its number and name (NV-N): pieces are dragged onto the box
 * (see sortDrag.js) or placed by tapping the name. Two boxes sit side by side; three are rows,
 * so names stay wide enough to read. The first box has "Change guideline" to pick another.
 * While pieces are being placed nothing changes height, so the names stay where they are (NV-Z): the
 * waiting piece's place fits the round's longest, and a box's pieces scroll inside it.
 * Depends on state.js, logic.js, guidelines.js, sortQuiz.js, sortQuizState.js,
 * roundBar.js, roundKinds.js, guidelinePickerView.js and constants.js.
 */
import { studyOnlyHtml } from './templates.js';
import { state } from '../state.js';
import { escapeHtml, plural } from '../logic.js';
import { guidelineById } from '../guidelines.js';
import { SORT_GROUP_SIZES } from '../sortQuiz.js';
import { nextUnplacedIndex, sortStartGuidelines } from '../sortQuizState.js';
import { activitiesBackLinkHtml, activityTabBarHtml, activityTopBarHtml } from './tabBar.js';
import { ACTIVITY } from '../activitySettings.js';
import { ACTIVITY_FAMILY } from '../constants.js';
import { carryOnHtml } from './carryOnView.js';
import { endQuestionHtml } from './endQuestion.js';
import { roundBarHtml, mainButtonHtml, endHtml } from './roundBar.js';
import { ROUND_KINDS } from '../roundKinds.js';
import { progressBarHtml } from './progressBar.js';
import { justChangedClass } from '../motion.js';
import { markOrderStyle } from './quizMarkup.js';
import { TICK, CROSS } from './quizMarks.js';
import { guidelinePickerHtml } from './guidelinePickerView.js';

const app = document.getElementById('app');
const GROUP_SIZE_TEXT = { 2: 'Two guidelines', 3: 'Three guidelines' };
// Two guidelines fit side by side on a phone; three are laid out as rows.
const ROWS_FROM = 3;

/** The layout modifier for the boxes: rows for three guidelines. */
const layoutClass = (quiz, block) =>
  quiz.ids.length >= ROWS_FROM ? ` ${block}--rows` : ` ${block}--columns`;

/** "Change guideline ▾" in the first box: opens the guideline picker (item 22, PG-J). */
const firstPickerHtml = () => `<button class="sort-change" type="button"
    data-action="sort-change-open" aria-label="Change guideline: choose a different first one">Change
    guideline <span aria-hidden="true">▾</span></button>`;

/** The picker for the first guideline, in place of the round, with Cancel to go back to it. */
function changePickerHtml(quiz) {
  const guidelines = sortStartGuidelines(quiz.ids.length).map((guideline) => ({
    id: guideline.id,
    number: guideline.n,
    title: guideline.t,
    section: guideline.sec,
  }));
  return `<p class="quiz-help">Choose the first guideline. Its related guidelines get the other
      boxes, and a new round starts.</p>
    <button class="quiz-end-button" type="button" data-action="sort-change-cancel">Cancel</button>
    ${guidelinePickerHtml({
      name: 'sort-first',
      guidelines,
      action: 'sort-pick-first',
      chosenId: quiz.ids[0],
      label: 'Search guidelines to start with',
    })}`;
}

/** The text of one piece: a paragraph, or a short list when it is a few lines. */
function pieceTextHtml(item) {
  if (item.lines.length === 1)
    return `<p class="sort-piece__text">${escapeHtml(item.lines[0])}</p>`;
  const lines = item.lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  return `<ul class="sort-piece__text">${lines}</ul>`;
}

/**
 * The piece to place next, which can be dragged onto a guideline's box or placed with its name; once
 * all are, that they are. Every piece of the round is laid out unseen in the same place, so it is as
 * tall for each.
 */
function waitingPieceHtml(quiz) {
  const index = nextUnplacedIndex();
  const waiting =
    index < 0
      ? `<p class="sort-placed" role="status">Every piece is placed. Tap one to take it back, or Check.</p>`
      : `<div class="sort-piece sort-piece--current" data-sort-drag data-sort-item="${index}">${pieceTextHtml(quiz.items[index])}</div>`;
  const sizes = quiz.items
    .map((item) => `<div class="sort-piece sort-waiting__size">${pieceTextHtml(item)}</div>`)
    .join('');
  return `<div class="sort-waiting">${waiting}<div class="sort-waiting__sizes" aria-hidden="true">${sizes}</div></div>
    <p class="quiz-help sort-drag-help">Drag it onto its guideline, or tap the guideline's name. Tap a
      placed piece to take it back.</p>`;
}

/** One piece inside a box: tap to take it back, or after Check marked right or wrong. */
function boxPieceHtml(quiz, item, index, group) {
  if (!quiz.checked) {
    return `<li><button class="sort-piece sort-piece--placed" type="button"
      data-action="sort-take-back" data-item="${index}" data-sort-item="${index}" aria-label="Take back: ${escapeHtml(
        item.lines.join(' '),
      )}">${pieceTextHtml(item)}</button></li>`;
  }
  const isRight = quiz.placed[index] === item.side;
  const verdict = isRight
    ? `<span class="sort-verdict">${TICK} Right</span>`
    : `<span class="sort-verdict">${CROSS} From CPG ${escapeHtml(group[item.side].n)}</span>`;
  return `<li class="sort-piece sort-piece--${isRight ? 'right' : 'wrong'}"${markOrderStyle(index)}>${verdict}${pieceTextHtml(
    item,
  )}</li>`;
}

/**
 * A guideline's name at the top of its box: while a piece waits, the button that puts it here;
 * otherwise a heading. Each guideline is named once on the screen (NV-N). `countText` says how many
 * pieces are in a row's box, which shows one at a time.
 */
function targetHtml(guideline, side, canPlace, countText) {
  const name = `<span class="sort-target__number">CPG ${escapeHtml(guideline.n)}${countText}</span>
    <span class="sort-target__name">${escapeHtml(guideline.t)}</span>`;
  if (!canPlace) return `<h2 class="sort-target">${name}</h2>`;
  return `<button class="sort-target sort-target--button" type="button" data-action="sort-place"
    data-side="${side}" aria-label="Put it in CPG ${escapeHtml(guideline.n)}${countText} ${escapeHtml(
      guideline.t,
    )}">${name}</button>`;
}

/** The boxes, one per guideline: its name (the target) and the pieces put in it. */
function boxesHtml(quiz, group) {
  const canPlace = !quiz.checked && nextUnplacedIndex() >= 0;
  const box = (guideline, side) => {
    const pieces = quiz.items
      .map((item, index) =>
        quiz.placed[index] === side ? boxPieceHtml(quiz, item, index, group) : '',
      )
      .join('');
    const count = quiz.placed.filter((placed) => placed === side).length;
    const showsCount = !quiz.checked && count > 0 && group.length >= ROWS_FROM;
    const countText = !showsCount ? '' : ` · ${plural(count, 'piece')}`;
    return `<section class="sort-box sort-side--${side}" data-sort-drop="${side}">
      ${targetHtml(guideline, side, canPlace, countText)}${side === 0 ? firstPickerHtml() : ''}
      <ul class="sort-box__pieces" aria-label="Pieces put in CPG ${escapeHtml(guideline.n)}">${
        pieces || '<li class="sort-box__empty">Empty</li>'
      }</ul></section>`;
  };
  const placing = quiz.checked ? '' : ' sort-boxes--placing';
  return `<div class="sort-boxes${layoutClass(quiz, 'sort-boxes')}${placing}">${group.map(box).join('')}</div>`;
}

/** Under the marked boxes: what next. */
function nextActionsHtml(quiz, group) {
  const links = group
    .map(
      (guideline) =>
        `<a class="quiz-end-button quiz-link-button" href="#${escapeHtml(guideline.id)}">Open CPG ${escapeHtml(
          guideline.n,
        )}</a>`,
    )
    .join('');
  return `<button class="quiz-start-button" type="button" data-action="sort-start"
      data-count="${quiz.ids.length}">Go again</button>
    <button class="quiz-end-button" type="button"
      data-action="sort-start" data-count="${quiz.ids.length}"
      data-first="${escapeHtml(quiz.ids[0])}">CPG ${escapeHtml(group[0].n)} again</button>
    ${links}<button class="quiz-end-button" type="button" data-action="sort-end">End</button>`;
}

/** The round being placed, or once checked the score, in sight at the top, and the marks (NV-Z). */
function roundHtml(quiz) {
  const group = quiz.ids.map(guidelineById);
  if (quiz.checked) {
    return `<p class="quiz-finished" role="status">${quiz.score} of ${quiz.items.length} right</p>
      ${boxesHtml(quiz, group)}${nextActionsHtml(quiz, group)}`;
  }
  const placedCount = quiz.placed.filter((side) => side !== null).length;
  const progress = progressBarHtml('pick-guideline', placedCount, quiz.items.length);
  return `${progress}${waitingPieceHtml(quiz)}${boxesHtml(quiz, group)}`;
}

/** The bar at the foot while placing (NV-X): Check, greyed until every piece is placed. */
function sortBarHtml(quiz) {
  const end = { action: 'sort-end', label: 'End round' };
  return roundBarHtml({
    family: ACTIVITY_FAMILY.GUIDELINES,
    words: ROUND_KINDS['sort-quiz'].placeText(quiz),
    end: endHtml(end),
    row: mainButtonHtml({
      action: 'sort-check',
      text: 'Check',
      isReady: nextUnplacedIndex() < 0,
    }),
    question: quiz.endAsked ? endQuestionHtml('sort-quiz', 'sort-keep', end) : '',
  });
}

/* ---------- Pieces scrolling inside their box ---------- */

const pieceLists = () => [...app.querySelectorAll('.sort-boxes--placing .sort-box__pieces')];
const piecesIn = (list) =>
  [...list.querySelectorAll('[data-sort-item]')].map((piece) => piece.dataset.sortItem);

/** Where each box's pieces are scrolled to, and which they are, before the screen is drawn again. */
const notePieceLists = () =>
  pieceLists().map((list) => ({ scrollTop: list.scrollTop, pieces: piecesIn(list) }));

/** Puts each box back where it was scrolled to; one with a new piece shows that piece. */
function restorePieceLists(before) {
  pieceLists().forEach((list, side) => {
    const was = before[side];
    if (!was) return;
    list.scrollTop = was.scrollTop;
    const added = piecesIn(list).find((piece) => !was.pieces.includes(piece));
    if (added === undefined) return;
    const piece = list.querySelector(`[data-sort-item="${added}"]`).getBoundingClientRect();
    const box = list.getBoundingClientRect();
    if (piece.bottom > box.bottom) list.scrollTop += piece.bottom - box.bottom;
    else if (piece.top < box.top) list.scrollTop -= box.top - piece.top;
  });
}

/** The start screen: how it works, and a button for two or for three guidelines. */
function startHtml() {
  const buttons = SORT_GROUP_SIZES.map(
    (count) =>
      `<button class="quiz-start-button" type="button" data-action="sort-start"
        data-count="${count}">${GROUP_SIZE_TEXT[count]}</button>`,
  ).join('');
  return `${carryOnHtml('sort-quiz')}<p class="quiz-help">A guideline and one or two of its related guidelines each get a
      box. Pieces of text that are in only one of them come up one at a time: drag each onto the
      guideline it is from, or tap its name. "Change guideline" picks a different first one.</p>
    <div class="sort-start-buttons">${buttons}</div>`;
}

/** Draws the "Pick the guideline" screen. */
export function renderSortQuizScreen() {
  const quiz = state.sortQuiz;
  let body = startHtml();
  if (quiz) body = state.sortPicking ? changePickerHtml(quiz) : roundHtml(quiz);
  const isRunning = Boolean(quiz && !quiz.checked);
  const marks = justChangedClass('answer-marked', 'marks--just-shown');
  const family = ACTIVITY_FAMILY.GUIDELINES;
  // Back closes the guideline picker first, as the phone's Back does.
  const endAction = state.sortPicking ? 'sort-change-cancel' : 'sort-end';
  const topBar = activityTopBarHtml(
    ACTIVITY.PICK_GUIDELINE,
    family,
    activitiesBackLinkHtml(family),
    quiz ? endAction : '',
    !isRunning && !state.sortPicking,
  );
  const pieces = notePieceLists();
  app.innerHTML = `${topBar}
    <div class="page-padding quiz-screen family--${ACTIVITY_FAMILY.GUIDELINES} sort-quiz-screen${marks}"><h1 class="quiz-title">Pick the guideline</h1>
    <span class="sync-status"></span>${body}${studyOnlyHtml()}</div>${
      isRunning && !state.sortPicking ? sortBarHtml(quiz) : ''
    }${activityTabBarHtml(isRunning)}`;
  restorePieceLists(pieces);
}
