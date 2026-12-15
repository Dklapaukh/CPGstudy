# Reviewed related guidelines (feature 35)

The Related guidelines card under each guideline is meant to strengthen understanding and
retention. Today its five links are built automatically by `scripts/build-related.js` from title
mentions, shared medicines and numbering (`docs/list-and-settings.md`). An audit on 14 Dec 2026
found that general guidelines crowd the lists (1.1 Authority to Practise is in 43 of them),
16 guidelines are never recommended (among them Naloxone, Ketamine and Hydrocortisone), 162 of the
900 shown links are weak fillers (numbering, section, shared medicines), and Cardiac Arrest misses
Ventricular Tachycardia because it writes "VT", not the title.

Feature 35 replaces the automatic lists with lists drafted by AI and reviewed by people.

**State (15 Dec 2026): calibrating; 3.8, 3.14 and 2.1 agreed.** Nothing in the app has changed yet. Claude drafts one
guideline at a time with the owner; each correction becomes a principle or a worked example in
the drafting guide below. Once the drafts need few corrections, the rest are drafted in batches
and reviewed by editors in the editor page.

## What a related list holds (planned)

- **Tiles: other guidelines, conditions only**, each with a short label and a one-line reason.
  There are three labels:
  - **Used together**: guidelines used or considered together in practice, such as the steps
    you take next, a checklist you follow, a guideline it sends you to, or where care moves on to.
  - **Can look like this**: easy to confuse, including the differential diagnosis.
  - **Similar**: alike in topic or approach.
- **Order:** Used together first, then Can look like this, then Similar.
- **Length:** as many as are worth studying with this guideline, not a fixed five.
- **Medicines row:** under the tiles, "Medicines used here" lists every medicine the guideline
  gives, as small chips that open that medicine. On a medicine's own page the row reads "Used in"
  and lists the guidelines that use it. A medicine the guideline says not to give is not a chip:
  it gets its own line under the row, with the guideline's reason ("Not given here: Naloxone, no
  useful effect once cardiac arrest has occurred"), and that guideline is not in its "Used in" row.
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

1. **The test for each link:** would someone studying this guideline remember it better for
   studying that one in the same sitting? Leave out links that only pass because the title appears.
2. **Used together comes first,** because the owner rates it most important.
3. **Keep a contrast where there is a real one.** Studying easily confused things side by side
   helps tell them apart, and contrasts are rare enough to be crowded out by Used together links.
4. **Fewer is better than filler.** A guideline with two strong links shows two. Lists that grow
   long should be cut back to what the test in principle 1 really supports (the owner's worry:
   too many feels overwhelming). A longer list is fine where the grouping is the point, such as a
   guideline whose differential diagnosis is the heart of the topic (2.1 Asthma, eight tiles).
5. **Every reason points at words in either guideline,** naming the other guideline when the
   words are its, so a reviewer can check it quickly. A link that rests only on clinical
   knowledge, not the text, is marked so in the draft.
6. **General guidelines** (Authority to Practise, General Principles, Documentation) are linked
   only where the guideline sends you there for something specific. Other chapter 1 guidelines
   are judged like any other: 1.13 Advance Directives is a key link from Cardiac Arrest.
7. **Medicines go in the medicines row, not the tiles.** The row lists every medicine the
   guideline gives, including one it withholds in some situations (amiodarone in Cardiac
   Arrest). A medicine the guideline says not to give is left out of the row and gets a line under
   it, "Not given here: <medicine>", with the guideline's reason where it gives one (RL-U). A bare
   name with a small "Don't give" tag risks being remembered without the "not"; a reason makes it
   stick.
8. **What has to be known, not reference.** Link what someone must know while doing the job. A
   guideline needed only once the action is over is left out, even as the natural next step
   (1.15 Verification of Death after stopping resuscitation). A reference table the guideline
   sends you to is linked (7.2 Paediatric Equipment and Drug Doses), and its reason says what to
   look up there.
9. **Rarity is not a reason to leave out care found nowhere else.** Rare, high-stakes care is
   what study has to keep fresh, because the job will not (hypothermic arrest). Rarity counts
   against a link only when the other guideline adds little.
10. **Link where the guidance lives.** If this guideline holds the whole answer for a situation,
    the other guideline is left out (arrest from anaphylaxis or asthma, both in Cardiac Arrest).
    If part of it is only in the other guideline, link it and say so in the reason (drowning).
11. **One tile can cover another.** A tile that leads into a subject covers its parts: Cardiac
    Arrest Secondary to Trauma covers tension pneumothorax in arrest.
12. **Treatment, not passing notes.** A diagnostic warning in this guideline ("exclude
    bradycardia, which can look like asystole") does not earn a link to the guideline that
    treats the look-alike. A named differential diagnosis is different: it earns a Can look like
    this tile when the other guideline holds that condition and treats it differently (2.1's
    COPD, pulmonary oedema and anaphylaxis; not pneumonia, which has no guideline, nor vocal cord
    dysfunction, which 2.6 Stridor does not cover).
13. **Similar needs a shared process, not only a shared topic** (Newborn Resuscitation is a very
    different process from Cardiac Arrest).
14. **A contrast's reason names what tells them apart or what changes in treatment,** best of
    all the same medicine or device used differently (adrenaline IM: first-line in anaphylaxis,
    reserved in asthma; nebulisers driven by oxygen in asthma, by air in COPD).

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
Rocuronium. Not given here: Naloxone, no useful effect once cardiac arrest has occurred, and not
after ROSC either (seizures, hypertension, pulmonary oedema or severe agitation). 0.9% sodium
chloride has no medicine page, so no chip.

3.8 holds no arrest treatment (it is for patients not in cardiac arrest); it stays for the
contrast (principle 3), which is the direction principle at work.

Left out: 4.18 Tension Pneumothorax (covered by 4.22, principle 11); 1.15 Verification of Death (reference once stopped, principle 8); 3.12 Bradycardia
(principle 12); 7.3 Newborn Resuscitation (principle 13); 12.12 Anaphylaxis, 2.1 Asthma, 5.5 and 5.6
Poisoning, 8.3 Pregnancy (3.14 holds their arrest care, principle 10); 3.16 and 3.4 STEMI pathways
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
Sulphate · Hydrocortisone · Ketamine. Nothing is "not given here": steroids are withheld only for
most under-fives, so they stay (principle 7). Oxygen, 0.9% sodium chloride and the patient's own
budesonide/formoterol inhaler have no medicine page, so no chip.

3.14 is linked from here although 3.14 does not link back to 2.1: asthmatic arrest care lives in
3.14 (principle 10, the direction principle at work). The four contrasts come from 2.1's own
differential list (principle 12) and each reason names the difference (principle 14); eight
tiles is accepted because the grouping is the point (principle 4).

Left out: 9.3 RSI (2.1 says only that agitated patients are likely to need RSI and backup is
requested early; 9.3 never mentions asthma, principle 10); 9.7 Mechanical Ventilation (close
call: 2.1 holds the rule that matters, 6 breaths/minute, and 9.7's obstructive-lung settings are
a CCP reference 2.1 does not send you to, principle 8); 2.6 Stridor (does not cover vocal cord
dysfunction, principle 12); pneumonia (no guideline); 4.4 Burns and 5.4 Poisoning from Gases (they
send bronchospasm to 2.1, whose "Other causes of bronchospasm" holds the rule: the link belongs on
their lists); 1.12 Requesting a Helicopter and 1.6 Treatment and Referral Decisions (2.1 holds
its own asthma criteria, principles 6 and 10); 1.16 Oxygen Administration (its general target
applies everywhere; the oxygen-driven nebuliser point is carried by the COPD contrast); 7.1
Special Considerations in Young Children (2.1 has its own Children section); 6.10 Fever (title
mention only, principle 1). If the list must be shorter, cut 4.18 first, then 2.9.

Calibration set still to draft, one at a time: 4.4 Burns, 5.5 Poisoning from Medicines, 1.18
Analgesia for Acute Pain, 14.33 Naloxone.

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

## Later

- Review in the editor page: editors keep, remove or add links and reasons, synced into the repo
  like card edits; the build reads the reviewed lists.
- See how people use the card (owner, 14 Dec 2026: "if this becomes a commonly used feature we'll
  need to see how people are using it"), for example by counting opens and adds per tile, before
  changing the order.
- Possible: a "study this group" option from groups of guidelines that link to each other, and
  groupings by patient presentation (owner, RL-V), for example wheeze: 2.1, 2.2, 2.9, 3.6, 12.12.
- Fidelity check (RL-Z): once the reviewed lists are data, each reason carries the guideline words
  it rests on, and a test fails when a CPG update removes them, so the reason is reviewed again.
- Quiz questions from contrast tiles (RL-Y): wanted, but only with a solid review process for
  AI-written questions; not started.
- Practice level (RL-AA): how lists adjust to the learner's practice level is still to be worked
  out. Starting point: tiles about care above the learner's level are not hidden, because knowing
  when to call for backup and what specialists will do matters; where the guideline itself does
  not say when backup is needed, the list may need to supply it. 2.1 has its own Backup section.

## Decisions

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
