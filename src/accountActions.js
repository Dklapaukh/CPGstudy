/*
 * What Settings > Account does (F23): change the name (SK-CX) and the password, download everything the app holds about
 * the person, and delete their account. Each says how it went in its own line on the screen.
 * Depends on state.js, supabaseAuth.js, supabaseData.js, accountForms.js, myData.js, downloadPage.js,
 * skillsLogState.js, mentorEvents.js, pushSetup.js, noticeState.js, navigation.js and constants.js.
 */
import { state, saveSession } from './state.js';
import { changePassword, savedAuthSession } from './supabaseAuth.js';
import {
  loadEntries,
  loadProfileName,
  saveProfileName,
  readAllRows,
  callDatabaseFunction,
  DatabaseRefusedError,
} from './supabaseData.js';
import { newPasswordProblem, authErrorMessage } from './accountForms.js';
import { nameProblem, joinName } from './fullName.js';
import { typedName } from './views/nameFields.js';
import { putNameAskAway } from './nameAsk.js';
import { renderList } from './views/listView.js';
import { myDataHtml } from './myData.js';
import { downloadPage } from './downloadPage.js';
import { listedSkill } from './skillsLogState.js';
import { readMentorLinks } from './mentorEvents.js';
import { unsubscribeThisBrowser } from './pushSetup.js';
import { forgetOtherPhones } from './noticeState.js';
import { leaveDeletedAccount } from './navigation.js';
import { todayDate } from './mentoring/items.js';
import { MESSAGES, ACCOUNT_MESSAGES, DELETE_WORD } from './constants.js';

const byId = (id) => document.getElementById(id);

/** Says how it went under the button, if Settings is still showing. */
function say(id, text) {
  const line = byId(id);
  if (line) line.textContent = text;
}

/** Runs `work` with its button off, so a second tap does nothing. */
async function whileBusy(buttonId, work) {
  const button = byId(buttonId);
  if (button.disabled) return;
  button.disabled = true;
  try {
    await work();
  } finally {
    button.disabled = false;
  }
}

/** Your name: first and last, as everyone who sees you in the app sees it (SK-CX). */
async function submitNameChange() {
  const line = 'change-name-message';
  const typed = typedName('change');
  const problem = nameProblem(typed);
  if (problem) {
    say(line, problem);
    return;
  }
  const me = state.trackerKey;
  await whileBusy('change-name-button', async () => {
    say(line, 'Saving…');
    try {
      await saveProfileName(joinName(typed), me);
    } catch (error) {
      say(
        line,
        error instanceof DatabaseRefusedError ? MESSAGES.GENERIC_ERROR : MESSAGES.NO_SIGNAL,
      );
      return;
    }
    if (state.trackerKey !== me) return;
    state.label = joinName(typed);
    saveSession();
    say(line, 'Name saved.');
  });
}

/** Change password: the one now is checked first, so an unlocked phone is not enough. */
async function submitPasswordChange() {
  const [now, next] = [byId('current-password').value, byId('new-password').value];
  const line = 'change-password-message';
  const problem = newPasswordProblem(now, next);
  if (problem) {
    say(line, problem);
    return;
  }
  await whileBusy('change-password-button', async () => {
    say(line, ACCOUNT_MESSAGES.CHANGING);
    try {
      const result = await changePassword(savedAuthSession().email, now, next);
      if (result.ok) {
        byId('change-password-form')?.reset();
        await forgetOtherPhones();
      }
      say(line, result.ok ? ACCOUNT_MESSAGES.CHANGED : passwordRefusal(result.error));
    } catch {
      say(line, MESSAGES.NO_SIGNAL);
    }
  });
}

/** Why the password was not changed; the wrong one now is said plainly. */
const passwordRefusal = (code) => {
  if (code === 'unsure') return ACCOUNT_MESSAGES.MAY_HAVE_CHANGED;
  return code === 'invalid_credentials' ? ACCOUNT_MESSAGES.WRONG_PASSWORD : authErrorMessage(code);
};

/** Reads everything the database holds about account `me`. Rejects unless all of it could be read. */
async function readMyData(me) {
  const read = (address) => readAllRows(address, me);
  const [
    name,
    saved,
    links,
    items,
    scenarios,
    sharedJobs,
    history,
    roles,
    phones,
    noticePhones,
    shifts,
    found,
    crew,
    runOffers,
  ] = await Promise.all([
    loadProfileName(me),
    loadEntries(0, me),
    readMentorLinks(),
    read('mentoring_items?select=*&order=created_at'),
    read(
      `custom_scenarios?select=scenario,suggested,status,created_at&author_id=eq.${me}&order=id`,
    ),
    read('shared_jobs?select=body,to_body,status,created_at,updated_at&order=created_at'),
    read(`history?select=entry_id,value,at&user_id=eq.${me}&order=at.desc,row_id`),
    read('roles?select=role&order=role'),
    read('push_subscriptions?select=created_at&order=created_at'),
    read('notice_phones?select=created_at&order=created_at'),
    read('shift_colours?select=shift,status&order=person'),
    read(`found_people?select=person&finder=eq.${me}&order=person`),
    callDatabaseFunction('crew_people', {}, me), // the names of those found
    callDatabaseFunction('my_run_offers', {}, me), // nobody can read that table itself (CS-I)
  ]);
  const spaces = links.map((link) => ({
    name: link.name || 'Someone',
    isMentor: link.relation === 'mentee',
    items: items.filter(({ mentor_id: mentor, mentee_id: mentee }) =>
      link.relation === 'mentee' ? mentee === link.person : mentor === link.person,
    ),
  }));
  return {
    account: { name, email: savedAuthSession()?.email || '' },
    entries: { ...saved, ...state.pendingChanges }, // edits still waiting to upload are theirs too
    spaces,
    scenarios,
    sharedJobs,
    runOffers,
    history,
    roles: roles.map(({ role }) => role),
    phones,
    noticePhones,
    shift: shifts.map(({ shift, status }) => `${shift}, ${status}`).join(),
    foundPeople: found.map(
      ({ person }) => crew.find((known) => known.person === person)?.name || 'Someone',
    ),
  };
}

/** Download my data: all of it, or a message; never a file with parts missing. */
async function downloadMyData() {
  const line = 'download-data-message';
  await whileBusy('download-data-button', async () => {
    say(line, ACCOUNT_MESSAGES.COLLECTING);
    try {
      const data = await readMyData(state.trackerKey);
      const page = myDataHtml(data, (id) => listedSkill(id)?.name || id);
      downloadPage(`My study data ${todayDate()}.html`, page);
      say(line, ACCOUNT_MESSAGES.DOWNLOADED);
    } catch (error) {
      console.warn('Download my data failed', error);
      say(line, ACCOUNT_MESSAGES.NOT_COLLECTED);
    }
  });
}

/** Delete my account, once the word is typed; then this phone forgets the account too. */
async function submitDeleteAccount() {
  const line = 'delete-account-message';
  if (byId('delete-account-word').value.trim().toUpperCase() !== DELETE_WORD) {
    say(line, ACCOUNT_MESSAGES.TYPE_WORD);
    return;
  }
  const me = state.trackerKey;
  await whileBusy('delete-account-button', async () => {
    say(line, ACCOUNT_MESSAGES.DELETING);
    try {
      await callDatabaseFunction('delete_my_account', {}, me);
    } catch (error) {
      const isRefused = error instanceof DatabaseRefusedError;
      say(line, isRefused ? ACCOUNT_MESSAGES.NOT_DELETED : MESSAGES.NO_SIGNAL);
      return;
    }
    await unsubscribeThisBrowser().catch(() => {}); // the database has already forgotten the phone
    leaveDeletedAccount(ACCOUNT_MESSAGES.DELETED);
  });
}

export const accountSettingsClicks = {
  'account-download': downloadMyData,
  'name-ask-later': () => {
    putNameAskAway();
    renderList();
  },
};
export const accountSettingsForms = {
  'change-name-form': submitNameChange,
  'change-password-form': submitPasswordChange,
  'delete-account-form': submitDeleteAccount,
};
