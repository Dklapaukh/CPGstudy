/*
 * The markup of quiz questions as learners see them: a Medicines card turned over, a guideline
 * quiz choice or tick question and a marked ordering round. Shared by the quiz screens and the editor
 * page, so editors see exactly what learners see. Takes everything as arguments (no app state).
 * On the editor page an optional `editing` argument makes each text box clickable and puts the
 * editor's box for changing it in place of the open one: { attrs(field, index), formFor(field,
 * index) }, `field` being a question field (questionEdits.js) and `index` its place in a list.
 * Depends on logic.js, practiceLevels.js, templates.js, quizMarks.js, tickOptions.js
 * and guidelineQuizPlay.js.
 */
import { escapeHtml } from '../logic.js';
import { levelsLabel } from '../practiceLevels.js';
import { blockHtml } from './templates.js';
import { TICK, CROSS } from './quizMarks.js';
import { tickOptionHtml } from './tickOptions.js';
import { leadInLines } from '../guidelineQuizPlay.js';

const BLANK = '____';
// Marks after Check appear one after another, at most this many steps apart (MO-F).
const MAX_MARK_ORDER = 10;
/** The style attribute giving a marked card its place in the one-after-another order. */
export const markOrderStyle = (place) => ` style="--mark-order:${Math.min(place, MAX_MARK_ORDER)}"`;

/** The attributes that make a box clickable on the editor page; none in the quiz. */
const boxAttrs = (editing, field, index = 0) => (editing ? editing.attrs(field, index) : '');
/** The editor's box for changing a text, when that one is open; otherwise ''. */
const openForm = (editing, field, index = 0) => (editing ? editing.formFor(field, index) : '');

/* ---------- Medicines card ---------- */

/** A Medicines card's question. */
export const cardPromptHtml = (card, editing) =>
  openForm(editing, 'prompt') ||
  `<h2 class="quiz-prompt"${boxAttrs(editing, 'prompt')}>${escapeHtml(card.prompt)}</h2>`;

/**
 * The answer of a card. Lines that only other practice levels may give (card.otherLevelLines)
 * are greyed, each run of them under a label naming those levels, such as "ICP and CCP"
 * (Decision Z18), so the learner still sees what backup would give.
 */
function answerHtml(card) {
  const otherLevelLines = card.otherLevelLines || [];
  let labelAbove = '';
  return card.answerBlocks
    .map((block, index) => {
      const levels = otherLevelLines[index];
      if (!levels) {
        labelAbove = '';
        return blockHtml(block, '');
      }
      const label = levelsLabel(levels);
      const labelHtml =
        label === labelAbove ? '' : `<p class="other-level-label">${escapeHtml(label)}</p>`;
      labelAbove = label;
      return `${labelHtml}<div class="other-level-line">${blockHtml(block, '')}</div>`;
    })
    .join('');
}

/** A card turned over: its question, its answer and where the answer is from. */
export function turnedCardHtml(card, editing) {
  const answer =
    openForm(editing, 'answer') ||
    `<div class="quiz-answer"${boxAttrs(editing, 'answer')}>${answerHtml(card)}</div>`;
  return `${cardPromptHtml(card, editing)}${answer}
    <p class="quiz-source">From ${escapeHtml(card.source)}</p>`;
}

/* ---------- Ordering round ---------- */

/** The heading of an ordering round and, when it has one, its situation. */
export function orderHeadHtml(step, editing) {
  const situation = step.title
    ? openForm(editing, 'title') ||
      `<p class="order-situation"${boxAttrs(editing, 'title')}>${escapeHtml(step.title)}</p>`
    : '';
  return `<h2 class="quiz-prompt">Put the actions in order</h2>${situation}`;
}

/** Which field and place a card of a round edits: a step, or one of the shown wrong cards. */
function cardBox(step, card) {
  if (!card.isDistractor) return ['steps', step.real.indexOf(card)];
  return ['wrong', step.cards.filter((each) => each.isDistractor).indexOf(card)];
}

/** The first lines under a lead-in (leadInLines), in smaller text, with "…" when there are more. */
function linesUnderHtml({ lines, more }) {
  const items = [...lines.map(escapeHtml), ...(more ? ['…'] : [])];
  if (items.length === 0) return '';
  return `<ul class="order-card-lines">${items.map((line) => `<li>${line}</li>`).join('')}</ul>`;
}

/** A card's text; a lead-in card ("For pain:") also lists the first lines under it. */
export function cardTextHtml(card) {
  return `<span class="order-card-text">${escapeHtml(card.text)}${linesUnderHtml(leadInLines(card))}</span>`;
}

/** One marked card: right or wrong (in words, not only colour) and where it really belongs. */
function markedCardHtml(step, round, cardIndex, placedHere, editing, place = 0) {
  const card = step.cards[cardIndex];
  const [field, index] = cardBox(step, card);
  const form = openForm(editing, field, index);
  if (form) return `<li class="order-card">${form}</li>`;
  const right = round.marked.correctIndexes.has(cardIndex);
  let note = '';
  if (card.isDistractor) {
    // A wrong card written by an editor has no source.
    const notHere = card.source
      ? `Not in this guideline: from ${card.source}`
      : 'Not in this guideline';
    note = right && card.source ? `From ${card.source}` : notHere;
  } else if (!placedHere) note = 'This is in the guideline';
  else if (!right) note = 'Out of order';
  return `<li class="order-card order-card--${right ? 'right' : 'wrong'}"${markOrderStyle(place)}${boxAttrs(editing, field, index)}>
    <span class="order-mark">${right ? `${TICK} Right` : `${CROSS} Not quite`}</span>
    ${cardTextHtml(card)}
    ${note ? `<span class="order-note">${escapeHtml(note)}</span>` : ''}</li>`;
}

/**
 * A round after Check: the marks, then the guideline's order with the detail of each action.
 * `round` is { marked, placed, discarded }: markRound()'s result and the two lists of card indexes.
 */
export function markedRoundHtml(step, round, editing) {
  const guidelineOrder = step.real
    .map(
      (action) =>
        `<li class="order-answer">${action.blocks.map((block) => blockHtml(block, '')).join('')}</li>`,
    )
    .join('');
  // Placed cards are marked first, then the ones put aside, in one run (MO-F).
  const cards = (indexes, placedHere, first = 0) =>
    indexes
      .map((index, place) => markedCardHtml(step, round, index, placedHere, editing, first + place))
      .join('');
  return `<p class="quiz-counts">${round.marked.score} of ${round.marked.total} right</p>
    <h3 class="order-heading">Your order</h3>
    <ol class="order-list">${cards(round.placed, true)}</ol>
    <h3 class="order-heading">Not in this guideline</h3>
    <ul class="order-list order-list--aside">${
      cards(round.discarded, false, round.placed.length) || '<li class="order-empty">None.</li>'
    }</ul>
    <h3 class="order-heading">The guideline’s order</h3>
    <ol class="order-answers quiz-answer">${guidelineOrder}</ol>
    <p class="quiz-source">From ${escapeHtml(step.real[0].source)}</p>`;
}

/* ---------- Choice question ---------- */

/** The line the question is about: a sentence with a blank, or a quoted action or condition. */
function questionLineHtml(step, editing) {
  const context = step.context ? `<p class="choice-context">${escapeHtml(step.context)}</p>` : '';
  if (step.type === 'number') {
    return `${context}<p class="choice-line">${escapeHtml(step.before)}<span class="choice-blank">${BLANK}</span>${escapeHtml(step.after)}</p>`;
  }
  if (!step.line) return context;
  const line =
    openForm(editing, 'line') ||
    `<p class="choice-line"${boxAttrs(editing, 'line')}>${escapeHtml(step.line)}</p>`;
  // A play kept from before 1 Jan 2027 has no `under`.
  const under = step.under ? linesUnderHtml(step.under) : '';
  return `${context}${line}${under}`;
}

/** Which field and place a choice edits: the right answer, or one of the shown wrong ones. */
function choiceBox(step, choice) {
  if (choice === step.answer) return ['answer', 0];
  return ['wrong', step.choices.filter((each) => each !== step.answer).indexOf(choice)];
}

/**
 * One choice of a question: a button, or after a pick (`picked` not null) marked right or wrong.
 * A marked choice is disabled in the quiz; on the editor page it can be clicked to change it.
 */
function choiceButtonHtml(step, choice, index, picked, editing) {
  if (picked === null) {
    return `<button class="choice-button" type="button" data-action="guideline-quiz-pick"
      data-choice="${index}">${escapeHtml(choice)}</button>`;
  }
  const isAnswer = choice === step.answer;
  // The right answer not picked is "missed": it is highlighted after the wrong one shakes (MO-F).
  const missed = isAnswer && index !== picked ? ' choice-button--missed' : '';
  const modifier = isAnswer
    ? ` choice-button--right${missed}`
    : index === picked
      ? ' choice-button--wrong'
      : '';
  const mark = isAnswer ? `${TICK} ` : index === picked ? `${CROSS} ` : '';
  const [field, place] = choiceBox(step, choice);
  const form = openForm(editing, field, place);
  if (form) return form;
  const clickable = boxAttrs(editing, field, place) || ' disabled';
  return `<button class="choice-button${modifier}" type="button"${clickable}>${mark}${escapeHtml(choice)}</button>`;
}

/** What a choice question asks: its prompt and its line. */
export const questionHeadHtml = (step, editing) =>
  `<h2 class="quiz-prompt">${escapeHtml(step.prompt)}</h2>${questionLineHtml(step, editing)}`;

/** A choice question: its prompt, its line and the choices; `picked` is the choice index or null. */
export function choiceQuestionHtml(step, picked, editing) {
  const buttons = step.choices
    .map((choice, index) => choiceButtonHtml(step, choice, index, picked, editing))
    .join('');
  return `${questionHeadHtml(step, editing)}
    <div class="choice-buttons">${buttons}</div>`;
}

/* ---------- Tick question ---------- */

/** Which field and place an option edits: one of the right answers, or of the wrong ones. */
function optionBox(step, index) {
  const isRight = (place) => step.rightIndexes.includes(place);
  const alike = step.choices
    .map((_, place) => place)
    .filter((at) => isRight(at) === isRight(index));
  return [isRight(index) ? 'answers' : 'wrong', alike.indexOf(index)];
}

/**
 * A "Tick all that apply" question: its prompt, its line and the options. `ticked` is the option
 * indexes ticked; once `isChecked` each is marked right, wrong or missed.
 */
export function tickQuestionHtml(step, ticked, isChecked, editing) {
  const options = step.choices.map((choice, index) => {
    const [field, place] = optionBox(step, index);
    return (
      openForm(editing, field, place) ||
      tickOptionHtml(choice, {
        isRight: step.rightIndexes.includes(index),
        isTicked: ticked.includes(index),
        isChecked,
        attributes: `data-action="guideline-quiz-tick" data-choice="${index}"`,
        editing: boxAttrs(editing, field, place),
      })
    );
  });
  return `${questionHeadHtml(step, editing)}
    <div class="choice-buttons">${options.join('')}</div>`;
}
