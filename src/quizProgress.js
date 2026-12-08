/*
 * Medicines quiz progress: mastery per medicine, the nearest milestones and what is due next
 * (plan section 14 items 17 and 19, docs/medicines-quiz.md GM-B, GM-C).
 * Pure: every function takes cards and schedules and returns a result, so it is tested without
 * the page. Depends on quizSchedule.js.
 */
import { studyPlan } from './quizSchedule.js';

/**
 * Each medicine's cards and how many are mastered (interval of at least `masteredDays`), in
 * card order: [{ medicineId, total, mastered }]. `schedules` maps card id to schedule.
 */
export function medicineMastery(cards, schedules, masteredDays) {
  const byId = new Map();
  for (const card of cards) {
    if (!byId.has(card.medicineId)) {
      byId.set(card.medicineId, { medicineId: card.medicineId, total: 0, mastered: 0 });
    }
    const medicine = byId.get(card.medicineId);
    medicine.total++;
    if (schedules[card.id]?.interval >= masteredDays) medicine.mastered++;
  }
  return [...byId.values()];
}

/** The mastered cards of a mastery list, all medicines together. */
export const totalMastered = (mastery) =>
  mastery.reduce((sum, medicine) => sum + medicine.mastered, 0);

/**
 * The nearest milestones: `medicine`, the medicine on its way (some cards mastered) with the
 * fewest cards left to master ({ medicineId, left }), and `cards`, the next multiple of `step`
 * mastered cards ({ target, left }, capped at the number of cards). Either is null when there
 * is none.
 */
export function nearestMilestones(mastery, step) {
  let medicine = null;
  for (const { medicineId, total, mastered } of mastery) {
    const left = total - mastered;
    const onItsWay = mastered > 0 && left > 0;
    if (onItsWay && (!medicine || left < medicine.left)) medicine = { medicineId, left };
  }
  const cardCount = mastery.reduce((sum, item) => sum + item.total, 0);
  const mastered = totalMastered(mastery);
  const target = Math.min(cardCount, (Math.floor(mastered / step) + 1) * step);
  const cards = target > mastered ? { target, left: target - mastered } : null;
  return { medicine, cards };
}

/**
 * What a finished session changed: { newlyMastered, completedIds }: the cards mastered since
 * `before` (never below 0, as a forgotten card can lose its mastery) and the medicines whose
 * every card is now mastered that were not before. Both lists come from medicineMastery.
 */
export function masteryGained(before, after) {
  const wasComplete = new Set(
    before.filter((item) => item.mastered === item.total).map((item) => item.medicineId),
  );
  const completedIds = after
    .filter((item) => item.total > 0 && item.mastered === item.total)
    .map((item) => item.medicineId)
    .filter((medicineId) => !wasComplete.has(medicineId));
  const newlyMastered = Math.max(0, totalMastered(after) - totalMastered(before));
  return { newlyMastered, completedIds };
}

/**
 * The next day with study waiting after `today`: { inDays, cards, newMedicines }, or null when
 * nothing will ever come back (no card started and none new). Tomorrow's plan uses the same
 * daily limits as Start; a later day counts the reviews due by then, up to the review limit.
 */
export function nextStudy(cards, schedules, today, settings) {
  const tomorrow = studyPlan(cards, schedules, today + 1, settings);
  const tomorrowCards = tomorrow.dueIds.length + tomorrow.newIds.length;
  if (tomorrowCards > 0) {
    return { inDays: 1, cards: tomorrowCards, newMedicines: tomorrow.newMedicineCount };
  }
  const laterDays = cards.map((card) => schedules[card.id]?.due).filter((due) => due > today + 1);
  if (laterDays.length === 0) return null;
  const firstDay = Math.min(...laterDays);
  const dueThen = laterDays.filter((due) => due <= firstDay).length;
  return {
    inDays: firstDay - today,
    cards: Math.min(dueThen, settings.reviewsPerDay),
    newMedicines: 0,
  };
}
