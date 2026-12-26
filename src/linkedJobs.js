/*
 * Jobs that stay linked once the other person has added theirs (feature 30, SK-BX, SK-CO,
 * docs/skills-log.md): one record both people add to, each keeping a copy. Whether two copies still say the
 * same, what differs in words, the other's change put together with this person's own, and which skills a
 * supervisor's copy confirms. Shared: when, where, who, each skill's people, results and note, the medicines and
 * their notes, the guidelines used, notes, quotes, the lesson and a shared debrief. Each person's own:
 * private notes, what to learn, the crew position and the patient. A copy from an app before SK-CO
 * (not `isWhole`) says nothing of what is written, so only its facts are looked at. Both copies are as the same person
 * keeps them (sharedJobs.js, copyFor). Pure functions, tested in tests/linkedJobs.test.js.
 * Depends on skillPeople.js, skillsLog.js and constants.js.
 */
import { ME, peopleForForm, packPeople } from './skillPeople.js';
import { skillKey } from './skillsLog.js';
import { MAX_SKILL_LOG_TEXT, MAX_SKILL_LOG_NOTES, MAX_ENTRY_QUOTES } from './constants.js';

const MINUTE_MS = 60 * 1000;
const NOTE_JOIN = '; ';

/** A medicine's identity in a job: the drug and what it was given for. */
const medicineKey = ({ medicineId, medicine, indication }) =>
  JSON.stringify([medicineId || medicine.trim().toLowerCase(), indication || '']);

/** Who did, supervised and witnessed a skill and how it went, as text to compare. */
const peopleText = ({ doers, witnesses }) =>
  JSON.stringify([
    doers.map(({ who, by, attempts, success }) => [who, by, attempts, success].join('|')).sort(),
    [...witnesses].sort(),
  ]);

/** What someone typed as its lines, each once, blank ones left out. */
const linesOf = (text) => [
  ...new Set(
    String(text || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
  ),
];

const mapBy = (list, keyOf) => new Map((list || []).map((item) => [keyOf(item), item]));

/** A copy's parts, each list a Map by what makes an item the same one. */
function partsOf(record) {
  const { people, skills } = peopleForForm(record);
  return {
    at: Math.floor(record.at / MINUTE_MS),
    setting: record.setting || '',
    people: mapBy(people, ({ id }) => id),
    skills: mapBy(skills, skillKey),
    meds: mapBy(record.meds, medicineKey),
    guidelines: mapBy(record.guidelines, ({ id }) => id),
    quotes: mapBy(record.quotes, ({ text }) => text),
    notes: linesOf(record.notes),
    lesson: linesOf(record.lesson),
    debrief: debriefLines(record),
  };
}

/** The lines of a debrief, each with its heading; none of one kept to its writer. */
const debriefLines = (record) =>
  record.debriefPrivate
    ? []
    : (record.debriefNotes || []).flatMap(({ heading, text }) =>
        linesOf(text).map((line) => JSON.stringify([heading, line])),
      );

const isSameSet = (one, other) => {
  const [first, second] = [new Set(one), new Set(other)];
  return first.size === second.size && [...first].every((item) => second.has(item));
};

/** True when the debriefs can be compared: neither is kept to its writer, and theirs has one. */
const isDebriefShared = (mine, theirs) => !mine.debriefPrivate && debriefLines(theirs).length > 0;

/** What `theirs` has that `mine` doesn't, by key. */
const missingFrom = (mine, theirs) =>
  [...theirs].filter(([key]) => !mine.has(key)).map(([, item]) => item);

/**
 * How `theirs` differs from `mine`: { added, takenOff, changed }, each a list of names. All
 * empty when they say the same. `skillName` names a skill.
 */
export function differences(mine, theirs, skillName, isWhole = theirs.isWhole) {
  const [here, there] = [partsOf(mine), partsOf(theirs)];
  const names = (from, to) => [
    ...missingFrom(from.skills, to.skills).map(skillName),
    ...missingFrom(from.meds, to.meds).map(({ medicine }) => medicine),
  ];
  const noteOf = (item) => (isWhole ? (item.complication ?? item.note) || '' : '');
  const changedSkills = [...there.skills]
    .filter(([key, skill]) => {
      const own = here.skills.get(key);
      return own && (peopleText(own) !== peopleText(skill) || noteOf(own) !== noteOf(skill));
    })
    .map(([, skill]) => skillName(skill));
  const changedMeds = [...there.meds]
    .filter(([key, item]) => here.meds.has(key) && noteOf(here.meds.get(key)) !== noteOf(item))
    .map(([, { medicine }]) => medicine);
  const written = [
    ['the notes', here.notes, there.notes],
    ['the memorable quotes', here.quotes.keys(), there.quotes.keys()],
    ['the team lesson', here.lesson, there.lesson],
    ['the guidelines used', here.guidelines.keys(), there.guidelines.keys()],
    ...(isDebriefShared(mine, theirs) ? [['the debrief', here.debrief, there.debrief]] : []),
  ];
  return {
    added: names(here, there),
    takenOff: names(there, here),
    changed: [
      ...changedSkills,
      ...changedMeds,
      ...(here.at === there.at ? [] : ['the time']),
      ...(here.setting === there.setting ? [] : ['the setting']),
      ...(isSameSet(here.people.keys(), there.people.keys()) ? [] : ['who was there']),
      ...(isWhole ? written : [])
        .filter(([, own, other]) => !isSameSet(own, other))
        .map(([label]) => label),
    ],
  };
}

/** True when two copies of one job say the same. */
export const isSameJob = (mine, theirs, isWhole) =>
  Object.values(differences(mine, theirs, skillKey, isWhole)).every((names) => names.length === 0);

/** The differences as a line: "Added: Adrenaline. Changed: IV cannulation, the notes." */
export const differencesInWords = ({ added, takenOff, changed }) =>
  [
    ['Added', added],
    ['Taken off', takenOff],
    ['Changed', changed],
  ]
    .filter(([, names]) => names.length)
    .map(([label, names]) => `${label}: ${names.join(', ')}.`)
    .join(' ');

/* ---------- Putting two people's changes together (SK-CO) ---------- */

/** A short code for a text (FNV-1a), so what was last taken in is kept small and never as words. */
function codeOf(text) {
  let hash = 0x811c9dc5;
  for (const letter of text) hash = Math.imul(hash ^ letter.codePointAt(0), 0x01000193) >>> 0;
  return hash.toString(36);
}

/**
 * Everything a copy says, as codes: kept when one is taken in, to tell later what each person has changed
 * since (mergeTheirs).
 */
export function codesOf(record) {
  const parts = partsOf(record);
  const texts = [`at ${parts.at}`, `setting ${parts.setting}`];
  ['people', 'skills', 'meds', 'guidelines', 'quotes'].forEach((name) =>
    parts[name].forEach((item, key) => texts.push(`${name} ${key}`)),
  );
  ['notes', 'lesson', 'debrief'].forEach((name) =>
    parts[name].forEach((line) => texts.push(`${name} ${line}`)),
  );
  parts.skills.forEach((skill, key) =>
    texts.push(`did ${key} ${peopleText(skill)}`, `note ${key} ${skill.complication || ''}`),
  );
  parts.meds.forEach((medicine, key) => texts.push(`note ${key} ${medicine.note || ''}`));
  return texts.map(codeOf);
}

/**
 * The entry `mine` with the other person's version `theirs` put into it, for the form: what they added is
 * added, what they took off or changed is too, and whatever I added or changed since stays. `before` are the
 * codes of the version of theirs I last took in (codesOf); with none known nothing is taken off.
 * Where both changed how a skill went, theirs is taken. Returns { record, isCut }: `isCut` when some of what
 * they wrote did not fit.
 */
export function mergeTheirs(mine, theirs, before = []) {
  const [here, there] = [partsOf(mine), partsOf(theirs)];
  const known = new Set(before);
  const wasThere = (text) => known.has(codeOf(text));
  let isCut = false;

  /** Mine but for what they took off, then theirs but for what I took off. */
  const together = (name, own, other) => [
    ...own.filter(([key]) => other.some(([same]) => same === key) || !wasThere(`${name} ${key}`)),
    ...other.filter(([key]) => !own.some(([same]) => same === key) && !wasThere(`${name} ${key}`)),
  ];
  const items = (name) =>
    together(name, [...here[name]], [...there[name]]).map(([key, item]) => ({ key, item }));
  /** One value of mine or theirs: whichever was changed since, theirs when both were. */
  const newer = (label, own, other) => (wasThere(`${label}${other}`) ? own : other);
  /** Two notes on one thing: the one changed since, or both when both were and they fit. */
  const noteTogether = (key, own, other) => {
    if (own === other || !other) return other || !wasThere(`note ${key} ${own}`) ? own : '';
    if (!own) return wasThere(`note ${key} ${other}`) ? '' : other;
    if (wasThere(`note ${key} ${other}`) || own.includes(other)) return own;
    if (wasThere(`note ${key} ${own}`) || other.includes(own)) return other;
    const both = own + NOTE_JOIN + other;
    if (both.length <= MAX_SKILL_LOG_TEXT) return both;
    isCut = true;
    return own;
  };
  const noteCut = () => (isCut = true);
  /** The lines of a text by its name; mine just as I typed it when nothing of theirs is new. */
  const linesTogether = (name) => {
    const asItems = (lines) => lines.map((line) => [line]);
    const lines = together(name, asItems(here[name]), asItems(there[name])).map(([line]) => line);
    return isSameSet(lines, here[name]) ? mine[name] || '' : fitted(lines, noteCut);
  };

  const skills = items('skills').map(({ key }) => {
    const [own, other] = [here.skills.get(key), there.skills.get(key)];
    if (!own || !other) return own || (theirs.isWhole ? other : { ...other, complication: '' });
    const isTheirs = newer(`did ${key} `, peopleText(own), peopleText(other)) === peopleText(other);
    const complication = theirs.isWhole
      ? noteTogether(key, own.complication || '', other.complication || '')
      : own.complication;
    return { ...(isTheirs ? other : own), complication };
  });
  const meds = items('meds').map(({ key }) => {
    const [own, other] = [here.meds.get(key), there.meds.get(key)];
    if (!own || !other || !theirs.isWhole) return own || other;
    return { ...own, note: noteTogether(key, own.note || '', other.note || '') };
  });
  // Nobody a skill still names is left off.
  const named = new Set(
    skills.flatMap(({ doers, witnesses }) => [
      ...witnesses,
      ...doers.flatMap(({ who, by }) => [who, by]),
    ]),
  );
  const kept = new Set(items('people').map(({ key }) => key));
  const people = [...new Map([...there.people, ...here.people]).values()].filter(
    ({ id }) => kept.has(id) || named.has(id),
  );
  // In my own order, so each keeps its place in the entry.
  const ordered = [
    ...[...here.people.values()].filter(({ id }) => people.some((person) => person.id === id)),
    ...people.filter(({ id }) => !here.people.has(id)).map(({ id, name }) => ({ id, name })),
  ];
  const record = {
    ...mine,
    at: newer('at ', here.at, there.at) === here.at ? mine.at : theirs.at,
    setting: newer('setting ', here.setting, there.setting),
    people: ordered,
    skills: skills.map((skill) => ({ ...skill, ...packPeople(skill, ordered) })),
    meds,
  };
  if (!theirs.isWhole) return { record, isCut };
  const quotes = items('quotes').map(({ item }) => item);
  if (quotes.length > MAX_ENTRY_QUOTES) isCut = true;
  Object.assign(record, {
    notes: linesTogether('notes'),
    lesson: linesTogether('lesson'),
    quotes: quotes.slice(0, MAX_ENTRY_QUOTES),
    guidelines: items('guidelines').map(({ item }) => item),
  });
  if (isDebriefShared(mine, theirs)) {
    const headings = [
      ...new Set([...(mine.debriefNotes || []), ...theirs.debriefNotes].map((n) => n.heading)),
    ];
    const under = (lines, heading) => lines.filter((line) => JSON.parse(line)[0] === heading);
    record.debriefNotes = headings
      .map((heading) => {
        const pairs = (lines) => under(lines, heading).map((line) => [line]);
        const lines = together('debrief', pairs(here.debrief), pairs(there.debrief));
        const words = lines.map(([line]) => JSON.parse(line)[1]);
        return { heading, text: fitted(words, noteCut) };
      })
      .filter(({ text: words }) => words);
  }
  return { record, isCut };
}

/** Lines as one text, as many whole ones as an entry's note takes; `onCut` is told when some do not fit. */
function fitted(lines, onCut) {
  let all = '';
  for (const line of lines) {
    const next = all ? `${all}\n${line}` : line;
    if (next.length > MAX_SKILL_LOG_NOTES) onCut();
    else all = next;
  }
  return all;
}

/* ---------- Confirming ---------- */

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
