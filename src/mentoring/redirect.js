/*
 * mentoring.html was the mentoring space's own page until it became a screen of the app (MS-AH,
 * docs/mentoring.md). This sends its old links and saved addresses on: mentoring.html#goals opens
 * ./#mentoring/goals. Depends on nothing, so the old page needs only this file.
 */

/**
 * Where an old address leads. `search` and `hash` are the old page's own; anything in `search` is
 * kept, so a Google sign-in that was coming back to the old page still finishes.
 */
export function appAddress(search, hash) {
  const section = hash.replace(/^#/, '');
  const isOverview = !section || section === 'overview';
  return `./${search}#mentoring${isOverview ? '' : `/${section}`}`;
}

// Replaced, not followed, so the phone's Back does not return here.
location.replace(appAddress(location.search, location.hash));
