/*
 * Guideline quiz: actions that are right for more than one situation of their guideline, where
 * the words alone do not show it, checked by hand (docs/guideline-quiz.md GQ-B). "Which situation
 * is this action for?" is not asked about them. { guideline, line, why }: the guideline's number,
 * the action, and what makes another situation right too.
 * src/situationAnswers.js finds the plainer cases by rule, so they are not listed. A line still
 * counts after a small rewording; a guidelines update after which one matches nothing waits for the
 * owner (scripts/situationChecks.js). Pure data, no dependencies.
 */
export const sharedSituationActions = [
  {
    guideline: '2.1',
    line: 'Administer bronchodilators using one of the following:',
    why: 'Severe asthma gives nebulised salbutamol with ipratropium, one of the bronchodilators listed.',
  },
  {
    guideline: '2.1',
    line: 'Administer further doses of nebulised salbutamol as required.',
    why: 'Severe asthma gives continuous nebulised salbutamol.',
  },
  {
    guideline: '2.1',
    line: 'Follow the patient’s asthma action plan if they have one.',
    why: 'Owner’s decision, 29 Dec 2026: arguable, so left out. Listed only under mild to moderate, but a patient with severe asthma can have a plan too.',
  },
  {
    guideline: '2.2',
    line: 'Administer bronchodilators using one of the following:',
    why: 'Severe COPD gives nebulised salbutamol with ipratropium, one of the bronchodilators listed.',
  },
  {
    guideline: '2.2',
    line: 'Administer further doses of nebulised salbutamol as required.',
    why: 'Severe COPD gives continuous nebulised salbutamol.',
  },
  {
    guideline: '2.2',
    line: 'Follow the patient’s COPD action plan if they have one.',
    why: 'Owner’s decision, 29 Dec 2026: arguable, so left out. Listed only under mild to moderate, but a patient with severe COPD can have a plan too.',
  },
  {
    guideline: '2.3',
    line: 'Immediate intervention is not required.',
    why: 'Additional information: adequate ventilation needs no immediate intervention, conscious or not.',
  },
  {
    guideline: '2.8',
    line: 'Administer oxygen and/or ventilate via the stoma using a neonatal face mask if possible. If this proves difficult, consider intubation via the stoma if a tracheostomy tube is absent (or removed). This is the default route for oxygenation and ventilation as it is appropriate for both laryngectomy and tracheostomy patients.',
    why: 'Not patent: ventilate with a neonatal mask over the stoma, or an ETT via the stoma.',
  },
  {
    guideline: '2.8',
    line: 'When ventilating via the stoma, assess for a significant air leak through the mouth. If this is present, cover the stoma with an occlusive dressing and ventilate through the upper airway in the normal way.',
    why: 'Not patent: cover the stoma and use the mouth if air leaks from it.',
  },
  {
    guideline: '2.8',
    line: 'If it is difficult to establish whether the patient has a laryngectomy or tracheostomy, provide oxygen via both the stoma and the mouth. Adding a mask to the patient’s face may achieve additional oxygenation via a partially patent upper airway in the tracheostomy patient.',
    why: 'Judgement: not being sure which operation the patient had is just as likely when the airway is not patent.',
  },
  {
    guideline: '2.8',
    line: 'Ventilate the patient after the tube has been removed, using one of the following techniques:',
    why: 'Patent: also a neonatal mask, or intubation via the stoma if the tube is absent or removed.',
  },
  {
    guideline: '2.9',
    line: 'Consider administering 0.9% sodium chloride nasal drops if nasal congestion is present.',
    why: 'Additional information gives nasal drops for thick secretions at any severity.',
  },
  {
    guideline: '2.9',
    line: 'Consider administration of paracetamol if temperature is >39°C and causing discomfort.',
    why: 'Judgement: depends on temperature and discomfort, not on severity.',
  },
  {
    guideline: '2.9',
    line: 'Encourage small and frequent feeds.',
    why: 'Additional information: treatment at any severity supports oxygenation and feeding.',
  },
  {
    guideline: '2.9',
    line: 'Administer oxygen if required to maintain an SpO₂ of >92%. This will usually only require 0.5-1 litres/minute via nasal prongs.',
    why: 'The severity table gives low flow oxygen in moderate bronchiolitis (SpO₂ 90-92%).',
  },
  {
    guideline: '2.9',
    line: 'Administer salbutamol if the patient is aged greater than 12 months:',
    why: 'Additional information gives a trial of salbutamol over 12 months at any severity.',
  },
  {
    guideline: '3.4',
    line: 'Ensure an opiate has been administered IV, and be generous with dosing.',
    why: 'The first actions, for every patient, give an opiate IV for moderate to severe pain.',
  },
  {
    guideline: '3.8',
    line: 'Administer 300 mg of amiodarone IV over approximately 30 minutes.',
    why: 'Owner’s decision, 29 Dec 2026: arguable, so left out. Listed only under not or mildly compromised, but Additional information gives amiodarone for recurrent VT without naming a level of compromise.',
  },
  {
    guideline: '3.8',
    line: 'Administer a further 150 mg of amiodarone IV over approximately 30 minutes if the patient remains in VT.',
    why: 'Owner’s decision, 29 Dec 2026: arguable, so left out. Listed only under not or mildly compromised, but Additional information gives amiodarone for recurrent VT without naming a level of compromise.',
  },
  {
    guideline: '3.10',
    line: 'Do not administer medicines for rate control if the ventricular rate is predominantly less than 130/minute.',
    why: 'Mildly compromised: no medicines for rate control at any rate, so also below 130/minute.',
  },
  {
    guideline: '3.19',
    line: 'Do not administer medicines for rate control if the ventricular rate is predominantly less than 130/minute.',
    why: 'Mildly compromised: no medicines for rate control at any rate, so also below 130/minute.',
  },
  {
    guideline: '3.14',
    line: 'Defibrillate using single shocks every two minutes.',
    why: 'Torsades de pointes is a VT, and its section changes only the medicines.',
  },
  {
    guideline: '3.14',
    line: 'Immediately recommence chest compressions after each shock.',
    why: 'Torsades de pointes is a VT, and its section changes only the medicines.',
  },
  {
    guideline: '3.14',
    line: 'If in VF or VT after three shocks, including shocks delivered prior to ambulance arrival:',
    why: 'Torsades de pointes is a VT, and its section changes only the medicines.',
  },
  {
    guideline: '3.14',
    line: 'Seek clinical advice if VF or VT persists.',
    why: 'Torsades de pointes is a VT, and its section changes only the medicines.',
  },
  {
    guideline: '3.14',
    line: 'Correct immediately reversible causes.',
    why: 'The cardiac arrest checklist, for every arrest: consider underlying and reversible causes.',
  },
  {
    guideline: '4.18',
    line: 'Decompress the affected side(s) using finger thoracostomy in the 5 th intercostal space in the anterior axillary line, if a specific chest decompression device is not available or decompression with a device was not successful. Consider administering a dissociative dose of ketamine prior to the procedure.',
    why: 'Ventilated or peri-arrest: finger thoracostomy at the same place, device or no device.',
  },
  {
    guideline: '5.1',
    line: 'Attempt verbal de-escalation and move sequentially through the following steps if the level of agitation continues to pose a risk to safety.',
    why: 'Severe risk: attempt verbal de-escalation if it is safe.',
  },
  {
    guideline: '5.1',
    line: 'Involve the patient’s family/whānau where appropriate.',
    why: 'Judgement: Additional information says family may help with verbal de-escalation, which severe risk has too.',
  },
  {
    guideline: '5.1',
    line: 'If the patient has an altered level of consciousness:',
    why: 'Severe risk, once control has been obtained: the same position, oxygen, monitoring and IV access.',
  },
  {
    guideline: '5.1',
    line: 'Attempt verbal de-escalation and/or provide restraint only if it is safe to do so.',
    why: 'Mild to moderate risk: verbal de-escalation and safe restraint too.',
  },
  {
    guideline: '5.1',
    line: 'Seek clinical advice if the situation is not easily controlled.',
    why: 'Judgement: nothing in the guideline limits clinical advice to severe risk.',
  },
  {
    guideline: '5.1',
    line: 'Once control has been obtained:',
    why: 'Mild to moderate risk, altered level of consciousness: the same position, oxygen and monitoring.',
  },
  {
    guideline: '5.1',
    line: 'Administer droperidol if olanzapine is not administered or is ineffective:',
    why: 'Additional information, for severe risk: midazolam or droperidol as the ketamine wears off.',
  },
  {
    guideline: '7.3',
    line: 'Always clarify who is the team leader. If a lead maternity carer (LMC) is present, they are usually the team leader and are directing the treatment unless this responsibility is formally handed over to ambulance personnel.',
    why: '“Always”: for every newborn, whatever the heart rate.',
  },
  {
    guideline: '7.3',
    line: 'Place the baby skin to skin with the mother.',
    why: 'Additional information: a crying or active baby goes skin to skin.',
  },
  {
    guideline: '7.3',
    line: 'Provide external stimulation while drying the baby.',
    why: 'Additional information: a term baby is dried and resuscitated in a hot environment.',
  },
  {
    guideline: '7.3',
    line: 'Maximise the external temperature and place a hat on the baby if possible.',
    why: '“In addition”, for every newborn: keep the baby warm.',
  },
  {
    guideline: '7.3',
    line: 'Continue to provide stimulation via rubbing/drying if breathing or activity is abnormal.',
    why: 'Breathing that is abnormal is also breathing that is inadequate.',
  },
  {
    guideline: '7.3',
    line: 'Establish continual heart rate and SpO₂ monitoring if breathing or activity remain abnormal.',
    why: 'Breathing that stays abnormal is also breathing that is inadequate.',
  },
  {
    guideline: '7.3',
    line: 'Administer oxygen only if required to maintain a normal SpO₂.',
    why: 'Heart rate 60-100: ventilate without added oxygen at first, and add it only if needed.',
  },
  {
    guideline: '7.3',
    line: 'Focus on ventilation with PEEP set to 5 cmH₂O and added oxygen at 10 litres/minute.',
    why: 'Heart rate 60-100: the same PEEP, with oxygen at 10 litres/minute after two minutes.',
  },
  {
    guideline: '7.3',
    line: 'Place an SGA.',
    why: 'Additional information: an SGA is preferred whenever the baby is ventilated.',
  },
  {
    guideline: '7.3',
    line: 'Consider placing an ETT.',
    why: 'Additional information: consider an ETT whenever ventilation is ineffective.',
  },
  {
    guideline: '7.3',
    line: 'Clamp and cut the cord at 2-3 minutes.',
    why: 'Owner’s decision, 29 Dec 2026: arguable, so left out. The next two situations clamp the cord at once only if needed for ventilation or CPR, and Additional information gives 2-3 minutes for babies in general.',
  },
  {
    guideline: '8.4',
    line: 'Commence transport as soon as possible.',
    why: 'Every patient with eclampsia is transported to an ED.',
  },
  {
    guideline: '8.4',
    line: 'Seek urgent clinical advice if the seizure or hypertension is not rapidly controlled.',
    why: 'No longer seizing: hypertension is treated there too, with the same labetalol.',
  },
  {
    guideline: '8.7',
    line: 'Intervene to assist birth.',
    why: 'Every step for shoulder dystocia also intervenes to assist birth.',
  },
  {
    guideline: '11.1',
    line: 'Assess for signs or symptoms of hypothermia.',
    why: 'Owner’s decision, 29 Dec 2026: arguable, so left out. Listed only under not in cardiac arrest, but a patient in cardiac arrest from drowning can be hypothermic too.',
  },
  {
    guideline: '11.3',
    line: 'Measure the temperature every 15-30 minutes until it is consistently below 38°C.',
    why: 'Severe hyperthermia: every 15 minutes, which is within 15-30 minutes.',
  },
  {
    guideline: '11.3',
    line: 'Keep the patient supine and remove all excess clothing.',
    why: 'Mild to moderate hyperthermia, cool the patient: remove excess clothing.',
  },
  {
    guideline: '11.3',
    line: 'Cooling options are dependent on what is available. In order of preference:',
    why: 'Mild to moderate hyperthermia is cooled too, with its own list of ways.',
  },
  {
    guideline: '11.3',
    line: 'Measure the temperature every 15 minutes, or via continuous monitoring if available.',
    why: 'Mild to moderate hyperthermia: every 15-30 minutes, which includes 15.',
  },
  {
    guideline: '11.4',
    line: 'Actively warm the patient:',
    why: 'Moderate to severe hypothermia: warm environment, and a hypothermia wrap with a heat source.',
  },
  {
    guideline: '11.4',
    line: 'Measure the patient’s temperature every 15-30 minutes until it is consistently above 35°C.',
    why: 'Moderate to severe hypothermia: every 15-30 minutes too.',
  },
  {
    guideline: '11.4',
    line: 'Continually monitor the cardiac rhythm.',
    why: 'Cardiac arrest: treatment follows the rhythm, which is watched for a minute before stopping.',
  },
  {
    guideline: '11.4',
    line: 'Prevent further cooling by wrapping the patient in a ‘hypothermia wrap’ with a heat source (for example a heating pad/pack) against the torso, if possible.',
    why: 'The first actions, for every patient, wrap them with a heat source against the torso.',
  },
  {
    guideline: '11.4',
    line: 'Keep the patient supine and minimise unnecessary movement.',
    why: 'Judgement: the severity table lists cardiac arrest under severe hypothermia, so they overlap.',
  },
  {
    guideline: '11.4',
    line: 'Gain IV access but avoid IV fluid administration unless signs of severe hypovolaemic shock are clearly present. If IV fluid is administered, ensure this is warmed using a dedicated warming device if possible.',
    why: 'Judgement: the severity table lists cardiac arrest under severe hypothermia, so they overlap.',
  },
];
