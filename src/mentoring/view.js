/*
 * Drawing the mentoring space (feature 31, docs/mentoring.md): the screen as markup from one view
 * object, so screen.js redraws the whole page after every change. The header, the section tabs,
 * the Overview, Timeline and Scenarios, and the list sections; forms and item cards are in
 * forms.js and cards.js. Everything typed by a person is escaped.
 * The look is Navy with a teal header (MS-W, MS-AJ); on a phone the Overview is home (MS-X).
 * Depends on items.js, icons.js, forms.js, cards.js, markup.js, logic.js, scenarioLogic.js,
 * address.js and views/tabBar.js.
 */
import { farewellsHtml } from '../farewells.js';
import { KIND, itemsOfKind, openCount, readableDate, timelineEvents } from './items.js';
import { itemFormHtml, headingsFormHtml } from './forms.js';
import { itemCardHtml } from './cards.js';
import { summaryHtml } from './summary.js';
import { button, idData, field, problemHtml, leaveLink, debriefFormHref } from './markup.js';
import { iconHtml, colourClassOf } from './icons.js';
import { escapeHtml } from '../logic.js';
import { tabBarHtml, settingsLinkHtml } from '../views/tabBar.js';
import { scenariosRunText } from './overview.js';
import { levelName } from '../scenarioLogic.js';
import { SCENARIO_HASH_PREFIX, RUN_FOR_MARKER, SETTINGS_HASH, TAB } from '../constants.js';

const SECTIONS = [
  { id: 'overview', name: 'Overview' },
  { id: 'discuss', name: 'To discuss', kind: KIND.DISCUSS },
  { id: 'timeline', name: 'Timeline', kind: KIND.SESSION },
  { id: 'goals', name: 'Goals', kind: KIND.GOAL },
  { id: 'debriefs', name: 'Debriefs', kind: KIND.DEBRIEF },
  { id: 'checks', name: 'Skill checks', kind: KIND.SKILL_CHECK },
  { id: 'scenarios', name: 'Verbal scenarios' },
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
  [KIND.DEBRIEF]:
    'Written on the Skills log form, so it goes into both your skills logs: say who did each ' +
    'skill. Patient details stay on each phone; the other person is asked to add theirs.',
  [KIND.SKILL_CHECK]:
    'Skills the mentee logged in their Skills tab and asked you to confirm: what they did and how ' +
    '(no patient details). Confirming is your word that it matches what you saw.',
  [KIND.STRUCTURE]:
    'The assessment and clinical reasoning processes you use together, step by step: for ' +
    'example your primary survey, or how you talk through a differential.',
};
const EMPTY_TEXT = {
  [KIND.SKILL_CHECK]:
    'Nothing to confirm yet. The mentee sends an entry from their Skills tab: open it, then ' +
    '“Ask your mentor to confirm”.',
  [KIND.DISCUSS]: 'Nothing to discuss yet. Either of you can add things here.',
  [KIND.GOAL]: 'No goals yet. Set one together.',
  [KIND.DEBRIEF]: 'No debriefs yet. Add a few notes together after a job.',
  [KIND.RESOURCE]: 'No resources yet. Pin useful links here.',
  [KIND.STRUCTURE]: 'No structures yet. Write down the first process you use together.',
  [KIND.MENTOR_NOTE]: 'Notes here are yours only: your mentee never sees them.',
};

// The printable summary (MS-AE): opened from the Overview, not a section of the list.
export const SUMMARY_SECTION = 'summary';

/** The sections this person sees: My notes only for the mentor. */
export const sectionsFor = (isMentor) =>
  SECTIONS.filter((section) => isMentor || !section.mentorOnly);

const sectionLink = (sectionId, label) =>
  button('section', label, ` data-section="${sectionId}"`, 'ms-link-button');

/** A section's name for the report email, "Goals"; '' for the Overview or an unknown one. */
export const sectionName = (sectionId) =>
  sectionId === SUMMARY_SECTION
    ? 'Summary'
    : SECTIONS.slice(1).find((section) => section.id === sectionId)?.name || '';

/**
 * The top bar: the title, the person picker and the Settings button, as on the app's other tab
 * homes (signing out is in Settings; the space is read again on return).
 */
function headerHtml(view) {
  return `<header class="ms-header">
    <div class="ms-header__row">
      <h1 class="ms-title">Mentoring</h1>
      <div class="ms-header__buttons">${settingsLinkHtml(`#${SETTINGS_HASH}`)}</div>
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
    [KIND.SKILL_CHECK]: openCount(view.items, KIND.SKILL_CHECK),
  };
  const tabs = sectionsFor(view.pair.isMentor)
    .map((section) => {
      const count = counts[section.kind]
        ? ` <span class="ms-count">${counts[section.kind]}</span>`
        : '';
      const current = section.id === view.section ? ' aria-current="page"' : '';
      return `<button class="ms-tab ${colourClassOf(section.id)}" type="button" data-action="section"
        data-section="${section.id}"${current}>${iconHtml(section.id, 'ms-tab__icon')}<span
        class="ms-tab__name">${section.name}</span>${count}${newHtml(isNew(view, section.id))}</button>`;
    })
    .join('');
  return `<nav class="ms-nav" aria-label="Mentoring sections">${tabs}</nav>`;
}

/** Whether the other person changed something in the section since it was opened (MS-AC). */
const isNew = (view, sectionId) => Boolean(view.news?.has(sectionId));

/** The "New" label on a section's card, row or tab (MS-AC). */
const newHtml = (shown) => (shown ? '<span class="ms-new">New</span>' : '');

/** "Try again" after the progress could not be loaded (there is no Refresh button). */
const tryAgain = (view) =>
  view.progressMessage ? ` ${button('refresh', 'Try again', '', 'ms-link-button')}` : '';

/** The "‹ Home" button at the top of a section on a phone, back to the Overview (MS-X). */
const homeLinkHtml = (sectionId) =>
  sectionId === 'overview'
    ? ''
    : `<button class="ms-home-link" type="button" data-action="home">‹ Home</button>`;

/**
 * A small round "+" that adds an item of `kind` in its section; for a debrief, a link to the
 * skills log form (`href`, SK-AK).
 */
const plusButton = (kind, sectionId, label, href = '') =>
  href
    ? leaveLink(href, '+', 'ms-plus', ` aria-label="${label}" title="${label}"`)
    : `<button class="ms-plus" type="button" data-action="add" data-kind="${kind}"
    data-section="${sectionId}" aria-label="${label}" title="${label}">+</button>`;

/** A count in words: "1 entry", "3 entries", or the text for none. */
const countText = (count, one, many, none) =>
  count ? `${count} ${count === 1 ? one : many}` : none;

/**
 * A section's one-line summary for the Overview rows and the home cards (MS-S, MS-X):
 * { sectionId, name, value, kind, href, isNew }, with kind where the section's "+" adds (and
 * href where it leads to the skills log form, SK-AK).
 */
function summaryOf(sectionId, view) {
  const section = SECTIONS.find((option) => option.id === sectionId);
  const all = (kind) => itemsOfKind(view.items, kind);
  const open = (kind) => all(kind).filter((item) => !item.done);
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
    checks: () =>
      open(KIND.SKILL_CHECK).length
        ? `${open(KIND.SKILL_CHECK).length} to confirm`
        : 'None waiting',
    scenarios: () => scenariosRunText(view.scenarios),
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
    href: section.kind === KIND.DEBRIEF ? debriefFormHref(view.pair) : '',
    isNew: isNew(view, sectionId),
  };
}

/** One Overview card on a phone (MS-X): the section's icon, name and summary; a "+" where it adds. */
const sectionCardHtml = ({
  sectionId,
  name,
  value,
  kind,
  href,
  isNew: shown,
}) => `<div class="ms-section-card ${colourClassOf(
  sectionId,
)}" data-action="section" data-section="${sectionId}">${iconHtml(sectionId)}
    <button class="ms-section-card__name" type="button" data-action="section"
      data-section="${sectionId}">${name}${newHtml(shown)}</button>
    <span class="ms-muted">${value}</span>
    ${kind ? plusButton(kind, sectionId, ADD_LABELS[kind], href) : ''}</div>`;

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
const overviewRowHtml = ({
  sectionId,
  name,
  value,
  kind,
  href,
  isNew: shown,
}) => `<li class="ms-list-row ${colourClassOf(
  sectionId,
)}" data-action="section" data-section="${sectionId}">${iconHtml(sectionId)}
    <button class="ms-list-row__name" type="button" data-action="section"
      data-section="${sectionId}">${name}${newHtml(shown)}</button>
    <span class="ms-muted">${value}</span>
    ${kind ? plusButton(kind, sectionId, ADD_LABELS[kind], href) : ''}<span class="ms-list-row__arrow" aria-hidden="true">›</span></li>`;

/** One study row: guidelines or medicines complete, with the study app's icon and a bar. */
const studyRowHtml = (card, area) => `<li class="ms-list-row ms-list-row--stat family--${area}">
    ${iconHtml(area)}<span class="ms-list-row__stat"><span class="ms-list-row__line">
    <b>${escapeHtml(card.title)}</b><span class="ms-muted">${card.done} of ${card.total} · ${card.percent}%</span></span>
    <progress class="ms-bar" max="100" value="${card.percent}"
      aria-label="${escapeHtml(card.title)}: ${card.percent}%"></progress></span></li>`;

/** The link beside the Overview's heading: Save a summary (MS-AE). */
const overviewLinksHtml = () =>
  `<div class="ms-section__links">${sectionLink(SUMMARY_SECTION, 'Save a summary')}</div>`;

/** One thing to set up: a row that leads to where it is done, ticked once it has been. */
const setUpRowHtml = (sectionId, title, hint, isDone, data) => `<li><button class="ms-open-card
    ${colourClassOf(sectionId)}" type="button" ${data}>${iconHtml(sectionId)}
    <span class="ms-open-card__words"><b>${title}</b><small>${isDone ? 'Done ✓' : hint}</small></span>
    <span class="ms-open-card__go" aria-hidden="true">›</span></button></li>`;

/**
 * The mentor's set-up card for a new space (MS-AN): the debrief structure and a structure they use.
 * It goes once both are done, or with "Skip for now". Not before the space has been read, so it
 * never flashes up.
 */
function setUpHtml(view) {
  const has = (kind) => view.items.some((item) => item.kind === kind);
  const [hasHeadings, hasStructure] = [has(KIND.DEBRIEF_HEADINGS), has(KIND.STRUCTURE)];
  const isRead = view.itemsFor === view.pair.key;
  if (!view.pair.isMentor || !isRead || view.isSetUpSkipped || (hasHeadings && hasStructure)) {
    return '';
  }
  const headings = ` data-action="add" data-kind="${KIND.DEBRIEF_HEADINGS}" data-section="debriefs"`;
  return `<section class="ms-card ms-set-up"><h3>Set up your space with ${escapeHtml(view.pair.other.name)}</h3>
    <p class="ms-muted">Two things worth agreeing early. Both can wait.</p><ul class="ms-set-up__rows">
    ${setUpRowHtml('debriefs', 'Choose your debrief structure', 'Starts from the standard headings', hasHeadings, headings)}
    ${setUpRowHtml('structure', 'Add a structure you use', 'Such as your primary survey', hasStructure, ' data-action="section" data-section="structure"')}
    </ul>${button('skip-set-up', 'Skip for now', '', 'ms-link-button')}</section>`;
}

/** The Overview (MS-V, the List look): a row per section with its summary, then the study. */
function overviewHtml(view) {
  const whose = view.pair.isMentor ? `${escapeHtml(view.pair.other.name)}’s` : 'Your';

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
    : `<li class="ms-list-row ms-muted">${view.progressMessage || 'Loading progress…'}${tryAgain(view)}</li>`;
  // On a phone the Overview is home (MS-X): the study comes first, then a card per section;
  // the rows are for a wide screen. CSS picks which shows.
  const cards = sectionsFor(view.pair.isMentor)
    .filter((section) => section.id !== 'overview')
    .map((section) => sectionCardHtml(summaryOf(section.id, view)))
    .join('');
  return `${setUpHtml(view)}<section class="ms-section ms-overview">
    <div class="ms-section__head"><h2>${whose} study</h2>${overviewLinksHtml(view.pair)}</div>
    <ul class="ms-list-rows ms-card ms-overview__rows">${rows.map(overviewRowHtml).join('')}</ul>
    <div class="ms-cards ms-overview__cards">${cards}</div>${recommended}
    <div class="ms-overview__study"><h3 class="ms-list-title">Study</h3>
    <ul class="ms-list-rows ms-card">${study}</ul></div>
  </section>`;
}

/** A level's progress as a thin bar. */
const levelBarHtml = (level) => {
  const percent = level.total ? Math.round((100 * level.done.length) / level.total) : 0;
  return `<progress class="ms-bar" max="100" value="${percent}"
    aria-label="${escapeHtml(levelName(level.level))}: ${percent}%"></progress>`;
};

/** The address that opens a scenario; a mentor runs it for the mentee (MV-M). */
const scenarioHref = (scenarioId, pair) =>
  `#${SCENARIO_HASH_PREFIX}${encodeURIComponent(scenarioId)}${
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
    return `<section class="ms-section"><h2>Verbal scenarios</h2>
      <p class="ms-muted">${view.progressMessage || 'Loading…'}${tryAgain(view)}</p></section>`;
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
  return `<section class="ms-section"><h2>Verbal scenarios</h2>${level}
    <details class="ms-more ms-card"><summary>${whoRan} ${run.length} of ${run.length + notRun.length}</summary>
      ${run.length ? `<ul class="ms-rows">${rows(run)}</ul>` : '<p class="ms-muted">None yet.</p>'}</details>
    <details class="ms-more ms-card"><summary>Not run yet (${notRun.length})</summary>
      <ul class="ms-rows">${rows(notRun)}</ul></details></section>`;
}

/** The add button of a list section, or its form while adding. */
function addFormHtml(kind, view) {
  if (kind === KIND.DEBRIEF) {
    return leaveLink(
      debriefFormHref(view.pair),
      `+ ${ADD_LABELS[kind]}`,
      'ms-button ms-button--main',
    );
  }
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
    ${ADD_LABELS[section.kind] ? addFormHtml(section.kind, view) : ''}<div class="ms-list">${list}</div></section>`;
}

/** The open section's markup. */
function sectionHtml(section, view) {
  if (section.id === 'scenarios') return scenariosHtml(view);
  if (section.kind === KIND.SESSION) return timelineHtml(section, view);
  return section.kind ? listSectionHtml(section, view) : overviewHtml(view);
}

/** The page when signed in with at least one mentor link. */
function spaceHtml(view) {
  if (view.section === SUMMARY_SECTION) {
    return `<div class="ms-layout">${navHtml(view)}<main class="ms-main">${summaryHtml(view)}</main></div>`;
  }
  const sections = sectionsFor(view.pair.isMentor);
  const section = sections.find((option) => option.id === view.section) || sections[0];
  return `<div class="ms-layout">${navHtml(view)}<main class="ms-main">
    ${homeLinkHtml(section.id)}${sectionHtml(section, view)}</main></div>`;
}

/** The two cards of Start mentoring, by the side of the link the person is on. */
export const START_SIDE = { MENTOR: 'mentor', LEARNER: 'learner' };

/** A card of Start mentoring: its title is a button that opens it, and shows `body` once open. */
function startCardHtml(side, title, hint, body, isOpen) {
  return `<section class="ms-card ms-start__card--${side}"><h3><button class="ms-start__side" type="button"
      data-action="start-side" data-side="${side}" aria-expanded="${isOpen}">
      <span>${title}<small>${hint}</small></span></button></h3>
    ${isOpen ? `<div class="ms-start__body">${body}</div>` : ''}</section>`;
}

/** The mentor's one-time code, being made or shown, or a way to try again when that failed. */
function mentorCodeHtml(start) {
  if (start.isMakingCode) return '<p class="ms-muted" role="status">Getting your code…</p>';
  if (!start.code) return button('show-code', 'Try again', '', 'ms-button ms-button--main');
  return `<div class="success-box" role="status"><b>Your mentor code</b>
    <div class="passcode-display">${escapeHtml(start.code)}</div></div>
    <p>Your learner opens Mentoring, taps “I’m a learner” and types it. It works once, for a day, and
      only your newest code works. Once they have, tap Refresh.</p>
    ${button('refresh', 'Refresh', '', 'ms-button ms-button--main')}`;
}

/** The learner's box for their mentor's code. */
const learnerCodeHtml = (start, isSaving) => `<form id="add-mentor-form" novalidate>
    ${field('Type the code from your mentor’s app', `<input class="ms-input" id="mentor-code" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="12" value="${escapeHtml(start.typed)}">`)}
    ${problemHtml(start.problem)}
    <button class="ms-button ms-button--main" type="submit"${isSaving ? ' disabled' : ''}>Add my mentor</button>
  </form>`;

/**
 * Start mentoring (MS-AF, MS-AM): the page for someone signed in with nobody to mentor or be
 * mentored by yet. Two cards, one open at a time: a mentor's shows a one-time code, a learner's
 * takes it. `start` is described in screen.js.
 */
function startHtml(start, isSaving) {
  const { MENTOR, LEARNER } = START_SIDE;
  return `<main class="ms-main ms-empty ms-start">
    <h2>Start mentoring</h2>
    <p>Mentoring links two accounts. You then share goals, a Timeline, debriefs and notes, and the
      mentor sees the learner’s progress (never their notes).</p>
    ${startCardHtml(MENTOR, 'I’m a mentor', 'Get a code to give your learner', mentorCodeHtml(start), start.side === MENTOR)}
    ${startCardHtml(LEARNER, 'I’m a learner', 'Type the code your mentor gives you', learnerCodeHtml(start, isSaving), start.side === LEARNER)}
    <p class="ms-muted">You can also do this in Settings, People.</p></main>`;
}

/** Nothing read yet and no signal: the message says why, and this reads again (MS-AH). */
const notReadHtml = () =>
  `<main class="ms-main ms-empty">${button('refresh', 'Try again', '', 'ms-button ms-button--main')}</main>`;

/** What the screen holds under its header: the space, or what stands in for it. */
function bodyHtml(view) {
  if (view.pair) return spaceHtml(view);
  if (view.isLoading) return '<p class="ms-muted ms-main">Loading…</p>';
  return view.linksRead ? startHtml(view.start, view.isSaving) : notReadHtml();
}

/** The whole screen from the view object (see screen.js). */
export function pageHtml(view) {
  const message = view.message
    ? `<div class="warning-message" role="alert">${escapeHtml(view.message)}</div>`
    : '';
  return `<div class="ms-page">${headerHtml(view)}${message}${farewellsHtml()}${bodyHtml(view)}${tabBarHtml(
    TAB.MENTORING,
  )}</div>`;
}
