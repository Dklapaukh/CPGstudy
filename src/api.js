/*
 * Network requests: the Apps Script backend (passcodes) and a timed fetch shared with the
 * Supabase files (supabaseAuth.js, supabaseData.js). Depends on constants.js.
 */
import { BACKEND_URL, REQUEST_TIMEOUT_MS } from './constants.js';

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

/** Sends one request to the Apps Script backend and returns its JSON reply. Throws when offline. */
export async function sendRequest(body) {
  const response = await fetchWithTimeout(BACKEND_URL, {
    method: 'POST',
    // text/plain avoids a browser pre-check that Apps Script cannot answer.
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify(body),
  });
  return response.json();
}
