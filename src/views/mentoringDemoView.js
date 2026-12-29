/*
 * The Mentoring tab on the demo tracker (MS-AF, docs/mentoring.md): the demo has no account, so
 * this screen says what mentoring is, under the demo notice's Make an account. Accounts get the mentoring space (mentoring/screen.js).
 * Depends on tabBar.js, demoBanner.js and constants.js.
 */
import { demoBannerHtml } from './demoBanner.js';
import { topBarHtml, tabBarHtml } from './tabBar.js';
import { TAB } from '../constants.js';

const app = document.getElementById('app');

/** Draws the demo's Mentoring screen. */
export function renderMentoringDemo() {
  app.innerHTML = `${demoBannerHtml()}<header class="home-header">${topBarHtml()}</header>
    <div class="page-padding mentoring-demo-screen"><h1>Mentoring</h1>
    <p>A mentor and mentee share a space for goals, a Timeline of sessions, debriefs and notes,
      and the mentor sees the mentee’s progress (never their scores or notes).</p>
    <p>Mentoring needs an account, so it isn’t in the demo.</p>
    </div>${tabBarHtml(TAB.MENTORING)}`;
}
