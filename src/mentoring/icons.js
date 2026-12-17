/*
 * Line icons for the mentoring space (feature 31): the study app's own icons where the thing is
 * the same (the book for guidelines, the capsule for medicines, the heartbeat for scenarios),
 * and a few more in the same style (24-unit grid, 2-wide rounded strokes) for the sections only
 * the space has. Returns markup, hidden from screen readers.
 * Depends on views/templates.js.
 */
import { quizIconHtml } from '../views/templates.js';

// The study app's icons, by section or study area (views/templates.js).
const SHARED = { guidelines: 'book', medicines: 'capsule', scenarios: 'pulse' };

// The space's own icons, drawn as the study app's.
const OWN_PATHS = {
  // A house: the Overview.
  overview: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  // A speech bubble: To discuss.
  discuss: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.2-4.4A8 8 0 1 1 21 12z"/>',
  // A clock: the Timeline.
  timeline: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  // A target: Goals.
  goals:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  // A page with lines: Debriefs.
  debriefs:
    '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>' +
    '<path d="M8 13h8M8 17h5"/>',
  // Steps with a nested one: Structure.
  structure: '<path d="M9 6h11M9 12h11M13 18h7"/><path d="M4 6h1M4 12h1M8 18h1"/>',
  // A chain link: Resources.
  resources:
    '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/>' +
    '<path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  // A tick in a shield: Skill checks (SK-AE).
  checks: '<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  // A padlock: My notes, which only the mentor sees.
  notes: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
};

/** One icon by section or study area name, in the class given (the study app's tile by default). */
export function iconHtml(name, className = 'quiz-button__icon') {
  if (SHARED[name]) return quizIconHtml(SHARED[name]).replace('quiz-button__icon', className);
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${OWN_PATHS[name]}</svg>`;
}

// The mentoring space's own sections each have a colour of their own (a tone, styles at the end
// of mentoring.css), so the Overview is not one grey (owner, 11 Dec 2026).
const TONES = [
  'discuss',
  'timeline',
  'goals',
  'debriefs',
  'checks',
  'structure',
  'resources',
  'notes',
];

/** The colour class of a section or study area: the study app's family (NV-Q), a tone, or ''. */
export const colourClassOf = (name) => {
  if (familyOf(name)) return `family--${familyOf(name)}`;
  return TONES.includes(name) ? `ms-tone--${name}` : '';
};

/** The study app's activity family for a section or study area, for its colour (NV-Q), or ''. */
export const familyOf = (name) =>
  ({ guidelines: 'guidelines', medicines: 'medicines', scenarios: 'scenarios' })[name] || '';
