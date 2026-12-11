/*
 * Drawing the mentoring space (feature 31, docs/mentoring.md): the page as markup from one view
 * object, so main.js redraws the whole page after every change. Everything typed by a person
 * is escaped. Depends on items.js, logic.js, staffSupabase.js and views/tabBar.js.
 */
import {
  KIND,
  itemsOfKind,
  openCount,
  authorName,
  debriefHeadings,
  readableDate,
  textOf,
  isWebAddress,
  todayDate,
  MAX_HEADINGS,
  MAX_TITLE_LENGTH,
  MAX_TEXT_LENGTH,
} from './items.js';
import { escapeHtml } from '../logic.js';
import { staffSignInHtml } from '../staffSupabase.js';
import { mentoringPageTabBarHtml } from '../views/tabBar.js';

export const SECTIONS = [
  { id: 'overview', name: 'Overview' },
  { id: 'discuss', name: 'To discuss', kind: KIND.DISCUSS },
  { id: 'sessions', name: 'Sessions', kind: KIND.SESSION },
  { id: 'goals', name: 'Goals', kind: KIND.GOAL },
  { id: 'debriefs', name: 'Debriefs', kind: KIND.DEBRIEF },
  { id: 'resources', name: 'Resources', kind: KIND.RESOURCE },
  { id: 'notes', name: 'My notes', kind: KIND.MENTOR_NOTE, mentorOnly: true },
];
// How many goals and to-discuss items the Overview lists.
const OVERVIEW_LIST_LENGTH = 3;
const PRIVACY_NOTE =
  'Leave out anything that could identify a patient: names, addresses, dates of birth, NHIs, ' +
  'exact times and places.';
const ADD_LABELS = {
  [KIND.DISCUSS]: 'Add something to discuss',
  [KIND.SESSION]: 'Add a session',
  [KIND.GOAL]: 'Add a goal',
  [KIND.DEBRIEF]: 'Add a debrief',
  [KIND.RESOURCE]: 'Add a resource',
  [KIND.MENTOR_NOTE]: 'Add a note',
};
const EMPTY_TEXT = {
  [KIND.DISCUSS]: 'Nothing to discuss yet. Either of you can add things here.',
  [KIND.SESSION]: 'No sessions yet. Add a note after you meet.',
  [KIND.GOAL]: 'No goals yet. Set one together.',
  [KIND.DEBRIEF]: 'No debriefs yet. Add a few notes together after a job.',
  [KIND.RESOURCE]: 'No resources yet. Pin useful links here.',
  [KIND.MENTOR_NOTE]: 'Notes here are yours only: your mentee never sees them.',
};

/** The sections this person sees: My notes only for the mentor. */
export const sectionsFor = (isMentor) =>
  SECTIONS.filter((section) => isMentor || !section.mentorOnly);

const button = (action, label, data = '', style = 'ms-button') =>
  `<button class="${style}" type="button" data-action="${action}"${data}>${label}</button>`;
const idData = (item) => ` data-id="${escapeHtml(item.id)}"`;
/** Typed text as paragraphs, escaped; a single line break stays a line break. */
const paragraphs = (text) =>
  escapeHtml(text)
    .split(/\n{2,}/)
    .map((part) => `<p>${part.replace(/\n/g, '<br>')}</p>`)
    .join('');
const problemHtml = (problem) =>
  problem ? `<p class="ms-problem" role="alert">${escapeHtml(problem)}</p>` : '';

/** The page's top bar: the title, the person picker and the buttons. */
function headerHtml(view) {
  const buttons = view.signedIn
    ? button('refresh', 'Refresh', '', 'ms-header-button') +
      button('sign-out', 'Sign out', '', 'ms-header-button')
    : '';
  return `<header class="ms-header">
    <div class="ms-header__row">
      <a class="ms-header-button" href="./">‹ Study app</a>
      <h1 class="ms-title">Mentoring</h1>
      <div class="ms-header__buttons">${buttons}</div>
    </div>
    ${view.pair ? pairPickerHtml(view.pairs, view.pair) : ''}
  </header>`;
}

/** Who this space is with, as a menu when there is more than one person. */
function pairPickerHtml(pairs, pair) {
  const label = (option) => `${option.isMentor ? 'Mentee' : 'Mentor'}: ${option.other.name}`;
  if (pairs.length === 1) return `<p class="ms-pair">${escapeHtml(label(pair))}</p>`;
  const options = pairs
    .map(
      (option) =>
        `<option value="${escapeHtml(option.key)}"${option.key === pair.key ? ' selected' : ''}>
        ${escapeHtml(label(option))}</option>`,
    )
    .join('');
  return `<label class="ms-pair"><span class="visually-hidden">Mentoring space with</span>
    <select class="ms-select" data-change="pair">${options}</select></label>`;
}

/** The section tabs (a side list on a wide screen), with open counts where they help. */
function navHtml(view) {
  const counts = {
    [KIND.DISCUSS]: openCount(view.items, KIND.DISCUSS),
    [KIND.GOAL]: openCount(view.items, KIND.GOAL),
  };
  const tabs = sectionsFor(view.pair.isMentor)
    .map((section) => {
      const count = counts[section.kind]
        ? ` <span class="ms-count">${counts[section.kind]}</span>`
        : '';
      const current = section.id === view.section ? ' aria-current="page"' : '';
      return `<button class="ms-tab" type="button" data-action="section"
        data-section="${section.id}"${current}>${section.name}${count}</button>`;
    })
    .join('');
  return `<nav class="ms-nav" aria-label="Mentoring sections">${tabs}</nav>`;
}

/** One study area's card: a title, a bar and its numbers. */
const progressCardHtml = (card) => `<div class="ms-card ms-progress">
    <h3>${escapeHtml(card.title)}</h3>
    <progress class="ms-bar" max="100" value="${card.percent}"
      aria-label="${escapeHtml(card.title)}: ${card.percent}%"></progress>
    <p class="ms-big">${card.done}<small> of ${card.total}</small></p>
    <p class="ms-muted">${escapeHtml(card.detail)}</p>
  </div>`;

/** A short list on the Overview, with a link to its section. */
function overviewListHtml(title, sectionId, lines) {
  const body = lines.length
    ? `<ul class="ms-short-list">${lines.map((line) => `<li>${line}</li>`).join('')}</ul>`
    : '<p class="ms-muted">None yet.</p>';
  return `<div class="ms-card"><h3>${title}</h3>${body}
    ${button('section', 'See all', ` data-section="${sectionId}"`, 'ms-link-button')}</div>`;
}

/** The Overview's short lists: open goals (with their target dates) and things to discuss. */
function overviewLines(items) {
  const open = (kind) =>
    itemsOfKind(items, kind)
      .filter((item) => !item.done)
      .slice(0, OVERVIEW_LIST_LENGTH);
  const goals = open(KIND.GOAL).map((item) => {
    const due = readableDate(item.body.due);
    return `${escapeHtml(textOf(item.body.title))}${due ? ` <small>by ${due}</small>` : ''}`;
  });
  const discuss = open(KIND.DISCUSS).map((item) => escapeHtml(textOf(item.body.text)));
  return { goals, discuss };
}

/** The Overview: progress by study area, open goals, things to discuss and the last session. */
function overviewHtml(view) {
  const whose = view.pair.isMentor ? `${escapeHtml(view.pair.other.name)}’s` : 'Your';
  const { goals, discuss } = overviewLines(view.items);
  const lastSession = itemsOfKind(view.items, KIND.SESSION)[0];
  const fullProgress = view.pair.isMentor
    ? `<a class="ms-link-button" href="manager.html#user-${encodeURIComponent(view.pair.other.id)}">
      Full progress ›</a>`
    : '';
  const cards = view.cards
    ? view.cards.map(progressCardHtml).join('')
    : `<p class="ms-muted">${view.progressMessage || 'Loading progress…'}</p>`;
  return `<section class="ms-section">
    <div class="ms-section__head"><h2>${whose} study</h2>${fullProgress}</div>
    <div class="ms-grid">${cards}</div>
    <div class="ms-grid ms-grid--wide">
      ${overviewListHtml('Open goals', 'goals', goals)}
      ${overviewListHtml('To discuss', 'discuss', discuss)}
    </div>
    <p class="ms-muted">Last session: ${
      lastSession ? readableDate(lastSession.body.date) : 'none yet'
    }</p>
  </section>`;
}

const field = (label, control) => `<label class="ms-field"><span>${label}</span>${control}</label>`;
const textArea = (name, value, rows = 3) =>
  `<textarea class="ms-input" name="${name}" rows="${rows}"
    maxlength="${MAX_TEXT_LENGTH}">${escapeHtml(value)}</textarea>`;
const textBox = (name, value, type = 'text') =>
  `<input class="ms-input" name="${name}" type="${type}" value="${escapeHtml(value)}"
    maxlength="${MAX_TITLE_LENGTH * 4}">`;

/** The fields of an item's form, filled from `body` (empty for a new item). */
function formFields(kind, body, headings) {
  const today = todayDate();
  switch (kind) {
    case KIND.SESSION:
      return (
        field('Date', textBox('date', textOf(body.date) || today, 'date')) +
        field('What we did', textArea('text', textOf(body.text), 4))
      );
    case KIND.GOAL:
      return (
        field('Goal', textBox('title', textOf(body.title))) +
        field('What it means, how we’ll know', textArea('detail', textOf(body.detail))) +
        field('Target date (optional)', textBox('due', textOf(body.due), 'date'))
      );
    case KIND.DEBRIEF:
      return debriefFields(body, headings, today);
    case KIND.RESOURCE:
      return (
        field('Title', textBox('title', textOf(body.title))) +
        field('Web address (optional)', textBox('url', textOf(body.url), 'url')) +
        field('Note (optional)', textArea('text', textOf(body.text), 2))
      );
    default:
      return field('Note', textArea('text', textOf(body.text)));
  }
}

/** A debrief's fields: a date and one box per heading (the saved debrief's, then the pair's). */
function debriefFields(body, headings, today) {
  const saved = Array.isArray(body.notes) ? body.notes : [];
  const allHeadings = [...new Set([...saved.map((note) => note.heading), ...headings])];
  const boxes = allHeadings
    .map((heading, index) => {
      const note = saved.find((item) => item.heading === heading);
      return `<input type="hidden" name="heading-${index}" value="${escapeHtml(heading)}">
        ${field(escapeHtml(heading), textArea(`note-${index}`, note ? textOf(note.text) : '', 2))}`;
    })
    .join('');
  return `<p class="ms-privacy">${PRIVACY_NOTE}</p>
    ${field('Date of the job', textBox('date', textOf(body.date) || today, 'date'))}${boxes}`;
}

/** An add or change form. `item` is null for a new one. */
function itemFormHtml(kind, item, view) {
  const problem = view.problems[item ? item.id : kind] || '';
  const fields = formFields(kind, item ? item.body : {}, debriefHeadings(view.items));
  const cancel = item ? button('cancel-edit', 'Cancel', '', 'ms-link-button') : '';
  return `<form class="ms-form" data-form="${kind}" data-id="${item ? escapeHtml(item.id) : ''}"
    novalidate>${fields}${problemHtml(problem)}
    <div class="ms-form__buttons"><button class="ms-button ms-button--main" type="submit"
      ${view.isSaving ? 'disabled' : ''}>${item ? 'Save' : 'Add'}</button>${cancel}</div></form>`;
}

/** The body of an item card, by kind. */
function itemContentHtml(item) {
  const body = item.body;
  switch (item.kind) {
    case KIND.SESSION:
      return `<h3>${readableDate(body.date)}</h3>${paragraphs(textOf(body.text))}`;
    case KIND.GOAL:
      return goalContentHtml(body);
    case KIND.DEBRIEF:
      return `<h3>Job on ${readableDate(body.date)}</h3>${(body.notes || [])
        .map(
          (note) => `<h4>${escapeHtml(textOf(note.heading))}</h4>${paragraphs(textOf(note.text))}`,
        )
        .join('')}`;
    case KIND.RESOURCE:
      return resourceContentHtml(body);
    default:
      return paragraphs(textOf(body.text));
  }
}

/** A goal's title, target date, what it means and its check-ins. */
function goalContentHtml(body) {
  const due = readableDate(body.due);
  const checkins = (Array.isArray(body.checkins) ? body.checkins : [])
    .map(
      (checkin) =>
        `<li><b>${readableDate(checkin.date)}</b> ${escapeHtml(textOf(checkin.text))}</li>`,
    )
    .join('');
  return `<h3>${escapeHtml(textOf(body.title))}</h3>
    ${due ? `<p class="ms-muted">Target: ${due}</p>` : ''}${paragraphs(textOf(body.detail))}
    ${checkins ? `<h4>Check-ins</h4><ul class="ms-checkins">${checkins}</ul>` : ''}`;
}

/** A resource's title (a link when it has a safe address) and note. */
function resourceContentHtml(body) {
  const title = escapeHtml(textOf(body.title));
  const url = textOf(body.url);
  const heading = isWebAddress(url)
    ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`
    : title;
  return `<h3>${heading}</h3>${paragraphs(textOf(body.text))}`;
}

const DONE_LABELS = {
  [KIND.DISCUSS]: ['Mark as discussed', 'Discussed ✓'],
  [KIND.GOAL]: ['Mark as achieved', 'Achieved ✓'],
};

/** A goal's check-in form. */
const checkinFormHtml = (item, view) => `<details class="ms-more"><summary>Add a check-in</summary>
    <form class="ms-form" data-form="checkin" data-id="${escapeHtml(item.id)}" novalidate>
      ${field('Date', textBox('date', todayDate(), 'date'))}
      ${field('How it’s going', textArea('text', '', 2))}${problemHtml(view.problems[`checkin-${item.id}`])}
      <div class="ms-form__buttons"><button class="ms-button ms-button--main" type="submit">
        Add check-in</button></div></form></details>`;

/** One item as a card: its content, who wrote it, and its buttons. */
function itemCardHtml(item, view) {
  if (view.editing === item.id) {
    return `<article class="ms-card">${itemFormHtml(item.kind, item, view)}</article>`;
  }
  const author = authorName(item, view.me, view.pair.other);
  const doneLabels = DONE_LABELS[item.kind];
  const doneButton = doneLabels
    ? button(
        'toggle-done',
        item.done ? doneLabels[1] : doneLabels[0],
        idData(item),
        `ms-button${item.done ? ' ms-button--done' : ''}`,
      )
    : '';
  return `<article class="ms-card${item.done ? ' ms-card--done' : ''}">
    ${itemContentHtml(item)}
    ${author ? `<p class="ms-byline">Added by ${escapeHtml(author)}</p>` : ''}
    ${item.kind === KIND.GOAL && !item.done ? checkinFormHtml(item, view) : ''}
    <div class="ms-card__buttons">${doneButton}${button('edit', 'Change', idData(item), 'ms-link-button')}
      ${button('delete', 'Delete', idData(item), 'ms-link-button ms-link-button--danger')}</div>
  </article>`;
}

/** The Debriefs section's headings form: the pair's own set, edited together (MS-E). */
function headingsFormHtml(view) {
  const saved = view.items.find((item) => item.kind === KIND.DEBRIEF_HEADINGS);
  const headings = debriefHeadings(view.items);
  const boxes = Array.from({ length: MAX_HEADINGS }, (_, index) =>
    textBox(`heading-${index}`, headings[index] || ''),
  ).join('');
  return `<details class="ms-more"><summary>Our debrief headings</summary>
    <form class="ms-form" data-form="${KIND.DEBRIEF_HEADINGS}"
      data-id="${saved ? escapeHtml(saved.id) : ''}" novalidate>
      <p class="ms-muted">Agree these together. Leave a box empty to drop a heading.</p>
      ${boxes}${problemHtml(view.problems[KIND.DEBRIEF_HEADINGS])}
      <div class="ms-form__buttons"><button class="ms-button ms-button--main" type="submit">
        Save headings</button></div></form></details>`;
}

/** A list section: its add form, then its items. */
function listSectionHtml(section, view) {
  const items = itemsOfKind(view.items, section.kind);
  const list = items.length
    ? items.map((item) => itemCardHtml(item, view)).join('')
    : `<p class="ms-muted">${EMPTY_TEXT[section.kind]}</p>`;
  const isAdding = view.adding === section.kind;
  const addForm = isAdding
    ? `<div class="ms-card ms-card--form">${itemFormHtml(section.kind, null, view)}
      ${button('cancel-add', 'Cancel', '', 'ms-link-button')}</div>`
    : button(
        'add',
        `+ ${ADD_LABELS[section.kind]}`,
        ` data-kind="${section.kind}"`,
        'ms-button ms-button--main',
      );
  return `<section class="ms-section">
    <div class="ms-section__head"><h2>${section.name}</h2></div>
    ${section.kind === KIND.DEBRIEF ? headingsFormHtml(view) : ''}
    ${addForm}<div class="ms-list">${list}</div></section>`;
}

/** The page when signed in with at least one mentor link. */
function spaceHtml(view) {
  const section = sectionsFor(view.pair.isMentor).find((option) => option.id === view.section);
  const body = section && section.kind ? listSectionHtml(section, view) : overviewHtml(view);
  return `<div class="ms-layout">${navHtml(view)}<main class="ms-main">${body}</main></div>`;
}

/** The page when signed in with nobody to mentor or be mentored by yet. */
const noLinksHtml = () => `<main class="ms-main ms-empty">
    <h2>No mentoring yet</h2>
    <p>To start, a mentor opens the study app’s Settings, Mentors, and taps “Show my code”. The
      mentee types that code under “Add a mentor”. Your shared space then appears here.</p>
    <a class="ms-button ms-button--main" href="./">Open the study app</a></main>`;

/** The whole page from the view object (see main.js). */
export function pageHtml(view) {
  const message = view.message
    ? `<div class="warning-message" role="alert">${escapeHtml(view.message)}</div>`
    : '';
  let body;
  if (!view.signedIn) {
    body = `<main class="ms-main ms-sign-in">${staffSignInHtml(view.message, view.isLoading, view.emailValue)}</main>`;
    return headerHtml(view) + body;
  }
  if (view.isLoading && !view.pairs.length) body = '<p class="ms-muted ms-main">Loading…</p>';
  else if (!view.pair) body = noLinksHtml();
  else body = spaceHtml(view);
  return headerHtml(view) + message + body + mentoringPageTabBarHtml();
}
