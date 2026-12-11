/*
 * Drawing the mentoring space (feature 31, docs/mentoring.md): the page as markup from one view
 * object, so main.js redraws the whole page after every change. The header, the section tabs,
 * the Overview, Timeline and Scenarios, and the list sections; forms and item cards are in
 * forms.js and cards.js. Everything typed by a person is escaped.
 * The look is Navy (MS-W); header colours and phone navigation are being tried (MS-X), set on
 * the page by main.js.
 * Depends on items.js, icons.js, forms.js, cards.js, markup.js, logic.js, scenarioLogic.js,
 * staffSupabase.js and views/tabBar.js.
 */
import { KIND, itemsOfKind, openCount, readableDate, timelineEvents } from './items.js';
import { itemFormHtml, headingsFormHtml, guidelineOptionsHtml } from './forms.js';
import { itemCardHtml } from './cards.js';
import { button, idData } from './markup.js';
import { iconHtml, familyOf } from './icons.js';
import { escapeHtml } from '../logic.js';
import { staffSignInHtml } from '../staffSupabase.js';
import { mentoringPageTabBarHtml } from '../views/tabBar.js';
import { levelName } from '../scenarioLogic.js';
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
  // The Menu way of getting around on a phone (MS-X): a Sections button opens the list.
  const sections =
    view.signedIn && view.pair
      ? `<button class="ms-header-button ms-menu-button" type="button" data-action="menu"
        aria-expanded="${Boolean(view.menuOpen)}">Sections</button>`
      : '';
  const buttons = view.signedIn
    ? sections +
      button('refresh', 'Refresh', '', 'ms-header-button') +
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
        data-section="${section.id}"${current}>${iconHtml(section.id, 'ms-tab__icon')}<span
        class="ms-tab__name">${section.name}</span>${count}</button>`;
    })
    .join('');
  const close = button('menu', 'Close', '', 'ms-link-button ms-nav__close');
  return `<nav class="ms-nav"${view.menuOpen ? ' data-open' : ''} aria-label="Mentoring sections">
    ${close}${tabs}</nav>`;
}

// The header colours the owner is trying on the preview (MS-X); the first is the default.
export const HEADER_COLOURS = [
  { id: 'navy', name: 'Navy' },
  { id: 'teal', name: 'Teal' },
  { id: 'forest', name: 'Forest green' },
  { id: 'charcoal', name: 'Charcoal' },
  { id: 'burgundy', name: 'Burgundy' },
];
// The ways of getting around on a phone being tried (MS-X), in place of sliding tabs: the
// Overview as home with a card per section, a home screen of cards for every section, or a
// Sections button in the header. A wide screen keeps its side list.
export const PHONE_NAVS = [
  { id: 'overview', name: 'Overview home' },
  { id: 'grid', name: 'Home grid' },
  { id: 'menu', name: 'Menu' },
];
// The home screen of the Home grid way (not a tab).
export const HOME = 'home';

/** Where "‹ Home" leads on a phone, or '' for the Menu way. */
const homeOf = (phoneNav) => ({ overview: 'overview', grid: HOME })[phoneNav] || '';

/** The "‹ Home" button at the top of a section on a phone (MS-X), but not on the home itself. */
function homeLinkHtml(sectionId, view) {
  const home = homeOf(view.phoneNav);
  if (!home || sectionId === home) return '';
  return `<button class="ms-home-link" type="button" data-action="section"
    data-section="${home}">‹ Home</button>`;
}

/** A small round "+" button that adds an item of `kind` in its section. */
const plusButton = (kind, sectionId, label) =>
  `<button class="ms-plus" type="button" data-action="add" data-kind="${kind}"
    data-section="${sectionId}" aria-label="${label}" title="${label}">+</button>`;

/** A count in words: "1 entry", "3 entries", or the text for none. */
const countText = (count, one, many, none) =>
  count ? `${count} ${count === 1 ? one : many}` : none;

/**
 * A section's one-line summary for the Overview rows and the home cards (MS-S, MS-X):
 * { sectionId, name, value, kind }, with kind where the section's "+" adds.
 */
function summaryOf(sectionId, view) {
  const section = SECTIONS.find((option) => option.id === sectionId);
  const all = (kind) => itemsOfKind(view.items, kind);
  const open = (kind) => all(kind).filter((item) => !item.done);
  const level = view.level;
  const goals = open(KIND.GOAL);
  const nextDue = goals.find((goal) => readableDate(goal.body.due));
  const latestDebrief = all(KIND.DEBRIEF)[0];
  const latestEvent = timelineEvents(view.items)[0];
  const values = {
    overview: 'Where things are up to',
    discuss: () => (open(KIND.DISCUSS).length ? `${open(KIND.DISCUSS).length} open` : 'None'),
    timeline: () => (latestEvent ? `Last ${readableDate(latestEvent.date)}` : 'Nothing yet'),
    goals: () =>
      `${goals.length} open${nextDue ? ` · next by ${readableDate(nextDue.body.due)}` : ''}`,
    debriefs: () => (latestDebrief ? `Last ${readableDate(latestDebrief.body.date)}` : 'None yet'),
    scenarios: () =>
      level
        ? `${escapeHtml(levelName(level.level))} · ${level.done.length} of ${level.total}`
        : '…',
    structure: () => countText(all(KIND.STRUCTURE).length, 'structure', 'structures', 'None yet'),
    resources: () => countText(all(KIND.RESOURCE).length, 'resource', 'resources', 'None yet'),
    notes: () => countText(all(KIND.MENTOR_NOTE).length, 'note', 'notes', 'Only you see these'),
  };
  const value = values[sectionId];
  const addable = [KIND.DISCUSS, KIND.GOAL, KIND.DEBRIEF].includes(section.kind);
  return {
    sectionId,
    name: section.name,
    value: typeof value === 'function' ? value() : value,
    kind: addable ? section.kind : '',
  };
}

/** One home card (MS-X): the section's icon, name and summary; a "+" where it adds. */
const sectionCardHtml = ({ sectionId, name, value, kind }) => `<div class="ms-section-card ${
  familyOf(sectionId) ? `family--${familyOf(sectionId)}` : ''
}" data-action="section" data-section="${sectionId}">${iconHtml(sectionId)}
    <button class="ms-section-card__name" type="button" data-action="section"
      data-section="${sectionId}">${name}</button>
    <span class="ms-muted">${value}</span>
    ${kind ? plusButton(kind, sectionId, ADD_LABELS[kind]) : ''}</div>`;

/** The scenario level in a line: "Level 2: 3 of 14 done", or '' before it loads. */
const levelLine = (level) =>
  level
    ? `${escapeHtml(levelName(level.level))}: <b>${level.done.length} of ${level.total}</b> done`
    : '';

/** The recommended scenario's title, or what to say when the level is done. */
const recommendedText = (level) =>
  level.recommended ? escapeHtml(level.recommended.title) : 'Every scenario at this level is done';

/**
 * One Overview row (MS-V, the List look): the section's icon, its name and summary, a "+" where
 * it adds, and an arrow; tapping anywhere but the "+" opens the section (MS-S).
 */
const overviewRowHtml = ({ sectionId, name, value, kind }) => `<li class="ms-list-row ${
  familyOf(sectionId) ? `family--${familyOf(sectionId)}` : ''
}" data-action="section" data-section="${sectionId}">${iconHtml(sectionId)}
    <button class="ms-list-row__name" type="button" data-action="section"
      data-section="${sectionId}">${name}</button>
    <span class="ms-muted">${value}</span>
    ${kind ? plusButton(kind, sectionId, ADD_LABELS[kind]) : ''}<span class="ms-list-row__arrow" aria-hidden="true">›</span></li>`;

/** One study row: guidelines or medicines complete, with the study app's icon and a bar. */
const studyRowHtml = (card, area) => `<li class="ms-list-row ms-list-row--stat family--${area}">
    ${iconHtml(area)}<span class="ms-list-row__stat"><span class="ms-list-row__line">
    <b>${escapeHtml(card.title)}</b><span class="ms-muted">${card.done} of ${card.total} · ${card.percent}%</span></span>
    <progress class="ms-bar" max="100" value="${card.percent}"
      aria-label="${escapeHtml(card.title)}: ${card.percent}%"></progress></span></li>`;

/** The Overview (MS-V, the List look): a row per section with its summary, then the study. */
function overviewHtml(view) {
  const whose = view.pair.isMentor ? `${escapeHtml(view.pair.other.name)}’s` : 'Your';
  const fullProgress = view.pair.isMentor
    ? `<a class="ms-link-button" href="manager.html#user-${encodeURIComponent(view.pair.other.id)}">
      Full progress ›</a>`
    : '';
  const level = view.level;
  const rows = ['discuss', 'goals', 'debriefs', 'scenarios'].map((sectionId) =>
    summaryOf(sectionId, view),
  );
  const recommended = level?.recommended
    ? `<p class="ms-muted ms-list-note">Recommended scenario: ${recommendedText(level)}</p>`
    : '';
  const [guidelines, medicines] = view.cards || [];
  const study = view.cards
    ? studyRowHtml(guidelines, 'guidelines') + studyRowHtml(medicines, 'medicines')
    : `<li class="ms-list-row ms-muted">${view.progressMessage || 'Loading progress…'}</li>`;
  // On a phone with the Overview as home (MS-X) the study comes first, then a card per section;
  // the rows are for a wide screen. CSS picks which shows.
  const cards = sectionsFor(view.pair.isMentor)
    .filter((section) => section.id !== 'overview')
    .map((section) => sectionCardHtml(summaryOf(section.id, view)))
    .join('');
  return `<section class="ms-section ms-overview">
    <div class="ms-section__head"><h2>${whose} study</h2>${fullProgress}</div>
    <ul class="ms-list-rows ms-card ms-overview__rows">${rows.map(overviewRowHtml).join('')}</ul>
    <div class="ms-cards ms-overview__cards">${cards}</div>${recommended}
    <div class="ms-overview__study"><h3 class="ms-list-title">Study</h3>
    <ul class="ms-list-rows ms-card">${study}</ul></div>
  </section>`;
}

/** The Home grid's home screen (MS-X): a card for every section, the Overview first. */
const homeHtml = (view) => `<section class="ms-section ms-home">
    <div class="ms-section__head"><h2>Home</h2></div>
    <div class="ms-cards">${sectionsFor(view.pair.isMentor)
      .map((section) => sectionCardHtml(summaryOf(section.id, view)))
      .join('')}</div></section>`;

/** A row of chips that switch between options being tried (MS-X). */
const trialChipsHtml = (label, action, options, chosen) =>
  `<div class="ms-trial" role="group" aria-label="${label}"><span class="ms-muted">${label}:</span>${options
    .map(
      (option) => `<button class="ms-chip" type="button" data-action="${action}"
        data-value="${option.id}" aria-pressed="${option.id === chosen}">${option.name}</button>`,
    )
    .join('')}</div>`;

/** The pickers at the foot of each section while the owner tries them (MS-X). */
const trialsHtml = (view) => `<div class="ms-trials">
    ${trialChipsHtml('Try a header colour', 'header-colour', HEADER_COLOURS, view.headerColour)}
    ${trialChipsHtml('Try phone navigation', 'phone-nav', PHONE_NAVS, view.phoneNav)}
    <p class="ms-muted">Phone navigation shows on a phone; a computer keeps the side list.</p></div>`;

/** A level's progress as a thin bar. */
const levelBarHtml = (level) => {
  const percent = level.total ? Math.round((100 * level.done.length) / level.total) : 0;
  return `<progress class="ms-bar" max="100" value="${percent}"
    aria-label="${escapeHtml(levelName(level.level))}: ${percent}%"></progress>`;
};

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

/** The level chips of the Scenarios section (MS-U), as the study app's. */
const levelChipsHtml = (level) =>
  `<div class="ms-chips" role="group" aria-label="Level">${level.levels
    .map(
      (key) => `<button class="ms-chip" type="button" data-action="scenario-level"
        data-value="${key}" aria-pressed="${key === level.level}">${escapeHtml(levelName(key))}</button>`,
    )
    .join('')}</div>`;

/** The recommended scenario at the level (MS-U): the next in the level's order not yet run. */
function recommendedHtml(level, pair) {
  if (!level.recommended) {
    return `<p class="ms-muted">Every ${escapeHtml(levelName(level.level))} scenario is done. Try the
      next level, or run one again.</p>`;
  }
  const verb = pair.isMentor ? 'Run it with them ›' : 'Run it ›';
  return `<div class="ms-card ms-recommended"><p class="ms-eyebrow">Recommended</p>
    <h3>${escapeHtml(level.recommended.title)}</h3>
    <a class="ms-button ms-button--main" href="${scenarioHref(level.recommended.id, pair)}">${verb}</a></div>`;
}

/**
 * The Scenarios section (MS-Q, levels MS-U): level chips starting on the mentee's level, its
 * progress, the recommended scenario, then those run and not run, folded.
 */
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
  const level = view.level
    ? `${levelChipsHtml(view.level)}<p>${levelLine(view.level)}</p>${levelBarHtml(view.level)}
      ${recommendedHtml(view.level, view.pair)}`
    : '';
  return `<section class="ms-section"><h2>Scenarios</h2>${level}
    <details class="ms-more ms-card"><summary>${whoRan} ${run.length} of ${run.length + notRun.length}</summary>
      ${run.length ? `<ul class="ms-rows">${rows(run)}</ul>` : '<p class="ms-muted">None yet.</p>'}</details>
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
  if (section.id === HOME) return homeHtml(view);
  if (section.id === 'scenarios') return scenariosHtml(view);
  if (section.kind === KIND.SESSION) return timelineHtml(section, view);
  return section.kind ? listSectionHtml(section, view) : overviewHtml(view);
}

/** The page when signed in with at least one mentor link. */
function spaceHtml(view) {
  const sections = sectionsFor(view.pair.isMentor);
  const section =
    view.section === HOME
      ? { id: HOME }
      : sections.find((option) => option.id === view.section) || sections[0];
  return `<div class="ms-layout">${navHtml(view)}<main class="ms-main">
    ${homeLinkHtml(section.id, view)}${sectionHtml(section, view)}${trialsHtml(view)}</main></div>${guidelineOptionsHtml(view.guidelines)}`;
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
