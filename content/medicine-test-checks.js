/*
 * Medicine test: the wrong answers that were checked by hand (F1, docs/medicine-test.md MT-L).
 * A tick or mechanism question borrows its wrong answers from other medicines. A borrowed point
 * can be true of the medicine asked about ("Age less than one year" for Tramadol, which is not
 * given under 12), so every point is listed here with the medicines it must not be offered for:
 *   { point, notFor: [{ medicines, why }] }   true, or arguable, for these medicines
 *   { point, never: why }                     never borrowed
 *   { point }                                 checked: wrong for every other medicine
 * A point that is not listed (new or reworded in a guideline update) is never borrowed until it
 * has been checked and added; `npm test` names such points. Each medicine's own points are left
 * out by medicineTest.js, so they need not be repeated here. Pure data, no dependencies.
 */

/* ---------- Medicines that are often named together (by guideline title) ---------- */

const GTN_IV = 'GTN (Glyceryl Trinitrate) IV';
const GTN_SPRAY = 'GTN (Glyceryl Trinitrate) Spray';
const GTN = [GTN_IV, GTN_SPRAY];
const PREDNISONE = 'Prednisone and Prednisolone';
const LIGNOCAINE = 'Lignocaine 1%';
const ROPIVACAINE = 'Ropivacaine 0.75%';
const LOCAL_ANAESTHETICS = [LIGNOCAINE, ROPIVACAINE];
const BICARBONATE = 'Sodium Bicarbonate 8.4%';
const CALCIUM = 'Calcium Chloride';
const MAGNESIUM = 'Magnesium Sulphate';
const METOPROLOL = 'Metoprolol Tartrate';
const TRANEXAMIC = 'Tranexamic Acid';
const GLUCOSE_GEL = 'Glucose Gel';

const OPIATES = ['Fentanyl', 'Morphine'];
const STEROIDS = ['Hydrocortisone', PREDNISONE];
const NSAIDS = ['Aspirin', 'Ibuprofen'];
const ANTIBIOTICS = ['Cefazolin', 'Ceftriaxone'];
const PARALYSING = ['Rocuronium', 'Suxamethonium'];
const SEDATING = [...OPIATES, 'Midazolam', 'Ketamine', 'Droperidol', 'Olanzapine'];
const PAIN = [
  ...OPIATES,
  'Ketamine',
  'Methoxyflurane',
  'Paracetamol',
  'Ibuprofen',
  'Tramadol',
  'Midazolam',
  'Droperidol',
  ...LOCAL_ANAESTHETICS,
];
const TABLETS = [
  'Aspirin',
  'Clopidogrel',
  GLUCOSE_GEL,
  'Ibuprofen',
  'Loratadine',
  METOPROLOL,
  'Olanzapine',
  'Paracetamol',
  PREDNISONE,
  'Ticagrelor',
  'Tramadol',
];
const INJECTED = [
  'Adenosine',
  'Adrenaline',
  'Amiodarone',
  'Atropine',
  CALCIUM,
  ...ANTIBIOTICS,
  'Droperidol',
  'Enoxaparin',
  ...OPIATES,
  'Glucagon',
  GTN_IV,
  'Hydrocortisone',
  'Ketamine',
  'Labetalol',
  'Levetiracetam',
  ...LOCAL_ANAESTHETICS,
  MAGNESIUM,
  'Metaraminol',
  'Midazolam',
  'Naloxone',
  'Ondansetron',
  'Oxytocin',
  ...PARALYSING,
  BICARBONATE,
  'Tenecteplase',
  TRANEXAMIC,
];
const FIBRINOLYSIS = ['Clopidogrel', 'Enoxaparin', 'Tenecteplase'];
const BLOOD_THINNING = [...FIBRINOLYSIS, 'Ticagrelor', ...NSAIDS];
const ADULT_ONLY = [
  'Adenosine',
  'Aspirin',
  'Atropine',
  CALCIUM,
  ...FIBRINOLYSIS,
  ...GTN,
  'Labetalol',
  METOPROLOL,
  'Olanzapine',
  'Ticagrelor',
];
const LOWERS_PRESSURE = [
  'Adenosine',
  'Amiodarone',
  'Droperidol',
  ...OPIATES,
  ...GTN,
  'Labetalol',
  MAGNESIUM,
  METOPROLOL,
  'Midazolam',
];
const SLOWS_HEART = ['Adenosine', 'Amiodarone', 'Labetalol', 'Metaraminol', METOPROLOL];
const ASTHMA_AND_COPD = [
  'Adrenaline',
  ...STEROIDS,
  'Ipratropium',
  MAGNESIUM,
  'Salbutamol',
  'Ketamine',
];
const HYPERKALAEMIA = [CALCIUM, 'Salbutamol', BICARBONATE];
const HEART_ATTACK = [
  ...FIBRINOLYSIS,
  'Aspirin',
  'Ticagrelor',
  ...GTN,
  'Labetalol',
  METOPROLOL,
  ...OPIATES,
];
const INTUBATION = ['Fentanyl', 'Ketamine', ...PARALYSING, 'Metaraminol', 'Midazolam', 'Morphine'];

/* ---------- Reasons used more than once: each is one "not offered for" entry ---------- */

const pregnancy = [
  {
    medicines: ['Aspirin', 'Ibuprofen', 'Droperidol', ...FIBRINOLYSIS, 'Ticagrelor'],
    why: 'Pregnancy, or part of it, is a contraindication or caution on their page.',
  },
  {
    medicines: ['Amiodarone', 'Loratadine', METOPROLOL, 'Olanzapine', 'Tramadol'],
    why: 'Pregnancy is a caution on their page.',
  },
  {
    medicines: [GTN_IV, 'Ondansetron', PREDNISONE, ...OPIATES],
    why: 'Their page limits use in pregnancy or labour.',
  },
];
const underTwelve = [
  {
    medicines: ['Tramadol', 'Droperidol', 'Midazolam', ROPIVACAINE],
    why: 'Their page rules out patients under 12 (Midazolam for pain, Ropivacaine for its block).',
  },
  {
    medicines: [...ADULT_ONLY, ...ANTIBIOTICS],
    why: 'Their page is for adults or for patients aged 12 and over, at least in part.',
  },
];
const underOne = [
  ...underTwelve,
  {
    medicines: ['Loratadine', 'Ondansetron'],
    why: 'Under one year is a contraindication on their page.',
  },
  {
    medicines: [...OPIATES, 'Ketamine', PREDNISONE],
    why: 'Young age is a caution on their page (under one, or under five).',
  },
  { medicines: ['Methoxyflurane'], why: 'A baby cannot use the inhaler, so it is arguable.' },
];
const infectedSkin = [
  { medicines: INJECTED, why: 'They are injected, and nobody injects through infected skin.' },
];
const failingKidneys = [
  {
    medicines: ['Morphine', 'Methoxyflurane', 'Ibuprofen', 'Rocuronium'],
    why: 'Their page warns about poor kidney function.',
  },
];
const fibrinolysisChecklist = {
  medicines: FIBRINOLYSIS,
  why: 'It is on the fibrinolytic therapy checklist, which their cautions point to.',
};
const raisesBleeding = {
  medicines: BLOOD_THINNING,
  why: 'They all increase bleeding, so any bleeding risk is a caution.',
};
const lightHeaded = [
  {
    medicines: ['Adenosine', 'Amiodarone', ...GTN, 'Methoxyflurane', 'Tramadol'],
    why: 'Their page lists feeling light-headed, in these or other words.',
  },
  {
    medicines: [...LOWERS_PRESSURE, ...SEDATING],
    why: 'They lower blood pressure or sedate, which makes people light-headed.',
  },
];
const nausea = [
  {
    medicines: ['Adenosine', 'Adrenaline', ...OPIATES, 'Ketamine', 'Tramadol'],
    why: 'Nausea is on their page.',
  },
  {
    medicines: [
      'Amiodarone',
      ...ANTIBIOTICS,
      'Glucagon',
      ...GTN,
      'Ipratropium',
      'Labetalol',
      'Levetiracetam',
      MAGNESIUM,
      'Metaraminol',
      'Methoxyflurane',
      'Naloxone',
      ...NSAIDS,
      'Oxytocin',
      PREDNISONE,
      TRANEXAMIC,
    ],
    why: 'Nausea is a known effect, although not on their page.',
  },
];
const flushing = [
  {
    medicines: ['Adenosine', ...GTN, MAGNESIUM, 'Ondansetron', 'Oxytocin'],
    why: 'Flushing is on their page.',
  },
  {
    medicines: ['Atropine', CALCIUM, 'Morphine'],
    why: 'Flushing is a known effect, although not on their page.',
  },
];
const fastHeart = [
  {
    medicines: [
      'Adrenaline',
      'Atropine',
      ...GTN,
      'Ipratropium',
      'Ketamine',
      'Naloxone',
      'Oxytocin',
      'Salbutamol',
    ],
    why: 'A fast heart rate is on their page.',
  },
  { medicines: ['Glucagon'], why: 'A fast heart rate is a known effect.' },
];
const extraBeats = {
  medicines: ['Adenosine', 'Adrenaline', CALCIUM, 'Tenecteplase', 'Atropine', 'Salbutamol'],
  why: 'They can all cause abnormal heart rhythms.',
};
const slowHeart = [
  {
    medicines: [...SLOWS_HEART, 'Fentanyl', 'Suxamethonium', 'Atropine'],
    why: 'A slow heart rate is on their page (Atropine: if given slowly).',
  },
  {
    medicines: ['Morphine', MAGNESIUM, ...LOCAL_ANAESTHETICS],
    why: 'A slow heart rate is a known effect.',
  },
];
const highPressure = [
  {
    medicines: ['Adrenaline', 'Ketamine', 'Metaraminol', 'Naloxone', ...STEROIDS],
    why: 'High blood pressure is on their page (the steroids: by keeping fluid).',
  },
];
const lowPressure = [
  { medicines: LOWERS_PRESSURE, why: 'Low blood pressure is on their page, or is their action.' },
  {
    medicines: [
      'Ketamine',
      'Olanzapine',
      'Oxytocin',
      'Methoxyflurane',
      'Tenecteplase',
      ...LOCAL_ANAESTHETICS,
      TRANEXAMIC,
    ],
    why: 'Low blood pressure is a known effect of a large or fast dose, or of shock.',
  },
];
const poorBreathing = [
  {
    medicines: [...SEDATING, 'Methoxyflurane', 'Tramadol'],
    why: 'They sedate, which can slow or stop breathing.',
  },
  { medicines: [...PARALYSING, MAGNESIUM], why: 'They weaken or stop the breathing muscles.' },
];
const stings = [
  { medicines: INJECTED, why: 'They are injected, and many sting or irritate the vein.' },
];
const itch = [
  { medicines: [...OPIATES, 'Tramadol'], why: 'Itch is a known effect of opiates.' },
  { medicines: PARALYSING, why: 'They can release histamine.' },
];
const blurred = [
  {
    medicines: ['Atropine', 'Ipratropium', 'Tramadol', 'Olanzapine', 'Ketamine', 'Midazolam'],
    why: 'Blurred vision is on their page or is a known effect.',
  },
];
const mildAllergy = [
  {
    medicines: ['Loratadine', ...STEROIDS, 'Adrenaline'],
    why: 'They are all used in allergy.',
  },
];
const airwayDisease = [{ medicines: ASTHMA_AND_COPD, why: 'They are used in asthma or COPD.' }];
const cardiacArrest = {
  medicines: ['Adrenaline', 'Amiodarone'],
  why: 'They are given in cardiac arrest.',
};
const hyperkalaemia = [{ medicines: HYPERKALAEMIA, why: 'They are used for high potassium.' }];
const crush = [
  {
    medicines: [...HYPERKALAEMIA, TRANEXAMIC],
    why: 'They are all given for crush injury (CPG 4.5).',
  },
];
const heartAttack = [
  { medicines: HEART_ATTACK, why: 'They are used in STEMI or its complications.' },
];
const pain = [{ medicines: PAIN, why: 'They are all used for pain.' }];
const painfulInjury = {
  medicines: [...PAIN, TRANEXAMIC],
  why: 'It is a painful or bleeding injury, so they may be given.',
};
const intubation = [{ medicines: INTUBATION, why: 'They are used around intubation.' }];
const paralysis = [{ medicines: PARALYSING, why: 'Both are neuromuscular blockers.' }];
const lastDays = [
  {
    medicines: [...OPIATES, 'Midazolam', 'Droperidol'],
    why: 'They are all used in the last days of life (CPG 1.14).',
  },
];
const dysreflexia = [
  {
    medicines: [...OPIATES, ...GTN, 'Labetalol'],
    why: 'They are used in autonomic dysreflexia (CPG 12.1), or lower blood pressure.',
  },
];
const lowersHighPressure = [
  { medicines: ['Labetalol', ...GTN, METOPROLOL], why: 'They all lower blood pressure.' },
];
const lungFluid = [
  { medicines: [...GTN, ...OPIATES, 'Midazolam'], why: 'They are used in it, or for anxiety.' },
];
const sepsis = {
  medicines: [...ANTIBIOTICS, 'Adrenaline', 'Metaraminol'],
  why: 'They are used in sepsis: antibiotics, or treatment of shock.',
};
const clotting = [
  {
    medicines: ['Aspirin', 'Clopidogrel', 'Ticagrelor', 'Ibuprofen'],
    why: 'They all act against platelets.',
  },
];
const localAnaesthetic = [{ medicines: LOCAL_ANAESTHETICS, why: 'Both are local anaesthetics.' }];
const widensVessels = [
  {
    medicines: [...GTN, MAGNESIUM, 'Amiodarone', 'Labetalol', 'Droperidol', 'Morphine'],
    why: 'They widen blood vessels too.',
  },
];
const opensAirways = [
  {
    medicines: ['Ipratropium', 'Salbutamol', 'Adrenaline', 'Atropine', MAGNESIUM, 'Ketamine'],
    why: 'They open the airways too.',
  },
];
const relievesPain = [
  {
    medicines: [...OPIATES, 'Tramadol', 'Ketamine', 'Paracetamol', ...NSAIDS, 'Methoxyflurane'],
    why: 'They are pain relief too.',
  },
];

/* ---------- Every point, by topic (the card keys of quizCards.js) ---------- */

const contraindications = [
  {
    point: 'Known severe allergy.',
    notFor: [
      { medicines: ANTIBIOTICS, why: 'Their page says it as an allergy to cephalosporins.' },
    ],
  },
  { point: 'None.' },
  { point: 'Known severe allergy to iodine.' },
  {
    point: 'If torsades de pointes is present or has occurred.',
    notFor: [
      {
        medicines: ['Droperidol', 'Ondansetron', 'Oxytocin', 'Loratadine', 'Olanzapine'],
        why: 'They can lengthen the QT interval, which leads to torsades.',
      },
    ],
  },
  { point: 'Third trimester of pregnancy.', notFor: pregnancy },
  {
    point: 'Known severe allergy to cephalosporins.',
    notFor: [{ medicines: ANTIBIOTICS, why: 'Both are cephalosporins.' }],
  },
  {
    point: 'Anaphylaxis to cephalosporins.',
    notFor: [{ medicines: ANTIBIOTICS, why: 'Both are cephalosporins.' }],
  },
  { point: 'Aged less than 12 years.', notFor: underTwelve },
  {
    point: 'Pregnancy (unless indicated for acute behavioural disturbance).',
    notFor: pregnancy,
  },
  {
    point: 'Systolic BP less than 110 mmHg.',
    notFor: [
      {
        medicines: [...LOWERS_PRESSURE, 'Ketamine', 'Ibuprofen'],
        why: 'Low blood pressure or shock is a contraindication or caution for them.',
      },
    ],
  },
  {
    point: 'Heart rate less than 40/minute.',
    notFor: [
      { medicines: [...SLOWS_HEART, ...GTN], why: 'They can make a slow heart rate worse.' },
    ],
  },
  {
    point: 'Heart rate greater than 150/minute.',
    notFor: [
      { medicines: ['Adrenaline', 'Atropine', ...GTN], why: 'They speed the heart up further.' },
    ],
  },
  {
    point: 'Ventricular tachycardia.',
    notFor: [
      {
        medicines: ['Adenosine', 'Adrenaline', 'Atropine', ...GTN],
        why: 'They are not for VT, or can make it worse.',
      },
      { medicines: ['Amiodarone'], why: 'Two kinds of VT are contraindications on its page.' },
    ],
  },
  { point: 'Pregnancy.', notFor: pregnancy },
  { point: 'Local infection in the area of injection.', notFor: infectedSkin },
  { point: 'Age less than one year.', notFor: underOne },
  {
    point: 'Personal or family history of malignant hyperthermia.',
    notFor: [{ medicines: ['Suxamethonium', 'Methoxyflurane'], why: 'It is on both pages.' }],
  },
  { point: 'Known renal impairment.', notFor: failingKidneys },
  { point: 'Aged less than 12 years (analgesia only).', notFor: underTwelve },
  { point: 'Renal failure.', notFor: failingKidneys },
  {
    point: 'Suspected serotonin syndrome.',
    notFor: [
      {
        medicines: ['Tramadol', 'Fentanyl', 'Droperidol'],
        why: 'They can cause or worsen serotonin syndrome.',
      },
    ],
  },
  {
    point:
      'Endotracheal tube position has not been confirmed by capnography (this does not apply if the indication is for RSI).',
    notFor: [
      {
        medicines: INTUBATION,
        why: 'They are given around intubation, where the tube must be checked first.',
      },
    ],
  },
  { point: 'Local infection at the site of injection.', notFor: infectedSkin },
  {
    point:
      'Additionally, for fascia iliaca block:\nPrevious surgery in the groin.\nAged less than 12 years.',
    never: 'It names a block that only Ropivacaine is used for.',
  },
];

const cautions = [
  { point: 'Pregnancy.', notFor: pregnancy },
  { point: 'None.' },
  {
    point:
      'At risk of bleeding. If there are any cautions present within the fibrinolytic therapy checklist, personnel must seek clinical advice.',
    notFor: [
      raisesBleeding,
      { medicines: LOCAL_ANAESTHETICS, why: 'Blood thinners are a caution.' },
    ],
  },
  {
    point: 'Altered level of consciousness. This will increase and prolong the effects.',
    notFor: [
      { medicines: [...SEDATING, 'Methoxyflurane', 'Tramadol'], why: 'They sedate.' },
      { medicines: TABLETS, why: 'They are swallowed, which needs an alert patient.' },
      { medicines: ['Ondansetron'], why: 'Its page says not to use it in this setting.' },
    ],
  },
  {
    point:
      'Parkinson’s disease. There is a risk of worsening the movement disorder associated with Parkinson’s disease.',
    notFor: [
      { medicines: ['Droperidol', 'Olanzapine'], why: 'Both block dopamine, which worsens it.' },
    ],
  },
  {
    point:
      'Aged less than one year. Children under the age of one year are at increased risk of respiratory depression following opiate administration.',
    notFor: underOne,
  },
  {
    point: 'The patient is frail.',
    notFor: [
      {
        medicines: [...SEDATING, 'Methoxyflurane', 'Ibuprofen', 'Tramadol'],
        why: 'Being 75 or over, particularly if frail, is a caution on their page.',
      },
      {
        medicines: [...FIBRINOLYSIS, 'Atropine', 'Rocuronium'],
        why: 'Their dose, effects or cautions depend on age or on needing care.',
      },
    ],
  },
  {
    point:
      'Signs of shock. The patient’s reduced cardiac output may fall further with GTN administration.',
    never: 'It names GTN.',
  },
  {
    point:
      'Dysrhythmia. This may cause a reduced cardiac output which may fall further with GTN administration.',
    never: 'It names GTN.',
  },
  {
    point: 'Has taken a phosphodiesterase inhibitor in the last 24 hours. See common interactions.',
    notFor: [
      {
        medicines: ['Labetalol', METOPROLOL],
        why: 'Their page warns about other medicines that lower blood pressure.',
      },
    ],
  },
  {
    point: 'Aged less than five years.',
    notFor: [
      ...underOne,
      {
        medicines: ['Glucagon', TRANEXAMIC],
        why: 'The dose changes, or advice is needed, under five years.',
      },
    ],
  },
  {
    point: 'Taking an anticoagulant (ring blocks).',
    notFor: [raisesBleeding, { medicines: LOCAL_ANAESTHETICS, why: 'It is on both pages.' }],
  },
  {
    point: 'Age greater than or equal to 75 years, particularly if frail.',
    notFor: [
      {
        medicines: [...SEDATING, 'Methoxyflurane', 'Ibuprofen', 'Tramadol', ...GTN],
        why: 'Age 75 or over, or being frail, is a caution on their page.',
      },
      {
        medicines: [...FIBRINOLYSIS, 'Atropine', 'Rocuronium'],
        why: 'Their dose, effects or cautions depend on age or on needing care.',
      },
    ],
  },
  { point: 'Administration within a confined space.' },
  {
    point: 'Acute exacerbation of chronic pain.',
    notFor: [
      {
        medicines: [...OPIATES, 'Ketamine', 'Midazolam', 'Tramadol', 'Droperidol'],
        why: 'CPG 1.19 says to avoid them if possible, or it is arguable.',
      },
    ],
  },
  { point: 'Known renal impairment.', notFor: failingKidneys },
  {
    point: 'Intoxication. This will increase and prolong the effects.',
    notFor: [{ medicines: [...SEDATING, 'Methoxyflurane', 'Tramadol'], why: 'They sedate too.' }],
  },
  {
    point: 'Predicted difficult intubation (this only applies if the indication is for RSI).',
    notFor: intubation,
  },
  {
    point: 'Taking an anticoagulant.',
    notFor: [raisesBleeding, { medicines: LOCAL_ANAESTHETICS, why: 'It is on both pages.' }],
  },
  { point: 'Predicted difficult intubation.', notFor: intubation },
  {
    point: 'More than ten minutes of CPR.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Non-compressible vascular puncture within the last 24 hours.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Internal bleeding within the last six weeks.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Lumbar puncture or epidural insertion within the last six weeks.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'TIA within the last three months.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Known bleeding disorder.',
    notFor: [
      raisesBleeding,
      { medicines: LOCAL_ANAESTHETICS, why: 'A needle block is riskier if the patient bleeds.' },
    ],
  },
  {
    point: 'Systolic BP greater than 180 mmHg or diastolic BP greater than 110 mmHg.',
    notFor: [
      fibrinolysisChecklist,
      raisesBleeding,
      {
        medicines: ['Adrenaline', 'Ketamine', 'Metaraminol', 'Naloxone'],
        why: 'They raise blood pressure.',
      },
    ],
  },
  {
    point: 'Known to be pregnant or less than two weeks postpartum.',
    notFor: pregnancy,
  },
  {
    point: 'Time of onset of symptoms was greater than 12 hours ago.',
    notFor: [fibrinolysisChecklist, { medicines: ['Ticagrelor'], why: 'It is for STEMI too.' }],
  },
  {
    point: 'Requires assistance with their activities of daily living.',
    notFor: [
      fibrinolysisChecklist,
      {
        medicines: [...SEDATING, 'Methoxyflurane', 'Ibuprofen', 'Tramadol', ...GTN, 'Rocuronium'],
        why: 'Being frail or needing long-term care is a caution on their page.',
      },
    ],
  },
  {
    point: 'Severe comorbidities that significantly limit their life expectancy.',
    notFor: [
      fibrinolysisChecklist,
      { medicines: ['Rocuronium'], why: 'A very poor prognosis is a caution on its page.' },
    ],
  },
  {
    point: 'Suspected aortic dissection.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Major surgery, major trauma or severe brain injury within the last six weeks.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Intracranial surgery within the last six months.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Ischaemic stroke within the last six months.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Previous intracerebral haemorrhage.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'Known cerebral aneurysm, arteriovenous malformation or tumour.',
    notFor: [fibrinolysisChecklist, raisesBleeding],
  },
  {
    point: 'At risk of bleeding.',
    notFor: [
      raisesBleeding,
      { medicines: LOCAL_ANAESTHETICS, why: 'Taking a blood thinner is a caution on their page.' },
    ],
  },
];

const adverse = [
  { point: 'Bradycardia and/or sinus pause which may be up to 30 seconds.', notFor: slowHeart },
  {
    point: 'Shortness of breath and/or an urge to breathe deeply.',
    notFor: [{ medicines: ['Labetalol', METOPROLOL], why: 'They can cause bronchospasm.' }],
  },
  { point: 'Feeling light-headed.', notFor: lightHeaded },
  { point: 'Nausea and flushing.', notFor: [...nausea, ...flushing] },
  {
    point: 'Feeling of chest pressure and/or severe apprehension.',
    notFor: [
      {
        medicines: ['Adrenaline', 'Ketamine', 'Naloxone', 'Salbutamol'],
        why: 'They can cause anxiety or strain on the heart.',
      },
    ],
  },
  { point: 'Tachycardia.', notFor: fastHeart },
  { point: 'Tachydysrhythmia.', notFor: [extraBeats, ...fastHeart] },
  {
    point: 'Myocardial ischaemia.',
    notFor: [
      {
        medicines: ['Adenosine', 'Atropine', 'Salbutamol', 'Metaraminol'],
        why: 'They make the heart work harder or cause chest pressure.',
      },
    ],
  },
  { point: 'Ventricular ectopy.', notFor: [extraBeats] },
  { point: 'Hypertension.', notFor: highPressure },
  { point: 'Nausea and vomiting.', notFor: nausea },
  {
    point: 'Tremor, anxiety and sweating.',
    notFor: [
      {
        medicines: ['Salbutamol', 'Naloxone', 'Adenosine'],
        why: 'Tremor, sweating or apprehension is on their page.',
      },
    ],
  },
  {
    point: 'Hyperglycaemia.',
    notFor: [
      {
        medicines: [...STEROIDS, 'Glucagon', GLUCOSE_GEL, 'Salbutamol'],
        why: 'They raise blood glucose.',
      },
    ],
  },
  { point: 'Hypotension.', notFor: lowPressure },
  { point: 'Lightheadedness.', notFor: lightHeaded },
  { point: 'Bradydysrhythmia.', notFor: slowHeart },
  { point: 'Increased bleeding.', notFor: [raisesBleeding] },
  {
    point: 'Confusion. Particularly in the elderly or those with intellectual impairment.',
    notFor: [
      {
        medicines: [...SEDATING, 'Methoxyflurane', 'Tramadol', 'Levetiracetam', 'Ipratropium'],
        why: 'They sedate, or have the same kind of action as Atropine.',
      },
    ],
  },
  {
    point: 'Dry mouth.',
    notFor: [
      {
        medicines: ['Atropine', 'Ipratropium', 'Tramadol', 'Loratadine', 'Olanzapine'],
        why: 'Dry mouth is on their page or is a known effect.',
      },
      { medicines: [...OPIATES, 'Droperidol'], why: 'Dry mouth is a known effect.' },
    ],
  },
  { point: 'Blurred vision.', notFor: blurred },
  {
    point: 'Venous irritation including redness and pain at the site of injection.',
    notFor: stings,
  },
  {
    point: 'Tingling sensation.',
    notFor: [
      {
        medicines: [...LOCAL_ANAESTHETICS, 'Adenosine'],
        why: 'Tingling is on their page (too large a dose) or is a known effect.',
      },
    ],
  },
  {
    point: 'Rapid administration may cause dysrhythmias.',
    notFor: [
      extraBeats,
      {
        medicines: [
          'Amiodarone',
          'Droperidol',
          MAGNESIUM,
          'Ondansetron',
          'Suxamethonium',
          BICARBONATE,
          ...LOCAL_ANAESTHETICS,
        ],
        why: 'They can disturb the heart rhythm.',
      },
    ],
  },
  { point: 'None.' },
  {
    point: 'Hypotension. This may occur if a large IV dose is administered rapidly.',
    notFor: lowPressure,
  },
  { point: 'Respiratory depression.', notFor: poorBreathing },
  { point: 'Bradycardia.', notFor: slowHeart },
  {
    point: 'Sedation.',
    notFor: [
      {
        medicines: [...SEDATING, 'Methoxyflurane', 'Tramadol', 'Levetiracetam'],
        why: 'Sedation is on their page, or is a known effect.',
      },
    ],
  },
  { point: 'Itch.', notFor: itch },
  {
    point: 'Euphoria.',
    notFor: [
      {
        medicines: [...OPIATES, 'Tramadol', 'Ketamine', 'Midazolam', 'Methoxyflurane', ...STEROIDS],
        why: 'Euphoria is a known effect.',
      },
    ],
  },
  { point: 'Flushing.', notFor: flushing },
  {
    point: 'Headache.',
    notFor: [
      { medicines: [...GTN, 'Ondansetron'], why: 'Headache is on their page.' },
      {
        medicines: [
          'Adenosine',
          'Adrenaline',
          'Ipratropium',
          'Levetiracetam',
          'Loratadine',
          'Metaraminol',
          'Methoxyflurane',
          'Oxytocin',
          'Salbutamol',
          'Tramadol',
        ],
        why: 'Headache is a known effect, although not on their page.',
      },
    ],
  },
  {
    point: 'Fatigue.',
    notFor: [
      { medicines: STEROIDS, why: 'Fatigue is on both pages.' },
      {
        medicines: [
          ...SEDATING,
          'Tramadol',
          'Methoxyflurane',
          'Labetalol',
          METOPROLOL,
          'Levetiracetam',
          'Loratadine',
        ],
        why: 'They sedate, or tiredness is a known effect.',
      },
    ],
  },
  {
    point: 'Renal impairment.',
    notFor: [{ medicines: ['Methoxyflurane', ...NSAIDS], why: 'They can harm the kidneys.' }],
  },
  { point: 'Blurred vision. This usually only occurs with repeated doses.', notFor: blurred },
  { point: 'Transient hypertension.', notFor: highPressure },
  { point: 'Apnoea.', notFor: poorBreathing },
  {
    point: 'Hallucinations.',
    notFor: [
      {
        medicines: ['Atropine', ...OPIATES, 'Tramadol', 'Midazolam', 'Methoxyflurane'],
        why: 'Confusion or hallucinations are on their page or are a known effect.',
      },
    ],
  },
  {
    point: 'Bronchospasm.',
    notFor: [
      {
        medicines: [METOPROLOL, 'Labetalol', 'Adenosine', ...NSAIDS],
        why: 'Their page warns that they can cause bronchospasm.',
      },
      { medicines: ['Morphine'], why: 'It releases histamine.' },
    ],
  },
  { point: 'Stinging at the time of injection.', notFor: stings },
  { point: 'Flushing. Particularly if administered rapidly.', notFor: flushing },
  { point: 'Hypotension. Particularly if administered rapidly.', notFor: lowPressure },
  {
    point: 'Muscle weakness. This is usually only seen with doses exceeding 20 mmol.',
    notFor: [{ medicines: PARALYSING, why: 'They cause muscle weakness by design.' }],
  },
  {
    point:
      'Hypertension. This usually only occurs when boluses greater than 1 mg are administered in an adult.',
    notFor: highPressure,
  },
  { point: 'Bradycardia. See cautions.', notFor: slowHeart },
  {
    point: 'Amnesia.',
    notFor: [
      { medicines: ['Midazolam', 'Ketamine', 'Methoxyflurane'], why: 'Memory loss is known.' },
    ],
  },
  { point: 'Histamine release and itch.', notFor: itch },
  {
    point: 'Sweating.',
    notFor: [
      {
        medicines: ['Naloxone', 'Adrenaline', ...OPIATES, 'Tramadol'],
        why: 'Sweating is on their page or is a known effect.',
      },
    ],
  },
  {
    point: 'Abdominal cramping.',
    notFor: [
      {
        medicines: ['Oxytocin', ...NSAIDS, 'Naloxone', PREDNISONE],
        why: 'They can upset the stomach or gut.',
      },
    ],
  },
  {
    point: 'Gastrointestinal reflux.',
    notFor: [
      {
        medicines: [...STEROIDS, ...NSAIDS, 'Clopidogrel', 'Ticagrelor'],
        why: 'They can cause indigestion.',
      },
    ],
  },
  {
    point: 'Tremor.',
    notFor: [
      {
        medicines: ['Salbutamol', 'Adrenaline', 'Naloxone', 'Droperidol', 'Olanzapine'],
        why: 'Tremor or unwanted movements are on their page or known.',
      },
    ],
  },
  { point: 'Nausea and/or vomiting.', notFor: nausea },
  { point: 'Feeling light-headed or unusual.', notFor: lightHeaded },
];

const indications = [
  {
    point:
      'Patients aged greater than or equal to 12 years with SVT and a ventricular rate greater than or equal to 150/minute, and\nThe patient is not severely compromised, and\nThe rhythm fails to revert following two Valsalva manoeuvres.',
    notFor: [
      { medicines: ['Amiodarone', METOPROLOL], why: 'They are used for other fast rhythms.' },
    ],
  },
  {
    point: 'Cardiac arrest.',
    notFor: [
      cardiacArrest,
      {
        medicines: [CALCIUM, BICARBONATE, 'Salbutamol', MAGNESIUM, TRANEXAMIC],
        why: 'They are given for some causes of cardiac arrest.',
      },
      {
        medicines: ['Ketamine', 'Rocuronium', 'Metaraminol', 'Tenecteplase'],
        why: 'They have a use during or after cardiac arrest.',
      },
    ],
  },
  {
    point: 'Anaphylaxis.',
    notFor: [
      ...mildAllergy,
      { medicines: ['Salbutamol', 'Ipratropium'], why: 'They treat bronchospasm.' },
    ],
  },
  { point: 'Severe asthma.', notFor: airwayDisease },
  { point: 'Imminent respiratory arrest from COPD.', notFor: airwayDisease },
  {
    point: 'Bradycardia with moderate or severe cardiovascular compromise.',
    notFor: [{ medicines: ['Atropine', 'Adrenaline'], why: 'Both are used for bradycardia.' }],
  },
  {
    point: 'Stridor causing moderate or severe respiratory distress.',
    notFor: [{ medicines: STEROIDS, why: 'Steroids are used for croup, which causes stridor.' }],
  },
  {
    point: 'IN for clinically significant epistaxis.',
    notFor: [{ medicines: [TRANEXAMIC, 'Adrenaline'], why: 'Both are given IN for epistaxis.' }],
  },
  {
    point: 'Topical for clinically significant bleeding from a wound.',
    notFor: [{ medicines: [TRANEXAMIC], why: 'Its page mentions topical use on advice.' }],
  },
  {
    point: 'Cardiac arrest with VF or VT after three shocks.',
    notFor: [cardiacArrest, { medicines: [MAGNESIUM], why: 'It is given for torsades.' }],
  },
  {
    point: 'Adults with sustained VT in the absence of cardiac arrest.',
    notFor: [
      {
        medicines: [MAGNESIUM, LIGNOCAINE],
        why: 'Magnesium is given for torsades; lignocaine is used for VT elsewhere.',
      },
    ],
  },
  { point: 'Myocardial ischaemia.', notFor: heartAttack },
  { point: 'STEMI.', notFor: heartAttack },
  {
    point: 'Adults with bradycardia, particularly if the rhythm is narrow complex.',
    notFor: [{ medicines: ['Adrenaline', 'Atropine'], why: 'Both are used for bradycardia.' }],
  },
  { point: 'Organophosphate poisoning.' },
  { point: 'Release syndrome following crush injury in adults.', notFor: crush },
  { point: 'Suspected hyperkalaemia with severe ECG changes.', notFor: hyperkalaemia },
  {
    point: 'Cardiac arrest secondary to suspected hyperkalaemia.',
    notFor: [cardiacArrest, ...hyperkalaemia],
  },
  {
    point:
      'Sepsis, where the source of infection appears to be the soft tissues or joint, and:\nThe patient is aged greater than or equal to 12 years, and\nHas one or more clinical features indicating antibiotics, and\nTime to hospital is greater than 30 minutes.',
    notFor: [sepsis],
  },
  {
    point: 'Compound fracture',
    notFor: [painfulInjury],
  },
  {
    point: 'Large contaminated wound.',
    notFor: [painfulInjury, { medicines: ['Adrenaline'], why: 'It is put on bleeding wounds.' }],
  },
  { point: 'Following chest decompression.', notFor: [painfulInjury] },
  { point: 'Following amputation.', notFor: [painfulInjury] },
  {
    point: 'Suspected meningococcal septicaemia.',
    notFor: [{ medicines: ['Adrenaline', 'Metaraminol'], why: 'They treat the shock it causes.' }],
  },
  { point: 'STEMI in conjunction with fibrinolytic therapy.', notFor: heartAttack },
  {
    point:
      'Severe pain, usually in conjunction with an opiate, associated with one of the following:\nChronic use of opiates.\nSevere psychological distress.\nNausea and/or vomiting.',
    notFor: pain,
  },
  {
    point:
      'Management of nausea and agitation or pain that does not respond to an opiate during the last days of life.',
    notFor: [
      ...lastDays,
      { medicines: ['Ondansetron'], why: 'It is for nausea, so it is arguable.' },
    ],
  },
  {
    point: 'Vertigo.',
    notFor: [{ medicines: ['Ondansetron'], why: 'It is for the nausea vertigo causes.' }],
  },
  { point: 'Primary headache that is severe.', notFor: pain },
  { point: 'Moderate to severe pain.', notFor: pain },
  { point: 'Cardiogenic pulmonary oedema with severe anxiety.', notFor: lungFluid },
  { point: 'Rapid sequence intubation.', notFor: intubation },
  {
    point: 'Sedation post intubation.',
    notFor: [
      { medicines: ['Midazolam', 'Ketamine', ...OPIATES], why: 'They sedate or relieve pain.' },
    ],
  },
  {
    point: 'Control of pain, agitation, or shortness of breath during the last days of life.',
    notFor: lastDays,
  },
  {
    point: 'Autonomic dysreflexia, even if the patient cannot feel pain.',
    notFor: dysreflexia,
  },
  {
    point:
      'Hypoglycaemia when the patient cannot safely swallow glucose/food and IV access cannot be obtained.',
  },
  {
    point:
      'Hypoglycaemia in adults and children provided the patient is conscious enough to be able to swallow safely.',
  },
  {
    point: 'Hypoglycaemia in neonates.',
    notFor: [{ medicines: ['Glucagon'], why: 'It is for hypoglycaemia too.' }],
  },
  {
    point:
      'Cardiogenic pulmonary oedema and the patient is not rapidly improving with GTN SL and CPAP.',
    never: 'It names GTN.',
  },
  { point: 'Cardiogenic pulmonary oedema.', notFor: lungFluid },
  {
    point: 'Control of hypertension associated with autonomic dysreflexia.',
    notFor: [...dysreflexia, ...lowersHighPressure],
  },
  { point: 'STEMI', notFor: heartAttack },
  {
    point:
      'Adults with angioedema occurring during inter-hospital transfer for stroke clot retrieval.',
    notFor: mildAllergy,
  },
  {
    point: 'At risk of adrenal crisis or suspected to have adrenal crisis.',
    notFor: [
      { medicines: [PREDNISONE], why: 'It is a steroid too.' },
      { medicines: ['Metaraminol', 'Adrenaline'], why: 'They treat the low blood pressure.' },
    ],
  },
  { point: 'Severe or immediately life-threatening asthma.', notFor: airwayDisease },
  { point: 'Severe COPD or imminent respiratory arrest from COPD.', notFor: airwayDisease },
  {
    point: 'Moderate to severe pain, usually in combination with other medicines.',
    notFor: pain,
  },
  { point: 'Bronchospasm secondary to asthma or COPD.', notFor: airwayDisease },
  {
    point: 'Prominent bronchospasm secondary to airway burns, smoke inhalation or chest infection.',
    notFor: airwayDisease,
  },
  { point: 'Severe pain that has not been adequately controlled with an opiate.', notFor: pain },
  { point: 'Inducing dissociation.' },
  {
    point:
      'Acute behavioural disturbance causing a severe to immediately life-threatening risk to safety.',
    notFor: [
      {
        medicines: ['Midazolam', 'Droperidol', 'Olanzapine'],
        why: 'They are for acute behavioural disturbance too.',
      },
    ],
  },
  { point: 'Rapid sequence intubation (RSI).', notFor: intubation },
  {
    point: 'Significant movement during CPR that is interfering with resuscitation.',
    notFor: [
      { medicines: ['Rocuronium'], why: 'It is on its page too.' },
      { medicines: ['Midazolam', ...OPIATES], why: 'They sedate, so it is arguable.' },
    ],
  },
  {
    point:
      'Asthma with severe agitation that is impairing the ability to safely provide treatment or transport.',
    notFor: [...airwayDisease, { medicines: ['Midazolam'], why: 'It sedates.' }],
  },
  {
    point: 'Control of hypertension prior to fibrinolytic therapy for STEMI.',
    notFor: lowersHighPressure,
  },
  {
    point: 'Control of hypertension during inter-hospital transfer for STEMI.',
    notFor: lowersHighPressure,
  },
  {
    point: 'Control of hypertension during inter-hospital transfer for stroke clot retrieval.',
    notFor: lowersHighPressure,
  },
  {
    point: 'Control of hypertension associated with eclampsia.',
    notFor: [
      ...lowersHighPressure,
      { medicines: [MAGNESIUM, 'Midazolam'], why: 'They are given for eclampsia (CPG 8.4).' },
    ],
  },
  {
    point: 'Control of hypertension during inter-hospital transfer for acute aortic dissection.',
    notFor: lowersHighPressure,
  },
  { point: 'Subcutaneous injection for prophylaxis of pain associated with IV cannulation.' },
  {
    point: 'Subcutaneous injection for digital ring blocks for analgesia.',
    notFor: localAnaesthetic,
  },
  {
    point:
      'Intraosseous injection for significant bone pain associated with intraosseous administration.',
    notFor: [{ medicines: [...OPIATES, 'Ketamine'], why: 'They are pain relief too.' }],
  },
  { point: 'Minor allergic reactions confined to skin involvement.', notFor: mildAllergy },
  {
    point:
      'Itch or rash associated with anaphylaxis, provided all systemic signs of anaphylaxis are improving.',
    notFor: mildAllergy,
  },
  {
    point: 'Bronchospasm secondary to severe or immediately life-threatening asthma.',
    notFor: airwayDisease,
  },
  {
    point: 'Bronchospasm secondary to severe COPD or imminent respiratory arrest from COPD.',
    notFor: airwayDisease,
  },
  {
    point: 'If torsades de pointes is present or has occurred.',
    notFor: [{ medicines: ['Adrenaline'], why: 'It is given if the patient is in arrest.' }],
  },
  {
    point: 'Suspected eclampsia.',
    notFor: [
      {
        medicines: ['Labetalol', 'Midazolam', 'Levetiracetam'],
        why: 'They are given for eclampsia (CPG 8.4).',
      },
    ],
  },
  {
    point:
      'Acute moderate to severe pain if:\nAn opiate cannot be administered because of a contraindication or caution, or\nOpiate administration will be significantly delayed, or\nThere will be severe worsening of pain during a procedure or extrication.',
    notFor: pain,
  },
  {
    point:
      'Generalised seizures that continue for more than five minutes, or seizures are recurrent.',
    notFor: [{ medicines: ['Levetiracetam', MAGNESIUM], why: 'They are given for seizures too.' }],
  },
  {
    point: 'Sedation, for example, for joint relocation.',
    notFor: [
      {
        medicines: [...SEDATING, 'Methoxyflurane'],
        why: 'They sedate, or are used for painful procedures.',
      },
    ],
  },
  {
    point: 'Severe anxiety associated with COPD.',
    notFor: [{ medicines: OPIATES, why: 'They are used for severe anxiety in other settings.' }],
  },
  {
    point:
      'Control of anxiety or shortness of breath that does not respond to an opiate during the last days of life.',
    notFor: lastDays,
  },
  {
    point: 'Autonomic dysreflexia, even if patient cannot feel pain.',
    notFor: dysreflexia,
  },
  {
    point:
      'Opiate poisoning is suspected and the patient has a significantly impaired level of consciousness or significantly impaired breathing.',
  },
  {
    point: 'Excess adverse effects from administration of opiates.',
    notFor: [
      {
        medicines: ['Ondansetron', 'Droperidol', 'Loratadine'],
        why: 'They treat the nausea or itch opiates cause.',
      },
    ],
  },
  {
    point: 'Clinically significant nausea and/or vomiting.',
    notFor: [{ medicines: ['Droperidol'], why: 'It is for nausea and vomiting too.' }],
  },
  { point: 'Following normal birth.' },
  {
    point: 'Postpartum haemorrhage.',
    notFor: [{ medicines: ['Oxytocin', TRANEXAMIC], why: 'It is on both pages.' }],
  },
  { point: 'Mild or moderate pain.', notFor: pain },
  { point: 'Moderate to severe pain, in addition to other medicines.', notFor: pain },
  { point: 'Bronchospasm associated with asthma or COPD.', notFor: airwayDisease },
  {
    point: 'Croup.',
    notFor: [{ medicines: ['Adrenaline', 'Hydrocortisone'], why: 'They are used for it too.' }],
  },
  { point: 'Minor allergy associated with rash.', notFor: mildAllergy },
  { point: 'Neuromuscular blockade for RSI.', notFor: paralysis },
  { point: 'Release syndrome following crush injury.', notFor: crush },
  { point: 'Known or suspected hyperkalaemia with ECG changes.', notFor: hyperkalaemia },
  { point: 'Release syndrome following crush injury in an adult.', notFor: crush },
  { point: 'Known or suspected hyperkalaemia with severe ECG changes.', notFor: hyperkalaemia },
  {
    point: 'Cardiac arrest secondary to hyperkalaemia.',
    notFor: [cardiacArrest, ...hyperkalaemia],
  },
  { point: 'Suspected cyclic antidepressant poisoning with QRS prolongation.' },
  {
    point: 'Severe TBI and intubated with clinical signs of raised intracranial pressure.',
    notFor: [
      { medicines: INTUBATION, why: 'They are used around intubation or in severe TBI.' },
      { medicines: ['Levetiracetam', TRANEXAMIC], why: 'They are used in severe TBI.' },
    ],
  },
  { point: 'Neuromuscular blockade for rapid sequence intubation (RSI).', notFor: paralysis },
  { point: 'STEMI when following the fibrinolytic pathway.', notFor: heartAttack },
  {
    point:
      'STEMI, in conjunction with the primary PCI pathway, when requested by the accepting clinician.',
    notFor: heartAttack,
  },
  {
    point: 'Clinically significant bleeding or signs of hypovolaemia following trauma.',
    notFor: [
      {
        medicines: ['Adrenaline', CALCIUM],
        why: 'They have a use in bleeding, so it is arguable.',
      },
    ],
  },
  {
    point: 'Non-traumatic bleeding and shock is severe.',
    notFor: [{ medicines: ['Oxytocin'], why: 'It is for bleeding after birth.' }],
  },
  {
    point: 'Cardiac arrest secondary to trauma.',
    notFor: [cardiacArrest],
  },
  {
    point: 'Bleeding following tonsillectomy.',
    notFor: [
      { medicines: ['Adrenaline'], why: 'It is used for other bleeding, so it is arguable.' },
    ],
  },
  {
    point: 'Crush injury.',
    notFor: [...crush, { medicines: PAIN, why: 'It is a painful injury, so they may be given.' }],
  },
  { point: 'Antepartum haemorrhage if shock and/or bleeding is severe.' },
];

const ODD = 'With its name taken out it reads oddly, which gives it away.';
// The first sentence of each mechanism, as the test shows it (the medicine's name put as "It").
const mechanism = [
  {
    point:
      'It is an antidysrhythmic used for the treatment of paroxysmal supraventricular tachycardia (SVT).',
    notFor: [{ medicines: ['Amiodarone', METOPROLOL], why: 'They treat fast rhythms too.' }],
  },
  {
    point:
      'It stimulates alpha and beta receptors, with the predominant effects occurring at alpha 1, beta 1 and beta 2 receptors.',
    notFor: [{ medicines: ['Metaraminol', 'Salbutamol'], why: 'They act on some of these.' }],
  },
  {
    point: 'It is an antidysrhythmic with a broad spectrum of activity.',
    notFor: [
      {
        medicines: ['Adenosine', MAGNESIUM, METOPROLOL, 'Labetalol', LIGNOCAINE],
        why: 'They act on the heart rhythm too.',
      },
    ],
  },
  {
    point:
      'It (acetylsalicylic acid) has antiplatelet, antipyretic, anti-inflammatory and analgesic effects.',
    notFor: [{ medicines: ['Ibuprofen', 'Paracetamol'], why: 'They share most of these.' }],
  },
  {
    point:
      'It is a first-generation cephalosporin antibiotic with activity against gram-negative and gram- positive bacteria.',
    notFor: [{ medicines: ANTIBIOTICS, why: 'Both are cephalosporins.' }],
  },
  {
    point:
      'It is a cephalosporin antibiotic with broad activity against gram-negative and gram-positive bacteria.',
    notFor: [{ medicines: ANTIBIOTICS, why: 'Both are cephalosporins.' }],
  },
  { point: 'It has antiplatelet activity.', notFor: clotting },
  { point: 'It is a low molecular weight heparin (LMWH) anticoagulant.' },
  { point: 'It is an opiate analgesic.', notFor: relievesPain },
  {
    point: 'It provides a source of glucose that can be easily swallowed and is rapidly absorbed.',
  },
  { point: 'GTN is a vasodilator.', notFor: widensVessels },
  {
    point: 'It is a corticosteroid with anti-inflammatory and immunosuppressant actions.',
    notFor: [{ medicines: STEROIDS, why: 'Both are steroids.' }],
  },
  {
    point:
      'It is a non-steroidal anti-inflammatory drug (NSAID) that is predominantly used for treating pain.',
    notFor: [{ medicines: [...NSAIDS, 'Paracetamol'], why: 'They are used in the same way.' }],
  },
  { point: 'It is a bronchodilator.', notFor: opensAirways },
  {
    point: 'It is a beta-blocker and an alpha-blocker.',
    notFor: [{ medicines: [METOPROLOL], why: 'It is a beta-blocker too.' }],
  },
  {
    point: 'It is an anticonvulsant.',
    notFor: [{ medicines: ['Midazolam', MAGNESIUM], why: 'They are given for seizures too.' }],
  },
  { point: 'It is a local anaesthetic.', notFor: localAnaesthetic },
  { point: 'It is a non-sedating antihistamine.' },
  {
    point: 'It is an alpha receptor agonist.',
    notFor: [{ medicines: ['Adrenaline'], why: 'It acts on alpha receptors too.' }],
  },
  { point: 'It is an inhalational analgesic.' },
  {
    point: 'It is an immediate release beta blocker.',
    notFor: [{ medicines: ['Labetalol'], why: 'It is a beta-blocker too.' }],
  },
  { point: 'It is a benzodiazepine.' },
  { point: 'It is an opiate receptor antagonist (blocker).' },
  {
    point: 'It is an atypical antipsychotic.',
    notFor: [{ medicines: ['Droperidol'], why: 'It is an antipsychotic too.' }],
  },
  {
    point: 'It is an antiemetic.',
    notFor: [{ medicines: ['Droperidol'], why: 'It stops vomiting too.' }],
  },
  {
    point:
      'It inhibits the production of prostaglandins resulting in a reduction in pain and fever.',
    notFor: [{ medicines: NSAIDS, why: 'They act on prostaglandins too.' }],
  },
  { point: 'It is a neuromuscular blocker.', notFor: paralysis },
  { point: 'It is a fibrinolytic that accelerates the breakdown of blood clots.' },
  { point: 'It is an analgesic.', notFor: [...relievesPain, ...localAnaesthetic] },
  { point: 'It is the active ingredient in it chloride.', never: ODD },
  { point: 'It is the active ingredient in it sulphate.', never: ODD },
  {
    point:
      'It is a synthetic version of the naturally occurring hormone it which is normally released from the pituitary gland.',
    never: ODD,
  },
  { point: 'It is a prodrug that is metabolised to it in the liver.', never: ODD },
  { point: '8.4% it is a systemic alkalinising agent.', never: ODD },
  { point: 'It acid is an antifibrinolytic medicine.', never: ODD },
];

export const medicineTestChecks = { contraindications, cautions, adverse, indications, mechanism };
