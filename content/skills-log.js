/*
 * The skills log's editable lists (feature 30, docs/skills-log.md): the skills and techniques a learner can log
 * and the tracker's nudge periods. Kept as content, not code, so the editor page can change them
 * later (SK-N, SK-O; plan 8.5). Each skill is { id, name, guideline, group, level }:
 *   id         never changes once used (saved entries point at it)
 *   guideline  the CPG it links to ('' when no one guideline covers it)
 *   group      one of skillGroups: the heading and icon it is shown under when choosing
 *   level      the lowest practice level in 1.1 that may do it ('all' for every level)
 *   situational  true when its guideline only calls for it in some cases: left out when a verbal
 *              scenario fills in an entry, for the learner to add (SK-AU)
 *   picture    true when it has a picture, icons/skills/<id>.png (SK-AX)
 * A skill's suggested practice target (SK-Z) is in practiceTargets below, in months.
 * The 1.1 rows come first, then everyday skills every level does (SK-O), then techniques the
 * guidelines describe (SK-AU).
 */
// The groups the skills are shown in when choosing (SK-T), in order.
export const skillGroups = [
  { id: 'airway', name: 'Airway and breathing' },
  { id: 'circulation', name: 'Circulation and access' },
  { id: 'cardiac', name: 'Cardiac' },
  { id: 'trauma', name: 'Trauma' },
  { id: 'pain', name: 'Pain and sedation' },
  { id: 'birth', name: 'Birth and newborn' },
  { id: 'medical', name: 'Medical and assessment' },
];

export const skillsList = [
  // Interventions in the 1.1 practice-level table.
  {
    id: 'laryngoscopy',
    name: 'Laryngoscopy (airway obstruction)',
    guideline: 'cpg-2-3',
    group: 'airway',
    level: 'all',
    picture: true,
  },
  { id: 'peep', name: 'PEEP', guideline: 'cpg-1-16', group: 'airway', level: 'all', picture: true },
  {
    id: 'sga',
    name: 'Supraglottic airway (SGA)',
    guideline: 'cpg-9-2',
    group: 'airway',
    level: 'all',
    picture: true,
  },
  {
    id: 'cpap',
    name: 'CPAP',
    guideline: 'cpg-2-5',
    group: 'airway',
    level: 'Paramedic',
    picture: true,
  },
  {
    id: 'io',
    name: 'IO access',
    guideline: 'cpg-3-14',
    group: 'circulation',
    level: 'Paramedic',
    picture: true,
  },
  {
    id: 'iv',
    name: 'IV cannulation',
    guideline: '',
    group: 'circulation',
    level: 'Paramedic',
    picture: true,
  },
  {
    id: 'defib',
    name: 'Manual defibrillation',
    guideline: 'cpg-3-14',
    group: 'cardiac',
    level: 'Paramedic',
  },
  {
    id: 'cardioversion',
    name: 'Synchronised cardioversion',
    guideline: 'cpg-3-11',
    group: 'cardiac',
    level: 'Paramedic',
  },
  {
    id: 'needle',
    name: 'Needle chest decompression',
    guideline: 'cpg-4-18',
    group: 'airway',
    level: 'ICP',
    picture: true,
  },
  {
    id: 'finger',
    name: 'Finger thoracostomy',
    guideline: 'cpg-4-18',
    group: 'airway',
    level: 'ICP',
    picture: true,
  },
  {
    id: 'cric',
    name: 'Cricothyroidotomy',
    guideline: 'cpg-9-2',
    group: 'airway',
    level: 'ICP',
    picture: true,
  },
  {
    id: 'ett',
    name: 'Endotracheal intubation',
    guideline: 'cpg-9-2',
    group: 'airway',
    level: 'ICP',
    picture: true,
  },
  { id: 'fascia', name: 'Fascia iliaca block', guideline: 'cpg-1-18', group: 'pain', level: 'ICP' },
  { id: 'pacing', name: 'Pacing', guideline: 'cpg-3-12', group: 'cardiac', level: 'ICP' },
  {
    id: 'dissociation',
    name: 'Procedural dissociation',
    guideline: 'cpg-1-27',
    group: 'pain',
    level: 'ICP',
  },
  { id: 'rsi', name: 'RSI', guideline: 'cpg-9-3', group: 'airway', level: 'CCP' },
  {
    id: 'ventilation',
    name: 'Mechanical ventilation',
    guideline: 'cpg-9-7',
    group: 'airway',
    level: 'CCP',
    picture: true,
  },
  // Everyday skills every level does.
  { id: 'cpr', name: 'CPR', guideline: 'cpg-3-14', group: 'cardiac', level: 'all' },
  {
    id: 'bvm',
    name: 'BVM ventilation',
    guideline: 'cpg-3-14',
    group: 'airway',
    level: 'all',
    picture: true,
  },
  // No one guideline covers these two, so logging one links none (SK-CV).
  {
    id: 'opa',
    name: 'Oropharyngeal airway (OPA)',
    guideline: '',
    group: 'airway',
    level: 'all',
    picture: true,
  },
  {
    id: 'npa',
    name: 'Nasopharyngeal airway (NPA)',
    guideline: '',
    group: 'airway',
    level: 'all',
    picture: true,
  },
  { id: 'ecg', name: '12-lead ECG', guideline: 'cpg-3-3', group: 'cardiac', level: 'all' },
  { id: 'splinting', name: 'Splinting', guideline: 'cpg-4-11', group: 'trauma', level: 'all' },
  {
    id: 'c-spine',
    name: 'Cervical spine immobilisation',
    guideline: 'cpg-4-17',
    group: 'trauma',
    level: 'all',
  },
  {
    id: 'haemorrhage',
    name: 'Haemorrhage control and tourniquet',
    guideline: 'cpg-4-23',
    group: 'circulation',
    level: 'all',
    picture: true,
  },
  { id: 'birth', name: 'Assisting a birth', guideline: 'cpg-8-6', group: 'birth', level: 'all' },
  {
    id: 'newborn',
    name: 'Newborn resuscitation',
    guideline: 'cpg-7-3',
    group: 'birth',
    level: 'all',
  },
  // Techniques the guidelines describe (SK-AU).
  {
    id: 'back-blows',
    name: 'Back blows and chest thrusts',
    guideline: 'cpg-2-3',
    group: 'airway',
    level: 'all',
  },
  {
    id: 'stoma',
    name: 'Tracheostomy and stoma care',
    guideline: 'cpg-2-8',
    group: 'airway',
    level: 'all',
    picture: true,
  },
  {
    id: 'two-person-bvm',
    name: 'Two-person BVM ventilation',
    guideline: 'cpg-12-10',
    group: 'airway',
    level: 'all',
    situational: true,
  },
  {
    id: 'chest-seal',
    name: 'Chest seal',
    guideline: 'cpg-4-23',
    group: 'airway',
    level: 'all',
    situational: true,
    picture: true,
  },
  {
    id: 'valsalva',
    name: 'Valsalva manoeuvre',
    guideline: 'cpg-3-9',
    group: 'cardiac',
    level: 'all',
  },
  {
    id: 'ap-pads',
    name: 'Anterior/posterior pad placement',
    guideline: 'cpg-3-14',
    group: 'cardiac',
    level: 'all',
    situational: true,
  },
  {
    id: 'dsd',
    name: 'Double sequential defibrillation (if trained)',
    guideline: 'cpg-3-14',
    group: 'cardiac',
    level: 'Paramedic',
    situational: true,
  },
  {
    id: 'v4r',
    name: 'V4R ECG',
    guideline: 'cpg-3-2',
    group: 'cardiac',
    level: 'all',
    situational: true,
  },
  {
    id: 'picc',
    name: 'Using a PICC line',
    guideline: 'cpg-12-11',
    group: 'circulation',
    level: 'Paramedic',
    situational: true,
    picture: true,
  },
  {
    id: 'wound-packing',
    name: 'Wound packing',
    guideline: 'cpg-4-23',
    group: 'trauma',
    level: 'all',
    situational: true,
  },
  {
    id: 'pelvic-splint',
    name: 'Pelvic splint',
    guideline: 'cpg-4-23',
    group: 'trauma',
    level: 'all',
    situational: true,
  },
  {
    id: 'fracture-realign',
    name: 'Realigning a fracture',
    guideline: 'cpg-4-11',
    group: 'trauma',
    level: 'all',
    situational: true,
  },
  {
    id: 'patella',
    name: 'Patella relocation',
    guideline: 'cpg-4-12',
    group: 'trauma',
    level: 'all',
  },
  {
    id: 'shoulder',
    name: 'Shoulder relocation',
    guideline: 'cpg-4-13',
    group: 'trauma',
    level: 'all',
  },
  { id: 'digit', name: 'Digit relocation', guideline: 'cpg-4-14', group: 'trauma', level: 'all' },
  {
    id: 'c-spine-clear',
    name: 'Clearing the cervical spine',
    guideline: 'cpg-4-17',
    group: 'trauma',
    level: 'all',
  },
  {
    id: 'amputation',
    name: 'Care of an amputated part',
    guideline: 'cpg-4-19',
    group: 'trauma',
    level: 'all',
  },
  {
    id: 'burn-cooling',
    name: 'Burn cooling and dressing',
    guideline: 'cpg-4-4',
    group: 'trauma',
    level: 'all',
  },
  {
    id: 'eye-irrigation',
    name: 'Eye irrigation',
    guideline: 'cpg-4-20',
    group: 'trauma',
    level: 'all',
    situational: true,
  },
  {
    id: 'wound-irrigation',
    name: 'Wound irrigation and skin tears',
    guideline: 'cpg-4-21',
    group: 'trauma',
    level: 'all',
  },
  {
    id: 'ring-block',
    name: 'Digital ring block',
    guideline: 'cpg-1-18',
    group: 'pain',
    level: 'Paramedic',
    situational: true,
  },
  {
    id: 'shoulder-dystocia',
    name: 'Shoulder dystocia manoeuvres',
    guideline: 'cpg-8-7',
    group: 'birth',
    level: 'all',
    situational: true,
  },
  {
    id: 'breech',
    name: 'Breech birth',
    guideline: 'cpg-8-7',
    group: 'birth',
    level: 'all',
    situational: true,
  },
  {
    id: 'cord-prolapse',
    name: 'Cord prolapse positioning',
    guideline: 'cpg-8-7',
    group: 'birth',
    level: 'all',
    situational: true,
  },
  {
    id: 'uterine-massage',
    name: 'Uterine massage',
    guideline: 'cpg-8-2',
    group: 'birth',
    level: 'all',
  },
  {
    id: 'bimanual',
    name: 'Bimanual compression of the uterus',
    guideline: 'cpg-8-2',
    group: 'birth',
    level: 'all',
    situational: true,
  },
  {
    id: 'cord-clamp',
    name: 'Clamping and cutting the cord',
    guideline: 'cpg-8-6',
    group: 'birth',
    level: 'all',
  },
  {
    id: 'uterus-tilt',
    name: 'Left tilt and displacing the uterus',
    guideline: 'cpg-8-3',
    group: 'birth',
    level: 'all',
    situational: true,
  },
  {
    id: 'epley',
    name: 'Epley manoeuvre',
    guideline: 'cpg-13-9',
    group: 'medical',
    level: 'all',
    situational: true,
  },
  {
    id: 'catheter-flush',
    name: 'Urinary catheter flush',
    guideline: 'cpg-12-2',
    group: 'medical',
    level: 'all',
  },
  {
    id: 'rapid-cooling',
    name: 'Rapid cooling',
    guideline: 'cpg-11-3',
    group: 'medical',
    level: 'all',
  },
  {
    id: 'hypothermia-wrap',
    name: 'Hypothermia wrap',
    guideline: 'cpg-11-4',
    group: 'medical',
    level: 'all',
  },
  {
    id: 'de-escalation',
    name: 'De-escalation and safe restraint',
    guideline: 'cpg-5-1',
    group: 'medical',
    level: 'all',
  },
  { id: 'fast', name: 'FAST assessment', guideline: 'cpg-12-6', group: 'medical', level: 'all' },
  {
    id: 'verify-death',
    name: 'Verification of death',
    guideline: 'cpg-1-15',
    group: 'medical',
    level: 'all',
  },
];

// The practice target offered for a skill when the learner sets one (SK-Z, owner 17 Dec 2026:
// optional, the learner opts in; possibly a manager setting later). High-risk skills done
// rarely get the shortest; any skill not listed here is offered 6 months.
export const practiceTargets = {
  ett: 3,
  rsi: 3,
  cric: 3,
  laryngoscopy: 3,
  needle: 6,
  finger: 6,
  pacing: 6,
  io: 6,
  cardioversion: 6,
  defib: 6,
  newborn: 6,
  birth: 12,
  splinting: 12,
  'c-spine': 12,
  ecg: 12,
};
export const DEFAULT_PRACTICE_TARGET = 6;

// How long before the tracker nudges (SK-N, owner 17 Dec 2026: option 2 of SK-Q2, to be
// changeable later in the editor's settings).
export const skillsLogSettings = {
  // "Worth a refresh": a logged skill with nothing logged of any type for this long.
  nudgeAfterMonths: 3,
  // The gentle note: a logged skill not done on a real patient for this long.
  realUseAfterMonths: 6,
};

// How often something needs reviewing, in months, once someone with oversight sets it (SK-BH, owner
// 23 Dec 2026: "build the feature but we wont add it until theres more oversight and use"). While
// isOn is false nothing here shows. A due one shows under Next up. A learner's own practice target
// for a skill comes before the one here.
export const reviewIntervals = {
  isOn: false,
  skills: {}, // skill id -> months since last practised
  guidelines: {}, // guideline id -> months since last marked Done or quizzed
};
