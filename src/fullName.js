/*
 * People's names in two boxes, first and last (feature 57, SK-CX, docs/skills-log.md), kept as one text on
 * their account, as every screen shows it. Pure, tested in tests/fullName.test.js. Depends on constants.js.
 */
import { MESSAGES } from './constants.js';

// The account keeps at most 60 letters: these and the space between fit.
export const FIRST_NAME_LETTERS = 25;
export const LAST_NAME_LETTERS = 34;

const tidy = (text) =>
  String(text || '')
    .trim()
    .replace(/\s+/g, ' ');

/** { first, last } from a whole name: the first word, then the rest. */
export function splitName(name) {
  const [first, ...rest] = tidy(name).split(' ');
  return { first, last: rest.join(' ') };
}

/** The whole name, as the account keeps it. */
export const joinName = ({ first, last }) => tidy(`${tidy(first)} ${tidy(last)}`);

/** What is missing from a name typed in the two boxes, or ''. */
export function nameProblem({ first, last }) {
  if (!tidy(first)) return MESSAGES.NAME_NEEDED;
  return tidy(last) ? '' : MESSAGES.LAST_NAME_NEEDED;
}
