/*
 * Drawing the mentoring space (feature 31, docs/mentoring.md): the page as markup from one view
 * object, so main.js redraws the whole page after every change. The header, the section tabs,
 * the Overview, Timeline and Scenarios, and the list sections; forms and item cards are in
 * forms.js and cards.js. Everything typed by a person is escaped.
 * Depends on items.js, forms.js, cards.js, markup.js, logic.js, staffSupabase.js and
 * views/tabBar.js.
 */
import { KIND, itemsOfKind, openCount, readableDate, textOf, timelineEvents } from './items.js';
import { itemFormHtml, headingsFormHtml, guidelineOptionsHtml } from './forms.js';
import { itemCardHtml } from './cards.js';
import { button, idData } from './markup.js';
import { escapeHtml } from '../logic.js';
import { staffSignInHtml } from '../staffSupabase.js';
import { mentoringPageTabBarHtml } from '../views/tabBar.js';
import { SCENARIO_HASH_PREFIX, RUN_FOR_MARKER } from '../constants.js';

export const SECTIONS = [
  { id: 'overview', name: 'Overview' },
  { id: 'discuss', name: 'To discuss', kind: KIND.DISCUSS },
  { id: 'timeline', name: 'Timeline', kind: KIND.SESSION },
  { id: 'goals', name: 'Goals', kind: KIND.GOAL },
  { id: 'debriefs', name: 'Debriefs', kind: KIND.DEBRIEF },
  { id: 'scenarios', name: 'Scenarios' },
  { id: 'structure', name: 'Structure', kind: KIND.STRUCTURE },
  { id: 'resources', name: 'Resources', kind: KIND.RESOURCE },
  { id: 'notes', name: 'My notes', kind: KIND.MENTOR_NOTE, mentorOnly: true },
];
// How many goals and to-discuss items the Overview lists.
const OVERVIEW_LIST_LENGTH = 3;
const ADD_LABELS = {
  [KIND.DISCUSS]: 'Add something to discuss',
  [KIND.SESSION]: 'Add to the timeline',
  [KIND.GOAL]: 'Add a goal',
  [KIND.DEBRIEF]: 'Add a debrief',
  [KIND.RESOURCE]: 'Add a resource',
  [KIND.STRUCTURE]: 'Add a structure',
  [KIND.MENTOR_NOTE]: 'Add a note',
};
const INTROS = {
  [KIND.STRUCTURE]:
    'The assessment and clinical reasoning processes you use together, step by step: for ' +
    'example your primary survey, or how you talk through a differential.',
};
const EMPTY_TEXT = {
  [KIND.DISCUSS]: 'Nothing to discuss yet. Either of you can add things here.',
  [KIND.GOAL]: 'No goals yet. Set one together.',
  [KIND.DEBRIEF]: 'No debriefs yet. Add a few notes together after a job.',
  [KIND.RESOURCE]: 'No resources yet. Pin useful links here.',
  [KIND.STRUCTURE]: 'No structures yet. Write down the first process you use together.',
  [KIND.MENTOR_NOTE]: 'Notes here are yours only: your mentee never sees them.',
};

/** The sections this person sees: My notes only for the mentor. */
export const sectionsFor = (isMentor) =>
  SECTIONS.filter((section) => isMentor || !section.mentorOnly);

const sectionLink = (sectionId, label) =>
  button('section', label, ` data-section="${sectionId}"`, 'ms-link-button');

/** The page's top bar: the title, the person picker and the buttons. */
function headerHtml(view) {
  const buttons = view.signedIn
    ? button('refresh', 'Refresh', '', 'ms-header-button') +
      button('sign-out', 'Sign out', '', 'ms-header-button')
    : '';
  return `<header class="ms-header">
    <div class="ms-header__row">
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

/** One small progress card: a title, the number done and a bar. */
const progressCardHtml = (card) => `<div class="ms-card ms-stat">
    <h3>${escapeHtml(card.title)}</h3>
    <p class="ms-big">${card.done}<small> of ${card.total}</small></p>
    <progress class="ms-bar" max="100" value="${card.percent}"
      aria-label="${escapeHtml(card.title)}: ${card.percent}%"></progress>
    <p class="ms-muted">${escapeHtml(card.detail)}</p>
  </div>`;

/** A card on the Overview with a short list and links. */
function overviewCardHtml(title, lines, buttons) {
  const body = lines.length
    ? `<ul class="ms-short-list">${lines.map((line) => `<li>${line}</li>`).join('')}</ul>`
    : '<p class="ms-muted">None yet.</p>';
  return `<div class="ms-card"><h3>${title}</h3>${body}
    <div class="ms-card__buttons">${buttons}</div></div>`;
}

/** The Overview's cards: to discuss, the latest debrief, and open goals (MS-L). */
function overviewCardsHtml(items) {
  const open = (kind) =>
    itemsOfKind(items, kind)
      .filter((item) => !item.done)
      .slice(0, OVERVIEW_LIST_LENGTH);
  const discuss = open(KIND.DISCUSS).map((item) => escapeHtml(textOf(item.body.text)));
  const goals = open(KIND.GOAL).map((item) => {
    const due = readableDate(item.body.due);
    return `${escapeHtml(textOf(item.body.title))}${due ? ` <small>by ${due}</small>` : ''}`;
  });
  const latest = itemsOfKind(items, KIND.DEBRIEF)[0];
  const debrief = latest ? [`Last debrief: job on ${readableDate(latest.body.date)}`] : [];
  const addDebrief = button(
    'add',
    '+ Add a debrief',
    ` data-kind="${KIND.DEBRIEF}" data-section="debriefs"`,
    'ms-button ms-button--main ms-button--small',
  );
  return [
    overviewCardHtml('To discuss', discuss, sectionLink('discuss', 'See all')),
    overviewCardHtml('Debriefs', debrief, addDebrief + sectionLink('debriefs', 'See all')),
    overviewCardHtml('Open goals', goals, sectionLink('goals', 'See all')),
  ].join('');
}

/** The Overview: two small progress cards, then to discuss, debriefs and open goals. */
function overviewHtml(view) {
  const whose = view.pair.isMentor ? `${escapeHtml(view.pair.other.name)}’s` : 'Your';
  const fullProgress = view.pair.isMentor
    ? `<a class="ms-link-button" href="manager.html#user-${encodeURIComponent(view.pair.other.id)}">
      Full progress ›</a>`
    : '';
  const cards = view.cards
    ? view.cards.map(progressCardHtml).join('')
    : `<p class="ms-muted">${view.progressMessage || 'Loading progress…'}</p>`;
  return `<section class="ms-section">
    <div class="ms-section__head"><h2>${whose} study</h2>${fullProgress}</div>
    <div class="ms-grid ms-grid--stats">${cards}</div>
    <div class="ms-grid ms-grid--wide">${overviewCardsHtml(view.items)}</div>
  </section>`;
}

/** The address that opens a scenario in the study app; a mentor runs it for the mentee (MV-M). */
const scenarioHref = (scenarioId, pair) =>
  `./#${SCENARIO_HASH_PREFIX}${encodeURIComponent(scenarioId)}${
    pair.isMentor ? `${RUN_FOR_MARKER}${encodeURIComponent(pair.other.id)}` : ''
  }`;

/** One scenario row: its title, its runs and latest score (when run), and a link to run it. */
function scenarioRowHtml(scenario, pair) {
  const verb = pair.isMentor ? 'Run with them ›' : 'Run it ›';
  const runs = scenario.runs
    ? `<small class="ms-muted">${scenario.runs} ${scenario.runs === 1 ? 'run' : 'runs'}${
        scenario.latest === null ? '' : ` · latest ${Math.round(scenario.latest)}%`
      }${scenario.lastAt ? ` · ${new Date(scenario.lastAt).toLocaleDateString('en-NZ')}` : ''}</small>`
    : '';
  return `<li class="ms-row"><div><b>${escapeHtml(scenario.title)}</b>${runs}</div>
    <a class="ms-link-button" href="${scenarioHref(scenario.id, pair)}">${verb}</a></li>`;
}

/** The Scenarios section (MS-Q): those run, with scores, then the rest folded. */
function scenariosHtml(view) {
  if (!view.scenarios) {
    return `<section class="ms-section"><h2>Scenarios</h2>
      <p class="ms-muted">${view.progressMessage || 'Loading…'}</p></section>`;
  }
  const { run, notRun } = view.scenarios;
  const rows = (list) => list.map((scenario) => scenarioRowHtml(scenario, view.pair)).join('');
  const whoRan = view.pair.isMentor
    ? `${escapeHtml(view.pair.other.name)} has run`
    : 'You have run';
  return `<section class="ms-section"><h2>Scenarios</h2>
    <div class="ms-card"><h3>${whoRan} ${run.length} of ${run.length + notRun.length}</h3>
      ${run.length ? `<ul class="ms-rows">${rows(run)}</ul>` : '<p class="ms-muted">None yet.</p>'}</div>
    <details class="ms-more ms-card"><summary>Not run yet (${notRun.length})</summary>
      <ul class="ms-rows">${rows(notRun)}</ul></details></section>`;
}

/** The add button of a list section, or its form while adding. */
function addFormHtml(kind, view) {
  if (view.adding !== kind) {
    return button(
      'add',
      `+ ${ADD_LABELS[kind]}`,
      ` data-kind="${kind}"`,
      'ms-button ms-button--main',
    );
  }
  return `<div class="ms-card ms-card--form">${itemFormHtml(kind, null, view)}
    ${button('cancel-add', 'Cancel', '', 'ms-link-button')}</div>`;
}

/** The Timeline (MS-M): what was done together, newest first, with debriefs and goals achieved. */
function timelineHtml(section, view) {
  const rows = timelineEvents(view.items)
    .map((event) => {
      if (event.kind === KIND.SESSION && view.editing === event.item.id) {
        return `<li class="ms-event">${itemFormHtml(KIND.SESSION, event.item, view)}</li>`;
      }
      const buttons =
        event.kind === KIND.SESSION
          ? button('edit', 'Change', idData(event.item), 'ms-link-button') +
            button('delete', 'Delete', idData(event.item), 'ms-link-button ms-link-button--danger')
          : sectionLink(event.kind === KIND.DEBRIEF ? 'debriefs' : 'goals', 'Open');
      return `<li class="ms-event ms-event--${event.kind}">
        <time>${readableDate(event.date)}</time><p>${escapeHtml(event.text)}</p>
        <div class="ms-event__buttons">${buttons}</div></li>`;
    })
    .join('');
  return `<section class="ms-section"><div class="ms-section__head"><h2>${section.name}</h2></div>
    ${addFormHtml(KIND.SESSION, view)}
    ${rows ? `<ol class="ms-timeline">${rows}</ol>` : '<p class="ms-muted">Nothing yet. Add what you do together, in a line or two.</p>'}
  </section>`;
}

/** A list section: its add form, then its items. */
function listSectionHtml(section, view) {
  const items = itemsOfKind(view.items, section.kind);
  const list = items.length
    ? items.map((item) => itemCardHtml(item, view)).join('')
    : `<p class="ms-muted">${EMPTY_TEXT[section.kind]}</p>`;
  const intro = INTROS[section.kind] ? `<p class="ms-muted">${INTROS[section.kind]}</p>` : '';
  return `<section class="ms-section">
    <div class="ms-section__head"><h2>${section.name}</h2></div>${intro}
    ${section.kind === KIND.DEBRIEF ? headingsFormHtml(view) : ''}
    ${addFormHtml(section.kind, view)}<div class="ms-list">${list}</div></section>`;
}

/** The open section's markup. */
function sectionHtml(section, view) {
  if (section.id === 'scenarios') return scenariosHtml(view);
  if (section.kind === KIND.SESSION) return timelineHtml(section, view);
  return section.kind ? listSectionHtml(section, view) : overviewHtml(view);
}

/** The page when signed in with at least one mentor link. */
function spaceHtml(view) {
  const sections = sectionsFor(view.pair.isMentor);
  const section = sections.find((option) => option.id === view.section) || sections[0];
  return `<div class="ms-layout">${navHtml(view)}<main class="ms-main">
    ${sectionHtml(section, view)}</main></div>${guidelineOptionsHtml(view.guidelines)}`;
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
