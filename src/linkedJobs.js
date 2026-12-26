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
const SAME_AGAIN = '\u0000'; // between a key and which of several alike it is: nobody types it

/** A medicine's identity in a job: the drug and what it was given for. */
const medicineKey = ({ medicineId, medicine, indication }) =>
  JSON.stringify([medicineId || medicine.trim().toLowerCase(), indication || '']);

/** Who did, supervised and witnessed a skill and how it went, as text to compare. */
const peopleText = ({ doers, witnesses }) =>
  JSON.stringify([
    doers.map(({ who, by, attempts, success }) => [who, by, attempts, success].join('|')).sort(),
    [...witnesses].sort(),
  ]);

/** `list` as a Map by `keyOf`; a second one alike is an item of its own, so none is lost. */
function mapBy(list, keyOf) {
  const map = new Map();
  (list || []).forEach((item) => {
    const key = keyOf(item);
    let name = key;
    for (let count = 2; map.has(name); count += 1) name = key + SAME_AGAIN + count;
    map.set(name, item);
  });
  return map;
}

/** What someone typed as its lines, blank ones left out, told apart when the same is there twice. */
const linesOf = (text) => [
  ...mapBy(
    String(text || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    (line) => line,
  ).keys(),
];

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
        linesOf(text).map((line) => `${heading} ${line}`),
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

/** Who did a skill with "me" as the account `me`, so it reads the same in both people's copies. */
const peopleTextAs = (me, { doers, witnesses }) => {
  const named = (who) => (who === ME ? me : who);
  return peopleText({
    doers: doers.map((doer) => ({ ...doer, who: named(doer.who), by: named(doer.by) })),
    witnesses: witnesses.map(named),
  });
};

/**
 * Everything a copy says, as codes, the same in either person's copy (`me` is whose it is). The database
 * keeps those of the version each last took in, or turned down, to tell what each has changed since (mergeTheirs).
 */
export function codesOf(record, me) {
  const parts = partsOf(record);
  const texts = [`at ${parts.at}`, `setting ${parts.setting}`, `people ${me}`];
  ['people', 'skills', 'meds', 'guidelines', 'quotes'].forEach((name) =>
    parts[name].forEach((item, key) => texts.push(`${name} ${key}`)),
  );
  ['notes', 'lesson', 'debrief'].forEach((name) =>
    parts[name].forEach((line) => texts.push(`${name} ${line}`)),
  );
  parts.skills.forEach((skill, key) =>
    texts.push(`did ${key} ${peopleTextAs(me, skill)}`, `note ${key} ${skill.complication || ''}`),
  );
  parts.meds.forEach((medicine, key) => texts.push(`note ${key} ${medicine.note || ''}`));
  return texts.map(codeOf);
}

/** Two notes on one thing as one, each part once, those of whoever logged the job first. */
function bothNotes(first, second) {
  const parts = [...first.split(NOTE_JOIN), ...second.split(NOTE_JOIN)];
  return [...new Set(parts.map((part) => part.trim()).filter(Boolean))].join(NOTE_JOIN);
}

/**
 * The entry `mine` with the other person's version `theirs` put into it, for the form: what they added is
 * added, what they took off or changed is too, and whatever I added or changed since stays. `before` are the
 * codes of the version of theirs last dealt with (codesOf), `me` my account and `isWriter` true when I logged
 * the job; `theirBefore` the codes of the version of mine they last dealt with: what they
 * changed knowing mine is the later word (`isMineSeen`: that was my newest). Else, where both changed one thing at once, whoever logged the job is right, so two
 * apps never go on asking each other. With `before` not known nothing is taken off, and what differs is theirs, to check.
 * Returns { record, isCut }: `isCut` when some of what they wrote did not fit.
 */
export function mergeTheirs(
  mine,
  theirs,
  { before = null, me, isWriter = false, theirBefore = null, isMineSeen = false },
) {
  const [here, there] = [partsOf(mine), partsOf(theirs)];
  const known = new Set(before || []);
  const wasThere = (text) => known.has(codeOf(text));
  const knownToThem = new Set(theirBefore || []);
  const theyKnew = (text) => knownToThem.has(codeOf(text));
  const isMineInTies = isWriter && !isMineSeen;
  let isCut = false;
  const noteCut = () => (isCut = true);

  /** Whether the value I have stays: theirs is as it was, or both changed it and I logged the job. */
  const isMineKept = (label, own, other) =>
    own === other ||
    // (Changed and changed back, both have seen both: theirs when they had seen
    // my newest version, else whoever logged the job is right.)
    (wasThere(`${label} ${other}`) && (isMineInTies || !theyKnew(`${label} ${own}`))) ||
    (Boolean(before) && !theyKnew(`${label} ${own}`) && !wasThere(`${label} ${own}`) && isWriter);
  /** True for a skill or medicine I have changed since: it stays even when they took theirs off. */
  const isChangedSince = (key, item) =>
    (item.doers && !wasThere(`did ${key} ${peopleTextAs(me, item)}`)) ||
    (item.medicine || item.doers
      ? !wasThere(`note ${key} ${item.complication ?? item.note ?? ''}`)
      : false);

  /** Mine but for what they took off, then theirs but for what I took off: [[key, item]]. */
  const together = (name, own, other) => {
    const [ownKeys, otherKeys] = [own, other].map((list) => new Set(list.map(([key]) => key)));
    return [
      ...own.filter(
        ([key, item]) =>
          otherKeys.has(key) || !wasThere(`${name} ${key}`) || (item && isChangedSince(key, item)),
      ),
      ...other.filter(([key]) => !ownKeys.has(key) && !wasThere(`${name} ${key}`)),
    ];
  };
  const items = (name) =>
    together(name, [...here[name]], [...there[name]]).map(([key, item]) => ({ key, item }));
  /** Two notes on one thing: the one changed since, or both when both were and they fit. */
  const noteTogether = (key, own, other) => {
    if (own === other) return own;
    const wasMine = theyKnew(`note ${key} ${own}`);
    if (wasThere(`note ${key} ${other}`) && (isMineInTies || !wasMine)) return own;
    if (wasMine || wasThere(`note ${key} ${own}`)) return other;
    const both = isWriter ? bothNotes(own, other) : bothNotes(other, own);
    if (both.length <= MAX_SKILL_LOG_TEXT) return both;
    noteCut();
    return own;
  };
  /**
   * A text by its name: just as I typed it, blank lines too, but for the lines they took off, then the
   * lines they added, as many as an entry takes.
   */
  const linesTogether = (name, typed, own = here[name], other = there[name]) => {
    const asItems = (lines) => lines.map((line) => [line]);
    const keys = new Set(together(name, asItems(own), asItems(other)).map(([line]) => line));
    const ownKeys = new Set(own);
    let text = typed || '';
    if (own.some((line) => !keys.has(line))) {
      const place = linesOf(typed).values(); // the names of my lines, in their order
      text = text
        .split('\n')
        .filter((line) => !line.trim() || keys.has(place.next().value))
        .join('\n')
        .trim();
    }
    other
      .filter((line) => keys.has(line) && !ownKeys.has(line))
      .map((line) => line.split(SAME_AGAIN)[0])
      .forEach((line) => {
        const next = text ? `${text}\n${line}` : line;
        if (next.length > MAX_SKILL_LOG_NOTES) noteCut();
        else text = next;
      });
    return text;
  };

  const skills = items('skills').map(({ key }) => {
    const [own, other] = [here.skills.get(key), there.skills.get(key)];
    if (!own || !other) return own || (theirs.isWhole ? other : { ...other, complication: '' });
    const isOwn = isMineKept(`did ${key}`, peopleTextAs(me, own), peopleTextAs(me, other));
    const complication = theirs.isWhole
      ? noteTogether(key, own.complication || '', other.complication || '')
      : own.complication;
    return { ...(isOwn ? own : other), complication };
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
    at: isMineKept('at', here.at, there.at) ? mine.at : theirs.at,
    setting: isMineKept('setting', here.setting, there.setting) ? here.setting : there.setting,
    people: ordered,
    skills: skills.map((skill) => ({ ...skill, ...packPeople(skill, ordered) })),
    meds,
  };
  if (!theirs.isWhole) return { record, isCut };
  const quotes = items('quotes').map(({ item }) => item);
  if (quotes.length > MAX_ENTRY_QUOTES) noteCut();
  Object.assign(record, {
    notes: linesTogether('notes', mine.notes),
    lesson: linesTogether('lesson', mine.lesson),
    quotes: quotes.slice(0, MAX_ENTRY_QUOTES),
    guidelines: items('guidelines').map(({ item }) => item),
  });
  if (isDebriefShared(mine, theirs))
    record.debriefNotes = debriefTogether(mine, theirs, linesTogether);
  return { record, isCut };
}

/** Two debriefs under each heading either has, their lines put together by `linesTogether`. */
function debriefTogether(mine, theirs, linesTogether) {
  const textUnder = (record, heading) =>
    (record.debriefNotes || []).find((note) => note.heading === heading)?.text || '';
  const headings = [...(mine.debriefNotes || []), ...theirs.debriefNotes].map(
    (note) => note.heading,
  );
  return [...new Set(headings)]
    .map((heading) => {
      const lines = (record) => linesOf(textUnder(record, heading));
      const name = `debrief ${heading}`;
      const typed = textUnder(mine, heading);
      return { heading, text: linesTogether(name, typed, lines(mine), lines(theirs)) };
    })
    .filter(({ text }) => text);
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
