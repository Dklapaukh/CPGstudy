# Reviewed related guidelines (feature 35)

The Related guidelines card under each guideline is meant to strengthen understanding and
retention. Today its five links are built automatically by `scripts/build-related.js` from title
mentions, shared medicines and numbering (`docs/list-and-settings.md`). An audit on 14 Dec 2026
found that general guidelines crowd the lists (1.1 Authority to Practise is in 43 of them),
16 guidelines are never recommended (among them Naloxone, Ketamine and Hydrocortisone), 162 of the
900 shown links are weak fillers (numbering, section, shared medicines), and Cardiac Arrest misses
Ventricular Tachycardia because it writes "VT", not the title.

Feature 35 replaces the automatic lists with lists drafted by AI and reviewed by people.

**State (14 Dec 2026): calibrating.** Nothing in the app has changed yet. Claude drafts one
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
  and lists the guidelines that use it.
- **Direction:** each guideline's list is its own judgement. A link in one direction does not
  copy itself back, and the label may differ (VT → Cardiac Arrest is Used together; from Cardiac
  Arrest, VT is a Can look like this contrast: same rhythm, but with a pulse the treatment is
  different).

## Drafting guide

The owner asked for judgement, not rigid rules (14 Dec 2026). These are the principles the drafts
follow, with worked examples; corrections from review are added here.

1. **The test for each link:** would someone studying this guideline remember it better for
   studying that one in the same sitting? Leave out links that only pass because the title appears.
2. **Used together comes first,** because the owner rates it most important.
3. **Keep a contrast where there is a real one.** Studying easily confused things side by side
   helps tell them apart, and contrasts are rare enough to be crowded out by Used together links.
4. **Fewer is better than filler.** A guideline with two strong links shows two. Lists that grow
   long should be cut back to what the test in principle 1 really supports (the owner's worry:
   too many feels overwhelming).
5. **Every reason points at the guideline's own words,** so a reviewer can check it quickly.
   A link that rests only on clinical knowledge, not the text, is marked so in the draft.
6. **General guidelines** (chapter 1: Authority to Practise, General Principles, Documentation)
   are linked only where the guideline sends you there for something specific.
7. **Medicines go in the medicines row, not the tiles.** A medicine the guideline says not to
   give is shown in the row marked "Don't give" (draft, not yet confirmed by the owner).

### Worked example: 3.8 Ventricular Tachycardia (agreed 14 Dec 2026)

| Guideline                                                 | Label              | Reason                                                                             |
| --------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------- |
| 3.7 Cardiovascular Compromise Associated with Dysrhythmia | Used together      | Its compromise grade decides between amiodarone and cardioversion                  |
| 3.11 Cardioversion Action List                            | Used together      | The steps you follow when VT is moderately or severely compromised                 |
| 1.27 Procedural Dissociation                              | Used together      | Ketamine dissociation comes before cardioversion unless the patient is unconscious |
| 5.5 Poisoning from Medicines                              | Used together      | VT from cyclic antidepressants is treated there, and amiodarone is withheld        |
| 3.14 Cardiac Arrest                                       | Used together      | If the patient loses their pulse, VT is treated as a shockable rhythm there        |
| 3.9 Supraventricular Tachycardia                          | Can look like this | SVT with abnormal conduction can mimic VT; if unsure, treat it as VT               |

Medicines row: Amiodarone · Ketamine · Magnesium Sulphate · GTN ("Don't give").

Left out: Atrial Fibrillation and Atrial Flutter (Similar, but weaker than the six above),
Requesting a Helicopter (about logistics rather than clinical decisions).

Calibration set still to draft, one at a time: 3.14 Cardiac Arrest (tests the direction
principle), 2.1 Exacerbation of Asthma, 4.4 Burns, 5.5 Poisoning from Medicines, 1.18 Analgesia
for Acute Pain, 14.33 Naloxone.

## Later

- Review in the editor page: editors keep, remove or add links and reasons, synced into the repo
  like card edits; the build reads the reviewed lists.
- See how people use the card (owner, 14 Dec 2026: "if this becomes a commonly used feature we'll
  need to see how people are using it"), for example by counting opens and adds per tile, before
  changing the order.
- Possible: a "study this group" option from groups of guidelines that link to each other.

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
