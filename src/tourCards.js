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
    text: `All ${guidelineCount} pages, laid out like the official app. Search for any word, such as asthma, and see each page it’s on.`,
    note: STUDY_ONLY,
    alt: 'The Guidelines tab: a search for asthma and the pages it found.',
  },
  {
    name: 'flashcards',
    title: 'Medicine flashcards',
    text: 'Read the card and push the mountain up to say how sure you are, then see the answer. The surer you are, the later a card comes back. Ones you miss come back the same day.',
    alt: 'A flashcard on the common adverse effects of midazolam, with its answer and two buttons: Missed it, again today, and Got it, 4 days.',
  },
  {
    name: 'quizzes',
    title: 'Test what you know',
    text: 'In the Guideline quiz, put the steps in order and answer questions on one guideline. The Medicine test asks a whole medicine as multiple choice.',
    alt: 'A Guideline quiz question on the red flags of asthma, answered right.',
  },
  {
    name: 'draw-up',
    title: 'Draw up the dose',
    text: 'Pick a syringe and an ampoule, then pull the plunger up to the right amount. Check it, and see the guideline’s own lines.',
    note: STUDY_ONLY,
    alt: 'A 5 ml syringe with 2 ml drawn up from a vial of adenosine, 6 mg in 2 ml.',
  },
  {
    name: 'scenarios',
    title: 'Talk a job through',
    text: 'Verbal scenarios to run with a mentor or crewmate. They read you the job and you say what you’d do. Pick your level, and finish with a debrief.',
    alt: 'A verbal scenario, Netball ankle: its story, who it suits and the vitals.',
  },
  {
    name: 'skills',
    title: 'Track your skills',
    text: 'Log the skills, medicines and guidelines you use on jobs and in practice. See when you last did each one, and what could do with a refresh.',
    note: 'A sample log is shown. Saving yours needs a free account.',
    alt: 'The Skill tracker with a sample log: laryngoscopy is next up, then the latest jobs.',
  },
  {
    name: 'streak',
    title: 'Keep your streak going',
    text: 'Finish one activity a day to build your streak. Set your roster, and your days off won’t break it.',
    alt: 'The streak rat, powered up on a streak of 12 days.',
  },
  {
    name: 'mentoring',
    title: 'Work with a mentor',
    text: 'Share goals, debriefs and things to discuss with your mentor. They see your progress, never your quiz scores.',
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
