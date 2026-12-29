/*
 * "Tick all that apply" questions, shared by the Medicine test and the Guideline quiz: ticking an
 * option and marking the ticks. `ticked` and `rightIndexes` are lists of option indexes.
 * Pure, depends on nothing.
 */

/** The ticked options after a tap on one: added, or taken out when it was ticked. */
export const withTickToggled = (ticked, index) =>
  ticked.includes(index) ? ticked.filter((each) => each !== index) : [...ticked, index];

/** True when exactly the right options are ticked: none missed and no other. */
export const isExactlyRight = (ticked, rightIndexes) =>
  ticked.length === rightIndexes.length && rightIndexes.every((index) => ticked.includes(index));
