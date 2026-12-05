/*
 * Which sign-in this phone uses: passcodes (the Apps Script backend) or Supabase accounts.
 * Until the switch-over Supabase is a trial, turned on per phone by opening the app with
 * ?signin=supabase and off with ?signin=passcode (SB-I). Depends on constants.js.
 */
import {
  SUPABASE_SIGN_IN_FOR_EVERYONE,
  SUPABASE_TRIAL_PARAMETER,
  SUPABASE_TRIAL_VALUE,
  SUPABASE_TRIAL_KEY,
} from './constants.js';

/** 'on', 'off' or null: what the address's ?signin= asks for. */
export function trialChoiceFromSearch(search) {
  const value = new URLSearchParams(search).get(SUPABASE_TRIAL_PARAMETER);
  if (value === SUPABASE_TRIAL_VALUE.ON) return 'on';
  if (value === SUPABASE_TRIAL_VALUE.OFF) return 'off';
  return null;
}

/** Remembers a ?signin= choice on this phone and takes it out of the address. */
export function applyTrialChoiceFromAddress() {
  const choice = trialChoiceFromSearch(location.search);
  if (!choice) return;
  try {
    if (choice === 'on') localStorage.setItem(SUPABASE_TRIAL_KEY, '1');
    else localStorage.removeItem(SUPABASE_TRIAL_KEY);
    const query = new URLSearchParams(location.search);
    query.delete(SUPABASE_TRIAL_PARAMETER);
    const rest = query.toString();
    history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash);
  } catch {
    // Blocked storage or address changes: the phone stays on the sign-in it had.
  }
}

/** True when this phone signs in through Supabase. */
export function usesSupabase() {
  if (SUPABASE_SIGN_IN_FOR_EVERYONE) return true;
  try {
    return localStorage.getItem(SUPABASE_TRIAL_KEY) === '1';
  } catch {
    return false; // blocked storage: passcodes, as for everyone else
  }
}
