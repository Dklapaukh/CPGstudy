/*
 * Medicine test: whether a point of one medicine may be a wrong answer for another, from the
 * list checked by hand (content/medicine-test-checks.js, MT-L). Pure: takes texts, returns
 * true or false. Depends on content/medicine-test-checks.js.
 */
import { medicineTestChecks } from '../content/medicine-test-checks.js';

/** { [topic]: Map of point text to its entry }, so a test looks each point up once. */
const entriesByTopic = Object.fromEntries(
  Object.entries(medicineTestChecks).map(([topic, entries]) => [
    topic,
    new Map(entries.map((entry) => [entry.point, entry])),
  ]),
);

/** True when the point is on the checked list for the topic (a card key such as "cautions"). */
export const isChecked = (topic, point) => Boolean(entriesByTopic[topic]?.has(point));

/**
 * True when `point`, another medicine's, is safe to offer as a wrong answer for the medicine
 * titled `medicineName`: it was checked, and is neither true nor arguable for that medicine.
 */
export function isWrongFor(topic, point, medicineName) {
  const entry = entriesByTopic[topic]?.get(point);
  if (!entry || entry.never) return false;
  return !(entry.notFor || []).some(({ medicines }) => medicines.includes(medicineName));
}
