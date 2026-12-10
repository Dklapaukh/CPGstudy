/*
 * The mentoring space's Overview numbers (feature 31, docs/mentoring.md): one card per study
 * area, worked out from the mentee's tracker as the manager page builds it
 * (manager/supabaseStats.js). A new study area is a new entry in STUDY_AREAS. Pure functions,
 * tested without a browser. Depends on manager/stats.js.
 */
import { teamRow, scenarioRows, flashcardTotals } from '../manager/stats.js';

const percentOf = (part, whole) => (whole ? Math.round((100 * part) / whole) : 0);

/**
 * The study areas, in the order the cards show. Each takes the row the manager page shows for
 * the person (teamRow), the tracker and the content, and returns { done, total, detail }.
 */
const STUDY_AREAS = [
  {
    title: 'Guidelines',
    numbers: ({ row }) => ({
      done: row.complete,
      total: row.total,
      detail: `${row.complete} complete · ${row.review} for review`,
    }),
  },
  {
    title: 'Guideline quizzes',
    numbers: ({ row }) => ({
      done: row.quizzesDone,
      total: row.quizzesTotal,
      detail: `${row.quizzesDone} of ${row.quizzesTotal} played`,
    }),
  },
  {
    title: 'Medicine flashcards',
    numbers: ({ tracker, content, today }) => {
      const cards = flashcardTotals(tracker.flashcards, content.totalCards, today);
      return {
        done: cards.learnt,
        total: cards.total,
        detail: `${cards.learnt} learnt · ${cards.due} due`,
      };
    },
  },
  {
    title: 'Scenarios',
    numbers: ({ row, content }) => ({
      done: row.scenariosRun,
      total: content.scenarios.length,
      detail:
        row.scenarioLatest === null
          ? `${row.scenariosRun} run`
          : `${row.scenariosRun} run · latest scores average ${Math.round(row.scenarioLatest)}%`,
    }),
  },
];

/**
 * The Overview cards for one tracker: [{ title, done, total, percent, detail }]. `content` is
 * { studyGuidelines, quizzed, totalCards, scenarios }; `today` is the flashcard day number.
 */
export function progressCards(tracker, content, today) {
  const row = teamRow(tracker, content, scenarioRows(content.scenarios, tracker, []));
  return STUDY_AREAS.map((area) => {
    const numbers = area.numbers({ row, tracker, content, today });
    return { title: area.title, ...numbers, percent: percentOf(numbers.done, numbers.total) };
  });
}
