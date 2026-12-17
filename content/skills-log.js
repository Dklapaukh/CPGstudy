/*
 * The skills log's editable lists (feature 30, docs/skills-log.md): the skills a learner can log
 * and the tracker's nudge periods. Kept as content, not code, so the editor page can change them
 * later (SK-N, SK-O; plan 8.5). Each skill is { id, name, guideline, group, level }:
 *   id         never changes once used (saved entries point at it)
 *   guideline  the CPG it links to ('' when no one guideline covers it)
 *   group      one of skillGroups: the heading and icon it is shown under when choosing
 *   level      the lowest practice level in 1.1 that may do it ('all' for every level)
 * The 1.1 rows come first, then everyday skills every level does (SK-O).
 */
// The groups the skills are shown in when choosing (SK-T), in order; each has its own icon
// (src/views/skillsPickerView.js).
export const skillGroups = [
  { id: 'airway', name: 'Airway and breathing' },
  { id: 'circulation', name: 'Circulation and access' },
  { id: 'cardiac', name: 'Cardiac' },
  { id: 'trauma', name: 'Trauma' },
  { id: 'pain', name: 'Pain and sedation' },
  { id: 'birth', name: 'Birth and newborn' },
];

export const skillsList = [
  // Interventions in the 1.1 practice-level table.
  {
    id: 'laryngoscopy',
    name: 'Laryngoscopy (airway obstruction)',
    guideline: 'cpg-2-3',
    group: 'airway',
    level: 'all',
  },
  { id: 'peep', name: 'PEEP', guideline: 'cpg-1-16', group: 'airway', level: 'all' },
  {
    id: 'sga',
    name: 'Supraglottic airway (SGA)',
    guideline: 'cpg-9-2',
    group: 'airway',
    level: 'all',
  },
  { id: 'cpap', name: 'CPAP', guideline: 'cpg-2-5', group: 'airway', level: 'Paramedic' },
  { id: 'io', name: 'IO access', guideline: 'cpg-3-14', group: 'circulation', level: 'Paramedic' },
  { id: 'iv', name: 'IV cannulation', guideline: '', group: 'circulation', level: 'Paramedic' },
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
  },
  {
    id: 'finger',
    name: 'Finger thoracostomy',
    guideline: 'cpg-4-18',
    group: 'airway',
    level: 'ICP',
  },
  { id: 'cric', name: 'Cricothyroidotomy', guideline: 'cpg-9-2', group: 'airway', level: 'ICP' },
  {
    id: 'ett',
    name: 'Endotracheal intubation',
    guideline: 'cpg-9-2',
    group: 'airway',
    level: 'ICP',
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
  },
  // Everyday skills every level does.
  { id: 'cpr', name: 'CPR', guideline: 'cpg-3-14', group: 'cardiac', level: 'all' },
  { id: 'bvm', name: 'BVM ventilation', guideline: 'cpg-3-14', group: 'airway', level: 'all' },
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
  },
  { id: 'birth', name: 'Assisting a birth', guideline: 'cpg-8-6', group: 'birth', level: 'all' },
  {
    id: 'newborn',
    name: 'Newborn resuscitation',
    guideline: 'cpg-7-3',
    group: 'birth',
    level: 'all',
  },
];

// How long before the tracker nudges (SK-N, owner 17 Dec 2026: option 2 of SK-Q2, to be
// changeable later in the editor's settings).
export const skillsLogSettings = {
  // "Worth a refresh": a logged skill with nothing logged of any type for this long.
  nudgeAfterMonths: 3,
  // The gentle note: a logged skill not done on a real patient for this long.
  realUseAfterMonths: 6,
};
