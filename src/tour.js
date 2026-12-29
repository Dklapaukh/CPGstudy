/*
 * The walkthrough (feature 60, docs/walkthrough.md): cards that show a newcomer what the app does.
 * Opens only from "Take the tour" on the demo (WT-H). Each
 * card is a layer (screenTrail.js), so the phone's Back goes back a card, then closes it.
 * Depends on tourCards.js, views/tourView.js, screenTrail.js, getTheApp.js, installState.js and
 * guidelines.js.
 */
import { tourCards } from './tourCards.js';
import { newTourDialog, drawTourCard, fetchPicture } from './views/tourView.js';
import { openLayer, closeLayer } from './screenTrail.js';
import { openAppOffer } from './getTheApp.js';
import { isAppOffered, noteInstall } from './installState.js';
import { guidelines } from './guidelines.js';

const SWIPE_PX = 50; // a finger moved this far sideways changes the card
const EDGE_PX = 24; // a swipe from the screen's edge is the phone's own Back

let tour = null; // while open: { dialog, cards, index, isStepping }

const layerName = (index) => `tour-${index}`;

/** Draws the card at `index`. */
function showCard(index) {
  tour.index = index;
  drawTourCard(tour.dialog, tour.cards, index);
  fetchPicture(tour.cards[index + 1]);
}

/** Takes the walkthrough off the screen, leaving its history steps. */
function putAway() {
  if (!tour) return;
  const { dialog } = tour;
  tour = null;
  window.removeEventListener('hashchange', putAway);
  dialog.remove();
  document.querySelector('[data-action="take-tour"]')?.focus({ preventScroll: true });
}

/** The next card, with a history step of its own. */
function goNext() {
  const { index, cards } = tour;
  if (index === cards.length - 1) return;
  openLayer(layerName(index + 1), () => tour && showCard(index));
  showCard(index + 1);
}

/** The card before; from the first there is none. */
async function goBack() {
  const { index } = tour;
  if (index === 0) return;
  const stepping = tour;
  stepping.isStepping = true; // a tap before the step back is done would lose its place
  showCard(index - 1);
  await closeLayer(layerName(index));
  stepping.isStepping = false;
}

/** Skip, "Look around the demo first" and Escape: back to the demo, answering nothing. */
async function close() {
  putAway();
  await closeLayer(layerName(0));
}

/** The last card's button: Get the app, or Make an account. */
async function go() {
  await close();
  openAppOffer();
}

const ACTIONS = { next: goNext, back: goBack, skip: close, go };

/** Runs a card's button, unless a step back is still under way. */
function act(name) {
  if (tour && !tour.isStepping) ACTIONS[name]();
}

/** True for a finger moved mainly sideways from `start` to `end` (touches). */
const isSideways = (start, end) =>
  Math.abs(end.clientX - start.clientX) > Math.abs(end.clientY - start.clientY) * 2;

/** Where a swipe that may turn the card starts: one finger, not at an edge, the page not zoomed. */
function swipeStart({ touches }) {
  const [touch] = touches;
  const isAtEdge = touch.clientX < EDGE_PX || touch.clientX > window.innerWidth - EDGE_PX;
  const isZoomed = (window.visualViewport?.scale ?? 1) > 1; // the finger is moving the page
  return touches.length === 1 && !isAtEdge && !isZoomed ? touch : null;
}

/** A swipe sideways turns the card, as Next and Back do. */
function listenForSwipes(dialog) {
  let start = null;
  dialog.addEventListener('touchstart', (event) => (start = swipeStart(event)), { passive: true });
  // Kept from the browser, whose own swipe to go back would go back a second card.
  dialog.addEventListener(
    'touchmove',
    (event) => {
      if (start && event.cancelable && isSideways(start, event.touches[0])) event.preventDefault();
    },
    { passive: false },
  );
  dialog.addEventListener('touchcancel', () => (start = null));
  dialog.addEventListener('touchend', ({ changedTouches }) => {
    const [end] = changedTouches;
    const from = start;
    start = null;
    if (!from || !isSideways(from, end)) return;
    const across = end.clientX - from.clientX;
    if (Math.abs(across) >= SWIPE_PX) act(across < 0 ? 'next' : 'back');
  });
}

/** Everything that moves or closes the walkthrough. */
function listenTo(dialog) {
  dialog.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tour]');
    if (button) act(button.dataset.tour);
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    act('skip');
  });
  // Browsers without `closedby` send the phone's Back here, not to the history: back a card.
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    act(tour?.index > 0 ? 'back' : 'skip');
  });
  dialog.addEventListener('close', () => tour?.dialog === dialog && close());
  listenForSwipes(dialog);
}

/** Opens the walkthrough at its first card. */
function openTour() {
  if (tour) return;
  noteInstall({ tourTaken: true }); // the demo's "New here?" has done its job
  const dialog = newTourDialog();
  const cards = tourCards({ guidelineCount: guidelines.length, isAppOffered: isAppOffered() });
  tour = { dialog, cards, index: 0, isStepping: false };
  listenTo(dialog);
  document.body.append(dialog);
  // Modal keeps the focus in it. Older browsers and jsdom: shown, not modal.
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  showCard(0);
  openLayer(layerName(0), putAway);
  window.addEventListener('hashchange', putAway); // another screen was opened under it
}

export const tourClicks = { 'take-tour': openTour };
