/*
 * "Save a summary" (feature 31, MS-AE): the pair's space as one printable page, to print or
 * save as a PDF, for example for CPD before a mentor link is removed (which deletes the space).
 * Everything shared is in it: progress, goals with check-ins, the Timeline, debriefs, to
 * discuss, structures and resources. My notes never are. Drawn from the same view object as the
 * page. Depends on items.js, cards.js, overview.js, markup.js, scenarioLogic.js and logic.js.
 */
import { KIND, itemsOfKind, readableDate, timelineEvents, todayDate, textOf } from './items.js';
import { itemContentHtml } from './cards.js';
import { scenariosRunText } from './overview.js';
import { button } from './markup.js';
import { levelName } from '../scenarioLogic.js';
import { escapeHtml } from '../logic.js';

// The item sections, in the order they print; the Timeline and progress come first.
const ITEM_PARTS = [
  { kind: KIND.GOAL, title: 'Goals', none: 'No goals yet.' },
  { kind: KIND.DEBRIEF, title: 'Debriefs', none: 'No debriefs yet.' },
  { kind: KIND.DISCUSS, title: 'To discuss', none: 'Nothing to discuss.' },
  { kind: KIND.STRUCTURE, title: 'Structure', none: 'No structures yet.' },
  { kind: KIND.RESOURCE, title: 'Resources', none: 'No resources yet.' },
];
const STATUS = {
  [KIND.GOAL]: ['Open', 'Achieved'],
  [KIND.DISCUSS]: ['Open', 'Discussed'],
};

/** A part of the summary: a heading and its content. */
const partHtml = (title, content) =>
  `<section class="ms-summary__part"><h2>${title}</h2>${content}</section>`;

/** Study and scenario progress, or why it is missing. */
function progressHtml(view) {
  if (!view.cards)
    return `<p class="ms-muted">${escapeHtml(view.progressMessage || 'Loading progress…')}</p>`;
  const rows = view.cards.map(
    (card) =>
      `<li><b>${escapeHtml(card.title)}:</b> ${card.done} of ${card.total} (${card.percent}%)</li>`,
  );
  rows.push(`<li><b>Verbal scenarios:</b> ${escapeHtml(scenariosRunText(view.scenarios))}</li>`);
  if (view.level) {
    rows.push(
      `<li><b>${escapeHtml(levelName(view.level.level))}:</b> ${view.level.done.length} of ${view.level.total} done</li>`,
    );
  }
  return `<ul class="ms-summary__list">${rows.join('')}</ul>`;
}

/** The Timeline as dated lines, newest first. */
function timelineListHtml(items) {
  const rows = timelineEvents(items).map(
    (event) => `<li><b>${readableDate(event.date) || 'No date'}</b> ${escapeHtml(event.text)}</li>`,
  );
  return rows.length
    ? `<ul class="ms-summary__list">${rows.join('')}</ul>`
    : '<p class="ms-muted">Nothing yet.</p>';
}

/** One item as printed: its status where it has one, its content, and a resource's address. */
function printedItemHtml(item, view) {
  const status = STATUS[item.kind]
    ? `<p class="ms-summary__status">${STATUS[item.kind][item.done ? 1 : 0]}</p>`
    : '';
  const address =
    item.kind === KIND.RESOURCE && textOf(item.body.url)
      ? `<p class="ms-muted">${escapeHtml(item.body.url)}</p>`
      : '';
  return `<article class="ms-summary__item">${status}${itemContentHtml(item, view, true)}${address}</article>`;
}

/** The summary page: buttons to print and go back, then the summary itself. */
export function summaryHtml(view) {
  const { pair } = view;
  const me = view.myName ? escapeHtml(view.myName) : 'you';
  const other = escapeHtml(pair.other.name);
  const roles = pair.isMentor
    ? `Mentor: ${me} · Mentee: ${other}`
    : `Mentor: ${other} · Mentee: ${me}`;
  const parts = ITEM_PARTS.map(({ kind, title, none }) => {
    const items = itemsOfKind(view.items, kind);
    const content = items.length
      ? items.map((item) => printedItemHtml(item, view)).join('')
      : `<p class="ms-muted">${none}</p>`;
    return partHtml(title, content);
  }).join('');
  return `<section class="ms-section ms-summary">
    <div class="ms-summary__buttons">
      ${button('print', 'Print or save as PDF', '', 'ms-button ms-button--main')}
      ${button('section', '‹ Back', ' data-section="overview"', 'ms-link-button')}
      <p class="ms-muted">Debriefs should hold nothing that could identify a patient: check before
        you share it. My notes are never included.</p>
    </div>
    <header class="ms-summary__head"><h2>Mentoring summary</h2>
      <p>${roles}</p><p class="ms-muted">Made ${readableDate(todayDate())}</p></header>
    ${partHtml('Progress', progressHtml(view))}
    ${partHtml('Timeline', timelineListHtml(view.items))}
    ${parts}
  </section>`;
}
