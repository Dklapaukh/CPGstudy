/*
 * The mentoring space's item cards (feature 31, docs/mentoring.md): what each kind of item
 * shows, who added it, and its buttons. Depends on items.js, forms.js, markup.js and logic.js.
 */
import {
  KIND,
  GOAL_TYPE,
  SMART_PARTS,
  authorName,
  guidelineLabel,
  readableDate,
  textOf,
  isWebAddress,
  structureSteps,
} from './items.js';
import { itemFormHtml, checkinFormHtml, answerFormHtml } from './forms.js';
import { button, idData, paragraphs } from './markup.js';
import { escapeHtml } from '../logic.js';

const DONE_LABELS = {
  [KIND.DISCUSS]: ['Mark as discussed', 'Discussed ✓'],
  [KIND.GOAL]: ['Mark as achieved', 'Achieved ✓'],
  [KIND.SKILL_CHECK]: ['Confirm', 'Confirmed ✓'],
};

/**
 * A skill check (SK-AE): the entry's date, type and role, then each skill with how it was done,
 * its attempts and whether it worked. Nothing about the patient is ever sent.
 */
function skillCheckContentHtml(body) {
  const skills = (Array.isArray(body.skills) ? body.skills : [])
    .map((skill) => {
      const how = textOf(skill.level) ? ` · ${escapeHtml(skill.level)}` : '';
      const tries =
        Number(skill.attempts) > 0
          ? ` · ${Number(skill.attempts)} attempt${Number(skill.attempts) === 1 ? '' : 's'}${skill.success ? ', successful' : ''}`
          : '';
      return `<li><b>${escapeHtml(textOf(skill.name))}</b>${how}${tries}</li>`;
    })
    .join('');
  const what = [textOf(body.type), textOf(body.role)].filter(Boolean).map(escapeHtml).join(' · ');
  return `<h3>${readableDate(body.date)}${what ? ` · ${what}` : ''}</h3><ul class="ms-skills">${skills}</ul>`;
}

/** A goal's title, target date, what it means (or its SMART parts) and its check-ins. */
function goalContentHtml(body) {
  const due = readableDate(body.due);
  const checkins = (Array.isArray(body.checkins) ? body.checkins : [])
    .map(
      (checkin) =>
        `<li><b>${readableDate(checkin.date)}</b> ${escapeHtml(textOf(checkin.text))}</li>`,
    )
    .join('');
  const smart = SMART_PARTS.filter((part) => textOf(body[part.name]))
    .map((part) => `<dt>${part.name[0].toUpperCase()}</dt><dd>${escapeHtml(body[part.name])}</dd>`)
    .join('');
  const detail =
    body.type === GOAL_TYPE.SMART
      ? `<dl class="ms-smart">${smart}</dl>`
      : paragraphs(textOf(body.detail));
  const kind = body.type === GOAL_TYPE.SMART ? ' <span class="ms-tag">SMART</span>' : '';
  return `<h3>${escapeHtml(textOf(body.title))}${kind}</h3>
    ${due ? `<p class="ms-muted">Target: ${due}</p>` : ''}${detail}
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

/** A debrief's guidelines to review as names only, for the printed summary (MS-AE). */
const printedGuidelinesHtml = (found) =>
  `<h4>Guidelines to review</h4><ul class="ms-guidelines">${found
    .map((guideline) => `<li>${escapeHtml(guidelineLabel(guideline))}</li>`)
    .join('')}</ul>`;

/**
 * A debrief's guidelines to review, each opening in the study app, and the buttons that add
 * them to the "Guidelines to learn" lists (MS-P); on the printed summary, just their names.
 */
function reviewGuidelinesHtml(item, view, isPrinted = false) {
  const ids = Array.isArray(item.body.guidelines) ? item.body.guidelines : [];
  const found = ids
    .map((id) => view.guidelines.find((guideline) => guideline.id === id))
    .filter(Boolean);
  if (!found.length) return '';
  if (isPrinted) return printedGuidelinesHtml(found);
  const links = found
    .map(
      (guideline) =>
        `<li><a href="./#${escapeHtml(guideline.id)}">${escapeHtml(guidelineLabel(guideline))}</a></li>`,
    )
    .join('');
  const other = escapeHtml(view.pair.other.name);
  const add = (who, label) =>
    button(
      'add-to-learn',
      label,
      `${idData(item)} data-who="${who}"`,
      'ms-button ms-button--small',
    );
  const message = view.learnMessages[item.id];
  return `<h4>Guidelines to review</h4><ul class="ms-guidelines">${links}</ul>
    <p class="ms-muted">Add to “Guidelines to learn”:</p>
    <div class="ms-card__buttons">${add('other', `${other}’s list`)}${add('me', 'My list')}
      ${add('both', 'Both')}</div>
    ${message ? `<p class="ms-muted" role="status">${escapeHtml(message)}</p>` : ''}`;
}

/** A debrief: its date, a note under each heading and its guidelines to review. */
const debriefContentHtml = (item, view, isPrinted = false) =>
  `<h3>Job on ${readableDate(item.body.date)}</h3>${(item.body.notes || [])
    .map((note) => `<h4>${escapeHtml(textOf(note.heading))}</h4>${paragraphs(textOf(note.text))}`)
    .join('')}${reviewGuidelinesHtml(item, view, isPrinted)}${
    isPrinted
      ? ''
      : '<p><a class="ms-link-button" href="./#learning-log-debrief">Add to my learning log ›</a></p>'
  }`;

/** A to-discuss item: what to talk about, and the answer once recorded (MS-L). */
function discussContentHtml(item) {
  const answer = textOf(item.body.answer);
  return `${paragraphs(textOf(item.body.text))}${
    answer ? `<div class="ms-answer"><h4>Answer</h4>${paragraphs(answer)}</div>` : ''
  }`;
}

/** A structure's steps as a numbered list, each sub-step nested under the step above (MS-T). */
export function stepsListHtml(steps) {
  const groups = [];
  for (const step of steps) {
    if (step.sub && groups.length) groups[groups.length - 1].subs.push(step.text);
    else groups.push({ text: step.text, subs: [] });
  }
  const items = groups
    .map((group) => {
      const subs = group.subs.length
        ? `<ol class="ms-substeps">${group.subs.map((text) => `<li>${escapeHtml(text)}</li>`).join('')}</ol>`
        : '';
      return `<li>${escapeHtml(group.text)}${subs}</li>`;
    })
    .join('');
  return `<ol class="ms-steps">${items}</ol>`;
}

/** The body of an item card, by kind; `isPrinted` leaves out buttons (the summary, MS-AE). */
export function itemContentHtml(item, view, isPrinted = false) {
  const body = item.body;
  switch (item.kind) {
    case KIND.SESSION:
      return `<h3>${readableDate(body.date)}</h3>${paragraphs(textOf(body.text))}`;
    case KIND.GOAL:
      return goalContentHtml(body);
    case KIND.DEBRIEF:
      return debriefContentHtml(item, view, isPrinted);
    case KIND.DISCUSS:
      return discussContentHtml(item);
    case KIND.RESOURCE:
      return resourceContentHtml(body);
    case KIND.STRUCTURE:
      return `<h3>${escapeHtml(textOf(body.title))}</h3>${stepsListHtml(structureSteps(body))}`;
    case KIND.SKILL_CHECK:
      return skillCheckContentHtml(body);
    default:
      return paragraphs(textOf(body.text));
  }
}

/**
 * The main button of a card: record the answer, or mark as discussed or achieved; a skill
 * check is confirmed by the mentor only, and the mentee sees where it is up to (SK-AE).
 */
function mainButtonHtml(item, view) {
  if (item.kind === KIND.DISCUSS && !item.done) {
    return button('answer', 'Record the answer', idData(item));
  }
  if (item.kind === KIND.SKILL_CHECK && !view.pair.isMentor) {
    return `<p class="ms-muted">${item.done ? 'Confirmed by your mentor ✓' : 'Waiting for your mentor'}</p>`;
  }
  const labels = DONE_LABELS[item.kind];
  if (!labels) return '';
  const style = `ms-button${item.done ? ' ms-button--done' : ''}`;
  return button('toggle-done', item.done ? labels[1] : labels[0], idData(item), style);
}

/** One item as a card: its content, who wrote it, and its buttons. */
export function itemCardHtml(item, view) {
  if (view.editing === item.id) {
    return `<article class="ms-card">${itemFormHtml(item.kind, item, view)}</article>`;
  }
  if (view.answering === item.id) {
    return `<article class="ms-card">${discussContentHtml(item)}${answerFormHtml(item, view)}</article>`;
  }
  const author = authorName(item, view.me, view.pair.other);
  return `<article class="ms-card${item.done ? ' ms-card--done' : ''}">
    ${itemContentHtml(item, view)}
    ${author ? `<p class="ms-byline">Added by ${escapeHtml(author)}</p>` : ''}
    ${item.kind === KIND.GOAL && !item.done ? checkinFormHtml(item, view) : ''}
    <div class="ms-card__buttons">${mainButtonHtml(item, view)}
      ${item.kind === KIND.SKILL_CHECK ? '' : button('edit', 'Change', idData(item), 'ms-link-button')}
      ${button('delete', 'Delete', idData(item), 'ms-link-button ms-link-button--danger')}</div>
  </article>`;
}
