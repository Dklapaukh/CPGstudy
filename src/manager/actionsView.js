/*
 * Manager page markup for its home and the things staff do for a person (MV-S): the home cards,
 * the "‹ Home" link of each section page, and a person page's Set their study card (Learn next
 * and recommended scenarios). Names are typed by people, so they are escaped.
 * Depends on logic.js and staffPage.js.
 */
import { escapeHtml } from '../logic.js';
import { warningHtml } from '../staffPage.js';

/**
 * The home page: one card per section, each opening its own page. `cards` is
 * [{ href, title, value, note }]; `value` and `note` are text.
 */
export function homeCardsHtml(cards) {
  const items = cards
    .map(
      (card) => `<li><a class="home-card" href="${card.href}">
        <span class="home-card__title">${escapeHtml(card.title)}</span>
        <span class="home-card__value">${escapeHtml(card.value)}</span>
        <span class="home-card__note">${escapeHtml(card.note)}</span></a></li>`,
    )
    .join('');
  return `<ul class="home-cards">${items}</ul>`;
}

/** The link back at the top of a section page. */
export const backLinkHtml = (href, label) =>
  `<a class="back-link" href="${href}">‹ ${escapeHtml(label)}</a>`;

/** A list of names with a Remove button each, or a line saying it is empty. */
function listHtml(items, emptyText) {
  if (!items.length) return `<p class="subtitle">${escapeHtml(emptyText)}</p>`;
  const rows = items
    .map(
      (item) => `<li class="study-item${item.done ? ' study-item--done' : ''}">
        <span>${escapeHtml(item.name)}${item.done ? ' <small>(done)</small>' : ''}</span>
        ${item.removeHtml || ''}</li>`,
    )
    .join('');
  return `<ul class="study-list">${rows}</ul>`;
}

/** The Learn next part: their list, then a search box of every guideline and Add. */
function learnNextHtml(toLearn, guidelineLabels, maxSize) {
  const options = guidelineLabels.map((label) => `<option value="${escapeHtml(label)}">`).join('');
  return `<h3 class="people-subtitle">Learn next (${toLearn.length} of ${maxSize})</h3>
    ${listHtml(toLearn, 'Nothing on their list yet.')}
    <div class="study-form">
      <label class="signup-field" for="learn-search">Add a guideline</label>
      <input class="text-input" id="learn-search" list="learn-guidelines" autocomplete="off"
        placeholder="Type a number or words, e.g. 4.1 or chest pain">
      <datalist id="learn-guidelines">${options}</datalist>
      <button class="button" type="button" data-action="add-to-learn">Add to Learn next</button>
    </div>`;
}

/** The recommended scenarios part: those waiting (each with Remove), then a drop-down and Recommend. */
function recommendHtml(waiting, scenarioOptions, maxWaiting) {
  const items = waiting.map((scenario) => ({
    name: scenario.title,
    removeHtml: `<button class="switch-button" type="button" data-action="unrecommend"
      data-scenario="${escapeHtml(scenario.id)}">Remove</button>`,
  }));
  const options = scenarioOptions
    .map(
      (scenario) =>
        `<option value="${escapeHtml(scenario.id)}">${escapeHtml(scenario.title)}</option>`,
    )
    .join('');
  return `<h3 class="people-subtitle">Recommended verbal scenarios (${waiting.length} of ${maxWaiting})</h3>
    ${listHtml(items, 'None waiting. Each one leaves this list once they run it.')}
    <div class="study-form">
      <label class="signup-field" for="recommend-scenario">Recommend a verbal scenario</label>
      <select class="text-input" id="recommend-scenario"><option value="">Choose</option>${options}</select>
      <button class="button" type="button" data-action="recommend">Recommend</button>
    </div>`;
}

/**
 * A person page's Set their study card (MV-S), for their manager or the owner. `study` is
 * { toLearn: [{ name, done }], guidelineLabels, maxLearn, waiting: [{ id, title }],
 * scenarioOptions: [{ id, title }], maxWaiting, message }.
 */
export function studyCardHtml(study) {
  return `<section class="manager-section study-card" aria-label="Set their study">
    <h2 class="section-title">Set their study</h2>
    <p class="subtitle">They see these in the study app at their next sync: guidelines in Learn
      next, verbal scenarios at the top of Verbal scenarios.</p>
    ${warningHtml(study.message)}
    ${learnNextHtml(study.toLearn, study.guidelineLabels, study.maxLearn)}
    ${recommendHtml(study.waiting, study.scenarioOptions, study.maxWaiting)}</section>`;
}

/**
 * The owner's Delete account part of a person's Roles card (MV-S): a button, then, once open, a
 * box for their email and "Delete for good". `isOpen` shows the box.
 */
export function deleteAccountHtml(email, isOpen, message) {
  if (!isOpen) {
    return `<button class="button button--danger" type="button" data-action="delete-open">
      Delete account</button>`;
  }
  return `<div class="delete-box" role="group" aria-label="Delete account">
    <p><b>This deletes their account, study, history and mentoring spaces for good.</b> It
      can’t be undone. Type their email (${escapeHtml(email)}) to confirm.</p>
    ${warningHtml(message)}
    <input class="text-input" id="delete-email" type="email" autocomplete="off"
      autocapitalize="off" spellcheck="false" aria-label="Their email">
    <button class="button button--danger" type="button" data-action="delete-account">
      Delete for good</button>
    <button class="button button--secondary" type="button" data-action="delete-cancel">
      Cancel</button></div>`;
}
