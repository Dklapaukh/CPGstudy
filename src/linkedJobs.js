/*
 * Jobs that stay linked once the other person has added theirs (feature 30, SK-BX,
 * docs/skills-log.md): whether two people's entries still say the same, what differs in words, and
 * which skills a supervisor's own entry confirms. Only the facts of the job are compared: when,
 * where, who, each skill's people and results, and the medicines. Notes, guidelines, what to learn
 * and the crew position are each person's own. Both entries are as the same person keeps them (sharedJobs.js,
 * copyFor). Pure functions, tested in tests/linkedJobs.test.js.
 * Depends on skillPeople.js, skillsLog.js and sharedJobs.js.
 */
import { ME, peopleForForm } from './skillPeople.js';
import { skillKey } from './skillsLog.js';
import { copyFor } from './sharedJobs.js';

const MINUTE_MS = 60 * 1000;

/** A medicine's identity in a job: the drug and what it was given for. */
const medicineKey = ({ medicineId, medicine, indication }) =>
  JSON.stringify([medicineId || medicine.trim().toLowerCase(), indication || '']);

/** Who did, supervised and witnessed a skill and how it went, as text to compare. */
const peopleText = ({ doers, witnesses }) =>
  JSON.stringify([
    doers.map(({ who, by, attempts, success }) => [who, by, attempts, success].join('|')).sort(),
    [...witnesses].sort(),
  ]);

/** The facts of an entry: { at, setting, people (ids), skills and meds as Maps by their keys }. */
function factsOf(record) {
  const { people, skills } = peopleForForm(record);
  return {
    at: Math.floor(record.at / MINUTE_MS),
    setting: record.setting || '',
    people: people
      .map(({ id }) => id)
      .sort()
      .join(),
    skills: new Map(skills.map((skill) => [skillKey(skill), skill])),
    meds: new Map((record.meds || []).map((medicine) => [medicineKey(medicine), medicine])),
  };
}

/** What `theirs` has that `mine` doesn't, by key. */
const missingFrom = (mine, theirs) =>
  [...theirs].filter(([key]) => !mine.has(key)).map(([, item]) => item);

/**
 * How `theirs` differs from `mine`: { added, takenOff, changed }, each a list of names. All
 * empty when they say the same. `skillName` names a skill.
 */
export function differences(mine, theirs, skillName) {
  const [here, there] = [factsOf(mine), factsOf(theirs)];
  const names = (from, to) => [
    ...missingFrom(from.skills, to.skills).map(skillName),
    ...missingFrom(from.meds, to.meds).map(({ medicine }) => medicine),
  ];
  const changedSkills = [...there.skills]
    .filter(([key, skill]) => {
      const own = here.skills.get(key);
      return own && peopleText(own) !== peopleText(skill);
    })
    .map(([, skill]) => skillName(skill));
  return {
    added: names(here, there),
    takenOff: names(there, here),
    changed: [
      ...changedSkills,
      ...(here.at === there.at ? [] : ['the time']),
      ...(here.setting === there.setting ? [] : ['the setting']),
      ...(here.people === there.people ? [] : ['who was there']),
    ],
  };
}

/** True when two entries of one job say the same. */
export const isSameJob = (mine, theirs) =>
  Object.values(differences(mine, theirs, skillKey)).every((names) => names.length === 0);

/** The differences as a line: "Added: Adrenaline. Changed: IV cannulation, the time." */
export const differencesInWords = ({ added, takenOff, changed }) =>
  [
    ['Added', added],
    ['Taken off', takenOff],
    ['Changed', changed],
  ]
    .filter(([, names]) => names.length)
    .map(([label, names]) => `${label}: ${names.join(', ')}.`)
    .join(' ');

/**
 * Your version of a linked job as `other` keeps it, to compare with theirs: its facts only. Your
 * notes, quotes, debrief, guidelines and what you want to learn never go to them (SK-CM). The database
 * keeps to the same (private.job_facts in supabase/schema.sql).
 */
export function factsFor(record, me, other) {
  const { v, type, at, setting, people, skills, meds } = copyFor(record, me, other);
  return {
    v,
    type,
    at,
    ...(setting === undefined ? {} : { setting }),
    people,
    skills: skills.map((skill) => ({ ...skill, complication: '' })),
    meds: meds.map((medicine) => {
      const { note, ...rest } = medicine; // eslint-disable-line no-unused-vars -- theirs alone
      return rest;
    }),
    guidelines: [],
  };
}

/**
 * The draft's people, skills and medicines brought in line with `theirs` (an entry's record): their
 * facts, your own notes on each. Returns { at, setting, people, skills, meds } for the draft.
 */
export function withTheirFacts(draft, theirs) {
  const { people, skills } = peopleForForm(theirs);
  const ownPerson = (id) => draft.people.find((person) => person.id === id);
  const ownSkills = new Map(draft.skills.map((skill) => [skillKey(skill), skill]));
  const ownMeds = new Map(draft.meds.map((medicine) => [medicineKey(medicine), medicine]));
  return {
    at: theirs.at,
    setting: theirs.setting || '',
    people: people.map(({ id, name }) => ownPerson(id) || { id, name }),
    skills: skills.map((skill) => {
      const own = ownSkills.get(skillKey(skill));
      return { ...skill, complication: own ? own.complication : skill.complication };
    }),
    meds: (theirs.meds || []).map((medicine) => ownMeds.get(medicineKey(medicine)) || medicine),
  };
}

/** The skills of `record` you did supervised by `person` (an id). */
export const supervisedBy = (record, person) =>
  peopleForForm(record).skills.filter((skill) =>
    skill.doers.some((doer) => doer.who === ME && doer.by === person),
  );

/**
 * Those of them that `theirs`, the supervisor's own version, says the same of: adding the job is
 * the supervisor confirming what they supervised, for as long as both say so.
 */
export function confirmedSkills(record, theirs, person) {
  const vouched = new Map(supervisedBy(theirs, person).map((skill) => [skillKey(skill), skill]));
  const mineIn = (skill) => skill.doers.find((doer) => doer.who === ME);
  return supervisedBy(record, person).filter((skill) => {
    const same = vouched.get(skillKey(skill));
    if (!same) return false;
    const [mine, said] = [mineIn(skill), mineIn(same)];
    return mine.attempts === said.attempts && mine.success === said.success;
  });
}
