/*
 * Supabase sign-in (feature 25, docs/supabase.md): the Google button, the email forms, the
 * step after a first sign-in (name, shift and level) and signing out. events.js routes clicks and form submits here.
 * Depends on state.js, navigation.js, supabaseAuth.js, supabaseData.js, accountForms.js,
 * daysOffState.js, streakState.js and the views it draws.
 */
import {
  state,
  saveSession,
  savedSessionData,
  clearSavedSession,
  keepUnsentChanges,
  isDemoLabel,
} from './state.js';
import {
  showLogin,
  showSignup,
  leaveOpenTracker,
  loadAccount,
  signOut,
  openDemo,
} from './navigation.js';
import {
  signInWithPassword,
  signUpWithPassword,
  goToGoogleSignIn,
  takeSignInReturn,
  finishGoogleSignIn,
  savedAuthSession,
  forgetAuthSession,
} from './supabaseAuth.js';
import { loadEntries, loadProfileName, saveProfileName, SignedOutError } from './supabaseData.js';
import {
  signInFormProblem,
  signupFormProblem,
  authErrorMessage,
  resetRequestProblem,
  practiceLevelFromChoice,
} from './accountForms.js';
import { saveQuizSetting } from './quizState.js';
import { joinAddress, passwordResetRequest, feedbackMailto } from './logic.js';
import { rosterFromChoice, saveRoster } from './daysOffState.js';
import { todayNumber } from './streakState.js';
import { renderAccountDetails } from './views/accountSetupView.js';
import { redrawMentors } from './views/settingsView.js';
import { isMentoringAddress } from './mentoring/address.js';
import { isShortcut } from './appShortcuts.js';
import { nameProblem, splitName, joinName } from './fullName.js';
import { typedName } from './views/nameFields.js';
import { accountSettingsClicks, accountSettingsForms } from './accountActions.js';
import {
  askForCode,
  resumeWaitingSignup,
  forgetWaitingSignup,
  submitEmailCode,
  sendNewCode,
} from './emailCheck.js';
import { enterAfterSignIn } from './getTheApp.js';
import { showMentorCode, addMentor, removeMentorLink } from './mentorEvents.js';
import {
  SCREEN,
  MESSAGES,
  RETIRED_OLD_PASSCODE_KEY,
  FEEDBACK_ADDRESS_PARTS,
  AFTER_SIGN_IN_KEY,
} from './constants.js';

const byId = (id) => document.getElementById(id);
const valueOf = (id) => byId(id).value.trim();

/** Shows that a form is being sent: its button is disabled and says what is happening. */
function showBusy(buttonId, text) {
  const button = byId(buttonId);
  button.disabled = true;
  button.textContent = text;
}

/* ---------- What an earlier version left on this phone ---------- */

/**
 * Clears what passcode sign-in left on this phone (SB-P): a passcode tracker, which cannot open
 * with Supabase sign-in, and the old passcode once set aside for the retired old passcode step.
 * A saved account whose sign-in ended is forgotten too, keeping its unsent changes.
 */
function clearOldSavedTracker() {
  try {
    localStorage.removeItem(RETIRED_OLD_PASSCODE_KEY);
  } catch {
    // Blocked storage: nothing was kept.
  }
  const saved = savedSessionData();
  if (!saved) return;
  const isPasscodeTracker = !saved.a && !isDemoLabel(saved.l);
  const signInEnded = saved.a && !savedAuthSession();
  if (signInEnded) keepUnsentChanges(saved.c, saved.p);
  if (isPasscodeTracker || signInEnded) clearSavedSession();
}

/* ---------- Signing in ---------- */

/** Whether the address is one opened after signing in: Mentoring's, or a shortcut on the app's icon. */
function isKeptAddress() {
  const address = location.hash.slice(1);
  return isMentoringAddress(address) || isShortcut(address);
}

/**
 * Opens the account just signed in to: loads its entries and name, then shows the first-time
 * steps for a new account (`signup` is { roster, level } when the email form already asked the
 * shift and practice level)
 * or else the tracker.
 */
async function openSignedInAccount(session, signup) {
  let entries;
  let name;
  try {
    [entries, name] = await Promise.all([
      loadEntries(0, session.userId),
      loadProfileName(session.userId),
    ]);
  } catch (error) {
    forgetAuthSession();
    showLogin(
      error instanceof SignedOutError ? MESSAGES.SIGN_IN_AGAIN : MESSAGES.PROGRESS_NOT_LOADED,
    );
    return;
  }
  if (!(await leaveOpenTracker())) return;
  loadAccount(session.userId, name || session.name, entries);
  if (Object.keys(entries).length > 0) {
    // An old Mentoring link keeps its address (MS-AH).
    enterAfterSignIn({ keepAddress: isKeptAddress() });
  } else if (signup) {
    saveRoster(signup.roster);
    saveQuizSetting('practiceLevel', signup.level);
    enterAfterSignIn({ isNewAccount: true });
  } else {
    showAccountDetailsStep();
  }
}

/** Keeps a Mentoring address while the person is away at Google, which drops it (MS-AH). */
function keepWantedScreen() {
  try {
    if (isKeptAddress()) {
      sessionStorage.setItem(AFTER_SIGN_IN_KEY, location.hash);
    }
  } catch {
    // Blocked storage: the app opens on Guidelines, as after any sign-in.
  }
}

/** Puts back the address kept before going to Google, if there is one. */
function takeWantedScreen() {
  try {
    const wanted = sessionStorage.getItem(AFTER_SIGN_IN_KEY);
    sessionStorage.removeItem(AFTER_SIGN_IN_KEY);
    if (wanted) history.replaceState(history.state, '', wanted);
  } catch {
    // Blocked storage: nothing was kept.
  }
}

/** The Google button: off to Google, which comes back to this page signed in. */
function startGoogleSignIn() {
  keepWantedScreen();
  return goToGoogleSignIn(location.origin + location.pathname);
}

/** The email sign-in form. */
async function submitEmailSignIn() {
  const email = valueOf('sign-in-email');
  const password = byId('sign-in-password').value;
  const problem = signInFormProblem(email, password);
  if (problem) {
    showLogin(problem, email);
    return;
  }
  showBusy('email-sign-in-button', 'Signing in…');
  try {
    const result = await signInWithPassword(email, password);
    if (result.ok) await openSignedInAccount(result.session, null);
    else if (result.error === 'email_not_confirmed') {
      askForCode(email, null, MESSAGES.EMAIL_NOT_CONFIRMED);
    } else showLogin(authErrorMessage(result.error), email);
  } catch {
    showLogin(MESSAGES.NO_SIGNAL, email);
  }
}

/**
 * "Ask the owner to reset it" on the sign-in screen: opens the learner's email app with a
 * message to the owner naming their account, with the owner's reset steps (SB-N). Needs the
 * email typed above first, so the owner knows whose password to reset.
 */
function askPasswordReset() {
  const email = valueOf('sign-in-email');
  const problem = resetRequestProblem(email);
  if (problem) {
    showLogin(problem, email);
    return;
  }
  const managerUrl = new URL('manager.html', window.location.href.split(/[?#]/)[0]).href;
  const { subject, body } = passwordResetRequest(email, managerUrl);
  const href = feedbackMailto(joinAddress(FEEDBACK_ADDRESS_PARTS), subject, body);
  if (href) window.location.href = href;
}

/** The email Make an account form: name, shift, practice level, email and password. */
async function submitEmailSignup() {
  const form = {
    name: typedName('signup'),
    shiftValue: byId('signup-shift').value,
    levelValue: byId('signup-level').value,
    email: valueOf('signup-email'),
    password: byId('signup-password').value,
  };
  form.shift = rosterFromChoice(form.shiftValue, todayNumber());
  form.level = practiceLevelFromChoice(form.levelValue);
  const refill = {
    nameValue: form.name,
    shiftValue: form.shiftValue,
    levelValue: form.levelValue,
    emailValue: form.email,
  };
  const problem = signupFormProblem(form);
  if (problem) {
    showSignup({ message: problem, ...refill });
    return;
  }
  showBusy('email-signup-button', 'Making your account…');
  try {
    const result = await signUpWithPassword(form.email, form.password, joinName(form.name));
    const signup = { ...form.shift, level: form.level };
    if (result.ok) await openSignedInAccount(result.session, signup);
    else if (result.error === 'no_session') {
      askForCode(form.email, signup, '', form.password);
    } else showSignup({ message: authErrorMessage(result.error), ...refill });
  } catch {
    showSignup({ message: MESSAGES.NO_SIGNAL, ...refill });
  }
}

/* ---------- After a first sign-in ---------- */

/** Shows the name, shift and level step (after a first Google sign-in). */
function showAccountDetailsStep(message, { name, shiftValue, levelValue } = {}) {
  state.screen = SCREEN.LOGIN; // syncing waits until the tracker shows
  state.accountSetup = { step: 'details' };
  renderAccountDetails({
    message,
    nameValue: name || splitName(state.label),
    shiftValue,
    levelValue,
  });
}

/** The first missing answer of the name, shift and level step, or '' when all are given. */
function accountDetailsProblem(name, shift, level) {
  if (nameProblem(name)) return nameProblem(name);
  if (!shift) return MESSAGES.SHIFT_NEEDED;
  return level === null ? MESSAGES.LEVEL_NEEDED : '';
}

/**
 * The name, shift and level step's Continue: saves the name, then the shift and practice level
 * (PL-C), then opens the tracker.
 */
async function submitAccountDetails() {
  const name = typedName('account');
  const shiftValue = byId('signup-shift').value;
  const levelValue = byId('signup-level').value;
  const shift = rosterFromChoice(shiftValue, todayNumber());
  const level = practiceLevelFromChoice(levelValue);
  const typed = { name, shiftValue, levelValue };
  const problem = accountDetailsProblem(name, shift, level);
  if (problem) {
    showAccountDetailsStep(problem, typed);
    return;
  }
  showBusy('account-details-button', 'Saving…');
  try {
    await saveProfileName(joinName(name), state.trackerKey);
    state.label = joinName(name);
  } catch {
    showAccountDetailsStep(MESSAGES.NO_SIGNAL, typed);
    return;
  }
  saveSession();
  saveRoster(shift.roster);
  saveQuizSetting('practiceLevel', level);
  enterAfterSignIn({ isNewAccount: true });
}

/* ---------- Start-up and the action lists events.js uses ---------- */

/** Opens the account Google has sent the person back from, or says it did not finish. */
async function openGoogleReturn(fromGoogle) {
  const session = await finishGoogleSignIn(fromGoogle);
  if (session) await openSignedInAccount(session, null);
  else showLogin(MESSAGES.GOOGLE_NOT_FINISHED);
}

/**
 * At start-up with Supabase sign-in: finishes a Google sign-in that has just come back, and
 * clears what passcode sign-in left on this phone, or goes back to a new account waiting for its
 * emailed code (F7). Returns true when it chose the screen.
 */
export function startWithSupabase() {
  const fromGoogle = takeSignInReturn();
  clearOldSavedTracker();
  if (!fromGoogle) return !savedAuthSession() && resumeWaitingSignup();
  forgetWaitingSignup(); // signed in with Google instead
  takeWantedScreen();
  showLogin(); // shown for the moment it takes to load the account
  openGoogleReturn(fromGoogle);
  return true;
}

export const accountClickActions = {
  ...accountSettingsClicks,
  'mentor-show-code': () => showMentorCode(redrawMentors),
  'mentor-remove': (element) => removeMentorLink(element, redrawMentors),
  'google-sign-in': startGoogleSignIn,
  'open-demo': () => openDemo(),
  'ask-password-reset': askPasswordReset,
  'account-sign-out': () => signOut(),
  'send-new-code': sendNewCode,
  'signup-start-again': () => {
    forgetWaitingSignup();
    showSignup();
  },
  'code-to-sign-in': () => {
    forgetWaitingSignup();
    showLogin('', state.accountSetup.email);
  },
};

// Forms are sent with their button or the Enter key, so password managers fill them in.
export const accountFormActions = {
  ...accountSettingsForms,
  'email-sign-in-form': submitEmailSignIn,
  'email-signup-form': submitEmailSignup,
  'email-code-form': () => submitEmailCode(openSignedInAccount),
  'account-details-form': submitAccountDetails,
  'add-mentor-form': () => addMentor(redrawMentors),
};
