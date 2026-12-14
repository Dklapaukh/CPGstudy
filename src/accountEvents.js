/*
 * Supabase sign-in (feature 25, docs/supabase.md): the Google button, the email forms, the
 * steps after a first sign-in (name and shift, then "Do you have an old passcode?") and signing
 * out. events.js routes clicks and form submits here.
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
  enterTracker,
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
import {
  loadEntries,
  loadProfileName,
  saveProfileName,
  callDatabaseFunction,
  SignedOutError,
  AccountChangedError,
} from './supabaseData.js';
import {
  signInFormProblem,
  signupFormProblem,
  authErrorMessage,
  oldPasscodeErrorMessage,
  resetRequestProblem,
  practiceLevelFromChoice,
} from './accountForms.js';
import { saveQuizSetting } from './quizState.js';
import { joinAddress, passwordResetRequest, feedbackMailto } from './logic.js';
import { rosterFromChoice, saveRoster } from './daysOffState.js';
import { todayNumber } from './streakState.js';
import { renderAccountDetails, renderOldPasscode } from './views/accountSetupView.js';
import { redrawMentors } from './views/settingsView.js';
import { showMentorCode, addMentor, removeMentorLink } from './mentorEvents.js';
import {
  SCREEN,
  MESSAGES,
  OLD_PASSCODE_KEY,
  SETTINGS_HASH,
  FEEDBACK_ADDRESS_PARTS,
} from './constants.js';

const byId = (id) => document.getElementById(id);
const valueOf = (id) => byId(id).value.trim();

/** Shows that a form is being sent: its button is disabled and says what is happening. */
function showBusy(buttonId, text) {
  const button = byId(buttonId);
  button.disabled = true;
  button.textContent = text;
}

/* ---------- An old passcode found on this phone ---------- */

/** The old passcode set aside at the switch-over, or ''. */
function rememberedOldPasscode() {
  try {
    return localStorage.getItem(OLD_PASSCODE_KEY) || '';
  } catch {
    return ''; // blocked storage: the person types it
  }
}

/** Forgets the old passcode set aside on this phone. */
function forgetOldPasscode() {
  try {
    localStorage.removeItem(OLD_PASSCODE_KEY);
  } catch {
    // Blocked storage: nothing was kept.
  }
}

/**
 * A passcode tracker saved on this phone cannot open with Supabase sign-in: its passcode is set
 * aside to offer in the old passcode step. A saved account whose sign-in ended is forgotten,
 * keeping its unsent changes.
 */
function setAsideSavedTracker() {
  const saved = savedSessionData();
  if (!saved) return;
  const isPasscodeTracker = !saved.a && !isDemoLabel(saved.l);
  if (isPasscodeTracker) {
    try {
      localStorage.setItem(OLD_PASSCODE_KEY, saved.c);
    } catch {
      // Blocked storage: the person types their old passcode instead.
    }
  }
  const signInEnded = saved.a && !savedAuthSession();
  if (signInEnded) keepUnsentChanges(saved.c, saved.p);
  if (isPasscodeTracker || signInEnded) clearSavedSession();
}

/* ---------- Signing in ---------- */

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
    enterTracker();
  } else if (signup) {
    saveRoster(signup.roster);
    saveQuizSetting('practiceLevel', signup.level);
    showOldPasscodeStep(false);
  } else {
    showAccountDetailsStep();
  }
}

/** The Google button: off to Google, which comes back to this page signed in. */
function startGoogleSignIn() {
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
    else showLogin(authErrorMessage(result.error), email);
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
    name: valueOf('signup-name'),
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
    const result = await signUpWithPassword(form.email, form.password, form.name);
    if (result.ok) await openSignedInAccount(result.session, { ...form.shift, level: form.level });
    else showSignup({ message: authErrorMessage(result.error), ...refill });
  } catch {
    showSignup({ message: MESSAGES.NO_SIGNAL, ...refill });
  }
}

/* ---------- After a first sign-in ---------- */

/** Shows the name, shift and level step (after a first Google sign-in). */
function showAccountDetailsStep(message, shiftValue, levelValue) {
  state.screen = SCREEN.LOGIN; // syncing waits until the tracker shows
  state.accountSetup = { step: 'details' };
  renderAccountDetails({ message, nameValue: state.label, shiftValue, levelValue });
}

/** The first missing answer of the name, shift and level step, or '' when all are given. */
function accountDetailsProblem(name, shift, level) {
  if (!name) return MESSAGES.NAME_NEEDED;
  if (!shift) return MESSAGES.SHIFT_NEEDED;
  return level === null ? MESSAGES.LEVEL_NEEDED : '';
}

/**
 * The name, shift and level step's Continue: saves the name, then the shift and practice level
 * (PL-C), then asks about passcodes.
 */
async function submitAccountDetails() {
  const name = valueOf('account-name');
  const shiftValue = byId('signup-shift').value;
  const levelValue = byId('signup-level').value;
  const shift = rosterFromChoice(shiftValue, todayNumber());
  const level = practiceLevelFromChoice(levelValue);
  state.label = name;
  const problem = accountDetailsProblem(name, shift, level);
  if (problem) {
    showAccountDetailsStep(problem, shiftValue, levelValue);
    return;
  }
  showBusy('account-details-button', 'Saving…');
  try {
    await saveProfileName(name, state.passcode);
  } catch {
    showAccountDetailsStep(MESSAGES.NO_SIGNAL, shiftValue, levelValue);
    return;
  }
  saveSession();
  saveRoster(shift.roster);
  saveQuizSetting('practiceLevel', level);
  showOldPasscodeStep(false);
}

/** Shows "Do you have an old passcode?"; from Settings it has a back link instead of a skip. */
export function showOldPasscodeStep(fromSettings) {
  state.screen = SCREEN.LOGIN;
  state.accountSetup = { step: 'old-passcode', fromSettings };
  renderOldPasscode({ passcodeValue: rememberedOldPasscode(), fromSettings });
}

/** Brings the typed old passcode's progress into the account (claim_old_passcode, SB-B). */
async function submitOldPasscode() {
  const passcode = valueOf('old-passcode');
  const { fromSettings } = state.accountSetup || {};
  const again = (message) => renderOldPasscode({ message, passcodeValue: passcode, fromSettings });
  if (!passcode) {
    again(MESSAGES.OLD_PASSCODE_NEEDED);
    return;
  }
  showBusy('old-passcode-button', 'Bringing your progress across…');
  try {
    const reply = await callDatabaseFunction('claim_old_passcode', { passcode }, state.passcode);
    if (!reply || !reply.ok) {
      again(oldPasscodeErrorMessage(reply));
      return;
    }
    forgetOldPasscode();
    state.fullSyncDone = false; // the next sync fetches everything, the copied entries included
    renderOldPasscode({ claimed: { label: reply.label, copied: reply.copied }, fromSettings });
  } catch (error) {
    if (error instanceof AccountChangedError) signOut(MESSAGES.ACCOUNT_CHANGED);
    else if (error instanceof SignedOutError) signOut(MESSAGES.SIGN_IN_AGAIN);
    else again(MESSAGES.NO_SIGNAL);
  }
}

/** Leaves the first-time steps for the tracker (or back to Settings when opened from there). */
function finishAccountSetup() {
  const fromSettings = state.accountSetup && state.accountSetup.fromSettings;
  enterTracker();
  if (fromSettings) location.hash = SETTINGS_HASH;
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
 * sets aside a passcode tracker saved on this phone. Returns true when it chose the screen.
 */
export function startWithSupabase() {
  const fromGoogle = takeSignInReturn();
  setAsideSavedTracker();
  if (!fromGoogle) return false;
  showLogin(); // shown for the moment it takes to load the account
  openGoogleReturn(fromGoogle);
  return true;
}

export const accountClickActions = {
  'mentor-show-code': () => showMentorCode(redrawMentors),
  'mentor-remove': (element) => removeMentorLink(element, redrawMentors),
  'google-sign-in': startGoogleSignIn,
  'open-demo': () => openDemo(),
  'ask-password-reset': askPasswordReset,
  'finish-account-setup': finishAccountSetup,
  'show-old-passcode': () => showOldPasscodeStep(true),
  'account-sign-out': () => signOut(),
};

// Forms are sent with their button or the Enter key, so password managers fill them in.
export const accountFormActions = {
  'email-sign-in-form': submitEmailSignIn,
  'email-signup-form': submitEmailSignup,
  'account-details-form': submitAccountDetails,
  'old-passcode-form': submitOldPasscode,
  'add-mentor-form': () => addMentor(redrawMentors),
};
