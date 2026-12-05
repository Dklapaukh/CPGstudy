/*
 * Which sign-in this phone uses: passcodes (the Apps Script backend) or Supabase accounts.
 * Supabase is on for everyone once SUPABASE_SIGN_IN_FOR_EVERYONE is true (the switch-over, SB-I);
 * before that a phone tries it by opening the app with ?signin=supabase. ?signin=passcode puts one
 * phone back on passcodes either way: an emergency way back if Supabase fails (SB-L).
 * Depends on constants.js.
 */
import {
  SUPABASE_SIGN_IN_FOR_EVERYONE,
  SUPABASE_TRIAL_PARAMETER,
  SUPABASE_TRIAL_VALUE,
  SUPABASE_TRIAL_KEY,
} from './constants.js';

// What a ?signin= choice stores on the phone.
const TRIAL_STORED = { ON: '1', OFF: '0' };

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
    localStorage.setItem(SUPABASE_TRIAL_KEY, choice === 'on' ? TRIAL_STORED.ON : TRIAL_STORED.OFF);
    const query = new URLSearchParams(location.search);
    query.delete(SUPABASE_TRIAL_PARAMETER);
    const rest = query.toString();
    history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash);
  } catch {
    // Blocked storage or address changes: the phone stays on the sign-in it had.
  }
}

/** This phone's stored ?signin= choice, or null when it never made one (or storage is blocked). */
function storedChoice() {
  try {
    return localStorage.getItem(SUPABASE_TRIAL_KEY);
  } catch {
    return null;
  }
}

/** True when this phone signs in through Supabase: everyone's setting, unless ?signin= chose. */
export function usesSupabase() {
  const choice = storedChoice();
  if (choice === TRIAL_STORED.OFF) return false;
  return SUPABASE_SIGN_IN_FOR_EVERYONE || choice === TRIAL_STORED.ON;
}
