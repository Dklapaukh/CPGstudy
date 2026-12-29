/*
 * The walkthrough's cards (feature 60, docs/walkthrough.md): the words and picture of each, in
 * order, and when it opens by itself. Pure: the pictures are made by scripts/tour-pictures.js and
 * drawn by views/tourView.js. Depends on nothing.
 */
export const TOUR_PICTURE_FOLDER = 'icons/tour';
// Each picture's size in its file, in px: about twice the size it is shown at.
export const TOUR_PICTURE = { WIDTH: 624, HEIGHT: 755 };

const STUDY_ONLY = 'For study only. For clinical work, use the official NZCPG app.';

/**
 * The cards before the last. `name` is the picture's file and the card's colour (styles/tour.css);
 * `alt` describes the picture; `note` is a smaller line.
 */
const featureCards = (guidelineCount) => [
  {
    name: 'guidelines',
    title: 'Every guideline, quick to find',
    text: `All ${guidelineCount} pages, laid out like the official app. Search for any word.`,
    note: STUDY_ONLY,
    alt: 'The Guidelines tab: a search for asthma and the pages it found.',
  },
  {
    name: 'flashcards',
    title: 'Medicine flashcards',
    text: 'Evidence-based spaced repetition, like Anki. Cards you know come back later, and ones you miss come back sooner.',
    alt: 'A flashcard on the common adverse effects of midazolam, with its answer and two buttons: Missed it, again today, and Got it, 4 days.',
  },
  {
    name: 'quizzes',
    title: 'Test what you know',
    text: 'Put a guideline’s steps in order, or take a multiple-choice test on one medicine.',
    alt: 'A Guideline quiz question on the red flags of asthma, answered right.',
  },
  {
    name: 'draw-up',
    title: 'Draw up the dose',
    text: 'Pick a syringe and an ampoule, then pull up the right amount.',
    note: STUDY_ONLY,
    alt: 'A 5 ml syringe with 2 ml drawn up from a vial of adenosine, 6 mg in 2 ml.',
  },
  {
    name: 'scenarios',
    title: 'Talk a job through',
    text: 'Verbal scenarios to run with a mentor or crewmate, with a debrief at the end.',
    alt: 'A verbal scenario, Netball ankle: its story, who it suits and the vitals.',
  },
  {
    name: 'skills',
    title: 'Track your skills',
    text: 'Log what you do on jobs and in practice, and see what could do with a refresh.',
    note: 'Sample log shown. Saving yours needs a free account.',
    alt: 'The Skill tracker with a sample log: laryngoscopy is next up, then the latest jobs.',
  },
  {
    name: 'streak',
    title: 'Keep your streak going',
    text: 'One activity a day builds your streak. Days off on your roster don’t break it.',
    alt: 'The streak rat, powered up on a streak of 12 days.',
  },
  {
    name: 'mentoring',
    title: 'Work with a mentor',
    text: 'Share goals and debriefs. Your mentor sees your progress, never your quiz scores.',
    note: 'Mentoring needs a free account.',
    alt: 'A mentoring space, with To discuss, Timeline, Goals and Debriefs.',
  },
];

/** The last card, which leads into Get the app, or Make an account where that is done (GA-F). */
function lastCard(isAppOffered) {
  const [offer, goLabel] = isAppOffered
    ? ['Get the app, free, to keep your progress and study with no signal.', 'Get the app']
    : ['Make your account, free, and your progress is kept.', 'Make an account'];
  return {
    name: 'last',
    title: 'Only you can see your scores',
    text: `Mentors and managers never see your quiz scores. ${offer}`,
    goLabel,
  };
}

/** Every card, in order. */
export const tourCards = ({ guidelineCount, isAppOffered }) => [
  ...featureCards(guidelineCount),
  lastCard(isAppOffered),
];

/**
 * True when the walkthrough opens by itself: on the demo's own first screen, once on a phone, and
 * never in the installed app (an iPhone's shares nothing with Safari, so it would show twice), for
 * someone who has signed in here, or after "Not now" to Get the app, as it ends in that ask.
 */
export const isTourDue = ({ isDemo, address, isSeen, isInstalled, hasSignedIn, saidNotNow }) =>
  isDemo && !address && !isSeen && !isInstalled && !hasSignedIn && !saidNotNow;
