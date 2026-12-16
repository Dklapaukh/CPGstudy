/*
 * The skills log's editable lists (feature 30, docs/skills-log.md): the skills a learner can log
 * and the tracker's nudge periods. Kept as content, not code, so the editor page can change them
 * later (SK-N, SK-O; plan 8.5). Each skill is { id, name, guideline, level }:
 *   id         never changes once used (saved entries point at it)
 *   guideline  the CPG it links to ('' when no one guideline covers it)
 *   level      the lowest practice level in 1.1 that may do it ('all' for every level)
 * The 1.1 rows come first, then everyday skills every level does (SK-O).
 */
export const skillsList = [
  // Interventions in the 1.1 practice-level table.
  {
    id: 'laryngoscopy',
    name: 'Laryngoscopy (airway obstruction)',
    guideline: 'cpg-2-3',
    level: 'all',
  },
  { id: 'peep', name: 'PEEP', guideline: 'cpg-1-16', level: 'all' },
  { id: 'sga', name: 'Supraglottic airway (SGA)', guideline: 'cpg-9-2', level: 'all' },
  { id: 'cpap', name: 'CPAP', guideline: 'cpg-2-5', level: 'Paramedic' },
  { id: 'io', name: 'IO access', guideline: 'cpg-3-14', level: 'Paramedic' },
  { id: 'iv', name: 'IV cannulation', guideline: '', level: 'Paramedic' },
  { id: 'defib', name: 'Manual defibrillation', guideline: 'cpg-3-14', level: 'Paramedic' },
  {
    id: 'cardioversion',
    name: 'Synchronised cardioversion',
    guideline: 'cpg-3-11',
    level: 'Paramedic',
  },
  { id: 'needle', name: 'Needle chest decompression', guideline: 'cpg-4-18', level: 'ICP' },
  { id: 'finger', name: 'Finger thoracostomy', guideline: 'cpg-4-18', level: 'ICP' },
  { id: 'cric', name: 'Cricothyroidotomy', guideline: 'cpg-9-2', level: 'ICP' },
  { id: 'ett', name: 'Endotracheal intubation', guideline: 'cpg-9-2', level: 'ICP' },
  { id: 'fascia', name: 'Fascia iliaca block', guideline: 'cpg-1-18', level: 'ICP' },
  { id: 'pacing', name: 'Pacing', guideline: 'cpg-3-12', level: 'ICP' },
  { id: 'dissociation', name: 'Procedural dissociation', guideline: 'cpg-1-27', level: 'ICP' },
  { id: 'rsi', name: 'RSI', guideline: 'cpg-9-3', level: 'CCP' },
  { id: 'ventilation', name: 'Mechanical ventilation', guideline: 'cpg-9-7', level: 'CCP' },
  // Everyday skills every level does.
  { id: 'cpr', name: 'CPR', guideline: 'cpg-3-14', level: 'all' },
  { id: 'bvm', name: 'BVM ventilation', guideline: 'cpg-3-14', level: 'all' },
  { id: 'ecg', name: '12-lead ECG', guideline: 'cpg-3-3', level: 'all' },
  { id: 'splinting', name: 'Splinting', guideline: 'cpg-4-11', level: 'all' },
  { id: 'c-spine', name: 'Cervical spine immobilisation', guideline: 'cpg-4-17', level: 'all' },
  {
    id: 'haemorrhage',
    name: 'Haemorrhage control and tourniquet',
    guideline: 'cpg-4-23',
    level: 'all',
  },
  { id: 'birth', name: 'Assisting a birth', guideline: 'cpg-8-6', level: 'all' },
  { id: 'newborn', name: 'Newborn resuscitation', guideline: 'cpg-7-3', level: 'all' },
];

// How long before the tracker nudges (SK-N, owner 17 Dec 2026: option 2 of SK-Q2, to be
// changeable later in the editor's settings).
export const skillsLogSettings = {
  // "Worth a refresh": a logged skill with nothing logged of any type for this long.
  nudgeAfterMonths: 3,
  // The gentle note: a logged skill not done on a real patient for this long.
  realUseAfterMonths: 6,
};
