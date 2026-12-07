/*
 * A timed fetch shared by the Supabase files (supabaseAuth.js, supabaseData.js).
 * Depends on constants.js.
 */
import { REQUEST_TIMEOUT_MS } from './constants.js';

/** fetch, given up after REQUEST_TIMEOUT_MS. Throws on network failure or timeout. */
export async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}
