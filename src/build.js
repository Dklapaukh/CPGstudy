/*
 * Which published build of the app this is (F8). '' in the repository: scripts/build-site.js writes
 * the real number, worked out from the published files, into the copy it publishes. The app asks for
 * an update when the published build is a different one (updateState.js). Depends on nothing.
 */
export const BUILD = '';
