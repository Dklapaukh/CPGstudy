/*
 * The screen that offers notifications once, just after signing in on the installed app (feature 41,
 * NT-H), in the look of the Get the app screens. Markup only; what it does is in noticeAsk.js.
 * Depends on getTheAppView.js and noticeState.js.
 */
import { titleCoverHtml, TICK } from './getTheAppView.js';
import { NOTICE_ANSWER } from '../noticeState.js';

const app = document.getElementById('app');

const REASONS = [
  'Someone shares a job with you',
  'Your mentor or mentee writes a debrief',
  'Someone sends you a verbal scenario run',
];
const IN_SETTINGS = 'Settings, under Notifications and roster';

// What the screen says when "Turn on" did not simply work: the title, then what happens next.
const RESULTS = {
  [NOTICE_ANSWER.BLOCKED]: {
    title: 'Notifications are blocked',
    text: `To allow them, open the app’s ${IN_SETTINGS}. The steps are there.`,
  },
  [NOTICE_ANSWER.DISMISSED]: {
    title: 'Notifications are still off',
    text: `You can turn them on any time in the app’s ${IN_SETTINGS}.`,
  },
  [NOTICE_ANSWER.LATER]: {
    title: 'Not quite set up yet',
    text: 'You’ve allowed notifications. The app will finish setting them up next time you open it with signal.',
  },
};

/** What comes, and the two answers; `isBusy` while they are being turned on. */
function offerHtml(isBusy) {
  const button = isBusy
    ? `<button class="button install-button" type="button" disabled aria-busy="true"><span
        class="button-spinner" aria-hidden="true"></span>Turning on…</button>`
    : `<button class="button install-button" type="button"
        data-action="notices-turn-on">Turn on</button>`;
  return `<ul class="install-card install-reasons">${REASONS.map(
    (reason) => `<li>${TICK}<span>${reason}</span></li>`,
  ).join('')}</ul>
    <p>They say who it’s from, never what the job was. You can turn off each type in Settings.</p>
    ${button}<p class="install-note" role="status">If you’re asked to confirm, choose Allow.</p>
    <button class="link-button install-not-now" type="button"
      data-action="notices-not-now">Not now</button>`;
}

/** How it went, and the way on into the app. */
const resultHtml = ({ text }) => `<p role="status">${text}</p>
    <button class="button install-button" type="button" data-action="notices-not-now">Carry on</button>`;

/** Draws the screen: the offer, or how "Turn on" went (`answer`, a NOTICE_ANSWER). */
export function renderNoticeAsk({ isBusy = false, answer = '' } = {}) {
  const result = RESULTS[answer];
  const cover = result
    ? { title: result.title }
    : { title: 'Turn on notifications?', text: 'Get one when:' };
  app.innerHTML = `${titleCoverHtml(cover)}
    <div class="page-padding notice-ask">${result ? resultHtml(result) : offerHtml(isBusy)}</div>`;
}

/** True while the screen is showing. */
export const isNoticeAskShowing = () => Boolean(app.querySelector('.notice-ask'));
