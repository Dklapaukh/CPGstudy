/*
 * The walkthrough on screen (feature 60, docs/walkthrough.md): one card at a time in a dialog that
 * fills a phone. Markup only; opening, moving and closing are in tour.js, the look in
 * styles/tour.css. Depends on tourCards.js, getTheAppView.js, logic.js and constants.js.
 */
import { TOUR_PICTURE, TOUR_PICTURE_FOLDER } from '../tourCards.js';
import { appIconHtml } from './getTheAppView.js';
import { escapeHtml } from '../logic.js';
import { APP_NAME } from '../constants.js';

const TITLE_ID = 'tour-title';
const ICON_SIZE = 168;

/** The address of a card's picture, as the app's screens look now: light or dark. */
function pictureAddress({ name }) {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  return `${TOUR_PICTURE_FOLDER}/${name}-${theme}.webp`;
}

/** The picture of a screen in a phone's frame, or on the last card the app's icon. */
function pictureHtml(card) {
  if (card.goLabel) {
    return `<div class="tour__icon">${appIconHtml(ICON_SIZE)}<b>${APP_NAME}</b></div>`;
  }
  return `<div class="tour__phone"><img src="${pictureAddress(card)}" alt="${escapeHtml(card.alt)}"
    width="${TOUR_PICTURE.WIDTH}" height="${TOUR_PICTURE.HEIGHT}"></div>`;
}

/** A dot for each card, this one longer. */
function dotsHtml(index, count) {
  const dots = Array.from({ length: count }, (_, place) =>
    place === index ? '<i class="is-on"></i>' : '<i></i>',
  );
  return `<div class="tour__dots" role="img" aria-label="Card ${index + 1} of ${count}">${dots.join('')}</div>`;
}

const button = (action, label, cssClass) =>
  `<button class="${cssClass}" type="button" data-tour="${action}">${label}</button>`;

/** Back (from the second card) and Next; on the last card its offer, and a way back to the demo. */
function buttonsHtml(card, index) {
  const back = index > 0 ? button('back', 'Back', 'button button--secondary tour__back') : '';
  const main = card.goLabel
    ? button('go', card.goLabel, 'button')
    : button('next', 'Next', 'button');
  const leave = card.goLabel ? button('skip', 'Look around the demo first', 'tour__leave') : '';
  return `<div class="tour__buttons">${back}${main}</div>${leave}`;
}

/** An empty walkthrough, ready to show. `closedby`: the phone's Back is left to screenTrail.js. */
export function newTourDialog() {
  const dialog = document.createElement('dialog');
  dialog.className = 'tour';
  dialog.setAttribute('closedby', 'none');
  dialog.setAttribute('aria-labelledby', TITLE_ID);
  return dialog;
}

/** Draws the card at `index` in `dialog`, and moves the focus to its title so it is read out. */
export function drawTourCard(dialog, cards, index) {
  const card = cards[index];
  const note = card.note ? `<p class="tour__note">${escapeHtml(card.note)}</p>` : '';
  dialog.innerHTML = `<div class="tour__card tour__card--${card.name}">
    <div class="tour__bar">${button('skip', 'Skip', 'tour__skip')}</div>
    <div class="tour__page"><div class="tour__top">${pictureHtml(card)}</div>
      <div class="tour__words"><h1 id="${TITLE_ID}" tabindex="-1">${escapeHtml(card.title)}</h1>
        <p>${escapeHtml(card.text)}</p>${note}</div></div>
    <div class="tour__foot">${dotsHtml(index, cards.length)}${buttonsHtml(card, index)}</div></div>`;
  dialog.querySelector('h1').focus({ preventScroll: true });
}

/** Fetches a card's picture ahead, so it is there when the card is. */
export function fetchPicture(card) {
  if (card && card.alt) new window.Image().src = pictureAddress(card);
}
