/*
 * The mentoring space's item cards (feature 31, docs/mentoring.md): what each kind of item
 * shows, who added it, and its buttons. Depends on items.js, forms.js, markup.js, logic.js,
 * debriefLog.js and content/skills-log.js.
 */
import { cleanQuotes, quoteInWords } from '../skillsLog.js';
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
import { button, idData, paragraphs, leaveLink, debriefFormHref } from './markup.js';
import { escapeHtml, plural } from '../logic.js';
import { isLocked } from '../entryLock.js';
import { hasLog, isConfirmed, debriefGuidelines, debriefSkill } from '../debriefLog.js';
import { skillsList } from '../../content/skills-log.js';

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

/** Guidelines as names only, under a heading, for the printed summary (MS-AE). */
const printedGuidelinesHtml = (heading, found) =>
  found.length
    ? `<h4>${heading}</h4><ul class="ms-guidelines">${found
        .map((guideline) => `<li>${escapeHtml(guidelineLabel(guideline))}</li>`)
        .join('')}</ul>`
    : '';

/** Guidelines as links that open in the study app, under a heading. */
const guidelineLinksHtml = (heading, found) =>
  found.length
    ? `<h4>${heading}</h4><ul class="ms-guidelines">${found
        .map(
          (guideline) =>
            `<li><a href="#${escapeHtml(guideline.id)}">${escapeHtml(guidelineLabel(guideline))}</a></li>`,
        )
        .join('')}</ul>`
    : '';

/**
 * A debrief's guidelines used and guidelines to learn (SK-AL), each opening in the study app;
 * the buttons add the ones to learn to either person's Learn next, or both (MS-P). On the printed
 * summary, just their names.
 */
function debriefGuidelinesHtml(item, view, isPrinted = false) {
  const { used, learn } = debriefGuidelines(item);
  const known = (ids) =>
    ids.map((id) => view.guidelines.find((guideline) => guideline.id === id)).filter(Boolean);
  const [usedFound, learnFound] = [known(used), known(learn)];
  if (isPrinted) {
    return (
      printedGuidelinesHtml('Guidelines used', usedFound) +
      printedGuidelinesHtml('Learn next', learnFound)
    );
  }
  const links =
    guidelineLinksHtml('Guidelines used', usedFound) + guidelineLinksHtml('Learn next', learnFound);
  if (!learnFound.length) return links;
  const other = escapeHtml(view.pair.other.name);
  const add = (who, label) =>
    button(
      'add-to-learn',
      label,
      `${idData(item)} data-who="${who}"`,
      'ms-button ms-button--small',
    );
  const message = view.learnMessages[item.id];
  return `${links}<p class="ms-muted">Add them to Learn next:</p>
    <div class="ms-card__buttons">${add('other', `${other}’s`)}${add('me', 'Mine')}
      ${add('both', 'Both')}</div>
    ${message ? `<p class="ms-muted" role="status">${escapeHtml(message)}</p>` : ''}`;
}

/** A name by a debrief side: "You" (or this person's name on the summary) or the other's. */
function sideName(side, view, isPrinted) {
  if (side !== (view.pair.isMentor ? 'mentor' : 'mentee')) return view.pair.other.name;
  return isPrinted && view.myName ? view.myName : 'You';
}

/** A logged skill's words: its name, then each person who did it, their supervisor and attempts. */
function logSkillHtml(skill, view, isPrinted) {
  const listed = skillsList.find((candidate) => candidate.id === skill.id);
  const name = listed ? listed.name : textOf(skill.name) || textOf(skill.id);
  const { doers, witnesses, complication } = debriefSkill(skill);
  const nameOf = (side) => sideName(side, view, isPrinted);
  // "You supervised" reads as "supervised by you" after someone's name.
  const inside = (side) => (nameOf(side) === 'You' ? 'you' : nameOf(side));
  const parts = [
    ...doers.map(
      ({ who, by, attempts, success }) =>
        `${nameOf(who)}${by ? `, supervised by ${inside(by)}` : ''} (${plural(attempts, 'attempt')}${success ? ', successful' : ''})`,
    ),
    witnesses.length ? `witnessed by ${witnesses.map(inside).join(' and ')}` : '',
    complication,
  ].filter(Boolean);
  return `<li><b>${escapeHtml(name)}</b> · ${parts.map(escapeHtml).join(' · ')}</li>`;
}

/**
 * What a debrief written on the skills log form logged (SK-AK): who was on care, each skill with
 * who did it and how, and each medicine. Never the patient, which stays on each phone.
 */
function debriefLogHtml(item, view, isPrinted) {
  if (!hasLog(item)) return '';
  const log = item.body.log;
  const skills = log.skills.map((skill) => logSkillHtml(skill, view, isPrinted)).join('');
  const meds = (Array.isArray(log.meds) ? log.meds : [])
    .map((medicine) => {
      const parts = [textOf(medicine.indication), textOf(medicine.note)].filter(Boolean);
      return `<li><b>${escapeHtml(textOf(medicine.medicine))}</b>${parts.length ? ` · ${parts.map(escapeHtml).join(' · ')}` : ''}</li>`;
    })
    .join('');
  const quotes = cleanQuotes(log.quotes)
    .map(quoteInWords)
    .map((words) => `<li>${escapeHtml(words)}</li>`)
    .join('');
  // Additional notes and the lesson for the team, when written (SK-AS).
  const text = (heading, value) =>
    textOf(value) ? `<h4>${heading}</h4>${paragraphs(textOf(value))}` : '';
  return `<p class="ms-muted">On care: ${escapeHtml(sideName(log.onCare, view, isPrinted))}</p>${skills ? `<h4>Skills and techniques</h4><ul class="ms-skills">${skills}</ul>` : ''}${
    meds ? `<h4>Medicines</h4><ul class="ms-skills">${meds}</ul>` : ''
  }${text('Additional notes', log.notes)}${text('Lesson for the team', log.lesson)}${
    quotes ? `<h4>Memorable quotes</h4><ul class="ms-skills">${quotes}</ul>` : ''
  }`;
}

/**
 * A debrief: its date, what it logged (SK-AK), a note under each heading and its guidelines to
 * review.
 */
const debriefContentHtml = (item, view, isPrinted = false) =>
  `<h3>Job on ${readableDate(item.body.date)}</h3>${debriefLogHtml(item, view, isPrinted)}${(
    item.body.notes || []
  )
    .map((note) => `<h4>${escapeHtml(textOf(note.heading))}</h4>${paragraphs(textOf(note.text))}`)
    .join('')}${debriefGuidelinesHtml(item, view, isPrinted)}`;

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
  if (item.kind === KIND.DEBRIEF) return debriefCheckHtml(item, view);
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

/**
 * Where a debrief's skills stand with the mentor (SK-AK): the mentor confirms one the mentee
 * wrote; the mentee sees whether it is confirmed. Older debriefs (notes only) have neither.
 */
function debriefCheckHtml(item, view) {
  if (!hasLog(item)) return '';
  const confirmed = isConfirmed(item);
  if (view.pair.isMentor) {
    return confirmed
      ? '<p class="ms-muted">Confirmed ✓</p>'
      : button('confirm-debrief', 'Confirm', idData(item));
  }
  return `<p class="ms-muted">${confirmed ? 'Confirmed by your mentor ✓' : 'Waiting for your mentor'}</p>`;
}

/** What says when a debrief locks: when it was first saved, none for one from before feature 51. */
const lockOf = (item) => ({ savedAt: Number((item.body.log || {}).savedAt) });

/**
 * A debrief's Change, which opens it on the skills log form (SK-AK); for the person who did not
 * write it, a way to add their own patient details there.
 */
function debriefChangeLabel(item, view) {
  if (isLocked(lockOf(item))) return 'Open ›'; // to read, or to add this person's own part (feature 51)
  if (hasLog(item) && item.created_by && item.created_by !== view.me) {
    return 'Change or add my patient details ›';
  }
  return 'Change ›';
}

/** An item's Change button: none for a skill check, or a locked debrief of notes only, all here already; for a debrief, the skills log form (SK-AK). */
function editButtonHtml(item, view) {
  if (item.kind === KIND.SKILL_CHECK) return '';
  if (item.kind === KIND.DEBRIEF) {
    if (!hasLog(item) && isLocked(lockOf(item))) return '';
    return leaveLink(
      debriefFormHref(view.pair, item.id),
      debriefChangeLabel(item, view),
      'ms-link-button',
    );
  }
  return button('edit', 'Change', idData(item), 'ms-link-button');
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
      ${editButtonHtml(item, view)}
      ${button('delete', 'Delete', idData(item), 'ms-link-button ms-link-button--danger')}</div>
  </article>`;
}
