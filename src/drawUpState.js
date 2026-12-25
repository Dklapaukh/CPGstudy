/*
 * Draw up the dose: the round being played, in memory (state.drawUp), and the best scores (DU-D).
 * A missed dose comes back once at the end of the round; the score counts first tries only.
 * Finishing counts the streak day and saves the score as the best at its practice level, for the
 * mixed rounds or the medicine chosen (bestScores.js). The questions are built by drawUp.js.
 * Depends on state.js, streakState.js, guidelines.js, quizState.js, bestScores.js,
 * medicineTest.js, drawUp.js, constants.js and content/dose-volumes.js.
 */
import { state } from './state.js';
import { recordQuizFinished } from './streakState.js';
import { guidelines, guidelineById } from './guidelines.js';
import { getQuizSettings, practiceLevelAccess } from './quizState.js';
import { savedBestScore, saveBestScore } from './bestScores.js';
import { bestScoreKey } from './medicineTest.js';
import { preparations, drawUpDoses } from '../content/dose-volumes.js';
import {
  MIXED_ROUND_SIZE,
  currentDoses,
  dosesForLevel,
  drawUpQuestion,
  repeatQuestion,
  mixedDoses,
  answerMarks,
  isRightPreparation,
} from './drawUp.js';
import { DRAW_UP_ENTRY_PREFIX, DRAW_UP_MIXED, ALL_PRACTICE_LEVELS } from './constants.js';

const PERCENT = 100;

let cachedDoses = null;

/** The doses the chosen practice level may give (all of them when none is chosen). */
export function levelDoses() {
  if (!cachedDoses) cachedDoses = currentDoses(drawUpDoses, preparations, guidelines);
  const level = getQuizSettings().practiceLevel;
  if (level === ALL_PRACTICE_LEVELS) return cachedDoses;
  return dosesForLevel(cachedDoses, level, practiceLevelAccess());
}

const medicineName = (medicineId) => guidelineById(medicineId).t;

/** The medicines with doses to draw up at the chosen level: [{ id, name, count }], in order. */
export function drawUpMedicines() {
  const counts = new Map();
  for (const { medicineId } of levelDoses())
    counts.set(medicineId, (counts.get(medicineId) || 0) + 1);
  return [...counts]
    .map(([id, count]) => ({ id, name: medicineName(id), count }))
    .sort((one, other) => one.name.localeCompare(other.name));
}

/**
 * The best score of the mixed rounds (DRAW_UP_MIXED) or a medicine, or null: at the chosen level,
 * or at a round's own `levelKey`.
 */
export const bestDrawUpScore = (kind, levelKey = getQuizSettings().practiceLevel) =>
  savedBestScore(DRAW_UP_ENTRY_PREFIX + kind, levelKey);

/** The doses a round of `kind` can ask at the chosen level; none when that has changed since. */
export const dosesOfKind = (kind) =>
  kind === DRAW_UP_MIXED ? levelDoses() : levelDoses().filter((dose) => dose.medicineId === kind);

/** The parts of the round that start again for every question. */
const freshQuestion = () => ({ picked: null, isPrepared: false, marks: 0, checked: false });

/**
 * Starts a round: `kind` is DRAW_UP_MIXED or a medicine id. state.drawUp becomes { kind, title,
 * levelKey, questions, total (first tries), index, score, missed (questions), finished,
 * isNewBest, picked (preparation index or null), isPrepared (the syringe is showing), marks
 * (how far the plunger is pulled), checked }.
 */
export function startDrawUp(kind, random = Math.random) {
  const isMixed = kind === DRAW_UP_MIXED;
  const doses = isMixed
    ? mixedDoses(dosesOfKind(kind), MIXED_ROUND_SIZE, random)
    : dosesOfKind(kind);
  if (doses.length === 0) return;
  const questions = doses.map((dose) => drawUpQuestion(dose, preparations, random));
  state.drawUp = {
    kind,
    title: isMixed ? 'Mixed doses' : medicineName(kind),
    levelKey: bestScoreKey(getQuizSettings().practiceLevel),
    questions,
    total: questions.length,
    index: 0,
    score: 0,
    missed: [],
    finished: false,
    isNewBest: false,
    ...freshQuestion(),
  };
}

/** The question being shown with its medicine's name, or null when no round is on. */
export function currentDrawUpQuestion() {
  const round = state.drawUp;
  if (!round || round.finished) return null;
  const question = round.questions[round.index];
  return { ...question, name: medicineName(question.dose.medicineId) };
}

/** True while the preparation is being chosen, before the syringe. */
export const isChoosingPreparation = () => {
  const question = currentDrawUpQuestion();
  return Boolean(question && !state.drawUp.isPrepared);
};

/** Picks a preparation, which marks it at once. */
export function pickPreparation(optionIndex) {
  if (isChoosingPreparation() && state.drawUp.picked === null) state.drawUp.picked = optionIndex;
}

/** Goes on from the marked preparation to the syringe. */
export function goToSyringe() {
  if (state.drawUp && state.drawUp.picked !== null) state.drawUp.isPrepared = true;
}

/** Pulls the plunger to a mark, kept on the syringe. Returns the mark it is now at. */
export function setMarks(marks) {
  const round = state.drawUp;
  const question = currentDrawUpQuestion();
  if (!question || round.checked || isChoosingPreparation()) return round ? round.marks : 0;
  round.marks = Math.min(question.scale.count, Math.max(0, Math.round(marks)));
  return round.marks;
}

/** True when the plunger is on the right mark. */
export const isRightAmount = () =>
  state.drawUp.marks === answerMarks(state.drawUp.questions[state.drawUp.index]);

/** Checks the dose drawn up. A miss of either part, on the first try, comes back at the end. */
export function checkDrawUp(random = Math.random) {
  const round = state.drawUp;
  const question = currentDrawUpQuestion();
  if (!question || round.checked || round.marks === 0 || isChoosingPreparation()) return;
  round.checked = true;
  if (question.isRepeat) return;
  if (isRightAmount() && isRightPreparation(question, round.picked)) {
    round.score++;
    return;
  }
  round.missed.push(question);
  round.questions.push(repeatQuestion(round.questions[round.index], random));
}

/** Moves on after a checked dose; after the last one the round is finished. */
export function nextDrawUp() {
  const round = state.drawUp;
  if (!round || !round.checked) return;
  Object.assign(round, freshQuestion());
  round.index++;
  if (round.index < round.questions.length) return;
  round.finished = true;
  const percent = Math.round((round.score / round.total) * PERCENT);
  round.isNewBest = saveBestScore(DRAW_UP_ENTRY_PREFIX + round.kind, round.levelKey, percent);
  recordQuizFinished();
}

/** Leaves the round. */
export function endDrawUp() {
  state.drawUp = null;
}
