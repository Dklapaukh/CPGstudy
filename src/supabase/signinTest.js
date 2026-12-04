/*
 * The sign-in test page (signin-test.html, feature 25): one button that signs in with a
 * Microsoft account through Supabase, then says who signed in, or the error Microsoft or
 * Supabase sent back (such as "Need admin approval" turning into an error here). Not part of
 * the app; it only proves the Microsoft set-up before the real sign-in screen is built.
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.0';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../constants.js';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const result = document.getElementById('signin-result');
const signInButton = document.getElementById('signin-microsoft');
const signOutButton = document.getElementById('signin-out');

/** The error sent back in the address (after ? or #), or '' when there is none. */
function returnedError() {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const description = query.get('error_description') || hash.get('error_description');
  const code = query.get('error') || hash.get('error');
  return description || code || '';
}

/** Shows who is signed in, any error sent back, or that nobody is. */
async function showState() {
  const { data } = await supabase.auth.getSession();
  const user = data.session && data.session.user;
  const error = returnedError();
  signOutButton.hidden = !user;
  if (user) {
    result.textContent = `It works: signed in as ${user.email || 'someone with no email'}.`;
  } else if (error) {
    result.textContent = `Sign-in did not work. Microsoft or Supabase said: ${error}`;
  } else {
    result.textContent = 'Not signed in.';
  }
}

signInButton.addEventListener('click', async () => {
  result.textContent = 'Opening Microsoft…';
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'azure',
    options: { scopes: 'email', redirectTo: window.location.href.split(/[?#]/)[0] },
  });
  if (error) result.textContent = `Could not start sign-in: ${error.message}`;
});

signOutButton.addEventListener('click', async () => {
  await supabase.auth.signOut();
  window.history.replaceState(null, '', window.location.pathname);
  showState();
});

supabase.auth.onAuthStateChange(() => showState());
showState();
