// Reviewed related-guideline lists (feature 35, docs/related-guidelines.md), by guideline id: the
// lists the owner agreed in the editor page or approved as a group, as the Related guidelines card shows them. Written by
// scripts/sync-edits.js from Supabase's edits table every morning; do not edit by hand.
export const relatedReviewed = {
  'cpg-1-1': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-3',
        label: 'used-together',
        reason:
          "1.1's list is the limit; only 1.3 says when you may go beyond it, such as a Paramedic giving ketamine for dissociation, not 1.1's 'analgesia only'",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-10': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-7',
        label: 'used-together',
        reason:
          '1.10 codes a dysrhythmia by its compromise grade; 3.7 defines the grades and checks them against how the patient looks',
      },
      {
        to: 'cpg-7-1',
        label: 'used-together',
        reason:
          "Age does not change the code; for a child, 7.1's assessment triangle: two abnormal segments likely status two, three likely status one",
      },
      {
        to: 'cpg-1-11',
        label: 'used-together',
        reason:
          '1.11 triages a major incident with these codes and wristbands; a patient almost certain to die may be red, yet wait',
      },
      {
        to: 'cpg-1-26',
        label: 'used-together',
        reason:
          '1.26 scores status two and three patients; a worsening EWS prompts a status review, but a STEMI may score low',
      },
      {
        to: 'cpg-1-17',
        label: 'used-together',
        reason:
          'The status sets how often 1.17 records vital signs: every 10-15 minutes at status one or two, 20-30 at three',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-11': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-10',
        label: 'used-together',
        reason:
          "Primary triage uses status codes; 1.10's examples say which injuries are status one, two, three or four",
      },
      {
        to: 'cpg-1-12',
        label: 'used-together',
        reason:
          "1.12's Number criterion: tell the dispatcher how many need transport, and they arrange the resources, perhaps helicopters",
      },
      {
        to: 'cpg-5-4',
        label: 'used-together',
        reason:
          "1.11's HAZMAT rule is stay clear and call FENZ; 5.4's hydrogen sulphide: don't enter, wait for breathing apparatus, no rescue attempt",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-12': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-2',
        label: 'used-together',
        reason:
          "1.12 sends you to each guideline's time saving; trauma's: over 15 minutes if immediately life-threatening, over 30 if not",
      },
      {
        to: 'cpg-12-6',
        label: 'used-together',
        reason:
          "Stroke's own helicopter criteria: PASTA positive, clearly reaching a stroke hospital within four hours of onset, and saving over 30 minutes",
      },
      {
        to: 'cpg-1-11',
        label: 'used-together',
        reason:
          'Number: too many patients for road resources; at a major incident, 1.11 sends all dispatch contact through one point',
      },
      {
        to: 'cpg-12-10',
        label: 'used-together',
        reason:
          'A specific requirement for the request: 12.10 says air transport may be unsafe if morbidly obese, to discuss with the Air Desk',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-13': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          "A clear directive is one of 3.14's reasons not to start; futility is another, such as dying from cancer, even without one",
      },
      {
        to: 'cpg-1-14',
        label: 'used-together',
        reason:
          'The last goals-of-care category is comfort only; 1.14 follows the advance care plan and gives the opiate, midazolam and droperidol',
      },
      {
        to: 'cpg-10-3',
        label: 'used-together',
        reason:
          'A directive cannot refuse treatment for a life-threatening suicide attempt; 10.3 judges the threat to life, then treats and transports even with capacity',
      },
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          'A directive comes into effect only once capacity is lost; 1.4 holds the test: understand, weigh the consequences, remember, communicate',
      },
      {
        to: 'cpg-1-24',
        label: 'used-together',
        reason:
          "Only an active EPOA (a doctor finds no capacity, a lawyer activates it) can decline for the patient; family otherwise give the patient's views",
      },
    ],
    medicines: [],
    notGiven: [
      {
        medicine: '0.9% Sodium Chloride',
        noPage: true,
        reason:
          'IV for shock, with an allow natural death request: a resuscitative treatment for an illness or injury that is immediately life-threatening',
      },
    ],
  },
  'cpg-1-14': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-13',
        label: 'used-together',
        reason:
          "The advance care plan 1.14 follows; 1.13's last goals-of-care category limits treatment to comfort, and a clear plan must be complied with",
      },
      {
        to: 'cpg-1-3',
        label: 'used-together',
        reason:
          'A last days of life plan may come with pre-supplied medicines: 1.3 says give them, even outside your authority, if indicated with clear written instructions',
      },
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          '1.14 says only "an opiate": 1.18 prefers morphine in the last days of life and holds the doses, though here there is no total maximum',
      },
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          '1.14 calls treating sepsis usually inappropriate; 6.2: no routine antibiotics in the last days of life, as they can prolong dying',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-32',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-11',
      },
      {
        page: 'cpg-14-31',
      },
    ],
    notGiven: [],
    reversal: {
      medicine: 'cpg-14-33',
      reason: 'If opiates cause too much effect',
    },
  },
  'cpg-1-15': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'can-look-like-this',
        reason:
          '1.15 is not for deciding resuscitation is futile; 3.14 decides that: rigor mortis, lividity, a clear directive or futility',
      },
      {
        to: 'cpg-11-4',
        label: 'can-look-like-this',
        reason:
          'Rigidity, unreactive pupils and undetectable output can be severe hypothermia; 11.4 tells hypothermic arrest from a body that cooled after death',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-16': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-2',
        label: 'used-together',
        reason:
          "1.16's commonest patient at risk of hypercarbia: 2.2 starts oxygen only below 88%, not 92%, then titrates to 88-92%",
      },
      {
        to: 'cpg-3-6',
        label: 'used-together',
        reason:
          "1.16 sends an adult with cardiogenic pulmonary oedema there: PEEP at 10 cmH₂O, up to 15, not 1.16's 5",
      },
      {
        to: 'cpg-5-4',
        label: 'used-together',
        reason:
          '1.16 sends smoke inhalation there: oxygen only for suspected CO, by reservoir mask at 10 L/min, and SpO₂ is unreliable',
      },
      {
        to: 'cpg-7-3',
        label: 'used-together',
        reason:
          '1.16 keeps PEEP at 5 cmH₂O for newborns even in arrest; 7.3 ventilates without oxygen first, adding 10 L/min if the heart rate stays at 100 or below',
      },
      {
        to: 'cpg-2-5',
        label: 'used-together',
        reason:
          "When oxygen is not enough: 2.5's CPAP for an SpO₂ below 92% despite treatment (88% in COPD), the PEEP effect 1.16 explains",
      },
      {
        to: 'cpg-4-10',
        label: 'used-together',
        reason:
          "A 'specific indication': 4.10 gives oxygen routinely in severe TBI, even at an SpO₂ of 92% or more, usually by simple mask at 6 L/min",
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-1-17': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-26',
        label: 'used-together',
        reason:
          '1.17 never names it: 1.26 makes the EWS an extra vital sign, scored from these for status two and three patients',
      },
      {
        to: 'cpg-1-10',
        label: 'used-together',
        reason:
          'Status sets how often: every 10-15 minutes at status one or two, 20-30 at three; 1.10 sets the status, partly from vital signs',
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "1.17 gives no normal ranges; look up a child's heart rate, respiratory rate and systolic BP by age in 7.2's paediatric vital signs table",
      },
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          'Glucose is checked to rule out hypoglycaemia (diabetes, altered consciousness, seizure, stroke, poisoning); 5.3 treats below 3.5 mmol/litre',
      },
      {
        to: 'cpg-11-3',
        label: 'used-together',
        reason:
          'Above 40°C is potentially life-threatening; 11.3 cools fever from sepsis or poisoning above 40°C, and calls hyperthermia distinct from fever',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-18': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "1.18 sends you there for a child's paracetamol, ibuprofen, opiate, ketamine and lignocaine; ketamine is 1 mg/ml for analgesia, 10 mg/ml for dissociation",
      },
      {
        to: 'cpg-12-9',
        label: 'used-together',
        reason:
          '1.18 halves doses if frail; 12.9 says the elderly are less likely to get pain relief, and to avoid tramadol in dementia',
      },
      {
        to: 'cpg-1-27',
        label: 'can-look-like-this',
        reason:
          'Same ketamine: 0.2 mg/kg (max 20 mg) after enough opiate here; 1 mg/kg (max 150 mg) with oxygen and full monitoring there',
      },
      {
        to: 'cpg-13-6',
        label: 'can-look-like-this',
        reason:
          '1.18 sends headache there: no opiate or methoxyflurane for primary headache; droperidol 1.25 mg if severe',
      },
      {
        to: 'cpg-1-19',
        label: 'can-look-like-this',
        reason:
          "1.18 sends it there: the patient's own analgesia first, early droperidol, parenteral opiates avoided, no methoxyflurane",
      },
      {
        to: 'cpg-13-7',
        label: 'can-look-like-this',
        reason:
          'Oral analgesia from 1.18, but IV analgesia withheld unless pain is very severe and transport to ED is planned',
      },
      {
        to: 'cpg-1-14',
        label: 'similar',
        reason:
          'Same opiate then droperidol for pain, but SC preferred, no maximum, droperidol 1.25 mg IV or 2.5 mg IM/SC, repeated',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-37',
      },
      {
        page: 'cpg-14-21',
      },
      {
        page: 'cpg-14-46',
      },
      {
        page: 'cpg-14-29',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
      {
        page: 'cpg-14-23',
      },
      {
        page: 'cpg-14-25',
      },
      {
        page: 'cpg-14-41',
      },
      {
        page: 'cpg-14-31',
      },
      {
        page: 'cpg-14-11',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-13',
        reason:
          'for primary headache: opiates "should not be administered for primary headache" unless it has a secondary cause such as a bleed (13.6\'s words)',
      },
      {
        medicine: 'cpg-14-32',
        reason:
          'for primary headache: opiates "should not be administered for primary headache" unless it has a secondary cause such as a bleed (13.6\'s words)',
      },
      {
        medicine: 'cpg-14-29',
        reason: "for primary headache: it has no role (13.6's words)",
      },
      {
        medicine: 'cpg-14-29',
        reason:
          'for an acute exacerbation of chronic pain: such pain is "physiologically very different", and standard analgesic medicines are often not the most effective treatment (1.19\'s words)',
      },
      {
        medicine: 'cpg-14-21',
        reason:
          'with signs of shock, sepsis, dehydration or clinically significant bleeding: it can worsen renal impairment and increase the risk of bleeding (its own page, 14.21), although 1.18 calls it particularly useful for soft tissue and musculoskeletal pain',
      },
    ],
    reversal: {
      medicine: 'cpg-14-33',
      reason: 'If opiates cause too much effect',
    },
  },
  'cpg-1-19': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "1.19 sends you there for paracetamol, ibuprofen and early droperidol (0.625 mg once, an adjunct for chronic opiate use); 1.18's opiates, ketamine and midazolam are avoided here",
      },
      {
        to: 'cpg-13-2',
        label: 'can-look-like-this',
        reason:
          "1.19's own example: appendicitis on chronic lower abdominal pain; 13.2's red flags (tenderness, pain worse on movement) mean a doctor within two hours",
      },
      {
        to: 'cpg-1-14',
        label: 'similar',
        reason:
          "Same plan first, with the patient's usual clinicians, and often no transport; but 1.14 repeats opiates with no maximum, as those already on opiates may need more",
      },
      {
        to: 'cpg-13-7',
        label: 'similar',
        reason:
          'Same movement, heat and oral analgesia, with IV analgesia held back; but 13.7 allows one dose of methoxyflurane to mobilise, which 1.19 forbids',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-37',
      },
      {
        page: 'cpg-14-21',
      },
      {
        page: 'cpg-14-11',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
      {
        page: 'cpg-14-23',
      },
      {
        page: 'cpg-14-31',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-29',
        reason:
          "acute exacerbations of chronic pain are physiologically very different to other forms of acute pain, and standard analgesic medicines are often not the most effective treatment (1.19's nearest words, RL-AD)",
      },
    ],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-1-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "1.2's doses are for adults and children rounded to 50 kg or more; for 40 kg or less, 7.2's tables by weight rounded up",
      },
      {
        to: 'cpg-8-6',
        label: 'used-together',
        reason:
          "1.2 sends a newborn's restraint there: never in an adult's arms, but 8.6 allows skin to skin on the mother's chest under the stretcher belts",
      },
      {
        to: 'cpg-1-3',
        label: 'used-together',
        reason:
          "1.2's ISBAR call may ask permission; 1.3 says when treatment beyond your practice level's list needs it",
      },
      {
        to: 'cpg-1-9',
        label: 'similar',
        reason:
          'Another structured report: ISBAR to seek advice from someone not at the scene; IMIST AMBO to hand over in person, in 30-60 seconds',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-20': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          '1.20 may act without consent at medium to high risk; 1.4: a patient with capacity may decline transport even at serious risk, but not a notification the law requires',
      },
      {
        to: 'cpg-10-6',
        label: 'similar',
        reason:
          'Same shape: risk graded low to high, a plan to keep the person safe, a place of safety; consent needed at low risk, not for a high-risk referral',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-22': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-7',
        label: 'used-together',
        reason:
          'With no handover, ED learns only what you wrote; 1.7: a third party should understand what happened and why',
      },
      {
        to: 'cpg-1-9',
        label: 'similar',
        reason:
          "Both hand the patient to ED: 1.9 by IMIST AMBO in person, 1.22 by the ACS advice sheet's handover code instead",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-23': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-9',
        label: 'used-together',
        reason:
          'The radio call is a 30-second summary so ED can prepare; detailed history waits for the 1.9 handover in hospital',
      },
      {
        to: 'cpg-1-10',
        label: 'used-together',
        reason:
          'The call opens with the status code; 1.10 says what makes a patient status one, two, three or four',
      },
      {
        to: 'cpg-1-17',
        label: 'used-together',
        reason:
          'Only abnormal vital signs are read out, the GCS with its motor score, which 1.17 calls the most important component',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-24': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-1',
        label: 'used-together',
        reason:
          '1.24 sends sedation and restraint there: verbal de-escalation first unless the risk is severe, the minimum of each, and never face down',
      },
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          'Every branch here starts from capacity; 1.4 holds the test (explain-back after 2-3 minutes) and presumes it diminished with severely impaired vital signs',
      },
      {
        to: 'cpg-10-3',
        label: 'used-together',
        reason:
          "The first exception: 10.3 sets the threshold (a clear and genuine threat to life) and judges a poisoning's by dose, timing and Toxinz",
      },
      {
        to: 'cpg-10-6',
        label: 'used-together',
        reason:
          'The second exception: 10.6 needs high risk and no workable safety plan, and mental health advice first whenever feasible',
      },
      {
        to: 'cpg-1-20',
        label: 'used-together',
        reason:
          "1.24 sends you there: a report the law requires can't be declined; 1.20 says when it must be made and to which agency",
      },
      {
        to: 'cpg-1-13',
        label: 'used-together',
        reason:
          '1.24 weighs any advance directive when there is no capacity; 1.13 says when to comply, and to treat while unsure',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-25': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-10-5',
        label: 'used-together',
        reason:
          "1.25's psychological welfare step discusses support options; 10.5's MANERS follows up afterwards and at each shift's end",
      },
      {
        to: 'cpg-1-8',
        label: 'used-together',
        reason:
          'The debrief reflects on team performance, which 1.8 sets out: leadership, closed-loop communication, use of resources',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-26': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-17',
        label: 'used-together',
        reason:
          'The EWS is scored from vital signs; 1.17 holds the minimum set, temperature included, and how they mislead (a beta blocker hides tachycardia)',
      },
      {
        to: 'cpg-1-10',
        label: 'used-together',
        reason:
          'A worsening EWS prompts a status code review, but they can disagree: a STEMI may score low and is still status one',
      },
      {
        to: 'cpg-1-6',
        label: 'can-look-like-this',
        reason:
          "Aged residential care's DEWS uses the same colours, but no DEWS threshold mandates anything; an EWS of 5 or more reviews non-transport",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-27': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-15',
        label: 'used-together',
        reason:
          "1.27's 'limb alignment': 4.15 relocates a wrist, knee or ankle under its dose and checklist, unless hospital is under 15 minutes away",
      },
      {
        to: 'cpg-3-8',
        label: 'used-together',
        reason:
          "1.27's 'cardioversion': required unless unconscious; a paramedic without an ICP/CCP seeks clinical advice first (also 3.9)",
      },
      {
        to: 'cpg-5-1',
        label: 'can-look-like-this',
        reason:
          '1.27 sends agitation there: same 1 mg/kg IV (max 150 mg), but given every five minutes as required, not repeated only once',
      },
      {
        to: 'cpg-1-18',
        label: 'can-look-like-this',
        reason:
          "Same ketamine at a fifth of the dose: 0.2 mg/kg (max 20 mg) there; a patient already given its opiates has a caution, so halve 1.27's dose",
      },
      {
        to: 'cpg-4-13',
        label: 'similar',
        reason:
          "Same oxygen, one person monitoring and bag and mask ready, but 4.13's low-dose midazolam keeps the patient obeying commands at all times",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-23',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-31',
        reason:
          "routinely, for hallucinations after ketamine: with ketamine it commonly reduces the level of consciousness, and most hallucinations settle with explanation and time (14.23's words; RL-AJ)",
      },
    ],
  },
  'cpg-1-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-1',
        label: 'used-together',
        reason:
          "1.3 sends you there for each level's list; its example, a Paramedic giving ketamine for dissociation, is outside 1.1's 'analgesia only'",
      },
      {
        to: 'cpg-1-2',
        label: 'used-together',
        reason:
          "1.3's permission comes from seeking clinical advice; 1.2 says whom to call, with ISBAR, and to record who advised",
      },
      {
        to: 'cpg-1-8',
        label: 'used-together',
        reason:
          '1.3 lets you follow instructions from doctors or nurses on scene; 1.8 lets them use your kit only if they follow good practice, and records their name',
      },
      {
        to: 'cpg-1-14',
        label: 'used-together',
        reason:
          "1.3's example: anyone gives pre-supplied last-days medicines if indicated, with clear written instructions; 1.14 follows the care plan",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-24',
        label: 'used-together',
        reason:
          '1.4 lets a person legally able to consent decide; only 1.24 says who (a parent of an under-16, an active EPOA, a welfare guardian) and what to do if the patient resists',
      },
      {
        to: 'cpg-10-3',
        label: 'used-together',
        reason:
          "1.4's first exception: 10.3 judges the attempt's threat to life; if not life-threatening, a patient with capacity may decline the ED but not the crisis-team referral",
      },
      {
        to: 'cpg-10-6',
        label: 'used-together',
        reason:
          "1.4's second exception, but 10.6 sets the bar: high risk and no workable safety plan; screening high risk alone is not enough",
      },
      {
        to: 'cpg-1-13',
        label: 'used-together',
        reason:
          'Without capacity, 1.4 weighs any advance directive; 1.13 says when to comply: it is available, applies to now, and is clear',
      },
      {
        to: 'cpg-1-20',
        label: 'used-together',
        reason:
          '1.4 sends you there: a patient with capacity can decline care but not a report the law requires; 1.20 needs no consent to report',
      },
      {
        to: 'cpg-1-5',
        label: 'used-together',
        reason:
          'Capacity is the first condition of consent; 1.5 adds telling the patient about any student, and documenting whenever they decline',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-5': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          '1.5 sends you there: capacity means they can understand, weigh consequences, remember and communicate, checked by explain-back after 2-3 minutes',
      },
      {
        to: 'cpg-1-24',
        label: 'used-together',
        reason:
          'Without capacity, care may go ahead without consent; 1.24 says who may consent for the patient, and that family/whānau cannot unless legally able',
      },
      {
        to: 'cpg-3-4',
        label: 'similar',
        reason:
          "3.4 is the CPGs' one worked consent script: the condition, the clot, why early, and the rare fatal bleed, in plain words",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          '1.6 sends you there: explain, then after 2-3 minutes ask them to explain back; without all four abilities there is no capacity',
      },
      {
        to: 'cpg-1-24',
        label: 'used-together',
        reason:
          '1.6 sends you there to insist; 1.24 holds who may consent for the patient (parent, active EPOA, welfare guardian) and the TENR tool for resistance',
      },
      {
        to: 'cpg-1-26',
        label: 'used-together',
        reason:
          'The non-transport checklist considers the EWS; at 5 or more, or a red or blue vital sign, 1.26 requires the rationale documented',
      },
      {
        to: 'cpg-1-17',
        label: 'used-together',
        reason:
          'Before non-transport, 1.17 adds: vital signs if more than minor injury, a temperature in any non-trauma condition, and over 40°C means transport',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-6',
        label: 'used-together',
        reason:
          "Documentation matters most when a patient is not transported; 1.6's non-transport checklist is what it must show was done",
      },
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          'When a patient declines, 1.4 says document their capacity: the four abilities, with example wording',
      },
      {
        to: 'cpg-1-5',
        label: 'used-together',
        reason:
          'Consent need not be routinely documented, but a patient declining information or consent must be',
      },
      {
        to: 'cpg-1-17',
        label: 'used-together',
        reason:
          '1.7 sends you there for the set: respiratory rate, heart rate, BP, capillary refill, SpO₂, GCS and temperature; if any is not recorded, why',
      },
      {
        to: 'cpg-1-26',
        label: 'used-together',
        reason:
          "1.7's 'if applicable': 1.26 records an EWS for status two or three, preferably in the PRF's vital signs section",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          "3.14's arrest checklist is 1.8's team check in use: team leader identified, roles allocated, defibrillator screen visible to the leader",
      },
      {
        to: 'cpg-9-4',
        label: 'used-together',
        reason:
          "1.8's PACE example is an RSI; 9.4 assigns its roles and ends the team briefing with 'any concerns before proceeding?'",
      },
      {
        to: 'cpg-1-25',
        label: 'used-together',
        reason:
          "After a critical case, 1.25's hot debrief reflects on 1.8's teamwork: communication, leadership, use of time and resources",
      },
      {
        to: 'cpg-1-3',
        label: 'used-together',
        reason:
          '1.8 lets healthcare personnel on scene use your kit if they follow good practice; 1.3 says when you may follow their instructions',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-1-9': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-23',
        label: 'used-together',
        reason:
          'The radio call comes first, about 30 seconds of what ED needs to prepare; detailed history waits for this handover',
      },
      {
        to: 'cpg-1-26',
        label: 'used-together',
        reason:
          "1.9's T is treatment and trends; 1.26 puts the EWS and its trend in every handover",
      },
      {
        to: 'cpg-1-22',
        label: 'similar',
        reason:
          "Fit to sit hands over without speaking: ED reads your ACS from the advice sheet's handover code, so no clinical handover",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-10-1': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-10-2',
        label: 'used-together',
        reason:
          '10.1 says always assess mental status; 10.2 holds how (BATOMI), and many patients with abnormal mental status have a normal GCS',
      },
      {
        to: 'cpg-10-6',
        label: 'used-together',
        reason:
          'Depression and bipolar disorder raise the risk of suicide, and suicidal ideation is a sign of depression; 10.6 screens that risk',
      },
      {
        to: 'cpg-10-4',
        label: 'used-together',
        reason:
          'Personality disorders raise the risk of non-suicidal self-harm; 10.4 tells it from a suicide attempt by intent, not method',
      },
      {
        to: 'cpg-10-3',
        label: 'used-together',
        reason:
          'After an attempt, 10.3 judges the threat to life; a life-threatening attempt cannot be declined, even with capacity',
      },
      {
        to: 'cpg-5-1',
        label: 'used-together',
        reason:
          '10.1 adds safety for hallucinations or severe agitation; 5.1 names acute psychosis as a cause, but anxiety or distress alone is not agitation',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-10-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-10-1',
        label: 'used-together',
        reason:
          'Hallucinations and delusions are most common in schizophrenia and psychotic disorders; 10.1 holds those conditions and asks for this check every time',
      },
      {
        to: 'cpg-10-6',
        label: 'used-together',
        reason:
          'Suicidal ideation is the example 10.2 gives of harmful ideas; 10.6 grades the risk with its screening tool',
      },
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          '10.2 checks memory and insight; 1.4 tests them against the decision: after 2-3 minutes, can they explain it back?',
      },
      {
        to: 'cpg-12-9',
        label: 'used-together',
        reason:
          'Memory and orientation can be low for years in dementia; 12.9 says family and caregivers are the most likely to notice a change in mental status',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-10-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-24',
        label: 'used-together',
        reason:
          "10.3 sends you there: a life-threatening attempt can't be declined; 1.24 holds what to do if they resist: TENR, sedation only for safety, police",
      },
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          "If not life-threatening, a patient with capacity may decline the ED; 1.4: intoxication alone doesn't remove capacity, and suicidal intent isn't counted",
      },
      {
        to: 'cpg-5-5',
        label: 'used-together',
        reason:
          'Self-poisoning is treated there; 5.5 lets the mental health assessment happen in the community only if clearly not harmful and a competent adult observes',
      },
      {
        to: 'cpg-1-13',
        label: 'used-together',
        reason:
          "10.3 never says it: an advance directive can't refuse treatment for a life-threatening attempt; seek clinical advice if there is one",
      },
      {
        to: 'cpg-10-4',
        label: 'can-look-like-this',
        reason:
          '10.3 sends an attempt not considered genuine there: the same methods, such as cutting the wrists, but no intent to die, and no routine mental health assessment',
      },
      {
        to: 'cpg-10-6',
        label: 'similar',
        reason:
          'Same crisis-team referral and safety plan; with thoughts only, 10.6 grades risk by screening and makes ED a last resort',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-10-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-10-6',
        label: 'used-together',
        reason:
          '10.4 sends thoughts of suicide there; its screening tool grades the risk, and refusing to engage counts as high risk',
      },
      {
        to: 'cpg-4-21',
        label: 'used-together',
        reason:
          "Cutting is 10.4's first example; 4.21 checks function beyond the wound, sends its loss to ED, and can call an ECP to close it at home",
      },
      {
        to: 'cpg-5-5',
        label: 'used-together',
        reason:
          '5.5 sends self-harm poisoning here, and recommends ED if vital signs are abnormal or the dose is potentially harmful',
      },
      {
        to: 'cpg-10-1',
        label: 'used-together',
        reason:
          '10.4 never names it: personality disorder raises the risk of self-harm, and 10.1 says to communicate optimistically, encourage coping skills and set clear boundaries',
      },
      {
        to: 'cpg-10-3',
        label: 'can-look-like-this',
        reason:
          'Same methods, such as cutting the wrists, but meaning to die: 10.3 recommends an ED mental health assessment, and a crisis-team referral if declined',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-10-5': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-25',
        label: 'used-together',
        reason:
          "After a critical case, 1.25's hot debrief discusses psychological welfare and support options; MANERS then follows up",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-10-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-24',
        label: 'used-together',
        reason:
          'Without consent only if risk is high and no safety plan can be made; 10.6 sends the risk to personnel there: TENR, and police if resisting',
      },
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          "Low and medium risk may decline with capacity; 10.6 asks about alcohol and drugs, and 1.4: intoxication alone doesn't remove capacity, nor is suicidal intent counted",
      },
      {
        to: 'cpg-10-3',
        label: 'similar',
        reason:
          "Same crisis-team referral and safety plan; once they have acted, 10.3 judges the threat to life, and a life-threatening attempt can't be declined",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-11-1': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          "11.1's arrest care is added to 3.14's usual treatment: 15:2 even for an adult, an ETT within minutes (not after 10), IV drugs a very low priority",
      },
      {
        to: 'cpg-2-5',
        label: 'used-together',
        reason:
          "11.1 calls CPAP usually helpful; 2.5 lists drowning's pulmonary oedema for CPAP (adults only), with caution in shock, and 11.1's patient may be hypovolaemic",
      },
      {
        to: 'cpg-11-4',
        label: 'used-together',
        reason:
          '11.1 sends moderate to severe hypothermia to ED; 11.4 grades it by signs (thermometers are unreliable) and avoids IV fluid unless shock is severe',
      },
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          'A medical event such as hypoglycaemia may have caused the drowning, but 11.1 holds no glucose check; 5.3 treats below 3.5 mmol/litre',
      },
      {
        to: 'cpg-3-6',
        label: 'can-look-like-this',
        reason:
          'Same crackles and CPAP or PEEP, but drowning oedema comes from the circulation: no GTN, and fluid may be needed; 3.6 gives GTN 0.8 mg',
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-17',
        reason:
          "for drowning's pulmonary oedema: there is no role for it, as the fluid has come from the circulation and the patient may be hypovolaemic (11.1's nearest words, RL-AD)",
      },
    ],
  },
  'cpg-11-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "Joint pain is 11.2's first sign of decompression sickness, but 11.2 gives no analgesia; 1.18 holds it, an opiate titrated to effect for moderate or severe pain",
      },
      {
        to: 'cpg-4-16',
        label: 'can-look-like-this',
        reason:
          'Same cord signs: without trauma after a dive, 11.2 lays the patient flat, gives reservoir-mask oxygen and goes to a recompression ED, not an SCI centre',
      },
      {
        to: 'cpg-12-6',
        label: 'can-look-like-this',
        reason:
          'Sudden stroke-like signs during or just after ascent are arterial gas embolism, treated as decompression sickness, not by 12.6 at a stroke hospital',
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-11-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-8',
        label: 'used-together',
        reason:
          '11.3 sends seizures there: midazolam if generalised beyond five minutes; 11.3 adds that hyponatraemia can cause them and needs urgent advice',
      },
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          'Hypoglycaemia may occur, especially when severe; 11.3 says measure glucose and treat accordingly, and 5.3 holds how',
      },
      {
        to: 'cpg-5-1',
        label: 'used-together',
        reason:
          '11.3 has a low threshold for midazolam or ketamine but gives no dose; 5.1 holds them (2–3 mg midazolam IV, 1 mg/kg ketamine IV), after its olanzapine and droperidol steps',
      },
      {
        to: 'cpg-3-17',
        label: 'used-together',
        reason:
          '11.3 warns that potassium from heat-injured muscle causes dysrhythmias but holds no treatment; 3.17 grades the ECG: salbutamol, then calcium chloride and bicarbonate',
      },
      {
        to: 'cpg-6-10',
        label: 'can-look-like-this',
        reason:
          'Fever raises the set point: 6.10 gives paracetamol above 39 degrees for discomfort; 11.3 cools physically, and cools fever only above 40°C',
      },
      {
        to: 'cpg-5-5',
        label: 'can-look-like-this',
        reason:
          'Hot, agitated and seizing after medicines may be serotonin syndrome: 5.5 cools above 39°C, uses low-dose midazolam and avoids high-dose droperidol',
      },
      {
        to: 'cpg-11-4',
        label: 'similar',
        reason:
          'The mirror: same severity table and community criteria, but 11.3 cools at the scene before transport and repeats fluid; 11.4 avoids IV fluid and cannot rewarm',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-31',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [],
  },
  'cpg-11-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          'Prolonged shivering depletes glucose, and hypoglycaemia can also cause the exposure, but 11.4 holds no glucose check; 5.3 treats it',
      },
      {
        to: 'cpg-3-14',
        label: 'can-look-like-this',
        reason:
          "Hypothermic arrest changes 3.14's routine: no IV medicines, at most three shocks, ventilation 6/min not 10, and no compressions in PEA",
      },
      {
        to: 'cpg-6-2',
        label: 'can-look-like-this',
        reason:
          'Sepsis can bring the cold: 6.2 counts a fall in temperature as a sign in the elderly and gives 1–2 litres; 11.4 avoids IV fluid unless shock is severe',
      },
      {
        to: 'cpg-11-3',
        label: 'similar',
        reason:
          'The mirror: same severity table and community criteria, but 11.3 cools at the scene and repeats fluid; 11.4 only prevents further loss and avoids fluid',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-3',
        reason:
          "in cardiac arrest: do not administer IV medicines; 11.4's nearest words are that impaired cellular metabolism may impair the response to treatment (RL-AD)",
      },
      {
        medicine: 'cpg-14-4',
        reason: 'in cardiac arrest, as adrenaline',
      },
    ],
  },
  'cpg-12-1': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-2',
        label: 'used-together',
        reason:
          "The commonest stimulus is a full bladder: 12.2's checks of bag and tubing, then a flush, but straight to transport if septic",
      },
      {
        to: 'cpg-3-12',
        label: 'can-look-like-this',
        reason:
          "Bradycardia here is a reflex to the hypertension, treated by its cause; 3.12 sends bradycardia secondary to another condition to that condition's guideline",
      },
      {
        to: 'cpg-13-6',
        label: 'can-look-like-this',
        reason:
          'Headache with chronic cord impairment and high BP is dysreflexia: opiates are given here, which 13.6 withholds for primary headache',
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-3-5',
        label: 'similar',
        reason:
          'The same steps and target: an opiate, GTN SL every five minutes, then labetalol to SBP 140–160; 3.5 starts above 180 after fibrinolysis',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
      {
        page: 'cpg-14-17',
      },
      {
        page: 'cpg-14-24',
      },
      {
        name: "The patient's own enema",
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-24',
        reason:
          'with bradycardia: labetalol will further reduce the heart rate (its own page), yet 12.1 names bradycardia as a usual sign of dysreflexia and gives labetalol',
      },
    ],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-12-10': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-16',
        label: 'used-together',
        reason:
          "12.10's hypercarbia with oxygen: 1.16 names morbid obesity as high risk and titrates oxygen to the known normal SpO₂, or else 88-92%",
      },
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          '12.10 never mentions arrest: 3.14 routinely places the pads anterior/posterior for morbidly obese patients',
      },
      {
        to: 'cpg-9-7',
        label: 'used-together',
        reason:
          '12.10 considers PEEP 10 and a higher peak pressure; 9.7 ventilates obesity on its restrictive lung settings, and cautions PEEP in shock',
      },
      {
        to: 'cpg-9-3',
        label: 'used-together',
        reason:
          'Intubation is harder (ramp, video laryngoscope, bougie); 9.3 counts morbid obesity among the special circumstances that weigh where RSI happens',
      },
      {
        to: 'cpg-3-2',
        label: 'can-look-like-this',
        reason:
          'A flat or inverted T wave may be from obesity, but not from obesity alone; 3.2 reads the same T waves as silent ischaemia',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-12-11': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-17',
        label: 'used-together',
        reason:
          "3.17's commonest patient is on dialysis: calcium and bicarbonate, with a large flush between them, may justify a fistula or line when no other access can be gained",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-12-12': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          "12.12 sends arrest there; 3.14's anaphylaxis section escalates adrenaline to 3 then 5 mg in PEA and gives 2-3 litres of fluid",
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          '12.12 sends you there for a child\'s IM adrenaline and IV boluses: the "not cardiac arrest" row, not the arrest dose',
      },
      {
        to: 'cpg-12-4',
        label: 'can-look-like-this',
        reason:
          "Skin features alone, or a sting with only local swelling, aren't anaphylaxis: 12.4 gives loratadine and prednisone, and may not transport",
      },
      {
        to: 'cpg-2-1',
        label: 'can-look-like-this',
        reason:
          'Sudden unexplained bronchospasm may be anaphylaxis; 2.1 gives the same 0.5 mg IM adrenaline only once severe asthma fails nebulisers',
      },
      {
        to: 'cpg-2-6',
        label: 'can-look-like-this',
        reason:
          'Isolated mouth or face swelling over 30-60 minutes, with no shock or bronchospasm, is angioedema: nebulised adrenaline only, never IM or IV',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-3',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-26',
      },
    ],
    notGiven: [],
  },
  'cpg-12-13': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-2',
        label: 'used-together',
        reason:
          '12.13 sends hyperglycaemic fluid loss there: the same litre but over an hour, ketones measured, and always to ED',
      },
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          'Gastroenteritis vomits, but 12.13 gives no antiemetic; 12.5 gives ondansetron and still allows the patient to stay home if the problem is minor',
      },
      {
        to: 'cpg-12-16',
        label: 'can-look-like-this',
        reason:
          'Vomiting or diarrhoea in someone at risk of adrenal crisis (such as over a month of steroids): 12.16 gives hydrocortisone first and always transports',
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-12-15',
        label: 'can-look-like-this',
        reason:
          'If the loss is blood, fluid changes: 500 ml with the total minimised, as crystalloid worsens coagulopathy, and TXA if shock is severe',
        clinicalKnowledge: true,
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-12-14': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          '12.14 sends vomiting there with a low threshold (ondansetron 8 mg IV), but warns antiemetics may fail: blood in the stomach makes people vomit',
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "Most patients are children: look up 7.2's 'non-traumatic bleeding' TXA row, half the trauma row, since 12.14's IV dose is lower than trauma's",
      },
      {
        to: 'cpg-12-15',
        label: 'similar',
        reason:
          'Same 500 ml, 1 g TXA, warming and blood, but 12.15 gives TXA only if shock is severe; 12.14 gives it, nebulised too, for any sign of bleeding',
      },
      {
        to: 'cpg-12-3',
        label: 'similar',
        reason:
          'TXA also goes onto the bleeding site, IN with compression, but after IN adrenaline; nebulised adrenaline has no role after tonsillectomy',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-47',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
      {
        page: 'cpg-14-28',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-3',
        reason:
          'nebulised: it does not have a role in post tonsillectomy bleeding (12.14 gives no reason)',
      },
      {
        medicine: 'cpg-14-9',
        reason:
          'although the bleeding is commonly associated with infection, there is no role for antibiotics out of hospital',
      },
    ],
  },
  'cpg-12-15': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-14',
        label: 'can-look-like-this',
        reason:
          'Vomiting blood within three weeks of tonsillectomy is 12.14, not gut bleeding: TXA nebulised and IV even without hypovolaemia, to an ENT hospital',
      },
      {
        to: 'cpg-12-13',
        label: 'can-look-like-this',
        reason:
          'Hypovolaemia from fluid loss gets 1 litre, repeated as required; from bleeding, 500 ml with the total minimised, as fluid worsens coagulopathy',
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-4-23',
        label: 'similar',
        reason:
          'Same 500 ml boluses, warming, blood and metaraminol below 80 systolic, but 4.23 gives 2 g TXA with the first fluid; 12.15 gives 1 g only if shock is severe',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-47',
      },
      {
        page: 'cpg-14-28',
      },
    ],
    notGiven: [],
  },
  'cpg-12-16': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          'Adrenal crisis can cause hypoglycaemia, and 12.16 says "treat accordingly": 5.3\'s glucose, but glucagon may fail in adrenal insufficiency (14.15)',
      },
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          'If not responding rapidly with no obvious cause, 12.16 sends suspected sepsis there for antibiotics; 6.2 counts oral steroids as an impaired immune system',
      },
      {
        to: 'cpg-3-17',
        label: 'used-together',
        reason:
          '12.16 sends suspected hyperkalaemia there, with ICP/CCP backup; 3.17 treats by ECG changes: salbutamol, then calcium and bicarbonate',
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "12.16 sends you there for a child's hydrocortisone (IV 10 mg/ml, or IM undiluted) and metaraminol boluses",
      },
      {
        to: 'cpg-12-13',
        label: 'can-look-like-this',
        reason:
          "Vomiting or diarrhoea in someone at risk (such as over a month of steroids) is treated here: hydrocortisone first, not only 12.13's fluids",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-20',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-28',
      },
    ],
    notGiven: [],
  },
  'cpg-12-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          '12.2 checks for sepsis first, since a flush may precipitate severe sepsis; 6.2 holds the sepsis features, fluids and 2 g ceftriaxone',
      },
      {
        to: 'cpg-12-1',
        label: 'used-together',
        reason:
          "12.2 never says it: a blocked catheter is among 12.1's commonest triggers of autonomic dysreflexia, and then must be replaced urgently",
      },
      {
        to: 'cpg-6-7',
        label: 'can-look-like-this',
        reason:
          'Sediment in catheter urine is very common and is not a UTI; 6.7 judges a UTI by its flags, with significant haematuria or retention sent to ED',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        name: 'Sterile water',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-12-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-15',
        label: 'used-together',
        reason:
          '12.3 gives no fluid for severe uncontrolled bleeding; 12.15 holds it: 500 ml, total minimised, warming, and transport to a surgical hospital',
      },
      {
        to: 'cpg-12-14',
        label: 'similar',
        reason:
          'Also TXA on the bleeding site, nebulised there (500 mg, repeated after 30 minutes), with 1 g IV for any bleeding; but nebulised adrenaline has no role',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-3',
      },
      {
        page: 'cpg-14-47',
      },
    ],
    notGiven: [],
  },
  'cpg-12-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-12',
        label: 'can-look-like-this',
        reason:
          'Any systemic sign makes it anaphylaxis: IM adrenaline first, and loratadine only once the systemic signs are improving',
      },
      {
        to: 'cpg-2-6',
        label: 'can-look-like-this',
        reason:
          "Intraoral swelling ends 12.4's non-transport; swelling isolated to the face, tongue or mouth is angioedema: nebulised adrenaline in 2.6",
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-6-4',
        label: 'can-look-like-this',
        reason:
          "Spreading inflammation ends 12.4's non-transport; after a bite it may be cellulitis, a 6.4 red flag for ED",
        clinicalKnowledge: true,
      },
    ],
    medicines: [
      {
        page: 'cpg-14-26',
      },
      {
        page: 'cpg-14-38',
      },
    ],
    notGiven: [],
  },
  'cpg-12-5': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-13',
        label: 'used-together',
        reason:
          '12.5 gives no fluid: vomiting from gastroenteritis with signs of hypovolaemia gets 1 litre (20 ml/kg for a child), and then usually transport',
      },
      {
        to: 'cpg-13-2',
        label: 'used-together',
        reason:
          'Severe abdominal pain is a call-111 sign here; 13.2 makes persistent or recurrent vomiting a red flag: seen by a doctor within two hours',
      },
      {
        to: 'cpg-12-16',
        label: 'used-together',
        reason:
          '12.5 never mentions it: vomiting in known or at-risk adrenal insufficiency, status three or worse, needs 100 mg hydrocortisone, not only an antiemetic',
      },
      {
        to: 'cpg-13-9',
        label: 'can-look-like-this',
        reason:
          "Vertigo brings nausea too: 13.9 gives droperidol first, at 1.25 mg, double 12.5's dose, and red-flags cerebellar stroke",
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-4-9',
        label: 'can-look-like-this',
        reason:
          'After a blow to the head vomiting is a concussion sign, and more than one episode means ED; an antiemetic can affect the neurological assessment',
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-1-14',
        label: 'similar',
        reason:
          'Same droperidol for nausea, but in the last days of life it comes first, at 1.25 mg IV or 2.5 mg IM/SC, repeated as required',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
      {
        name: 'Alcohol swab (inhaled vapour)',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-12-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-3',
        label: 'can-look-like-this',
        reason:
          'Stroke-like signs can persist for hours after hypoglycaemia is treated: use 5.3 instead, with glucose, or glucagon IM if no IV',
      },
      {
        to: 'cpg-5-8',
        label: 'can-look-like-this',
        reason:
          'Postictal signs can mimic stroke for hours: after any seizure use 5.8, where a first seizure goes to ED',
      },
      {
        to: 'cpg-13-9',
        label: 'can-look-like-this',
        reason:
          'FAST can miss cerebellar stroke: vertigo with nystagmus beyond ten seconds or a failed finger-nose test points to it; BPPV gets an Epley',
      },
      {
        to: 'cpg-12-7',
        label: 'can-look-like-this',
        reason:
          'If every sign has fully resolved it is a TIA: still a doctor the same day, but primary care with a confirmed appointment is allowed',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-12-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-6',
        label: 'used-together',
        reason:
          "Any sign that persists makes it a stroke: 12.6's FAST, PASTA and last known well time decide a stroke hospital at status two",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-12-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-12',
        label: 'can-look-like-this',
        reason:
          'Isolated swelling after alteplase is angioedema: hydrocortisone and nebulised adrenaline, never IM, and IV only for convincing anaphylaxis',
      },
      {
        to: 'cpg-3-5',
        label: 'similar',
        reason:
          'Same labetalol infusion and 140–160 target after fibrinolysis, but STEMI starts with an opiate and GTN SL, which 12.8 forbids',
      },
      {
        to: 'cpg-3-18',
        label: 'similar',
        reason:
          'Same handover and labetalol infusion, but dissection is treated above SBP 120 to a 100–120 target, with a heart rate target too',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-24',
      },
      {
        page: 'cpg-14-20',
      },
      {
        page: 'cpg-14-3',
      },
      {
        name: 'Alteplase',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-17',
        reason:
          "after fibrinolysis for stroke: it may cause a rapid fall in BP which may worsen brain ischaemia (12.8's words)",
      },
    ],
  },
  'cpg-12-9': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "12.9: the elderly are less likely to get pain relief, and doses are reduced if frail; 1.18 halves them and adds a fascia iliaca block 'particularly if elderly'",
      },
      {
        to: 'cpg-5-1',
        label: 'used-together',
        reason:
          "If sedation is needed in dementia, 12.9 uses 5.1's order, olanzapine, droperidol, midazolam, at the reduced dose (75 or over is a caution); ketamine rarely",
      },
      {
        to: 'cpg-1-13',
        label: 'used-together',
        reason:
          "12.9's uncertain ceiling of treatment: 1.13's shared goals of care form, common in aged residential care, sets four levels, from curative to the last days of life",
      },
      {
        to: 'cpg-13-3',
        label: 'used-together',
        reason:
          '12.9 sends falls there: three questions, and a falls prevention referral for anyone 65 or over living independently and not transported',
      },
      {
        to: 'cpg-4-9',
        label: 'used-together',
        reason:
          "12.9's subtle subdural bleeding: 4.9 says it can follow a fall where the patient seems uninjured, slowly over days, as a slight drop in cognition",
      },
      {
        to: 'cpg-3-2',
        label: 'can-look-like-this',
        reason:
          "12.9's atypical myocardial ischaemia: 3.2 says the elderly may have it silently, as breathlessness, weakness or malaise, seen only on the ECG",
      },
      {
        to: 'cpg-6-2',
        label: 'can-look-like-this',
        reason:
          'Worse dementia behaviour may be sepsis (12.9); 6.2: in the elderly a fall in temperature is a very important sign, and new AF is common',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-34',
      },
      {
        page: 'cpg-14-11',
      },
      {
        page: 'cpg-14-31',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-46',
        reason:
          'for pain in a patient with dementia: drugs with anticholinergic activity may make confusion worse',
      },
    ],
  },
  'cpg-13-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          '13.2 gives no pain relief: 1.18 gives an opiate, preferably IV, for severe pain; oral medicines are usually withheld if very unwell or vomiting (14.37)',
      },
      {
        to: 'cpg-12-15',
        label: 'used-together',
        reason:
          'Haematemesis is a red flag; 12.15 treats gastrointestinal bleeding: 500 ml, TXA if shock is severe, to a hospital with acute surgical facilities',
      },
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          'Persistent or recurrent vomiting is a red flag; 13.2 gives no antiemetic, 12.5 gives 8 mg ondansetron IV, then droperidol',
      },
      {
        to: 'cpg-3-2',
        label: 'can-look-like-this',
        reason:
          'Epigastric pain over 35 gets an ECG: ischaemia can mimic upper abdominal pain, a normal ECG does not rule it out, and 3.2 gives aspirin and GTN',
      },
      {
        to: 'cpg-8-5',
        label: 'can-look-like-this',
        reason:
          'An overdue period at 10-50 may be ectopic; 8.5 sends abdominal or shoulder tip pain to ED by ambulance unless an intrauterine pregnancy is confirmed',
      },
      {
        to: 'cpg-6-7',
        label: 'can-look-like-this',
        reason:
          "Lower abdominal discomfort with dysuria is 6.7's UTI, where 38-40°C is only an orange flag (red here); flank or loin pain is red in both",
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-13-7',
        label: 'can-look-like-this',
        reason:
          'Pain radiating to the back may be a leaking AAA; 13.7 makes abdominal pain or tenderness a red flag for back pain, and examines both',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-13-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-13-8',
        label: 'used-together',
        reason:
          '13.3 sends a fall from loss of consciousness there: a suspected cardiac cause, a worrying ECG or onset on exertion are red flags',
      },
      {
        to: 'cpg-4-9',
        label: 'used-together',
        reason:
          'A head strike in a fall: 13.3 flags a new headache with vomiting or an anticoagulant; 4.9 red-flags any loss of consciousness and more than one vomit',
      },
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          '13.3 red-flags significant pain but gives no analgesia: 1.18 halves opiate doses if frail and adds a fascia iliaca block for a fractured neck of femur',
      },
      {
        to: 'cpg-11-4',
        label: 'used-together',
        reason:
          '13.3 never mentions a long lie: 11.4 names the elderly faller with a fractured neck of femur on a cold floor, and passive warming helps only above 35°C',
      },
      {
        to: 'cpg-4-2',
        label: 'used-together',
        reason:
          "13.3's raised suspicion starts at a one-metre fall; 4.2 considers a major trauma hospital above three metres, or if elderly or anticoagulated",
      },
      {
        to: 'cpg-12-6',
        label: 'can-look-like-this',
        reason:
          "A fall can be a stroke: 'signs of stroke' is only a red flag here, but 12.6 sends it to a stroke hospital without delay within eight hours of last known well",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-13-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "13.6 takes only 1.18's oral doses: paracetamol 1–1.5 g and ibuprofen 400–600 mg by weight; 1.18 sends headache back here",
      },
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          "13.6 sends you there for ondansetron: 8 mg IV once, or 4 mg IM; 12.5's droperidol is 0.625 mg, half 13.6's headache dose",
      },
      {
        to: 'cpg-8-4',
        label: 'used-together',
        reason:
          '13.6 sends suspected pre-eclampsia there: contact the LMC for urgent assessment, and seek advice above SBP 160 or DBP 110',
      },
      {
        to: 'cpg-12-6',
        label: 'can-look-like-this',
        reason:
          'Sudden severe headache with focal signs may be a bleed: 12.6 applies even if haemorrhagic stroke is suspected, and opiates are then allowed',
      },
      {
        to: 'cpg-4-9',
        label: 'can-look-like-this',
        reason:
          "Headache after a blow to the head is concussion, not 13.6's: 4.9's red flags (any loss of consciousness, repeated vomiting) send it to ED",
      },
      {
        to: 'cpg-6-3',
        label: 'can-look-like-this',
        reason:
          "Meningitis pain comes on more slowly, is constant and persists; 6.3: not usually time critical, antibiotics only on 6.2's criteria",
      },
      {
        to: 'cpg-13-9',
        label: 'similar',
        reason:
          'Same droperidol 1.25 mg, ondansetron, fluid and red-flag referral; 13.9 gives droperidol to every patient, and counts headache as a red flag',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-11',
      },
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-37',
      },
      {
        page: 'cpg-14-21',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-13',
        reason:
          "for primary headache: opiates should not be administered, but may be if the headache has a secondary cause such as presumed subarachnoid or intracerebral haemorrhage (13.6's words)",
      },
      {
        medicine: 'cpg-14-32',
        reason: 'as Fentanyl',
      },
      {
        medicine: 'cpg-14-29',
        reason: "it does not have a role in treating primary headache syndromes (13.6's words)",
      },
      {
        medicine: 'cpg-14-21',
        reason:
          'with signs of dehydration: it can worsen renal impairment (its own page, 14.21), although 13.6 gives paracetamol and/or ibuprofen and names dehydration as a reason for fluid',
      },
    ],
  },
  'cpg-13-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "13.7 sends oral analgesia there: paracetamol 1-1.5 g, ibuprofen, tramadol 50 mg; 1.18 otherwise reserves methoxyflurane for when an opiate can't be given",
      },
      {
        to: 'cpg-1-19',
        label: 'can-look-like-this',
        reason:
          "If it is a flare of chronic pain, 1.19 uses the patient's own analgesia first and gives no methoxyflurane, which 13.7 gives to help mobilise",
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-13-2',
        label: 'can-look-like-this',
        reason:
          'Abdominal pain radiating to the back may be a leaking AAA, pancreatitis or pyelonephritis: a red flag here, and 13.2 red-flags pain radiating to the back',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-37',
      },
      {
        page: 'cpg-14-21',
      },
      {
        page: 'cpg-14-46',
      },
      {
        page: 'cpg-14-29',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
    ],
    notGiven: [],
  },
  'cpg-13-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-8',
        label: 'can-look-like-this',
        reason:
          'Rhythmic jerking, tongue biting or confusion beyond a few minutes point to a seizure: 5.8 sends a first seizure to ED',
      },
      {
        to: 'cpg-3-12',
        label: 'can-look-like-this',
        reason:
          "Benign syncope's bradycardia is brief and recovers lying down; a persistent rate under 50 is a feature of concern, and 3.12 treats below 40 with compromise",
      },
      {
        to: 'cpg-8-5',
        label: 'can-look-like-this',
        reason:
          'Pregnancy is a red flag: syncope in early pregnancy goes to ED, and a bleeding ectopic may not cause tachycardia',
        clinicalKnowledge: true,
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-13-9': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-6',
        label: 'used-together',
        reason:
          'Suspected cerebellar stroke, which FAST can miss, goes to a designated stroke hospital, with clinical advice if that bypasses another hospital',
      },
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          "13.9 sends you there for ondansetron: 8 mg IV once, or 4 mg IM; 12.5's droperidol is 0.625 mg, half 13.9's dose",
      },
      {
        to: 'cpg-13-6',
        label: 'similar',
        reason:
          'Same droperidol 1.25 mg, ondansetron, fluid and red-flag referral; 13.6 gives droperidol only if severe, and adds oral analgesia',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-11',
      },
      {
        page: 'cpg-14-35',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-14-10': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-4',
        label: 'indication',
        reason: 'STEMI in conjunction with fibrinolytic therapy',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-11': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-1',
        label: 'indication',
        reason:
          'Acute behavioural disturbance causing a mild to moderate risk to safety, aged 12 or over, when olanzapine has not been administered or is ineffective',
      },
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason:
          'Severe pain, usually in conjunction with an opiate, with chronic use of opiates, severe psychological distress, or nausea and/or vomiting',
      },
      {
        to: 'cpg-1-14',
        label: 'indication',
        reason:
          'Management of nausea and agitation or pain that does not respond to an opiate during the last days of life',
      },
      {
        to: 'cpg-12-5',
        label: 'indication',
        reason:
          'Nausea and/or vomiting that persists despite ondansetron, or with motion sickness or cannabinoid hyperemesis syndrome',
      },
      {
        to: 'cpg-13-9',
        label: 'indication',
        reason: 'Vertigo',
      },
      {
        to: 'cpg-13-6',
        label: 'indication',
        reason: 'Primary headache that is severe',
      },
      {
        to: 'cpg-8-3',
        label: 'contraindication',
        reason: 'Pregnancy (unless indicated for acute behavioural disturbance)',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-12': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-4',
        label: 'indication',
        reason: 'STEMI in conjunction with fibrinolytic therapy',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-13': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason: 'Moderate to severe pain',
      },
      {
        to: 'cpg-3-6',
        label: 'indication',
        reason: 'Cardiogenic pulmonary oedema with severe anxiety',
      },
      {
        to: 'cpg-9-3',
        label: 'indication',
        reason: 'Rapid sequence intubation',
      },
      {
        to: 'cpg-9-6',
        label: 'indication',
        reason: 'Sedation post intubation',
      },
      {
        to: 'cpg-1-14',
        label: 'indication',
        reason: 'Control of pain, agitation, or shortness of breath during the last days of life',
      },
      {
        to: 'cpg-12-1',
        label: 'indication',
        reason: 'Autonomic dysreflexia, even if the patient cannot feel pain',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-15': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-3',
        label: 'indication',
        reason:
          'Hypoglycaemia when the patient cannot safely swallow glucose/food and IV access cannot be obtained',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-16': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-3',
        label: 'indication',
        reason:
          'Hypoglycaemia in adults and children provided the patient is conscious enough to be able to swallow safely',
      },
      {
        to: 'cpg-7-3',
        label: 'indication',
        reason: 'Hypoglycaemia in neonates',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-17': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-2',
        label: 'indication',
        reason: 'Myocardial ischaemia',
      },
      {
        to: 'cpg-3-6',
        label: 'indication',
        reason: 'Cardiogenic pulmonary oedema',
      },
      {
        to: 'cpg-12-1',
        label: 'indication',
        reason: 'Control of hypertension associated with autonomic dysreflexia',
      },
      {
        to: 'cpg-3-4',
        label: 'indication',
        reason:
          'STEMI, and control of hypertension (usually in conjunction with labetalol) prior to fibrinolytic treatment',
      },
      {
        to: 'cpg-3-5',
        label: 'indication',
        reason:
          'Control of hypertension (usually in conjunction with labetalol) during inter-hospital transfer for STEMI',
      },
      {
        to: 'cpg-3-16',
        label: 'indication',
        reason: 'STEMI',
      },
      {
        to: 'cpg-3-8',
        label: 'contraindication',
        reason: 'Ventricular tachycardia',
      },
      {
        to: 'cpg-3-12',
        label: 'contraindication',
        reason: 'Heart rate less than 40/minute',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-9',
        label: 'indication',
        reason:
          'SVT at 150/minute or more, aged 12 or over, not severely compromised, that fails to revert after two Valsalva manoeuvres',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-20': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-8',
        label: 'indication',
        reason:
          'Adults with angioedema occurring during inter-hospital transfer for stroke clot retrieval',
      },
      {
        to: 'cpg-12-16',
        label: 'indication',
        reason: 'At risk of adrenal crisis or suspected to have adrenal crisis',
      },
      {
        to: 'cpg-2-1',
        label: 'indication',
        reason: 'Severe or immediately life-threatening asthma',
      },
      {
        to: 'cpg-2-2',
        label: 'indication',
        reason: 'Severe COPD or imminent respiratory arrest from COPD',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-21': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason:
          'Mild to moderate pain, usually with paracetamol; moderate to severe pain, usually with other medicines',
      },
      {
        to: 'cpg-8-3',
        label: 'contraindication',
        reason: 'Pregnancy',
      },
      {
        to: 'cpg-6-2',
        label: 'contraindication',
        reason: 'Sepsis: ibuprofen can worsen renal impairment',
      },
      {
        to: 'cpg-12-13',
        label: 'contraindication',
        reason: 'Dehydration: ibuprofen can worsen renal impairment',
      },
      {
        to: 'cpg-4-23',
        label: 'contraindication',
        reason: 'Clinically significant bleeding: ibuprofen can increase the risk of bleeding',
      },
      {
        to: 'cpg-12-15',
        label: 'contraindication',
        reason: 'Clinically significant bleeding: ibuprofen can increase the risk of bleeding',
      },
      {
        to: 'cpg-2-1',
        label: 'contraindication',
        reason: 'Asthma with known worsening of bronchospasm with NSAIDs',
      },
      {
        to: 'cpg-2-2',
        label: 'contraindication',
        reason: 'COPD with known worsening of bronchospasm with NSAIDs',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-22': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-1',
        label: 'indication',
        reason: 'Bronchospasm secondary to asthma',
      },
      {
        to: 'cpg-2-2',
        label: 'indication',
        reason: 'Bronchospasm secondary to COPD',
      },
      {
        to: 'cpg-4-4',
        label: 'indication',
        reason: 'Prominent bronchospasm secondary to airway burns',
      },
      {
        to: 'cpg-5-4',
        label: 'indication',
        reason: 'Prominent bronchospasm secondary to smoke inhalation',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-23': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason: 'Severe pain that has not been adequately controlled with an opiate',
      },
      {
        to: 'cpg-1-27',
        label: 'indication',
        reason: 'Inducing dissociation',
      },
      {
        to: 'cpg-5-1',
        label: 'indication',
        reason:
          'Acute behavioural disturbance causing a severe to immediately life-threatening risk to safety',
      },
      {
        to: 'cpg-9-3',
        label: 'indication',
        reason: 'Rapid sequence intubation (RSI)',
      },
      {
        to: 'cpg-3-14',
        label: 'indication',
        reason: 'Significant movement during CPR that is interfering with resuscitation',
      },
      {
        to: 'cpg-2-1',
        label: 'indication',
        reason:
          'Asthma with severe agitation that is impairing the ability to safely provide treatment or transport',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-24': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-4',
        label: 'indication',
        reason: 'Control of hypertension prior to fibrinolytic therapy for STEMI',
      },
      {
        to: 'cpg-3-5',
        label: 'indication',
        reason: 'Control of hypertension during inter-hospital transfer for STEMI',
      },
      {
        to: 'cpg-12-8',
        label: 'indication',
        reason: 'Control of hypertension during inter-hospital transfer for stroke clot retrieval',
      },
      {
        to: 'cpg-12-1',
        label: 'indication',
        reason: 'Control of hypertension associated with autonomic dysreflexia',
      },
      {
        to: 'cpg-8-4',
        label: 'indication',
        reason: 'Control of hypertension associated with eclampsia',
      },
      {
        to: 'cpg-3-18',
        label: 'indication',
        reason:
          'Control of hypertension during inter-hospital transfer for acute aortic dissection',
      },
      {
        to: 'cpg-3-12',
        label: 'contraindication',
        reason: 'Bradycardia: labetalol will further reduce the heart rate',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-25': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason:
          'Digital ring blocks for analgesia, and significant bone pain associated with intraosseous administration',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-26': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-4',
        label: 'indication',
        reason: 'Minor allergic reactions confined to skin involvement',
      },
      {
        to: 'cpg-12-12',
        label: 'indication',
        reason:
          'Itch or rash associated with anaphylaxis, provided all systemic signs of anaphylaxis are improving',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-27': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-1',
        label: 'indication',
        reason: 'Bronchospasm secondary to severe or immediately life-threatening asthma',
      },
      {
        to: 'cpg-2-2',
        label: 'indication',
        reason: 'Bronchospasm secondary to severe COPD or imminent respiratory arrest from COPD',
      },
      {
        to: 'cpg-3-8',
        label: 'indication',
        reason: 'Torsades de pointes is present or has occurred',
      },
      {
        to: 'cpg-3-14',
        label: 'indication',
        reason: 'Torsades de pointes is present or has occurred, in cardiac arrest',
      },
      {
        to: 'cpg-8-4',
        label: 'indication',
        reason: 'Suspected eclampsia',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-28': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-2',
        label: 'indication',
        reason: 'Hypotension in the setting of septic shock',
      },
      {
        to: 'cpg-3-15',
        label: 'indication',
        reason: 'Hypotension post cardiac arrest',
      },
      {
        to: 'cpg-3-13',
        label: 'indication',
        reason: 'Hypotension in the setting of cardiogenic shock',
      },
      {
        to: 'cpg-12-16',
        label: 'indication',
        reason: 'Hypotension in the setting of adrenal crisis',
      },
      {
        to: 'cpg-4-10',
        label: 'indication',
        reason: 'Hypotension in the setting of severe traumatic brain injury',
      },
      {
        to: 'cpg-4-16',
        label: 'indication',
        reason: 'Hypotension in the setting of neurogenic shock',
      },
      {
        to: 'cpg-9-4',
        label: 'indication',
        reason: 'Hypotension in the setting of rapid sequence intubation',
      },
      {
        to: 'cpg-9-6',
        label: 'indication',
        reason: 'Hypotension post intubation',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-29': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason:
          'Acute moderate to severe pain if an opiate can’t be given or will be significantly delayed, or pain will severely worsen during a procedure or extrication',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'indication',
        reason: 'Cardiac arrest',
      },
      {
        to: 'cpg-12-12',
        label: 'indication',
        reason: 'Anaphylaxis',
      },
      {
        to: 'cpg-2-1',
        label: 'indication',
        reason: 'Severe asthma',
      },
      {
        to: 'cpg-2-2',
        label: 'indication',
        reason: 'Imminent respiratory arrest from COPD',
      },
      {
        to: 'cpg-3-12',
        label: 'indication',
        reason: 'Bradycardia with moderate or severe cardiovascular compromise',
      },
      {
        to: 'cpg-6-2',
        label: 'indication',
        reason: 'Septic shock unresponsive to 0.9% sodium chloride IV and metaraminol IV',
      },
      {
        to: 'cpg-3-13',
        label: 'indication',
        reason: 'Cardiogenic shock unresponsive to 0.9% sodium chloride IV and metaraminol IV',
      },
      {
        to: 'cpg-4-16',
        label: 'indication',
        reason: 'Neurogenic shock unresponsive to 0.9% sodium chloride IV and metaraminol IV',
      },
      {
        to: 'cpg-2-6',
        label: 'indication',
        reason: 'Stridor causing moderate or severe respiratory distress',
      },
      {
        to: 'cpg-2-7',
        label: 'indication',
        reason: 'Stridor causing moderate or severe respiratory distress, here from croup',
      },
      {
        to: 'cpg-12-3',
        label: 'indication',
        reason: 'IN for clinically significant epistaxis',
      },
      {
        to: 'cpg-4-23',
        label: 'indication',
        reason: 'Topical for clinically significant bleeding from a wound',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-31': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-8',
        label: 'indication',
        reason:
          'Generalised seizures that continue for more than five minutes, or seizures are recurrent',
      },
      {
        to: 'cpg-5-1',
        label: 'indication',
        reason:
          'Acute behavioural disturbance causing a mild to moderate risk to safety and droperidol is unavailable or ineffective',
      },
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason:
          'Pain associated with severe muscle spasm or severe anxiety if adequate analgesia is not being achieved with an opiate and ketamine is not appropriate',
      },
      {
        to: 'cpg-4-13',
        label: 'indication',
        reason: 'Sedation, for example, for joint relocation',
      },
      {
        to: 'cpg-4-12',
        label: 'indication',
        reason: 'Sedation, for example, for joint relocation',
      },
      {
        to: 'cpg-2-2',
        label: 'indication',
        reason: 'Severe anxiety associated with COPD',
      },
      {
        to: 'cpg-1-14',
        label: 'indication',
        reason:
          'Control of anxiety or shortness of breath that does not respond to an opiate during the last days of life',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-32': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason: 'Moderate to severe pain',
      },
      {
        to: 'cpg-3-6',
        label: 'indication',
        reason: 'Cardiogenic pulmonary oedema with severe anxiety',
      },
      {
        to: 'cpg-1-14',
        label: 'indication',
        reason: 'Control of pain, agitation, or shortness of breath during the last days of life',
      },
      {
        to: 'cpg-12-1',
        label: 'indication',
        reason: 'Autonomic dysreflexia, even if patient cannot feel pain',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-33': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-5',
        label: 'indication',
        reason:
          'Opiate poisoning is suspected and the patient has a significantly impaired level of consciousness or significantly impaired breathing',
      },
      {
        to: 'cpg-5-6',
        label: 'indication',
        reason:
          'Opiate poisoning is suspected and the patient has a significantly impaired level of consciousness or significantly impaired breathing',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-34': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-1',
        label: 'indication',
        reason:
          'Acute behavioural disturbance causing a mild to moderate risk to safety, aged 12 or over, when the patient will take an oral medicine',
      },
      {
        to: 'cpg-5-5',
        label: 'contraindication',
        reason:
          'Poisoning with an antipsychotic, for example quetiapine, risperidone or olanzapine',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-35': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-5',
        label: 'indication',
        reason: 'Clinically significant nausea and/or vomiting',
      },
      {
        to: 'cpg-5-5',
        label: 'contraindication',
        reason: 'Suspected serotonin syndrome',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-36': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-8-6',
        label: 'indication',
        reason: 'Following normal birth',
      },
      {
        to: 'cpg-8-2',
        label: 'indication',
        reason: 'Postpartum haemorrhage',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-37': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason: 'Mild or moderate pain, and moderate to severe pain in addition to other medicines',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-38': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-1',
        label: 'indication',
        reason: 'Bronchospasm associated with asthma',
      },
      {
        to: 'cpg-2-2',
        label: 'indication',
        reason: 'Bronchospasm associated with COPD',
      },
      {
        to: 'cpg-2-7',
        label: 'indication',
        reason: 'Croup',
      },
      {
        to: 'cpg-12-4',
        label: 'indication',
        reason: 'Minor allergy associated with rash',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'indication',
        reason:
          'Cardiac arrest with VF or VT after three shocks. Contraindicated: torsades de pointes is present or has occurred',
      },
      {
        to: 'cpg-3-8',
        label: 'indication',
        reason:
          'Adults with sustained VT in the absence of cardiac arrest. Contraindicated: torsades de pointes is present or has occurred',
      },
      {
        to: 'cpg-3-10',
        label: 'indication',
        reason:
          'Adults with moderate cardiovascular compromise as a result of atrial fibrillation, where the ventricular rate is predominantly greater than 130/minute and metoprolol PO is contraindicated',
      },
      {
        to: 'cpg-3-19',
        label: 'indication',
        reason:
          'Adults with moderate cardiovascular compromise as a result of atrial flutter, where the ventricular rate is predominantly greater than 130/minute',
      },
      {
        to: 'cpg-5-5',
        label: 'contraindication',
        reason:
          'VT secondary to cyclic antidepressant poisoning: it can severely worsen shock without resolving the rhythm',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-40': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-3',
        label: 'indication',
        reason: 'Neuromuscular blockade for RSI',
      },
      {
        to: 'cpg-9-6',
        label: 'indication',
        reason:
          'Neuromuscular blockade following endotracheal intubation. Contraindicated: tube position has not been confirmed by capnography',
      },
      {
        to: 'cpg-3-14',
        label: 'indication',
        reason:
          'Movement during cardiac arrest that interferes with resuscitation despite ketamine, once intubated. Contraindicated: tube position has not been confirmed by capnography',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-41': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason:
          'Severe pain from an obvious fractured neck or proximal shaft of femur, not adequately controlled with an opiate, more than 30 minutes from hospital',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-42': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-1',
        label: 'indication',
        reason: 'Bronchospasm secondary to asthma',
      },
      {
        to: 'cpg-2-2',
        label: 'indication',
        reason: 'Bronchospasm secondary to COPD',
      },
      {
        to: 'cpg-4-4',
        label: 'indication',
        reason: 'Prominent bronchospasm secondary to airway burns',
      },
      {
        to: 'cpg-5-4',
        label: 'indication',
        reason: 'Prominent bronchospasm secondary to smoke inhalation',
      },
      {
        to: 'cpg-4-5',
        label: 'indication',
        reason: 'Release syndrome following crush injury',
      },
      {
        to: 'cpg-3-17',
        label: 'indication',
        reason: 'Known or suspected hyperkalaemia with ECG changes',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-43': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-5',
        label: 'indication',
        reason: 'Release syndrome following crush injury in an adult',
      },
      {
        to: 'cpg-3-17',
        label: 'indication',
        reason:
          'Known or suspected hyperkalaemia with severe ECG changes, or cardiac arrest secondary to it',
      },
      {
        to: 'cpg-5-5',
        label: 'indication',
        reason: 'Suspected cyclic antidepressant poisoning with QRS prolongation',
      },
      {
        to: 'cpg-4-10',
        label: 'indication',
        reason: 'Severe TBI and intubated with clinical signs of raised intracranial pressure',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-44': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-3',
        label: 'indication',
        reason: 'Neuromuscular blockade for rapid sequence intubation (RSI)',
      },
      {
        to: 'cpg-3-17',
        label: 'contraindication',
        reason:
          'Hyperkalaemia is strongly suspected: suxamethonium will cause a brief rise in potassium',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-45': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-4',
        label: 'indication',
        reason: 'STEMI when following the fibrinolytic pathway',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-46': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'indication',
        reason:
          'Moderate to severe pain, particularly if an opiate and/or ketamine is not going to be administered',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-47': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-8-2',
        label: 'indication',
        reason: 'Postpartum haemorrhage',
      },
      {
        to: 'cpg-4-23',
        label: 'indication',
        reason:
          'Clinically significant bleeding or signs of hypovolaemia following trauma. Contraindicated: more than three hours after the time of injury',
      },
      {
        to: 'cpg-12-15',
        label: 'indication',
        reason: 'Non-traumatic bleeding and shock is severe',
      },
      {
        to: 'cpg-4-22',
        label: 'indication',
        reason: 'Cardiac arrest secondary to trauma',
      },
      {
        to: 'cpg-12-14',
        label: 'indication',
        reason: 'Bleeding following tonsillectomy',
      },
      {
        to: 'cpg-4-5',
        label: 'indication',
        reason: 'Crush injury',
      },
      {
        to: 'cpg-12-3',
        label: 'indication',
        reason: 'Moderate to severe epistaxis, not controlled following one dose of adrenaline IN',
      },
      {
        to: 'cpg-8-1',
        label: 'indication',
        reason: 'Antepartum haemorrhage if shock and/or bleeding is severe',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-49': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-2',
        label: 'indication',
        reason:
          'Sepsis that appears to be from the soft tissues or a joint, with features indicating antibiotics, more than 30 minutes from hospital',
      },
      {
        to: 'cpg-4-11',
        label: 'indication',
        reason: 'Compound fracture',
      },
      {
        to: 'cpg-4-21',
        label: 'indication',
        reason: 'Large contaminated wound',
      },
      {
        to: 'cpg-4-18',
        label: 'indication',
        reason: 'Following chest decompression',
      },
      {
        to: 'cpg-4-19',
        label: 'indication',
        reason: 'Following amputation',
      },
      {
        to: 'cpg-6-4',
        label: 'indication',
        reason:
          'Cellulitis: a single dose if the patient is not being directly referred or transported to a medical facility',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-50': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-6',
        label: 'indication',
        reason:
          'Cardiogenic pulmonary oedema and the patient is not rapidly improving with GTN SL and CPAP',
      },
      {
        to: 'cpg-3-8',
        label: 'contraindication',
        reason: 'Ventricular tachycardia',
      },
      {
        to: 'cpg-3-12',
        label: 'contraindication',
        reason: 'Heart rate less than 40/minute',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-51': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-8',
        label: 'indication',
        reason: 'Seizure that continues or recurs after two doses of parenteral midazolam',
      },
      {
        to: 'cpg-4-10',
        label: 'indication',
        reason:
          'Seizure activity associated with severe TBI, even if seizure activity has ceased following midazolam',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-52': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-10',
        label: 'indication',
        reason:
          'Adults with moderate cardiovascular compromise as a result of atrial fibrillation, where the ventricular rate is predominantly greater than 130/minute',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-53': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-16',
        label: 'indication',
        reason:
          'STEMI, in conjunction with the primary PCI pathway, when requested by the accepting clinician',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-2',
        label: 'indication',
        reason: 'Myocardial ischaemia',
      },
      {
        to: 'cpg-3-16',
        label: 'indication',
        reason: 'STEMI',
      },
      {
        to: 'cpg-3-4',
        label: 'indication',
        reason: 'STEMI',
      },
      {
        to: 'cpg-8-3',
        label: 'contraindication',
        reason: 'Third trimester of pregnancy',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-12',
        label: 'indication',
        reason: 'Adults with bradycardia, particularly if the rhythm is narrow complex',
      },
      {
        to: 'cpg-5-7',
        label: 'indication',
        reason: 'Organophosphate poisoning',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-5',
        label: 'indication',
        reason: 'Release syndrome following crush injury in adults',
      },
      {
        to: 'cpg-3-17',
        label: 'indication',
        reason:
          'Suspected hyperkalaemia with severe ECG changes, or cardiac arrest secondary to it',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-14-9': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-3',
        label: 'indication',
        reason: 'Suspected meningococcal septicaemia',
      },
      {
        to: 'cpg-6-2',
        label: 'indication',
        reason:
          'Sepsis where cefazolin is not indicated, with features indicating antibiotics, more than 30 minutes from hospital',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-2-1': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-5',
        label: 'used-together',
        reason:
          '2.1 sends you there if not improving; 2.5 makes BiPAP the mode for asthma and says prepare for RSI',
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          '2.1 sends you there for a child\'s prednisone, IM adrenaline, magnesium, hydrocortisone and "not cardiac arrest" IV adrenaline',
      },
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          "If the patient arrests, 3.14's asthma section: ventilate at only 6/minute, and IV adrenaline is a high priority",
      },
      {
        to: 'cpg-4-18',
        label: 'used-together',
        reason:
          '2.1 sends you there for finger thoracostomy, done only on very convincing signs in a ventilated patient',
      },
      {
        to: 'cpg-2-2',
        label: 'can-look-like-this',
        reason: 'Same nebulisers, but 2.2 drives them with air and titrates SpO₂ to 88–92%',
      },
      {
        to: 'cpg-3-6',
        label: 'can-look-like-this',
        reason:
          'Wheeze after lying supine, worst in the lower zones; 3.6 treats it with GTN and CPAP instead',
      },
      {
        to: 'cpg-12-12',
        label: 'can-look-like-this',
        reason:
          'Same IM adrenaline: first-line in 12.12; in 2.1 only for severe asthma not improving with nebulisers',
      },
      {
        to: 'cpg-2-9',
        label: 'can-look-like-this',
        reason:
          '2.9 takes children under two, with no bronchodilators or steroids under 12 months; 2.1 starts at two',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-42',
      },
      {
        page: 'cpg-14-22',
      },
      {
        page: 'cpg-14-38',
      },
      {
        page: 'cpg-14-3',
      },
      {
        page: 'cpg-14-27',
      },
      {
        page: 'cpg-14-20',
      },
      {
        page: 'cpg-14-23',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        name: 'Budesonide and Formoterol',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-2-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-5',
        label: 'used-together',
        reason:
          '2.2 sends you there if not improving: BiPAP is the mode for COPD (CPAP only without it), never with inadequate ventilatory drive',
      },
      {
        to: 'cpg-2-1',
        label: 'can-look-like-this',
        reason:
          'Asthma is symptom free between attacks; 2.1 drives the same nebulisers with oxygen and gives IM adrenaline once severe, 2.2 none before imminent arrest',
      },
      {
        to: 'cpg-3-6',
        label: 'can-look-like-this',
        reason:
          'Supine before onset, hypertensive and clammy, crackles and wheeze loudest in the lower zones; 3.6 treats it with GTN and CPAP instead',
      },
      {
        to: 'cpg-12-12',
        label: 'can-look-like-this',
        reason:
          'Rapid onset over minutes, shock and a rash; 12.12 gives IM adrenaline first, which 2.2 reserves because COPD patients are at very high risk from it',
      },
      {
        to: 'cpg-1-14',
        label: 'similar',
        reason:
          'Same midazolam, but 1.14 gives 1-2 mg for shortness of breath in the last days of life; 2.2 gives 0.5 mg for anxiety, never for distress',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-42',
      },
      {
        page: 'cpg-14-22',
      },
      {
        page: 'cpg-14-38',
      },
      {
        page: 'cpg-14-27',
      },
      {
        page: 'cpg-14-31',
      },
      {
        page: 'cpg-14-20',
      },
      {
        page: 'cpg-14-3',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        name: 'Budesonide and Formoterol',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-2-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-7',
        label: 'used-together',
        reason:
          '2.3 sends a swallowed foreign body there: a battery, magnets or a sharp object go to ED, and a "coin" may be a button battery',
      },
      {
        to: 'cpg-2-6',
        label: 'can-look-like-this',
        reason:
          '2.6 tells them apart: choking just before the stridor; stridor from infection or swelling gets 5 mg nebulised adrenaline, not back blows',
      },
    ],
    medicines: [],
    notGiven: [
      {
        medicine: 'cpg-14-15',
        reason:
          "for oesophageal obstruction: although it may reduce oesophageal contraction, there is no role for it (2.3's words)",
      },
    ],
  },
  'cpg-2-5': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-6',
        label: 'used-together',
        reason:
          "CPAP's first indication: 3.6 adds GTN, PEEP at 10 cmH₂O if CPAP backup is delayed, and no GTN for oedema after asphyxiation",
      },
      {
        to: 'cpg-2-2',
        label: 'used-together',
        reason:
          'BiPAP is the mode for COPD; NIV is contraindicated with inadequate ventilatory drive, when 2.2 assists with a bag instead',
      },
      {
        to: 'cpg-2-1',
        label: 'used-together',
        reason:
          'BiPAP for asthma, but 2.1 warns that NIV patients are the most at risk of dynamic hyperinflation and of tension pneumothorax',
      },
      {
        to: 'cpg-11-1',
        label: 'used-together',
        reason:
          'CPAP for pulmonary oedema after drowning, but 11.1 warns the patient may be hypovolaemic, which 2.5 says lets NIV lower cardiac output',
      },
      {
        to: 'cpg-1-16',
        label: 'similar',
        reason:
          "PEEP by bag has CPAP's effects and the same caution in shock; 1.16 sets it at 5 cmH₂O, and never during adult or child CPR",
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-2-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-7',
        label: 'can-look-like-this',
        reason:
          '2.6 sends croup there: six months to two years, barking cough over days, systemically well; same 5 mg nebulised adrenaline, plus prednisolone',
      },
      {
        to: 'cpg-12-12',
        label: 'can-look-like-this',
        reason:
          '2.6 sends anaphylaxis there: rapid onset, shock, a rash, usually bronchospasm rather than stridor; IM adrenaline first, which angioedema never gets',
      },
      {
        to: 'cpg-2-3',
        label: 'can-look-like-this',
        reason:
          'Choking just before the stridor points to a foreign body: 2.3 clears it with back blows and chest thrusts if ventilation is inadequate',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [],
  },
  'cpg-2-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "2.7 sends you there for prednisolone syrup (5 mg/ml), the one croup dose that changes with the child's weight",
      },
      {
        to: 'cpg-2-6',
        label: 'can-look-like-this',
        reason:
          'Drooling, a worsening sore throat or looking very unwell suggest epiglottitis or tracheitis: same adrenaline, but no steroid, and always transported',
      },
      {
        to: 'cpg-6-3',
        label: 'can-look-like-this',
        reason:
          'Petechiae or mottled skin are not croup; 6.3 makes petechiae a clear sign of meningococcal septicaemia: ceftriaxone and fluids',
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-2-9',
        label: 'similar',
        reason:
          'Same age group, severity table and worsening advice, but bronchiolitis wheezes, with no bronchodilators or steroids under 12 months',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-3',
      },
      {
        page: 'cpg-14-38',
      },
    ],
    notGiven: [],
  },
  'cpg-2-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-3',
        label: 'similar',
        reason:
          "Same stepwise clearing of a blocked airway, but 2.3's mask and oral tube cannot ventilate a laryngectomy: 2.8 uses the stoma",
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-2-9': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-16',
        label: 'used-together',
        reason:
          "2.9 assists ventilation by bag with PEEP; 1.16 sets PEEP at 5 cmH₂O and warns an exhausted small child may not open the bag's valves",
      },
      {
        to: 'cpg-2-1',
        label: 'can-look-like-this',
        reason:
          'From two years wheeze is treated as asthma in 2.1, with steroids and IM adrenaline; 2.9 only trials salbutamol, and only over 12 months',
      },
      {
        to: 'cpg-2-3',
        label: 'can-look-like-this',
        reason:
          "A choking or gagging episode or focal chest signs suggest an inhaled foreign body: always to ED, and 2.3's back blows if ventilation fails",
      },
      {
        to: 'cpg-2-7',
        label: 'similar',
        reason:
          'Same age group, severity table and worsening advice, but croup is stridor and a barking cough, treated with nebulised adrenaline and prednisolone',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-37',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        page: 'cpg-14-42',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-38',
        reason:
          "no role under 12 months unless another condition such as asthma is suspected, and 2.9 gives none over 12 months: care focuses on supporting oxygenation and feeding (2.9's words)",
      },
    ],
  },
  'cpg-3-10': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-7',
        label: 'used-together',
        reason:
          'Rate control only if moderately compromised above 130/min; severe compromise is very rare in AF, so reconsider the diagnosis',
      },
      {
        to: 'cpg-3-2',
        label: 'used-together',
        reason:
          'Treated alongside when ischaemia is present: aspirin and 0.4 mg GTN, and 3.2 calls ICP/CCP backup for any tachydysrhythmia',
      },
      {
        to: 'cpg-3-6',
        label: 'used-together',
        reason: "Fast AF's other common compromise, treated alongside: 0.8 mg GTN and CPAP",
      },
      {
        to: 'cpg-3-11',
        label: 'used-together',
        reason:
          'Severe and above 130/min, unless known chronic AF, where cardioversion is likely to fail; 3.11 rechecks sync before each repeat',
      },
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          "Ketamine dissociation, with 1.27's preparation checklist, before cardioversion unless the patient is unconscious",
      },
      {
        to: 'cpg-6-2',
        label: 'can-look-like-this',
        reason:
          'New AF is common in elderly sepsis (6.2); then no rate control, which can drop the blood pressure, until sepsis is treated in hospital',
      },
      {
        to: 'cpg-3-19',
        label: 'can-look-like-this',
        reason:
          'Flutter with varying conduction looks irregular like AF; with signs of both, use 3.10; flutter alone gets amiodarone, not metoprolol',
      },
      {
        to: 'cpg-3-9',
        label: 'can-look-like-this',
        reason:
          "Very fast AF can look regular, but its monitor rate varies by 10-20; SVT's adenosine risks VF in fast AF with WPW (14.2)",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-52',
      },
      {
        page: 'cpg-14-4',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [],
  },
  'cpg-3-11': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          "'Ensure the patient is dissociated': 1.27's ketamine 1 mg/kg IV (max 150 mg), with oxygen and monitoring, before the shock",
      },
      {
        to: 'cpg-3-8',
        label: 'used-together',
        reason:
          'When to cardiovert: VT from moderate compromise, and torsades; SVT, AF and flutter only when severely compromised',
      },
      {
        to: 'cpg-3-14',
        label: 'can-look-like-this',
        reason:
          'Same pads and maximum joules: synchronised with a pulse here; in arrest, single shocks with compressions straight after',
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-3-12',
        label: 'similar',
        reason:
          "Same anterior/posterior pads and detection symbols on most QRS, but 3.12's pacing runs in demand mode at 70/min",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-3-12': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-7',
        label: 'used-together',
        reason:
          "Treated only below 40/min with moderate or severe compromise: 3.7's prolonged capillary refill, hypotension or altered consciousness",
      },
      {
        to: 'cpg-3-17',
        label: 'used-together',
        reason:
          '3.12 sends hyperkalaemia there: calcium chloride and bicarbonate first, then adrenaline, which works better than pacing',
      },
      {
        to: 'cpg-3-2',
        label: 'used-together',
        reason:
          'Ischaemia is the commonest cause, inferior most of all; 3.2 adds a V4R ECG and ICP/CCP backup for any bradydysrhythmia',
      },
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          'Pacing: 3.12 gives an opiate then ketamine, without doses; 1.18 prefers fentanyl with shock and gives ketamine after enough opiate',
      },
      {
        to: 'cpg-3-11',
        label: 'similar',
        reason:
          'Same anterior/posterior pads and detection symbols on most QRS, but cardioversion is synchronised at maximum joules',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-7',
      },
      {
        page: 'cpg-14-3',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-15',
        reason:
          'for bradycardia from beta-blocker poisoning: it rarely gives a sustained heart rate rise on top of high-dose adrenaline and needs much higher doses than ambulances carry',
      },
    ],
    reversal: {
      medicine: 'cpg-14-33',
      reason:
        "If opiates cause too much effect: Naloxone (14.33's indication; 3.12 never mentions it, RL-AP)",
    },
  },
  'cpg-3-13': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-6',
        label: 'used-together',
        reason:
          'Treated together: poor left ventricular function brings oedema, which stops the fluid; 3.6 uses PEEP with caution in shock',
      },
      {
        to: 'cpg-3-2',
        label: 'used-together',
        reason:
          '3.2 adds a V4R lead if inferior STEMI is suspected: right ventricular shock from inferior MI is more likely to respond to fluid',
      },
      {
        to: 'cpg-3-16',
        label: 'used-together',
        reason:
          'With STEMI, primary PCI if within 90 minutes; 3.16 withholds GTN with poor perfusion, and a CCP may come by helicopter for shock',
      },
      {
        to: 'cpg-3-8',
        label: 'used-together',
        reason:
          'Shock from a dysrhythmia, particularly VT, moves to its own guideline: 3.8 cardioverts when moderately or severely compromised',
      },
      {
        to: 'cpg-3-12',
        label: 'can-look-like-this',
        reason:
          'Hypotensive and bradycardic: adrenaline here; if the bradycardia is the cause, 3.12 starts below 40/min with atropine, then the same adrenaline',
      },
      {
        to: 'cpg-4-18',
        label: 'can-look-like-this',
        reason:
          'A named mimic: progressively worsening shock and dyspnoea define it, and 4.18 decompresses the chest instead',
      },
      {
        to: 'cpg-6-2',
        label: 'similar',
        reason:
          'Same metaraminol then adrenaline, and the same bradycardia rule, but sepsis gets 1–2 litres; 3.13 only 500 ml, repeated once',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-28',
      },
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-17',
        reason:
          'with a systolic BP under 110 or signs of shock: the reduced cardiac output may fall further (its own page); 3.16 and 3.4 withhold it with poor perfusion',
      },
    ],
  },
  'cpg-3-14': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-15',
        label: 'used-together',
        reason: 'Care continues there once ROSC occurs, including sedation after rocuronium',
      },
      {
        to: 'cpg-3-17',
        label: 'used-together',
        reason: '3.14 sends hyperkalaemic arrest there for calcium chloride and sodium bicarbonate',
      },
      {
        to: 'cpg-11-1',
        label: 'used-together',
        reason: 'Only 11.1 covers ventilating through fluid, why an LMA may fail and when to stop',
      },
      {
        to: 'cpg-11-4',
        label: 'used-together',
        reason:
          '3.14 sends hypothermic arrest there: no IV medicines, at most three shocks, asystole means stop',
      },
      {
        to: 'cpg-1-13',
        label: 'used-together',
        reason: "A clear advance directive is one of 3.14's reasons not to start resuscitation",
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "3.14 sends you there for a child's joules and arrest doses, first in each weight band's table",
      },
      {
        to: 'cpg-3-8',
        label: 'can-look-like-this',
        reason: 'Same rhythm: pulseless VT is shocked here; VT with a pulse is graded there first',
      },
      {
        to: 'cpg-4-22',
        label: 'can-look-like-this',
        reason:
          '3.14 is non-traumatic only; after trauma, compressions wait while reversible causes are treated',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-3',
      },
      {
        page: 'cpg-14-4',
      },
      {
        page: 'cpg-14-27',
      },
      {
        page: 'cpg-14-43',
      },
      {
        page: 'cpg-14-23',
      },
      {
        page: 'cpg-14-40',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-33',
        reason:
          'no useful effect once cardiac arrest has occurred, and not after ROSC either (seizures, hypertension, pulmonary oedema or severe agitation)',
      },
    ],
  },
  'cpg-3-15': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-6',
        label: 'used-together',
        reason:
          '3.15 sends a ventilated patient there: fentanyl-ketamine sedation and rocuronium, once ROSC is sustained, at lower doses if unstable',
      },
      {
        to: 'cpg-3-3',
        label: 'used-together',
        reason:
          'ST elevation for 20-30 minutes after ROSC is not STEMI unless diagnosed before; repeat the ECG at 10 minutes before choosing PCI',
      },
      {
        to: 'cpg-9-3',
        label: 'used-together',
        reason:
          "'Backup for RSI if indicated': 9.3 says ROSC after a prolonged arrest usually shifts RSI out of hospital",
      },
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          "The patient is 'quite unstable' early and may re-arrest; 3.14 also says to rule out hypoglycaemia after ROSC",
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "3.15 sends a child's metaraminol and adrenaline boluses there: use the 'not cardiac arrest' adrenaline row, not the arrest dose",
      },
      {
        to: 'cpg-11-4',
        label: 'used-together',
        reason:
          '3.15 warms only after hypothermic arrest; 11.4 holds how, and gives IV fluid only in clear severe hypovolaemic shock',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-28',
      },
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-33',
        reason:
          "after ROSC from opiate arrest: it may be associated with seizures, hypertension, pulmonary oedema or severe agitation (3.14's words, also 14.33; RL-AJ)",
      },
    ],
  },
  'cpg-3-16': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-3',
        label: 'used-together',
        reason:
          '3.16 starts at a STEMI diagnosis; 3.3 needs matching symptoms, ST elevation criteria and no clear mimic, and warns monitors over-call it',
      },
      {
        to: 'cpg-3-4',
        label: 'used-together',
        reason:
          'Any delay past 90 minutes favours fibrinolysis instead; 3.16 also takes tenecteplase from 3.4 if arrest has no ROSC within five minutes',
      },
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          '3.16 sends arrest there: about 5% arrest, usually in VF, and most get ROSC after 1–2 shocks; pads only routinely on a helicopter',
      },
      {
        to: 'cpg-3-13',
        label: 'used-together',
        reason:
          'Signs of shock: ICP/CCP backup and no GTN; 3.13 holds the fluid and metaraminol, and a CCP may come by helicopter',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-6',
      },
      {
        page: 'cpg-14-53',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
      {
        page: 'cpg-14-17',
      },
      {
        page: 'cpg-14-45',
      },
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
    ],
    notGiven: [],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-3-17': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          "In arrest, calcium and bicarbonate as boluses 'in addition to usual resuscitation'; 3.14 holds that and sends hyperkalaemic arrest here",
      },
      {
        to: 'cpg-12-11',
        label: 'used-together',
        reason:
          "Most are on dialysis: 12.11 keeps IV access off a fistula arm unless life-threatening, and clears a dialysis line's anticoagulant",
      },
      {
        to: 'cpg-4-5',
        label: 'can-look-like-this',
        reason:
          'Same three medicines, reordered: 4.5 preloads 2 L, gives salbutamol before release, then bicarbonate before calcium',
      },
      {
        to: 'cpg-3-12',
        label: 'can-look-like-this',
        reason:
          'Bradycardia here gets calcium and bicarbonate, then adrenaline, which beats pacing; 3.12 starts with atropine and ends in pacing',
      },
      {
        to: 'cpg-6-2',
        label: 'can-look-like-this',
        reason:
          'Poor perfusion without bradycardia is from sepsis or hypovolaemia, not potassium; 6.2 gives 1-2 litres and metaraminol',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-42',
      },
      {
        page: 'cpg-14-8',
      },
      {
        page: 'cpg-14-43',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [],
  },
  'cpg-3-18': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-4',
        label: 'can-look-like-this',
        reason:
          'Coronary dissection shows as acute MI; 3.4 seeks advice before lysis if dissection is suspected: pain maximal at onset, tearing',
      },
      {
        to: 'cpg-3-5',
        label: 'similar',
        reason:
          'Same handover and labetalol infusion, but STEMI after fibrinolysis is treated above SBP 180 to 140–160, with GTN first',
      },
      {
        to: 'cpg-12-8',
        label: 'similar',
        reason:
          'Same labetalol infusion, but stroke after fibrinolysis is treated above SBP 180 to 140–160, with no heart rate target',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-24',
      },
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-24',
        reason:
          'with bradycardia: labetalol will further reduce the heart rate (its own page), yet 3.18 accepts a heart rate under 50/minute if needed to get the systolic BP under 120',
      },
    ],
  },
  'cpg-3-19': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-7',
        label: 'used-together',
        reason:
          'Rate control only if moderately compromised above 130/min; above 130/min and severely compromised, cardiovert',
      },
      {
        to: 'cpg-3-2',
        label: 'used-together',
        reason:
          'Treated alongside when ischaemia is present: aspirin and 0.4 mg GTN, and 3.2 calls ICP/CCP backup for any tachydysrhythmia',
      },
      {
        to: 'cpg-3-6',
        label: 'used-together',
        reason: "Fast flutter's other common compromise, treated alongside: 0.8 mg GTN and CPAP",
      },
      {
        to: 'cpg-3-11',
        label: 'used-together',
        reason:
          'Severe and above 130/min: synchronised, maximum joules, up to three shocks; 3.11 rechecks sync before each repeat',
      },
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          "Ketamine dissociation, with 1.27's preparation checklist, before cardioversion unless the patient is unconscious",
      },
      {
        to: 'cpg-3-10',
        label: 'can-look-like-this',
        reason:
          'Varying conduction can look like AF; with signs of both, 3.10 applies: metoprolol first, and no cardioversion in chronic AF',
      },
      {
        to: 'cpg-3-9',
        label: 'can-look-like-this',
        reason:
          'SVT at 150/min can look like 2:1 flutter; Valsalva reverts SVT but only slows flutter; if unsure, 3.9 treats it as flutter',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-4',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [],
  },
  'cpg-3-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-3',
        label: 'used-together',
        reason:
          "3.2 says treat STEMI if present but not how to tell: 3.3's ST elevation criteria, its mimics, and high-risk patterns without STEMI",
      },
      {
        to: 'cpg-3-16',
        label: 'used-together',
        reason:
          'STEMI with a PCI hospital clearly within 90 minutes: GTN only with caution, withheld if poorly perfused; ticagrelor if asked',
      },
      {
        to: 'cpg-3-4',
        label: 'used-together',
        reason:
          'STEMI without PCI clearly within 90 minutes: fibrinolysis, which comes before pain relief, after its checklist',
      },
      {
        to: 'cpg-3-13',
        label: 'used-together',
        reason:
          "Signs of shock bring ICP/CCP backup; 3.13, used with 3.2, gives fluid then metaraminol, and shock is a caution on GTN's page",
      },
      {
        to: 'cpg-3-6',
        label: 'similar',
        reason:
          'Same GTN spray every five minutes, but 0.8 mg for pulmonary oedema, which ischaemia commonly causes; 0.4 mg here',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-6',
      },
      {
        page: 'cpg-14-17',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-37',
        reason: 'not indicated for pain associated with myocardial ischaemia (its own page)',
      },
      {
        medicine: 'cpg-14-21',
        reason: 'not indicated for pain associated with myocardial ischaemia (its own page)',
      },
      {
        medicine: 'cpg-14-46',
        reason: 'not indicated for pain associated with myocardial ischaemia (its own page)',
      },
    ],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-3-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-2',
        label: 'used-together',
        reason:
          'Without STEMI, 3.2 treats the ischaemia and repeats the ECG every 15–30 minutes; a normal ECG does not rule it out',
      },
      {
        to: 'cpg-3-16',
        label: 'used-together',
        reason:
          'A clear STEMI activates 3.16 if PCI is clearly within 90 minutes; high-risk patterns go to a PCI hospital without activating it',
      },
      {
        to: 'cpg-3-4',
        label: 'used-together',
        reason:
          'A clear STEMI further than 90 minutes from PCI gets fibrinolysis, which can cause bleeding: one reason mimics must be excluded',
      },
      {
        to: 'cpg-3-15',
        label: 'used-together',
        reason:
          "Post-arrest ST elevation can last 20–30 minutes; 3.15's 12 lead is delayed or repeated 10 minutes after ROSC",
      },
      {
        to: 'cpg-3-17',
        label: 'can-look-like-this',
        reason:
          'A listed ST elevation mimic: 3.17 grades peaked T waves and a broad QRS, and treats with salbutamol, calcium and bicarbonate',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-3-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-3',
        label: 'used-together',
        reason:
          "Fibrinolysis can cause bleeding, so the STEMI must be clear: 3.3's criteria and mimics, and monitors may call STEMI when it is not",
      },
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          'Arrest before lysis: 3.14, plus tenecteplase if no ROSC within five minutes; more than ten minutes of CPR is on the checklist',
      },
      {
        to: 'cpg-3-13',
        label: 'used-together',
        reason:
          'Signs of shock: ICP/CCP backup and no GTN; 3.13 holds the fluid and metaraminol, and a CCP may come by helicopter',
      },
      {
        to: 'cpg-3-16',
        label: 'similar',
        reason:
          'Same aspirin, opiate and GTN with caution; within 90 minutes PCI instead, with ticagrelor if asked rather than clopidogrel and enoxaparin',
      },
      {
        to: 'cpg-3-18',
        label: 'can-look-like-this',
        reason:
          'Dissection can cause STEMI: severe pain maximal at onset, tearing, to the back; advice before lysis, and 3.18 lowers SBP to 100–120',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-6',
      },
      {
        page: 'cpg-14-45',
      },
      {
        page: 'cpg-14-12',
      },
      {
        page: 'cpg-14-10',
      },
      {
        page: 'cpg-14-17',
      },
      {
        page: 'cpg-14-24',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
    ],
    notGiven: [],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-3-5': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-4',
        label: 'used-together',
        reason:
          "After fibrinolysis 3.4's care goes on: the same BP targets; about 30% need rescue PCI, and watch for bleeding",
      },
      {
        to: 'cpg-3-18',
        label: 'similar',
        reason:
          'Same handover and labetalol infusion, but dissection is treated above SBP 120 to a 100–120 target, with heart rate 50–80 and no GTN',
      },
      {
        to: 'cpg-12-8',
        label: 'similar',
        reason:
          'Same SBP 140–160 target after fibrinolysis, but 12.8 starts labetalol without GTN, and stops alteplase above 200 systolic',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-17',
      },
      {
        page: 'cpg-14-24',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
    ],
    notGiven: [],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-3-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-5',
        label: 'used-together',
        reason:
          '3.6 sends moderate to severe distress there: CPAP from 5 up to 10, then 15 cmH₂O, with caution if there are signs of shock',
      },
      {
        to: 'cpg-3-13',
        label: 'used-together',
        reason:
          "With shock, 3.13 treats alongside 3.6: no fluid while oedema is present, metaraminol below SBP 100, and GTN's page forbids it below 110",
      },
      {
        to: 'cpg-3-2',
        label: 'used-together',
        reason:
          'New oedema is commonly from ischaemia; 3.2 adds aspirin and serial ECGs, and gives GTN 0.4 mg, half this dose',
      },
      {
        to: 'cpg-2-2',
        label: 'can-look-like-this',
        reason:
          'Known COPD, never symptom free; 2.2 nebulises with air, uses BiPAP not CPAP, and gives midazolam, not an opiate, for severe anxiety',
      },
      {
        to: 'cpg-2-1',
        label: 'can-look-like-this',
        reason:
          'Known asthma, symptom free between attacks; 2.1 nebulises salbutamol with oxygen, and 2.5 makes BiPAP its mode',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-17',
      },
      {
        page: 'cpg-14-50',
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-32',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-17',
        reason:
          "in negative pressure pulmonary oedema, after an obstructed airway: the patient usually has signs of hypovolaemia, because the fluid in the lungs has come from the circulation (3.6's nearest words, RL-AD); CPAP or PEEP still apply",
      },
      {
        medicine: '0.9% Sodium Chloride',
        noPage: true,
        reason:
          "even with signs of shock: 3.13 gives fluid only without pulmonary oedema, as it may make pulmonary oedema worse (3.13's words, RL-AJ)",
      },
    ],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-3-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-8',
        label: 'used-together',
        reason:
          'VT splits between mild and moderate: amiodarone if not or mildly compromised; ketamine and cardioversion if moderately or severely',
      },
      {
        to: 'cpg-3-9',
        label: 'used-together',
        reason:
          'SVT splits at severe: Valsalva then adenosine below it; when severely compromised, no adenosine, and cardioversion',
      },
      {
        to: 'cpg-3-10',
        label: 'used-together',
        reason:
          'AF needs moderate compromise and a rate above 130/min for rate control; severe compromise is very rare, so reconsider the diagnosis',
      },
      {
        to: 'cpg-3-19',
        label: 'used-together',
        reason:
          'As AF, but amiodarone is the only rate control; severe compromise is uncommon unless the rate is above 150/min',
      },
      {
        to: 'cpg-3-12',
        label: 'used-together',
        reason:
          'Bradycardia is treated only below 40/min with moderate or severe compromise, the same grades that call ICP/CCP backup',
      },
      {
        to: 'cpg-1-10',
        label: 'used-together',
        reason:
          '3.7 checks each grade against the status code; 1.10 lists dysrhythmia at status one, two and three to match',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-3-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-7',
        label: 'used-together',
        reason: 'Its compromise grade decides between amiodarone and cardioversion',
      },
      {
        to: 'cpg-3-11',
        label: 'used-together',
        reason: 'The steps you follow when VT is moderately or severely compromised',
      },
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          'Ketamine dissociation comes before cardioversion unless the patient is unconscious',
      },
      {
        to: 'cpg-5-5',
        label: 'used-together',
        reason: 'VT from cyclic antidepressants is treated there, and amiodarone is withheld',
      },
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason: 'If the patient loses their pulse, VT is treated as a shockable rhythm there',
      },
      {
        to: 'cpg-3-9',
        label: 'can-look-like-this',
        reason: 'SVT with abnormal conduction can mimic VT; if unsure, treat it as VT',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-4',
      },
      {
        page: 'cpg-14-23',
      },
      {
        page: 'cpg-14-27',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-17',
        reason: 'even if the patient has cardiac chest pain',
      },
    ],
  },
  'cpg-3-9': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-7',
        label: 'used-together',
        reason:
          "3.7's grade decides: Valsalva then adenosine, or, if severely compromised, no adenosine and cardioversion",
      },
      {
        to: 'cpg-3-11',
        label: 'used-together',
        reason:
          'Severe compromise: synchronised, maximum joules, up to three shocks; 3.11 rechecks sync and dissociation before each repeat',
      },
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          "Ketamine dissociation, with 1.27's preparation checklist, before cardioversion unless the patient is unconscious",
      },
      {
        to: 'cpg-3-10',
        label: 'can-look-like-this',
        reason:
          'Very fast AF can look regular, but its monitor rate varies; 3.10 withholds rate control unless moderately compromised',
      },
      {
        to: 'cpg-3-19',
        label: 'can-look-like-this',
        reason:
          '2:1 flutter at 150/min can look like SVT; if unsure, treat it as flutter, which Valsalva will not revert',
      },
      {
        to: 'cpg-3-8',
        label: 'can-look-like-this',
        reason:
          '3.9 never says it: SVT with abnormal conduction can mimic VT, and 3.8 treats it as VT if uncertain',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-2',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-2',
        reason:
          "in WPW syndrome if the rhythm is possibly fast atrial fibrillation: the risk of precipitating VF; if uncertain, treat the rhythm as atrial fibrillation and not SVT (14.2's words)",
      },
    ],
  },
  'cpg-4-10': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-3',
        label: 'used-together',
        reason:
          "4.10 intubates using RSI if indicated; 9.3's indication is a GCS ≤ 10, with fentanyl before ketamine in TBI unless shocked",
      },
      {
        to: 'cpg-5-8',
        label: 'used-together',
        reason:
          'Midazolam dose from 5.8, but levetiracetam at once, even if the seizure stops, not after two midazolam doses as in 5.8',
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "4.10 sends a child's metaraminol, levetiracetam and cefazolin there; 7.2 also holds normal systolic BP by age, the fluid trigger, and the infant GCS",
      },
      {
        to: 'cpg-4-17',
        label: 'used-together',
        reason:
          "4.10 never mentions the neck: 4.17 can't clear it without a normal level of alertness, and a firm collar may raise intracranial pressure",
      },
      {
        to: 'cpg-5-3',
        label: 'can-look-like-this',
        reason:
          'Hypoglycaemia can mimic severe TBI, so 4.10 measures glucose; 5.3 gives 10% glucose IV, or glucagon IM without IV access',
      },
      {
        to: 'cpg-4-9',
        label: 'can-look-like-this',
        reason:
          "Can't obey commands: 4.10, even if intoxication seems the cause; obeys commands: 4.9's red and orange flags",
      },
      {
        to: 'cpg-5-1',
        label: 'can-look-like-this',
        reason:
          "5.1 names TBI as a cause of agitation; 4.10 sedates only if care is otherwise unsafe, preferring ketamine to 5.1's olanzapine and droperidol",
      },
      {
        to: 'cpg-4-16',
        label: 'similar',
        reason:
          'Same saline and metaraminol below 120 systolic; 4.16 protects cord perfusion as 4.10 does cerebral, and adds adrenaline if bradycardic',
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-28',
      },
      {
        page: 'cpg-14-31',
      },
      {
        page: 'cpg-14-51',
      },
      {
        page: 'cpg-14-43',
      },
      {
        name: 'Hypertonic sodium chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-49',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [],
  },
  'cpg-4-11': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "4.11 calls a Paramedic for significant pain but gives no medicine; 1.18's fascia iliaca block is for a fractured neck or proximal shaft of femur, over 30 minutes from hospital",
      },
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          'Realigning a displaced fracture usually needs dissociation: 4.11 calls an ICP/CCP, and 1.27 holds the checklist and 1 mg/kg ketamine (max 150 mg)',
      },
      {
        to: 'cpg-4-15',
        label: 'used-together',
        reason:
          '4.11 sends dislocations on; 4.15 relocates a wrist, knee or ankle with ketamine even with a compound fracture, but not a hip or elbow without advice',
      },
      {
        to: 'cpg-4-2',
        label: 'used-together',
        reason:
          "One obvious fracture goes to an orthopaedic hospital here; more than one femur, tibia or humerus shaft is major trauma in 4.2, and the neck of femur doesn't count",
      },
      {
        to: 'cpg-4-21',
        label: 'can-look-like-this',
        reason:
          '4.21 takes minor wounds, with cefazolin only if large and contaminated; a wound beyond minor or over a compound fracture is treated here, cefazolin always',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-49',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [],
  },
  'cpg-4-12': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "4.12's 'appropriate analgesia' is 1.18's: IN fentanyl 100 mcg, or methoxyflurane, which 1.18 keeps for pain worsening during relocation of a joint",
      },
      {
        to: 'cpg-4-15',
        label: 'can-look-like-this',
        reason:
          'Feel for the patella laterally: a dislocated knee, unlike the patella, risks the popliteal artery and peroneal nerve, and is relocated under ketamine, then taken for surgery',
      },
      {
        to: 'cpg-4-13',
        label: 'similar',
        reason:
          'Same non-transport rule after fentanyl, methoxyflurane or midazolam and review within 48 hours; but a shoulder is relocated only after a previous anterior dislocation',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-29',
      },
      {
        page: 'cpg-14-31',
      },
    ],
    notGiven: [],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-4-13': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          '4.13 sends its low-dose midazolam there: 0.5–1 mg IV, aged 12 or more, for spasm or anxiety, only after enough opiate (usually 150–200 mcg fentanyl)',
      },
      {
        to: 'cpg-4-12',
        label: 'similar',
        reason:
          'Same non-transport rule and review within 48 hours; but a patella is usually relocated even the first time, with an x-ray after a first dislocation',
      },
      {
        to: 'cpg-4-15',
        label: 'similar',
        reason:
          "Same sustained traction, but 4.15's joints are relocated under ketamine dissociation; a shoulder only with analgesia and low-dose midazolam, obeying commands, two attempts at most",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-31',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-29',
      },
    ],
    notGiven: [],
    reversal: {
      medicine: 'cpg-14-33',
    },
  },
  'cpg-4-14': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "4.14's ring block is 1.18's: 1% lignocaine 1–2 ml per site (20 ml at most for several digits), sensation recorded first, repeated once after 30 minutes",
      },
      {
        to: 'cpg-4-11',
        label: 'used-together',
        reason:
          'Fracture is common: a compound one makes the x-ray urgent, and 4.11 gives cefazolin, sending it to orthopaedics unless it is isolated to the tip of a digit',
      },
      {
        to: 'cpg-4-12',
        label: 'similar',
        reason:
          'Also usually relocated by the crew, often without ambulance transport; but a digit always needs an x-ray, a patella only after a first dislocation',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-25',
      },
    ],
    notGiven: [],
  },
  'cpg-4-15': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          '4.15 gives the IV dose and sends you to the checklist; 1.27 adds the IM dose (5 mg/kg, max 400 mg), halving with a caution, and advice under five',
      },
      {
        to: 'cpg-4-11',
        label: 'used-together',
        reason:
          "Fractures, even compound, don't stop relocation here; 4.11 adds cefazolin for a compound fracture and realigns displaced fractures",
      },
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          "4.15 gives only dissociation; pain before it, or when hospital is under 15 minutes away, is 1.18's, where ketamine suits traumatic pain after enough opiate",
      },
      {
        to: 'cpg-4-12',
        label: 'can-look-like-this',
        reason:
          "A dislocated knee threatens the popliteal artery and peroneal nerve; a dislocated patella doesn't: analgesia, push it medially, often no transport",
      },
      {
        to: 'cpg-4-13',
        label: 'similar',
        reason:
          'The shoulder is not in 4.15: relocated only after a previous anterior dislocation, with analgesia and low-dose midazolam instead of ketamine',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [],
  },
  'cpg-4-16': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-17',
        label: 'used-together',
        reason:
          "4.16 says immobilise; 4.17 places a firm collar for cord signs, and after neuropraxia 4.16 won't clear the neck even if symptoms resolved",
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "4.16 sends a child's metaraminol and adrenaline boluses there; 7.2 also holds normal systolic BP by age, the fluid trigger",
      },
      {
        to: 'cpg-4-23',
        label: 'can-look-like-this',
        reason:
          'Neurogenic shock may lack tachycardia; if hypovolaemic shock is possible, go to the closest major trauma hospital, and 4.23 targets 80–90 systolic',
      },
      {
        to: 'cpg-4-10',
        label: 'similar',
        reason:
          'Same saline and metaraminol below 120 systolic, for the same reason (cord perfusion, like cerebral); only 4.16 adds adrenaline',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-28',
      },
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [],
  },
  'cpg-4-17': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-16',
        label: 'used-together',
        reason:
          "Cord signs mean a firm collar and an SCI centre; after neuropraxia, 4.16 won't clear the neck even if symptoms resolved",
      },
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          '4.17 names no antiemetic; 12.5 gives ondansetron, but droperidol for motion sickness, and none for vomiting with altered consciousness',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
    ],
    notGiven: [],
  },
  'cpg-4-18': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          '4.18 considers a dissociative dose of ketamine before finger thoracostomy; 1.27 gives 1 mg/kg (max 150 mg) with its preparation checklist',
      },
      {
        to: 'cpg-4-22',
        label: 'used-together',
        reason:
          'In arrest after trauma, 4.22 decompresses both sides whenever chest injury is possible, before compressions',
      },
      {
        to: 'cpg-4-23',
        label: 'can-look-like-this',
        reason:
          'Both cause worsening shock after trauma, often together; neck veins may not distend with severe bleeding, which 4.23 treats with tourniquets and TXA',
      },
      {
        to: 'cpg-2-1',
        label: 'can-look-like-this',
        reason:
          'In ventilated asthma, shock is usually dynamic hyperinflation and neck veins are already distended; 2.1 decompresses only on very convincing signs',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-23',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-49',
      },
    ],
    notGiven: [],
  },
  'cpg-4-19': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-23',
        label: 'used-together',
        reason:
          '4.19 holds the tourniquet and calls backup for severe shock, but no fluid: 4.23 gives 500 ml boluses, minimising the total, and 2 g tranexamic acid',
      },
      {
        to: 'cpg-4-2',
        label: 'used-together',
        reason:
          '4.2 makes amputation above the wrist or ankle major trauma, and a tourniquet left on needs vascular surgery; 4.19 sends an isolated amputation to plastic surgery',
      },
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          '4.19 gives no pain medicine; 1.18 usually prefers fentanyl with signs of shock, halving IN and IM doses, and calls ketamine useful for traumatic pain',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-49',
      },
    ],
    notGiven: [],
  },
  'cpg-4-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-10',
        label: 'used-together',
        reason:
          "A motor score ≤ 5 is major trauma; 4.10 treats those who can't obey commands, with fluid and metaraminol below 120 systolic",
      },
      {
        to: 'cpg-4-16',
        label: 'used-together',
        reason:
          '4.2 sends spinal cord injury there: straight to an SCI centre (Middlemore or Christchurch for adults), also a major trauma hospital',
      },
      {
        to: 'cpg-4-4',
        label: 'used-together',
        reason:
          '4.2 sends burns there: a regional burn centre above 10% TBSA (5% in a child), but Hutt is not a major trauma hospital',
      },
      {
        to: 'cpg-4-19',
        label: 'used-together',
        reason:
          'Amputation above the wrist or ankle is major trauma here; 4.19 sends an isolated amputation to a plastic surgical hospital within four hours',
      },
      {
        to: 'cpg-8-3',
        label: 'used-together',
        reason:
          '4.2 counts pregnancy as a risk factor; 8.3: after 20 weeks, any abdominal or pelvic injury goes to an ED, even if minor, not a birthing unit',
      },
      {
        to: 'cpg-4-23',
        label: 'used-together',
        reason:
          'If IV fluid is indicated, the patient has shock (4.2); 4.23 gives it for signs of hypovolaemia, and blood may come via staging',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-4-20': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          '4.20 sends you there for an antiemetic, routine if the globe looks penetrated, since vomiting raises eye pressure; 12.5: ondansetron 8 mg IV (4 mg IM), then droperidol',
      },
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          '4.20 names deep or severe pain but gives no pain medicine; 1.18 holds it (4.20 forbids only lignocaine or ropivacaine dropped on the eye)',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-25',
        reason: 'topically to the eye: the solutions contain a preservative that may cause harm',
      },
      {
        medicine: 'cpg-14-41',
        reason: 'topically to the eye: the solutions contain a preservative that may cause harm',
      },
    ],
  },
  'cpg-4-21': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-11',
        label: 'used-together',
        reason:
          '4.21 sends a wound beyond minor, or over a compound fracture, there: cefazolin for every compound fracture, and an orthopaedic hospital',
      },
      {
        to: 'cpg-4-23',
        label: 'used-together',
        reason:
          "4.21 sends severe bleeding there: a tourniquet if a limb's bleeding isn't easily controlled by pressure, packing otherwise, and 2 g tranexamic acid",
      },
      {
        to: 'cpg-6-4',
        label: 'can-look-like-this',
        reason:
          'An infected wound without systemic signs, or a bite, goes to primary care here; as cellulitis (6.4), a bite is a red flag for ED, and cefazolin is given if not referred directly',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-49',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-4-22': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-23',
        label: 'used-together',
        reason:
          "Bleeding control and the pelvic splint are done as in 4.23, but arrest gets 2–3 litres, not 4.23's 500 ml boluses kept to a minimum",
      },
      {
        to: 'cpg-4-18',
        label: 'used-together',
        reason:
          '4.22 decompresses both sides if chest injury is possible; 4.18 holds the site (5th space, anterior axillary line), cefazolin and reopening',
      },
      {
        to: 'cpg-3-14',
        label: 'can-look-like-this',
        reason:
          'A primary arrest just before the trauma is treated as in 3.14: compressions at once, not held back while reversible causes are treated',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-47',
      },
    ],
    notGiven: [],
  },
  'cpg-4-23': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-4-2',
        label: 'used-together',
        reason:
          '4.23 may get blood via staging at a small hospital; 4.2 allows staging only when all four of its conditions apply',
      },
      {
        to: 'cpg-4-22',
        label: 'used-together',
        reason:
          "If the patient arrests, 4.22 holds back compressions and gives 2–3 litres, not 4.23's minimised boluses",
      },
      {
        to: 'cpg-4-10',
        label: 'used-together',
        reason:
          'With severe TBI the target differs: metaraminol below 120 systolic, not 80, though 4.10 may tolerate lower if shock is very severe',
      },
      {
        to: 'cpg-4-18',
        label: 'can-look-like-this',
        reason:
          "Sealing with other devices risks tension; progressively worsening shock with distended neck veins needs 4.18's decompression first",
      },
      {
        to: 'cpg-12-15',
        label: 'similar',
        reason:
          'Same 500 ml boluses and metaraminol below 80 systolic, but 12.15 gives 1 g TXA only if shock is severe; 4.23 gives 2 g with the first fluid',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-47',
      },
      {
        page: 'cpg-14-28',
      },
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [],
  },
  'cpg-4-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          '4.4 gives no pain medicine; 1.18 calls ketamine particularly useful for burns, given after enough opiate',
      },
      {
        to: 'cpg-5-4',
        label: 'used-together',
        reason: '4.4 sends CO from smoke there: reservoir mask at 10 L/min, and SpO₂ is unreliable',
      },
      {
        to: 'cpg-2-1',
        label: 'used-together',
        reason:
          '4.4 sends prominent bronchospasm there; 2.1\'s "Other causes of bronchospasm" also usually withholds adrenaline',
      },
      {
        to: 'cpg-2-6',
        label: 'used-together',
        reason:
          '4.4 sends stridor, a sign of airway burns, there: 5 mg nebulised adrenaline, the same dose for a child',
      },
      {
        to: 'cpg-9-3',
        label: 'used-together',
        reason:
          "4.4 considers RSI without 9.3's GCS ≤ 10: airway compromise, or face/head burns with a long transport",
      },
      {
        to: 'cpg-4-20',
        label: 'used-together',
        reason:
          'Same 30-minute irrigation; only 4.20 adds removing contact lenses and a buffer such as diphoterine',
      },
      {
        to: 'cpg-4-2',
        label: 'used-together',
        reason:
          "4.4's destination turns on major trauma (Hutt is a burn centre, not a major trauma hospital); 4.2 holds it",
      },
      {
        to: 'cpg-4-23',
        label: 'can-look-like-this',
        reason:
          "Early shock isn't from the burn (4.4); bleeding gets 500 ml, a low total and tranexamic acid (4.23)",
        clinicalKnowledge: true,
      },
    ],
    medicines: [
      {
        page: 'cpg-14-42',
      },
      {
        page: 'cpg-14-22',
      },
      {
        page: 'cpg-14-3',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-27',
        reason:
          "bronchospasm after inhalational injury is not usually responsive even to the nebulisers (4.4's own words)",
      },
      {
        medicine: 'cpg-14-38',
        reason:
          "bronchospasm after inhalational injury is not usually responsive even to the nebulisers (4.4's own words)",
      },
      {
        medicine: 'cpg-14-20',
        reason:
          "bronchospasm after inhalational injury is not usually responsive even to the nebulisers (4.4's own words)",
      },
    ],
  },
  'cpg-4-5': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-17',
        label: 'used-together',
        reason:
          '4.5 repeats bicarbonate and calcium if signs of hyperkalaemia recur but never lists them; 3.17 does, and a rapid rise may go straight to VT or VF',
      },
      {
        to: 'cpg-1-18',
        label: 'used-together',
        reason:
          '4.5 gives no pain medicine; 1.18 allows methoxyflurane for severe pain during extrication, and calls ketamine particularly useful after trauma',
      },
      {
        to: 'cpg-4-22',
        label: 'used-together',
        reason:
          '4.5 warns of arrest soon after extrication; 4.22 holds trauma arrest care, and rarely starts it in a patient still trapped',
      },
      {
        to: 'cpg-4-23',
        label: 'similar',
        reason:
          'Same tourniquet, saline and 2 g TXA, but 4.5 pre-loads two litres even without hypovolaemia; 4.23 gives 500 ml boluses, minimising the total',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-42',
      },
      {
        page: 'cpg-14-43',
      },
      {
        page: 'cpg-14-8',
      },
      {
        page: 'cpg-14-47',
      },
    ],
    notGiven: [],
  },
  'cpg-4-9': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-10-2',
        label: 'used-together',
        reason:
          '4.9 checks mental status beside the GCS; 10.2 says it is often abnormal with a normal GCS, and holds the check (BATOMI, three-word recall)',
      },
      {
        to: 'cpg-4-2',
        label: 'used-together',
        reason:
          '4.9 sends red flags to an ED; 4.2 considers a major trauma hospital for a falling GCS or severe agitation, even if obeying commands',
      },
      {
        to: 'cpg-13-3',
        label: 'used-together',
        reason:
          'Older patients are more likely to fall after a minor brain injury (4.9); 13.3 adds the falls risk assessment and referral when not transported',
      },
      {
        to: 'cpg-4-17',
        label: 'used-together',
        reason:
          '4.9 never mentions the neck; 4.17 clears it only with a normal level of alertness and no distracting pain',
        clinicalKnowledge: true,
      },
      {
        to: 'cpg-4-10',
        label: 'can-look-like-this',
        reason:
          "Obeys commands: 4.9's flags; can't obey commands: 4.10, which presumes severe TBI even when intoxicated, where 4.9 only lowers the threshold",
      },
      {
        to: 'cpg-13-6',
        label: 'can-look-like-this',
        reason:
          'Headache after a head strike is concussion: 13.6 excludes it, and lists worsening headache after head trauma as a red flag',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-5-1': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-5',
        label: 'used-together',
        reason:
          '5.1 names overdose and serotonin syndrome as causes; in serotonin syndrome 5.5 uses low-dose midazolam and avoids high-dose droperidol',
      },
      {
        to: 'cpg-12-9',
        label: 'used-together',
        reason:
          '5.1 names dementia and keeps ketamine as a last resort; 12.9 avoids sedation where safe (higher mortality) and looks for pain or sepsis first',
      },
      {
        to: 'cpg-1-24',
        label: 'used-together',
        reason:
          '5.1 sedates and restrains without consent but never says when that is lawful; 1.24 holds it: best interest if no capacity, and every sedation and restraint documented',
      },
      {
        to: 'cpg-4-10',
        label: 'can-look-like-this',
        reason:
          "TBI is a cause 5.1 names: 4.10 avoids sedation unless care can't be given safely, and then prefers ketamine, not 5.1's olanzapine first",
      },
      {
        to: 'cpg-5-3',
        label: 'can-look-like-this',
        reason:
          'Hypoglycaemia is a cause 5.1 names that glucose, not sedation, corrects; 5.3 gives IV glucose when the patient cannot swallow safely',
      },
      {
        to: 'cpg-1-27',
        label: 'similar',
        reason:
          'Same dissociating ketamine, 1 mg/kg IV (max 150 mg); 5.1 repeats it every five minutes, 1.27 only once, halving doses if a caution is present',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-34',
      },
      {
        page: 'cpg-14-11',
      },
      {
        page: 'cpg-14-31',
      },
      {
        page: 'cpg-14-23',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-34',
        reason:
          'after poisoning with an antipsychotic such as quetiapine, risperidone or olanzapine (a contraindication on its own page, 14.34, which gives no reason)',
      },
      {
        medicine: 'cpg-14-11',
        reason:
          "high-dose droperidol in serotonin syndrome: it may worsen serotonin syndrome (5.5's words)",
      },
    ],
  },
  'cpg-5-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          'Diabetes raises the risk of infection (5.2, and a sepsis risk factor in 6.2); 6.2 gives 1-2 litres, but hyperglycaemic hypovolaemia avoids rapid boluses',
      },
      {
        to: 'cpg-3-17',
        label: 'used-together',
        reason:
          '5.2 warns of electrolyte disorders; 3.17 names very severe DKA as a cause, treated by its ECG changes: salbutamol, then calcium and bicarbonate',
      },
      {
        to: 'cpg-3-2',
        label: 'used-together',
        reason:
          'Unwell patients with diabetes risk silent ischaemia (5.2); 3.2 diagnoses it only from 12 lead ECG signs, and may give GTN',
      },
      {
        to: 'cpg-12-13',
        label: 'can-look-like-this',
        reason:
          'Vomiting and hypovolaemia in both; 12.13 sends hyperglycaemic fluid loss here, and only 12.13 may leave a patient at home after a litre',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'Insulin',
        noPage: true,
        reason: 'no role out of hospital: rapid falls in glucose risk causing cerebral oedema',
      },
    ],
  },
  'cpg-5-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-3',
        label: 'used-together',
        reason:
          '5.3 sends a newborn there: hypoglycaemic only below 2.5 mmol/litre, gel first, and 10 ml of 10% glucose IV only if no rise after 20 minutes',
      },
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          "5.3 names severe sepsis as a cause, mainly in young children, where glucagon won't work; 6.2 holds the fluids, and clinical advice on antibiotics under 12",
      },
      {
        to: 'cpg-5-5',
        label: 'used-together',
        reason:
          "5.3 makes overdose of insulin or oral hypoglycaemics a red flag; 5.5 holds poisoning's referral: ED if the dose may be harmful, 1.4 if an attempt declines",
      },
      {
        to: 'cpg-12-16',
        label: 'used-together',
        reason:
          '5.3 never mentions it: adrenal crisis causes hypoglycaemia and needs hydrocortisone (12.16), and glucagon may fail in adrenal insufficiency (14.15)',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-16',
      },
      {
        name: '10% Glucose',
        noPage: true,
      },
      {
        page: 'cpg-14-15',
      },
    ],
    notGiven: [],
  },
  'cpg-5-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-1',
        label: 'used-together',
        reason:
          '5.4\'s nebulised bronchodilators come from 2.1, whose "Other causes of bronchospasm" says they rarely help after toxic gas and usually withholds adrenaline and steroids',
      },
      {
        to: 'cpg-10-3',
        label: 'used-together',
        reason:
          "5.4 sends a suicide attempt there (CO often is one); 10.3 judges the threat to life, and a life-threatening attempt can't be declined",
      },
      {
        to: 'cpg-4-4',
        label: 'used-together',
        reason:
          "Smoke is in 5.4's scope, but only 4.4 holds airway burns: burns inside the mouth or nose, lost nasal hair, stridor, voice change, and a CCP",
      },
      {
        to: 'cpg-1-11',
        label: 'used-together',
        reason:
          "5.4 starts with scene safety; 1.11's HAZMAT section: suspect it when responders get symptoms, and do not approach three or more casualties",
      },
      {
        to: 'cpg-5-7',
        label: 'similar',
        reason:
          'H₂S acts like cyanide, at a mitochondrial level; 5.7 holds the cyanide kits 5.4 says to use (hydroxocobalamin, amyl nitrite, thiosulfate) and the same three-minute shower',
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        page: 'cpg-14-42',
      },
      {
        page: 'cpg-14-22',
      },
      {
        name: "Cyanide antidotes (the kit's contents)",
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-27',
        reason:
          "after smoke inhalation: bronchospasm following inhalational injury is not usually responsive to bronchodilators, and magnesium and steroids are not given (4.4's words)",
      },
      {
        medicine: 'cpg-14-38',
        reason: 'as Magnesium Sulphate',
      },
      {
        medicine: 'cpg-14-20',
        reason: 'as Magnesium Sulphate',
      },
    ],
  },
  'cpg-5-5': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          'Arrest from opiates or cyclic antidepressants is treated there: no naloxone, even after ROSC; bicarbonate, no amiodarone',
      },
      {
        to: 'cpg-5-1',
        label: 'used-together',
        reason:
          '5.5 sends agitation there, but in serotonin syndrome: low-dose midazolam, and avoid high-dose droperidol',
      },
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          '5.5 never mentions it: 5.3 makes overdose of insulin or oral hypoglycaemics a red flag, and a cause in under-fives',
      },
      {
        to: 'cpg-11-3',
        label: 'used-together',
        reason:
          '5.5 cools serotonin syndrome above 39°C; 11.3, which names poisoning, holds how to cool',
      },
      {
        to: 'cpg-10-3',
        label: 'used-together',
        reason:
          "5.5 sends you there; 10.3 judges a poisoning's threat to life (dose, timing, Toxinz), and a life-threatening attempt can't be declined",
      },
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          "5.5 sends a declining suicide attempt there: intoxication alone doesn't remove capacity, and suicidal intent isn't counted",
      },
      {
        to: 'cpg-3-8',
        label: 'can-look-like-this',
        reason:
          'Same broad QRS: 3.8 gives VT amiodarone, but forbids it from cyclic antidepressants and sends it here for bicarbonate',
      },
      {
        to: 'cpg-5-6',
        label: 'similar',
        reason:
          'Same naloxone, fluids and backup, but 5.6 rarely transports; 5.5 sends paracetamol, iron and colchicine even when well',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-33',
      },
      {
        page: 'cpg-14-43',
      },
      {
        page: 'cpg-14-3',
      },
      {
        page: 'cpg-14-31',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-15',
        reason:
          'no role in beta-blocker or calcium channel blocker poisoning; it rarely gives a sustained heart rate rise on top of high-dose adrenaline and needs much higher doses than ambulances carry',
      },
      {
        medicine: 'cpg-14-35',
        reason: 'for nausea or vomiting in serotonin syndrome: it may worsen serotonin syndrome',
      },
      {
        medicine: 'cpg-14-11',
        reason: 'high-dose, in serotonin syndrome: it may worsen it',
      },
      {
        medicine: 'cpg-14-4',
        reason:
          "for VT from cyclic antidepressants: it can severely worsen shock without resolving the rhythm (3.8's words; also 3.14 and its own page)",
      },
      {
        medicine: 'cpg-14-34',
        reason:
          'after poisoning with an antipsychotic such as quetiapine, risperidone or olanzapine (a contraindication on its own page, 14.34, which gives no reason)',
      },
    ],
  },
  'cpg-5-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-5',
        label: 'used-together',
        reason:
          '5.6 never names it: MDMA and amphetamines can cause serotonin syndrome, treated in 5.5: cool above 39°C, low-dose midazolam, no ondansetron',
      },
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          "Alcohol can cause hypoglycaemia, especially in the young; 5.6 allows one dose of 10% glucose, then 5.3's non-transport criteria (a competent adult for four hours)",
      },
      {
        to: 'cpg-5-8',
        label: 'used-together',
        reason:
          "Seizures after drugs, especially synthetics, are common and 5.6 gives no anticonvulsant: 5.8's midazolam if generalised for over five minutes",
      },
      {
        to: 'cpg-5-1',
        label: 'used-together',
        reason:
          'Amphetamines and cathinones can cause severe disturbed behaviour; 5.1 grades the risk and sedates, ketamine if severe, since uncontrolled agitation can cause arrest',
      },
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          '5.6 gives antiemetics at events; 12.5 holds them: not usually with an altered level of consciousness, and low-dose droperidol for cannabinoid hyperemesis',
      },
      {
        to: 'cpg-11-3',
        label: 'used-together',
        reason:
          'MDMA can cause hyperthermia; 11.3, which names poisoning, holds how to cool above 40°C',
      },
      {
        to: 'cpg-4-10',
        label: 'can-look-like-this',
        reason:
          "5.6's non-transport needs no sign of TBI; after trauma, 4.10 presumes severe TBI in an intoxicated patient who can't obey commands",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-33',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        name: '10% Glucose',
        noPage: true,
      },
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-35',
        reason:
          "if serotonin syndrome is suspected (MDMA, amphetamines): it may worsen serotonin syndrome (5.5's words; a contraindication on 14.35)",
      },
    ],
  },
  'cpg-5-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-10-3',
        label: 'used-together',
        reason:
          "5.7 sends you there; 10.3 judges a poisoning's threat to life (dose, timing, Toxinz), and a life-threatening attempt can't be declined",
      },
      {
        to: 'cpg-1-4',
        label: 'used-together',
        reason:
          "5.7 sends a declining suicide attempt there: intoxication alone doesn't remove capacity, and suicidal intent isn't counted",
      },
      {
        to: 'cpg-12-5',
        label: 'used-together',
        reason:
          '5.7 has a low threshold for an antiemetic after acid or alkali, but names none; 12.5 holds them: 8 mg ondansetron IV, then 0.625 mg droperidol',
      },
      {
        to: 'cpg-3-12',
        label: 'can-look-like-this',
        reason:
          'Same atropine: 3.12 gives 0.6 mg for slow rates with compromise, and sends secondary bradycardia away; organophosphates get 1.2 mg every five minutes, escalating',
      },
      {
        to: 'cpg-5-4',
        label: 'similar',
        reason:
          "Cyanide acts like 5.4's H₂S, at a mitochondrial level, with the same antidote kits and three-minute shower; but H₂S endangers crews: do not enter",
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-7',
      },
      {
        name: "Cyanide antidotes (the kit's contents)",
        noPage: true,
      },
      {
        page: 'cpg-14-35',
      },
      {
        page: 'cpg-14-11',
      },
    ],
    notGiven: [],
  },
  'cpg-5-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          '5.8 starts with glucose and "treat accordingly"; 5.3 holds how: glucose PO or 10% IV, or glucagon IM if there\'s no IV access',
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "5.8 sends you there for a child's midazolam IV and IM (the seizure rows) and levetiracetam",
      },
      {
        to: 'cpg-8-4',
        label: 'used-together',
        reason:
          '5.8 sends suspected eclampsia after 20 weeks there: the same midazolam, with 5 g magnesium IV given alongside, and labetalol for high BP',
      },
      {
        to: 'cpg-9-3',
        label: 'used-together',
        reason:
          '5.8 considers RSI if the seizure continues; 9.3 then keeps the full ketamine dose, an anticonvulsant dose, despite the midazolam given',
      },
      {
        to: 'cpg-6-10',
        label: 'used-together',
        reason:
          "Febrile seizures are usually from a viral illness; 6.10 holds the under-fives' flags and paracetamol only above 39°C with discomfort",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-31',
      },
      {
        page: 'cpg-14-51',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: "The patient's own prescribed seizure medicine (rectal, nasal or buccal)",
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-6-10': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-1',
        label: 'used-together',
        reason:
          '6.10 assesses children with the paediatric assessment triangle; 7.1 holds it: two abnormal segments mean seriously ill, likely status two',
      },
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          '6.10 sends presumed sepsis there; 6.2: fever is not diagnostic, and a fall in temperature is a very important sign in the elderly',
      },
      {
        to: 'cpg-11-3',
        label: 'used-together',
        reason:
          '6.10 names environmental stress as a cause; 11.3 calls hyperthermia distinct from fever, and cools any fever above 40°C',
      },
      {
        to: 'cpg-1-20',
        label: 'used-together',
        reason:
          'Concern about neglect or non-accidental injury is a red flag; 1.20 says report it, to Oranga Tamariki for a child, even if the patient is transported',
      },
      {
        to: 'cpg-6-3',
        label: 'can-look-like-this',
        reason:
          "Petechiae or purpura are a red flag and commonly mean meningococcal septicaemia: then 6.3's ceftriaxone out of hospital, a child's dose from the tables",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-37',
      },
    ],
    notGiven: [],
  },
  'cpg-6-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-12-16',
        label: 'used-together',
        reason:
          "6.2 never says it: after over a month of steroids, an infection at status three or worse needs 12.16's hydrocortisone; 6.2 counts oral steroids only as a feature of concern",
      },
      {
        to: 'cpg-1-14',
        label: 'used-together',
        reason:
          'In the last days of life antibiotics are not routinely given, as they can prolong dying; 1.14 calls treating sepsis or hypotension usually inappropriate',
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "6.2 sends you there for a child's metaraminol boluses and the 'not cardiac arrest' 1:1,000,000 adrenaline boluses",
      },
      {
        to: 'cpg-6-3',
        label: 'can-look-like-this',
        reason:
          "6.2 sends suspected meningococcal septicaemia there: ceftriaxone without 6.2's age and 30-minute limits, IM if no IV, and backup must be requested",
      },
      {
        to: 'cpg-3-10',
        label: 'can-look-like-this',
        reason:
          'New AF is common in elderly sepsis; 3.10 then gives no rate control, as metoprolol or amiodarone may drop cardiac output, until sepsis is treated in hospital',
      },
      {
        to: 'cpg-3-13',
        label: 'similar',
        reason:
          'Same metaraminol, then adrenaline if unresponsive or bradycardic, but sepsis gets 1-2 litres; cardiogenic shock only 500 ml, repeated once',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-49',
      },
      {
        page: 'cpg-14-9',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-28',
      },
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [],
  },
  'cpg-6-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "6.3 sends you there for a child's ceftriaxone, IV at 200 mg/ml or IM at 400 mg/ml split into two syringes, and the metaraminol and adrenaline boluses",
      },
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          "Hypoglycaemia is common here and 6.3 says treat accordingly: 5.3's glucose, though glucagon may fail in sepsis (14.15)",
      },
      {
        to: 'cpg-6-9',
        label: 'used-together',
        reason:
          "6.3's first step is droplet PPE; 6.9's table lists meningococcal disease as droplet, with an N95 mask for aerosol procedures",
      },
      {
        to: 'cpg-1-3',
        label: 'used-together',
        reason:
          "Antibiotics for meningococcal septicaemia are one of 1.3's few life-saving treatments that may be given outside one's authorised medicines, if clinical advice can't be reached",
      },
      {
        to: 'cpg-6-6',
        label: 'can-look-like-this',
        reason:
          'Early meningococcal septicaemia looks like flu: no antibiotics without clear signs such as petechiae, so re-examine the skin every 10-15 minutes',
      },
      {
        to: 'cpg-6-2',
        label: 'can-look-like-this',
        reason:
          "Meningitis is a different disease: antibiotics only on 6.2's criteria (12 or over, over 30 minutes away); endotoxin shock after antibiotics is rare in other sepsis",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-9',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-28',
      },
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [
      {
        medicine: 'cpg-14-25',
        reason:
          "to dissolve IM ceftriaxone: in suspected meningococcal septicaemia the reduction in pain is not significant, so ceftriaxone is dissolved in 0.9% sodium chloride (14.9's words)",
      },
    ],
  },
  'cpg-6-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          '6.4 sends suspected sepsis there: the same 1 g cefazolin for a soft tissue source, but only if over 30 minutes from hospital; 6.4 gives it only when not referred on',
      },
      {
        to: 'cpg-12-12',
        label: 'used-together',
        reason:
          '6.4 waits 20 minutes after cefazolin for severe allergy; medications are a common cause of anaphylaxis, and 12.12 treats it with early adrenaline',
      },
      {
        to: 'cpg-4-21',
        label: 'can-look-like-this',
        reason:
          '4.21 sends a wound infection without systemic signs, even after a bite, to primary care; once cellulitis is associated with a bite wound, 6.4 makes it an ED red flag',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-49',
      },
    ],
    notGiven: [],
  },
  'cpg-6-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-9',
        label: 'used-together',
        reason:
          "6.6 says don appropriate PPE; 6.9 makes viral respiratory illness airborne level, with the vehicle's doors open for ten minutes afterwards",
      },
      {
        to: 'cpg-3-2',
        label: 'used-together',
        reason:
          "Chest pain not clearly from breathing or coughing, cardiac in nature, or ischaemic on the 12 lead is treated as possible ischaemia: 3.2's aspirin and GTN",
      },
      {
        to: 'cpg-6-3',
        label: 'can-look-like-this',
        reason:
          "Very early meningococcal septicaemia can look like influenza; petechiae or purpura change it to 6.3's ceftriaxone and fluids",
      },
      {
        to: 'cpg-6-2',
        label: 'can-look-like-this',
        reason:
          'Mottled skin or new altered mental status are red flags here; in 6.2 they indicate antibiotics if 12 or over and over 30 minutes from hospital',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-6-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          '6.7 sends suspected sepsis there; a urinary source gets 2 g ceftriaxone, not cefazolin, if 12 or over and over 30 minutes from hospital',
      },
      {
        to: 'cpg-13-2',
        label: 'can-look-like-this',
        reason:
          'Flank or loin pain suggests pyelonephritis to 6.7; 13.2 also names a leaking AAA, with pain radiating to the back and signs of shock',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-6-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-2-6',
        label: 'used-together',
        reason:
          '6.8 names epiglottitis, tracheitis and abscess but treats none; 2.6 holds their stridor care: 5 mg nebulised adrenaline for moderate or severe distress',
      },
      {
        to: 'cpg-6-2',
        label: 'used-together',
        reason:
          '6.8 sends suspected sepsis there: 2 g ceftriaxone, but only from age 12; a very unwell younger child needs clinical advice',
      },
      {
        to: 'cpg-6-6',
        label: 'can-look-like-this',
        reason:
          'A viral sore throat fits 6.6 too, but 6.8 still sends under-15s, and Māori and Pacific people aged 16-45, to primary care: strep throat may cause rheumatic fever',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-6-9': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-6-3',
        label: 'used-together',
        reason:
          'Meningococcal disease is droplet level here; only 6.3 says what counts as close contact (mouth to mouth, a cough into an unmasked face) and to notify public health',
      },
      {
        to: 'cpg-6-6',
        label: 'used-together',
        reason:
          'Viral respiratory illness is airborne level here; 6.6 also has the patient wear a medical mask if feasible',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-7-1': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          '7.1 judges a child against age: 7.2 holds the normal heart rate, breathing rate and systolic BP by age, and the infant GCS',
      },
      {
        to: 'cpg-6-10',
        label: 'used-together',
        reason:
          "6.10 assesses a feverish child with 7.1's paediatric assessment triangle; infants may not raise a temperature, and under 12 months 6.10 sends to ED by ambulance",
      },
      {
        to: 'cpg-4-23',
        label: 'used-together',
        reason:
          'Small children can be shocked by scalp or skull bleeding, and their BP falls late; 4.23 gives 10 ml/kg, rarely past 40 ml/kg',
      },
      {
        to: 'cpg-3-12',
        label: 'can-look-like-this',
        reason:
          "A child's falling heart rate in hypoxia is a very late sign of imminent arrest; 3.12 is for adults and says treat a child's hypoxia or hypovolaemia first",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-7-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-1',
        label: 'used-together',
        reason:
          "7.2's vital signs and infant GCS are read through 7.1: a child's blood pressure falls very late in shock, and the motor score matters most",
      },
      {
        to: 'cpg-9-3',
        label: 'used-together',
        reason:
          "RSI doses are not in these tables but in 9.3's own; 7.2's fentanyl/ketamine and rocuronium rows are for after intubation",
      },
      {
        to: 'cpg-3-14',
        label: 'can-look-like-this',
        reason:
          "Two IV adrenaline rows: 3.14's arrest dose, 1:10,000, comes first in each table; 'not cardiac arrest' boluses are 1:1,000,000, a fiftieth of the dose",
      },
      {
        to: 'cpg-1-27',
        label: 'can-look-like-this',
        reason:
          "Two IV ketamine rows: 1.27's dissociation is 10 mg/ml as a bolus; analgesia is 1 mg/ml, diluted again and given over about 15 minutes",
      },
      {
        to: 'cpg-7-3',
        label: 'can-look-like-this',
        reason:
          "A newborn's arrest doses are 7.3's, by gestation: 0.01-0.05 mg adrenaline every four minutes, not the under-one row's 0.05 mg",
        clinicalKnowledge: true,
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-7-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-8-6',
        label: 'used-together',
        reason:
          '7.3 requires the baby restrained; 8.6 holds how: on the stretcher if treated or monitored, never a car seat after any intervention',
      },
      {
        to: 'cpg-8-8',
        label: 'used-together',
        reason:
          "Leaving a birthing unit with the LMC: 8.8 confirms roles, SpO₂ monitoring at minimum, the baby's restraint and heaters",
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        page: 'cpg-14-3',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-16',
      },
      {
        name: '10% Glucose',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-8-1': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-8-3',
        label: 'used-together',
        reason:
          '8.1 never says it: view the perineum for bleeding, but hands inside the vagina only for severe PPH, shoulder dystocia or breech; an LMC present directs care',
      },
      {
        to: 'cpg-8-5',
        label: 'can-look-like-this',
        reason:
          'The 20-week line: before it, 8.5 gives TXA only for severe shock and light bleeding may stay home; after it, even spotting is APH',
      },
      {
        to: 'cpg-8-2',
        label: 'similar',
        reason:
          'Same fluids, warming, blood and vasopressor advice; after birth, every PPH gets TXA, with oxytocin and firm uterine massage',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-47',
      },
    ],
    notGiven: [],
  },
  'cpg-8-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-8-6',
        label: 'used-together',
        reason:
          '8.6 gives every mother 10 units of oxytocin IM after birth; if PPH follows, 8.2 still gives another 10 units',
      },
      {
        to: 'cpg-1-27',
        label: 'used-together',
        reason:
          '8.2 considers ketamine for bimanual compression in severe shock; 1.27 holds the checklist and 1 mg/kg IV, halved because shock is a ketamine caution',
      },
      {
        to: 'cpg-8-7',
        label: 'used-together',
        reason:
          'Placenta not delivered: 8.2 seeks urgent advice on cord traction if no LMC; 8.7 calls it retained at 60 minutes, for the nearest obstetric unit',
      },
      {
        to: 'cpg-8-1',
        label: 'similar',
        reason:
          'Same fluids, warming, blood and vasopressor advice; before birth, TXA waits until shock or bleeding is severe, and there is no oxytocin',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-36',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-47',
      },
      {
        page: 'cpg-14-23',
      },
    ],
    notGiven: [],
  },
  'cpg-8-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-8-8',
        label: 'used-together',
        reason:
          "8.3 sends you there before every transport with an LMC present: roles, monitoring (SpO₂, plus NIBP for the mother), the baby's restraint, heaters",
      },
      {
        to: 'cpg-8-7',
        label: 'used-together',
        reason:
          "8.3's cord prolapse and its hands-inside exceptions (shoulder dystocia, breech) are 8.7's lists; for cord prolapse: no pushing, head down, urgent transport",
      },
      {
        to: 'cpg-7-3',
        label: 'used-together',
        reason:
          'Pre-term labour: be ready for neonatal resuscitation; 7.3 wraps a premature baby in plastic without drying, and doses adrenaline by gestation',
      },
      {
        to: 'cpg-4-2',
        label: 'used-together',
        reason:
          'Trauma follows its own guideline; 4.2 counts pregnancy as a reason to consider a major trauma hospital, and 8.3 sends any abdominal or pelvic injury after 20 weeks to ED',
      },
      {
        to: 'cpg-3-14',
        label: 'used-together',
        reason:
          'The same supine hypotension in arrest after 20 weeks: displace the uterus by hand, and transport with CPR if hospital is under 10 minutes, for caesarean to save the mother',
      },
      {
        to: 'cpg-1-10',
        label: 'used-together',
        reason:
          "8.3's destination turns on status one or two; 1.10 raises the mother's status when the unborn baby is at risk",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-8-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-5-3',
        label: 'used-together',
        reason:
          "8.4 checks glucose in every seizure; 5.3 holds 'treat accordingly': 100 ml of 10% glucose IV, or glucagon IM without IV access",
      },
      {
        to: 'cpg-5-8',
        label: 'can-look-like-this',
        reason:
          'Same midazolam and levetiracetam, but 5.8 waits five minutes and gives no magnesium; from 20 weeks to six weeks after birth, presume eclampsia',
      },
      {
        to: 'cpg-13-6',
        label: 'can-look-like-this',
        reason:
          "Headache in pregnancy may be pre-eclampsia, which 13.6 sends here: not 13.6's droperidol (contraindicated in pregnancy, 14.11), but the LMC for urgent assessment",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-27',
      },
      {
        page: 'cpg-14-31',
      },
      {
        page: 'cpg-14-51',
      },
      {
        page: 'cpg-14-24',
      },
    ],
    notGiven: [],
  },
  'cpg-8-5': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-8-1',
        label: 'can-look-like-this',
        reason:
          '8.5 sends bleeding after 20 weeks there: even spotting is APH, transport starts at once, and TXA is for severe bleeding as well as severe shock',
      },
      {
        to: 'cpg-13-2',
        label: 'can-look-like-this',
        reason:
          'Ectopic pregnancy may bring pain without bleeding; under 13.2 an overdue period or pregnancy is a red flag for ED, and no fluids are given',
      },
    ],
    medicines: [
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-47',
      },
    ],
    notGiven: [],
  },
  'cpg-8-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-3',
        label: 'used-together',
        reason:
          '8.6 moves there if activity or breathing is abnormal: stimulate while drying, ventilate at 60/min without oxygen at first, and cut the cord at once if needed to ventilate',
      },
      {
        to: 'cpg-8-7',
        label: 'used-together',
        reason:
          'Where normal birth stops: no birth two contractions after the head (traction there, never in 8.6), breech, cord prolapse, or no placenta by 60 minutes',
      },
      {
        to: 'cpg-8-2',
        label: 'used-together',
        reason:
          "Bleeding over 500 ml after birth: another 10 units of oxytocin despite 8.6's routine dose, with TXA and firm uterine massage",
      },
      {
        to: 'cpg-8-3',
        label: 'used-together',
        reason:
          '8.6 never says who leads: an LMC present directs care unless formally handed over; labour before 37 weeks goes to hospital, ready for neonatal resuscitation',
      },
      {
        to: 'cpg-8-8',
        label: 'used-together',
        reason:
          "With an LMC present, 8.8 is run before transport: it confirms the baby's restraint plan from 8.6's options, the monitoring and heaters",
      },
    ],
    medicines: [
      {
        page: 'cpg-14-36',
      },
    ],
    notGiven: [],
  },
  'cpg-8-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-7-3',
        label: 'used-together',
        reason:
          "Every list ends 'Prepare for newborn resuscitation': 7.3 ventilates at 60/min without oxygen at first, CPR 3:1 below 60/min, and ICP/CCP or LMC backup",
      },
      {
        to: 'cpg-8-6',
        label: 'used-together',
        reason:
          'Once the baby is born, care moves to 8.6, which never applies traction; 8.7 pulls only in shoulder dystocia and breech',
      },
      {
        to: 'cpg-8-2',
        label: 'used-together',
        reason:
          'Retained placenta: watch for PPH and move there, for oxytocin, TXA and urgent advice on cord traction',
      },
      {
        to: 'cpg-8-3',
        label: 'used-together',
        reason:
          '8.3 allows hands inside the vagina only for shoulder dystocia, breech or severe PPH, explaining as you act; it checks for cord prolapse when the waters break',
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-8-8': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-8-3',
        label: 'used-together',
        reason:
          "'Confirm roles' rests on 8.3: an LMC present directs treatment unless formally handed over, but transfer from a birthing unit is ambulance personnel's responsibility",
      },
      {
        to: 'cpg-8-6',
        label: 'used-together',
        reason:
          "'Restraint plan for the baby' is 8.6's: on the stretcher if treated or monitored, a car seat only if never treated, or skin to skin for warmth",
      },
      {
        to: 'cpg-7-3',
        label: 'used-together',
        reason:
          "Concern about the baby: SpO₂ at minimum, on the right hand (7.3); 'heaters on' because 7.3 makes the ambulance as hot as possible",
      },
    ],
    medicines: [],
    notGiven: [],
  },
  'cpg-9-2': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-3',
        label: 'used-together',
        reason:
          'What you prepare for: RSI at GCS 10 or less, and the CCP backup is worth waiting for only if it arrives 15 minutes faster than transport',
      },
      {
        to: 'cpg-9-4',
        label: 'used-together',
        reason:
          "The CCP's checklist picks up where 9.2 stops: roles, the PEEP valve set to 5 cmH₂O, medicines drawn up and a team brief",
      },
      {
        to: 'cpg-1-16',
        label: 'used-together',
        reason:
          "9.2's bag with a PEEP valve: 1.16 sets PEEP at 5 cmH₂O and warns it reduces cardiac output, so use it with caution in shock",
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-9-3': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-4',
        label: 'used-together',
        reason:
          "'Utilise the RSI checklist': roles, monitoring, medicines drawn up including post intubation sedation and metaraminol, and a failed-intubation plan",
      },
      {
        to: 'cpg-9-6',
        label: 'used-together',
        reason:
          '9.3 sends ongoing sedation, paralysis and vasopressor there: fluid, then metaraminol, as positive pressure reduces venous return',
      },
      {
        to: 'cpg-9-2',
        label: 'used-together',
        reason:
          'Calling a CCP: backup must arrive 15 minutes faster than transport; 9.2 is what the crew prepares while it comes',
      },
      {
        to: 'cpg-4-10',
        label: 'used-together',
        reason:
          "Severe TBI is 9.3's first reason for fentanyl; 4.10 calls RSI indicated for it, then ventilates to an ETCO₂ of 30-35 mmHg",
      },
      {
        to: 'cpg-5-8',
        label: 'used-together',
        reason:
          '5.8 considers RSI if a seizure continues after midazolam and levetiracetam; 9.3 then keeps the full ketamine dose, not the reduced one',
      },
      {
        to: 'cpg-12-10',
        label: 'used-together',
        reason:
          '9.3 counts morbid obesity in the balance of risk; 12.10: they desaturate faster, so ramp and use a bougie routinely',
      },
      {
        to: 'cpg-5-6',
        label: 'can-look-like-this',
        reason:
          'Meets the GCS and poor-breathing criteria, but GHB usually improves in 20-30 minutes with assisted ventilation, so 9.3 shifts RSI to hospital',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-23',
      },
      {
        page: 'cpg-14-40',
      },
      {
        page: 'cpg-14-44',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-9-4': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-3',
        label: 'used-together',
        reason:
          "The procedure the checklist precedes; 9.3 decides 'Fentanyl (if indicated)': TBI, intracranial pathology or hypertension, never in shock",
      },
      {
        to: 'cpg-9-6',
        label: 'used-together',
        reason:
          "'Post intubation sedation' and 'Metaraminol' are drawn up for 9.6: fentanyl 200 mcg with ketamine 200 mg in 20 ml, metaraminol 0.5-1 mg",
      },
      {
        to: 'cpg-1-8',
        label: 'used-together',
        reason:
          "9.4's roles and team brief are 1.8's team check, and 1.8's PACE example is an RSI: 'STOP the intubation attempt, we need to reoxygenate'",
      },
      {
        to: 'cpg-9-2',
        label: 'similar',
        reason:
          'The same preparation done before the CCP arrives: pre-oxygenation, ETCO₂, a running line, the PEEP valve, ETT holder and suction',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-23',
      },
      {
        page: 'cpg-14-40',
      },
      {
        page: 'cpg-14-44',
      },
      {
        page: 'cpg-14-28',
      },
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [],
  },
  'cpg-9-6': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-7',
        label: 'used-together',
        reason:
          '9.6 ventilates by 9.7: settings by lung type, FiO₂ titrated to an SpO₂ of 94-98%, and action cards when it goes wrong',
      },
      {
        to: 'cpg-7-2',
        label: 'used-together',
        reason:
          "9.6 sends a child's sedation, rocuronium, metaraminol and adrenaline there: the post intubation mix is its own row, and adrenaline the 'not cardiac arrest' row",
      },
      {
        to: 'cpg-4-10',
        label: 'used-together',
        reason:
          'After TBI, metaraminol starts below 120 mmHg systolic, and raised ICP (signs include severe hypertension with tachycardia) gets sodium bicarbonate',
      },
      {
        to: 'cpg-3-15',
        label: 'used-together',
        reason:
          'After arrest, 9.6 applies only once ROSC is sustained; 3.15 sets the target for the same fluid and metaraminol: systolic 100 mmHg or more',
      },
    ],
    medicines: [
      {
        page: 'cpg-14-13',
      },
      {
        page: 'cpg-14-23',
      },
      {
        page: 'cpg-14-40',
      },
      {
        name: '0.9% Sodium Chloride',
        noPage: true,
      },
      {
        page: 'cpg-14-28',
      },
      {
        page: 'cpg-14-3',
      },
    ],
    notGiven: [],
  },
  'cpg-9-7': {
    at: 1797984577986,
    tiles: [
      {
        to: 'cpg-9-6',
        label: 'used-together',
        reason:
          "'Plan for ongoing sedation and neuromuscular blockade': 9.6's fentanyl-ketamine and rocuronium, given more often if hypertensive and tachycardic",
      },
      {
        to: 'cpg-4-10',
        label: 'used-together',
        reason:
          '4.10 targets an ETCO₂ of 30-35 mmHg in every ventilated TBI, and after bicarbonate expects to raise the rate about 20% for 5-15 minutes',
      },
      {
        to: 'cpg-2-1',
        label: 'used-together',
        reason:
          'Bronchospasm: 2.1 keeps the rate at six a minute, and says shock is usually hyperinflation, not tension; decompress only on very convincing signs',
      },
      {
        to: 'cpg-4-18',
        label: 'used-together',
        reason:
          "DOPES 'P': 4.18 decompresses every ventilated patient by finger thoracostomy, and reopens the wound if signs recur",
      },
      {
        to: 'cpg-1-16',
        label: 'used-together',
        reason:
          "When troubleshooting fails, 9.7 goes to manual ventilation: 1.16's bag at 10 L/min with PEEP 5 cmH₂O, none during arrest",
      },
      {
        to: 'cpg-2-5',
        label: 'similar',
        reason:
          'Both set positive pressure by condition, start PEEP or EPAP at 5 cmH₂O and use it with caution in shock; NIV is for patients still breathing',
      },
    ],
    medicines: [
      {
        name: 'Oxygen',
        noPage: true,
      },
    ],
    notGiven: [],
  },
};
