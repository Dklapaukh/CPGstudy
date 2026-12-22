/*
 * The Mentoring tab on the demo tracker (MS-AF, docs/mentoring.md): the demo has no account, so
 * this screen says what mentoring is and offers Make an account. Accounts get the mentoring space (mentoring/screen.js).
 * Depends on tabBar.js and constants.js.
 */
import { topBarHtml, tabBarHtml } from './tabBar.js';
import { TAB } from '../constants.js';

const app = document.getElementById('app');

/** Draws the demo's Mentoring screen. */
export function renderMentoringDemo() {
  app.innerHTML = `<header class="home-header">${topBarHtml()}</header>
    <div class="page-padding mentoring-demo-screen"><h1>Mentoring</h1>
    <p>A mentor and mentee share a space for goals, a Timeline of sessions, debriefs and notes,
      and the mentor sees the mentee’s progress (never their notes).</p>
    <p>Mentoring needs an account, so it isn’t in the demo.</p>
    <button class="button" data-action="show-signup">Make an account</button>
    </div>${tabBarHtml(TAB.MENTORING)}`;
}
