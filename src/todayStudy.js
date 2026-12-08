/*
 * "Today's study" (plan section 14 item 18, docs/navigation.md NV-O): one button on Activities
 * that picks what to do next. The owner's order: the Medicines quiz while cards are waiting,
 * then a guideline quiz for each Learn next guideline, then a random guideline. Always a whole
 * quiz, never a shortened one (UX-A); scenarios are left out because they need a mentor.
 * pickTodayStudy is pure and tested without the page; todayStudy reads the state.
 * Depends on quizState.js, queueState.js, guidelineQuizState.js and quizSchedule.js.
 */
import { currentStudyPlan, today } from './quizState.js';
import { getQueue } from './queueState.js';
import { quizzedGuidelines, lastScore } from './guidelineQuizState.js';
import { dayNumber } from './quizSchedule.js';

// Spreads the random guideline over the list from one day to the next (a prime step).
const DAILY_STEP = 7919;

export const TODAY_STUDY = { MEDICINES: 'medicines', LEARN_NEXT: 'learn-next', RANDOM: 'random' };

/**
 * What Today's study offers: { kind: MEDICINES, cards } while Medicines quiz cards wait; then
 * { kind: LEARN_NEXT, guidelineId } for the first Learn next guideline (not yet ticked off) with a
 * guideline quiz not played today; then { kind: RANDOM, guidelineId }, a guideline not played
 * today, the same one all day until it is played. null when every guideline was played today.
 */
export function pickTodayStudy({ medicineCards, learnNextIds, quizzedIds, playedToday, day }) {
  if (medicineCards > 0) return { kind: TODAY_STUDY.MEDICINES, cards: medicineCards };
  const quizzed = new Set(quizzedIds);
  const notPlayed = (id) => quizzed.has(id) && !playedToday(id);
  const learnNext = learnNextIds.find(notPlayed);
  if (learnNext) return { kind: TODAY_STUDY.LEARN_NEXT, guidelineId: learnNext };
  const left = quizzedIds.filter(notPlayed);
  if (left.length === 0) return null;
  return { kind: TODAY_STUDY.RANDOM, guidelineId: left[(day * DAILY_STEP) % left.length] };
}

/** True when the guideline's quiz was last played on local day `day`. */
function playedOn(guidelineId, day) {
  const last = lastScore(guidelineId);
  if (!last || !Number.isFinite(last.lastAt)) return false;
  return dayNumber(last.lastAt, new Date(last.lastAt).getTimezoneOffset()) === day;
}

/** Today's study for the open tracker (see pickTodayStudy). */
export function todayStudy() {
  const plan = currentStudyPlan();
  const day = today();
  return pickTodayStudy({
    medicineCards: plan.dueIds.length + plan.newIds.length,
    learnNextIds: getQueue()
      .filter((item) => !item.done)
      .map((item) => item.id),
    quizzedIds: quizzedGuidelines().map((quizzed) => quizzed.id),
    playedToday: (guidelineId) => playedOn(guidelineId, day),
    day,
  });
}
