/*
 * How an unfinished round shows (feature 42): the Carry on button at the top of its start screen,
 * and the line on its row in Activities. Depends on keptRounds.js, roundKinds.js and logic.js.
 */
import { unfinishedRound, wasRoundDropped, takeDroppedNote } from '../keptRounds.js';
import { ROUND_KINDS } from '../roundKinds.js';
import { escapeHtml } from '../logic.js';

/** The line for its row in Activities, or '' when nothing is waiting. */
export function carryOnLine(name) {
  const unfinished = unfinishedRound(name);
  if (unfinished) return `Carry on: ${unfinished.placeText}`;
  return wasRoundDropped(name) ? `An update ended your unfinished ${ROUND_KINDS[name].noun}` : '';
}

/**
 * The top of a start screen: the button that carries on, with what the round is on; or, once, that
 * an update ended it; or ''.
 */
export function carryOnHtml(name) {
  const unfinished = unfinishedRound(name);
  if (unfinished) {
    return `<div class="carry-on"><button class="quiz-start-button" type="button"
      data-action="round-carry-on" data-round="${name}">Carry on: ${unfinished.placeText}</button>
      <p class="quiz-totals">Your unfinished ${ROUND_KINDS[name].noun}: ${escapeHtml(unfinished.title)}</p></div>`;
  }
  if (!takeDroppedNote(name)) return '';
  return `<p class="quiz-totals" role="status">The app was updated, so your unfinished
    ${ROUND_KINDS[name].noun} has gone. A new one uses the latest guidelines.</p>`;
}
