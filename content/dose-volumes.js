/*
 * The doses of "Draw up the dose" (feature 38, docs/draw-up.md): adult doses with one right amount
 * whose volume follows from the guideline, or from the owner's own preparation (`own: true`).
 * Written by hand from the guidelines. Every entry names its page and the lines it comes from:
 * a dose whose lines are no longer in the guideline is left out of the app (drawUp.js), and
 * tests/drawUp.test.js fails, so a guideline update is always looked at. No other dependencies.
 *
 * A preparation: { page, lines, shown, strength (units of the dose per ml), own, note } and either
 *   ampoules  it is drawn up by hand (DU-O) from these (ids below; the first holds the dose), with
 *   dilute    none (undiluted), or: { from: { id: ml }, total } those ml made up to `total` ml;
 *             { doseTo } the dose made up to so many ml; { doseTimes } made up to so many times its
 *             volume. `isOptional`: right undiluted too (DU-L). `bag`: { from } goes into this bag of
 *             `total` ml, and the dose is drawn up from the bag
 *   dissolve  a powder's: the ml of saline to add, as the guideline says it, and the `least` and
 *             `most` that are right (DU-X)
 *   inTwo     drawn up in two syringes: the `least` and `most` ml in each (DU-Y)
 * or, in a pre-filled syringe or a kit (DU-Q):
 *   wrong     the wrong preparations, three choices in all: the learner chooses first (DU-J)
 *   syringes  the sizes in ml it can only be in (pre-filled); none: any of SYRINGE_SIZES
 *   shown   what is drawn up from, in words
 *   note    said with its lines
 * A dose: { id, medicineId, indication, route, page, lines, prep, unit, who, … } and either
 *   amount    the one amount; or
 *   patients  [[who, amount], …], from a table or a line per weight; or
 *   perKg, max, roundTo, weights   worked out for one of the weights in kg
 *   isRsi     only the levels that may do an RSI; alsoMedicineId: a second medicine in the syringe
 *   situation the guideline's own title above the lines, when they are only for that situation: the
 *             indication must say so too (checked by hand)
 *   note      said after the answer; routeText: shown in place of the route
 */

const ADULT = 'Adult';
const UNDER_75 = 'aged 62';
const OVER_75 = 'aged 78';
// For a medicine whose guideline neither dilutes this dose nor says "undiluted".
const NO_DILUTION = 'The guideline gives no dilution for this dose.';
const NEW_SYRINGE =
  'A new syringe for the dose is our suggestion, not from the guideline: undiluted medicine left in the used one could be more than the dose.';

/**
 * The ampoules and vials people draw up from, as the owner's service stocks them: what `holds` ml
 * contain (none for a powder, whose `adds` is the ml it adds to what it is dissolved in), the words on
 * the label, and `percent` for one known by it. A bag's `size` is its name on the bench. Drawn by
 * views/ampouleDrawing.js.
 */
export const ampoules = {
  adenosine: { name: 'Adenosine', holds: 2, amount: 6, unit: 'mg', isVial: true },
  adrenaline: { name: 'Adrenaline', holds: 1, amount: 1, unit: 'mg' },
  amiodarone: { name: 'Amiodarone', holds: 3, amount: 150, unit: 'mg' },
  atropine: { name: 'Atropine', holds: 1, amount: 0.6, unit: 'mg' },
  calcium: { name: 'Calcium chloride', holds: 10, amount: 1, unit: 'g', isVial: true },
  droperidol: { name: 'Droperidol', holds: 1, amount: 2.5, unit: 'mg' },
  fentanyl: { name: 'Fentanyl', holds: 2, amount: 100, unit: 'mcg' },
  ketamine: { name: 'Ketamine', holds: 2, amount: 200, unit: 'mg', isVial: true },
  labetalol: { name: 'Labetalol', holds: 20, amount: 100, unit: 'mg' },
  levetiracetam: { name: 'Levetiracetam', holds: 5, amount: 500, unit: 'mg', isVial: true },
  lignocaine: { name: 'Lignocaine', holds: 5, amount: 50, unit: 'mg', percent: '1%' },
  magnesium: { name: 'Magnesium', holds: 5, amount: 10, unit: 'mmol' },
  midazolam: { name: 'Midazolam', holds: 3, amount: 15, unit: 'mg' },
  naloxone: { name: 'Naloxone', holds: 1, amount: 0.4, unit: 'mg' },
  ondansetron: { name: 'Ondansetron', holds: 2, amount: 4, unit: 'mg' },
  oxytocin: { name: 'Oxytocin', holds: 1, amount: 10, unit: 'units' },
  rocuronium: { name: 'Rocuronium', holds: 5, amount: 50, unit: 'mg', isVial: true },
  ropivacaine: { name: 'Ropivacaine', holds: 20, amount: 150, unit: 'mg', percent: '0.75%' },
  tranexamic: { name: 'Tranexamic acid', holds: 10, amount: 1, unit: 'g' },
  cefazolin: { name: 'Cefazolin', amount: 1, unit: 'g', isVial: true, isPowder: true },
  // CPG 14.9: 4 ml added to 2 g makes 5 ml. CPG 14.49 gives no such volume for cefazolin.
  ceftriaxone: { name: 'Ceftriaxone', amount: 2, unit: 'g', isVial: true, isPowder: true, adds: 1 },
  salineBag: { name: '0.9% saline', holds: 1000, size: '1 litre bag', isBag: true },
  glucoseBag: { name: '5% glucose', holds: 100, size: '100 ml bag', isBag: true },
  // Not asked by hand yet: doses that are ranges or infusions (docs/draw-up.md).
  gtn: { name: 'GTN', holds: 10, amount: 50, unit: 'mg' },
  metaraminol: { name: 'Metaraminol', holds: 1, amount: 10, unit: 'mg' },
  morphine: { name: 'Morphine', holds: 1, amount: 10, unit: 'mg' },
};

export const preparations = {
  adenosine: {
    page: '14.2',
    lines: ['Ampoule containing 6 mg in 2 ml.'],
    shown: 'Ampoules of 6 mg in 2 ml, undiluted',
    strength: 3,
    ampoules: ['adenosine'],
    note: NO_DILUTION,
  },
  adrenaline: {
    page: '14.3',
    lines: ['Ampoule containing 1 mg in 1 ml.'],
    shown: 'Ampoules of 1 mg in 1 ml, undiluted',
    strength: 1,
    ampoules: ['adrenaline'],
  },
  adrenalineTenThousand: {
    page: '14.3',
    lines: ['IN: dilute each mg of adrenaline to a total of 10 ml using 0.9% sodium chloride.'],
    shown: '1 mg diluted to 10 ml: 1:10,000, 0.1 mg/ml',
    strength: 0.1,
    ampoules: ['adrenaline'],
    dilute: { from: { adrenaline: 1 }, total: 10 },
  },
  adrenalineLitreBag: {
    page: '14.3',
    lines: [
      'For all other IV administration: place 1 mg of adrenaline into a 1 litre bag of 0.9% sodium chloride, Shake well and label.',
    ],
    shown: '1 mg in a 1 litre bag: 1:1,000,000, 0.001 mg/ml',
    strength: 0.001,
    ampoules: ['adrenaline'],
    dilute: { from: { adrenaline: 1 }, total: 1000, bag: 'salineBag' },
    note: NEW_SYRINGE,
  },
  amiodarone: {
    page: '14.4',
    lines: [
      'Ampoule containing 150 mg in 3 ml.',
      'Cardiac arrest: administer IV undiluted as a bolus.',
    ],
    shown: 'Ampoules of 150 mg in 3 ml, undiluted',
    strength: 50,
    ampoules: ['amiodarone'],
  },
  atropine: {
    page: '14.7',
    lines: ['Ampoule containing 0.6 mg in 1 ml.', 'Administer undiluted as a rapid IV bolus.'],
    shown: 'Ampoules of 0.6 mg in 1 ml, undiluted',
    strength: 0.6,
    ampoules: ['atropine'],
  },
  calcium: {
    page: '14.8',
    lines: ['Ampoule containing 6.8 mmol (1 g) in 10 ml.'],
    shown: 'Ampoules of 1 g (6.8 mmol) in 10 ml, undiluted',
    strength: 0.1,
    ampoules: ['calcium'],
    note: NO_DILUTION,
  },
  cefazolin: {
    page: '14.49',
    lines: [
      'Add approximately 4 ml of 0.9% sodium chloride to a 1 g ampoule and shake until dissolved.',
      'Draw up the ampoule contents and dilute to a total of 10 ml.',
    ],
    shown: '1 g dissolved in about 4 ml, then diluted to 10 ml',
    strength: 0.1,
    ampoules: ['cefazolin'],
    dissolve: { ml: 4, least: 3, most: 5 },
    dilute: { from: { cefazolin: 1 }, total: 10 }, // of one vial
  },
  ceftriaxoneIv: {
    page: '14.9',
    lines: [
      'Add approximately 4 ml of 0.9% sodium chloride to a 2 g ampoule and shake until dissolved.',
      'Draw up the ampoule and dilute to a total of 10 ml.',
    ],
    shown: '2 g dissolved in about 4 ml, then diluted to 10 ml',
    strength: 0.2,
    ampoules: ['ceftriaxone'],
    dissolve: { ml: 4, least: 3, most: 5 },
    dilute: { from: { ceftriaxone: 1 }, total: 10 }, // of one vial
  },
  ceftriaxoneIm: {
    page: '14.9',
    lines: [
      'Add 4 ml of 0.9% sodium chloride to a 2 g ampoule and shake until dissolved.',
      'Draw up the ampoule using two syringes with approximately half in each. The total volume will be 5 ml.',
      'Administer one syringe into each lateral thigh.',
    ],
    shown: '2 g dissolved in 4 ml: 5 ml in all, not diluted further',
    strength: 0.4,
    ampoules: ['ceftriaxone'],
    dissolve: { ml: 4, least: 4, most: 4 },
    inTwo: { least: 2, most: 3 },
  },
  droperidol: {
    page: '14.11',
    lines: ['Ampoule containing 2.5 mg in 1 ml.', 'IM administration: Administer undiluted.'],
    shown: 'Ampoules of 2.5 mg in 1 ml, undiluted',
    strength: 2.5,
    ampoules: ['droperidol'],
  },
  droperidolLowDoseIv: {
    page: '14.11',
    lines: ['Draw up 2.5 mg and dilute to a total of 4 ml using 0.9% sodium chloride.'],
    shown: '2.5 mg diluted to 4 ml: 0.625 mg/ml',
    strength: 0.625,
    ampoules: ['droperidol'],
    dilute: { from: { droperidol: 1 }, total: 4 },
  },
  droperidolDisturbanceIv: {
    page: '14.11',
    lines: ['Draw up the required dose and dilute to a total of 10 ml using 0.9% sodium chloride.'],
    shown: 'The dose drawn up from 2.5 mg in 1 ml ampoules, then diluted to 10 ml',
    strength: 2.5,
    ampoules: ['droperidol'],
    dilute: { doseTo: 10 },
  },
  enoxaparin: {
    page: '14.12',
    lines: ['Pre-filled syringe containing 100 mg in 1 ml.'],
    shown: 'Pre-filled syringe of 100 mg in 1 ml, undiluted',
    strength: 100,
    wrong: ['100 mg diluted to 10 ml: 10 mg/ml', '100 mg diluted to 20 ml: 5 mg/ml'],
    syringes: [1], // pre-filled
  },
  enoxaparinIv: {
    page: '14.12',
    lines: ['Dilute 100 mg to a total of 10 ml using 0.9% sodium chloride.'],
    shown: '100 mg diluted to 10 ml: 10 mg/ml',
    strength: 10,
    wrong: ['Undiluted: 100 mg/ml', '100 mg diluted to 20 ml: 5 mg/ml'],
  },
  fentanyl: {
    page: '14.13',
    lines: ['Ampoule containing 100 mcg in 2 ml.', 'Draw up fentanyl undiluted'],
    shown: 'Ampoules of 100 mcg in 2 ml, undiluted',
    strength: 50,
    ampoules: ['fentanyl'],
  },
  fentanylKetamine: {
    page: '9.6',
    lines: [
      'Draw up 200 mcg of fentanyl in combination with 200 mg of ketamine. Dilute with 0.9% sodium chloride to a total of 20 ml.',
    ],
    shown: '200 mcg of fentanyl and 200 mg of ketamine, diluted to 20 ml',
    strength: 10,
    ampoules: ['fentanyl', 'ketamine'],
    dilute: { from: { fentanyl: 4, ketamine: 2 }, total: 20 },
  },
  ketamineIm: {
    page: '14.23',
    lines: ['Ampoule containing 200 mg in 2 ml.', 'Administer IM ketamine undiluted.'],
    shown: 'Ampoules of 200 mg in 2 ml, undiluted',
    strength: 100,
    ampoules: ['ketamine'],
  },
  ketamineAnalgesiaIv: {
    page: '14.23',
    lines: [
      'For analgesia: Dilute 100 mg (1 ml) of ketamine in a 100 ml bag of 5% glucose. Shake well and label',
      'For adults: draw up the dose and administer 2 mg (2 ml) every 1-2 minutes.',
    ],
    shown: '100 mg (1 ml) in a 100 ml bag of 5% glucose: 1 mg/ml',
    strength: 1,
    ampoules: ['ketamine'],
    dilute: { from: { ketamine: 1 }, total: 100, bag: 'glucoseBag' },
    note: NEW_SYRINGE,
  },
  ketamineDissociation: {
    page: '14.23',
    lines: [
      'Administer dissociation doses by diluting 100 mg (1 ml) to a total of 10 ml using 0.9% sodium chloride',
    ],
    shown: '100 mg (1 ml) diluted to 10 ml: 10 mg/ml',
    strength: 10,
    ampoules: ['ketamine'],
    dilute: { from: { ketamine: 1 }, total: 10 },
  },
  ketamineTen: {
    own: true,
    shown: '100 mg (1 ml) diluted to 10 ml: 10 mg/ml',
    strength: 10,
    ampoules: ['ketamine'],
    dilute: { from: { ketamine: 1 }, total: 10 },
  },
  labetalol: {
    page: '14.24',
    lines: ['Ampoule containing 100 mg in 20 ml.', 'Draw up 100 mg undiluted'],
    shown: 'Ampoules of 100 mg in 20 ml, undiluted',
    strength: 5,
    ampoules: ['labetalol'],
  },
  levetiracetam: {
    page: '14.51',
    lines: ['Ampoule containing 500 mg in 5 ml.'],
    shown: 'Ampoules of 500 mg in 5 ml, undiluted',
    strength: 0.1,
    ampoules: ['levetiracetam'],
    note: NO_DILUTION,
  },
  lignocaine: {
    page: '14.25',
    lines: ['Ampoule containing 50 mg in 5 ml.'],
    shown: 'Ampoules of 50 mg in 5 ml (1%), undiluted',
    strength: 10,
    ampoules: ['lignocaine'],
    note: NO_DILUTION,
  },
  magnesium: {
    page: '14.27',
    lines: ['5 ml ampoule containing 10 mmol (2.5 g) of magnesium.'],
    shown: 'The dose drawn up from 10 mmol in 5 ml ampoules, undiluted',
    strength: 2,
    ampoules: ['magnesium'],
    note: 'Two ampoules are already 10 ml, the volume the guideline dilutes a dose to.',
  },
  magnesiumDiluted: {
    page: '14.27',
    lines: [
      'Draw up the dose and dilute to a total of 10 ml using 0.9% sodium chloride (if required)',
    ],
    shown: 'The dose drawn up from 10 mmol in 5 ml ampoules, then diluted to 10 ml',
    strength: 2,
    ampoules: ['magnesium'],
    dilute: { doseTo: 10, isOptional: true },
    note: 'Diluted to 10 ml or given as it is: both are right, as the guideline says “if required”.',
  },
  midazolamIm: {
    page: '14.31',
    lines: ['Draw up the dose from a 15 mg/3 ml ampoule. Do not dilute.'],
    shown: 'Ampoules of 15 mg in 3 ml, undiluted',
    strength: 5,
    ampoules: ['midazolam'],
  },
  midazolamIv: {
    page: '14.31',
    lines: [
      'Dilute 2 ml from a 15 mg/3 ml ampoule to a total of 10 ml using 0.9% sodium chloride.',
    ],
    shown: '10 mg (2 ml) diluted to 10 ml: 1 mg/ml',
    strength: 1,
    ampoules: ['midazolam'],
    dilute: { from: { midazolam: 2 }, total: 10 },
  },
  naloxoneIm: {
    page: '14.33',
    lines: ['Ampoule containing 0.4 mg in 1 ml.', 'IM: administer undiluted.'],
    shown: 'Ampoules of 0.4 mg in 1 ml, undiluted',
    strength: 0.4,
    ampoules: ['naloxone'],
  },
  ondansetron: {
    page: '14.35',
    lines: ['Ampoule containing 4 mg in 2 ml.', 'Ampoule containing 8 mg in 4 ml.'],
    shown: 'Ampoules of 4 mg in 2 ml or 8 mg in 4 ml, undiluted',
    strength: 2,
    ampoules: ['ondansetron'],
  },
  oxytocinIm: {
    page: '14.36',
    lines: ['Ampoule containing 10 units in 1 ml.', 'Administer IM undiluted.'],
    shown: 'Ampoules of 10 units in 1 ml, undiluted',
    strength: 10,
    ampoules: ['oxytocin'],
  },
  rocuronium: {
    page: '14.40',
    lines: ['Ampoule containing 50 mg in 5 ml.'],
    shown: 'Ampoules of 50 mg in 5 ml, undiluted',
    strength: 10,
    ampoules: ['rocuronium'],
    note: NO_DILUTION,
  },
  ropivacaine: {
    page: '14.41',
    lines: ['Ampoule containing 150 mg in 20 ml (0.75%).'],
    shown: '0.75% ropivacaine drawn up, then diluted to twice its volume (0.375%)',
    strength: 1,
    ampoules: ['ropivacaine'],
    dilute: { doseTimes: 2 },
  },
  tenecteplase: {
    page: '14.45',
    lines: [
      'Glass ampoule containing 50 mg of tenecteplase, in powder form with a pre-filled syringe containing 10 ml of sterile water.',
    ],
    shown: '50 mg dissolved in the 10 ml of sterile water, undiluted',
    strength: 5,
    wrong: [
      '50 mg dissolved in the 10 ml of sterile water, then diluted to 20 ml',
      '50 mg dissolved in the 10 ml of sterile water, then added to a 100 ml bag',
    ],
    syringes: [10], // the one in the kit
  },
  tranexamic: {
    page: '14.47',
    lines: ['10 ml ampoule containing 1 g.', '5 ml ampoule containing 500 mg.'],
    shown: 'Ampoules of 1 g in 10 ml or 500 mg in 5 ml, undiluted',
    strength: 0.1,
    ampoules: ['tranexamic'],
    note: NO_DILUTION,
  },
  tranexamicIn: {
    page: '14.47',
    lines: ['10 ml ampoule containing 1 g.', 'IN: administer undiluted.'],
    shown: 'Ampoules of 1 g in 10 ml or 500 mg in 5 ml, undiluted',
    strength: 100,
    ampoules: ['tranexamic'],
  },
};

/** One medicine's doses: the medicine's id and page are written once. */
const dosesOf = (page, unit, doses) =>
  doses.map((dose) => ({
    medicineId: `cpg-${page.replace('.', '-')}`,
    page,
    unit,
    who: ADULT,
    ...dose,
  }));

export const drawUpDoses = [
  ...dosesOf('14.2', 'mg', [
    {
      id: 'adenosine-first',
      indication: 'SVT, first dose',
      route: 'IV',
      amount: 6,
      lines: ['6 mg.'],
      prep: 'adenosine',
    },
    {
      id: 'adenosine-second',
      indication: 'SVT, second dose',
      route: 'IV',
      amount: 12,
      lines: ['A second dose of 12 mg may be administered if the rhythm fails to revert.'],
      prep: 'adenosine',
    },
  ]),
  ...dosesOf('14.3', 'mg', [
    {
      id: 'adrenaline-anaphylaxis-im',
      indication: 'Anaphylaxis',
      route: 'IM',
      amount: 0.5,
      page: '12.12',
      lines: ['Administer 0.5 mg IM for an adult.'],
      prep: 'adrenaline',
    },
    {
      id: 'adrenaline-asthma-im',
      indication: 'Severe asthma that is not improving',
      situation: 'Severe asthma',
      route: 'IM',
      amount: 0.5,
      page: '2.1',
      lines: ['Administer 0.5 mg IM for an adult.'],
      prep: 'adrenaline',
    },
    {
      id: 'adrenaline-arrest',
      indication: 'Cardiac arrest, every four minutes',
      route: 'IV',
      amount: 1,
      page: '3.14',
      lines: ['1 mg IV for an adult.'],
      prep: 'adrenaline',
    },
    {
      id: 'adrenaline-pea-second',
      indication: 'Cardiac arrest from anaphylaxis, in PEA and not responding: second dose',
      situation: 'Cardiac arrest secondary to anaphylaxis',
      route: 'IV',
      amount: 3,
      page: '3.14',
      lines: ['For an adult escalate the second dose to 3 mg, the third dose to 5 mg'],
      prep: 'adrenaline',
    },
    {
      id: 'adrenaline-pea-third',
      indication: 'Cardiac arrest from anaphylaxis, in PEA and not responding: third dose',
      situation: 'Cardiac arrest secondary to anaphylaxis',
      route: 'IV',
      amount: 5,
      page: '3.14',
      lines: ['For an adult escalate the second dose to 3 mg, the third dose to 5 mg'],
      prep: 'adrenaline',
    },
    {
      id: 'adrenaline-epistaxis',
      indication: 'Moderate or severe epistaxis, for one nostril',
      situation: 'Moderate or severe bleeding',
      route: 'IN',
      amount: 0.2,
      page: '12.3',
      lines: [
        'Administer 0.2 mg of adrenaline (2 ml of 1:10,000) per bleeding nostril for a patient aged 12 years or over.',
      ],
      prep: 'adrenalineTenThousand',
    },
    {
      id: 'adrenaline-iv-bolus',
      indication: 'Bradycardia unresponsive to atropine, as a bolus',
      route: 'IV',
      amount: 0.01,
      page: '3.12',
      lines: ['Administer a bolus of 0.01 mg adrenaline (10 ml) IV every 1-2 minutes as required.'],
      prep: 'adrenalineLitreBag',
    },
  ]),
  ...dosesOf('14.4', 'mg', [
    {
      id: 'amiodarone-arrest-first',
      indication: 'Cardiac arrest in VF or VT, first dose',
      route: 'IV',
      amount: 300,
      lines: ['300 mg for an adult.'],
      prep: 'amiodarone',
    },
    {
      id: 'amiodarone-arrest-second',
      indication: 'Cardiac arrest in VF or VT after six shocks, second dose',
      route: 'IV',
      amount: 150,
      lines: ['If in VF or VT after six shocks, a second dose of 150 mg may be administered.'],
      prep: 'amiodarone',
    },
  ]),
  ...dosesOf('14.7', 'mg', [
    {
      id: 'atropine-bradycardia',
      indication: 'Bradycardia',
      route: 'IV',
      amount: 0.6,
      lines: ['0.6 mg for an adult.'],
      prep: 'atropine',
    },
    {
      id: 'atropine-organophosphate',
      indication: 'Organophosphate poisoning',
      situation: 'Organophosphate poisoning',
      route: 'IV',
      amount: 1.2,
      page: '5.7',
      lines: [
        'Administer 1.2 mg atropine IV. Repeat every five minutes until there are signs of adequate atropinisation.',
      ],
      prep: 'atropine',
    },
  ]),
  ...dosesOf('14.8', 'g', [
    {
      id: 'calcium-hyperkalaemia',
      indication: 'Hyperkalaemia with severe ECG changes',
      route: 'IV',
      amount: 1,
      lines: ['6.8 mmol (1 g) of calcium chloride IV over one minute for an adult.'],
      prep: 'calcium',
    },
  ]),
  ...dosesOf('14.49', 'g', [
    {
      id: 'cefazolin',
      indication: 'Compound fracture',
      route: 'IV',
      amount: 1,
      lines: ['1 g IV for an adult.'],
      prep: 'cefazolin',
    },
  ]),
  ...dosesOf('14.9', 'g', [
    {
      id: 'ceftriaxone-iv',
      indication: 'Suspected meningococcal septicaemia',
      route: 'IV',
      amount: 2,
      lines: ['2 g IV for an adult.'],
      prep: 'ceftriaxoneIv',
    },
    {
      id: 'ceftriaxone-im',
      indication: 'Suspected meningococcal septicaemia, no IV access',
      route: 'IM',
      amount: 2,
      lines: [
        '2 g IM for an adult if IV access cannot be immediately obtained (meningococcal septicaemia only).',
      ],
      prep: 'ceftriaxoneIm',
    },
  ]),
  ...dosesOf('14.11', 'mg', [
    {
      id: 'droperidol-nausea-im',
      indication: 'Nausea and/or vomiting',
      route: 'IM',
      amount: 0.625,
      lines: ['0.625 mg IV/IM for an adult, once only.'],
      prep: 'droperidol',
    },
    {
      id: 'droperidol-nausea-iv',
      indication: 'Nausea and/or vomiting',
      route: 'IV',
      amount: 0.625,
      lines: ['0.625 mg IV/IM for an adult, once only.'],
      prep: 'droperidolLowDoseIv',
    },
    {
      id: 'droperidol-vertigo-im',
      indication: 'Vertigo',
      route: 'IM',
      amount: 1.25,
      lines: ['1.25mg IV/IM for an adult, once only.'],
      prep: 'droperidol',
    },
    {
      id: 'droperidol-headache-iv',
      indication: 'Primary headache that is severe',
      route: 'IV',
      amount: 1.25,
      lines: ['1.25 mg IV/IM for an adult, once only.'],
      prep: 'droperidolLowDoseIv',
    },
    {
      id: 'droperidol-disturbance-im',
      indication: 'Acute behavioural disturbance',
      route: 'IM',
      amount: 10,
      lines: ['10 mg IV/IM for an adult.'],
      prep: 'droperidol',
    },
    {
      id: 'droperidol-disturbance-im-caution',
      indication: 'Acute behavioural disturbance, reduced dose',
      who: 'Adult with a caution present',
      route: 'IM',
      amount: 5,
      lines: ['Consider reducing the dose to 5 mg if a caution is present.'],
      prep: 'droperidol',
    },
    {
      id: 'droperidol-disturbance-iv',
      indication: 'Acute behavioural disturbance',
      route: 'IV',
      amount: 10,
      lines: ['10 mg IV/IM for an adult.'],
      prep: 'droperidolDisturbanceIv',
    },
  ]),
  ...dosesOf('14.12', 'mg', [
    {
      id: 'enoxaparin-iv',
      indication: 'STEMI, fibrinolysis',
      route: 'IV',
      who: 'Adult aged less than 75 years',
      amount: 30,
      lines: ['IV: 30 mg, only if the patient is aged less than 75 years.'],
      prep: 'enoxaparinIv',
    },
    {
      id: 'enoxaparin-sc-under-75',
      indication: 'STEMI, fibrinolysis',
      route: 'SC',
      patients: [
        [`55 kg, ${UNDER_75}`, 60],
        [`65 kg, ${UNDER_75}`, 70],
        [`75 kg, ${UNDER_75}`, 80],
        [`85 kg, ${UNDER_75}`, 90],
        [`95 kg, ${UNDER_75}`, 100],
      ],
      lines: ['SC: Dosage is based on age and known (or estimated) weight.'],
      prep: 'enoxaparin',
    },
    {
      id: 'enoxaparin-sc-over-75',
      indication: 'STEMI, fibrinolysis',
      route: 'SC',
      patients: [
        [`55 kg, ${OVER_75}`, 45],
        [`65 kg, ${OVER_75}`, 50],
        [`75 kg, ${OVER_75}`, 60],
        [`85 kg, ${OVER_75}`, 70],
        [`95 kg, ${OVER_75}`, 75],
      ],
      lines: ['SC: Dosage is based on age and known (or estimated) weight.'],
      prep: 'enoxaparin',
    },
  ]),
  ...dosesOf('14.13', 'mcg', [
    {
      id: 'fentanyl-in',
      indication: 'Analgesia',
      route: 'IN',
      amount: 100,
      lines: ['100 mcg for an adult.'],
      prep: 'fentanyl',
      note: 'Half goes in each nostril. The first syringe takes an extra 0.1 ml to fill the atomiser.',
    },
    {
      id: 'fentanyl-in-frail',
      indication: 'Analgesia',
      route: 'IN',
      who: 'Adult who is frail',
      amount: 50,
      lines: ['Halve the dose if the patient is frail or has signs of shock.'],
      prep: 'fentanyl',
      note: 'Half goes in each nostril. The first syringe takes an extra 0.1 ml to fill the atomiser.',
    },
    {
      id: 'fentanyl-ketamine-sedation',
      indication: 'Sedation post intubation, fentanyl and ketamine mixed: the fentanyl dose',
      route: 'IV',
      alsoMedicineId: 'cpg-14-23',
      amount: 50,
      page: '9.6',
      lines: [
        'For an adult administer 5 ml of this solution IV (50 mcg of fentanyl and 50 mg of ketamine)',
      ],
      prep: 'fentanylKetamine',
      note: 'The same 5 ml holds 50 mg of ketamine.',
    },
  ]),
  ...dosesOf('14.23', 'mg', [
    {
      id: 'ketamine-analgesia-iv',
      indication: 'Analgesia',
      route: 'IV',
      perKg: 0.2,
      max: 20,
      weights: [50, 60, 70, 80, 90, 110],
      lines: ['0.2 mg/kg IV up to a maximum of 20 mg for an adult'],
      prep: 'ketamineAnalgesiaIv',
    },
    {
      id: 'ketamine-analgesia-im',
      indication: 'Analgesia, no IV access',
      route: 'IM',
      perKg: 0.5,
      max: 50,
      weights: [50, 60, 70, 80, 90, 110],
      lines: ['0.5 mg/kg IM or PO for an adult, up to a maximum of 50 mg'],
      prep: 'ketamineIm',
    },
    {
      id: 'ketamine-dissociation-iv',
      indication: 'Dissociation',
      route: 'IV',
      perKg: 1,
      max: 150,
      weights: [50, 60, 70, 80, 90, 100],
      lines: ['1 mg/kg IV (up to a maximum of 150 mg) for an adult.'],
      prep: 'ketamineDissociation',
    },
    {
      id: 'ketamine-dissociation-im',
      indication: 'Dissociation',
      route: 'IM',
      perKg: 5,
      max: 400,
      weights: [50, 60, 70, 80, 95],
      lines: ['5 mg/kg IM (up to a maximum of 400 mg) for an adult, once only.'],
      prep: 'ketamineIm',
    },
    {
      id: 'ketamine-disturbance-iv',
      indication: 'Acute behavioural disturbance',
      route: 'IV',
      perKg: 1,
      max: 150,
      weights: [50, 60, 70, 80, 90, 100],
      lines: ['1 mg/kg IV (up to a maximum of 150 mg) every five minutes as required, or'],
      prep: 'ketamineTen',
    },
    {
      id: 'ketamine-disturbance-im',
      indication: 'Acute behavioural disturbance, to the nearest 100 mg',
      route: 'IM',
      perKg: 5,
      max: 400,
      roundTo: 100,
      weights: [55, 60, 75, 80, 95],
      lines: ['5 mg/kg IM, rounded to the nearest 100 mg (up to a maximum of 400 mg).'],
      prep: 'ketamineIm',
    },
    {
      id: 'ketamine-asthma',
      indication: 'Asthma with severe agitation',
      route: 'IV',
      perKg: 0.5,
      max: 50,
      weights: [50, 60, 70, 80, 90, 110],
      lines: ['For asthma with severe agitation: 0.5 mg/kg IV, up to a maximum of 50 mg.'],
      prep: 'ketamineTen',
    },
    {
      id: 'ketamine-cpr-movement',
      indication: 'Movement during CPR that is interfering with resuscitation',
      route: 'IV',
      perKg: 1,
      max: 150,
      weights: [50, 60, 70, 80, 90, 100],
      lines: [
        'For significant movement during CPR that is interfering with resuscitation administer 1 mg/kg (up to a maximum of 150 mg) of ketamine.',
      ],
      prep: 'ketamineTen',
    },
    {
      id: 'ketamine-rsi',
      indication: 'RSI',
      route: 'IV',
      page: '9.3',
      isRsi: true,
      perKg: 2,
      max: 200,
      weights: [50, 60, 70, 80, 90, 110],
      lines: ['Administer 2 mg/kg of ketamine IV (up to a maximum of 200 mg) for most patients.'],
      prep: 'ketamineTen',
    },
    {
      id: 'ketamine-rsi-shock',
      indication: 'RSI, reduced dose for signs of shock',
      route: 'IV',
      page: '9.3',
      isRsi: true,
      perKg: 1,
      max: 100,
      weights: [50, 60, 70, 80, 90, 100],
      lines: ['Consider reducing the dose to 1 mg/kg if', 'There are signs of shock, or'],
      prep: 'ketamineTen',
    },
  ]),
  ...dosesOf('14.24', 'mg', [
    {
      id: 'labetalol-bolus',
      indication: 'Hypertension before fibrinolysis for STEMI, one bolus',
      route: 'IV',
      amount: 20,
      lines: [
        'Administer a 20 mg bolus IV every five minutes, as required, while setting up an infusion.',
      ],
      prep: 'labetalol',
    },
  ]),
  ...dosesOf('14.51', 'g', [
    {
      id: 'levetiracetam-seizures',
      indication: 'Seizures continuing after two doses of midazolam',
      route: 'IV',
      amount: 2,
      lines: ['2 g IV for an adult'],
      prep: 'levetiracetam',
    },
  ]),
  ...dosesOf('14.25', 'mg', [
    {
      id: 'lignocaine-io',
      indication: 'Bone pain from IO administration',
      route: 'IO',
      amount: 50,
      lines: ['50 mg (5 ml of 1% lignocaine) for an adult.'],
      prep: 'lignocaine',
    },
  ]),
  ...dosesOf('14.27', 'mmol', [
    {
      id: 'magnesium-asthma',
      indication: 'Asthma',
      route: 'IV',
      amount: 10,
      lines: ['10 mmol (2.5 g) IV for an adult.'],
      prep: 'magnesiumDiluted',
    },
    {
      id: 'magnesium-eclampsia',
      indication: 'Suspected eclampsia',
      route: 'IV',
      amount: 20,
      lines: ['20 mmol (5 g) IV.'],
      prep: 'magnesium',
    },
  ]),
  ...dosesOf('14.31', 'mg', [
    {
      id: 'midazolam-seizures-iv',
      indication: 'Seizures',
      route: 'IV',
      amount: 5,
      page: '5.8',
      lines: ['5 mg of midazolam IV for an adult.'],
      prep: 'midazolamIv',
    },
    {
      id: 'midazolam-seizures-iv-caution',
      indication: 'Seizures, reduced dose',
      who: 'Adult with a caution present',
      route: 'IV',
      amount: 3,
      page: '5.8',
      lines: [
        '5 mg of midazolam IV for an adult. Consider reducing the dose to 3 mg if a caution is present.',
      ],
      prep: 'midazolamIv',
    },
    {
      id: 'midazolam-seizures-im',
      indication: 'Seizures, no IV access',
      route: 'IM',
      amount: 10,
      page: '5.8',
      lines: ['10 mg of midazolam IM for an adult.'],
      prep: 'midazolamIm',
    },
    {
      id: 'midazolam-seizures-im-caution',
      indication: 'Seizures, no IV access, reduced dose',
      who: 'Adult with a caution present',
      route: 'IM',
      amount: 5,
      page: '5.8',
      lines: [
        '10 mg of midazolam IM for an adult. Consider reducing the dose to 5 mg if a caution is present.',
      ],
      prep: 'midazolamIm',
    },
    {
      id: 'midazolam-eclampsia-iv',
      indication: 'Eclampsia, seizures',
      situation: 'If the patient is actively seizing',
      route: 'IV',
      amount: 5,
      page: '8.4',
      lines: ['5 mg of midazolam IV.'],
      prep: 'midazolamIv',
    },
    {
      id: 'midazolam-eclampsia-im',
      indication: 'Eclampsia, seizures, no IV access',
      situation: 'If the patient is actively seizing',
      route: 'IM',
      amount: 10,
      page: '8.4',
      lines: ['10 mg of midazolam IM.'],
      prep: 'midazolamIm',
    },
    {
      id: 'midazolam-disturbance-im',
      indication: 'Acute behavioural disturbance, mild to moderate risk to safety',
      situation: 'Mild to moderate risk to safety',
      route: 'IM',
      amount: 10,
      page: '5.1',
      lines: ['10 mg of midazolam IM.'],
      prep: 'midazolamIm',
    },
    {
      id: 'midazolam-copd',
      indication: 'Severe COPD with severe anxiety',
      situation: 'Severe COPD',
      route: 'IV',
      amount: 0.5,
      page: '2.2',
      lines: ['Consider 0.5 mg of midazolam IV for severe anxiety.'],
      prep: 'midazolamIv',
    },
  ]),
  ...dosesOf('14.33', 'mg', [
    {
      id: 'naloxone-im',
      indication: 'Opiate poisoning',
      route: 'IM',
      amount: 0.8,
      lines: ['0.8 mg IM as required for an adult.'],
      prep: 'naloxoneIm',
    },
  ]),
  ...dosesOf('14.35', 'mg', [
    {
      id: 'ondansetron-iv',
      indication: 'Nausea and/or vomiting',
      route: 'IV',
      amount: 8,
      lines: ['8 mg IV once for an adult.'],
      prep: 'ondansetron',
    },
    {
      id: 'ondansetron-im',
      indication: 'Nausea and/or vomiting, no IV access',
      route: 'IM',
      amount: 4,
      lines: ['4 mg IM for an adult, if IV access cannot be obtained.'],
      prep: 'ondansetron',
    },
  ]),
  ...dosesOf('14.36', 'units', [
    {
      id: 'oxytocin-im',
      indication: 'Following normal birth',
      route: 'IM',
      amount: 10,
      lines: ['For following normal birth: 10 units IM.'],
      prep: 'oxytocinIm',
    },
  ]),
  ...dosesOf('14.40', 'mg', [
    {
      id: 'rocuronium-post-intubation',
      indication: 'Neuromuscular blockade following intubation',
      route: 'IV',
      patients: [
        ['Adult, 70 kg', 50],
        ['Adult, 95 kg', 100],
      ],
      lines: [
        '100 mg IV for an adult weighing greater than 80 kg.',
        '50 mg IV for an adult weighing less than or equal to 80 kg.',
      ],
      prep: 'rocuronium',
    },
    {
      id: 'rocuronium-rsi',
      indication: 'RSI, to the nearest 50 mg',
      route: 'IV',
      page: '9.3',
      isRsi: true,
      perKg: 2,
      max: 200,
      roundTo: 50,
      weights: [50, 60, 70, 80, 90, 100],
      lines: [
        '2 mg/kg of rocuronium',
        '(to a maximum of 200 mg) is an appropriate dose for all patients.',
        'The dose should usually be rounded to the nearest 50 mg in adults.',
      ],
      prep: 'rocuronium',
    },
  ]),
  ...dosesOf('14.41', 'ml', [
    {
      id: 'ropivacaine-block',
      indication: 'Fascia iliaca block',
      route: 'SC', // as CPG 1.1 lists it, for the practice levels
      routeText: 'fascia iliaca space',
      patients: [
        ['Adult, 75 kg', 20],
        ['Adult, 55 kg', 15],
      ],
      lines: [
        '40 ml of 0.375% (20 ml of 0.75% diluted to 40 ml) ropivacaine for an adult weighing greater than 60 kg.',
        '30 ml of 0.375% (15 ml of 0.75% diluted to 30 ml) ropivacaine for an adult weighing 60 kg or less.',
      ],
      prep: 'ropivacaine',
    },
  ]),
  ...dosesOf('14.45', 'mg', [
    {
      id: 'tenecteplase-under-75',
      indication: 'STEMI, fibrinolysis',
      route: 'IV',
      patients: [
        [`55 kg, ${UNDER_75}`, 30],
        [`65 kg, ${UNDER_75}`, 35],
        [`75 kg, ${UNDER_75}`, 40],
        [`85 kg, ${UNDER_75}`, 45],
        [`95 kg, ${UNDER_75}`, 50],
      ],
      lines: ['Dosage is based on age and known (or estimated) weight.'],
      prep: 'tenecteplase',
    },
    {
      id: 'tenecteplase-over-75',
      indication: 'STEMI, fibrinolysis',
      route: 'IV',
      patients: [
        [`55 kg, ${OVER_75}`, 15],
        [`65 kg, ${OVER_75}`, 17.5],
        [`75 kg, ${OVER_75}`, 20],
        [`85 kg, ${OVER_75}`, 22.5],
        [`95 kg, ${OVER_75}`, 25],
      ],
      lines: ['Dosage is based on age and known (or estimated) weight.'],
      prep: 'tenecteplase',
    },
  ]),
  ...dosesOf('14.47', 'g', [
    {
      id: 'tranexamic-trauma',
      indication: 'Bleeding following trauma',
      route: 'IV',
      amount: 2,
      lines: ['2 g IV for an adult.'],
      prep: 'tranexamic',
    },
    {
      id: 'tranexamic-non-traumatic',
      indication: 'Non-traumatic bleeding',
      route: 'IV',
      amount: 1,
      lines: ['1 g IV for an adult.'],
      prep: 'tranexamic',
    },
    {
      id: 'tranexamic-epistaxis',
      indication: 'Moderate to severe epistaxis, for one nostril',
      route: 'IN',
      unit: 'mg',
      amount: 200,
      lines: [
        'Administer 200 mg (2 ml undiluted) per bleeding nostril for a patient aged 12 years or over.',
      ],
      prep: 'tranexamicIn',
    },
  ]),
];
