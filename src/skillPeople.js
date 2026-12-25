/*
 * Who did each skill on a Job or in a Simulation, who supervised them and who witnessed it (feature 30, SK-AW, SK-BI,
 * docs/skills-log.md). While in the form a skill has
 *   doers: [{ who, by, attempts, success }]  one per person who did it; `by` is their one
 *                                            supervisor, or '' when not supervised
 *   witnesses: [who]
 * where `who` is ME or a person's id. A saved entry keeps them short, as places in its list of
 * people (0 is the entry's owner), so a long Job stays inside an entry's 5000 characters.
 * Each skill also keeps `by`, `level`, `attempts` and `success` as its owner sees it, which the
 * tracker counts. Pure functions, tested in tests/skillPeople.test.js. Depends on constants.js.
 */
import {
  ENTRY_TYPE,
  SUPERVISED_LEVEL,
  SUPERVISOR_LEVEL,
  WITNESSED_LEVEL,
  MAX_SKILL_ATTEMPTS,
} from './constants.js';

/** True for the entry types that can have others on them: a verbal scenario is only talked through. */
export const canHavePeople = (type) => type === ENTRY_TYPE.JOB || type === ENTRY_TYPE.SIMULATION;

export const ME = 'me';
// Someone on the Job without an account is kept by name alone, never offered a copy.
const NAME_ONLY_PREFIX = 'name:';
// The unnamed other person of an entry saved before people were listed.
const CREWMATE = { id: `${NAME_ONLY_PREFIX}crewmate`, name: 'Crewmate' };
const MAX_NAME_LETTERS = 60;
const MAX_PEOPLE = 8;
const NO_SUPERVISOR = -1;

/** What a person's select holds: not involved, did it (`did:<id>` supervised), or witnessed. */
export const PART = { NONE: '', DID: 'did', WITNESSED: 'witnessed' };

/** A person known by name only, as an entry keeps them. */
export const namedPerson = (name) => {
  const short = String(name).trim().slice(0, MAX_NAME_LETTERS);
  return { id: `${NAME_ONLY_PREFIX}${short.toLowerCase()}`, name: short };
};

/** True for someone with an account, who can be offered their copy. */
export const hasAccount = (person) => !person.id.startsWith(NAME_ONLY_PREFIX);

/** A person as an entry keeps them, checked: { id, name, from?, first? }, or null. */
export function personOf(value) {
  if (!value || typeof value.id !== 'string' || !value.id || value.id === ME) return null;
  return {
    id: value.id,
    name: String(value.name || '').slice(0, MAX_NAME_LETTERS),
    ...(value.from === true ? { from: true } : {}), // they logged the job; this is their copy
    ...(value.first === true ? { first: true } : {}), // offered before several could be
  };
}

/** A list of people, checked, each once; `partner` is the one person an older entry kept. */
export function peopleFrom(people, partner) {
  const list = Array.isArray(people) ? people : partner ? [{ ...partner, first: true }] : [];
  const checked = list.map(personOf).filter(Boolean);
  return checked
    .filter((person, index) => checked.findIndex((other) => other.id === person.id) === index)
    .slice(0, MAX_PEOPLE);
}

/* ---------- One skill ---------- */

/** One person's doing of a skill: a success at the first attempt until changed. */
export const newDoer = (who, by = '') => ({ who, by, attempts: 1, success: true });

/** Leaves those `who` supervised with no supervisor. */
function endSupervising(item, who) {
  item.doers.forEach((doer) => {
    if (doer.by === who) doer.by = '';
  });
}

/** What `who` did for a skill, as the value of their select (see PART). */
export function partOf(item, who) {
  const doer = item.doers.find((candidate) => candidate.who === who);
  if (doer) return doer.by ? `${PART.DID}:${doer.by}` : PART.DID;
  return item.witnesses.includes(who) ? PART.WITNESSED : PART.NONE;
}

/**
 * Sets what `who` did for a skill, keeping their attempts when they still did it. Whoever is
 * named as supervisor becomes just that, not a doer or a witness as well (SK-BN), unless a third
 * person supervised their own go at it. The later choice stands, so two never supervise each other.
 */
export function setPart(item, who, part) {
  const before = item.doers.find((doer) => doer.who === who);
  const did = part === PART.DID || part.startsWith(`${PART.DID}:`);
  item.witnesses = item.witnesses.filter((witness) => witness !== who);
  if (part === PART.WITNESSED) {
    item.witnesses.push(who);
    endSupervising(item, who);
  }
  if (!did) {
    item.doers = item.doers.filter((doer) => doer.who !== who);
    return;
  }
  const by = part.slice(PART.DID.length + 1);
  item.witnesses = item.witnesses.filter((witness) => witness !== by);
  item.doers = item.doers.filter((doer) => doer.who !== by || (doer.by && doer.by !== who));
  if (before) before.by = by;
  else item.doers.push(newDoer(who, by));
}

/** Takes a person off a skill: what they did, and their supervising. A skill left to nobody is yours. */
export function dropPerson(item, who) {
  setPart(item, who, PART.NONE);
  endSupervising(item, who);
  if (!item.doers.length && !item.witnesses.length) item.doers = [newDoer(ME)];
}

/**
 * How a skill counts for you: { by, level, attempts, success }. Yours when you did it (supervised
 * or not); else the other person's, with you supervising, witnessing, or not involved (no level).
 */
export function yourView({ doers, witnesses }) {
  const view = (doer, by, level) => ({
    by,
    level,
    attempts: doer ? doer.attempts : 0,
    success: Boolean(doer && doer.success),
  });
  const mine = doers.find((doer) => doer.who === ME);
  if (mine) return view(mine, ME, mine.by ? SUPERVISED_LEVEL : '');
  const supervised = doers.find((doer) => doer.by === ME);
  if (supervised) return view(supervised, 'other', SUPERVISOR_LEVEL);
  return view(doers[0], 'other', witnesses.includes(ME) ? WITNESSED_LEVEL : '');
}

/** The same skill's people under other names: `rename` gives each one's new id, '' to leave out. */
export function renamePeople({ doers, witnesses }, rename) {
  return {
    doers: doers
      .map((doer) => ({ ...doer, who: rename(doer.who), by: doer.by ? rename(doer.by) : '' }))
      .filter((doer) => doer.who),
    witnesses: witnesses.map(rename).filter(Boolean),
  };
}

/** The skills, of those with doers, that you supervised someone doing. */
export const supervisedByYou = (skills) =>
  skills.filter((skill) => skill.doers.some((doer) => doer.by === ME));

/** " (2 attempts, not successful)" for anything but one good attempt, else ''. */
function resultInWords({ attempts, success }) {
  const parts = [attempts > 1 ? `${attempts} attempts` : '', success ? '' : 'not successful'];
  const said = parts.filter(Boolean).join(', ');
  return said ? ` (${said})` : '';
}

/**
 * Who did a skill in words, for the "Entry saved" screen (SK-BV): "You did it, supervised by Dana".
 * `nameOf` gives a person's name by id; you are "You", or "you" inside a sentence.
 */
export function partsInWords({ doers, witnesses }, nameOf) {
  const starts = (who) => (who === ME ? 'You' : nameOf(who));
  const inside = (who) => (who === ME ? 'you' : nameOf(who));
  return [
    ...doers.map((doer) => {
      const by = doer.by ? `, supervised by ${inside(doer.by)}` : '';
      return `${starts(doer.who)} did it${by}${resultInWords(doer)}`;
    }),
    ...witnesses.map((who) => `${starts(who)} witnessed it`),
  ].join('. ');
}

/* ---------- Saved entries ---------- */

/** A skill's people as an entry keeps them: places in [you, ...people]. */
export function packPeople({ doers, witnesses }, people) {
  const places = [ME, ...people.map((person) => person.id)];
  return {
    doers: doers.map((doer) => [
      places.indexOf(doer.who),
      doer.by ? places.indexOf(doer.by) : NO_SUPERVISOR,
      doer.attempts,
      doer.success ? 1 : 0,
    ]),
    ...(witnesses.length ? { witnesses: witnesses.map((who) => places.indexOf(who)) } : {}),
  };
}

/** Attempts as a whole number the form allows. */
const wholeAttempts = (value) => {
  const attempts = Math.round(Number(value));
  return Number.isFinite(attempts) ? Math.min(MAX_SKILL_ATTEMPTS, Math.max(1, attempts)) : 1;
};

/** A kept skill's people read back, checked, as it may have been written by someone else's app. */
function unpackPeople(skill, people) {
  const places = [ME, ...people.map((person) => person.id)];
  const doers = skill.doers
    .filter((kept) => Array.isArray(kept) && places[kept[0]])
    .map(([who, by, attempts, success]) => ({
      who: places[who],
      by: by !== who && places[by] ? places[by] : '',
      attempts: wholeAttempts(attempts),
      success: Boolean(success),
    }));
  const witnesses = (Array.isArray(skill.witnesses) ? skill.witnesses : [])
    .map((place) => places[place])
    .filter((who) => who && !doers.some((doer) => doer.who === who));
  return { doers, witnesses };
}

// The steps of a skill you did that meant someone was supervising (SK-W).
const SUPERVISED_STEPS = [SUPERVISED_LEVEL, 'help'];
const WATCHING_STEPS = [SUPERVISOR_LEVEL, WITNESSED_LEVEL];

/** The people of a skill saved with only `by` and `level`; the other person is `other`. */
export function peopleOfOlderSkill(skill, other) {
  const { by, level } = skill;
  const attempts = wholeAttempts(skill.attempts);
  const doer = (who, supervisor) => ({
    who,
    by: supervisor,
    attempts,
    success: Boolean(skill.success),
  });
  if (by === 'other' || (by === undefined && WATCHING_STEPS.includes(level))) {
    return {
      doers: [doer(other, level === SUPERVISOR_LEVEL ? ME : '')],
      witnesses: level === WITNESSED_LEVEL ? [ME] : [],
    };
  }
  return { doers: [doer(ME, SUPERVISED_STEPS.includes(level) ? other : '')], witnesses: [] };
}

/**
 * A saved entry's people and skills ready for the form: { people, skills }, each skill with its
 * doers and witnesses. An older entry that needs a second person but names none gets "Crewmate".
 */
export function peopleForForm(record) {
  const people = peopleFrom(record.people, record.partner);
  const other = people[0] || CREWMATE;
  const skills = record.skills.map((skill) => ({
    ...skill,
    ...(Array.isArray(skill.doers)
      ? unpackPeople(skill, people)
      : peopleOfOlderSkill(skill, other.id)),
  }));
  const needsCrewmate =
    !people.length &&
    skills.some(({ doers }) => doers.some((doer) => doer.who === other.id || doer.by === other.id));
  return { people: needsCrewmate ? [CREWMATE] : people, skills };
}
