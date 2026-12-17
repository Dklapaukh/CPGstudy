/*
 * One line icon per listed skill on the skills page (feature 30, SK-AJ, docs/skills-log.md),
 * 24 by 24, drawn in the text colour. A skill typed by name, or one added to the list later
 * without an icon, falls back to its group's icon. Depends on nothing.
 */

// The svg around each icon (aria-hidden: the card's name says what it is).
const svg = (paths) => `<svg class="skills-card-icon" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
  aria-hidden="true">${paths}</svg>`;

/** Each group's icon, for a skill with none of its own. */
const GROUP_ICONS = {
  // Lungs.
  airway: svg(
    '<path d="M12 4v8"/><path d="M12 11c-1.5 1-3-1-5-1-2 0-3 3-3 6 0 3 1.5 4 3.5 4S12 18 12 15"/><path d="M12 11c1.5 1 3-1 5-1 2 0 3 3 3 6 0 3-1.5 4-3.5 4S12 18 12 15"/>',
  ),
  // A drop.
  circulation: svg('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>'),
  // A heart with a pulse.
  cardiac: svg(
    '<path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.4 8.8 11.4 8.8 11.4s8.8-6 8.8-11.4z"/><path d="M5 12h3.5l1.5-2.5 3 5 1.5-2.5H19"/>',
  ),
  // A bandage.
  trauma: svg(
    '<rect x="2.5" y="8.5" width="19" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M10.5 12h.01M12 10.5h.01M13.5 12h.01M12 13.5h.01"/>',
  ),
  // A syringe.
  pain: svg('<path d="M18 2l4 4M15 5l4 4M17 7l-9 9H5v-3l9-9M9.5 9.5l2 2M7 12l2 2M5 19l-3 3"/>'),
  // A baby.
  birth: svg(
    '<circle cx="12" cy="8" r="4"/><path d="M10.5 8h.01M13.5 8h.01M5 21c0-4 3-7 7-7s7 3 7 7"/>',
  ),
};

/** Each listed skill's own icon, by its id in content/skills-log.js. */
const SKILL_ICONS = {
  // A laryngoscope: handle and curved blade.
  laryngoscopy: svg(
    '<rect x="4" y="12" width="5" height="9" rx="1.5"/><path d="M6.5 12V5c6 0 11 3 13 8"/>',
  ),
  // A pressure gauge.
  peep: svg(
    '<circle cx="12" cy="13" r="8"/><path d="M12 13l4-4"/><path d="M8 18h8"/><path d="M12 5v1.5"/>',
  ),
  // A tube with its mask at the end.
  sga: svg(
    '<path d="M9 2v8"/><path d="M9 10c0 3 1 5 4 6"/><ellipse cx="16" cy="17" rx="4" ry="3"/>',
  ),
  // A face mask and its straps.
  cpap: svg('<path d="M7 9c0-3 2-5 5-5s5 2 5 5l-1.5 9h-7z"/><path d="M3 11h4M17 11h4M10 14h4"/>'),
  // A needle with a T handle going into bone.
  io: svg(
    '<path d="M8 4h8M12 4v12"/><path d="M4 18c1-1.5 2-1.5 3 0h10c1-1.5 2-1.5 3 0-1 1.5-2 1.5-3 0"/>',
  ),
  // A fluid bag and its line.
  iv: svg(
    '<rect x="7" y="2" width="10" height="11" rx="2"/><path d="M10 6h4"/><path d="M12 13v3c0 3 2 5 6 5"/>',
  ),
  // A lightning bolt.
  defib: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  // A rhythm with a small bolt above it.
  cardioversion: svg('<path d="M2 15h4l2-4 3 8 2-4h9"/><path d="M17 2l-2 4h3l-2 4"/>'),
  // Ribs with a needle going in.
  needle: svg(
    '<path d="M4 8c3 1.5 5 1.5 8 0M4 13c3 1.5 5 1.5 8 0M4 18c3 1.5 5 1.5 8 0"/><path d="M14 11l7-7M18 4h3v3"/>',
  ),
  // A gloved finger pointing in.
  finger: svg(
    '<path d="M10 21v-6"/><path d="M10 15V4a1.5 1.5 0 0 1 3 0v8"/><path d="M13 11h3a2 2 0 0 1 2 2v3c0 3-2 5-5 5h-3"/>',
  ),
  // A neck with a small cut across it.
  cric: svg('<path d="M8 2v20M16 2v20"/><path d="M10 12h4"/><path d="M12 10v4"/>'),
  // A tube with its cuff.
  ett: svg(
    '<path d="M7 2c0 7 2 12 7 15"/><path d="M10 2c0 6 2 10 6 13"/><ellipse cx="15.5" cy="17" rx="3.5" ry="2" transform="rotate(35 15.5 17)"/>',
  ),
  // A thigh with a needle at the hip.
  fascia: svg('<path d="M8 3c-1 5 0 9 2 13l1 5h4l-1-6c1-4 1-8 0-12"/><path d="M15 8l6-3"/>'),
  // A paced rhythm: spikes before each beat.
  pacing: svg('<path d="M2 15h3v-9M5 15h3l2-5 2 9 2-4h2v-9M16 15h6"/>'),
  // A moon: the patient asleep.
  dissociation: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  // A stopwatch: rapid sequence.
  rsi: svg('<circle cx="12" cy="14" r="7"/><path d="M12 14v-4M10 3h4M12 3v4M18 7l1.5-1.5"/>'),
  // A ventilator: a box with breaths on its screen.
  ventilation: svg(
    '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M6 13l3-4 3 4 3-4 3 4"/><path d="M9 21h6M12 17v4"/>',
  ),
  // A heart with a push down on it.
  cpr: svg(
    '<path d="M12 21s-7-4.5-7-9.5A3.5 3.5 0 0 1 12 10a3.5 3.5 0 0 1 7 1.5c0 5-7 9.5-7 9.5z"/><path d="M12 2v5M10 5l2 2 2-2"/>',
  ),
  // A bag and its mask.
  bvm: svg(
    '<ellipse cx="9" cy="10" rx="6.5" ry="4.5"/><path d="M15.5 10H18"/><path d="M18 7v6l3 3v2h-6v-2l3-3"/>',
  ),
  // A strip of ECG paper.
  ecg: svg(
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 13h3l1.5-4 3 7 1.5-3H19"/>',
  ),
  // A limb held between two straight splints.
  splinting: svg('<path d="M6 3v18M18 3v18"/><path d="M6 8h12M6 16h12"/><path d="M12 4v16"/>'),
  // A head on a collar.
  'c-spine': svg(
    '<circle cx="12" cy="6" r="3.5"/><path d="M5 13c3 2 11 2 14 0v5c-3 2-11 2-14 0z"/>',
  ),
  // A drop above a tightened band.
  haemorrhage: svg(
    '<path d="M12 2s4 4.5 4 7.5a4 4 0 0 1-8 0C8 6.5 12 2 12 2z"/><path d="M3 18h18M7 16v4M17 16v4"/>',
  ),
  // A baby being born: a small head and open arms.
  birth: svg(
    '<circle cx="12" cy="7" r="3"/><path d="M4 12c2 2 5 3 8 3s6-1 8-3"/><path d="M8 21c0-3 2-5 4-5s4 2 4 5"/>',
  ),
  // A baby with a plus beside it.
  newborn: svg(
    '<circle cx="9" cy="8" r="4"/><path d="M7.5 8h.01M10.5 8h.01M2 21c0-4 3-7 7-7s7 3 7 7"/><path d="M19 3v6M16 6h6"/>',
  ),
};

/** A skill's icon: its own, else its group's, else none. */
export const skillIconHtml = (skill) => SKILL_ICONS[skill.id] || GROUP_ICONS[skill.group] || '';
