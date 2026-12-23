/*
 * Confirming a new account's email (F7): Supabase emails a code, which is typed here. A code, not a
 * link, as a link would open in the phone's browser rather than the Home Screen app, and some email
 * systems open links first and so use them up. With "Confirm email" off in Supabase none of this
 * shows. The sign-up's answers (never the password) are kept on this phone while waiting, as
 * looking up the code can close the app.
 * Depends on state.js, supabaseAuth.js, accountForms.js, phoneStorage.js and the view.
 */
import { state } from './state.js';
import { confirmEmail, sendCodeAgain, setPassword } from './supabaseAuth.js';
import { emailCodeProblem, authErrorMessage } from './accountForms.js';
import { keepOnPhone, keptObject } from './phoneStorage.js';
import { renderEmailCheck } from './views/emailCheckView.js';
import { SCREEN, MESSAGES, SIGNUP_WAITING_KEY, SIGNUP_WAITING_MS } from './constants.js';

/** The sign-up waiting for its code, { email, signup, at }, or null when none is or it is old. */
function waitingSignup() {
  const waiting = keptObject(SIGNUP_WAITING_KEY);
  return waiting.email && Date.now() - waiting.at < SIGNUP_WAITING_MS ? waiting : null;
}

/** Forgets the sign-up that was waiting. */
export const forgetWaitingSignup = () => keepOnPhone(SIGNUP_WAITING_KEY, null);

// The password typed for the account waiting, while the app stays open. Made again with the same email
// before it is confirmed, an account keeps its first password in Supabase: this one is then set.
let typedPassword = '';

/** Draws the code screen for `email`; `values` is { message, note, code }. */
function showCodeScreen(email, values = {}) {
  state.screen = SCREEN.LOGIN;
  state.accountSetup = { step: 'email', email };
  renderEmailCheck({ email, ...values });
  window.scrollTo(0, 0);
}

/**
 * Asks for the code sent to `email`. `signup` is the new account's { roster, level }, or null
 * when someone who never typed their code signs in; `password` is the one just typed for it.
 */
export function askForCode(email, signup, message, password = '') {
  typedPassword = password;
  keepOnPhone(SIGNUP_WAITING_KEY, JSON.stringify({ email, signup, at: Date.now() }));
  showCodeScreen(email, { message });
}

/** At start-up: back to the code screen when a sign-up is waiting. Returns whether it is. */
export function resumeWaitingSignup() {
  const waiting = waitingSignup();
  if (waiting) showCodeScreen(waiting.email);
  else forgetWaitingSignup();
  return Boolean(waiting);
}

/** The code form: opens the new account with `openAccount(session, signup)` when it is right. */
export async function submitEmailCode(openAccount) {
  const { email } = state.accountSetup;
  const code = document.getElementById('email-code').value.replace(/\s/g, '');
  const problem = emailCodeProblem(code);
  if (problem) {
    showCodeScreen(email, { message: problem, code });
    return;
  }
  const button = document.getElementById('email-code-button');
  button.disabled = true;
  button.textContent = 'Checking…';
  try {
    const result = await confirmEmail(email, code);
    if (!result.ok) {
      showCodeScreen(email, { message: authErrorMessage(result.error), code });
      return;
    }
    const waiting = waitingSignup();
    forgetWaitingSignup();
    if (typedPassword) {
      // Refused when it is the password it has already, which is as wanted.
      await setPassword(typedPassword, result.session.accessToken).catch(() => {});
      typedPassword = '';
    }
    await openAccount(result.session, waiting && waiting.signup);
  } catch {
    showCodeScreen(email, { message: MESSAGES.NO_SIGNAL, code });
  }
}

/** "Send a new code". */
export async function sendNewCode() {
  const { email } = state.accountSetup;
  try {
    const result = await sendCodeAgain(email);
    if (result.ok) showCodeScreen(email, { note: MESSAGES.CODE_SENT_AGAIN });
    else showCodeScreen(email, { message: authErrorMessage(result.error) });
  } catch {
    showCodeScreen(email, { message: MESSAGES.NO_SIGNAL });
  }
}
