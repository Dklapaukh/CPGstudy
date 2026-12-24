/*
 * The Get the app guide's pictures (feature 40): small drawings of Safari and Chrome with the button to
 * tap ringed. Each is hidden from screen readers, as the words beside it say the same. Markup only;
 * they follow light and dark as the phone's own screens do (.install-picture in styles/app.css).
 * Depends on constants.js and logic.js.
 */
import { APP_NAME } from '../constants.js';
import { escapeHtml } from '../logic.js';

/** An outline icon on a 24-unit grid. */
const icon = (paths) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"
  fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round">${paths}</svg>`;

const SHARE_ICON = icon('<path d="M12 15V3M8 6.5L12 3l4 3.5M7 10H5v11h14V10h-2"/>');
const LINES_ICON = icon('<path d="M4 7h16M4 12h16M4 17h10"/>');
const DOWN_ICON = icon('<path d="M6 9.500l6 6 6-6"/>');
const ADD_ICON = icon(
  '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
);
const BACK_ICON = icon('<path d="M15 5l-7 7 7 7"/>');
const FORWARD_ICON = icon('<path d="M9 5l7 7-7 7"/>');
const BOOK_ICON = icon(
  '<path d="M12 6v14M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2z"/>',
);
const TABS_ICON = icon(
  '<rect x="3" y="8" width="13" height="13" rx="2"/><path d="M8 8V3h13v13h-5"/>',
);
const dots = (points) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"
  fill="currentColor">${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</svg>`;
const ACROSS_DOTS = dots([5, 12, 19].map((x) => [x, 12]));
const DOWN_DOTS = dots([5, 12, 19].map((y) => [12, y]));

const picture = (html, extraClass = '') =>
  `<div class="install-picture${extraClass}" aria-hidden="true">${html}</div>`;
const ringed = (html) => `<span class="install-picture__button install-ring">${html}</span>`;
const plain = (html = '') => `<span class="install-picture__button">${html}</span>`;

/** An address bar with something at its left and right. */
const addressBar = (left, right) =>
  picture(
    `<span class="install-picture__bar">${left}<span class="install-picture__address">${escapeHtml(
      location.host,
    )}</span>${right}</span>`,
  );

export const pageMenuPicture = () => addressBar(ringed(LINES_ICON), plain());
export const moreButtonPicture = () => addressBar(plain(), ringed(ACROSS_DOTS));
export const shareBesideAddressPicture = () => addressBar(plain(), ringed(SHARE_ICON));
export const browserMenuPicture = () => addressBar(plain(), ringed(DOWN_DOTS));

/** Safari 18's bar along the bottom of an iPhone: Share is in the middle. */
export const toolbarPicture = () =>
  picture(
    plain(BACK_ICON) +
      plain(FORWARD_ICON) +
      ringed(SHARE_ICON) +
      plain(BOOK_ICON) +
      plain(TABS_ICON),
    ' install-picture--toolbar',
  );

export const shareRowPicture = () =>
  picture(`<span class="install-picture__row install-ring">${SHARE_ICON}Share</span>`);

/** The foot of the Share list: View More is the last of four round buttons. */
export const viewMorePicture = () => {
  const blank = '<span class="install-picture__round"></span>';
  return picture(
    `${blank.repeat(3)}<span class="install-picture__labelled"><span
      class="install-picture__round install-ring">${DOWN_ICON}</span>View More</span>`,
    ' install-picture--rounds',
  );
};

export const addToHomePicture = () =>
  picture(`<span class="install-picture__row install-picture__row--faint">Find on Page</span>
    <span class="install-picture__row install-ring">${ADD_ICON}Add to Home Screen</span>`);

/** The last question, with its Open as Web App switch where Safari has one. */
export const addPicture = (hasSwitch) =>
  picture(`<span class="install-picture__top"><span class="install-picture__add install-ring">Add</span></span>
    <span class="install-picture__row"><img class="app-icon" src="icons/icon-192.png" alt=""
      width="36" height="36">${APP_NAME}</span>${
        hasSwitch
          ? `<span class="install-picture__row install-picture__row--switch">Open as Web App<span
              class="install-picture__switch"></span></span>`
          : ''
      }`);
