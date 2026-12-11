/*
 * Gets a new Claude session ready to work, run by the SessionStart hook in .claude/settings.json:
 * installs packages when they are missing or out of date, switches to `dev` and brings it up to
 * date with `origin/dev` and `origin/main` (CLAUDE.md: every session starts this way). Work in
 * progress is never touched: with uncommitted changes or a feature branch checked out it only
 * reports. Its output is shown to Claude; it always exits 0 so a failure never blocks a session.
 * Depends on git and npm being on the path.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WORK_BRANCH = 'dev';
const LIVE_BRANCH = 'main';
// Enough history to merge `main` into `dev` in a shallow clone without downloading all of it.
const SHALLOW_FETCH_DEPTH = 50;
const LOCK_FILE = 'package-lock.json';
// npm writes this copy of the lock file at each install, so it is older when the lock changed.
const INSTALLED_LOCK_FILE = 'node_modules/.package-lock.json';

/**
 * Decides what the session start does, from the checkout's state. Pure, so it is tested.
 * Takes { branch, clean, installNeeded }; returns { install, switchToDev, update, note }.
 */
export function planSessionStart({ branch, clean, installNeeded }) {
  const plan = { install: installNeeded, switchToDev: false, update: false, note: '' };
  if (!clean) {
    plan.note = `Uncommitted changes on ${branch}: left as they are, ${WORK_BRANCH} not updated.`;
  } else if (branch !== WORK_BRANCH && branch !== LIVE_BRANCH && branch !== 'HEAD') {
    plan.note = `On branch ${branch}: left as it is, ${WORK_BRANCH} not updated.`;
  } else {
    plan.switchToDev = branch !== WORK_BRANCH;
    plan.update = true;
  }
  return plan;
}

/** Runs git with the given arguments and returns its trimmed output; throws on failure. */
function git(...gitArguments) {
  return execFileSync('git', gitArguments, { encoding: 'utf8', stdio: 'pipe' }).trim();
}

/** True when node_modules is missing or older than the committed lock file. */
function packagesOutOfDate() {
  if (!existsSync(INSTALLED_LOCK_FILE)) return true;
  return statSync(LOCK_FILE).mtimeMs > statSync(INSTALLED_LOCK_FILE).mtimeMs;
}

/** Fetches `dev` and `main` (only recent history in a shallow clone) into origin/*. */
function fetchBranches() {
  const shallow = git('rev-parse', '--is-shallow-repository') === 'true';
  const depth = shallow ? [`--depth=${SHALLOW_FETCH_DEPTH}`] : [];
  const refspecs = [WORK_BRANCH, LIVE_BRANCH].map(
    (name) => `+refs/heads/${name}:refs/remotes/origin/${name}`,
  );
  git('fetch', '--quiet', ...depth, 'origin', ...refspecs);
}

/** Checks out `dev`, creating it from origin/dev in a clone that only had `main`. */
function switchToWorkBranch() {
  const hasLocalBranch = git('branch', '--list', WORK_BRANCH) !== '';
  // A single-branch clone does not create `dev` by name, so it is made from origin/dev.
  const from = hasLocalBranch ? [] : ['-b', WORK_BRANCH, `origin/${WORK_BRANCH}`];
  git('checkout', '--quiet', ...(hasLocalBranch ? [WORK_BRANCH] : from));
}

/** Merges one remote branch into the current one; on a conflict undoes the merge and says so. */
function mergeOrReport(remoteBranch) {
  try {
    git('merge', '--no-edit', '--quiet', remoteBranch);
    return '';
  } catch (error) {
    // Undo a half-done merge so the session starts clean; it may fail when nothing was started.
    try {
      git('merge', '--abort');
    } catch {
      // Nothing to abort: the merge stopped before changing anything (for example no git name).
    }
    return `Merging ${remoteBranch} failed, merge it by hand: ${error.message.split('\n')[0]}`;
  }
}

/** Switches to `dev` and merges `origin/dev` then `origin/main`; returns the report lines. */
function updateWorkBranch(plan) {
  fetchBranches();
  if (plan.switchToDev) switchToWorkBranch();
  const problems = [`origin/${WORK_BRANCH}`, `origin/${LIVE_BRANCH}`]
    .map(mergeOrReport)
    .filter(Boolean);
  return problems.length ? problems : [`On ${WORK_BRANCH}, up to date with ${LIVE_BRANCH}.`];
}

/** Gets the session ready and prints what was done; never throws. */
function main() {
  const report = [];
  // The hook may start anywhere; the repo root is the folder above scripts/.
  process.chdir(dirname(dirname(fileURLToPath(import.meta.url))));
  try {
    const plan = planSessionStart({
      branch: git('rev-parse', '--abbrev-ref', 'HEAD'),
      clean: git('status', '--porcelain') === '',
      installNeeded: packagesOutOfDate(),
    });
    if (plan.install) {
      execFileSync('npm', ['ci', '--silent'], {
        stdio: 'pipe',
        shell: process.platform === 'win32',
      });
      report.push('Packages installed (npm ci).');
    }
    report.push(...(plan.update ? updateWorkBranch(plan) : [plan.note]));
  } catch (error) {
    report.push(`Session set-up stopped, do it by hand: ${error.message.split('\n')[0]}`);
  }
  console.log(`Session start: ${report.join(' ')}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
