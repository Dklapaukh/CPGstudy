# Reviewed related guidelines (feature 35)

The Related guidelines card under each guideline is meant to strengthen understanding and
retention. Today its five links are built automatically by `scripts/build-related.js` from title
mentions, shared medicines and numbering (`docs/list-and-settings.md`). An audit on 14 Dec 2026
found that general guidelines crowd the lists (1.1 Authority to Practise is in 43 of them),
16 guidelines are never recommended (among them Naloxone, Ketamine and Hydrocortisone), 162 of the
900 shown links are weak fillers (numbering, section, shared medicines), and Cardiac Arrest misses
Ventricular Tachycardia because it writes "VT", not the title.

Feature 35 replaces the automatic lists with lists drafted by AI and reviewed by people.

**State (20 Dec 2026): calibration set agreed (3.8, 3.14, 2.1, 4.4, 5.5, 1.18 and 14.33); batch
drafting agreed (RL-AW to RL-AZ); the app side built (RL-BA to RL-BM), waiting for the owner on the
preview.** The editor page reviews drafted lists, the daily sync copies agreed ones into
`content/related-reviewed.js`, and a guideline's card shows its reviewed list. **22 Dec 2026: the
owner approved batches 0 to 15 (135 lists) as a group (RL-BO)**, so every condition guideline and
14.33 show their drafted list on `dev`; the other 45 medicine pages keep the automatic five. Drafts are in `content/related-drafts/` (one file per
batch); see "Batch drafting".

## What a related list holds

- **Tiles: other guidelines, conditions only**, each with a short label and a one-line reason.
  There are three labels:
  - **Used together**: guidelines used or considered together in practice, such as the steps
    you take next, a checklist you follow, a guideline it sends you to, or where care moves on to.
  - **Can look like this**: easy to confuse, including the differential diagnosis.
  - **Similar**: alike in topic or approach.
- **Order:** Used together first (the owner rates it most important), then Can look like this,
  then Similar.
- **Length:** as many as are worth studying with this guideline, not a fixed five.
- **Medicines row:** under the tiles, "Medicines used here" lists every medicine the guideline
  gives, as small chips that open that medicine. A medicine with no medicine page (oxygen, 0.9%
  sodium chloride) is still a chip, marked "no medicine page" and not opening anything (RL-AH).
  A medicine the guideline says not to give is not a chip:
  it gets its own line under the row, with the guideline's reason ("Not given here: Naloxone, no
  useful effect once cardiac arrest has occurred"), and that guideline is not in its "Used in" row.
- **Medicine pages** (principle 8, RL-AR): the row reads "Used in" and lists every guideline whose
  own text gives the medicine; a few tiles, only where a guideline adds something about this
  medicine; "Not given in" lines for guidelines that say not to give it; and a "Reverses" line of
  medicine chips for the medicines it reverses.
- **Reversal line:** where the guideline gives a medicine whose reversal no guideline holds, a line
  under the row names the reversing medicine ("If opiates cause too much effect: Naloxone"), RL-AP.
- **Direction:** each guideline's list is its own judgement. A link in one direction does not
  copy itself back, and the label may differ (VT → Cardiac Arrest is Used together; from Cardiac
  Arrest, VT is a Can look like this contrast: same rhythm, but with a pulse the treatment is
  different).

## Drafting guide

The owner asked for judgement, not rigid rules (14 Dec 2026). These are the principles the drafts
follow, with worked examples; corrections from review are added here.

In these reviews Claude takes the role of an expert in medical education and supports its
arguments with references to the literature (owner, 15 Dec 2026, RL-T). Sources cited so far are
listed under "Evidence" below.

Seven principles since 15 Dec 2026 (RL-AC), and an eighth for medicine pages since 20 Dec 2026
(RL-AR); decisions before 15 Dec name the earlier fourteen, mapped at the start of Decisions. The
worked examples carry the detail.

1. **The test.** Would someone studying this guideline remember it better for studying that one
   in the same sitting? Fewer strong links beat filler (the owner's worry: too many feels
   overwhelming). Leave out links that pass only because a title appears, and the general
   guidelines (Authority to Practise, General Principles, Documentation) unless this guideline
   sends you there for something specific; other chapter 1 guidelines are judged like any other
   (1.13 Advance Directives from Cardiac Arrest). A longer list is fine where the grouping is the
   point (2.1 Asthma, eight tiles).
2. **What has to be known on the job.** Link care needed while doing the job, including rare,
   high-stakes care, because study has to keep fresh what the job will not (hypothermic arrest).
   Leave out what is needed only once the action is over (1.15 Verification of Death after
   stopping resuscitation). Link a reference table this guideline sends you to, and say in the
   reason what to look up there (7.2 Paediatric Equipment and Drug Doses). Rarity counts against
   a link only when the other guideline adds little.
3. **Link where the guidance lives.** If this guideline holds the whole answer, leave the other
   out (arrest from anaphylaxis or asthma, both in Cardiac Arrest). If part of it is only in the
   other guideline, link it and name that part (drowning; 4.20's contact lenses and buffer). If
   this guideline needs care it never mentions, link the guideline that holds it, with the reason
   in that guideline's words (1.18 for burns pain, RL-AE). A guideline that only sends you here
   does not earn a link back (3.16 STEMI pathway to Cardiac Arrest). One tile covers the subjects
   it leads into (Cardiac Arrest Secondary to Trauma covers tension pneumothorax in arrest).
4. **Contrasts.** Keep a real contrast: studying easily confused things side by side helps tell
   them apart, and contrasts are easily crowded out by Used together links. A Can look like this
   tile needs a differential this guideline names, held by a guideline that treats it
   differently (2.1's COPD, pulmonary oedema and anaphylaxis; not pneumonia, which has no
   guideline). A passing diagnostic warning ("exclude bradycardia, which can look like asystole")
   does not earn one; a warning that changes the treatment does, for its most likely alternative,
   marked as clinical knowledge when the guideline does not name it (4.4's early shock and
   bleeding, RL-AF). The reason names what tells them apart or what changes in treatment, best of
   all the same medicine, fluid or device used differently. Two uses of one medicine that this
   guideline itself tells apart are also a contrast, with no diagnosis needed (1.18's ketamine for
   analgesia, "as opposed to dissociation", and 1.27; RL-AN).
5. **Similar needs a shared process, not only a shared topic** (Newborn Resuscitation is a very
   different process from Cardiac Arrest).
6. **Reasons point at words** in either guideline, naming the other guideline when the words are
   its, so a reviewer can check it quickly and a CPG update can flag it (RL-Z). A link that rests
   only on clinical knowledge is marked so.
7. **Medicines row.** The row lists every medicine the guideline gives, including one it
   withholds in some situations (amiodarone in Cardiac Arrest), and medicines it gives by sending
   you to another guideline when they treat this guideline's condition (4.4's nebulisers for airway
   burns, from 2.1); a general sequence the patient enters there is left to that tile, which names
   what changes (5.1's sedation from 5.5, RL-AK). Every medicine counts, with or without
   a medicine page: oxygen and 0.9% sodium chloride are chips marked "no medicine page", because
   the whole set has to be remembered (RL-AH). Dressings are not medicines (4.4's burn gels). A
   medicine the guideline says not to give
   is not a chip: it gets a line under the row, "Not given here: <medicine>", with the guideline's
   reason (RL-U). Where the guideline gives no reason, the line uses its nearest words that
   explain the situation, never a clinical reason it does not state (RL-AD). A contraindication
   for this guideline's condition written elsewhere, in a guideline that sends patients here or on
   the page of a medicine this guideline leads you to, also gets a line, in those words and
   naming where they are (5.5's amiodarone from 3.8, olanzapine from 14.34; RL-AJ). A medicine
   that is a chip gets such a line only for a presentation this guideline sends elsewhere, or
   where its own page contradicts what this guideline recommends for a situation it names; other
   patient-group contraindications stay on the chips' pages, and "withhold unless" is carried by
   the tile (1.18; RL-AO). Where no guideline holds the reversal of a medicine this guideline
   gives, a reversal line names it (1.18's naloxone, from 14.33; RL-AP).
8. **Medicine pages** answer "when do I reach for this, how much, and when not", so their list is
   mostly the mirror of the guidelines' lists (RL-AR):
   - **Used in** lists every guideline whose own words give the medicine, never one that only
     reverses or follows it (14.33 has no 1.18, RL-AU). It is built from the reviewed medicines
     rows, so the two always agree.
   - **Tiles** are few: only a guideline that holds something about this medicine the page does
     not, such as a narrower indication (5.5's "strongly suspected" for naloxone). Using the
     medicine is not enough, since the row shows that, and a guideline whose words repeat another
     tile's stays a chip (5.6, RL-AS). A dose table that holds only this medicine's child dose is
     left out, as from 5.5 (7.2, RL-AT). A guideline may be both a chip and a tile.
   - **Not given in** replaces "Not given here": each line names a guideline that says not to
     give the medicine, with the reason in the page's or that guideline's words. The page's own
     contraindications stay on the page.
   - **Reverses** is the mirror of a reversal line (principle 7): the medicines this one reverses,
     as chips, not the guidelines that give them (RL-AU).

### Worked example: 3.8 Ventricular Tachycardia (agreed 14 Dec 2026)

| Guideline                                                 | Label              | Reason                                                                             |
| --------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------- |
| 3.7 Cardiovascular Compromise Associated with Dysrhythmia | Used together      | Its compromise grade decides between amiodarone and cardioversion                  |
| 3.11 Cardioversion Action List                            | Used together      | The steps you follow when VT is moderately or severely compromised                 |
| 1.27 Procedural Dissociation                              | Used together      | Ketamine dissociation comes before cardioversion unless the patient is unconscious |
| 5.5 Poisoning from Medicines                              | Used together      | VT from cyclic antidepressants is treated there, and amiodarone is withheld        |
| 3.14 Cardiac Arrest                                       | Used together      | If the patient loses their pulse, VT is treated as a shockable rhythm there        |
| 3.9 Supraventricular Tachycardia                          | Can look like this | SVT with abnormal conduction can mimic VT; if unsure, treat it as VT               |

Medicines row: Amiodarone · Ketamine · Magnesium Sulphate. Not given here: GTN, even if the
patient has cardiac chest pain.

Left out: Atrial Fibrillation and Atrial Flutter (Similar, but weaker than the six above),
Requesting a Helicopter (about logistics rather than clinical decisions).

### Worked example: 3.14 Cardiac Arrest (agreed 14 Dec 2026, revised 15 Dec 2026)

| Guideline                                      | Label              | Reason                                                                                          |
| ---------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------- |
| 3.15 Treatment following ROSC                  | Used together      | Care continues there once ROSC occurs, including sedation after rocuronium                      |
| 3.17 Hyperkalaemia                             | Used together      | 3.14 sends hyperkalaemic arrest there for calcium chloride and sodium bicarbonate               |
| 11.1 Drowning                                  | Used together      | Only 11.1 covers ventilating through fluid, why an LMA may fail and when to stop                |
| 11.4 Hypothermia                               | Used together      | 3.14 sends hypothermic arrest there: no IV medicines, at most three shocks, asystole means stop |
| 1.13 Advance Directives and Advance Care Plans | Used together      | A clear advance directive is one of 3.14's reasons not to start resuscitation                   |
| 7.2 Paediatric Equipment and Drug Doses        | Used together      | 3.14 sends you there for a child's joules and arrest doses, first in each weight band's table   |
| 3.8 Ventricular Tachycardia                    | Can look like this | Same rhythm: pulseless VT is shocked here; VT with a pulse is graded there first                |
| 4.22 Cardiac Arrest Secondary to Trauma        | Can look like this | 3.14 is non-traumatic only; after trauma, compressions wait while reversible causes are treated |

Medicines row: Adrenaline · Amiodarone · Magnesium Sulphate · Sodium Bicarbonate 8.4% · Ketamine ·
Rocuronium · Oxygen · 0.9% Sodium Chloride (the last two marked no medicine page). Not given here: Naloxone, no useful effect once cardiac arrest has occurred, and not
after ROSC either (seizures, hypertension, pulmonary oedema or severe agitation).

3.8 holds no arrest treatment (it is for patients not in cardiac arrest); it stays for the
contrast (principle 4), which is the direction principle at work.

Left out: 4.18 Tension Pneumothorax (covered by 4.22, principle 3); 1.15 Verification of Death (reference once stopped, principle 2); 3.12 Bradycardia
(principle 4); 7.3 Newborn Resuscitation (principle 5); 12.12 Anaphylaxis, 2.1 Asthma, 5.5 and 5.6
Poisoning, 8.3 Pregnancy (3.14 holds their arrest care, principle 3); 3.16 and 3.4 STEMI pathways
(they send arrest to 3.14, but 3.14 never mentions them: the link belongs on their lists); 1.24
Treatment Without Informed Consent (3.14 already states the
rule it sends you there for); 3.13 Cardiogenic Shock (clinical knowledge only).

### Worked example: 2.1 Exacerbation of Asthma (agreed 15 Dec 2026)

| Guideline                               | Label              | Reason                                                                                                                        |
| --------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| 2.5 Non-Invasive Ventilation (NIV)      | Used together      | 2.1 sends you there if not improving; 2.5 makes BiPAP the mode for asthma and says prepare for RSI                            |
| 7.2 Paediatric Equipment and Drug Doses | Used together      | 2.1 sends you there for a child's prednisone, IM adrenaline, magnesium, hydrocortisone and "not cardiac arrest" IV adrenaline |
| 3.14 Cardiac Arrest                     | Used together      | If the patient arrests, 3.14's asthma section: ventilate at only 6/minute, and IV adrenaline is a high priority               |
| 4.18 Tension Pneumothorax               | Used together      | 2.1 sends you there for finger thoracostomy, done only on very convincing signs in a ventilated patient                       |
| 2.2 Exacerbation of COPD                | Can look like this | Same nebulisers, but 2.2 drives them with air and titrates SpO₂ to 88–92%                                                     |
| 3.6 Cardiogenic Pulmonary Oedema        | Can look like this | Wheeze after lying supine, worst in the lower zones; 3.6 treats it with GTN and CPAP instead                                  |
| 12.12 Anaphylaxis                       | Can look like this | Same IM adrenaline: first-line in 12.12; in 2.1 only for severe asthma not improving with nebulisers                          |
| 2.9 Bronchiolitis                       | Can look like this | 2.9 takes children under two, with no bronchodilators or steroids under 12 months; 2.1 starts at two                          |

Medicines row: Salbutamol · Ipratropium · Prednisone and Prednisolone · Adrenaline · Magnesium
Sulphate · Hydrocortisone · Ketamine · Oxygen · 0.9% Sodium Chloride · Budesonide and Formoterol
(the patient's own inhaler, preferred when they have one). The last three are marked no medicine
page. Nothing is "not given here": steroids are withheld only for
most under-fives, so they stay (principle 7).

3.14 is linked from here although 3.14 does not link back to 2.1: asthmatic arrest care lives in
3.14 (principle 3, the direction principle at work). The four contrasts come from 2.1's own
differential list and each reason names the difference (principle 4); eight
tiles is accepted because the grouping is the point (principle 1).

Left out: 9.3 RSI (2.1 says only that agitated patients are likely to need RSI and backup is
requested early; 9.3 never mentions asthma, principle 3); 9.7 Mechanical Ventilation (close
call: 2.1 holds the rule that matters, 6 breaths/minute, and 9.7's obstructive-lung settings are
a CCP reference 2.1 does not send you to, principle 2); 2.6 Stridor (does not cover vocal cord
dysfunction, principle 4); pneumonia (no guideline); 4.4 Burns and 5.4 Poisoning from Gases (they
send bronchospasm to 2.1, whose "Other causes of bronchospasm" holds the rule: the link belongs on
their lists); 1.12 Requesting a Helicopter and 1.6 Treatment and Referral Decisions (2.1 holds
its own asthma criteria, principles 1 and 3); 1.16 Oxygen Administration (its general target
applies everywhere; the oxygen-driven nebuliser point is carried by the COPD contrast); 7.1
Special Considerations in Young Children (2.1 has its own Children section); 6.10 Fever (title
mention only, principle 1). If the list must be shorter, cut 4.18 first, then 2.9.

### Worked example: 4.4 Burns (agreed 15 Dec 2026)

| Guideline                             | Label              | Reason                                                                                                         |
| ------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------- |
| 1.18 Analgesia for Acute Pain         | Used together      | 4.4 gives no pain medicine; 1.18 calls ketamine particularly useful for burns, given after enough opiate       |
| 5.4 Poisoning from Gases              | Used together      | 4.4 sends CO from smoke there: reservoir mask at 10 L/min, and SpO₂ is unreliable                              |
| 2.1 Exacerbation of Asthma            | Used together      | 4.4 sends prominent bronchospasm there; 2.1's "Other causes of bronchospasm" also usually withholds adrenaline |
| 2.6 Stridor                           | Used together      | 4.4 sends stridor, a sign of airway burns, there: 5 mg nebulised adrenaline, the same dose for a child         |
| 9.3 RSI (Rapid Sequence Intubation)   | Used together      | 4.4 considers RSI without 9.3's GCS ≤ 10: airway compromise, or face/head burns with a long transport          |
| 4.20 Eye Injuries                     | Used together      | Same 30-minute irrigation; only 4.20 adds removing contact lenses and a buffer such as diphoterine             |
| 4.2 Major Trauma Triage and Transport | Used together      | 4.4's destination turns on major trauma (Hutt is a burn centre, not a major trauma hospital); 4.2 holds it     |
| 4.23 Bleeding following Trauma        | Can look like this | Early shock isn't from the burn (4.4); bleeding gets 500 ml, a low total and tranexamic acid (4.23)            |

4.23's tile is marked clinical knowledge: 4.4 says shock from burns "takes several hours to
develop" and to look for an alternative cause, but does not name bleeding (principle 4, RL-AF).

Medicines row: Salbutamol · Ipratropium · Adrenaline · Oxygen · 0.9% Sodium Chloride (oxygen and
sodium chloride marked no medicine page; the bronchodilators through 2.1, whose own
medicine pages list airway burns and smoke inhalation; adrenaline nebulised through 2.6). Not
given here: Magnesium Sulphate, Prednisone and Prednisolone, Hydrocortisone; bronchospasm after
inhalational injury is not usually responsive even to the nebulisers (4.4's own words, RL-AD).
4.4 names no RSI medicines, so they are left to 9.3; burn gels are a dressing, not a medicine.

1.18 is linked although 4.4 never mentions it: nearly every burns patient needs pain relief and
4.4 has none (principle 3, RL-AE). 9.3 is CCP care, but 4.4's own Backup section says when to
call for it, so the list need not supply that (RL-AA).

Left out: 1.16 Oxygen Administration (repeats 4.4's rule, oxygen only for suspected CO, and also
sends you to 5.4, principle 3); 5.7 Poisoning from Miscellaneous Causes (close call: only 5.7
says house-fire smoke can carry cyanide, but antidote kits are kept only where cyanide is used,
so nothing changes at a house fire, principle 2, and the rest of 5.7 is unrelated); 9.2 Airway
Backup Checklist (covered by 9.3, principle 3; may be the better tile below CCP once lists adjust
to practice level); 11.4 Hypothermia (4.4 holds "cool the burn but keep the patient warm",
principle 3); 1.12 Requesting a Helicopter (4.4 holds its own criteria); 7.2 Paediatric Equipment
and Drug Doses (4.4 states its own child fluid dose and does not send you there); 3.7 dysrhythmia
(ECG monitoring after electrical injury is a passing note, principle 4); 1.20 Vulnerable Persons
(names burning only as an example of abuse; 4.4 says nothing on safeguarding, principles 1 and 6).
If the list must be shorter, cut 4.20 first, then 4.2.

2.1 and 4.4 differ on what is withheld (2.1: adrenaline and steroids, unless complicated by
asthma; 4.4: magnesium and steroids, without exception). Each list quotes its own guideline; the
owner judged the difference not critical enough to report (15 Dec 2026).

### Worked example: 5.5 Poisoning from Medicines (agreed 20 Dec 2026)

| Guideline                             | Label              | Reason                                                                                                                                 |
| ------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| 3.14 Cardiac Arrest                   | Used together      | Arrest from opiates or cyclic antidepressants is treated there: no naloxone, even after ROSC; bicarbonate, no amiodarone               |
| 5.1 Acute Behavioural Disturbance     | Used together      | 5.5 sends agitation there, but in serotonin syndrome: low-dose midazolam, and avoid high-dose droperidol                               |
| 5.3 Hypoglycaemia                     | Used together      | 5.5 never mentions it: 5.3 makes overdose of insulin or oral hypoglycaemics a red flag, and a cause in under-fives                     |
| 11.3 Hyperthermia                     | Used together      | 5.5 cools serotonin syndrome above 39°C; 11.3, which names poisoning, holds how to cool                                                |
| 10.3 Attempted Suicide                | Used together      | 5.5 sends you there; 10.3 judges a poisoning's threat to life (dose, timing, Toxinz), and a life-threatening attempt can't be declined |
| 1.4 Patient Capacity                  | Used together      | 5.5 sends a declining suicide attempt there: intoxication alone doesn't remove capacity, and suicidal intent isn't counted             |
| 3.8 Ventricular Tachycardia           | Can look like this | Same broad QRS: 3.8 gives VT amiodarone, but forbids it from cyclic antidepressants and sends it here for bicarbonate                  |
| 5.6 Poisoning from Recreational Drugs | Similar            | Same naloxone, fluids and backup, but 5.6 rarely transports; 5.5 sends paracetamol, iron and colchicine even when well                 |

Medicines row: Naloxone · Sodium Bicarbonate 8.4% · Adrenaline · Midazolam · 0.9% Sodium Chloride
(the last marked no medicine page). Naloxone stays a chip although it is given only when opiate
poisoning is strongly suspected (principle 7). Adrenaline is an infusion for beta-blocker or calcium
channel blocker poisoning, preferred over metaraminol; metaraminol is less preferred, not forbidden,
so it gets no line. Midazolam is 5.5's low dose for agitation in serotonin syndrome. Oxygen is not a
chip: 5.5 never gives it. 5.1's other sedatives are left to its tile (RL-AK).

Not given here:

- Glucagon: no role in beta-blocker or calcium channel blocker poisoning; it rarely gives a
  sustained heart rate rise on top of high-dose adrenaline and needs much higher doses than
  ambulances carry.
- Ondansetron, for nausea or vomiting in serotonin syndrome: it may worsen serotonin syndrome.
- High-dose droperidol in serotonin syndrome: it may worsen it.
- Amiodarone, for VT from cyclic antidepressants: it can severely worsen shock without resolving the
  rhythm (3.8's words; also 3.14 and its own page; RL-AJ).
- Olanzapine, after poisoning with an antipsychotic such as quetiapine, risperidone or olanzapine (a
  contraindication on its own page, 14.34, which gives no reason; RL-AJ). 5.5 sends agitation to
  5.1, where olanzapine comes first, and lists agitation as a sign of this poisoning.

5.5 is a hub: by its own words treatment "is rarely medicine specific" and is supportive, so most
of its care lives elsewhere. 5.3 is linked although 5.5 never mentions it (principle 3, RL-AE).
3.14 is linked although 3.14 does not link back (it holds the arrest care, principle 3). 3.8 sends
5.5 its VT; it stays here as a contrast, not as a link back.

Left out: 3.12 Bradycardia (owner's cut: it holds the adrenaline infusion and when to seek advice,
but 5.5 states the preference that matters, RL-AI); 7.2 Paediatric Equipment and Drug Doses
(owner's cut: only a child's naloxone, RL-AI); 10.4 Non-suicidal Self-harm (sends poisoning back to
10.3, principle 3); 1.24 Treatment Without Informed Consent (10.3 states the rule and sends you
there); 5.8 Seizures (close call: 5.5 names seizures in three poisonings, but 5.8's care does not
change and a seizure is not left untreated, unlike burns pain, principle 3); 5.7 and 5.4 Poisoning
(same layout, different poisons; 5.6 is the closer Similar, principle 5); 3.17 Hyperkalaemia (broad
QRS and bicarbonate too, but 5.5 names no confusion, principle 4); 12.5 Nausea and Vomiting (the
ondansetron line carries its one rule); 9.3 RSI (5.5's Backup says when, RL-AA); 4.10 Severe TBI
(a differential 5.6 names, not 5.5: it belongs on 5.6's list); 1.20 Vulnerable Persons (as for
4.4); 1.16 Oxygen (5.5 gives none); 1.17 Vital Signs (its glucose check is covered by 5.3). If the
list must be shorter, cut 1.4 first, then 11.3.

### Worked example: 1.18 Analgesia for Acute Pain (agreed 20 Dec 2026)

| Guideline                                  | Label              | Reason                                                                                                                                                   |
| ------------------------------------------ | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7.2 Paediatric Equipment and Drug Doses    | Used together      | 1.18 sends you there for a child's paracetamol, ibuprofen, opiate, ketamine and lignocaine; ketamine is 1 mg/ml for analgesia, 10 mg/ml for dissociation |
| 12.9 Special Considerations in the Elderly | Used together      | 1.18 halves doses if frail; 12.9 says the elderly are less likely to get pain relief, and to avoid tramadol in dementia                                  |
| 1.27 Procedural Dissociation               | Can look like this | Same ketamine: 0.2 mg/kg (max 20 mg) after enough opiate here; 1 mg/kg (max 150 mg) with oxygen and full monitoring there                                |
| 13.6 Headache                              | Can look like this | 1.18 sends headache there: no opiate or methoxyflurane for primary headache; droperidol 1.25 mg if severe                                                |
| 1.19 Acute Exacerbations of Chronic Pain   | Can look like this | 1.18 sends it there: the patient's own analgesia first, early droperidol, parenteral opiates avoided, no methoxyflurane                                  |
| 13.7 Non-traumatic Lumbar Back Pain        | Can look like this | Oral analgesia from 1.18, but IV analgesia withheld unless pain is very severe and transport to ED is planned                                            |
| 1.14 Care During the Last Days of Life     | Similar            | Same opiate then droperidol for pain, but SC preferred, no maximum, droperidol 1.25 mg IV or 2.5 mg IM/SC, repeated                                      |

Medicines row: Paracetamol · Ibuprofen · Tramadol · Methoxyflurane · Fentanyl · Morphine · Ketamine ·
Lignocaine 1% · Ropivacaine · Midazolam · Droperidol. All have medicine pages; 1.18 gives no oxygen
or fluid (the intraosseous fluid it waits a minute for is given for another reason). The Ropivacaine
chip opens 14.41 Ropivacaine 0.75%, whose page dilutes it to 1.18's 0.375%. Tramadol ("do not
routinely" with an opiate or ketamine) and methoxyflurane (reserved) are withheld only in some
situations, so they stay chips with no line (principle 7).

Not given here:

- Opiates and methoxyflurane, for primary headache: opiates "should not be administered for primary
  headache" unless it has a secondary cause such as a bleed, and methoxyflurane has no role (13.6's
  words; RL-AO).
- Methoxyflurane, for an acute exacerbation of chronic pain: such pain is "physiologically very
  different", and standard analgesic medicines are often not the most effective treatment (1.19's
  words; RL-AO).
- Ibuprofen with signs of shock, sepsis, dehydration or clinically significant bleeding: it can worsen
  renal impairment and increase the risk of bleeding (its own page, 14.21), although 1.18 calls it
  particularly useful for soft tissue and musculoskeletal pain (RL-AO).

If opiates cause too much effect: Naloxone (14.33's indication, "excess adverse effects from
administration of opiates"; 1.18 never mentions it; RL-AP).

1.18 is a hub of medicines, so its tiles are mostly the presentations it sends elsewhere and the
contrasts with its own medicines used differently. 13.7's "withhold IV analgesia unless" is carried
by its tile, not a line: IV analgesia is withheld only in some situations (principle 7, RL-AO). The
other patient-group contraindications on the chips' pages (pregnancy, renal impairment, malignant
hyperthermia, under-12s, groin surgery, local infection) stay there: 1.18 names none of them, and a
dozen lines would repeat what the chips open (RL-AO).

Left out: 4.4 Burns and the trauma guidelines (1.18 names burns and trauma only as where ketamine
helps; 4.4 links 1.18 on its own list, principle 3); 4.12 to 4.15 Dislocations (send their ring block
and low-dose midazolam here); 13.2 Abdominal Pain (gives no analgesia: a gap link for 13.2's own
list, as 4.4 has); 3.2, 3.4, 3.5, 3.16, 3.6, 3.12, 9.6 and 12.1 (opiates for other uses that 1.18
does not name, principle 4); 5.1 Acute Behavioural Disturbance (the same three medicines at other
doses, but 1.18 names no confusion; 1.27 sends agitation there); 5.5 Poisoning from Medicines
(poisoning, not over-treatment; the naloxone line carries the reversal); 12.5 Nausea and Vomiting
(1.18 holds its own droperidol for nausea; 12.5 names no opiates); 4.11 Limb and Soft Tissue Injuries
(1.18 holds the fascia iliaca block; 4.11's dissociation backup is carried by 1.27); 12.10 Obesity
(its respiratory depression warning is a caution on the fentanyl and midazolam pages); 1.12
Requesting a Helicopter and 1.6 Treatment and Referral Decisions (1.18 holds its own criteria); 1.1
Authority to Practise (general); 1.4 Patient Capacity (analgesia only as an example). If the list
must be shorter, cut 1.14 first, then 12.9.

### Worked example: 14.33 Naloxone (agreed 20 Dec 2026)

| Guideline                    | Label         | Reason                                                                                                                                                                          |
| ---------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.5 Poisoning from Medicines | Used together | Only if opiates are strongly suspected: altered consciousness after medicine poisoning is usually benzodiazepines, antidepressants, antipsychotics, opiates, sedatives or a mix |

Used in: 5.5 Poisoning from Medicines · 5.6 Poisoning from Recreational Drugs (both give 14.33's own
doses in their own words).

Not given in: 3.14 Cardiac Arrest, for arrest from opiate poisoning: no useful effect once cardiac
arrest has occurred, and not after ROSC either (seizures, hypertension, pulmonary oedema or severe
agitation). These are 14.33's own words (Additional information) and 3.14's.

Reverses, if they cause too much effect: Fentanyl · Morphine (14.33's indication "excess adverse
effects from administration of opiates"; both pages call their medicine an opiate). This is the
mirror of 1.18's reversal line (RL-AP); 1.18 is not in "Used in", because 1.18 never gives naloxone
(RL-AU).

The one tile aims at the commonest naloxone error, expecting it to wake an unknown or mixed
poisoning: 14.33's indication reads "suspected", and only 5.5 and 5.6 narrow it. 5.6 says the same
in the same words, so it stays a chip (RL-AS).

Left out: 5.6 as a tile (its naloxone words are 5.5's; a tile pairing its usual non-transport with
naloxone wearing off before the opiate was the other option, RL-AS); 7.2 Paediatric Equipment and
Drug Doses (only the child's dose, as from 5.5, RL-AT); 1.18 and the other guidelines that give
opiates (3.2, 3.4, 3.5, 3.12, 3.16, 12.1, 1.14, 9.6; the Reverses line covers them, RL-AU); Tramadol
in the Reverses line (its page says "multiple actions … including opiate receptor stimulation", so
a partial reversal would rest on clinical knowledge only); 1.1 Authority to Practise (general; the
page states its practice levels); 5.1 Acute Behavioural Disturbance (close call: agitation after
naloxone is real, but 14.33 holds the rule that prevents it, the minimum dose and a planned team
approach, and 5.1 never mentions opiates, principle 3); 5.8 Seizures and 3.6 Cardiogenic Pulmonary
Oedema (effects of rapid reversal, prevented by the minimum dose, their care unchanged); 5.3
Hypoglycaemia (a differential 5.5 and 5.6 name: it belongs on their lists); 12.10 Obesity (its
warning is about opiates and is on the fentanyl page); 1.16 Oxygen (14.33 holds "treatment of
severe hypoxia takes precedence"). 14.33's "suspected" and 5.5 and 5.6's "strongly suspected" are
not reported (RL-AV).

## Batch drafting (agreed 20 Dec 2026)

**Order (RL-AW): cluster by cluster, starting next to the worked examples; medicine pages last.**
Medicine pages come after every condition list, because their "Used in" row is built from the
reviewed medicines rows (RL-AR).

| Batch | Cluster                                | Guidelines                                                              |
| ----- | -------------------------------------- | ----------------------------------------------------------------------- |
| 1     | Dysrhythmias                           | 3.7, 3.9, 3.10, 3.19, 3.11, 3.12, 3.15, 3.17                            |
| 2     | Chest pain and shock                   | 3.2, 3.3, 3.16, 3.4, 3.5, 3.6, 3.13, 3.18                               |
| 3     | Breathing and allergy                  | 2.2, 2.3, 2.5, 2.6, 2.7, 2.8, 2.9, 12.12, 12.4                          |
| 4     | Major trauma                           | 4.22, 4.2, 4.5, 4.23, 4.9, 4.10, 4.16, 4.17, 4.18                       |
| 5     | Poisoning, metabolic and behaviour     | 5.2, 5.3, 5.4, 5.6, 5.7, 5.1, 5.8, 12.16                                |
| 6     | Limbs, wounds and pain                 | 4.11 to 4.15, 4.19, 4.20, 4.21, 1.19                                    |
| 7     | Airway, oxygen and dissociation        | 9.2, 9.3, 9.4, 9.6, 9.7, 1.16, 1.27                                     |
| 8     | Infection                              | 6.2, 6.3, 6.4, 6.6, 6.7, 6.8, 6.10, 6.9                                 |
| 9     | Neurology                              | 12.6, 12.7, 12.8, 13.6, 13.9, 13.8, 12.1                                |
| 10    | Birth and pregnancy                    | 8.1 to 8.8, 7.3                                                         |
| 11    | Environment, bleeding and fluid loss   | 11.1 to 11.4, 12.15, 12.14, 12.3, 12.13                                 |
| 12    | Mental health and consent              | 10.1 to 10.6, 1.4, 1.5, 1.24                                            |
| 13    | Other presentations and patient groups | 12.5, 13.2, 13.7, 13.3, 12.2, 12.11, 12.9, 12.10, 7.1, 7.2              |
| 14    | End of life and assessment             | 1.13, 1.14, 1.15, 1.17, 1.26, 1.10, 1.20                                |
| 15    | Chapter 1 general and operational      | 1.1, 1.2, 1.3, 1.6, 1.7, 1.8, 1.9, 1.11, 1.12, 1.22, 1.23, 1.25         |
| 16–20 | Medicine pages                         | the 45 left, about nine a batch, grouped by the clusters that give them |

**All drafted without waiting for review (RL-AX).** Claude drafts the batches one after another in
this order, over as many chats as it takes, and the owner reviews whenever convenient. Because no
batch waits for the last one's review, a correction from review is applied to every draft not yet
reviewed: Claude adds it to the drafting guide and rechecks the drafts it touches.

**How a draft is written.** Each guideline is read with `npm run -s guideline -- <number>`, and every
candidate's own text is checked with `--find` before it is included. A draft entry in
`content/related-drafts/` (one file per batch) holds the tiles (target, label, reason, the exact guideline words each
rests on, and a close-call or clinical-knowledge flag), the medicines row, the "Not given here" and
reversal lines with their words, notes for the reviewer, the Left out list with reasons, and the
cut order. `tests/relatedDrafts.test.js` (with `scripts/relatedCheck.js`) fails if a target does not
exist, a label is unknown, a medicine without a page is unmarked, or any quoted words are not in
their guideline (the fidelity check, RL-Z). After any change to a draft file, `node scripts/build-related-drafts.js`
rebuilds `content/related-drafts/drafts.js`, which the editor page reads (the test fails while it is
stale, RL-BJ).

**Reviewing (RL-AY: the owner alone for now).** The editor page's Related lists section lists the
batches in order with their progress ("Batch 1: dysrhythmias, 3 of 8 reviewed · 5 drafted so far";
names and guidelines from `content/related-drafts/batches.js`, batch 0 being the worked examples,
RL-BD) and opens each drafted list (`#r-<guideline id>`, `src/editor/relatedPage.js`). The screen
shows, in order:

- the draft's notes, then **close calls** in their own block, each with why it is close and its
  choices (RL-BE);
- the card as learners will see it (`src/views/relatedMarkup.js`, ED-G), with the choices applied:
  a removed item faded and struck through, a changed one with its new label and reason. Under
  each tile and line its quoted words, each naming its guideline, a word a CPG update removed
  marked "No longer in 3.9" (not tappable, RL-BA; tiles and chips open the guideline in the study
  app). Under each item **Keep, Change, Remove**; Change edits a tile's label and reason, a line's
  reason, the reversal line's lead-in, or the medicines row as one per line (RL-BF);
- **Left out by the draft**, each with its reason and "Add as a tile", and **+ Add a guideline**
  (a CPG number, checked: it exists, is not this guideline, is not already a tile). An added tile
  starts as Used together and needs a reason (RL-BG);
- the **verdict** (Use as it is, Small changes, Needs redrafting), "Anything unsafe or wrong?",
  Save review and Save and next (the next drafted list with no review).

There is no "approve all": a list can be saved only when every item has a choice and every tile a
reason, except with Needs redrafting, which needs a note instead (RL-BB). The review is saved in
the `edits` table as `related|<guideline id>`: `{ kind: 'related', guideline, reviewer, at, verdict,
note, list, choices, changes, added, draftKey, draft }`, where `list` is the final list in the draft
format (without notes, left-out and cut order) and `draft` the draft it was made from (RL-BK). A
list is agreed when saved with any verdict but Needs redrafting. The first screen lists a saved
review under "Needs review" when its draft was redrafted since (`draftKey` differs) or when its
list's quoted words are no longer all in their guidelines (`scripts/relatedCheck.js`); opening it
and saving again settles it, and saving drops the words no longer found (RL-BG).

**Into the app (RL-AZ).** Every morning `scripts/sync-edits.js` copies the related reviews into
`content/related-reviewed.yaml` (the readable record: every review with its verdict and note, so a
redraft can read why) and the agreed lists into `content/related-reviewed.js` (what the app loads:
tiles, medicines, lines and reversal, without the quoted words). An agreed list whose quoted words
are no longer all in their guidelines is left out of the app file and marked `waiting` in the
record; that guideline shows the automatic five until the list is saved again (RL-BH).
A PDF update that removes words a published list quotes still publishes itself: the test only
warns, and the list stays in the app until the next daily sync takes it out (RL-BN). A guideline's card shows its reviewed list once agreed and synced; guidelines
not yet reviewed keep the automatic five from `content/related.js`, which also stays for the
guideline quiz, the sort quiz and the editor's questions. Medicine pages switch only when every
condition guideline (every guideline not numbered 14.x) has a reviewed list; their "Used in" row
is built from the reviewed medicines rows (RL-BL).

**Approved as a group (RL-BO).** `node scripts/approve-related-drafts.js 0-15` (batches; only when
the owner says so) records each list's `draftKey` in `content/related-drafts/approved.js`; the sync
then adds those lists wherever there is no saved review. The record marks them `approvedAsGroup`,
never as reviewed; the editor page shows "Approved as drafted" and does not count them as reviewed.
A review saved there replaces the group approval, and a list redrafted later, or with quoted words
gone, drops out of the app at the next sync and shows under "Needs review".

**The card (RL-BI).** The same card as before (Up next line, Add all, the ring and hint), then the
tiles under small label headings in card order, each across the card with its number chip, title,
status, reason and +; a tile resting on clinical knowledge only says so. Under the tiles,
"Medicines used here" (chips that open the medicine page; a medicine with no page is a dashed chip
marked "no medicine page"), "Not given here" lines (the medicine in bold, then the reason) and the
reversal line (its lead-in, then the medicine's chip). A medicine page shows "Used in" (guideline
chips), its few tiles, "Not given in" lines (the guideline, then the reason) and "Reverses" chips.
A list with no tiles has no ring or hint.

## Evidence

- Contrasts (principle 3): Hatala, Brooks & Norman 2003, Adv Health Sci Educ 8:17–26
  (contrastive ECG practice 46% vs 30% accuracy); Brunmair & Richter 2019, Psychol Bull
  145:1029–1052 (interleaving helps most when categories are similar to each other). Caveat:
  Monteiro et al. 2017, Perspect Med Educ (novices did better blocked at a delayed test), so a
  contrast tile comes after the guideline is studied, not instead of it.
- Rarity (principle 9): Arthur et al. 1998, Hum Perform 11:57–101 (skills and knowledge decay
  with nonuse; cognitive and accuracy tasks decay most); Yang et al. 2012, Resuscitation
  (ALS knowledge and skills decline from 6 weeks to 2 years); Tuttle & Hubble 2018, West J Emerg Med 19:654–659 (under two
  out-of-hospital arrests a year per paramedic in some areas; five-year volume ≥ 15 linked
  with ROSC); high-acuity low-occurrence (HALO) skills in EMS education.
- Reference tables (principle 8): van Merriënboer's 4C/ID model separates supportive
  information, studied beforehand, from procedural (just-in-time) information, consulted at the
  moment of need; a dose table is the second kind, so its tile points to what to look up.
- "Not given here" with a reason (principle 7, RL-U): knowing what not to do is part of expertise
  (Gartmeier et al. 2008, Vocations and Learning 1:87–103, "negative knowledge"), and concepts are
  learnt better with non-examples beside examples (Tennyson & Park 1980, Rev Educ Res 50:55–70).
  But negations tend to be remembered as affirmations (Mayo, Schul & Burnstein 2004, J Exp Soc
  Psychol 40:433–449; Gilbert, Tafarodi & Malone 1993, JPSP 65:221–233), and warnings can be
  remembered as recommendations after a delay (Skurnik et al. 2005, J Consum Res 31:713–724), so a
  bare chip is risky; a reason helps it stick (Dunlosky et al. 2013, Psychol Sci Public Interest
  14:4–58, elaborative interrogation). Caveat: a full backfire is rare (Swire-Thompson, DeGutis &
  Lazer 2020, J Appl Res Mem Cogn 9:286–299); the risk is fading, not reversal.
- Differentials (principle 12, RL-V): premature closure is the most common cognitive cause of
  diagnostic error (Graber, Franklin & Gordon 2005, Arch Intern Med 165:1493–1499).
- Naming the difference (principle 14, RL-W): interleaving works mainly by putting differences
  side by side (Kang & Pashler 2012, Appl Cogn Psychol 26:97–103; Birnbaum et al. 2013, Mem Cognit
  41:392–402).
- Practice level (RL-AA): the expertise reversal effect (Kalyuga et al. 2003, Educ Psychol
  38:23–31) means the same material can help one level and burden another.

- Gap links (principle 3, RL-AE): recall is best when material is learnt together in the
  setting where it is needed (encoding specificity: Tulving & Thomson 1973, Psychol Rev
  80:352–373), and pain is often undertreated before hospital (Albrecht et al. 2013, Br J Anaesth
  110:96–106: 43% of conscious adult trauma patients still in significant pain on arrival).
- Warnings that change treatment (principle 4, RL-AF): stopping the search once one diagnosis
  fits (search satisficing, premature closure: Croskerry 2003, Acad Med 78:775–780; Graber 2005
  above); emergency burns teaching likewise holds that instability is rarely from the burn alone.
- No invented reasons (principle 7, RL-AD): a mistaken explanation keeps its influence after
  correction (continued influence effect: Lewandowsky et al. 2012, Psychol Sci Public Interest
  13:106–131). 4.4's withheld steroids also match the burns trials (Levine et al. 1978, J Trauma,
  dexamethasone: no difference in mortality or pulmonary complications; Moylan & Chan 1978, Ann
  Surg 188:34–37), but that is not what the line says.
- Fewer principles, more examples (RL-AC): learners and reviewers take rules from worked examples
  better than from long rule lists (Atkinson et al. 2000, Rev Educ Res 70:181–214), and fewer,
  distinct criteria lower the load of applying them (Sweller 1988, Cogn Sci 12:257–285).
- Every medicine in the row (principle 7, RL-AH): oxygen and intravenous fluids are drugs, with
  indications, doses and harms, and are prescribed badly when treated as background (BTS oxygen
  guideline: O'Driscoll et al. 2017, Thorax 72:i1–i90; Myburgh & Mythen 2013, N Engl J Med
  369:1243–1251). A complete row is also a complete retrieval cue for the guideline's medicines.
- Contraindications written elsewhere (principle 7, RL-AJ): a contraindication that changes which
  medicine is chosen is supportive information, learnt beforehand; a medicine page is procedural
  information, read only at the moment of giving, after the choice is made (4C/ID: van
  Merriënboer, Clark & de Croock 2002, Educ Technol Res Dev 50:39–64). Knowing what not to do
  (Gartmeier 2008, above) is what protects here.
- 5.5's tiles aim at its highest-stakes poisonings: self-poisoning is the most common method of
  self-harm seen in hospital (Hawton, Saunders & O'Connor 2012, Lancet 379:2373–2382); paracetamol
  is treatable only early (Smilkstein et al. 1988, N Engl J Med 319:1557–1562); QRS width predicts
  seizures and ventricular dysrhythmias with cyclic antidepressants (Boehnert & Lovejoy 1985, N
  Engl J Med 313:474–479); one or two sulfonylurea tablets can harm a toddler (Little & Boniface
  2005, J Emerg Med 28:305–310); serotonin syndrome (Boyer & Shannon 2005, N Engl J Med
  352:1112–1120).
- Cyanide in house-fire smoke (5.7, left out of 4.4): Baud et al. 1991, N Engl J Med
  325:1761–1766; real, but nothing changes in out-of-hospital care without an antidote kit.
- One medicine, two uses (principle 4, RL-AN): dosing errors are common in out-of-hospital care
  (Hoyle et al. 2012, Prehosp Emerg Care 16:59–66: about a third of paediatric doses wrong), and
  contrast helps most between close categories with the difference named (Brunmair & Richter 2019;
  Kang & Pashler 2012, above): 1.18's ketamine and 1.27's differ five-fold.
- Limiting lines for chips (principle 7, RL-AO): repeating what learners can already open adds load
  without learning (redundancy effect: Kalyuga, Chandler & Sweller 1999, Appl Cogn Psychol
  13:351–371), and long lists of warnings fade (Mayo 2004; Skurnik 2005, above). The three kept:
  opioids for migraine are on headache medicine's "avoid" list (Loder et al. 2013, Headache
  53:1651–1659); NSAIDs reduce renal perfusion when the patient is volume depleted (Whelton 1999, Am
  J Med 106(5B):13S–24S); 1.19's reason, pain not matching pathology, underlies chronic pain
  guidance (Dowell et al. 2022, MMWR Recomm Rep 71(3):1–95).
- Reversal line (principle 7, RL-AP): opioid-induced respiratory depression is rare but serious
  (Dahan, Aarts & Smith 2010, Anesthesiology 112:226–238), and 1.18 adds midazolam to opiates; rare,
  high-stakes care has to be kept fresh by study (Arthur 1998, above).
- 12.9 from 1.18: older patients are less likely to receive pain medicine (Platts-Mills et al. 2012,
  Ann Emerg Med 60:199–206), and tramadol carries a higher delirium risk than most opioids (Swart et
  al. 2017, Drugs Aging 34:437–443).
- Medicine pages (principle 8, RL-AR): medicines are best learnt from their indications (WHO Guide
  to Good Prescribing: de Vries et al. 1994), so "Used in" is complete. The page is what is read
  while giving the medicine and the tiles carry what is needed beforehand, when choosing it (4C/ID:
  van Merriënboer, Clark & de Croock 2002, above); a tile that repeats the row or the page adds load
  without learning (Kalyuga, Chandler & Sweller 1999, above).
- 14.33's 5.5 tile and 3.14 line: naloxone reverses only the opioid in a mixed poisoning, should be
  titrated, and wears off sooner than many opioids (Boyer 2012, N Engl J Med 367:146–155); in
  opioid-associated arrest, CPR with ventilation comes first and naloxone has no proven benefit
  (Lavonas et al. 2023, Circulation 148:e149–e184). Against the rejected 5.6 tile: death after
  refusing transport following prehospital reversal is rare in heroin series (Vilke et al. 2003, Acad
  Emerg Med 10:893–896; Wampler et al. 2011, Prehosp Emerg Care 15:320–324).
- Batch order (RL-AW): transfer is most reliable to cases close to the learnt one (Barnett & Ceci
  2002, Psychol Bull 128:612–637), so drafting starts next to the worked examples; experts organise
  knowledge by clinical presentation (Mandin et al. 1997, Acad Med 72:173–179; Bordage & Lemieux
  1991, Acad Med 66:S70–S72), and reviewing a cluster together puts its contrasts side by side
  (Kang & Pashler 2012, above).
- All at once (RL-AX): feedback works best when it comes soon and is specific (Hattie & Timperley
  2007, Rev Educ Res 77:81–112). Drafting everything first gives that up, so corrections are applied
  back over the drafts not yet reviewed. Sustained checking loses accuracy within about 15 minutes
  (Warm, Parasuraman & Matthews 2008, Hum Factors 50:433–441), so reviewing goes best a few lists
  at a sitting.
- Review format (RL-AY): people checking automated output both accept its errors and miss what it
  left out (automation bias: Skitka, Mosier & Burdick 1999, Int J Hum Comput Stud 51:991–1006;
  Goddard, Roudsari & Wyatt 2012, J Am Med Inform Assoc 19:121–127), more so when checking is hard
  (Lyell & Coiera 2017, J Am Med Inform Assoc 24:423–431); hence quoted words beside each reason, a
  choice on every item and the Left out list shown. A second independent reviewer catches more
  (single data extraction made more errors than double: Buscemi et al. 2006, J Clin Epidemiol
  59:697–703), which is the case for adding editors later.

## Later

- More reviewers (RL-AY): other editors, independently, once the owner is ready to add them.
- See how people use the card (owner, 14 Dec 2026: "if this becomes a commonly used feature we'll
  need to see how people are using it"), for example by counting opens and adds per tile, before
  changing the order.
- Possible: a "study this group" option from groups of guidelines that link to each other, and
  groupings by patient presentation (owner, RL-V), for example wheeze: 2.1, 2.2, 2.9, 3.6, 12.12.
- Quiz questions from contrast tiles (RL-Y): wanted, but only with a solid review process for
  AI-written questions; not started.
- Practice level (RL-AA): how lists adjust to the learner's practice level is still to be worked
  out. Starting point: tiles about care above the learner's level are not hidden, because knowing
  when to call for backup and what specialists will do matters; where the guideline itself does
  not say when backup is needed, the list may need to supply it. 2.1 has its own Backup section.
- Possible report to the CPG authors (RL-AL, saved for later; a passion project for now): neither
  5.5 nor 5.1 warns that olanzapine, 5.1's first step for agitation, is contraindicated after
  antipsychotic poisoning (only 14.34 says so); and 5.5 cools serotonin syndrome above 39°C while
  11.3 applies its cooling to poisoning above 40°C. Also (RL-AQ): 1.19 says "Do not administer
  methoxyflurane" in acute exacerbations of chronic pain, but 14.29 Methoxyflurane lists it only as
  a caution.

## Decisions

Principle numbers in RL-A to RL-AA are the earlier fourteen. Their places now (RL-AC): 1, 4 and 6
→ 1; 8 and 9 → 2; 10 and 11 → 3; 3, 12 and 14 → 4; 13 → 5; 5 → 6; 7 → 7; 2 → "Order".

- RL-A (owner, 14 Dec 2026, "the key goal is to strengthen understanding and retention which i
  think comes by learning similar things, contrasting things, or most importantly, things are
  used or at least considered together in practice"): the three kinds of link and their purpose.
- RL-B (owner, 14 Dec 2026, "Ai draft plus review I think is the way to go"; "Lets have it in the
  editor page long term but in the short term lets do it for a few of the guidelines one at a time
  to train an agent"): AI drafts, people review; calibrate with the owner first, then the editor page.
- RL-C (owner, 14 Dec 2026, "A row of medicine chips under the tiles"): medicines get their own row.
- RL-D (owner, 14 Dec 2026, option A, "but long term if this becomes a commonly used feature
  we'll need to see how people are using it"): Used together, then Can look like this, then
  Similar. This replaces the 14 Nov 2026 rule that differentials always come first.
- RL-E (owner, 14 Dec 2026, "A short label on every tile"): every tile shows its kind; this
  replaces RG-B, where only the first tile said why.
- RL-F (owner, 14 Dec 2026, "we may need to allow more than five recommended guidelines in some
  situations. Similarly some guidelines may be better to recommend less than five"): list length
  varies by guideline.
- RL-G (owner, 14 Dec 2026, "four scrollable rows for the different categories ... risks having
  too many recommended guidelines"): one list with labels, not a row per kind.
- RL-H (owner, 14 Dec 2026, "I'm reluctant to give specific rules"): the drafting guide holds
  principles and worked examples, open to challenge, not fixed rules.
- RL-I (owner, 14 Dec 2026): the 3.14 Cardiac Arrest list, cut from eleven tiles to six ("i agree
  this list is too long"); 1.13 kept ("a critical guideline from chapter 1 to include"), so
  principle 6 judges chapter 1 guidelines other than the general ones like any other.
- RL-J (owner, 14 Dec 2026, "these lists should generally refer to things that have to be known,
  1.15 is effectively only needed for reference ... It would almost fill like an extra credit
  slot"): principle 8.
- RL-K (owner, 14 Dec 2026, "the odds of a hypothermic arrest are miniscule"): leave out rare
  situations. Replaced by RL-P.
- RL-L (owner, 14 Dec 2026, "the tile will need to note that cardiac arrest post drowning guidance
  is only in the drowning guideline"): principle 10. Only part of it is only in 11.1, so the
  reason names that part.
- RL-M (owner, 14 Dec 2026, "including this justifies excluding tension pneumothorax"):
  principle 11.
- RL-N (owner, 14 Dec 2026, "The guideline is for treatment not diagnosis ... risks bloat"):
  principle 12.
- RL-O (owner, 14 Dec 2026, "this is a very different process"): principle 13.
- RL-P (owner, 15 Dec 2026, "maybe excluding something because it's extremely rare is wrong if it
  holds unique information"; the skill-decay evidence supports it): principle 9 as now written;
  11.4 Hypothermia added to the 3.14 list.
- RL-Q (owner, 15 Dec 2026, "reference tables should be included I think"): principle 8; 7.2
  added to the 3.14 list.
- RL-R (owner, 15 Dec 2026, "a medicine that is given but sometimes withheld should be included
  ... all medicines given in this guideline"): principle 7.
- RL-S (owner, 15 Dec 2026, "I agree a tile's reason can quote either guideline"): principle 5.
- RL-T (owner, 15 Dec 2026, "Now and in future for these conversations please take the role of an
  expert in medical education, reference the relevant literature to support arguments you make").
- RL-U (owner, 15 Dec 2026, "Agree with C"): a medicine the guideline says not to give is not a
  chip; it gets a "Not given here" line with its reason under the medicines row, and is not in the
  medicine's "Used in" row. The options were A ("Don't give" chips in the row) and B (left to the
  text and quizzes). Principle 7; 3.8 and 3.14 updated.
- RL-V (owner, 15 Dec 2026, "I strongly agree. I think there's even value in creating groupings by
  patient presentation"): principle 12's boundary for named differentials.
- RL-W (owner, 15 Dec 2026, "I agree"): principle 14.
- RL-X (owner, 15 Dec 2026, "reasonable, the grouping is important so longer here I think is
  ok"): the 2.1 list, eight tiles; principle 4 allows longer lists where the grouping is the point.
- RL-Y (owner, 15 Dec 2026, "I agree it's important but I'm reluctant to have AI written questions
  like that without a solid review process"): quiz questions from contrast tiles wait for a review
  process.
- RL-Z (owner, 15 Dec 2026, "Yes that's excellent"): a fidelity check of reasons against the
  guideline text, built with the reviewed lists.
- RL-AA (owner, 15 Dec 2026, "I think adjusting to practice level is important if the original
  guideline doesn't have the guidance on when back up is needed as knowing when to call for back
  up/ what the specialists will do is important"): see Later.
- RL-AB (owner, 15 Dec 2026, "1-B 2-B 3-yes 4-yes"): the 4.4 Burns list, seven Used together tiles
  and one Can look like this (4.23); medicines row Salbutamol, Ipratropium, Adrenaline.
- RL-AC (owner, 15 Dec 2026, "yes"): the fourteen principles consolidated into seven; the detail
  moves into the worked examples.
- RL-AD (owner, 15 Dec 2026, option B): where the guideline gives no reason for a medicine it
  withholds, the "Not given here" line uses the guideline's nearest explaining words, not a
  clinical reason. The options were A (no reason) and C (a clinical reason, marked).
- RL-AE (owner, 15 Dec 2026, "yes"): a guideline holding care this one needs but never mentions
  is linked (1.18 from 4.4), although a guideline that only sends you here does not earn a link
  back.
- RL-AF (owner, 15 Dec 2026, option B): a warning that changes treatment earns a contrast tile for
  its most likely alternative, marked as clinical knowledge if unnamed (4.23 from 4.4). The other
  option was leaving 4.23 out under principle 12 as then written.
- RL-AG (owner, 15 Dec 2026, "no its not critical"): the 2.1/4.4 difference on withheld medicines,
  and 4.4's Backup wording ("Backup from a CCP or should be requested"), are not reported to the
  CPG authors.
- RL-AH (owner, 15 Dec 2026, "Let's include medicines even if they don't have a guideline just note
  that. I think it's important people remember all the drugs needed and sodium chloride and oxygen
  are drugs we have"): every medicine the guideline gives is in the row; one with no medicine page
  is marked so. 3.14, 2.1 and 4.4 updated (2.1 also lists the patient's own budesonide and
  formoterol inhaler).
- RL-AI (owner, 20 Dec 2026, Q1 "but bradycardia and 7.2", confirmed as "Cut 3.12 and 7.2"): the
  5.5 list, eight tiles (six Used together, 3.8 Can look like this, 5.6 Similar). The options were
  ten tiles, nine without 1.4, or seven without 1.4, 11.3 and 7.2.
- RL-AJ (owner, 20 Dec 2026, Q2 option A): a contraindication for this guideline's condition
  written in a guideline that sends patients here, or on the page of a medicine this guideline
  leads you to, gets a "Not given here" line naming its source (5.5: amiodarone, olanzapine).
  The options were B (carried in tile reasons only) and C (5.5's own words only).
- RL-AK (owner, 20 Dec 2026, Q3 option A): medicines given by sending you elsewhere count only
  when they treat this guideline's condition, not a general sequence such as 5.1's sedation. The
  other option was B (all of 5.1's medicines as chips).
- RL-AL (owner, 20 Dec 2026, Q4 "save it as a potential action for later seeing as this is still a
  passion project"): the olanzapine gap and the 39/40°C difference are kept under Later, not
  reported now.
- RL-AM (owner, 20 Dec 2026, Q1 option C): the 1.18 list, seven tiles (7.2 and 12.9 Used together;
  1.27, 13.6, 1.19 and 13.7 Can look like this; 1.14 Similar). The options were A (six, without
  13.7) and B (five, without 1.14 or 13.7).
- RL-AN (owner, 20 Dec 2026, Q2 option A): two uses of one medicine that the guideline itself tells
  apart are a Can look like this contrast (1.27 from 1.18). The other option was B (Similar).
- RL-AO (owner, 20 Dec 2026, Q3 option A): a medicine that is a chip gets a "Not given here" line
  only for a presentation the guideline sends elsewhere, or where its own page contradicts what the
  guideline recommends for a situation it names; other patient-group contraindications stay on the
  chips' pages. The options were B (no lines; carried by the 13.6 and 1.19 tiles) and C (every page
  contraindication beyond allergy, about nine more lines).
- RL-AP (owner, 20 Dec 2026, Q4 option A): where no guideline holds the reversal of a medicine the
  guideline gives, a reversal line names it (naloxone for 1.18); 14.33's own list decides whether
  1.18 is in its "Used in" row. The options were B (left out) and C (a full chip).
- RL-AQ (owner, 20 Dec 2026, Q5 "yes"): the 1.19/14.29 methoxyflurane mismatch is added to the
  possible report under Later.
- RL-AR (owner, 20 Dec 2026, Q1 option A): the medicine-page model, principle 8: a complete "Used
  in" row, a few tiles only where a guideline adds something about the medicine, "Not given in"
  lines and a "Reverses" line. The options were B (row and lines only, no tiles) and C (no row;
  every guideline that gives it a tile).
- RL-AS (owner, 20 Dec 2026, Q2 option C): 5.6 is a chip only on 14.33. The options were A (a tile:
  "Most aren't transported once they obey commands and mobilise; 14.33: naloxone may wear off before
  the opiate and need repeating") and B (a tile: "Same strongly-suspected rule, but recreational
  drugs are often adulterated and combined, so the stated drug is unreliable").
- RL-AT (owner, 20 Dec 2026, Q3 option C): 7.2 is left out of 14.33, as from 5.5 (RL-AI). The
  options were A (a tile under principle 2) and B (a "Child's dose" line on every medicine page that
  sends children to 7.2).
- RL-AU (owner, 20 Dec 2026, Q4 option A): 14.33's reversal mirror is "Reverses: Fentanyl ·
  Morphine"; 1.18 is not in its "Used in" row (settles RL-AP). The options were B (1.18 in "Used
  in") and C (a Reverses line naming 1.18 and the eight other guidelines that give opiates).
- RL-AV (owner, 20 Dec 2026, Q5 "agree no"): 14.33's "suspected" against 5.5 and 5.6's "strongly
  suspected" is not added to the possible report.
- RL-AW (owner, 20 Dec 2026, option A): draft cluster by cluster, starting with the dysrhythmias next
  to 3.8 and 3.14, then the other clusters holding a worked example, then the rest by clinical
  stakes; chapter 1's general guidelines last of the conditions; medicine pages after every
  condition list. The options were B (the most common presentations first) and C (the CPG's own
  chapter order).
- RL-AX (owner, 20 Dec 2026, "I'm happy to do them all at once if it can be done reasonably
  efficiently"): all 173 lists are drafted in order without waiting for review, and corrections from
  review are applied back over the drafts not yet reviewed (Claude's reading of the answer). The
  options were A (about 8 a batch, each waiting for the last batch's corrections), B (4 or 5) and C
  (a whole chapter).
- RL-AY (owner, 20 Dec 2026, "Just me at this stage"): the owner reviews every list. The options were
  A (two editors independently, the owner settling disagreements), B (one editor, then the owner)
  and C (one editor, the owner seeing only flagged lists).
- RL-AZ (owner, 20 Dec 2026, option A): a reviewed list replaces a guideline's automatic five once
  agreed and released; unreviewed guidelines keep the automatic five; medicine pages switch when
  every condition list is reviewed. The options were B (switch everything at once) and C (hide the
  card on unreviewed guidelines).
- RL-BA (Claude, 20 Dec 2026, building RL-AY): each item's quoted words are shown under it but are
  not tappable, because the editor page cannot open a guideline's text (the owner's "if the editor
  page can already open guidelines"); tiles and chips open the guideline in the study app in a new
  tab instead.
- RL-BB (Claude, 20 Dec 2026): Needs redrafting can be saved without a choice on every item but
  needs a note saying what to redraft; the other verdicts need a choice on every item and a reason
  on every tile.
- RL-BC (Claude, 20 Dec 2026): the draft format for medicine pages: a "Not given in" line names its
  guideline in `to`; a reversal line's `medicine` may be a list (the Reverses row), and its `reason`
  is the lead-in on a guideline's card ("If opiates cause too much effect").
- RL-BD (Claude, 20 Dec 2026): the seven worked examples are batch 0 in the editor page; they reach
  the app only once written in the draft format and saved like any other list, so medicine pages
  cannot switch before they are.
- RL-BE (Claude, 20 Dec 2026): close calls come first in their own block, with their choices; in
  the card they are marked "Close call" with the choice made, so each item is chosen in one place.
- RL-BF (Claude, 20 Dec 2026): the medicines row is one item to Keep, Change or Remove; Change takes
  one medicine per line, a medicine page by its CPG number or name, anything else shown as "no
  medicine page".
- RL-BG (Claude, 20 Dec 2026): a tile the reviewer adds, and an item whose quoted words a CPG update
  removed and the reviewer saved again, rests on the reviewer's judgement (`byReviewer: true`, no
  words needed by the check); saving drops the words no longer found.
- RL-BH (Claude, 20 Dec 2026): an agreed list a CPG update broke is left out of the app by the
  daily sync (automatic five meanwhile) and listed under Needs review, rather than kept live as a
  card edit is, because its reasons point at words that are gone.
- RL-BI (Claude, 20 Dec 2026): the reviewed card keeps the existing card's look (RG-A to RG-H);
  label headings group the tiles, every tile spans the card with its reason, a clinical-knowledge
  tile is marked so (principle 6), and "Not given here" lines are a bulleted list under one heading.
- RL-BJ (Claude, 20 Dec 2026): the drafts are built into `content/related-drafts/drafts.js` by
  `scripts/build-related-drafts.js` (a test fails while it is stale), and the batch table is
  `content/related-drafts/batches.js`; both sit in the drafts folder so the app's "Update now"
  download leaves them out.
- RL-BK (Claude, 20 Dec 2026): the saved row keeps the whole draft and a `draftKey`; if the row would
  pass the table's 20,000-character limit, the draft is kept without its notes, left-out list and
  cut order, and `draftKey` still notices a redraft.
- RL-BL (Claude, 20 Dec 2026): learners' "Used in" comes from the reviewed medicines rows; in the
  editor page from agreed lists and, for the rest, their drafts; a medicine draft's `usedIn` is for
  the reviewer only.
- RL-BM (Claude, 20 Dec 2026): a batch's "reviewed" count includes lists saved as Needs redrafting.
- RL-BN (Claude, 20 Dec 2026, protecting the publishing set-up): a PDF update that removes words a
  published list quotes does not fail `npm run check`; the test warns, and the next daily sync takes
  the list out of the app (RL-BH) and shows it under "Needs review". The app agent had made it a
  failure, which would have stopped PDF updates publishing themselves.
- RL-BO (owner, 22 Dec 2026, "I'm happy to take approve the work and move it into the preview so its
  ready to go onto main with everything else at the next release"): batches 0 to 15 are approved as
  drafted, as a group, close calls included, without an item-by-item review. This sets aside RL-BB's
  no "approve all" for these lists. Claude's part: kept apart from real reviews in the record, tied
  to each draft as it stood, and open to a review at any time.
