/*
 * Drafted related-guideline lists waiting for the owner's review (feature 35), by guideline id,
 * from content/related-drafts/*.yaml. Built by scripts/build-related-drafts.js; do not edit by
 * hand: change the YAML and run the script again.
 */
export const relatedDrafts = {
  "cpg-3-8": {
    "batch": 0,
    "tiles": [
      {
        "to": "cpg-3-7",
        "label": "used-together",
        "reason": "Its compromise grade decides between amiodarone and cardioversion",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "Determine the level of 'cardiovascular compromise'"
          },
          {
            "in": "cpg-3-8",
            "text": "If the patient is not compromised or is mildly compromised"
          },
          {
            "in": "cpg-3-8",
            "text": "If the patient is moderately compromised or is severely compromised"
          },
          {
            "in": "cpg-3-7",
            "text": "The treatment and the urgency of treatment provided to a patient with a dysrhythmia is determined by the level of their cardiovascular compromise"
          }
        ]
      },
      {
        "to": "cpg-3-11",
        "label": "used-together",
        "reason": "The steps you follow when VT is moderately or severely compromised",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "Cardiovert ( 'action list' ) using maximum joules in synchronised mode"
          },
          {
            "in": "cpg-3-11",
            "text": "Select synchronised mode"
          }
        ]
      },
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "Ketamine dissociation comes before cardioversion unless the patient is unconscious",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "Dissociation is required prior to cardioversion unless the patient is unconscious"
          },
          {
            "in": "cpg-3-8",
            "text": "See the 'preparation for dissociation' checklist"
          },
          {
            "in": "cpg-1-27",
            "text": "for example limb alignment or cardioversion"
          }
        ]
      },
      {
        "to": "cpg-5-5",
        "label": "used-together",
        "reason": "VT from cyclic antidepressants is treated there, and amiodarone is withheld",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "If VT is secondary to cyclic antidepressant poisoning, treat as per the 'poisoning from medicines' guideline"
          },
          {
            "in": "cpg-3-8",
            "text": "Amiodarone should not be administered in this setting"
          },
          {
            "in": "cpg-5-5",
            "text": "If cyclic antidepressant poisoning is suspected and the patient has QRS prolongation"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "If the patient loses their pulse, VT is treated as a shockable rhythm there",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "provided the patient is not in cardiac arrest"
          },
          {
            "in": "cpg-3-14",
            "text": "Defibrillate immediately if the cardiac rhythm is VF or VT"
          }
        ]
      },
      {
        "to": "cpg-3-9",
        "label": "can-look-like-this",
        "reason": "SVT with abnormal conduction can mimic VT; if unsure, treat it as VT",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "Supraventricular tachycardia (SVT) with abnormal conduction (for example bundle branch block) can mimic VT"
          },
          {
            "in": "cpg-3-8",
            "text": "Treat the rhythm as VT if you are uncertain"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-4"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "page": "cpg-14-27"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-17",
        "reason": "even if the patient has cardiac chest pain",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "Do not administer GTN, even if the patient has cardiac chest pain"
          }
        ]
      }
    ],
    "notes": [
      "Agreed with the owner on 14 Dec 2026 (worked example; RL-U for the GTN line). Copied as agreed, not redrafted",
      "The GTN line names 14.17 GTN Spray, the form given for cardiac chest pain; 3.8 says only \"GTN\", and the line covers 14.50 GTN IV too",
      "Ketamine is the dissociative dose 3.8 gives before cardioversion; magnesium is for torsades de pointes, when amiodarone is withheld",
      "The worked example gives no cut order, so none is set"
    ],
    "leftOut": [
      {
        "to": "cpg-3-10",
        "why": "Similar, but weaker than the six above"
      },
      {
        "to": "cpg-3-19",
        "why": "As 3.10 (the worked example names \"Atrial Fibrillation and Atrial Flutter\" together)"
      },
      {
        "to": "cpg-1-12",
        "why": "About logistics rather than clinical decisions"
      }
    ]
  },
  "cpg-3-14": {
    "batch": 0,
    "tiles": [
      {
        "to": "cpg-3-15",
        "label": "used-together",
        "reason": "Care continues there once ROSC occurs, including sedation after rocuronium",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "If rocuronium is administered, neuromuscular blockade will continue if sustained ROSC is achieved and the patient will then require an adequate level of sedation"
          },
          {
            "in": "cpg-3-15",
            "text": "administer sedation and neuromuscular blockade if required"
          }
        ]
      },
      {
        "to": "cpg-3-17",
        "label": "used-together",
        "reason": "3.14 sends hyperkalaemic arrest there for calcium chloride and sodium bicarbonate",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "See the 'hyperkalaemia' guideline"
          },
          {
            "in": "cpg-3-17",
            "text": "Administer 6.8 mmol (1g) of calcium chloride IV, as a bolus via a running line"
          },
          {
            "in": "cpg-3-17",
            "text": "Administer 100 ml of 8.4% sodium bicarbonate IV, as a bolus via a running line"
          }
        ]
      },
      {
        "to": "cpg-11-1",
        "label": "used-together",
        "reason": "Only 11.1 covers ventilating through fluid, why an LMA may fail and when to stop",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "See the 'drowning' guideline for additional information"
          },
          {
            "in": "cpg-11-1",
            "text": "Do not interrupt ventilation to remove or suction fluid"
          },
          {
            "in": "cpg-11-1",
            "text": "Adequate ventilation may not be achieved via an LMA because of the high pressures required to achieve ventilation if the lungs contain liquid"
          },
          {
            "in": "cpg-11-1",
            "text": "it is appropriate to cease resuscitation attempts earlier than this if the rhythm has been asystole for more than ten minutes"
          }
        ]
      },
      {
        "to": "cpg-11-4",
        "label": "used-together",
        "reason": "3.14 sends hypothermic arrest there: no IV medicines, at most three shocks, asystole means stop",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "See the 'hypothermia' guideline"
          },
          {
            "in": "cpg-11-4",
            "text": "Do not administer IV medicines"
          },
          {
            "in": "cpg-11-4",
            "text": "providing a maximum of three shocks if the rhythm continues to be VF or VT"
          },
          {
            "in": "cpg-11-4",
            "text": "If the initial rhythm is asystole: stop treatment and stop CPR"
          }
        ]
      },
      {
        "to": "cpg-1-13",
        "label": "used-together",
        "reason": "A clear advance directive is one of 3.14's reasons not to start resuscitation",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "A clear advance directive not to receive resuscitation for cardiac arrest"
          },
          {
            "in": "cpg-1-13",
            "text": "a patient may not want resuscitation in the event of cardiac arrest"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "3.14 sends you there for a child's joules and arrest doses, first in each weight band's table",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "See the paediatric drug dose tables for joule settings for a child"
          },
          {
            "in": "cpg-3-14",
            "text": "See the paediatric drug dose tables for a child"
          },
          {
            "in": "cpg-7-2",
            "text": "For children, the doses of drugs, defibrillation energy and fluid volumes are based on weight"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "can-look-like-this",
        "reason": "Same rhythm: pulseless VT is shocked here; VT with a pulse is graded there first",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "Defibrillate immediately if the cardiac rhythm is VF or VT"
          },
          {
            "in": "cpg-3-8",
            "text": "provided the patient is not in cardiac arrest"
          },
          {
            "in": "cpg-3-8",
            "text": "Determine the level of 'cardiovascular compromise'"
          }
        ]
      },
      {
        "to": "cpg-4-22",
        "label": "can-look-like-this",
        "reason": "3.14 is non-traumatic only; after trauma, compressions wait while reversible causes are treated",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "This guideline is for adults and children in non-traumatic cardiac arrest"
          },
          {
            "in": "cpg-4-22",
            "text": "Do not initially perform chest compressions"
          },
          {
            "in": "cpg-4-22",
            "text": "focusing on the most likely reversible causes"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-3"
      },
      {
        "page": "cpg-14-4"
      },
      {
        "page": "cpg-14-27"
      },
      {
        "page": "cpg-14-43"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "page": "cpg-14-40"
      },
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-33",
        "reason": "no useful effect once cardiac arrest has occurred, and not after ROSC either (seizures, hypertension, pulmonary oedema or severe agitation)",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "once cardiac arrest has occurred naloxone has no useful effect"
          },
          {
            "in": "cpg-3-14",
            "text": "If ROSC occurs, naloxone should still not be administered because it may be associated with seizures, hypertension, pulmonary oedema or severe agitation"
          }
        ]
      }
    ],
    "notes": [
      "Agreed with the owner on 14 Dec 2026 and revised on 15 Dec 2026 (worked example; RL-I, RL-P, RL-Q, RL-U, RL-AH). Copied as agreed, not redrafted",
      "3.8 holds no arrest treatment (it is for patients not in cardiac arrest); it stays for the contrast (principle 4), which is the direction principle at work",
      "Oxygen is a chip from the cardiac arrest checklist (\"Oxygen flow and supply adequate\"); 0.9% sodium chloride is given in PEA, anaphylaxis and cyclic antidepressant arrest and flushes every dose",
      "The worked example gives no cut order, so none is set"
    ],
    "leftOut": [
      {
        "to": "cpg-4-18",
        "why": "Covered by 4.22 (principle 3)"
      },
      {
        "to": "cpg-1-15",
        "why": "Reference once stopped (principle 2)"
      },
      {
        "to": "cpg-3-12",
        "why": "Principle 4: \"exclude bradycardia which can look like asystole\" is a passing diagnostic warning"
      },
      {
        "to": "cpg-7-3",
        "why": "A very different process (principle 5)"
      },
      {
        "to": "cpg-12-12",
        "why": "3.14 holds its arrest care (principle 3)"
      },
      {
        "to": "cpg-2-1",
        "why": "As 12.12"
      },
      {
        "to": "cpg-5-5",
        "why": "As 12.12"
      },
      {
        "to": "cpg-5-6",
        "why": "As 12.12"
      },
      {
        "to": "cpg-8-3",
        "why": "As 12.12"
      },
      {
        "to": "cpg-3-16",
        "why": "They send arrest to 3.14, but 3.14 never mentions them: the link belongs on their lists"
      },
      {
        "to": "cpg-3-4",
        "why": "As 3.16"
      },
      {
        "to": "cpg-1-24",
        "why": "3.14 already states the rule it sends you there for"
      },
      {
        "to": "cpg-3-13",
        "why": "Clinical knowledge only"
      }
    ]
  },
  "cpg-2-1": {
    "batch": 0,
    "tiles": [
      {
        "to": "cpg-2-5",
        "label": "used-together",
        "reason": "2.1 sends you there if not improving; 2.5 makes BiPAP the mode for asthma and says prepare for RSI",
        "words": [
          {
            "in": "cpg-2-1",
            "text": "Consider application of NIV if the patient is not improving. See the 'NIV' guideline"
          },
          {
            "in": "cpg-2-5",
            "text": "BiPAP is indicated if the patient has moderate to severe respiratory distress with the following conditions"
          },
          {
            "in": "cpg-2-5",
            "text": "prepare for the possibility that RSI may be required"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "2.1 sends you there for a child's prednisone, IM adrenaline, magnesium, hydrocortisone and \"not cardiac arrest\" IV adrenaline",
        "words": [
          {
            "in": "cpg-2-1",
            "text": "See the paediatric drug dose tables for a child"
          },
          {
            "in": "cpg-2-1",
            "text": "Administer IV boluses (see the paediatric drug dose tables) every 1-2 minutes as required"
          },
          {
            "in": "cpg-7-2",
            "text": "Adrenaline IV (not cardiac arrest)"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "If the patient arrests, 3.14's asthma section: ventilate at only 6/minute, and IV adrenaline is a high priority",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "Focus on using a ventilation rate of only 6/minute to avoid dynamic hyperinflation"
          },
          {
            "in": "cpg-3-14",
            "text": "IV adrenaline has a high priority"
          }
        ]
      },
      {
        "to": "cpg-4-18",
        "label": "used-together",
        "reason": "2.1 sends you there for finger thoracostomy, done only on very convincing signs in a ventilated patient",
        "words": [
          {
            "in": "cpg-2-1",
            "text": "Chest decompression should only be undertaken if there are very convincing clinical signs of a tension pneumothorax and the preferred technique is finger thoracostomy, provided the patient is ventilated"
          },
          {
            "in": "cpg-2-1",
            "text": "see 'tension pneumothorax' guideline"
          },
          {
            "in": "cpg-4-18",
            "text": "If the patient is ventilated or is peri-arrest/in cardiac arrest"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "can-look-like-this",
        "reason": "Same nebulisers, but 2.2 drives them with air and titrates SpO₂ to 88–92%",
        "words": [
          {
            "in": "cpg-2-1",
            "text": "Administer 5 mg of nebulised salbutamol in combination with 0.5 mg of nebulised ipratropium using oxygen as the driving gas"
          },
          {
            "in": "cpg-2-2",
            "text": "Administer 5 mg of nebulised salbutamol in combination with 0.5 mg of nebulised ipratropium using air as the driving gas"
          },
          {
            "in": "cpg-2-2",
            "text": "Titrate the oxygen flow to maintain an SpO₂ of 88-92%"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "can-look-like-this",
        "reason": "Wheeze after lying supine, worst in the lower zones; 3.6 treats it with GTN and CPAP instead",
        "words": [
          {
            "in": "cpg-2-1",
            "text": "Have been supine, for example in bed, prior to onset of symptoms"
          },
          {
            "in": "cpg-2-1",
            "text": "Have crackles and wheeze which is loudest in the lower zones"
          },
          {
            "in": "cpg-3-6",
            "text": "Administer 0.8 mg of GTN SL"
          },
          {
            "in": "cpg-3-6",
            "text": "Apply CPAP if the patient has moderate to severe respiratory distress"
          }
        ]
      },
      {
        "to": "cpg-12-12",
        "label": "can-look-like-this",
        "reason": "Same IM adrenaline: first-line in 12.12; in 2.1 only for severe asthma not improving with nebulisers",
        "words": [
          {
            "in": "cpg-2-1",
            "text": "Adrenaline IM is reserved for severe asthma that is not improving with nebulised bronchodilators"
          },
          {
            "in": "cpg-2-1",
            "text": "Rapid onset over minutes"
          },
          {
            "in": "cpg-12-12",
            "text": "Administer adrenaline if the patient is showing systemic signs of anaphylaxis"
          }
        ]
      },
      {
        "to": "cpg-2-9",
        "label": "can-look-like-this",
        "reason": "2.9 takes children under two, with no bronchodilators or steroids under 12 months; 2.1 starts at two",
        "words": [
          {
            "in": "cpg-2-1",
            "text": "This guideline is for patients aged greater than or equal to two years"
          },
          {
            "in": "cpg-2-9",
            "text": "This guideline is for patients aged 2-23 months"
          },
          {
            "in": "cpg-2-9",
            "text": "There is no role for bronchodilators, steroids or antibiotics in patients aged less than 12 months"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-42"
      },
      {
        "page": "cpg-14-22"
      },
      {
        "page": "cpg-14-38"
      },
      {
        "page": "cpg-14-3"
      },
      {
        "page": "cpg-14-27"
      },
      {
        "page": "cpg-14-20"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "name": "Budesonide and Formoterol",
        "noPage": true
      }
    ],
    "notes": [
      "Agreed with the owner on 15 Dec 2026 (worked example; RL-X, RL-AH). Copied as agreed, not redrafted",
      "Budesonide and Formoterol is the patient's own inhaler, preferred when they have one (2.1: \"If the patient has their own inhaler this should be used in preference to one from the ambulance\"). Oxygen is the nebulisers' driving gas; 0.9% sodium chloride carries the IV adrenaline",
      "Nothing is \"Not given here\": steroids are withheld only for most under-fives, so they stay (principle 7)",
      "3.14 is linked from here although 3.14 does not link back to 2.1: asthmatic arrest care lives in 3.14 (principle 3, the direction principle at work)",
      "The four contrasts come from 2.1's own differential list and each reason names the difference (principle 4); eight tiles is accepted because the grouping is the point (principle 1)",
      "Also left out: pneumonia, a differential 2.1 names but no guideline holds (principle 4)"
    ],
    "leftOut": [
      {
        "to": "cpg-9-3",
        "why": "2.1 says only that agitated patients are likely to need RSI and backup is requested early; 9.3 never mentions asthma (principle 3)"
      },
      {
        "to": "cpg-9-7",
        "why": "2.1 holds the rule that matters, 6 breaths/minute, and 9.7's obstructive-lung settings are a CCP reference 2.1 does not send you to (principle 2)",
        "closeCall": true
      },
      {
        "to": "cpg-2-6",
        "why": "Does not cover vocal cord dysfunction (principle 4)"
      },
      {
        "to": "cpg-4-4",
        "why": "Sends bronchospasm to 2.1, whose \"Other causes of bronchospasm\" holds the rule: the link belongs on its list"
      },
      {
        "to": "cpg-5-4",
        "why": "As 4.4"
      },
      {
        "to": "cpg-1-12",
        "why": "2.1 holds its own asthma criteria (principles 1 and 3)"
      },
      {
        "to": "cpg-1-6",
        "why": "As 1.12"
      },
      {
        "to": "cpg-1-16",
        "why": "Its general target applies everywhere; the oxygen-driven nebuliser point is carried by the COPD contrast"
      },
      {
        "to": "cpg-7-1",
        "why": "2.1 has its own Children section"
      },
      {
        "to": "cpg-6-10",
        "why": "Title mention only (principle 1)"
      }
    ],
    "cutFirst": [
      "cpg-4-18",
      "cpg-2-9"
    ]
  },
  "cpg-4-4": {
    "batch": 0,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.4 gives no pain medicine; 1.18 calls ketamine particularly useful for burns, given after enough opiate",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "Ketamine is particularly useful in the context of severe pain associated with traumatic injuries or burns"
          },
          {
            "in": "cpg-1-18",
            "text": "Prior to the administration of ketamine for analgesia (as opposed to dissociation), a sufficient dose of an opiate should be administered"
          },
          {
            "in": "cpg-4-4",
            "text": "Dressing burns is not a priority but may make burns less painful"
          }
        ]
      },
      {
        "to": "cpg-5-4",
        "label": "used-together",
        "reason": "4.4 sends CO from smoke there: reservoir mask at 10 L/min, and SpO₂ is unreliable",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Administer oxygen if the patient has suspected carbon monoxide poisoning as a result of clinically significant smoke inhalation"
          },
          {
            "in": "cpg-4-4",
            "text": "See the 'poisoning from gases' guideline for more information"
          },
          {
            "in": "cpg-5-4",
            "text": "Administer oxygen via a reservoir mask at 10 litres/minute if"
          },
          {
            "in": "cpg-5-4",
            "text": "Measurement of SpO₂ is unreliable if the patient has CO poisoning"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "used-together",
        "reason": "4.4 sends prominent bronchospasm there; 2.1's \"Other causes of bronchospasm\" also usually withholds adrenaline",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Administer nebulised bronchodilators (using the 'exacerbation of asthma' guideline) if bronchospasm is prominent"
          },
          {
            "in": "cpg-2-1",
            "text": "Bronchodilators do not have a significant role in the treatment of bronchospasm resulting from smoke inhalation"
          },
          {
            "in": "cpg-2-1",
            "text": "usually withholding adrenaline and steroids unless the underlying condition is suspected to be complicated by asthma"
          }
        ]
      },
      {
        "to": "cpg-2-6",
        "label": "used-together",
        "reason": "4.4 sends stridor, a sign of airway burns, there: 5 mg nebulised adrenaline, the same dose for a child",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Administer nebulised adrenaline (using the 'stridor' guideline) if stridor is present"
          },
          {
            "in": "cpg-4-4",
            "text": "The signs of airway burns include"
          },
          {
            "in": "cpg-2-6",
            "text": "Administer 5 mg of nebulised adrenaline if stridor is causing moderate or severe respiratory distress"
          },
          {
            "in": "cpg-2-6",
            "text": "The dose of nebulised adrenaline is the same for children and adults"
          }
        ]
      },
      {
        "to": "cpg-9-3",
        "label": "used-together",
        "reason": "4.4 considers RSI without 9.3's GCS ≤ 10: airway compromise, or face/head burns with a long transport",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Consider RSI if there are immediate concerns for airway compromise, or if the burn extensively involves the face/head and transport time will be prolonged"
          },
          {
            "in": "cpg-9-3",
            "text": "RSI is indicated for a patient with a GCS less than or equal to 10"
          }
        ]
      },
      {
        "to": "cpg-4-20",
        "label": "used-together",
        "reason": "Same 30-minute irrigation; only 4.20 adds removing contact lenses and a buffer such as diphoterine",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Irrigate chemical burns to the eye for at least 30 minutes"
          },
          {
            "in": "cpg-4-20",
            "text": "Contact lenses should be removed whenever feasible"
          },
          {
            "in": "cpg-4-20",
            "text": "If a specific buffering agent is available (such as diphoterine), this should be used"
          }
        ]
      },
      {
        "to": "cpg-4-2",
        "label": "used-together",
        "reason": "4.4's destination turns on major trauma (Hutt is a burn centre, not a major trauma hospital); 4.2 holds it",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Note that Hutt Hospital is not a major trauma hospital"
          },
          {
            "in": "cpg-4-4",
            "text": "the patient must be transported to a major trauma hospital"
          },
          {
            "in": "cpg-4-2",
            "text": "This guideline is for determining which patients meet criteria for major trauma in the out-of-hospital setting"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "can-look-like-this",
        "reason": "Early shock isn't from the burn (4.4); bleeding gets 500 ml, a low total and tranexamic acid (4.23)",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Shock as a result of fluid loss following burns takes several hours to develop"
          },
          {
            "in": "cpg-4-4",
            "text": "If a patient with burns has shock, look for an alternative cause"
          },
          {
            "in": "cpg-4-23",
            "text": "500 ml IV for an adult"
          },
          {
            "in": "cpg-4-23",
            "text": "Repeat as required, minimising the total volume"
          },
          {
            "in": "cpg-4-23",
            "text": "Administer tranexamic acid IV"
          }
        ],
        "clinicalKnowledge": true
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-42"
      },
      {
        "page": "cpg-14-22"
      },
      {
        "page": "cpg-14-3"
      },
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-27",
        "reason": "bronchospasm after inhalational injury is not usually responsive even to the nebulisers (4.4's own words)",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Bronchospasm following inhalational injury is not usually responsive to bronchodilators"
          },
          {
            "in": "cpg-4-4",
            "text": "do not administer magnesium or steroids"
          }
        ]
      },
      {
        "medicine": "cpg-14-38",
        "reason": "bronchospasm after inhalational injury is not usually responsive even to the nebulisers (4.4's own words)",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Bronchospasm following inhalational injury is not usually responsive to bronchodilators"
          },
          {
            "in": "cpg-4-4",
            "text": "do not administer magnesium or steroids"
          }
        ]
      },
      {
        "medicine": "cpg-14-20",
        "reason": "bronchospasm after inhalational injury is not usually responsive even to the nebulisers (4.4's own words)",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Bronchospasm following inhalational injury is not usually responsive to bronchodilators"
          },
          {
            "in": "cpg-4-4",
            "text": "do not administer magnesium or steroids"
          }
        ]
      }
    ],
    "notes": [
      "Agreed with the owner on 15 Dec 2026 (worked example; RL-AB, RL-AD, RL-AE, RL-AF, RL-AH). Copied as agreed, not redrafted",
      "The worked example writes one \"Not given here\" line for Magnesium Sulphate, Prednisone and Prednisolone, and Hydrocortisone; the format takes one medicine per line, so it is three lines with the same reason (4.4 says \"steroids\", which covers both steroid pages)",
      "4.23's tile is marked clinical knowledge: 4.4 says shock from burns \"takes several hours to develop\" and to look for an alternative cause, but does not name bleeding (principle 4, RL-AF)",
      "Oxygen and sodium chloride are marked no medicine page; the bronchodilators come through 2.1, whose own medicine pages list airway burns and smoke inhalation; adrenaline is nebulised through 2.6",
      "4.4 names no RSI medicines, so they are left to 9.3; burn gels are a dressing, not a medicine",
      "1.18 is linked although 4.4 never mentions it: nearly every burns patient needs pain relief and 4.4 has none (principle 3, RL-AE)",
      "9.3 is CCP care, but 4.4's own Backup section says when to call for it, so the list need not supply that (RL-AA)",
      "2.1 and 4.4 differ on what is withheld (2.1: adrenaline and steroids, unless complicated by asthma; 4.4: magnesium and steroids, without exception). Each list quotes its own guideline; the owner judged the difference not critical enough to report (RL-AG)"
    ],
    "leftOut": [
      {
        "to": "cpg-1-16",
        "why": "Repeats 4.4's rule, oxygen only for suspected CO, and also sends you to 5.4 (principle 3)"
      },
      {
        "to": "cpg-5-7",
        "why": "Only 5.7 says house-fire smoke can carry cyanide, but antidote kits are kept only where cyanide is used, so nothing changes at a house fire (principle 2), and the rest of 5.7 is unrelated",
        "closeCall": true
      },
      {
        "to": "cpg-9-2",
        "why": "Covered by 9.3 (principle 3); may be the better tile below CCP once lists adjust to practice level"
      },
      {
        "to": "cpg-11-4",
        "why": "4.4 holds \"cool the burn but keep the patient warm\" (principle 3)"
      },
      {
        "to": "cpg-1-12",
        "why": "4.4 holds its own criteria"
      },
      {
        "to": "cpg-7-2",
        "why": "4.4 states its own child fluid dose and does not send you there"
      },
      {
        "to": "cpg-3-7",
        "why": "ECG monitoring after electrical injury is a passing note (principle 4)"
      },
      {
        "to": "cpg-1-20",
        "why": "Names burning only as an example of abuse; 4.4 says nothing on safeguarding (principles 1 and 6)"
      }
    ],
    "cutFirst": [
      "cpg-4-20",
      "cpg-4-2"
    ]
  },
  "cpg-5-5": {
    "batch": 0,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "Arrest from opiates or cyclic antidepressants is treated there: no naloxone, even after ROSC; bicarbonate, no amiodarone",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "Cardiac arrest secondary to opiate poisoning"
          },
          {
            "in": "cpg-3-14",
            "text": "If ROSC occurs, naloxone should still not be administered"
          },
          {
            "in": "cpg-3-14",
            "text": "Cardiac arrest secondary to cyclic antidepressant poisoning"
          },
          {
            "in": "cpg-3-14",
            "text": "Administer 8.4% sodium bicarbonate IV"
          },
          {
            "in": "cpg-3-14",
            "text": "Do not administer amiodarone because it can be associated with severe worsening of shock without resolution of the rhythm"
          }
        ]
      },
      {
        "to": "cpg-5-1",
        "label": "used-together",
        "reason": "5.5 sends agitation there, but in serotonin syndrome: low-dose midazolam, and avoid high-dose droperidol",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "Treating agitation if it is impairing the ability to safely provide treatment and/or transport. See the 'acute behavioural disturbance' guideline for more information"
          },
          {
            "in": "cpg-5-5",
            "text": "Treat agitation using low dose midazolam and avoid high dose droperidol as this may worsen serotonin syndrome"
          },
          {
            "in": "cpg-5-1",
            "text": "Acute alcohol and drug intoxication, including drug overdose and serotonin syndrome"
          }
        ]
      },
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "5.5 never mentions it: 5.3 makes overdose of insulin or oral hypoglycaemics a red flag, and a cause in under-fives",
        "words": [
          {
            "in": "cpg-5-3",
            "text": "Overdose (including accidental) of insulin or oral hypoglycaemics"
          },
          {
            "in": "cpg-5-3",
            "text": "Hypoglycaemia in children aged less than five years is most commonly due to"
          },
          {
            "in": "cpg-5-3",
            "text": "Poisoning with oral hypoglycaemic medicines"
          }
        ]
      },
      {
        "to": "cpg-11-3",
        "label": "used-together",
        "reason": "5.5 cools serotonin syndrome above 39°C; 11.3, which names poisoning, holds how to cool",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "Commence cooling and administer 0.9% sodium chloride IV if the temperature is greater than 39°C"
          },
          {
            "in": "cpg-11-3",
            "text": "If the patient is febrile due to another cause (for example sepsis or poisoning), see the appropriate guideline and utilise the cooling principles within this guideline"
          }
        ]
      },
      {
        "to": "cpg-10-3",
        "label": "used-together",
        "reason": "5.5 sends you there; 10.3 judges a poisoning's threat to life (dose, timing, Toxinz), and a life-threatening attempt can't be declined",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "See the 'attempted suicide' and 'non-suicidal self-harm' guidelines for more information"
          },
          {
            "in": "cpg-10-3",
            "text": "Determining the threat to life from poisoning"
          },
          {
            "in": "cpg-10-3",
            "text": "The estimated quantity and formulation taken"
          },
          {
            "in": "cpg-10-3",
            "text": "The estimated time since ingestion"
          },
          {
            "in": "cpg-10-3",
            "text": "Information from the Toxinz website"
          },
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this, even if they have capacity"
          }
        ]
      },
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "5.5 sends a declining suicide attempt there: intoxication alone doesn't remove capacity, and suicidal intent isn't counted",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "See the 'patient capacity' guideline for more information if the poisoning is a suicide attempt and the patient declines the recommendation"
          },
          {
            "in": "cpg-1-4",
            "text": "Being intoxicated may impair memory and/or understanding, but by itself does not prevent the patient from having capacity"
          },
          {
            "in": "cpg-1-4",
            "text": "Suicidal intent is not taken into account when assessing capacity"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "can-look-like-this",
        "reason": "Same broad QRS: 3.8 gives VT amiodarone, but forbids it from cyclic antidepressants and sends it here for bicarbonate",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "If cyclic antidepressant poisoning is suspected and the patient has QRS prolongation"
          },
          {
            "in": "cpg-3-8",
            "text": "The rhythm is broad complex if the QRS duration is greater than 0.12 seconds"
          },
          {
            "in": "cpg-3-8",
            "text": "Administer 300 mg of amiodarone IV over approximately 30 minutes"
          },
          {
            "in": "cpg-3-8",
            "text": "If VT is secondary to cyclic antidepressant poisoning, treat as per the 'poisoning from medicines' guideline"
          },
          {
            "in": "cpg-3-8",
            "text": "Amiodarone should not be administered in this setting"
          }
        ]
      },
      {
        "to": "cpg-5-6",
        "label": "similar",
        "reason": "Same naloxone, fluids and backup, but 5.6 rarely transports; 5.5 sends paracetamol, iron and colchicine even when well",
        "words": [
          {
            "in": "cpg-5-6",
            "text": "Naloxone is not indicated in the treatment of poisoning associated with an altered level of consciousness unless opiate poisoning is strongly suspected"
          },
          {
            "in": "cpg-5-6",
            "text": "Administer 0.9% sodium chloride IV if the patient has signs of hypovolaemia or poor perfusion"
          },
          {
            "in": "cpg-5-6",
            "text": "most patients should usually receive a recommendation that transport to an ED is not required"
          },
          {
            "in": "cpg-5-5",
            "text": "A patient with suspected paracetamol poisoning requires transport to an ED for serum paracetamol measurement, even if asymptomatic"
          },
          {
            "in": "cpg-5-5",
            "text": "must be transported to an ED if iron poisoning is suspected even if they do not have significant symptoms"
          },
          {
            "in": "cpg-5-5",
            "text": "Patients with possible colchicine poisoning must be transported to an ED without delay (even if asymptomatic)"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-33"
      },
      {
        "page": "cpg-14-43"
      },
      {
        "page": "cpg-14-3"
      },
      {
        "page": "cpg-14-31"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-15",
        "reason": "no role in beta-blocker or calcium channel blocker poisoning; it rarely gives a sustained heart rate rise on top of high-dose adrenaline and needs much higher doses than ambulances carry",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "Glucagon has no role in the out-of-hospital treatment of poisoning from beta-blockers and/or calcium channel blockers because it rarely provides a sustained heart rate rise in addition to high dose adrenaline and requires much higher doses than carried by ambulance personnel"
          }
        ]
      },
      {
        "medicine": "cpg-14-35",
        "reason": "for nausea or vomiting in serotonin syndrome: it may worsen serotonin syndrome",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "Nausea and/or vomiting must not be treated with ondansetron as this may worsen serotonin syndrome"
          }
        ]
      },
      {
        "medicine": "cpg-14-11",
        "reason": "high-dose, in serotonin syndrome: it may worsen it",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "avoid high dose droperidol as this may worsen serotonin syndrome"
          }
        ]
      },
      {
        "medicine": "cpg-14-4",
        "reason": "for VT from cyclic antidepressants: it can severely worsen shock without resolving the rhythm (3.8's words; also 3.14 and its own page)",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "VT secondary to poisoning is most commonly associated with cyclic antidepressant overdose. Amiodarone should not be administered in this setting because it can be associated with severe worsening of shock without resolution of the rhythm"
          },
          {
            "in": "cpg-3-14",
            "text": "Do not administer amiodarone because it can be associated with severe worsening of shock without resolution of the rhythm"
          },
          {
            "in": "cpg-14-4",
            "text": "VT secondary to cyclic antidepressant poisoning. In this setting amiodarone administration can be associated with severe worsening of shock, without resolution of the rhythm"
          }
        ]
      },
      {
        "medicine": "cpg-14-34",
        "reason": "after poisoning with an antipsychotic such as quetiapine, risperidone or olanzapine (a contraindication on its own page, 14.34, which gives no reason)",
        "words": [
          {
            "in": "cpg-14-34",
            "text": "Poisoning with an antipsychotic, for example quetiapine, risperidone or olanzapine"
          },
          {
            "in": "cpg-5-5",
            "text": "Examples of atypical antipsychotics include quetiapine, risperidone and olanzapine"
          },
          {
            "in": "cpg-5-1",
            "text": "Administer olanzapine provided the patient will take an oral medicine"
          }
        ]
      }
    ],
    "notes": [
      "Agreed with the owner on 20 Dec 2026 (worked example; RL-AI, RL-AJ, RL-AK, RL-AL). Copied as agreed, not redrafted",
      "Naloxone stays a chip although it is given only when opiate poisoning is strongly suspected (principle 7)",
      "Adrenaline is an infusion for beta-blocker or calcium channel blocker poisoning, preferred over metaraminol (\"an adrenaline infusion is preferred over metaraminol\"); metaraminol is less preferred, not forbidden, so it gets no line",
      "Midazolam is 5.5's low dose for agitation in serotonin syndrome. Oxygen is not a chip: 5.5 never gives it. 5.1's other sedatives are left to its tile (RL-AK)",
      "The amiodarone and olanzapine lines are contraindications written elsewhere (RL-AJ): amiodarone in 3.8, which sends this VT here (also 3.14 and its own page); olanzapine on its own page, 14.34, which gives no reason. 5.5 sends agitation to 5.1, where olanzapine comes first, and lists agitation as a sign of this poisoning",
      "5.5 is a hub: by its own words treatment \"is rarely medicine specific\" and is supportive, so most of its care lives elsewhere. 5.3 is linked although 5.5 never mentions it (principle 3, RL-AE)",
      "3.14 is linked although 3.14 does not link back (it holds the arrest care, principle 3). 3.8 sends 5.5 its VT; it stays here as a contrast, not as a link back",
      "11.3 applies its cooling to poisoning above 40°C, while 5.5 cools serotonin syndrome above 39°C: kept under Later in the doc as a possible report to the CPG authors, not reported now (RL-AL); so is the olanzapine gap"
    ],
    "leftOut": [
      {
        "to": "cpg-3-12",
        "why": "Owner's cut: it holds the adrenaline infusion and when to seek advice, but 5.5 states the preference that matters (RL-AI)"
      },
      {
        "to": "cpg-7-2",
        "why": "Owner's cut: only a child's naloxone (RL-AI)"
      },
      {
        "to": "cpg-10-4",
        "why": "Sends poisoning back to 10.3 (principle 3)"
      },
      {
        "to": "cpg-1-24",
        "why": "10.3 states the rule and sends you there"
      },
      {
        "to": "cpg-5-8",
        "why": "5.5 names seizures in three poisonings, but 5.8's care does not change and a seizure is not left untreated, unlike burns pain (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-5-7",
        "why": "Same layout, different poisons; 5.6 is the closer Similar (principle 5)"
      },
      {
        "to": "cpg-5-4",
        "why": "As 5.7"
      },
      {
        "to": "cpg-3-17",
        "why": "Broad QRS and bicarbonate too, but 5.5 names no confusion (principle 4)"
      },
      {
        "to": "cpg-12-5",
        "why": "The ondansetron line carries its one rule"
      },
      {
        "to": "cpg-9-3",
        "why": "5.5's Backup says when (RL-AA)"
      },
      {
        "to": "cpg-4-10",
        "why": "A differential 5.6 names, not 5.5: it belongs on 5.6's list"
      },
      {
        "to": "cpg-1-20",
        "why": "As for 4.4"
      },
      {
        "to": "cpg-1-16",
        "why": "5.5 gives none"
      },
      {
        "to": "cpg-1-17",
        "why": "Its glucose check is covered by 5.3"
      }
    ],
    "cutFirst": [
      "cpg-1-4",
      "cpg-11-3"
    ]
  },
  "cpg-1-18": {
    "batch": 0,
    "tiles": [
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "1.18 sends you there for a child's paracetamol, ibuprofen, opiate, ketamine and lignocaine; ketamine is 1 mg/ml for analgesia, 10 mg/ml for dissociation",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "See the paediatric drug dose tables for a child"
          },
          {
            "in": "cpg-1-18",
            "text": "See the paediatric drug dose tables for the maximum dose for a child"
          },
          {
            "in": "cpg-7-2",
            "text": "Ketamine IV for analgesia 1 mg/ml"
          },
          {
            "in": "cpg-7-2",
            "text": "Ketamine IV for dissociation 10 mg/ml"
          }
        ]
      },
      {
        "to": "cpg-12-9",
        "label": "used-together",
        "reason": "1.18 halves doses if frail; 12.9 says the elderly are less likely to get pain relief, and to avoid tramadol in dementia",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "Halve the dose if the patient is frail or has signs of shock"
          },
          {
            "in": "cpg-12-9",
            "text": "There is some evidence that the elderly are less likely to receive pain relief than younger patients"
          },
          {
            "in": "cpg-12-9",
            "text": "avoid tramadol because drugs with anticholinergic activity may make confusion worse"
          }
        ]
      },
      {
        "to": "cpg-1-27",
        "label": "can-look-like-this",
        "reason": "Same ketamine: 0.2 mg/kg (max 20 mg) after enough opiate here; 1 mg/kg (max 150 mg) with oxygen and full monitoring there",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "0.2 mg/kg IV for an adult, up to a maximum of 20 mg"
          },
          {
            "in": "cpg-1-18",
            "text": "Prior to the administration of ketamine for analgesia (as opposed to dissociation), a sufficient dose of an opiate should be administered"
          },
          {
            "in": "cpg-1-27",
            "text": "1 mg/kg IV up to a maximum of 150 mg"
          },
          {
            "in": "cpg-1-27",
            "text": "Oxygen being administered"
          },
          {
            "in": "cpg-1-27",
            "text": "One person monitoring airway, breathing and vital signs"
          }
        ]
      },
      {
        "to": "cpg-13-6",
        "label": "can-look-like-this",
        "reason": "1.18 sends headache there: no opiate or methoxyflurane for primary headache; droperidol 1.25 mg if severe",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "or the relevant additional guideline (for example 'headache'"
          },
          {
            "in": "cpg-13-6",
            "text": "Do not administer an opiate or methoxyflurane"
          },
          {
            "in": "cpg-13-6",
            "text": "Administer droperidol 1.25 mg IV/IM if headache is severe"
          }
        ]
      },
      {
        "to": "cpg-1-19",
        "label": "can-look-like-this",
        "reason": "1.18 sends it there: the patient's own analgesia first, early droperidol, parenteral opiates avoided, no methoxyflurane",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "See the 'acute exacerbation of chronic pain' guideline"
          },
          {
            "in": "cpg-1-19",
            "text": "Utilise the patient's own prescribed oral analgesia, in preference to administration of medicines from ambulance personnel"
          },
          {
            "in": "cpg-1-19",
            "text": "Consider early use of droperidol"
          },
          {
            "in": "cpg-1-19",
            "text": "Avoid the administration of parenteral opiates, ketamine, and/or midazolam, if feasible"
          },
          {
            "in": "cpg-1-19",
            "text": "Do not administer methoxyflurane"
          }
        ]
      },
      {
        "to": "cpg-13-7",
        "label": "can-look-like-this",
        "reason": "Oral analgesia from 1.18, but IV analgesia withheld unless pain is very severe and transport to ED is planned",
        "words": [
          {
            "in": "cpg-13-7",
            "text": "Administer oral analgesia as per the 'analgesia' guideline"
          },
          {
            "in": "cpg-13-7",
            "text": "Withold IV analgesia unless pain is very severe and transport to ED is planned"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "similar",
        "reason": "Same opiate then droperidol for pain, but SC preferred, no maximum, droperidol 1.25 mg IV or 2.5 mg IM/SC, repeated",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "the 'care during the last days of life' guideline"
          },
          {
            "in": "cpg-1-14",
            "text": "Administer an opiate IV/IM/SC. Repeat as required"
          },
          {
            "in": "cpg-1-14",
            "text": "Administer droperidol 1.25 mg IV or 2.5 mg IM/SC for pain that does not respond to an opiate and administer additional doses as required"
          },
          {
            "in": "cpg-1-14",
            "text": "Administration of medicines via the SC route is usually effective and is the preferred option"
          },
          {
            "in": "cpg-1-14",
            "text": "There is no total maximum dose"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-37"
      },
      {
        "page": "cpg-14-21"
      },
      {
        "page": "cpg-14-46"
      },
      {
        "page": "cpg-14-29"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "page": "cpg-14-25"
      },
      {
        "page": "cpg-14-41"
      },
      {
        "page": "cpg-14-31"
      },
      {
        "page": "cpg-14-11"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-13",
        "reason": "for primary headache: opiates \"should not be administered for primary headache\" unless it has a secondary cause such as a bleed (13.6's words)",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Opiates should not be administered for primary headache but may be administered if the headache has a secondary cause such as presumed subarachnoid haemorrhage or intracerebral haemorrhage"
          }
        ]
      },
      {
        "medicine": "cpg-14-32",
        "reason": "for primary headache: opiates \"should not be administered for primary headache\" unless it has a secondary cause such as a bleed (13.6's words)",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Opiates should not be administered for primary headache but may be administered if the headache has a secondary cause such as presumed subarachnoid haemorrhage or intracerebral haemorrhage"
          }
        ]
      },
      {
        "medicine": "cpg-14-29",
        "reason": "for primary headache: it has no role (13.6's words)",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Methoxyflurane does not have a role in treating primary headache syndromes"
          }
        ]
      },
      {
        "medicine": "cpg-14-29",
        "reason": "for an acute exacerbation of chronic pain: such pain is \"physiologically very different\", and standard analgesic medicines are often not the most effective treatment (1.19's words)",
        "words": [
          {
            "in": "cpg-1-19",
            "text": "Do not administer methoxyflurane"
          },
          {
            "in": "cpg-1-19",
            "text": "Acute exacerbations of chronic pain are physiologically very different to other forms of acute pain and administration of standard analgesic medicines is often not the most effective treatment"
          }
        ]
      },
      {
        "medicine": "cpg-14-21",
        "reason": "with signs of shock, sepsis, dehydration or clinically significant bleeding: it can worsen renal impairment and increase the risk of bleeding (its own page, 14.21), although 1.18 calls it particularly useful for soft tissue and musculoskeletal pain",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "The presence of sepsis, dehydration, shock or clinically significant bleeding. Ibuprofen can worsen renal impairment and increase the risk of bleeding"
          },
          {
            "in": "cpg-1-18",
            "text": "Ibuprofen is particularly useful in the context of soft tissue, musculoskeletal or female genitourinary pain"
          }
        ]
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "reason": "If opiates cause too much effect",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "Agreed with the owner on 20 Dec 2026 (worked example; RL-AM, RL-AN, RL-AO, RL-AP). Copied as agreed, not redrafted",
      "The worked example writes the headache line as one line, \"Opiates and methoxyflurane, for primary headache\"; the format takes one medicine per line, so it is three lines (Fentanyl and Morphine, the opiates 1.18 gives, and Methoxyflurane) with the reason split between them",
      "All chips have medicine pages; 1.18 gives no oxygen or fluid (the intraosseous fluid it waits a minute for is given for another reason). The Ropivacaine chip opens 14.41 Ropivacaine 0.75%, whose page dilutes it to 1.18's 0.375%",
      "Tramadol (\"do not routinely\" with an opiate or ketamine) and methoxyflurane (reserved) are withheld only in some situations, so they stay chips with no line (principle 7)",
      "Reversal line: if opiates cause too much effect, Naloxone (14.33's indication, \"excess adverse effects from administration of opiates\"; 1.18 never mentions it; RL-AP)",
      "1.18 is a hub of medicines, so its tiles are mostly the presentations it sends elsewhere and the contrasts with its own medicines used differently",
      "13.7's \"withhold IV analgesia unless\" is carried by its tile, not a line: IV analgesia is withheld only in some situations (principle 7, RL-AO). The other patient-group contraindications on the chips' pages (pregnancy, renal impairment, malignant hyperthermia, under-12s, groin surgery, local infection) stay there: 1.18 names none of them, and a dozen lines would repeat what the chips open (RL-AO)",
      "The 1.19 and 14.29 methoxyflurane mismatch (\"Do not administer\" in 1.19, only a caution on 14.29) is kept under Later in the doc as a possible report, not reported now (RL-AQ)",
      "Also left out: the trauma guidelines (1.18 names trauma only as where ketamine helps, as for 4.4)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-4",
        "why": "1.18 names burns and trauma only as where ketamine helps; 4.4 links 1.18 on its own list (principle 3)"
      },
      {
        "to": "cpg-4-12",
        "why": "With 4.13 to 4.15 Dislocations: they send their ring block and low-dose midazolam here"
      },
      {
        "to": "cpg-4-13",
        "why": "As 4.12"
      },
      {
        "to": "cpg-4-14",
        "why": "As 4.12"
      },
      {
        "to": "cpg-4-15",
        "why": "As 4.12"
      },
      {
        "to": "cpg-13-2",
        "why": "Gives no analgesia: a gap link for 13.2's own list, as 4.4 has"
      },
      {
        "to": "cpg-3-2",
        "why": "With 3.4, 3.5, 3.16, 3.6, 3.12, 9.6 and 12.1: opiates for other uses that 1.18 does not name (principle 4)"
      },
      {
        "to": "cpg-3-4",
        "why": "As 3.2"
      },
      {
        "to": "cpg-3-5",
        "why": "As 3.2"
      },
      {
        "to": "cpg-3-16",
        "why": "As 3.2"
      },
      {
        "to": "cpg-3-6",
        "why": "As 3.2"
      },
      {
        "to": "cpg-3-12",
        "why": "As 3.2"
      },
      {
        "to": "cpg-9-6",
        "why": "As 3.2"
      },
      {
        "to": "cpg-12-1",
        "why": "As 3.2"
      },
      {
        "to": "cpg-5-1",
        "why": "The same three medicines at other doses, but 1.18 names no confusion; 1.27 sends agitation there"
      },
      {
        "to": "cpg-5-5",
        "why": "Poisoning, not over-treatment; the naloxone line carries the reversal"
      },
      {
        "to": "cpg-12-5",
        "why": "1.18 holds its own droperidol for nausea; 12.5 names no opiates"
      },
      {
        "to": "cpg-4-11",
        "why": "1.18 holds the fascia iliaca block; 4.11's dissociation backup is carried by 1.27"
      },
      {
        "to": "cpg-12-10",
        "why": "Its respiratory depression warning is a caution on the fentanyl and midazolam pages"
      },
      {
        "to": "cpg-1-12",
        "why": "1.18 holds its own criteria"
      },
      {
        "to": "cpg-1-6",
        "why": "As 1.12"
      },
      {
        "to": "cpg-1-1",
        "why": "General"
      },
      {
        "to": "cpg-1-4",
        "why": "Analgesia only as an example"
      }
    ],
    "cutFirst": [
      "cpg-1-14",
      "cpg-12-9"
    ]
  },
  "cpg-14-33": {
    "batch": 0,
    "tiles": [
      {
        "to": "cpg-5-5",
        "label": "indication",
        "reason": "Opiate poisoning is suspected and the patient has a significantly impaired level of consciousness or significantly impaired breathing",
        "words": [
          {
            "in": "cpg-14-33",
            "text": "Opiate poisoning is suspected and the patient has a significantly impaired level of consciousness or significantly impaired breathing"
          }
        ]
      },
      {
        "to": "cpg-5-6",
        "label": "indication",
        "reason": "Opiate poisoning is suspected and the patient has a significantly impaired level of consciousness or significantly impaired breathing",
        "words": [
          {
            "in": "cpg-14-33",
            "text": "Opiate poisoning is suspected and the patient has a significantly impaired level of consciousness or significantly impaired breathing"
          }
        ]
      }
    ],
    "notes": [
      "Redrafted 22 Dec 2026 to the indication and contraindication rule (RL-BP), replacing the worked example agreed on 20 Dec 2026",
      "\"Excess adverse effects from administration of opiates\" has no guideline that covers it: 1.18 gives opiates but never naloxone (RL-AU)"
    ],
    "leftOut": [
      {
        "to": "cpg-3-14",
        "why": "Naloxone has no role in cardiac arrest, but that is in its Additional information, not its contraindications"
      }
    ]
  },
  "cpg-3-9": {
    "batch": 1,
    "tiles": [
      {
        "to": "cpg-3-7",
        "label": "used-together",
        "reason": "3.7's grade decides: Valsalva then adenosine, or, if severely compromised, no adenosine and cardioversion",
        "words": [
          {
            "in": "cpg-3-9",
            "text": "Determine the level of 'cardiovascular compromise'"
          },
          {
            "in": "cpg-3-9",
            "text": "Do not administer adenosine"
          }
        ]
      },
      {
        "to": "cpg-3-11",
        "label": "used-together",
        "reason": "Severe compromise: synchronised, maximum joules, up to three shocks; 3.11 rechecks sync and dissociation before each repeat",
        "words": [
          {
            "in": "cpg-3-9",
            "text": "Cardiovert up to a total of three times"
          },
          {
            "in": "cpg-3-11",
            "text": "confirm the defibrillator is still in synchronised mode"
          }
        ]
      },
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "Ketamine dissociation, with 1.27's preparation checklist, before cardioversion unless the patient is unconscious",
        "words": [
          {
            "in": "cpg-3-9",
            "text": "See the 'preparation for dissociation' checklist"
          },
          {
            "in": "cpg-3-9",
            "text": "Dissociation is required prior to cardioversion unless the patient is unconscious"
          }
        ]
      },
      {
        "to": "cpg-3-10",
        "label": "can-look-like-this",
        "reason": "Very fast AF can look regular, but its monitor rate varies; 3.10 withholds rate control unless moderately compromised",
        "words": [
          {
            "in": "cpg-3-9",
            "text": "heart rate recorded by the monitor will usually vary"
          },
          {
            "in": "cpg-3-10",
            "text": "Do not administer medicines for rate control"
          }
        ]
      },
      {
        "to": "cpg-3-19",
        "label": "can-look-like-this",
        "reason": "2:1 flutter at 150/min can look like SVT; if unsure, treat it as flutter, which Valsalva will not revert",
        "words": [
          {
            "in": "cpg-3-9",
            "text": "treat the rhythm as atrial flutter and not SVT"
          },
          {
            "in": "cpg-3-19",
            "text": "Atrial flutter will not revert with vagal simulation"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "can-look-like-this",
        "reason": "3.9 never says it: SVT with abnormal conduction can mimic VT, and 3.8 treats it as VT if uncertain",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "with abnormal conduction (for example bundle branch block) can mimic VT"
          },
          {
            "in": "cpg-3-8",
            "text": "Treat the rhythm as VT if you are uncertain"
          }
        ],
        "closeCall": "Principle 4 asks for a differential 3.9 names, and 3.9 never names VT; drafted as a gap link (principle 3, RL-AE) because the deciding rule is only in 3.8"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-2"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-2",
        "reason": "in WPW syndrome if the rhythm is possibly fast atrial fibrillation: the risk of precipitating VF; if uncertain, treat the rhythm as atrial fibrillation and not SVT (14.2's words)",
        "words": [
          {
            "in": "cpg-14-2",
            "text": "adenosine should be withheld because of the risk of precipitating VF"
          },
          {
            "in": "cpg-14-2",
            "text": "If uncertain, treat the rhythm as atrial fibrillation and not SVT"
          },
          {
            "in": "cpg-3-9",
            "text": "When atrial fibrillation is very fast"
          }
        ],
        "closeCall": "A chip's own page contradicting 3.9 for a situation 3.9 names (RL-AO): 3.9 names the fast-AF look-alike but not WPW"
      }
    ],
    "notes": [
      "0.9% sodium chloride: 14.2 flushes each adenosine dose with 20 ml, but 3.9 never gives it; left to the Adenosine chip (close call, RL-AH)",
      "Oxygen comes only from 1.27's checklist, a sequence left to the 1.27 tile (RL-AK)"
    ],
    "leftOut": [
      {
        "to": "cpg-6-2",
        "why": "With 12.13 and 3.13, named as the sinus tachycardia to exclude, but 3.9 holds the rule that tells them apart: well before, then sudden palpitations (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-12-13",
        "why": "As 6.2",
        "closeCall": true
      },
      {
        "to": "cpg-3-13",
        "why": "As 6.2",
        "closeCall": true
      },
      {
        "to": "cpg-3-14",
        "why": "Adenosine is withheld because the arrest risk is very high, but 3.9 never sends arrest on (principle 2)"
      },
      {
        "to": "cpg-3-2",
        "why": "A referral condition only"
      },
      {
        "to": "cpg-1-26",
        "why": "Names SVT; the link belongs on 1.26's list"
      },
      {
        "to": "cpg-1-12",
        "why": "3.9 holds its own helicopter criteria"
      },
      {
        "to": "cpg-7-2",
        "why": "Under 12s: seek clinical advice; 3.9 sends no dose there"
      },
      {
        "to": "cpg-2-1",
        "why": "With 2.2: adenosine's bronchospasm caution stays on 14.2 (RL-AO)"
      },
      {
        "to": "cpg-2-2",
        "why": "As 2.1"
      },
      {
        "to": "cpg-3-12",
        "why": "Adenosine's pause is a common effect on 14.2, not treated"
      }
    ],
    "cutFirst": [
      "cpg-3-8",
      "cpg-3-11"
    ]
  },
  "cpg-3-7": {
    "batch": 1,
    "tiles": [
      {
        "to": "cpg-3-8",
        "label": "used-together",
        "reason": "VT splits between mild and moderate: amiodarone if not or mildly compromised; ketamine and cardioversion if moderately or severely",
        "words": [
          {
            "in": "cpg-3-7",
            "text": "The treatment and the urgency of treatment provided to a patient with a dysrhythmia is determined by the level of their cardiovascular compromise"
          },
          {
            "in": "cpg-3-8",
            "text": "If the patient is not compromised or is mildly compromised"
          },
          {
            "in": "cpg-3-8",
            "text": "If the patient is moderately compromised or is severely compromised"
          }
        ],
        "closeCall": "3.8 sends you here, and principle 3 gives no link back to a guideline that only sends you here; drafted because 3.7 holds no treatment at all, so what each grade decides lives only in the rhythm guidelines (as 3.9, 3.10, 3.19 and 3.12)"
      },
      {
        "to": "cpg-3-9",
        "label": "used-together",
        "reason": "SVT splits at severe: Valsalva then adenosine below it; when severely compromised, no adenosine, and cardioversion",
        "words": [
          {
            "in": "cpg-3-9",
            "text": "If the patient is not severely compromised"
          },
          {
            "in": "cpg-3-9",
            "text": "Do not administer adenosine as the risk of precipitating cardiac arrest is very high"
          }
        ]
      },
      {
        "to": "cpg-3-10",
        "label": "used-together",
        "reason": "AF needs moderate compromise and a rate above 130/min for rate control; severe compromise is very rare, so reconsider the diagnosis",
        "words": [
          {
            "in": "cpg-3-10",
            "text": "If the ventricular rate is predominantly greater than 130/minute"
          },
          {
            "in": "cpg-3-10",
            "text": "it is very rare for atrial fibrillation to cause severe cardiovascular compromise"
          }
        ]
      },
      {
        "to": "cpg-3-19",
        "label": "used-together",
        "reason": "As AF, but amiodarone is the only rate control; severe compromise is uncommon unless the rate is above 150/min",
        "words": [
          {
            "in": "cpg-3-19",
            "text": "Administer 300 mg amiodarone IV over 30 minutes if the ventricular rate is predominantly greater than 130/minute"
          },
          {
            "in": "cpg-3-19",
            "text": "It is uncommon for atrial flutter to cause severe compromise unless the ventricular rate is greater than 150/minute"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "used-together",
        "reason": "Bradycardia is treated only below 40/min with moderate or severe compromise, the same grades that call ICP/CCP backup",
        "words": [
          {
            "in": "cpg-3-12",
            "text": "Initiate treatment if the heart rate is less than 40/minute and there is moderate or severe cardiovascular compromise"
          },
          {
            "in": "cpg-3-12",
            "text": "Backup from an ICP/CCP should be requested if the patient has moderate to severe cardiovascular compromise"
          }
        ]
      },
      {
        "to": "cpg-1-10",
        "label": "used-together",
        "reason": "3.7 checks each grade against the status code; 1.10 lists dysrhythmia at status one, two and three to match",
        "words": [
          {
            "in": "cpg-3-7",
            "text": "If the patient 'looks status one' the patient is usually severely compromised"
          },
          {
            "in": "cpg-1-10",
            "text": "Dysrhythmia causing severe cardiovascular compromise"
          }
        ],
        "closeCall": "A chapter 1 guideline judged on its own (principle 1); kept because 3.7 sends you to the status code at every grade, a ready cross-check. Could be Similar instead"
      }
    ],
    "medicines": [],
    "notes": [
      "3.7 gives no medicine, so it has no medicines row and no lines",
      "3.7 is an assessment hub: every tile is a rhythm guideline that sends you here, kept because what each grade decides is only there (principle 3, as 1.18 is a hub of medicines). The reasons name where each rhythm draws its line, the contrast a learner most needs"
    ],
    "leftOut": [
      {
        "to": "cpg-3-11",
        "why": "Holds no grade; each rhythm tile leads to it"
      },
      {
        "to": "cpg-3-2",
        "why": "3.7 uses ischaemic symptoms only as a measure of compromise; 3.10 and 3.19 send ischaemia there (principle 3)"
      },
      {
        "to": "cpg-3-6",
        "why": "As 3.2"
      },
      {
        "to": "cpg-1-17",
        "why": "Explains why a prolonged capillary refill time means reduced cardiac output, the sign that separates moderate from mild, but it is general vital-signs guidance (principle 1)",
        "closeCall": true
      },
      {
        "to": "cpg-1-26",
        "why": "Another severity score, but a different process; 1.26 itself says the EWS may be high in SVT without a threat to life (principle 5)"
      },
      {
        "to": "cpg-3-13",
        "why": "Sends a primary dysrhythmia to the rhythm guidelines; the link belongs on 3.13's list"
      },
      {
        "to": "cpg-4-4",
        "why": "Mentions ECG monitoring after electrical injury only in passing (principle 4)"
      }
    ],
    "cutFirst": [
      "cpg-3-19",
      "cpg-1-10"
    ]
  },
  "cpg-3-10": {
    "batch": 1,
    "tiles": [
      {
        "to": "cpg-3-7",
        "label": "used-together",
        "reason": "Rate control only if moderately compromised above 130/min; severe compromise is very rare in AF, so reconsider the diagnosis",
        "words": [
          {
            "in": "cpg-3-10",
            "text": "Determine the level of 'cardiovascular compromise'"
          },
          {
            "in": "cpg-3-10",
            "text": "Reconsider the diagnosis because it is very rare for atrial fibrillation to cause severe cardiovascular compromise"
          }
        ]
      },
      {
        "to": "cpg-3-2",
        "label": "used-together",
        "reason": "Treated alongside when ischaemia is present: aspirin and 0.4 mg GTN, and 3.2 calls ICP/CCP backup for any tachydysrhythmia",
        "words": [
          {
            "in": "cpg-3-10",
            "text": "Treat in conjunction with the 'myocardial ischaemia'"
          },
          {
            "in": "cpg-3-2",
            "text": "Administer 0.4 mg of GTN SL"
          },
          {
            "in": "cpg-3-2",
            "text": "Tachydysrhythmia, or"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "used-together",
        "reason": "Fast AF's other common compromise, treated alongside: 0.8 mg GTN and CPAP",
        "words": [
          {
            "in": "cpg-3-10",
            "text": "a fast ventricular rate causing symptomatic myocardial ischaemia or cardiogenic pulmonary oedema"
          },
          {
            "in": "cpg-3-6",
            "text": "Administer 0.8 mg of GTN SL"
          }
        ]
      },
      {
        "to": "cpg-3-11",
        "label": "used-together",
        "reason": "Severe and above 130/min, unless known chronic AF, where cardioversion is likely to fail; 3.11 rechecks sync before each repeat",
        "words": [
          {
            "in": "cpg-3-10",
            "text": "Cardioversion is likely to be ineffective if the patient has chronic AF"
          },
          {
            "in": "cpg-3-11",
            "text": "confirm the defibrillator is still in synchronised mode"
          }
        ]
      },
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "Ketamine dissociation, with 1.27's preparation checklist, before cardioversion unless the patient is unconscious",
        "words": [
          {
            "in": "cpg-3-10",
            "text": "Administer a 'dissociative dose' of ketamine unless unconscious"
          },
          {
            "in": "cpg-1-27",
            "text": "Preparation for dissociation checklist"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "can-look-like-this",
        "reason": "New AF is common in elderly sepsis (6.2); then no rate control, which can drop the blood pressure, until sepsis is treated in hospital",
        "words": [
          {
            "in": "cpg-6-2",
            "text": "New onset of tachydysrhythmia (particularly atrial fibrillation) is common in the elderly with sepsis"
          },
          {
            "in": "cpg-3-10",
            "text": "it is crucial that the underlying condition is treated in hospital before administering metoprolol or amiodarone"
          }
        ],
        "closeCall": "3.10 names sepsis, fever and dehydration; 6.2 drafted as the most likely alternative because 3.10 says septic shock \"must be ruled out\" and 6.2 names AF (principle 4, RL-AF)"
      },
      {
        "to": "cpg-3-19",
        "label": "can-look-like-this",
        "reason": "Flutter with varying conduction looks irregular like AF; with signs of both, use 3.10; flutter alone gets amiodarone, not metoprolol",
        "words": [
          {
            "in": "cpg-3-10",
            "text": "Use this guideline if the patient has signs of both AF and atrial flutter on their ECG"
          },
          {
            "in": "cpg-3-19",
            "text": "Administer 300 mg amiodarone IV over 30 minutes if the ventricular rate is predominantly greater than 130/minute"
          }
        ]
      },
      {
        "to": "cpg-3-9",
        "label": "can-look-like-this",
        "reason": "Very fast AF can look regular, but its monitor rate varies by 10-20; SVT's adenosine risks VF in fast AF with WPW (14.2)",
        "words": [
          {
            "in": "cpg-3-10",
            "text": "the heart rate recorded by the monitor will usually vary by 10-20 beats per minute"
          },
          {
            "in": "cpg-14-2",
            "text": "adenosine should be withheld because of the risk of precipitating VF"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-52"
      },
      {
        "page": "cpg-14-4"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notes": [
      "Metoprolol and amiodarone are withheld when AF comes with a non-cardiac condition, so they stay chips with no line; the 6.2 tile carries it (principle 7, RL-AO)",
      "Metaraminol is not a chip: 3.10 names it only as advice that may be given in known chronic AF. Metoprolol and amiodarone when mildly compromised are advice too, but both are given when moderately compromised",
      "Aspirin and GTN come from 3.2 and 3.6, which treat a co-existing condition, not AF; left to their tiles (RL-AK). Oxygen comes only from 1.27's checklist"
    ],
    "leftOut": [
      {
        "to": "cpg-12-13",
        "why": "3.10 names dehydration too, but 6.2 is the one that names AF, and septic shock is what 3.10 says must be ruled out",
        "closeCall": true
      },
      {
        "to": "cpg-6-10",
        "why": "Fever is named as a cause, but 6.2 carries the rule"
      },
      {
        "to": "cpg-3-12",
        "why": "Bradycardia after rate control is a caution on the metoprolol and amiodarone pages (RL-AO)"
      },
      {
        "to": "cpg-2-1",
        "why": "With 2.2: metoprolol's bronchospasm caution stays on 14.52 (RL-AO)"
      },
      {
        "to": "cpg-2-2",
        "why": "As 2.1"
      },
      {
        "to": "cpg-7-2",
        "why": "Children: seek clinical advice; 3.10 sends no dose there"
      },
      {
        "to": "cpg-1-12",
        "why": "3.10 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-1-27",
      "cpg-3-11"
    ]
  },
  "cpg-3-19": {
    "batch": 1,
    "tiles": [
      {
        "to": "cpg-3-7",
        "label": "used-together",
        "reason": "Rate control only if moderately compromised above 130/min; above 130/min and severely compromised, cardiovert",
        "words": [
          {
            "in": "cpg-3-19",
            "text": "Determine the level of 'cardiovascular compromise'"
          },
          {
            "in": "cpg-3-19",
            "text": "Do not administer medicines for rate control if the ventricular rate is predominantly less than 130/minute"
          }
        ]
      },
      {
        "to": "cpg-3-2",
        "label": "used-together",
        "reason": "Treated alongside when ischaemia is present: aspirin and 0.4 mg GTN, and 3.2 calls ICP/CCP backup for any tachydysrhythmia",
        "words": [
          {
            "in": "cpg-3-19",
            "text": "Treat in conjunction with the 'myocardial ischaemia'"
          },
          {
            "in": "cpg-3-2",
            "text": "Administer 0.4 mg of GTN SL"
          },
          {
            "in": "cpg-3-2",
            "text": "Tachydysrhythmia, or"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "used-together",
        "reason": "Fast flutter's other common compromise, treated alongside: 0.8 mg GTN and CPAP",
        "words": [
          {
            "in": "cpg-3-19",
            "text": "a fast ventricular rate causing symptomatic myocardial ischaemia or cardiogenic pulmonary oedema"
          },
          {
            "in": "cpg-3-6",
            "text": "Administer 0.8 mg of GTN SL"
          }
        ]
      },
      {
        "to": "cpg-3-11",
        "label": "used-together",
        "reason": "Severe and above 130/min: synchronised, maximum joules, up to three shocks; 3.11 rechecks sync before each repeat",
        "words": [
          {
            "in": "cpg-3-19",
            "text": "Cardiovert up to a total of three times if the rhythm fails to revert"
          },
          {
            "in": "cpg-3-11",
            "text": "confirm the defibrillator is still in synchronised mode"
          }
        ]
      },
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "Ketamine dissociation, with 1.27's preparation checklist, before cardioversion unless the patient is unconscious",
        "words": [
          {
            "in": "cpg-3-19",
            "text": "Administer a 'dissociative dose' of ketamine unless unconscious"
          },
          {
            "in": "cpg-1-27",
            "text": "Preparation for dissociation checklist"
          }
        ]
      },
      {
        "to": "cpg-3-10",
        "label": "can-look-like-this",
        "reason": "Varying conduction can look like AF; with signs of both, 3.10 applies: metoprolol first, and no cardioversion in chronic AF",
        "words": [
          {
            "in": "cpg-3-19",
            "text": "Use the 'atrial fibrillation' guideline if the patient has signs of both"
          },
          {
            "in": "cpg-3-10",
            "text": "Administer 25 mg metoprolol PO once"
          },
          {
            "in": "cpg-3-10",
            "text": "the patient is not known to have chronic AF"
          }
        ]
      },
      {
        "to": "cpg-3-9",
        "label": "can-look-like-this",
        "reason": "SVT at 150/min can look like 2:1 flutter; Valsalva reverts SVT but only slows flutter; if unsure, 3.9 treats it as flutter",
        "words": [
          {
            "in": "cpg-3-19",
            "text": "Atrial flutter will not revert with vagal simulation"
          },
          {
            "in": "cpg-3-9",
            "text": "If there is uncertainty, treat the rhythm as atrial flutter and not SVT"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-4"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notes": [
      "Metoprolol is not a chip: 3.19 names it only as advice that may be given when mildly compromised with a long transport",
      "Aspirin and GTN are left to the 3.2 and 3.6 tiles (RL-AK); oxygen comes only from 1.27's checklist"
    ],
    "leftOut": [
      {
        "to": "cpg-6-2",
        "why": "3.10 names sepsis as a cause of AF; 3.19 names no non-cardiac cause (principle 4)"
      },
      {
        "to": "cpg-7-2",
        "why": "Children: seek clinical advice; 3.19 sends no dose there"
      },
      {
        "to": "cpg-1-12",
        "why": "3.19 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-1-27",
      "cpg-3-11"
    ]
  },
  "cpg-3-11": {
    "batch": 1,
    "tiles": [
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "'Ensure the patient is dissociated': 1.27's ketamine 1 mg/kg IV (max 150 mg), with oxygen and monitoring, before the shock",
        "words": [
          {
            "in": "cpg-3-11",
            "text": "Ensure the patient is dissociated if indicated"
          },
          {
            "in": "cpg-1-27",
            "text": "1 mg/kg IV up to a maximum of 150 mg"
          },
          {
            "in": "cpg-1-27",
            "text": "Oxygen being administered"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "used-together",
        "reason": "When to cardiovert: VT from moderate compromise, and torsades; SVT, AF and flutter only when severely compromised",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "If the patient is moderately compromised or is severely compromised"
          },
          {
            "in": "cpg-3-8",
            "text": "If torsades de pointes is present or has occurred"
          },
          {
            "in": "cpg-3-9",
            "text": "If the patient is severely compromised"
          }
        ],
        "closeCall": "3.8, 3.9, 3.10 and 3.19 all send you here and 3.11 holds no indication; one tile, VT, chosen as the rhythm cardioverted at the lowest grade, with the others named in the reason. The alternative is all four"
      },
      {
        "to": "cpg-3-14",
        "label": "can-look-like-this",
        "reason": "Same pads and maximum joules: synchronised with a pulse here; in arrest, single shocks with compressions straight after",
        "words": [
          {
            "in": "cpg-3-11",
            "text": "Select synchronised mode"
          },
          {
            "in": "cpg-3-14",
            "text": "Defibrillate immediately if the cardiac rhythm is VF or VT using a single shock and immediately recommence chest compressions"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "3.11 names no differential; mixing synchronised and unsynchronised shocks is clinical knowledge (principle 4, RL-AF)"
      },
      {
        "to": "cpg-3-12",
        "label": "similar",
        "reason": "Same anterior/posterior pads and detection symbols on most QRS, but 3.12's pacing runs in demand mode at 70/min",
        "words": [
          {
            "in": "cpg-3-11",
            "text": "Confirm there are detection symbols with most QRS complexes"
          },
          {
            "in": "cpg-3-12",
            "text": "Confirm pacing is in demand mode and that there are detection symbols with most QRS complexes"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "3.11 names no medicine: dissociation is 1.27's general sequence, so ketamine is left to the 1.27 tile (RL-AK)"
    ],
    "leftOut": [
      {
        "to": "cpg-3-9",
        "why": "Sends you here only when severely compromised; named in the 3.8 tile, and its own list carries 3.11",
        "closeCall": true
      },
      {
        "to": "cpg-3-10",
        "why": "As 3.9",
        "closeCall": true
      },
      {
        "to": "cpg-3-19",
        "why": "As 3.9",
        "closeCall": true
      },
      {
        "to": "cpg-3-7",
        "why": "The grades decide when, but through each rhythm guideline"
      }
    ],
    "cutFirst": [
      "cpg-3-12",
      "cpg-3-14"
    ]
  },
  "cpg-3-12": {
    "batch": 1,
    "tiles": [
      {
        "to": "cpg-3-7",
        "label": "used-together",
        "reason": "Treated only below 40/min with moderate or severe compromise: 3.7's prolonged capillary refill, hypotension or altered consciousness",
        "words": [
          {
            "in": "cpg-3-12",
            "text": "Initiate treatment if the heart rate is less than 40/minute and there is moderate or severe cardiovascular compromise"
          },
          {
            "in": "cpg-3-7",
            "text": "Normal blood pressure with a prolonged capillary refill time"
          }
        ]
      },
      {
        "to": "cpg-3-17",
        "label": "used-together",
        "reason": "3.12 sends hyperkalaemia there: calcium chloride and bicarbonate first, then adrenaline, which works better than pacing",
        "words": [
          {
            "in": "cpg-3-12",
            "text": "Refer to the relevant guideline if the bradycardia is suspected to be secondary to another clinical condition (for example, hyperkalaemia)"
          },
          {
            "in": "cpg-3-17",
            "text": "the heart rate is usually more likely to respond to an adrenaline infusion than to pacing"
          }
        ]
      },
      {
        "to": "cpg-3-2",
        "label": "used-together",
        "reason": "Ischaemia is the commonest cause, inferior most of all; 3.2 adds a V4R ECG and ICP/CCP backup for any bradydysrhythmia",
        "words": [
          {
            "in": "cpg-3-12",
            "text": "Inferior myocardial ischaemia is much more likely to involve these nodes"
          },
          {
            "in": "cpg-3-2",
            "text": "Acquire an additional 12 lead ECG using a V4R lead position if an inferior STEMI is suspected"
          },
          {
            "in": "cpg-3-2",
            "text": "Bradydysrhythmia, or"
          }
        ]
      },
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "Pacing: 3.12 gives an opiate then ketamine, without doses; 1.18 prefers fentanyl with shock and gives ketamine after enough opiate",
        "words": [
          {
            "in": "cpg-3-12",
            "text": "Administer an opiate IV and add ketamine IV if required"
          },
          {
            "in": "cpg-1-18",
            "text": "Fentanyl is usually preferred if the patient"
          },
          {
            "in": "cpg-1-18",
            "text": "Prior to the administration of ketamine for analgesia (as opposed to dissociation), a sufficient dose of an opiate should be administered"
          }
        ],
        "closeCall": "3.12 does not say whether its ketamine is for analgesia or dissociation; drafted as 1.18's analgesia because the opiate comes first, and as a gap link because 3.12 gives no doses (principle 3, RL-AE)"
      },
      {
        "to": "cpg-3-11",
        "label": "similar",
        "reason": "Same anterior/posterior pads and detection symbols on most QRS, but cardioversion is synchronised at maximum joules",
        "words": [
          {
            "in": "cpg-3-12",
            "text": "Confirm pacing is in demand mode and that there are detection symbols with most QRS complexes"
          },
          {
            "in": "cpg-3-11",
            "text": "Select maximum joules and charge the defibrillator"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-7"
      },
      {
        "page": "cpg-14-3"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-15",
        "reason": "for bradycardia from beta-blocker poisoning: it rarely gives a sustained heart rate rise on top of high-dose adrenaline and needs much higher doses than ambulances carry",
        "words": [
          {
            "in": "cpg-3-12",
            "text": "Glucagon has no role in the out-of-hospital treatment of poisoning from beta-blockers"
          },
          {
            "in": "cpg-3-12",
            "text": "requires much higher doses than carried by ambulance personnel"
          }
        ]
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "reason": "If opiates cause too much effect: Naloxone (14.33's indication; 3.12 never mentions it, RL-AP)",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "Fentanyl and Morphine are chips because 3.12 says 'an opiate IV' without naming one; close call, they are the two IV opiates in 1.18 (principle 7)",
      "0.9% sodium chloride is a chip as the bag the 1:1,000,000 adrenaline is given in; close call (RL-AH)",
      "Atropine is \"consider\", particularly for narrow complex bradycardia; it is a chip with no line"
    ],
    "leftOut": [
      {
        "to": "cpg-5-5",
        "why": "3.12 holds beta-blocker poisoning itself (high-dose adrenaline, seek advice, no glucagon); the owner cut the link the other way (RL-AI)"
      },
      {
        "to": "cpg-5-7",
        "why": "Organophosphate bradycardia gets 1.2 mg atropine every five minutes until atropinised, a good contrast with 0.6 mg, but 3.12 does not name it (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-11-4",
        "why": "Hypothermic bradycardia may not respond to pacing, but 3.12 does not name hypothermia (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-3-14",
        "why": "'Exclude bradycardia which can look like asystole' is a passing warning, the worked example's own case (principle 4)"
      },
      {
        "to": "cpg-3-13",
        "why": "Sends a primary dysrhythmia here; its adrenaline for 'hypotensive and bradycardic' is for shock. The link belongs on 3.13's list"
      },
      {
        "to": "cpg-3-15",
        "why": "Holds its own adrenaline for a patient hypotensive and bradycardic after ROSC"
      },
      {
        "to": "cpg-7-1",
        "why": "3.12 is for adults and states the rule for children: treat hypoxia or hypovolaemia first"
      },
      {
        "to": "cpg-13-8",
        "why": "Fainting with a brief bradycardia is not named by 3.12 (principle 4)"
      },
      {
        "to": "cpg-1-12",
        "why": "3.12 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-3-11",
      "cpg-1-18"
    ]
  },
  "cpg-3-15": {
    "batch": 1,
    "tiles": [
      {
        "to": "cpg-9-6",
        "label": "used-together",
        "reason": "3.15 sends a ventilated patient there: fentanyl-ketamine sedation and rocuronium, once ROSC is sustained, at lower doses if unstable",
        "words": [
          {
            "in": "cpg-3-15",
            "text": "using the 'post intubation' guideline"
          },
          {
            "in": "cpg-9-6",
            "text": "this guideline should only be used if sustained ROSC occurs"
          },
          {
            "in": "cpg-9-6",
            "text": "Use doses at the lower end of the described ranges if the patient is small, frail, or cardiovascularly unstable"
          }
        ]
      },
      {
        "to": "cpg-3-3",
        "label": "used-together",
        "reason": "ST elevation for 20-30 minutes after ROSC is not STEMI unless diagnosed before; repeat the ECG at 10 minutes before choosing PCI",
        "words": [
          {
            "in": "cpg-3-15",
            "text": "Transport to a hospital with PCI facilities if the patient has STEMI"
          },
          {
            "in": "cpg-3-3",
            "text": "ST elevation post cardiac arrest should not be immediately treated as STEMI"
          },
          {
            "in": "cpg-3-3",
            "text": "Consider delaying or repeating the 12 lead ECG 10 minutes following ROSC"
          }
        ]
      },
      {
        "to": "cpg-9-3",
        "label": "used-together",
        "reason": "'Backup for RSI if indicated': 9.3 says ROSC after a prolonged arrest usually shifts RSI out of hospital",
        "words": [
          {
            "in": "cpg-3-15",
            "text": "Backup for RSI called for if indicated"
          },
          {
            "in": "cpg-9-3",
            "text": "for example ROSC following prolonged cardiac arrest, the balance of risk usually shifts toward RSI occurring out of hospital"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "The patient is 'quite unstable' early and may re-arrest; 3.14 also says to rule out hypoglycaemia after ROSC",
        "words": [
          {
            "in": "cpg-3-15",
            "text": "the patient's physiological state is often quite unstable"
          },
          {
            "in": "cpg-3-14",
            "text": "Hypoglycaemia should be ruled out following ROSC"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "3.15 sends a child's metaraminol and adrenaline boluses there: use the 'not cardiac arrest' adrenaline row, not the arrest dose",
        "words": [
          {
            "in": "cpg-3-15",
            "text": "Administer a bolus of metaraminol IV (see the paediatric drug dose tables)"
          },
          {
            "in": "cpg-7-2",
            "text": "Adrenaline IV (not cardiac arrest)"
          }
        ]
      },
      {
        "to": "cpg-11-4",
        "label": "used-together",
        "reason": "3.15 warms only after hypothermic arrest; 11.4 holds how, and gives IV fluid only in clear severe hypovolaemic shock",
        "words": [
          {
            "in": "cpg-3-15",
            "text": "There is no role for active warming unless the patient has had a cardiac arrest secondary to hypothermia"
          },
          {
            "in": "cpg-11-4",
            "text": "avoid IV fluid administration unless signs of severe hypovolaemic shock are clearly present"
          }
        ],
        "closeCall": "Rare, but only 11.4 holds the warming, and its fluid rule changes 3.15's 500 ml (principle 2); 3.15 names hypothermia only in passing"
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-28"
      },
      {
        "page": "cpg-14-3"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-33",
        "reason": "after ROSC from opiate arrest: it may be associated with seizures, hypertension, pulmonary oedema or severe agitation (3.14's words, also 14.33; RL-AJ)",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "If ROSC occurs, naloxone should still not be administered because it may be associated with seizures, hypertension, pulmonary oedema or severe agitation"
          }
        ]
      }
    ],
    "notes": [
      "Sedation and rocuronium are 9.6's general sequence for any intubated patient, left to its tile (RL-AK)",
      "3.15 never names oxygen, so it is not a chip; ventilation is to an ETCO2 target",
      "3.3 is a gap link: 3.15 says to treat STEMI by the appropriate guideline but never warns about post-arrest ST elevation (principle 3, RL-AE)"
    ],
    "leftOut": [
      {
        "to": "cpg-3-17",
        "why": "Hyperkalaemic arrest reaches 3.17 from 3.14, and 3.17 holds its own ROSC care ('as per severe ECG changes')",
        "closeCall": true
      },
      {
        "to": "cpg-11-3",
        "why": "3.15's 'no active cooling unless hyperthermia' is the rule that matters; 11.3 holds no post-arrest care and 3.14 has no hyperthermic arrest",
        "closeCall": true
      },
      {
        "to": "cpg-3-13",
        "why": "Similar (500 ml, metaraminol, then adrenaline to a systolic of 100), but 3.15 holds its own sequence (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-3-16",
        "why": "With 3.4: 3.3 decides whether it is STEMI; the pathways hold tenecteplase during arrest, not after ROSC"
      },
      {
        "to": "cpg-3-4",
        "why": "As 3.16"
      },
      {
        "to": "cpg-9-7",
        "why": "9.6 sends you there; 3.15 states its own ETCO2 target"
      },
      {
        "to": "cpg-5-3",
        "why": "The checklist's glucose; the 3.14 tile names the rule"
      },
      {
        "to": "cpg-1-16",
        "why": "PEEP after ROSC is \"not an immediate priority\""
      },
      {
        "to": "cpg-3-12",
        "why": "3.15 holds its own adrenaline for a patient hypotensive and bradycardic"
      },
      {
        "to": "cpg-1-23",
        "why": "Names post cardiac arrest only as an example"
      },
      {
        "to": "cpg-1-12",
        "why": "3.15 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-11-4",
      "cpg-9-3"
    ]
  },
  "cpg-3-17": {
    "batch": 1,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "In arrest, calcium and bicarbonate as boluses 'in addition to usual resuscitation'; 3.14 holds that and sends hyperkalaemic arrest here",
        "words": [
          {
            "in": "cpg-3-17",
            "text": "Provide the following treatments in addition to usual resuscitation"
          },
          {
            "in": "cpg-3-14",
            "text": "Cardiac arrest secondary to hyperkalaemia"
          }
        ]
      },
      {
        "to": "cpg-12-11",
        "label": "used-together",
        "reason": "Most are on dialysis: 12.11 keeps IV access off a fistula arm unless life-threatening, and clears a dialysis line's anticoagulant",
        "words": [
          {
            "in": "cpg-3-17",
            "text": "The most common cause is end stage renal failure, particularly if the patient is on dialysis"
          },
          {
            "in": "cpg-12-11",
            "text": "Do not gain IV access in the same limb as a fistula"
          },
          {
            "in": "cpg-12-11",
            "text": "5 ml of blood should be withdrawn and discarded to remove the anticoagulant before using the line"
          }
        ],
        "closeCall": "3.17 never mentions it: a gap link (principle 3, RL-AE), because nearly every IV medicine here goes into a dialysis patient"
      },
      {
        "to": "cpg-4-5",
        "label": "can-look-like-this",
        "reason": "Same three medicines, reordered: 4.5 preloads 2 L, gives salbutamol before release, then bicarbonate before calcium",
        "words": [
          {
            "in": "cpg-3-17",
            "text": "Move to the 'crush injury' guideline if the patient has crush injury"
          },
          {
            "in": "cpg-4-5",
            "text": "Administer continuous nebulised salbutamol approximately ten minutes prior to release of the weight"
          },
          {
            "in": "cpg-4-5",
            "text": "Administer 100 ml of 8.4% sodium bicarbonate IV over one minute, and"
          }
        ],
        "closeCall": "3.17 sends crush there, so Used together fits too; Can look like this chosen because the learning point is the same medicines in another order and timing (principle 4, RL-AN)"
      },
      {
        "to": "cpg-3-12",
        "label": "can-look-like-this",
        "reason": "Bradycardia here gets calcium and bicarbonate, then adrenaline, which beats pacing; 3.12 starts with atropine and ends in pacing",
        "words": [
          {
            "in": "cpg-3-17",
            "text": "the heart rate is usually more likely to respond to an adrenaline infusion than to pacing"
          },
          {
            "in": "cpg-3-12",
            "text": "Consider administering 0.6 mg of atropine IV"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "can-look-like-this",
        "reason": "Poor perfusion without bradycardia is from sepsis or hypovolaemia, not potassium; 6.2 gives 1-2 litres and metaraminol",
        "words": [
          {
            "in": "cpg-3-17",
            "text": "this is likely to be due to hypovolaemia and/or sepsis, rather than hyperkalaemia"
          },
          {
            "in": "cpg-6-2",
            "text": "Administer metaraminol IV if the systolic blood pressure is less than 100 mmHg"
          }
        ],
        "closeCall": "3.17 names hypovolaemia as well; sepsis drafted as the alternative that 3.17 also names as a cause (metabolic acidosis), and 3.17 already gives its own 500 ml for hypovolaemia (principle 4, RL-AF)"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-42"
      },
      {
        "page": "cpg-14-8"
      },
      {
        "page": "cpg-14-43"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-3"
      }
    ],
    "notes": [
      "No medicines are given without ECG changes, so they are withheld only in some situations and stay chips with no line (principle 7)",
      "0.9% sodium chloride is both the flush that stops calcium and bicarbonate precipitating and 500 ml for hypovolaemia"
    ],
    "leftOut": [
      {
        "to": "cpg-3-8",
        "why": "3.17 says a fast rise may cause VT or VF, but gives no different treatment for them (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-12-13",
        "why": "Named with sepsis, but 3.17 gives its own 500 ml for hypovolaemia (see the 6.2 tile)",
        "closeCall": true
      },
      {
        "to": "cpg-3-3",
        "why": "Lists hyperkalaemia among causes of ST elevation; 3.17 never names STEMI, so the link belongs on 3.3's list",
        "closeCall": true
      },
      {
        "to": "cpg-12-16",
        "why": "Sends suspected hyperkalaemia here; the link belongs on 12.16's list"
      },
      {
        "to": "cpg-11-3",
        "why": "Names hyperkalaemia as a complication; the link belongs on 11.3's list"
      },
      {
        "to": "cpg-5-2",
        "why": "Very severe DKA is named as a cause, but 5.2 holds no potassium care"
      },
      {
        "to": "cpg-5-5",
        "why": "Named only as an example of what caused the immobility"
      },
      {
        "to": "cpg-7-2",
        "why": "Under 12s: seek clinical advice; 3.17 sends no dose there"
      },
      {
        "to": "cpg-1-12",
        "why": "3.17 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-6-2",
      "cpg-12-11"
    ]
  },
  "cpg-3-2": {
    "batch": 2,
    "tiles": [
      {
        "to": "cpg-3-3",
        "label": "used-together",
        "reason": "3.2 says treat STEMI if present but not how to tell: 3.3's ST elevation criteria, its mimics, and high-risk patterns without STEMI",
        "words": [
          {
            "in": "cpg-3-2",
            "text": "If STEMI is present, treat using the relevant STEMI guideline"
          },
          {
            "in": "cpg-3-3",
            "text": "An absence of clear 12 lead ECG mimics of STEMI"
          }
        ],
        "closeCall": "3.2 never names 3.3; drafted as a gap link (principle 3, RL-AE), since only 3.3 holds the criteria that move a patient out of 3.2"
      },
      {
        "to": "cpg-3-16",
        "label": "used-together",
        "reason": "STEMI with a PCI hospital clearly within 90 minutes: GTN only with caution, withheld if poorly perfused; ticagrelor if asked",
        "words": [
          {
            "in": "cpg-3-2",
            "text": "If STEMI is present, treat using the relevant STEMI guideline"
          },
          {
            "in": "cpg-3-16",
            "text": "can clearly occur within 90 minutes of STEMI diagnosis"
          },
          {
            "in": "cpg-3-16",
            "text": "withhold GTN SL if signs of poor perfusion are present"
          }
        ]
      },
      {
        "to": "cpg-3-4",
        "label": "used-together",
        "reason": "STEMI without PCI clearly within 90 minutes: fibrinolysis, which comes before pain relief, after its checklist",
        "words": [
          {
            "in": "cpg-3-4",
            "text": "cannot clearly occur within 90 minutes of STEMI diagnosis"
          },
          {
            "in": "cpg-3-4",
            "text": "fibrinolytic therapy has a higher priority than administering pain relief"
          }
        ]
      },
      {
        "to": "cpg-3-13",
        "label": "used-together",
        "reason": "Signs of shock bring ICP/CCP backup; 3.13, used with 3.2, gives fluid then metaraminol, and shock is a caution on GTN's page",
        "words": [
          {
            "in": "cpg-3-2",
            "text": "Backup from an ICP/CCP should be requested if the patient has"
          },
          {
            "in": "cpg-3-13",
            "text": "Treat in conjunction with the appropriate guideline if myocardial ischaemia"
          },
          {
            "in": "cpg-14-17",
            "text": "The patient’s reduced cardiac output may fall further with GTN administration"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "similar",
        "reason": "Same GTN spray every five minutes, but 0.8 mg for pulmonary oedema, which ischaemia commonly causes; 0.4 mg here",
        "words": [
          {
            "in": "cpg-3-2",
            "text": "Administer 0.4 mg of GTN SL"
          },
          {
            "in": "cpg-3-6",
            "text": "Administer 0.8 mg of GTN SL"
          },
          {
            "in": "cpg-3-6",
            "text": "commonly caused by myocardial ischaemia involving the left ventricle"
          }
        ],
        "closeCall": "Used together would also fit (3.6: commonly caused by ischaemia), and so would Can look like this (the same GTN at double the dose), but 3.2 names no pulmonary oedema; Similar because the shared process is GTN every five minutes with the same caution interval"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-6"
      },
      {
        "page": "cpg-14-17"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-37",
        "reason": "not indicated for pain associated with myocardial ischaemia (its own page)",
        "words": [
          {
            "in": "cpg-14-37",
            "text": "Paracetamol is not indicated for pain associated with myocardial ischaemia"
          }
        ],
        "closeCall": "RL-AJ names two sources (a guideline that sends patients here, or the page of a medicine 3.2 leads to); this page is neither, but the words are about 3.2's own condition. Drop the three analgesic lines if RL-AJ's sources are meant strictly"
      },
      {
        "medicine": "cpg-14-21",
        "reason": "not indicated for pain associated with myocardial ischaemia (its own page)",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "Ibuprofen is not indicated for pain associated with myocardial ischaemia"
          }
        ],
        "closeCall": "As paracetamol"
      },
      {
        "medicine": "cpg-14-46",
        "reason": "not indicated for pain associated with myocardial ischaemia (its own page)",
        "words": [
          {
            "in": "cpg-14-46",
            "text": "Tramadol is not indicated for pain associated with myocardial ischaemia"
          }
        ],
        "closeCall": "As paracetamol"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "\"An opiate\" is unnamed, so both opiates with a pain indication are chips (Fentanyl, Morphine), as in 1.18; their pages hold the doses 3.2 does not give",
      "Reversal line: if opiates cause too much effect, Naloxone (14.33's indication; 3.2 never mentions it; RL-AP)",
      "GTN's own contraindications (systolic BP under 110, heart rate under 40 or over 150, VT) and aspirin's third trimester stay on the chips' pages (RL-AO): 3.2 sends none of these presentations elsewhere",
      "Oxygen is not a chip: 3.2 never gives it"
    ],
    "leftOut": [
      {
        "to": "cpg-3-18",
        "why": "3.2 names aortic dissection only among chest pain's life-threatening causes, a passing warning that does not change 3.2's own treatment (principle 4); 3.4's tile holds dissection's pain, and 3.18 is ICP/CCP transfer of a diagnosed dissection",
        "closeCall": true
      },
      {
        "to": "cpg-4-18",
        "why": "Pneumothorax is in the same list of causes; 4.18's spontaneous pneumothorax (tall young male, pleuritic pain) is a real contrast with 3.2's young patients, but 4.18 treats only tension, and 3.2 changes nothing (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-3-7",
        "why": "Brady- and tachydysrhythmia are only backup triggers in 3.2; GTN's heart-rate limits are on its page"
      },
      {
        "to": "cpg-3-12",
        "why": "As 3.7"
      },
      {
        "to": "cpg-6-6",
        "why": "Tells its chest pain apart from ischaemia and myocarditis and sends it here: the link belongs on 6.6's list"
      },
      {
        "to": "cpg-13-2",
        "why": "Epigastric pain gets a 12 lead because a normal ECG doesn't rule out ischaemia: the link belongs on 13.2's list"
      },
      {
        "to": "cpg-12-9",
        "why": "Atypical ischaemia in the elderly; 3.2 holds its own silent ischaemia section (principle 3)"
      },
      {
        "to": "cpg-5-2",
        "why": "Names silent ischaemia in diabetes; 3.2 holds the rule (principle 3)"
      },
      {
        "to": "cpg-5-6",
        "why": "Cocaine's coronary artery spasm, which 3.2 names in young patients, but 5.6 treats it no differently (principle 4)"
      },
      {
        "to": "cpg-1-18",
        "why": "1.18 never names ischaemia; the opiate chips hold the doses, and the three \"not indicated\" lines carry 1.18's other medicines"
      },
      {
        "to": "cpg-1-16",
        "why": "3.2 gives no oxygen"
      },
      {
        "to": "cpg-1-12",
        "why": "3.2 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-3-6",
      "cpg-3-13"
    ]
  },
  "cpg-3-3": {
    "batch": 2,
    "tiles": [
      {
        "to": "cpg-3-2",
        "label": "used-together",
        "reason": "Without STEMI, 3.2 treats the ischaemia and repeats the ECG every 15–30 minutes; a normal ECG does not rule it out",
        "words": [
          {
            "in": "cpg-3-3",
            "text": "symptoms of myocardial ischaemia that are not clearly resolving with treatment"
          },
          {
            "in": "cpg-3-2",
            "text": "a 12 lead ECG should be repeated every 15-30 minutes looking for evolving ECG changes"
          },
          {
            "in": "cpg-3-2",
            "text": "a normal 12 lead ECG does not rule out myocardial ischaemia"
          }
        ]
      },
      {
        "to": "cpg-3-16",
        "label": "used-together",
        "reason": "A clear STEMI activates 3.16 if PCI is clearly within 90 minutes; high-risk patterns go to a PCI hospital without activating it",
        "words": [
          {
            "in": "cpg-3-3",
            "text": "without activating the PCI pathway"
          },
          {
            "in": "cpg-3-16",
            "text": "can clearly occur within 90 minutes of STEMI diagnosis"
          }
        ]
      },
      {
        "to": "cpg-3-4",
        "label": "used-together",
        "reason": "A clear STEMI further than 90 minutes from PCI gets fibrinolysis, which can cause bleeding: one reason mimics must be excluded",
        "words": [
          {
            "in": "cpg-3-4",
            "text": "cannot clearly occur within 90 minutes of STEMI diagnosis"
          },
          {
            "in": "cpg-3-4",
            "text": "Rarely the medicine can cause bleeding"
          },
          {
            "in": "cpg-3-3",
            "text": "An absence of clear 12 lead ECG mimics of STEMI"
          }
        ]
      },
      {
        "to": "cpg-3-15",
        "label": "used-together",
        "reason": "Post-arrest ST elevation can last 20–30 minutes; 3.15's 12 lead is delayed or repeated 10 minutes after ROSC",
        "words": [
          {
            "in": "cpg-3-3",
            "text": "Consider delaying or repeating the 12 lead ECG 10 minutes following ROSC"
          },
          {
            "in": "cpg-3-15",
            "text": "Acquire a 12 lead ECG. Treat as per the appropriate guideline if STEMI or dysrhythmia is present"
          }
        ],
        "closeCall": "3.3 does not send you to 3.15 and 3.15 does not name 3.3; drafted because 3.15 is where the post-arrest ECG is taken. Can look like this also fits (post cardiac arrest is a listed mimic)"
      },
      {
        "to": "cpg-3-17",
        "label": "can-look-like-this",
        "reason": "A listed ST elevation mimic: 3.17 grades peaked T waves and a broad QRS, and treats with salbutamol, calcium and bicarbonate",
        "words": [
          {
            "in": "cpg-3-3",
            "text": "Hyperkalaemia"
          },
          {
            "in": "cpg-3-17",
            "text": "Mild to moderate ECG changes include peaked T waves"
          },
          {
            "in": "cpg-3-17",
            "text": "Administer 6.8 mmol (1 g) of calcium chloride IV"
          }
        ]
      }
    ],
    "notes": [
      "3.3 gives no medicines: dual antiplatelet therapy or anticoagulation comes only through clinical advice on a long transport, so the medicines row is empty"
    ],
    "leftOut": [
      {
        "to": "cpg-13-6",
        "why": "Subarachnoid haemorrhage is only a line in the mimics box; 13.6 holds it as a headache, a different presentation (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-6-6",
        "why": "Pericarditis or myocarditis is a listed mimic, but 6.6 treats it as possible ischaemia, nothing different (principle 4)"
      },
      {
        "to": "cpg-3-14",
        "why": "Post-arrest ST elevation is met in 3.15, which carries it"
      },
      {
        "to": "cpg-3-8",
        "why": "Bundle branch block and paced rhythm are mimics with no guideline; 3.8 names bundle branch block only as SVT mimicking VT"
      },
      {
        "to": "cpg-1-23",
        "why": "Names STEMI as an example of a chief complaint only"
      }
    ],
    "cutFirst": [
      "cpg-3-15",
      "cpg-3-4"
    ]
  },
  "cpg-3-16": {
    "batch": 2,
    "tiles": [
      {
        "to": "cpg-3-3",
        "label": "used-together",
        "reason": "3.16 starts at a STEMI diagnosis; 3.3 needs matching symptoms, ST elevation criteria and no clear mimic, and warns monitors over-call it",
        "words": [
          {
            "in": "cpg-3-16",
            "text": "within 90 minutes of STEMI diagnosis"
          },
          {
            "in": "cpg-3-3",
            "text": "An absence of clear 12 lead ECG mimics of STEMI"
          },
          {
            "in": "cpg-3-3",
            "text": "the analytic software has limitations which may indicate STEMI is present when it is not"
          }
        ],
        "closeCall": "3.16 never names 3.3; a gap link (principle 3, RL-AE): activating the pathway rests on the diagnosis only 3.3 defines"
      },
      {
        "to": "cpg-3-4",
        "label": "used-together",
        "reason": "Any delay past 90 minutes favours fibrinolysis instead; 3.16 also takes tenecteplase from 3.4 if arrest has no ROSC within five minutes",
        "words": [
          {
            "in": "cpg-3-16",
            "text": "the balance of risk is in favour of administering fibrinolysis if there will be any delays"
          },
          {
            "in": "cpg-3-16",
            "text": "from the tables in the"
          },
          {
            "in": "cpg-3-16",
            "text": "if ROSC does not occur within five minutes of commencing resuscitation"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "3.16 sends arrest there: about 5% arrest, usually in VF, and most get ROSC after 1–2 shocks; pads only routinely on a helicopter",
        "words": [
          {
            "in": "cpg-3-16",
            "text": "Commence resuscitation using the"
          },
          {
            "in": "cpg-3-16",
            "text": "the initial rhythm will usually be ventricular fibrillation"
          },
          {
            "in": "cpg-3-16",
            "text": "most patients will achieve return of spontaneous circulation after 1-2 shocks"
          }
        ]
      },
      {
        "to": "cpg-3-13",
        "label": "used-together",
        "reason": "Signs of shock: ICP/CCP backup and no GTN; 3.13 holds the fluid and metaraminol, and a CCP may come by helicopter",
        "words": [
          {
            "in": "cpg-3-16",
            "text": "withhold GTN SL if signs of poor perfusion are present"
          },
          {
            "in": "cpg-3-16",
            "text": "if a CCP is required for the management of a dysrhythmia or cardiogenic shock"
          },
          {
            "in": "cpg-3-13",
            "text": "Administer metaraminol IV if the systolic blood pressure is less than 100 mmHg"
          }
        ],
        "closeCall": "3.13 sends STEMI here (\"treat in conjunction\"), and a link back is not earned by that alone; drafted because 3.16 names shock (backup, helicopter, poor perfusion) but holds none of its care (principle 3)"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-6"
      },
      {
        "page": "cpg-14-53"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      },
      {
        "page": "cpg-14-17"
      },
      {
        "page": "cpg-14-45"
      },
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "Ticagrelor is given only if the receiving clinician asks, and GTN is withheld with poor perfusion: both withheld only in some situations, so chips with no line (principle 7)",
      "Tenecteplase is a chip: 3.16 gives it in arrest without ROSC within five minutes, with the dose from 3.4. The arrest medicines are left to the 3.14 tile (RL-AK)",
      "\"Have a low threshold for administering antiemetics\" names none; the chips are 12.5's two antiemetics, Ondansetron first and Droperidol if it persists (close call: the other option is no chips, leaving antiemetics to the text)",
      "Reversal line: if opiates cause too much effect, Naloxone (RL-AP), as on 3.2",
      "3.2's three \"not indicated\" analgesic lines are not repeated here: their words say myocardial ischaemia, and applying them to STEMI would be an inference (close call)"
    ],
    "leftOut": [
      {
        "to": "cpg-3-2",
        "why": "Sends STEMI here, and 3.16 never mentions it (principle 3); GTN's smaller role in STEMI is on 14.17, which the GTN chip opens",
        "closeCall": true
      },
      {
        "to": "cpg-3-15",
        "why": "Covered by the 3.14 tile, which leads into it (principle 3)"
      },
      {
        "to": "cpg-3-5",
        "why": "A transfer between hospitals for PCI, not this crew's next step"
      },
      {
        "to": "cpg-12-5",
        "why": "The antiemetic chips open the doses; 12.5 adds nothing about STEMI"
      },
      {
        "to": "cpg-3-7",
        "why": "Brady- and tachydysrhythmia are only backup triggers"
      },
      {
        "to": "cpg-1-12",
        "why": "3.16 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-3-13",
      "cpg-3-3"
    ]
  },
  "cpg-3-4": {
    "batch": 2,
    "tiles": [
      {
        "to": "cpg-3-3",
        "label": "used-together",
        "reason": "Fibrinolysis can cause bleeding, so the STEMI must be clear: 3.3's criteria and mimics, and monitors may call STEMI when it is not",
        "words": [
          {
            "in": "cpg-3-4",
            "text": "Rarely the medicine can cause bleeding"
          },
          {
            "in": "cpg-3-3",
            "text": "An absence of clear 12 lead ECG mimics of STEMI"
          },
          {
            "in": "cpg-3-3",
            "text": "the analytic software has limitations which may indicate STEMI is present when it is not"
          }
        ],
        "closeCall": "3.4 never names 3.3; a gap link, as from 3.16"
      },
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "Arrest before lysis: 3.14, plus tenecteplase if no ROSC within five minutes; more than ten minutes of CPR is on the checklist",
        "words": [
          {
            "in": "cpg-3-4",
            "text": "If cardiac arrest occurs prior to fibrinolysis"
          },
          {
            "in": "cpg-3-4",
            "text": "if ROSC does not occur within five minutes of commencing resuscitation"
          },
          {
            "in": "cpg-3-4",
            "text": "More than ten minutes of CPR."
          }
        ]
      },
      {
        "to": "cpg-3-13",
        "label": "used-together",
        "reason": "Signs of shock: ICP/CCP backup and no GTN; 3.13 holds the fluid and metaraminol, and a CCP may come by helicopter",
        "words": [
          {
            "in": "cpg-3-4",
            "text": "withhold GTN SL if signs of poor perfusion are present"
          },
          {
            "in": "cpg-3-4",
            "text": "if a CCP is required for the management of a dysrhythmia or cardiogenic shock"
          },
          {
            "in": "cpg-3-13",
            "text": "Administer metaraminol IV if the systolic blood pressure is less than 100 mmHg"
          }
        ],
        "closeCall": "As from 3.16"
      },
      {
        "to": "cpg-3-16",
        "label": "similar",
        "reason": "Same aspirin, opiate and GTN with caution; within 90 minutes PCI instead, with ticagrelor if asked rather than clopidogrel and enoxaparin",
        "words": [
          {
            "in": "cpg-3-4",
            "text": "cannot clearly occur within 90 minutes of STEMI diagnosis"
          },
          {
            "in": "cpg-3-16",
            "text": "Administer 180 mg of ticagrelor PO if asked to do so by the receiving clinician"
          }
        ],
        "closeCall": "Used together also fits (the 90-minute rule chooses between them, and 3.16 marks 3.4 Used together); Similar because both share the same first steps and differ in reperfusion"
      },
      {
        "to": "cpg-3-18",
        "label": "can-look-like-this",
        "reason": "Dissection can cause STEMI: severe pain maximal at onset, tearing, to the back; advice before lysis, and 3.18 lowers SBP to 100–120",
        "words": [
          {
            "in": "cpg-3-4",
            "text": "Aortic dissection may involve the coronary arteries and cause STEMI"
          },
          {
            "in": "cpg-3-4",
            "text": "maximal at the time of onset"
          },
          {
            "in": "cpg-3-18",
            "text": "maintain a target systolic BP of 100-120 mmHg"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-6"
      },
      {
        "page": "cpg-14-45"
      },
      {
        "page": "cpg-14-12"
      },
      {
        "page": "cpg-14-10"
      },
      {
        "page": "cpg-14-17"
      },
      {
        "page": "cpg-14-24"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      },
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "IV enoxaparin is withheld at 75 and over, and labetalol if contraindicated (then clinical advice): withheld only in some situations, so chips with no line (principle 7)",
      "0.9% sodium chloride is only the diluent for IV enoxaparin, not a treatment, so not a chip (close call, as 14.2's flush in 3.9)",
      "Antiemetic chips and the reversal line as on 3.16",
      "No reversal line for tenecteplase or enoxaparin: no medicine page holds one; bleeding after fibrinolysis goes to clinical advice (3.4's words)"
    ],
    "leftOut": [
      {
        "to": "cpg-3-5",
        "why": "The same GTN then labetalol steps for transfer after fibrinolysis; 3.4 holds the whole answer, including why rescue PCI (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-12-12",
        "why": "Names angioedema after fibrinolytic therapy (no IM or IV adrenaline); 3.4 never names it, and 12.8 holds alteplase's angioedema care: the link belongs on 12.12's list",
        "closeCall": true
      },
      {
        "to": "cpg-12-6",
        "why": "Stroke and TIA are only checklist items that call for clinical advice"
      },
      {
        "to": "cpg-12-7",
        "why": "As 12.6"
      },
      {
        "to": "cpg-12-15",
        "why": "3.4 sends bleeding after fibrinolysis to clinical advice, and 12.15 never names fibrinolysis"
      },
      {
        "to": "cpg-1-5",
        "why": "3.4 holds its own informed consent section"
      },
      {
        "to": "cpg-8-3",
        "why": "Pregnancy is only a checklist item"
      },
      {
        "to": "cpg-3-2",
        "why": "Sends STEMI here only"
      },
      {
        "to": "cpg-1-12",
        "why": "3.4 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-3-13",
      "cpg-3-3"
    ]
  },
  "cpg-3-5": {
    "batch": 2,
    "tiles": [
      {
        "to": "cpg-3-4",
        "label": "used-together",
        "reason": "After fibrinolysis 3.4's care goes on: the same BP targets; about 30% need rescue PCI, and watch for bleeding",
        "words": [
          {
            "in": "cpg-3-5",
            "text": "Has received fibrinolytic therapy and is being transferred"
          },
          {
            "in": "cpg-3-4",
            "text": "approximately 30% of patients receiving fibrinolytic therapy will not achieve reperfusion"
          },
          {
            "in": "cpg-3-4",
            "text": "Monitor the patient closely for signs of complications, particularly bleeding"
          }
        ]
      },
      {
        "to": "cpg-3-18",
        "label": "similar",
        "reason": "Same handover and labetalol infusion, but dissection is treated above SBP 120 to a 100–120 target, with heart rate 50–80 and no GTN",
        "words": [
          {
            "in": "cpg-3-5",
            "text": "maintain a systolic BP of 140-160 mmHg"
          },
          {
            "in": "cpg-3-18",
            "text": "maintain a target systolic BP of 100-120 mmHg"
          }
        ]
      },
      {
        "to": "cpg-12-8",
        "label": "similar",
        "reason": "Same SBP 140–160 target after fibrinolysis, but 12.8 starts labetalol without GTN, and stops alteplase above 200 systolic",
        "words": [
          {
            "in": "cpg-3-5",
            "text": "Administer 0.4 - 0.8 mg of GTN SL every five minutes"
          },
          {
            "in": "cpg-12-8",
            "text": "commence treatment with labetalol to maintain a systolic BP of 140-160 mmHg"
          },
          {
            "in": "cpg-12-8",
            "text": "The systolic BP is greater than 200 mmHg"
          }
        ],
        "closeCall": "The same targets, so the contrast is only GTN first; kept because the three labetalol transfers (3.5, 3.18, 12.8) are a group worth studying together (principle 1)"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-17"
      },
      {
        "page": "cpg-14-24"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      },
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "\"Ensure an opiate has been administered IV and be generous with dosing\": both opiates are chips, as on 3.2",
      "Antiemetic chips and the reversal line as on 3.16"
    ],
    "leftOut": [
      {
        "to": "cpg-3-14",
        "why": "3.5 names arrest only as readiness (pads not routinely attached); the STEMI arrest facts are in 3.4 and 3.16, and 3.14 adds nothing specific to transfer",
        "closeCall": true
      },
      {
        "to": "cpg-3-16",
        "why": "Names transfer for primary PCI, but the hospital has started that care; 3.16's steps are for a crew at the scene"
      },
      {
        "to": "cpg-1-9",
        "why": "General; 3.5 lists what the handover must include"
      },
      {
        "to": "cpg-12-5",
        "why": "As from 3.16"
      }
    ],
    "cutFirst": [
      "cpg-12-8"
    ]
  },
  "cpg-3-6": {
    "batch": 2,
    "tiles": [
      {
        "to": "cpg-2-5",
        "label": "used-together",
        "reason": "3.6 sends moderate to severe distress there: CPAP from 5 up to 10, then 15 cmH₂O, with caution if there are signs of shock",
        "words": [
          {
            "in": "cpg-3-6",
            "text": "Apply CPAP if the patient has moderate to severe respiratory distress"
          },
          {
            "in": "cpg-2-5",
            "text": "Commence at 5 cmH₂O"
          },
          {
            "in": "cpg-2-5",
            "text": "Use NIV with caution if the patient has"
          }
        ]
      },
      {
        "to": "cpg-3-13",
        "label": "used-together",
        "reason": "With shock, 3.13 treats alongside 3.6: no fluid while oedema is present, metaraminol below SBP 100, and GTN's page forbids it below 110",
        "words": [
          {
            "in": "cpg-3-13",
            "text": "provided the patient has no signs or symptoms of pulmonary oedema"
          },
          {
            "in": "cpg-3-13",
            "text": "Administer metaraminol IV if the systolic blood pressure is less than 100 mmHg"
          },
          {
            "in": "cpg-14-17",
            "text": "Systolic BP less than 110 mmHg"
          }
        ]
      },
      {
        "to": "cpg-3-2",
        "label": "used-together",
        "reason": "New oedema is commonly from ischaemia; 3.2 adds aspirin and serial ECGs, and gives GTN 0.4 mg, half this dose",
        "words": [
          {
            "in": "cpg-3-6",
            "text": "commonly caused by myocardial ischaemia involving the left ventricle"
          },
          {
            "in": "cpg-3-2",
            "text": "Administer 300 mg of aspirin PO"
          },
          {
            "in": "cpg-3-2",
            "text": "Administer 0.4 mg of GTN SL"
          }
        ],
        "closeCall": "3.6 never says to treat with 3.2 (3.10, 3.19 and 3.13 do); drafted on 3.6's cause and the doubled GTN dose"
      },
      {
        "to": "cpg-2-2",
        "label": "can-look-like-this",
        "reason": "Known COPD, never symptom free; 2.2 nebulises with air, uses BiPAP not CPAP, and gives midazolam, not an opiate, for severe anxiety",
        "words": [
          {
            "in": "cpg-3-6",
            "text": "Are not symptom free between exacerbations"
          },
          {
            "in": "cpg-2-2",
            "text": "Consider 0.5 mg of midazolam IV for severe anxiety"
          },
          {
            "in": "cpg-2-5",
            "text": "BiPAP is indicated if the patient has moderate to severe respiratory distress"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "can-look-like-this",
        "reason": "Known asthma, symptom free between attacks; 2.1 nebulises salbutamol with oxygen, and 2.5 makes BiPAP its mode",
        "words": [
          {
            "in": "cpg-3-6",
            "text": "Are symptom free between exacerbations"
          },
          {
            "in": "cpg-2-1",
            "text": "using oxygen as the driving gas"
          },
          {
            "in": "cpg-2-5",
            "text": "BiPAP is indicated if the patient has moderate to severe respiratory distress"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-17"
      },
      {
        "page": "cpg-14-50"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      },
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-17",
        "reason": "in negative pressure pulmonary oedema, after an obstructed airway: the patient usually has signs of hypovolaemia, because the fluid in the lungs has come from the circulation (3.6's nearest words, RL-AD); CPAP or PEEP still apply",
        "words": [
          {
            "in": "cpg-3-6",
            "text": "Do not administer GTN but it is appropriate to administer CPAP or PEEP"
          },
          {
            "in": "cpg-3-6",
            "text": "the fluid that has entered the lungs has come from the circulation"
          }
        ]
      },
      {
        "medicine": "0.9% Sodium Chloride",
        "noPage": true,
        "reason": "even with signs of shock: 3.13 gives fluid only without pulmonary oedema, as it may make pulmonary oedema worse (3.13's words, RL-AJ)",
        "words": [
          {
            "in": "cpg-3-13",
            "text": "must be administered with caution as it may make pulmonary oedema worse"
          },
          {
            "in": "cpg-3-13",
            "text": "Stop fluid administration if the patient develops signs or symptoms of pulmonary oedema"
          }
        ],
        "closeCall": "14.17 says to be ready with 0.9% sodium chloride if GTN given with a caution causes a significant fall in blood pressure; for a 3.6 patient that sits uneasily with 3.13's rule"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "GTN IV is a separate chip (14.50, CCPs) from the spray (14.17)",
      "Opiates are chips: \"not a treatment for cardiogenic pulmonary oedema but may be used for symptom relief of severe anxiety\" (3.6), as both opiate pages list",
      "Oxygen (no medicine page) is a close call: 3.6 never names it, but its CPAP is 2.5's, which titrates FiO₂, and CPAP treats this condition (principle 7)",
      "The GTN line is for a presentation 3.6 sends elsewhere (\"Refer to the relevant guideline\"), so a chip may have it (RL-AO)",
      "Reversal line as on 3.2"
    ],
    "leftOut": [
      {
        "to": "cpg-11-1",
        "why": "Drowning oedema is treated with CPAP in 2.5, but 3.6 never names drowning"
      },
      {
        "to": "cpg-6-2",
        "why": "Pneumonia is a named differential with signs of sepsis, but no guideline holds pneumonia (as from 2.1, principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-3-10",
        "why": "With 3.19, sends oedema here to be treated together: the link belongs on their lists"
      },
      {
        "to": "cpg-3-19",
        "why": "As 3.10"
      },
      {
        "to": "cpg-1-16",
        "why": "Sends PEEP for this condition here; 3.6 holds its own PEEP settings"
      },
      {
        "to": "cpg-3-16",
        "why": "STEMI is only a backup trigger in 3.6"
      }
    ],
    "cutFirst": [
      "cpg-3-2",
      "cpg-2-1"
    ]
  },
  "cpg-3-13": {
    "batch": 2,
    "tiles": [
      {
        "to": "cpg-3-6",
        "label": "used-together",
        "reason": "Treated together: poor left ventricular function brings oedema, which stops the fluid; 3.6 uses PEEP with caution in shock",
        "words": [
          {
            "in": "cpg-3-13",
            "text": "commonly associated with the development of pulmonary oedema"
          },
          {
            "in": "cpg-3-13",
            "text": "Stop fluid administration if the patient develops signs or symptoms of pulmonary oedema"
          },
          {
            "in": "cpg-3-6",
            "text": "Use PEEP with caution if the patient has signs of shock"
          }
        ]
      },
      {
        "to": "cpg-3-2",
        "label": "used-together",
        "reason": "3.2 adds a V4R lead if inferior STEMI is suspected: right ventricular shock from inferior MI is more likely to respond to fluid",
        "words": [
          {
            "in": "cpg-3-2",
            "text": "Acquire an additional 12 lead ECG using a V4R lead position if an inferior STEMI is suspected"
          },
          {
            "in": "cpg-3-13",
            "text": "commonly caused by acute inferior myocardial infarction which is more likely to respond to 0.9% sodium chloride IV"
          }
        ]
      },
      {
        "to": "cpg-3-16",
        "label": "used-together",
        "reason": "With STEMI, primary PCI if within 90 minutes; 3.16 withholds GTN with poor perfusion, and a CCP may come by helicopter for shock",
        "words": [
          {
            "in": "cpg-3-13",
            "text": "Treat in conjunction with the appropriate guideline if myocardial ischaemia, STEMI"
          },
          {
            "in": "cpg-3-16",
            "text": "withhold GTN SL if signs of poor perfusion are present"
          },
          {
            "in": "cpg-3-16",
            "text": "if a CCP is required for the management of a dysrhythmia or cardiogenic shock"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "used-together",
        "reason": "Shock from a dysrhythmia, particularly VT, moves to its own guideline: 3.8 cardioverts when moderately or severely compromised",
        "words": [
          {
            "in": "cpg-3-13",
            "text": "Move to the appropriate guideline if the primary cause is dysrhythmia"
          },
          {
            "in": "cpg-3-13",
            "text": "Dysrhythmia (particularly VT)"
          },
          {
            "in": "cpg-3-8",
            "text": "using maximum joules in synchronised mode"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "can-look-like-this",
        "reason": "Hypotensive and bradycardic: adrenaline here; if the bradycardia is the cause, 3.12 starts below 40/min with atropine, then the same adrenaline",
        "words": [
          {
            "in": "cpg-3-13",
            "text": "the patient is hypotensive and bradycardic"
          },
          {
            "in": "cpg-3-12",
            "text": "Initiate treatment if the heart rate is less than 40/minute"
          },
          {
            "in": "cpg-3-12",
            "text": "Consider administering 0.6 mg of atropine IV"
          }
        ]
      },
      {
        "to": "cpg-4-18",
        "label": "can-look-like-this",
        "reason": "A named mimic: progressively worsening shock and dyspnoea define it, and 4.18 decompresses the chest instead",
        "words": [
          {
            "in": "cpg-3-13",
            "text": "Other conditions that can present like cardiogenic shock include"
          },
          {
            "in": "cpg-4-18",
            "text": "Progressively worsening shock. This is an important defining feature"
          },
          {
            "in": "cpg-4-18",
            "text": "Decompress the affected side(s) using a specific chest decompression device"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "similar",
        "reason": "Same metaraminol then adrenaline, and the same bradycardia rule, but sepsis gets 1–2 litres; 3.13 only 500 ml, repeated once",
        "words": [
          {
            "in": "cpg-6-2",
            "text": "1-2 litres for an adult"
          },
          {
            "in": "cpg-3-13",
            "text": "Administer 500 ml IV. This may be repeated once, if required"
          },
          {
            "in": "cpg-6-2",
            "text": "Consider administering adrenaline IV if the blood pressure is unresponsive to metaraminol, or the patient is hypotensive and bradycardic"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-28"
      },
      {
        "page": "cpg-14-3"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-17",
        "reason": "with a systolic BP under 110 or signs of shock: the reduced cardiac output may fall further (its own page); 3.16 and 3.4 withhold it with poor perfusion",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "Systolic BP less than 110 mmHg"
          },
          {
            "in": "cpg-14-17",
            "text": "The patient’s reduced cardiac output may fall further with GTN administration"
          },
          {
            "in": "cpg-3-16",
            "text": "withhold GTN SL if signs of poor perfusion are present"
          }
        ],
        "closeCall": "3.13 never names GTN, but it is treated with 3.2, 3.16, 3.4 and 3.6, which all give it; the page of a medicine 3.13 leads you to (RL-AJ)"
      }
    ],
    "notes": [
      "Fluid is withheld with pulmonary oedema, carried by the 3.6 tile; adrenaline is the second vasopressor, preferred only after metaraminol fails or with bradycardia (principle 7)",
      "Fentanyl's page cautions that it may make shock worse; 3.13 gives no opiate, so it stays there (RL-AO)"
    ],
    "leftOut": [
      {
        "to": "cpg-3-4",
        "why": "Says the same as 3.16 about GTN and the helicopter; 3.16 is the preferred pathway and 3.13 sends to a cath lab",
        "closeCall": true
      },
      {
        "to": "cpg-3-7",
        "why": "The move to a dysrhythmia guideline is carried by the 3.8 and 3.12 tiles"
      },
      {
        "to": "cpg-3-14",
        "why": "Not mentioned; arrest from shock is ordinary 3.14 care (principle 3)"
      },
      {
        "to": "cpg-3-18",
        "why": "Names tamponade as a complication of dissection, but 3.13 names no dissection"
      },
      {
        "to": "cpg-3-9",
        "why": "Names cardiogenic shock as a cause of sinus tachycardia: the link belongs on 3.9's list"
      },
      {
        "to": "cpg-12-13",
        "why": "Fluid loss is not a named mimic; 6.2 is the Similar with the fluid contrast"
      },
      {
        "to": "cpg-7-2",
        "why": "Children: clinical advice; 3.13 sends no dose there"
      }
    ],
    "cutFirst": [
      "cpg-6-2",
      "cpg-3-2"
    ]
  },
  "cpg-3-18": {
    "batch": 2,
    "tiles": [
      {
        "to": "cpg-3-4",
        "label": "can-look-like-this",
        "reason": "Coronary dissection shows as acute MI; 3.4 seeks advice before lysis if dissection is suspected: pain maximal at onset, tearing",
        "words": [
          {
            "in": "cpg-3-18",
            "text": "Coronary dissection (usually with clinical signs of acute MI)"
          },
          {
            "in": "cpg-3-4",
            "text": "Suspected aortic dissection."
          },
          {
            "in": "cpg-3-4",
            "text": "often described as sharp, tearing or stabbing and may radiate to the back"
          }
        ]
      },
      {
        "to": "cpg-3-5",
        "label": "similar",
        "reason": "Same handover and labetalol infusion, but STEMI after fibrinolysis is treated above SBP 180 to 140–160, with GTN first",
        "words": [
          {
            "in": "cpg-3-18",
            "text": "maintain a target systolic BP of 100-120 mmHg"
          },
          {
            "in": "cpg-3-5",
            "text": "maintain a systolic BP of 140-160 mmHg"
          },
          {
            "in": "cpg-3-5",
            "text": "Administer 0.4 - 0.8 mg of GTN SL every five minutes"
          }
        ]
      },
      {
        "to": "cpg-12-8",
        "label": "similar",
        "reason": "Same labetalol infusion, but stroke after fibrinolysis is treated above SBP 180 to 140–160, with no heart rate target",
        "words": [
          {
            "in": "cpg-12-8",
            "text": "commence treatment with labetalol to maintain a systolic BP of 140-160 mmHg"
          },
          {
            "in": "cpg-3-18",
            "text": "maintain a target systolic BP of 100-120 mmHg"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-24"
      },
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-24",
        "reason": "with bradycardia: labetalol will further reduce the heart rate (its own page), yet 3.18 accepts a heart rate under 50/minute if needed to get the systolic BP under 120",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Bradycardia. Labetalol will further reduce the heart rate"
          },
          {
            "in": "cpg-3-18",
            "text": "It is acceptable for the heart rate to be less than 50/minute if this is required to achieve a systolic blood pressure of less than 120 mmHg"
          }
        ],
        "closeCall": "A chip's own page contradicting 3.18 for a situation 3.18 names (RL-AO), but as a \"Not given here\" line it reads against 3.18's own instruction; possibly an item for the report to the CPG authors (Later, RL-AL) instead"
      }
    ],
    "notes": [
      "Antiemetic chips as on 3.16 (\"Have a low threshold for administering antiemetics\")",
      "Blood is not a chip (close call): 3.18 only continues a transfusion a medical practitioner started, and the CPGs never call blood a medicine",
      "3.18 is for ICPs and CCPs on transfer of a diagnosed dissection, so its tiles are the other labetalol transfers and the STEMI it can look like"
    ],
    "leftOut": [
      {
        "to": "cpg-3-13",
        "why": "Hypotension means suspect complications (rupture, tamponade, valve failure) and seek clinical advice; 3.13 treats pump failure, which 3.18 does not name",
        "closeCall": true
      },
      {
        "to": "cpg-3-16",
        "why": "Coronary dissection would look like STEMI on either pathway; 3.4 holds the dissection words"
      },
      {
        "to": "cpg-3-2",
        "why": "Names dissection among chest pain causes: the link, if any, belongs on 3.2's list"
      },
      {
        "to": "cpg-13-2",
        "why": "A leaking abdominal aortic aneurysm is a different condition"
      },
      {
        "to": "cpg-12-15",
        "why": "Blood is continued, not started; 12.15 never names dissection"
      },
      {
        "to": "cpg-12-5",
        "why": "As from 3.16"
      }
    ],
    "cutFirst": [
      "cpg-12-8"
    ]
  },
  "cpg-2-2": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-2-5",
        "label": "used-together",
        "reason": "2.2 sends you there if not improving: BiPAP is the mode for COPD (CPAP only without it), never with inadequate ventilatory drive",
        "words": [
          {
            "in": "cpg-2-2",
            "text": "Consider application of NIV if the patient is not improving"
          },
          {
            "in": "cpg-2-5",
            "text": "Asthma or COPD (and BiPAP is not available)"
          },
          {
            "in": "cpg-2-5",
            "text": "Ineffective breathing or inadequate ventilatory drive"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "can-look-like-this",
        "reason": "Asthma is symptom free between attacks; 2.1 drives the same nebulisers with oxygen and gives IM adrenaline once severe, 2.2 none before imminent arrest",
        "words": [
          {
            "in": "cpg-2-2",
            "text": "Are symptom free between exacerbations"
          },
          {
            "in": "cpg-2-1",
            "text": "using oxygen as the driving gas"
          },
          {
            "in": "cpg-2-2",
            "text": "Adrenaline administration is reserved for imminent respiratory arrest"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "can-look-like-this",
        "reason": "Supine before onset, hypertensive and clammy, crackles and wheeze loudest in the lower zones; 3.6 treats it with GTN and CPAP instead",
        "words": [
          {
            "in": "cpg-2-2",
            "text": "Have crackles and wheeze which is loudest in the lower zones"
          },
          {
            "in": "cpg-3-6",
            "text": "Administer 0.8 mg of GTN SL"
          }
        ]
      },
      {
        "to": "cpg-12-12",
        "label": "can-look-like-this",
        "reason": "Rapid onset over minutes, shock and a rash; 12.12 gives IM adrenaline first, which 2.2 reserves because COPD patients are at very high risk from it",
        "words": [
          {
            "in": "cpg-2-2",
            "text": "Rapid onset over minutes"
          },
          {
            "in": "cpg-12-12",
            "text": "The most important priority is the early administration of adrenaline"
          },
          {
            "in": "cpg-2-2",
            "text": "Patients with COPD are at very high risk of the adverse effects of adrenaline"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "similar",
        "reason": "Same midazolam, but 1.14 gives 1-2 mg for shortness of breath in the last days of life; 2.2 gives 0.5 mg for anxiety, never for distress",
        "words": [
          {
            "in": "cpg-1-14",
            "text": "Administer midazolam 1-2 mg IV or 2.5-5 mg IM/SC"
          },
          {
            "in": "cpg-2-2",
            "text": "midazolam has a role in treating anxiety but not in treating respiratory distress"
          }
        ],
        "closeCall": "Not a differential 2.2 names, and 2.2 never mentions end of life; drafted as Similar, as 1.14 is from 1.18 (RL-AM), because the same medicine is used for the very thing 2.2 says it is not for, in patients who may be near the end of life"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-42"
      },
      {
        "page": "cpg-14-22"
      },
      {
        "page": "cpg-14-38"
      },
      {
        "page": "cpg-14-27"
      },
      {
        "page": "cpg-14-31"
      },
      {
        "page": "cpg-14-20"
      },
      {
        "page": "cpg-14-3"
      },
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "name": "Budesonide and Formoterol",
        "noPage": true
      }
    ],
    "notes": [
      "Midazolam stays a chip with no line although 2.2 says \"Do not administer midazolam\" in imminent respiratory arrest: it is withheld only in one situation (principle 7, as amiodarone in 3.14)",
      "Adrenaline is a chip although reserved for imminent respiratory arrest; the reason it is reserved is carried by the 12.12 tile",
      "0.9% sodium chloride is the 1 litre bag for 2.2's 1:1,000,000 adrenaline; Budesonide and Formoterol is the patient's own SMART/AIR inhaler, as in 2.1 (RL-AH)",
      "Oxygen is given only below 88%, titrated to 88-92%: 2.2 holds the whole rule, so 1.16 is left out"
    ],
    "leftOut": [
      {
        "to": "cpg-1-16",
        "why": "2.2 repeats 1.16's hypercarbia section word for word, air-driven nebulisers included (principle 3)"
      },
      {
        "to": "cpg-2-6",
        "why": "Vocal cord dysfunction (stridor rather than wheeze) is a differential 2.2 names, but 2.6 does not cover it, as from 2.1 (principle 4)"
      },
      {
        "to": "cpg-6-6",
        "why": "COPD is one of its orange flags; 2.2 holds its own chest infection referral (seen within 12 hours)"
      },
      {
        "to": "cpg-9-3",
        "why": "2.2 never mentions RSI; its Backup section says when to call (RL-AA)"
      },
      {
        "to": "cpg-9-7",
        "why": "Its obstructive-lung settings are a CCP reference 2.2 does not send you to, as from 2.1 (principle 2)"
      },
      {
        "to": "cpg-3-14",
        "why": "2.2 never sends arrest on, and 3.14's asthma section is not about COPD"
      },
      {
        "to": "cpg-12-10",
        "why": "Shares the hypercarbia risk, but 2.2 holds the oxygen rule and the respiratory depression warning is on the midazolam page"
      },
      {
        "to": "cpg-12-9",
        "why": "Names COPD only as an example of a chronic disorder masking an acute one"
      },
      {
        "to": "cpg-1-12",
        "why": "2.2 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-1-14",
      "cpg-12-12"
    ]
  },
  "cpg-2-3": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-5-7",
        "label": "used-together",
        "reason": "2.3 sends a swallowed foreign body there: a battery, magnets or a sharp object go to ED, and a \"coin\" may be a button battery",
        "words": [
          {
            "in": "cpg-2-3",
            "text": "If the patient has ingested a foreign body"
          },
          {
            "in": "cpg-5-7",
            "text": "such as a battery, a magnet (especially if there is more than one) or a sharp object such as a pin"
          },
          {
            "in": "cpg-5-7",
            "text": "Button batteries can be mistaken for coins"
          }
        ]
      },
      {
        "to": "cpg-2-6",
        "label": "can-look-like-this",
        "reason": "2.6 tells them apart: choking just before the stridor; stridor from infection or swelling gets 5 mg nebulised adrenaline, not back blows",
        "words": [
          {
            "in": "cpg-2-6",
            "text": "Have a history of choking preceding the onset of stridor"
          },
          {
            "in": "cpg-2-6",
            "text": "Administer 5 mg of nebulised adrenaline if stridor is causing moderate or severe respiratory distress"
          },
          {
            "in": "cpg-2-3",
            "text": "Perform up to five back blows"
          }
        ],
        "closeCall": "2.3 names no differential (principle 4): FBAO is in 2.6's differential list, not the other way round; drafted as a gap link (principle 3, RL-AE, as 3.8 from 3.9) because the rule that tells them apart is only in 2.6"
      }
    ],
    "medicines": [],
    "notGiven": [
      {
        "medicine": "cpg-14-15",
        "reason": "for oesophageal obstruction: although it may reduce oesophageal contraction, there is no role for it (2.3's words)",
        "words": [
          {
            "in": "cpg-2-3",
            "text": "Although glucagon may reduce oesophageal contraction, there is no role for glucagon administration in patients with oesophageal obstruction"
          }
        ]
      }
    ],
    "notes": [
      "2.3 gives no medicine: it names no oxygen (only bag-mask ventilation), and the sips of fluid for oesophageal obstruction are not a medicine, so the row is empty"
    ],
    "leftOut": [
      {
        "to": "cpg-3-14",
        "why": "CPR is a step in 2.3's own sequence, used to dislodge the obstruction; 3.14 never mentions choking (principle 3)"
      },
      {
        "to": "cpg-9-2",
        "why": "Laryngoscopy, Magill forceps, intubation and cricothyroidotomy are all in 2.3, and its Backup section says when to call (RL-AA)"
      },
      {
        "to": "cpg-9-3",
        "why": "As 9.2"
      },
      {
        "to": "cpg-2-9",
        "why": "Names an inhaled foreign body as its own differential; the link belongs on 2.9's list"
      },
      {
        "to": "cpg-2-8",
        "why": "2.3's mouth-based steps cannot ventilate a laryngectomy, but neither guideline mentions the other; linked from 2.8 as Similar instead",
        "closeCall": true
      },
      {
        "to": "cpg-1-13",
        "why": "Names treatment for choking only as an example of resuscitation a DNR order may still allow"
      },
      {
        "to": "cpg-7-1",
        "why": "General; 2.3 names young children only as the commonest patients"
      }
    ]
  },
  "cpg-2-5": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-3-6",
        "label": "used-together",
        "reason": "CPAP's first indication: 3.6 adds GTN, PEEP at 10 cmH₂O if CPAP backup is delayed, and no GTN for oedema after asphyxiation",
        "words": [
          {
            "in": "cpg-2-5",
            "text": "Cardiogenic pulmonary oedema"
          },
          {
            "in": "cpg-3-6",
            "text": "If backup for CPAP is unavailable or delayed, apply PEEP"
          },
          {
            "in": "cpg-3-6",
            "text": "Apply PEEP at 10 cmH₂O"
          },
          {
            "in": "cpg-3-6",
            "text": "Do not administer GTN but it is appropriate to administer CPAP or PEEP"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "used-together",
        "reason": "BiPAP is the mode for COPD; NIV is contraindicated with inadequate ventilatory drive, when 2.2 assists with a bag instead",
        "words": [
          {
            "in": "cpg-2-5",
            "text": "BiPAP is indicated if the patient has moderate to severe respiratory distress with the following conditions"
          },
          {
            "in": "cpg-2-5",
            "text": "Ineffective breathing or inadequate ventilatory drive"
          },
          {
            "in": "cpg-2-2",
            "text": "Consider assisting the patient’s ventilation early using a manual ventilation bag and mask"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "used-together",
        "reason": "BiPAP for asthma, but 2.1 warns that NIV patients are the most at risk of dynamic hyperinflation and of tension pneumothorax",
        "words": [
          {
            "in": "cpg-2-1",
            "text": "those most at risk of life-threatening dynamic hyperinflation are those receiving positive pressure ventilation or NIV"
          },
          {
            "in": "cpg-2-1",
            "text": "Tension pneumothorax due to asthma is very rare unless the patient is receiving positive pressure ventilation or NIV"
          }
        ]
      },
      {
        "to": "cpg-11-1",
        "label": "used-together",
        "reason": "CPAP for pulmonary oedema after drowning, but 11.1 warns the patient may be hypovolaemic, which 2.5 says lets NIV lower cardiac output",
        "words": [
          {
            "in": "cpg-2-5",
            "text": "Pulmonary oedema due to drowning"
          },
          {
            "in": "cpg-11-1",
            "text": "The patient may be hypovolaemic (the pulmonary oedema fluid has come from the circulation)"
          },
          {
            "in": "cpg-2-5",
            "text": "A clinical condition reducing right ventricular filling, such as hypovolaemia or dehydration"
          }
        ]
      },
      {
        "to": "cpg-1-16",
        "label": "similar",
        "reason": "PEEP by bag has CPAP's effects and the same caution in shock; 1.16 sets it at 5 cmH₂O, and never during adult or child CPR",
        "words": [
          {
            "in": "cpg-2-5",
            "text": "The physiological effects of CPAP are similar to those of PEEP"
          },
          {
            "in": "cpg-1-16",
            "text": "PEEP reduces cardiac output and should be used with caution in patients showing signs of shock"
          },
          {
            "in": "cpg-1-16",
            "text": "Do not attach PEEP during cardiac arrest"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notes": [
      "Oxygen is the one medicine: \"Titrate FiO₂ as required to maintain target SpO₂\"",
      "2.5 says medicines \"must not be administered specifically to facilitate NIV without seeking clinical advice\". It names no medicine, so it is not a \"Not given here\" line; the reviewer may prefer one (close call)",
      "The 11.1 tile is rare care (principle 2). 3.6's tile also carries negative pressure pulmonary oedema (CPAP, no GTN, and hypovolaemia too), so if 11.1 is cut the contrast with cardiogenic oedema still stands"
    ],
    "leftOut": [
      {
        "to": "cpg-9-3",
        "why": "2.5 says to prepare for RSI in asthma, but 9.3 never mentions NIV or asthma, and preparing is CCP care whose backup 2.1 and 2.2 already call (principle 3, RL-AA)",
        "closeCall": true
      },
      {
        "to": "cpg-4-18",
        "why": "2.5's pneumothorax caution is carried by the 2.1 tile (principle 3)"
      },
      {
        "to": "cpg-2-6",
        "why": "Upper airway obstruction is a passing contraindication; 2.6 never mentions NIV (principle 4)"
      },
      {
        "to": "cpg-2-9",
        "why": "2.5 is for adults (seek clinical advice for a child); 2.9 assists by bag with PEEP instead"
      },
      {
        "to": "cpg-12-10",
        "why": "Asks only that a home CPAP or BiPAP machine travels with the patient"
      },
      {
        "to": "cpg-1-1",
        "why": "General; CPAP is in its practice-level table only"
      }
    ],
    "cutFirst": [
      "cpg-11-1",
      "cpg-1-16"
    ]
  },
  "cpg-2-6": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-2-7",
        "label": "can-look-like-this",
        "reason": "2.6 sends croup there: six months to two years, barking cough over days, systemically well; same 5 mg nebulised adrenaline, plus prednisolone",
        "words": [
          {
            "in": "cpg-2-6",
            "text": "Are aged six months to two years"
          },
          {
            "in": "cpg-2-6",
            "text": "Have a barking cough that is worse at night"
          },
          {
            "in": "cpg-2-6",
            "text": "Have a fever but appear systemically well"
          },
          {
            "in": "cpg-2-7",
            "text": "Administer prednisolone syrup PO if the patient can swallow"
          }
        ]
      },
      {
        "to": "cpg-12-12",
        "label": "can-look-like-this",
        "reason": "2.6 sends anaphylaxis there: rapid onset, shock, a rash, usually bronchospasm rather than stridor; IM adrenaline first, which angioedema never gets",
        "words": [
          {
            "in": "cpg-2-6",
            "text": "Bronchospasm rather than stridor"
          },
          {
            "in": "cpg-12-12",
            "text": "The most important priority is the early administration of adrenaline"
          },
          {
            "in": "cpg-2-6",
            "text": "Angioedema may respond to nebulised adrenaline but do not administer adrenaline IM or IV"
          }
        ]
      },
      {
        "to": "cpg-2-3",
        "label": "can-look-like-this",
        "reason": "Choking just before the stridor points to a foreign body: 2.3 clears it with back blows and chest thrusts if ventilation is inadequate",
        "words": [
          {
            "in": "cpg-2-6",
            "text": "Have a history of choking preceding the onset of stridor"
          },
          {
            "in": "cpg-2-3",
            "text": "If the patient is conscious and ventilation is inadequate"
          },
          {
            "in": "cpg-2-3",
            "text": "Perform up to five back blows"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-3"
      }
    ],
    "notes": [
      "Adrenaline IM or IV for angioedema (\"do not administer adrenaline IM or IV\") is carried by the 12.12 tile, not a \"Not given here\" line: adrenaline is a chip here, and a withheld situation is carried by a tile (principle 7). Close call: 2.6 never gives adrenaline IM or IV at all, so a line (\"Not given here: Adrenaline IM or IV, for angioedema: it does not improve with parenteral adrenaline and the risks outweigh any benefit\") was the other option",
      "2.6 gives no oxygen and no steroid; the nebulised adrenaline dose is the same for children and adults, so there is no 7.2 tile"
    ],
    "leftOut": [
      {
        "to": "cpg-6-8",
        "why": "Holds epiglottitis (now more common in adults) and pharyngeal abscess, but only refers; 2.6 holds the treatment of epiglottitis and tracheitis (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-12-8",
        "why": "Angioedema after fibrinolysis, with hydrocortisone and no IM adrenaline, but it is inter-hospital transfer care that 12.8 holds whole, and 2.6 never mentions it",
        "closeCall": true
      },
      {
        "to": "cpg-4-4",
        "why": "Sends stridor here; the link belongs on 4.4's list (principle 3)"
      },
      {
        "to": "cpg-2-1",
        "why": "\"Stridor must be distinguished from wheeze\" is a passing note; 2.6 never names vocal cord dysfunction (principle 4)"
      },
      {
        "to": "cpg-2-2",
        "why": "As 2.1"
      },
      {
        "to": "cpg-6-2",
        "why": "Tracheitis looks \"systemically very unwell\", but 2.6 never sends it to sepsis care"
      },
      {
        "to": "cpg-9-3",
        "why": "2.6's Backup section says when to call (RL-AA)"
      },
      {
        "to": "cpg-7-1",
        "why": "General; 2.6 holds its own advice to keep children calm"
      }
    ],
    "cutFirst": [
      "cpg-2-3"
    ]
  },
  "cpg-2-7": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "2.7 sends you there for prednisolone syrup (5 mg/ml), the one croup dose that changes with the child's weight",
        "words": [
          {
            "in": "cpg-2-7",
            "text": "See the paediatric drug dose tables for dosages"
          },
          {
            "in": "cpg-7-2",
            "text": "Prednisolone PO"
          }
        ],
        "closeCall": "The owner cut 7.2 from 5.5 and 14.33 where it held only one child dose (RL-AI, RL-AT); kept here because prednisolone is given to every croup patient and every croup patient is a child"
      },
      {
        "to": "cpg-2-6",
        "label": "can-look-like-this",
        "reason": "Drooling, a worsening sore throat or looking very unwell suggest epiglottitis or tracheitis: same adrenaline, but no steroid, and always transported",
        "words": [
          {
            "in": "cpg-2-7",
            "text": "Difficulty swallowing or drooling"
          },
          {
            "in": "cpg-2-6",
            "text": "Have difficulty swallowing and may drool"
          },
          {
            "in": "cpg-2-6",
            "text": "Have a fever and appear systemically very unwell"
          },
          {
            "in": "cpg-2-6",
            "text": "All patients with stridor must be given a clear recommendation to be transported to an ED by ambulance"
          }
        ]
      },
      {
        "to": "cpg-6-3",
        "label": "can-look-like-this",
        "reason": "Petechiae or mottled skin are not croup; 6.3 makes petechiae a clear sign of meningococcal septicaemia: ceftriaxone and fluids",
        "words": [
          {
            "in": "cpg-2-7",
            "text": "Petechiae or mottled skin"
          },
          {
            "in": "cpg-6-3",
            "text": "Antibiotics are not indicated unless there are clear clinical signs of meningococcal septicaemia such as petechiae or purpura"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "2.7 lists petechiae among reasons to consider another diagnosis but names none; meningococcal septicaemia is its most likely alternative (RL-AF), and 6.6 says early meningococcal septicaemia can look like a viral respiratory illness"
      },
      {
        "to": "cpg-2-9",
        "label": "similar",
        "reason": "Same age group, severity table and worsening advice, but bronchiolitis wheezes, with no bronchodilators or steroids under 12 months",
        "words": [
          {
            "in": "cpg-2-7",
            "text": "Croup severity table"
          },
          {
            "in": "cpg-2-9",
            "text": "Determining the severity of bronchiolitis table"
          },
          {
            "in": "cpg-2-9",
            "text": "There is no role for bronchodilators, steroids or antibiotics in patients aged less than 12 months"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-3"
      },
      {
        "page": "cpg-14-38"
      }
    ],
    "notes": [
      "Paracetamol is in the worsening advice for parents to give (\"using package instructions\"), not given by personnel, so it is not a chip",
      "2.7 gives no oxygen, even for a dusky or cyanosed child in its severity table"
    ],
    "leftOut": [
      {
        "to": "cpg-6-8",
        "why": "A worsening sore throat over days and trismus point to 6.8's pharyngeal abscess, but 6.8 only refers, and the 2.6 tile carries the sinister causes of stridor",
        "closeCall": true
      },
      {
        "to": "cpg-6-10",
        "why": "2.7 holds its own fever threshold (above 40°C) and paracetamol advice"
      },
      {
        "to": "cpg-12-12",
        "why": "Anaphylactic stridor is reached through 2.6's differential; 2.7 never names it"
      },
      {
        "to": "cpg-2-3",
        "why": "As 12.12"
      },
      {
        "to": "cpg-6-6",
        "why": "For patients aged five years and over"
      },
      {
        "to": "cpg-7-1",
        "why": "General; 2.7 holds its own advice to keep the child calm"
      }
    ],
    "cutFirst": [
      "cpg-2-9",
      "cpg-6-3"
    ]
  },
  "cpg-2-8": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-2-3",
        "label": "similar",
        "reason": "Same stepwise clearing of a blocked airway, but 2.3's mask and oral tube cannot ventilate a laryngectomy: 2.8 uses the stoma",
        "words": [
          {
            "in": "cpg-2-8",
            "text": "these patients cannot be oxygenated, ventilated or intubated via the mouth"
          },
          {
            "in": "cpg-2-3",
            "text": "Commence CPR and try to ventilate using a manual ventilation bag and mask"
          }
        ],
        "closeCall": "Neither guideline mentions the other; drafted because both escalate step by step to ventilating another way, and the difference is the error a laryngectomy invites (principle 5). Without it 2.8 has no tiles"
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notes": [
      "2.8 is self-contained: the only guideline that mentions a tracheostomy or laryngectomy is 2.8 itself, so most candidates add nothing (principle 3)"
    ],
    "leftOut": [
      {
        "to": "cpg-9-2",
        "why": "2.8 holds stoma intubation (a size 6 ETT) and its Backup section says when to call (RL-AA)"
      },
      {
        "to": "cpg-9-3",
        "why": "As 9.2"
      },
      {
        "to": "cpg-3-14",
        "why": "2.8 names arrest only as a sign of occlusion; 3.14 never mentions a stoma"
      },
      {
        "to": "cpg-12-2",
        "why": "Also a blocked device that carers know well, but the process (flush and replace a catheter) is unrelated (principle 5)"
      },
      {
        "to": "cpg-1-16",
        "why": "2.8 holds the route for oxygen, via the stoma and the mouth"
      },
      {
        "to": "cpg-2-6",
        "why": "Noisy breathing is a passing sign of occlusion"
      }
    ],
    "cutFirst": [
      "cpg-2-3"
    ]
  },
  "cpg-2-9": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-1-16",
        "label": "used-together",
        "reason": "2.9 assists ventilation by bag with PEEP; 1.16 sets PEEP at 5 cmH₂O and warns an exhausted small child may not open the bag's valves",
        "words": [
          {
            "in": "cpg-2-9",
            "text": "consider assisting ventilation with a manual ventilation bag and mask with PEEP"
          },
          {
            "in": "cpg-1-16",
            "text": "Apply PEEP at 5 cmH₂O for all other conditions"
          },
          {
            "in": "cpg-1-16",
            "text": "may not generate sufficient pressure to open the valves within the manual ventilation bag"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "can-look-like-this",
        "reason": "From two years wheeze is treated as asthma in 2.1, with steroids and IM adrenaline; 2.9 only trials salbutamol, and only over 12 months",
        "words": [
          {
            "in": "cpg-2-9",
            "text": "In general, asthma is not diagnosed in very young children"
          },
          {
            "in": "cpg-2-1",
            "text": "This guideline is for patients aged greater than or equal to two years"
          },
          {
            "in": "cpg-2-9",
            "text": "a trial of salbutamol may be administered, but benefit should be assessed before repeat doses are provided"
          }
        ]
      },
      {
        "to": "cpg-2-3",
        "label": "can-look-like-this",
        "reason": "A choking or gagging episode or focal chest signs suggest an inhaled foreign body: always to ED, and 2.3's back blows if ventilation fails",
        "words": [
          {
            "in": "cpg-2-9",
            "text": "Inhaled foreign body will often have a history of a choking/gagging episode and/or focal findings in the chest"
          },
          {
            "in": "cpg-2-9",
            "text": "Patients with concern for an inhaled foreign body should be transported to an ED for further assessment"
          },
          {
            "in": "cpg-2-3",
            "text": "Perform up to five back blows"
          }
        ]
      },
      {
        "to": "cpg-2-7",
        "label": "similar",
        "reason": "Same age group, severity table and worsening advice, but croup is stridor and a barking cough, treated with nebulised adrenaline and prednisolone",
        "words": [
          {
            "in": "cpg-2-9",
            "text": "Determining the severity of bronchiolitis table"
          },
          {
            "in": "cpg-2-7",
            "text": "Croup severity table"
          },
          {
            "in": "cpg-2-7",
            "text": "Administer 5 mg of nebulised adrenaline"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-37"
      },
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "page": "cpg-14-42"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-38",
        "reason": "no role under 12 months unless another condition such as asthma is suspected, and 2.9 gives none over 12 months: care focuses on supporting oxygenation and feeding (2.9's words)",
        "words": [
          {
            "in": "cpg-2-9",
            "text": "There is no role for bronchodilators, steroids or antibiotics in patients aged less than 12 months"
          },
          {
            "in": "cpg-2-9",
            "text": "The management of bronchiolitis is focused on supporting oxygenation and feeding until the patient recovers"
          }
        ]
      }
    ],
    "notes": [
      "0.9% sodium chloride is the nasal drops (2-3 drops each nostril), not IV fluid",
      "Salbutamol stays a chip although withheld under 12 months: it is given, as a trial, over 12 months (principle 7)",
      "The steroid line names prednisone and prednisolone, the steroid a learner coming from 2.1 or 2.7 would reach for; hydrocortisone and antibiotics are covered by the same words but given no line of their own"
    ],
    "leftOut": [
      {
        "to": "cpg-7-2",
        "why": "2.9 gives paracetamol with no dose and does not send you there; only paracetamol, as with 5.5's naloxone (RL-AI)",
        "closeCall": true
      },
      {
        "to": "cpg-6-9",
        "why": "\"Don airborne level PPE\" is defined there (an N95 mask), but it is a general rule for every airborne infection, not bronchiolitis care",
        "closeCall": true
      },
      {
        "to": "cpg-1-26",
        "why": "The EWS zone is one row of ten in 2.9's severity table; 1.26 does not mention bronchiolitis",
        "closeCall": true
      },
      {
        "to": "cpg-6-10",
        "why": "2.9 holds its own paracetamol threshold (above 39°C) and its own fever red flag"
      },
      {
        "to": "cpg-2-5",
        "why": "2.5 is for adults (seek clinical advice for a child); 2.9 assists by bag with PEEP, carried by the 1.16 tile"
      },
      {
        "to": "cpg-9-7",
        "why": "Names bronchiolitis among obstructive conditions, but is a CCP reference 2.9 does not send you to (principle 2)"
      },
      {
        "to": "cpg-7-1",
        "why": "General; 2.9 has its own severity table"
      },
      {
        "to": "cpg-6-6",
        "why": "For patients aged five years and over"
      }
    ],
    "cutFirst": [
      "cpg-2-7",
      "cpg-2-3"
    ]
  },
  "cpg-12-12": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "12.12 sends arrest there; 3.14's anaphylaxis section escalates adrenaline to 3 then 5 mg in PEA and gives 2-3 litres of fluid",
        "words": [
          {
            "in": "cpg-12-12",
            "text": "IV adrenaline has a high priority. See the 'cardiac arrest' guideline"
          },
          {
            "in": "cpg-3-14",
            "text": "For an adult escalate the second dose to 3 mg, the third dose to 5 mg"
          },
          {
            "in": "cpg-3-14",
            "text": "For an adult administer 2-3 litres of 0.9% sodium chloride IV"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "12.12 sends you there for a child's IM adrenaline and IV boluses: the \"not cardiac arrest\" row, not the arrest dose",
        "words": [
          {
            "in": "cpg-12-12",
            "text": "See the paediatric drug dose tables for the IM dose for a child"
          },
          {
            "in": "cpg-7-2",
            "text": "Adrenaline IM"
          },
          {
            "in": "cpg-7-2",
            "text": "Adrenaline IV (not cardiac arrest)"
          }
        ]
      },
      {
        "to": "cpg-12-4",
        "label": "can-look-like-this",
        "reason": "Skin features alone, or a sting with only local swelling, aren't anaphylaxis: 12.4 gives loratadine and prednisone, and may not transport",
        "words": [
          {
            "in": "cpg-12-12",
            "text": "Skin features alone are insufficient"
          },
          {
            "in": "cpg-12-12",
            "text": "Patients with stings and only localised swelling, redness or pain do not have anaphylaxis"
          },
          {
            "in": "cpg-12-4",
            "text": "A patient may be administered loratadine, prednisone or prednisolone and be given a clear recommendation that immediate referral to a medical facility is not required"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "can-look-like-this",
        "reason": "Sudden unexplained bronchospasm may be anaphylaxis; 2.1 gives the same 0.5 mg IM adrenaline only once severe asthma fails nebulisers",
        "words": [
          {
            "in": "cpg-12-12",
            "text": "Consider the possibility of anaphylaxis in all patients with sudden onset of unexplained bronchospasm"
          },
          {
            "in": "cpg-2-1",
            "text": "Adrenaline IM is reserved for severe asthma that is not improving with nebulised bronchodilators"
          }
        ]
      },
      {
        "to": "cpg-2-6",
        "label": "can-look-like-this",
        "reason": "Isolated mouth or face swelling over 30-60 minutes, with no shock or bronchospasm, is angioedema: nebulised adrenaline only, never IM or IV",
        "words": [
          {
            "in": "cpg-12-12",
            "text": "Isolated oedema, particularly of the mouth and/or face in the absence of systemic signs of anaphylaxis is usually caused by angioedema"
          },
          {
            "in": "cpg-2-6",
            "text": "Onset over 30-60 minutes"
          },
          {
            "in": "cpg-2-6",
            "text": "Angioedema may respond to nebulised adrenaline but do not administer adrenaline IM or IV"
          }
        ],
        "closeCall": "12.12 holds the angioedema rule itself (principle 3 would leave 2.6 out), but adrenaline is a chip here, so the withheld IM and IV routes are carried by a tile (principle 7); 2.6 adds the 30-60 minute onset and its stridor differential"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-3"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-26"
      }
    ],
    "notes": [
      "12.12 gives no oxygen and no steroid; \"additional treatments to manage specific symptoms\" names only nebulised adrenaline and loratadine",
      "3.14's arrest medicines are left to its tile (RL-AK)",
      "Loratadine's page says to usually withhold it in pregnancy for minor reactions; 12.12 names no pregnancy, so it stays on the page (RL-AO)"
    ],
    "leftOut": [
      {
        "to": "cpg-2-2",
        "why": "Names anaphylaxis as a differential, but 12.12 names neither; the unexplained-bronchospasm contrast is carried by the 2.1 tile"
      },
      {
        "to": "cpg-12-8",
        "why": "12.12 notes angioedema after fibrinolysis, but 12.8's treatment is inter-hospital transfer care; the 2.6 tile carries angioedema",
        "closeCall": true
      },
      {
        "to": "cpg-1-17",
        "why": "Names anaphylaxis as a time-critical example; the link belongs on 1.17's list"
      },
      {
        "to": "cpg-1-13",
        "why": "Names anaphylaxis only as an example of resuscitation a DNR order may still allow"
      },
      {
        "to": "cpg-13-8",
        "why": "Fainting is one cardiovascular sign; 12.12 never names syncope as a differential (principle 4)"
      },
      {
        "to": "cpg-1-12",
        "why": "12.12 holds its own helicopter criteria"
      },
      {
        "to": "cpg-9-3",
        "why": "12.12's Backup section says when to call (RL-AA)"
      }
    ],
    "cutFirst": [
      "cpg-2-6",
      "cpg-2-1"
    ]
  },
  "cpg-12-4": {
    "batch": 3,
    "tiles": [
      {
        "to": "cpg-12-12",
        "label": "can-look-like-this",
        "reason": "Any systemic sign makes it anaphylaxis: IM adrenaline first, and loratadine only once the systemic signs are improving",
        "words": [
          {
            "in": "cpg-12-4",
            "text": "There are no signs of systemic involvement"
          },
          {
            "in": "cpg-12-12",
            "text": "To have anaphylaxis patients must have signs of systemic involvement"
          },
          {
            "in": "cpg-12-12",
            "text": "and systemic signs of anaphylaxis are improving"
          }
        ]
      },
      {
        "to": "cpg-2-6",
        "label": "can-look-like-this",
        "reason": "Intraoral swelling ends 12.4's non-transport; swelling isolated to the face, tongue or mouth is angioedema: nebulised adrenaline in 2.6",
        "words": [
          {
            "in": "cpg-12-4",
            "text": "There is no intraoral swelling of concern"
          },
          {
            "in": "cpg-2-6",
            "text": "Oedema that is isolated to the face, tongue or mouth"
          },
          {
            "in": "cpg-2-6",
            "text": "Angioedema may respond to nebulised adrenaline"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "12.4 names intraoral swelling as a reason to refer but not angioedema; drafted as its most likely alternative besides anaphylaxis (RL-AF)"
      },
      {
        "to": "cpg-6-4",
        "label": "can-look-like-this",
        "reason": "Spreading inflammation ends 12.4's non-transport; after a bite it may be cellulitis, a 6.4 red flag for ED",
        "words": [
          {
            "in": "cpg-12-4",
            "text": "There are no signs of spreading inflammation"
          },
          {
            "in": "cpg-6-4",
            "text": "Associated with a bite wound"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "12.4 names spreading inflammation but not cellulitis (RL-AF); weaker than the other two, since cellulitis takes longer to develop than an allergic reaction"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-26"
      },
      {
        "page": "cpg-14-38"
      }
    ],
    "notes": [
      "Pregnancy (close call, RL-AJ against RL-AO): both pages withhold their medicine in pregnancy for exactly this condition. 14.26: \"loratadine should usually be withheld\"; 14.38: a steroid \"should be withheld if the clinical problem is minor, for example rash or itch\". Drafted with no line, because 12.4 names no pregnancy (RL-AO); the other option is a line for each"
    ],
    "leftOut": [
      {
        "to": "cpg-7-2",
        "why": "Holds a child's prednisone or prednisolone dose only (12.4 gives the child's loratadine itself), as 7.2 from 5.5 (RL-AI)",
        "closeCall": true
      },
      {
        "to": "cpg-4-21",
        "why": "Wound care after a bite, a different problem from an allergic skin reaction"
      },
      {
        "to": "cpg-8-3",
        "why": "Says only to treat a non-pregnancy condition by its own guideline; the pregnancy point is on the medicine pages (see notes)"
      }
    ],
    "cutFirst": [
      "cpg-6-4",
      "cpg-2-6"
    ]
  },
  "cpg-4-22": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-4-23",
        "label": "used-together",
        "reason": "Bleeding control and the pelvic splint are done as in 4.23, but arrest gets 2–3 litres, not 4.23's 500 ml boluses kept to a minimum",
        "words": [
          {
            "in": "cpg-4-22",
            "text": "Control external bleeding"
          },
          {
            "in": "cpg-4-22",
            "text": "Splint the pelvis if pelvic injury is possible"
          },
          {
            "in": "cpg-4-22",
            "text": "2-3 litres for an adult"
          },
          {
            "in": "cpg-4-23",
            "text": "Repeat as required, minimising the total volume"
          }
        ]
      },
      {
        "to": "cpg-4-18",
        "label": "used-together",
        "reason": "4.22 decompresses both sides if chest injury is possible; 4.18 holds the site (5th space, anterior axillary line), cefazolin and reopening",
        "words": [
          {
            "in": "cpg-4-22",
            "text": "Perform bilateral finger thoracostomies if chest injury is possible"
          },
          {
            "in": "cpg-4-18",
            "text": "finger thoracostomy in the 5 th intercostal space in the anterior axillary line"
          },
          {
            "in": "cpg-4-18",
            "text": "Reopen the thoracostomy wounds if signs of tension pneumothorax recur"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "can-look-like-this",
        "reason": "A primary arrest just before the trauma is treated as in 3.14: compressions at once, not held back while reversible causes are treated",
        "words": [
          {
            "in": "cpg-4-22",
            "text": "If this is suspected treat as a primary cardiac arrest"
          },
          {
            "in": "cpg-4-22",
            "text": "Do not initially perform chest compressions"
          },
          {
            "in": "cpg-3-14",
            "text": "Perform continuous chest compressions while the defibrillator is being attached and charged"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-47"
      }
    ],
    "notes": [
      "Blood is not a chip: 4.22 arranges it only where a protocol exists, and ambulance personnel do not carry it (close call, RL-AH covers medicines 'we have')",
      "Oxygen is not a chip: 4.22 ventilates via an ETT or SGA but never names oxygen",
      "3.14 lists 4.22 as its own contrast; here the direction is the same pair seen from trauma (principle 4)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-2",
        "why": "4.22 states its own destination, usually the closest major trauma hospital; 4.2's table is needed only to find it (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-4-5",
        "why": "4.5 warns of arrest soon after extrication, but 4.22 never names crush; the link belongs on 4.5's list",
        "closeCall": true
      },
      {
        "to": "cpg-7-2",
        "why": "Only a child's TXA (RL-AI); 4.22 states its own child fluid volume"
      },
      {
        "to": "cpg-4-11",
        "why": "4.22 states the task (align significantly displaced long bones); 4.11 adds nothing for arrest (principle 3)"
      },
      {
        "to": "cpg-1-15",
        "why": "Needed only once resuscitation stops (principle 2)"
      },
      {
        "to": "cpg-9-3",
        "why": "No RSI in arrest; 4.22 names its own airway (ETT or SGA)"
      }
    ],
    "cutFirst": [
      "cpg-3-14",
      "cpg-4-18"
    ]
  },
  "cpg-4-2": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-4-10",
        "label": "used-together",
        "reason": "A motor score ≤ 5 is major trauma; 4.10 treats those who can't obey commands, with fluid and metaraminol below 120 systolic",
        "words": [
          {
            "in": "cpg-4-2",
            "text": "A motor score less than or equal to five"
          },
          {
            "in": "cpg-4-10",
            "text": "patients who cannot obey commands"
          },
          {
            "in": "cpg-4-10",
            "text": "less than 120 mmHg in an adult"
          }
        ]
      },
      {
        "to": "cpg-4-16",
        "label": "used-together",
        "reason": "4.2 sends spinal cord injury there: straight to an SCI centre (Middlemore or Christchurch for adults), also a major trauma hospital",
        "words": [
          {
            "in": "cpg-4-2",
            "text": "Refer to the 'spinal cord injury' guideline"
          },
          {
            "in": "cpg-4-16",
            "text": "Transport the patient direct to a spinal cord impairment (SCI) centre whenever this is feasible and safe"
          },
          {
            "in": "cpg-4-16",
            "text": "as the SCI centres are also major trauma hospitals"
          }
        ]
      },
      {
        "to": "cpg-4-4",
        "label": "used-together",
        "reason": "4.2 sends burns there: a regional burn centre above 10% TBSA (5% in a child), but Hutt is not a major trauma hospital",
        "words": [
          {
            "in": "cpg-4-2",
            "text": "Refer to the 'burns' guideline"
          },
          {
            "in": "cpg-4-4",
            "text": "Transport the patient to a regional burn centre if the burn size is greater than 10% of TBSA in an adult"
          },
          {
            "in": "cpg-4-4",
            "text": "Hutt Hospital is not a major trauma hospital"
          }
        ]
      },
      {
        "to": "cpg-4-19",
        "label": "used-together",
        "reason": "Amputation above the wrist or ankle is major trauma here; 4.19 sends an isolated amputation to a plastic surgical hospital within four hours",
        "words": [
          {
            "in": "cpg-4-2",
            "text": "amputation or severe limb injury must occur proximal to the wrist or the ankle"
          },
          {
            "in": "cpg-4-19",
            "text": "Patients with isolated amputated limbs, extremities or digits should be transported directly to a hospital with acute plastic surgical facilities"
          },
          {
            "in": "cpg-4-19",
            "text": "within four hours of injury"
          }
        ],
        "closeCall": "The two destinations can differ for an isolated amputation above the wrist or ankle (4.19's list includes Hutt, not a major trauma hospital); the tile puts them side by side rather than settling it"
      },
      {
        "to": "cpg-8-3",
        "label": "used-together",
        "reason": "4.2 counts pregnancy as a risk factor; 8.3: after 20 weeks, any abdominal or pelvic injury goes to an ED, even if minor, not a birthing unit",
        "words": [
          {
            "in": "cpg-4-2",
            "text": "Additional patient risk factors of concern, such as pregnancy"
          },
          {
            "in": "cpg-8-3",
            "text": "even if the trauma is minor and the patient is asymptomatic"
          },
          {
            "in": "cpg-8-3",
            "text": "The patient must be transported to an ED and not an obstetric or birthing unit"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "used-together",
        "reason": "If IV fluid is indicated, the patient has shock (4.2); 4.23 gives it for signs of hypovolaemia, and blood may come via staging",
        "words": [
          {
            "in": "cpg-4-2",
            "text": "If IV fluid is clinically indicated, the patient has shock"
          },
          {
            "in": "cpg-4-23",
            "text": "if the patient has signs of hypovolaemia"
          },
          {
            "in": "cpg-4-23",
            "text": "Blood may be available via staging at a small hospital/medical facility en route to the most appropriate hospital"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "4.2 gives no medicines: it is a hub of destinations, so its tiles are the guidelines whose destination differs from or adds to its own",
      "4.2's helicopter criteria are its own (principle 3)"
    ],
    "leftOut": [
      {
        "to": "cpg-1-12",
        "why": "4.2 holds its own helicopter criteria"
      },
      {
        "to": "cpg-4-9",
        "why": "4.2's 'even if they are obeying commands' is linked from 4.9's list, where it changes the destination"
      },
      {
        "to": "cpg-4-5",
        "why": "4.2 never names crush; 4.5 states its own destination"
      },
      {
        "to": "cpg-4-18",
        "why": "With 4.22: each states its own major trauma destination; 4.2 never names them"
      },
      {
        "to": "cpg-4-22",
        "why": "As 4.18"
      },
      {
        "to": "cpg-12-9",
        "why": "Elderly is named only as a risk factor; 12.9 adds only a lowered threshold for transport"
      },
      {
        "to": "cpg-9-3",
        "why": "'RSI is indicated for severe TBI' is a criterion; the 4.10 tile carries it"
      },
      {
        "to": "cpg-4-17",
        "why": "Hanging: each holds its own rule (no major trauma hospital; collar not routinely required)"
      }
    ],
    "cutFirst": [
      "cpg-4-23",
      "cpg-8-3"
    ]
  },
  "cpg-4-5": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-3-17",
        "label": "used-together",
        "reason": "4.5 repeats bicarbonate and calcium if signs of hyperkalaemia recur but never lists them; 3.17 does, and a rapid rise may go straight to VT or VF",
        "words": [
          {
            "in": "cpg-4-5",
            "text": "if signs of hyperkalaemia persist or recur"
          },
          {
            "in": "cpg-3-17",
            "text": "If the potassium concentration rises very quickly the above ECG features may not occur and instead the patient may develop VT and/or VF"
          },
          {
            "in": "cpg-3-17",
            "text": "Move to the 'crush injury' guideline if the patient has crush injury"
          }
        ],
        "closeCall": "3.17 sends crush here, so a link back needs part of the answer to be only in 3.17 (principle 3): the signs of hyperkalaemia are"
      },
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.5 gives no pain medicine; 1.18 allows methoxyflurane for severe pain during extrication, and calls ketamine particularly useful after trauma",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "There will be severe worsening of pain during a procedure or extrication"
          },
          {
            "in": "cpg-1-18",
            "text": "Ketamine is particularly useful in the context of severe pain associated with traumatic injuries or burns"
          }
        ],
        "closeCall": "A gap link as 4.4's (RL-AE); 1.18 does not name crush"
      },
      {
        "to": "cpg-4-22",
        "label": "used-together",
        "reason": "4.5 warns of arrest soon after extrication; 4.22 holds trauma arrest care, and rarely starts it in a patient still trapped",
        "words": [
          {
            "in": "cpg-4-5",
            "text": "they may have a cardiac arrest in association with release syndrome soon after extrication"
          },
          {
            "in": "cpg-4-22",
            "text": "unless the patient can be extricated in the next 1-2 minutes"
          }
        ],
        "closeCall": "No guideline holds arrest from release syndrome: 3.17's arrest doses exclude crush, and 4.22's reversible causes do not name hyperkalaemia (see notes)"
      },
      {
        "to": "cpg-4-23",
        "label": "similar",
        "reason": "Same tourniquet, saline and 2 g TXA, but 4.5 pre-loads two litres even without hypovolaemia; 4.23 gives 500 ml boluses, minimising the total",
        "words": [
          {
            "in": "cpg-4-5",
            "text": "even if the patient does not appear to be hypovolaemic"
          },
          {
            "in": "cpg-4-5",
            "text": "Administer 2 g of tranexamic acid IV"
          },
          {
            "in": "cpg-4-23",
            "text": "Repeat as required, minimising the total volume"
          }
        ],
        "closeCall": "Similar (same treatments used differently) or Used together (4.5: 'Always look for other traumatic injuries'); the tourniquet's purpose also differs (4.5: to contain toxic products, useful only before release)"
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-42"
      },
      {
        "page": "cpg-14-43"
      },
      {
        "page": "cpg-14-8"
      },
      {
        "page": "cpg-14-47"
      }
    ],
    "notes": [
      "Oxygen is not a chip: 4.5 never gives it. The tourniquet is a device, not a medicine",
      "For a child 4.5 says seek clinical advice, so 7.2 is not linked",
      "Possible report to the CPG authors (like RL-AL): arrest from release syndrome is held by no guideline. 4.5 only repeats bicarbonate and calcium 'if signs of hyperkalaemia persist or recur'; 3.17's cardiac arrest doses sit in a guideline that sends crush to 4.5; 4.22 names tension pneumothorax, hypovolaemia and airway obstruction as the reversible causes"
    ],
    "leftOut": [
      {
        "to": "cpg-4-2",
        "why": "4.5 states its own destination; 4.2 never names crush"
      },
      {
        "to": "cpg-11-4",
        "why": "Named only as an example of a problem that may coexist (principle 1)"
      },
      {
        "to": "cpg-4-19",
        "why": "4.5's amputation is surgical and rarely required; 4.19 is for traumatic amputation (title-like mention, principle 1)"
      },
      {
        "to": "cpg-1-11",
        "why": "Named only to set apart amputation decisions"
      },
      {
        "to": "cpg-7-2",
        "why": "Children: seek clinical advice; no child dose is given"
      }
    ],
    "cutFirst": [
      "cpg-4-22",
      "cpg-1-18"
    ]
  },
  "cpg-4-23": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-4-2",
        "label": "used-together",
        "reason": "4.23 may get blood via staging at a small hospital; 4.2 allows staging only when all four of its conditions apply",
        "words": [
          {
            "in": "cpg-4-23",
            "text": "Blood may be available via staging at a small hospital/medical facility"
          },
          {
            "in": "cpg-4-2",
            "text": "This is termed staging and should only occur when all the following apply"
          }
        ]
      },
      {
        "to": "cpg-4-22",
        "label": "used-together",
        "reason": "If the patient arrests, 4.22 holds back compressions and gives 2–3 litres, not 4.23's minimised boluses",
        "words": [
          {
            "in": "cpg-4-22",
            "text": "Do not initially perform chest compressions"
          },
          {
            "in": "cpg-4-22",
            "text": "2-3 litres for an adult"
          }
        ]
      },
      {
        "to": "cpg-4-10",
        "label": "used-together",
        "reason": "With severe TBI the target differs: metaraminol below 120 systolic, not 80, though 4.10 may tolerate lower if shock is very severe",
        "words": [
          {
            "in": "cpg-4-23",
            "text": "the systolic BP is less than 80 mmHg systolic"
          },
          {
            "in": "cpg-4-10",
            "text": "if the systolic blood pressure is less than 120 mmHg in an adult"
          },
          {
            "in": "cpg-4-10",
            "text": "if shock is very severe a treatment plan that tolerates a blood pressure below normal may be appropriate"
          }
        ],
        "closeCall": "Used together (4.10 names hypovolaemic shock with severe TBI and holds the rule) or Similar (same fluid and metaraminol, different targets)"
      },
      {
        "to": "cpg-4-18",
        "label": "can-look-like-this",
        "reason": "Sealing with other devices risks tension; progressively worsening shock with distended neck veins needs 4.18's decompression first",
        "words": [
          {
            "in": "cpg-4-23",
            "text": "Do not seal the wound with other devices (such as a defibrillator pad) as this risks the development of tension pneumothorax"
          },
          {
            "in": "cpg-4-18",
            "text": "Progressively worsening shock"
          },
          {
            "in": "cpg-4-18",
            "text": "Distended jugular veins"
          }
        ]
      },
      {
        "to": "cpg-12-15",
        "label": "similar",
        "reason": "Same 500 ml boluses and metaraminol below 80 systolic, but 12.15 gives 1 g TXA only if shock is severe; 4.23 gives 2 g with the first fluid",
        "words": [
          {
            "in": "cpg-12-15",
            "text": "1 g IV for an adult"
          },
          {
            "in": "cpg-12-15",
            "text": "If shock is severe"
          },
          {
            "in": "cpg-4-23",
            "text": "2 g IV for an adult"
          },
          {
            "in": "cpg-4-23",
            "text": "it should usually be administered with the first dose of 0.9% sodium chloride"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-47"
      },
      {
        "page": "cpg-14-28"
      },
      {
        "page": "cpg-14-3"
      }
    ],
    "notes": [
      "Adrenaline is 4.23's topical 1:10,000 dressing for non-severe bleeding; 'not useful in the setting of severe external bleeding' withholds it only in some situations, so it stays a chip with no line (principle 7)",
      "Blood is not a chip (as 4.22: called for only under a protocol, not carried); haemostatic dressings are dressings. Metaraminol is adults only, in 4.23's own words"
    ],
    "leftOut": [
      {
        "to": "cpg-4-16",
        "why": "The same 120 target as 4.10, which is the commoner pairing; 4.16 links 4.23 on its own list"
      },
      {
        "to": "cpg-4-4",
        "why": "4.4 links 4.23 on its own list; 4.23 never names burns"
      },
      {
        "to": "cpg-4-19",
        "why": "4.23 holds the tourniquet itself"
      },
      {
        "to": "cpg-4-21",
        "why": "4.21 sends severe bleeding here"
      },
      {
        "to": "cpg-4-11",
        "why": "4.23 names splinting only; 4.11 is about the fracture, not the bleeding (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-7-2",
        "why": "Only a child's TXA (RL-AI)"
      },
      {
        "to": "cpg-11-4",
        "why": "4.23 holds its own active warming rule"
      },
      {
        "to": "cpg-1-18",
        "why": "4.23 gives no analgesia, but the pain belongs to injuries 4.23 does not treat (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-12-13",
        "why": "A different fluid loss that 4.23 never names (principle 4)"
      }
    ],
    "cutFirst": [
      "cpg-12-15",
      "cpg-4-2"
    ]
  },
  "cpg-4-9": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-10-2",
        "label": "used-together",
        "reason": "4.9 checks mental status beside the GCS; 10.2 says it is often abnormal with a normal GCS, and holds the check (BATOMI, three-word recall)",
        "words": [
          {
            "in": "cpg-4-9",
            "text": "Assess the patient's mental status"
          },
          {
            "in": "cpg-10-2",
            "text": "many patients with abnormal mental status will have a normal GCS"
          },
          {
            "in": "cpg-10-2",
            "text": "The BATOMI mnemonic provides a useful structure"
          }
        ]
      },
      {
        "to": "cpg-4-2",
        "label": "used-together",
        "reason": "4.9 sends red flags to an ED; 4.2 considers a major trauma hospital for a falling GCS or severe agitation, even if obeying commands",
        "words": [
          {
            "in": "cpg-4-9",
            "text": "The patient should be given a clear recommendation to be transported to an ED"
          },
          {
            "in": "cpg-4-2",
            "text": "Consider transporting patients with a falling GCS or severe agitation to a major trauma hospital, even if they are obeying commands"
          }
        ]
      },
      {
        "to": "cpg-13-3",
        "label": "used-together",
        "reason": "Older patients are more likely to fall after a minor brain injury (4.9); 13.3 adds the falls risk assessment and referral when not transported",
        "words": [
          {
            "in": "cpg-4-9",
            "text": "are at increased risk of falling following a minor brain injury"
          },
          {
            "in": "cpg-13-3",
            "text": "perform a falls risk assessment if the patient is aged greater than or equal to 65 years"
          }
        ]
      },
      {
        "to": "cpg-4-17",
        "label": "used-together",
        "reason": "4.9 never mentions the neck; 4.17 clears it only with a normal level of alertness and no distracting pain",
        "words": [
          {
            "in": "cpg-4-17",
            "text": "A normal level of alertness"
          },
          {
            "in": "cpg-4-17",
            "text": "No pain or other factors that might distract the patient"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "A gap link (RL-AE) resting on clinical knowledge, that a blow to the head can injure the neck; 4.17's risk factors name falls 'particularly if headfirst', not head strikes"
      },
      {
        "to": "cpg-4-10",
        "label": "can-look-like-this",
        "reason": "Obeys commands: 4.9's flags; can't obey commands: 4.10, which presumes severe TBI even when intoxicated, where 4.9 only lowers the threshold",
        "words": [
          {
            "in": "cpg-4-9",
            "text": "patients who can obey commands"
          },
          {
            "in": "cpg-4-10",
            "text": "should be presumed to have severe TBI until proven otherwise"
          },
          {
            "in": "cpg-4-9",
            "text": "The threshold for recommending transport to an ED must be lowered if the patient has alcohol and/or drug intoxication"
          }
        ]
      },
      {
        "to": "cpg-13-6",
        "label": "can-look-like-this",
        "reason": "Headache after a head strike is concussion: 13.6 excludes it, and lists worsening headache after head trauma as a red flag",
        "words": [
          {
            "in": "cpg-4-9",
            "text": "symptoms of concussion such as headache and nausea"
          },
          {
            "in": "cpg-13-6",
            "text": "Do not use this guideline if the headache is thought to be secondary to another underlying cause such as meningitis or concussion"
          },
          {
            "in": "cpg-13-6",
            "text": "Worsening headache following recent trauma to the head"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "4.9 gives no medicines"
    ],
    "leftOut": [
      {
        "to": "cpg-12-9",
        "why": "4.9 holds its own section on the elderly and subdural bleeding (principle 3)"
      },
      {
        "to": "cpg-5-8",
        "why": "A seizure is only a red flag here, sending the patient to an ED"
      },
      {
        "to": "cpg-13-8",
        "why": "4.9 names no syncope (principle 4)"
      },
      {
        "to": "cpg-1-6",
        "why": "4.9 holds its own referral and worsening advice"
      },
      {
        "to": "cpg-7-1",
        "why": "4.9 holds its own note on children"
      },
      {
        "to": "cpg-4-16",
        "why": "4.9 does not name cord injury or neuropraxia"
      }
    ],
    "cutFirst": [
      "cpg-4-17",
      "cpg-13-3"
    ]
  },
  "cpg-4-10": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-9-3",
        "label": "used-together",
        "reason": "4.10 intubates using RSI if indicated; 9.3's indication is a GCS ≤ 10, with fentanyl before ketamine in TBI unless shocked",
        "words": [
          {
            "in": "cpg-4-10",
            "text": "Intubate using RSI if indicated"
          },
          {
            "in": "cpg-9-3",
            "text": "RSI is indicated for a patient with a GCS less than or equal to 10"
          },
          {
            "in": "cpg-9-3",
            "text": "Withhold fentanyl if the above clinical indications are not present, or there are signs of shock"
          }
        ]
      },
      {
        "to": "cpg-5-8",
        "label": "used-together",
        "reason": "Midazolam dose from 5.8, but levetiracetam at once, even if the seizure stops, not after two midazolam doses as in 5.8",
        "words": [
          {
            "in": "cpg-4-10",
            "text": "Administer midazolam using dosing from the 'seizures' guideline"
          },
          {
            "in": "cpg-4-10",
            "text": "Administer levetiracetam, even if seizure activity has ceased with midazolam"
          },
          {
            "in": "cpg-5-8",
            "text": "Administer levetiracetam IV if the seizure continues or recurs after two parenteral doses of midazolam"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "4.10 sends a child's metaraminol, levetiracetam and cefazolin there; 7.2 also holds normal systolic BP by age, the fluid trigger, and the infant GCS",
        "words": [
          {
            "in": "cpg-4-10",
            "text": "See the paediatric drug dose tables for a child"
          },
          {
            "in": "cpg-4-10",
            "text": "less than the normal predicted systolic blood pressure in a child"
          },
          {
            "in": "cpg-7-2",
            "text": "Blood pressure (systolic)"
          },
          {
            "in": "cpg-7-2",
            "text": "Infant Glasgow Coma Scale"
          }
        ]
      },
      {
        "to": "cpg-4-17",
        "label": "used-together",
        "reason": "4.10 never mentions the neck: 4.17 can't clear it without a normal level of alertness, and a firm collar may raise intracranial pressure",
        "words": [
          {
            "in": "cpg-4-17",
            "text": "A normal level of alertness"
          },
          {
            "in": "cpg-4-17",
            "text": "raise intracranial pressure"
          }
        ],
        "closeCall": "A gap link (RL-AE): 4.10 needs neck care it never mentions"
      },
      {
        "to": "cpg-5-3",
        "label": "can-look-like-this",
        "reason": "Hypoglycaemia can mimic severe TBI, so 4.10 measures glucose; 5.3 gives 10% glucose IV, or glucagon IM without IV access",
        "words": [
          {
            "in": "cpg-4-10",
            "text": "Hypoglycaemia can mimic severe TBI"
          },
          {
            "in": "cpg-5-3",
            "text": "100 ml of 10% glucose IV for an adult"
          },
          {
            "in": "cpg-5-3",
            "text": "Administer glucagon if unable to gain IV access"
          }
        ]
      },
      {
        "to": "cpg-4-9",
        "label": "can-look-like-this",
        "reason": "Can't obey commands: 4.10, even if intoxication seems the cause; obeys commands: 4.9's red and orange flags",
        "words": [
          {
            "in": "cpg-4-10",
            "text": "even if it is highly suspected that alcohol or drug intoxication is the cause"
          },
          {
            "in": "cpg-4-9",
            "text": "patients who can obey commands"
          }
        ]
      },
      {
        "to": "cpg-5-1",
        "label": "can-look-like-this",
        "reason": "5.1 names TBI as a cause of agitation; 4.10 sedates only if care is otherwise unsafe, preferring ketamine to 5.1's olanzapine and droperidol",
        "words": [
          {
            "in": "cpg-5-1",
            "text": "Traumatic brain injury"
          },
          {
            "in": "cpg-4-10",
            "text": "Sedation increases the risk of secondary brain injury"
          },
          {
            "in": "cpg-4-10",
            "text": "If sedation is required, the preferred medicine is ketamine"
          }
        ],
        "closeCall": "4.10 holds its own sedation rule (principle 3); kept as a contrast of sedation used differently, as 5.1 lists TBI among its causes"
      },
      {
        "to": "cpg-4-16",
        "label": "similar",
        "reason": "Same saline and metaraminol below 120 systolic; 4.16 protects cord perfusion as 4.10 does cerebral, and adds adrenaline if bradycardic",
        "words": [
          {
            "in": "cpg-4-16",
            "text": "in the same way that cerebral blood flow is dependent on cerebral perfusion pressure following TBI"
          },
          {
            "in": "cpg-4-16",
            "text": "the patient is hypotensive and bradycardic"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-28"
      },
      {
        "page": "cpg-14-31"
      },
      {
        "page": "cpg-14-51"
      },
      {
        "page": "cpg-14-43"
      },
      {
        "name": "Hypertonic sodium chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-49"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notes": [
      "Hypertonic sodium chloride is given 'as per service guidelines' and has no medicine page",
      "Ketamine is a chip as 4.10's preferred sedative; the RSI medicines are left to the 9.3 tile, as in 4.4",
      "Glucose and glucagon treat the mimic, not TBI, so they are left to the 5.3 tile (RL-AK)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-2",
        "why": "4.10 repeats its neurosurgical criteria and hospitals (principle 3)"
      },
      {
        "to": "cpg-9-7",
        "why": "4.10 sends ventilation to an 'intubation and ventilation' section and holds its own 30-35 mmHg target; 9.7 adds PEEP 5 and perfusion over ETCO₂ targets in chest and brain injury, a CCP reference",
        "closeCall": true
      },
      {
        "to": "cpg-4-23",
        "why": "4.10 holds the rule for hypovolaemic shock with severe TBI (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-7-1",
        "why": "Its TBI section adds the child's large head and the motor score; the 7.2 tile carries the infant GCS"
      },
      {
        "to": "cpg-1-12",
        "why": "4.10 holds its own helicopter criteria"
      },
      {
        "to": "cpg-5-6",
        "why": "Names TBI as a differential: the link belongs on 5.6's list"
      }
    ],
    "cutFirst": [
      "cpg-5-1",
      "cpg-4-16"
    ]
  },
  "cpg-4-16": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-4-17",
        "label": "used-together",
        "reason": "4.16 says immobilise; 4.17 places a firm collar for cord signs, and after neuropraxia 4.16 won't clear the neck even if symptoms resolved",
        "words": [
          {
            "in": "cpg-4-16",
            "text": "Ensure the patient is appropriately immobilised"
          },
          {
            "in": "cpg-4-17",
            "text": "Signs or symptoms of spinal cord injury"
          },
          {
            "in": "cpg-4-16",
            "text": "The patient's cervical spine should not be cleared clinically, even though the patient may not have any symptoms"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "4.16 sends a child's metaraminol and adrenaline boluses there; 7.2 also holds normal systolic BP by age, the fluid trigger",
        "words": [
          {
            "in": "cpg-4-16",
            "text": "see the paediatric drug dose tables"
          },
          {
            "in": "cpg-4-16",
            "text": "less than the normal predicted systolic blood pressure in a child"
          },
          {
            "in": "cpg-7-2",
            "text": "Blood pressure (systolic)"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "can-look-like-this",
        "reason": "Neurogenic shock may lack tachycardia; if hypovolaemic shock is possible, go to the closest major trauma hospital, and 4.23 targets 80–90 systolic",
        "words": [
          {
            "in": "cpg-4-16",
            "text": "resulting in an absence of tachycardia despite shock"
          },
          {
            "in": "cpg-4-16",
            "text": "if the patient is deteriorating and it is possible that hypovolaemic shock is present"
          },
          {
            "in": "cpg-4-23",
            "text": "maintain a systolic BP of 80-90 mmHg"
          }
        ]
      },
      {
        "to": "cpg-4-10",
        "label": "similar",
        "reason": "Same saline and metaraminol below 120 systolic, for the same reason (cord perfusion, like cerebral); only 4.16 adds adrenaline",
        "words": [
          {
            "in": "cpg-4-16",
            "text": "in the same way that cerebral blood flow is dependent on cerebral perfusion pressure following TBI"
          },
          {
            "in": "cpg-4-10",
            "text": "less than 120 mmHg in an adult"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-28"
      },
      {
        "page": "cpg-14-3"
      }
    ],
    "notes": [
      "Oxygen is not a chip: 4.16 names it only in a transport criterion ('adequate oxygenation with supplemental oxygen'), never as a treatment (close call, principle 7)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-2",
        "why": "4.2 sends spinal cord injury here; 4.16 holds its SCI-centre destination"
      },
      {
        "to": "cpg-12-1",
        "why": "12.1 is for chronic spinal cord impairment; 4.16 never names autonomic dysreflexia (principle 4)"
      },
      {
        "to": "cpg-3-12",
        "why": "4.16 holds its own adrenaline for hypotension with bradycardia"
      },
      {
        "to": "cpg-1-12",
        "why": "4.16 holds its own helicopter criteria"
      },
      {
        "to": "cpg-1-18",
        "why": "Gives no analgesia, but the pain belongs to injuries 4.16 does not treat (principle 3)",
        "closeCall": true
      }
    ],
    "cutFirst": [
      "cpg-4-10",
      "cpg-7-2"
    ]
  },
  "cpg-4-17": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-4-16",
        "label": "used-together",
        "reason": "Cord signs mean a firm collar and an SCI centre; after neuropraxia, 4.16 won't clear the neck even if symptoms resolved",
        "words": [
          {
            "in": "cpg-4-17",
            "text": "Signs or symptoms of spinal cord injury"
          },
          {
            "in": "cpg-4-16",
            "text": "Transport the patient direct to a spinal cord impairment (SCI) centre"
          },
          {
            "in": "cpg-4-16",
            "text": "The patient's cervical spine should not be cleared clinically, even though the patient may not have any symptoms"
          }
        ]
      },
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "4.17 names no antiemetic; 12.5 gives ondansetron, but droperidol for motion sickness, and none for vomiting with altered consciousness",
        "words": [
          {
            "in": "cpg-4-17",
            "text": "Consider administering an antiemetic if"
          },
          {
            "in": "cpg-12-5",
            "text": "droperidol is the preferred antiemetic in this setting"
          },
          {
            "in": "cpg-12-5",
            "text": "Antiemetics should not usually be administered for vomiting associated with an altered level of consciousness"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      }
    ],
    "notes": [
      "Close call: 4.17 gives 'an antiemetic' without naming one; the chips come from 12.5, whose additional information repeats 4.17's prophylaxis criteria. The other option was an empty row, leaving them to the 12.5 tile",
      "Collars, lanyards and head blocks are devices, not medicines",
      "A short list: 4.17 holds most of its own answers (principle 1)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-10",
        "why": "4.17 holds the warning that a firm collar may raise intracranial pressure; 4.10 never mentions collars (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-4-9",
        "why": "Linked from 4.9's list as a gap link"
      },
      {
        "to": "cpg-11-1",
        "why": "Diving into shallow water is named as a risk factor; 11.1 raises the cervical spine on its own list"
      },
      {
        "to": "cpg-3-14",
        "why": "3.14 holds its own rule: immobilisation not routinely required in arrest"
      },
      {
        "to": "cpg-12-10",
        "why": "4.17 holds its own rule for severe obesity"
      },
      {
        "to": "cpg-12-9",
        "why": "The elderly or frail are named only as a risk factor"
      },
      {
        "to": "cpg-4-2",
        "why": "Hanging: each holds its own rule"
      }
    ],
    "cutFirst": [
      "cpg-12-5"
    ]
  },
  "cpg-4-18": {
    "batch": 4,
    "tiles": [
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "4.18 considers a dissociative dose of ketamine before finger thoracostomy; 1.27 gives 1 mg/kg (max 150 mg) with its preparation checklist",
        "words": [
          {
            "in": "cpg-4-18",
            "text": "Consider administering a dissociative dose of ketamine prior to the procedure"
          },
          {
            "in": "cpg-1-27",
            "text": "1 mg/kg IV up to a maximum of 150 mg"
          }
        ]
      },
      {
        "to": "cpg-4-22",
        "label": "used-together",
        "reason": "In arrest after trauma, 4.22 decompresses both sides whenever chest injury is possible, before compressions",
        "words": [
          {
            "in": "cpg-4-18",
            "text": "If the patient is ventilated or is peri-arrest/in cardiac arrest"
          },
          {
            "in": "cpg-4-22",
            "text": "Perform bilateral finger thoracostomies if chest injury is possible"
          },
          {
            "in": "cpg-4-22",
            "text": "Do not initially perform chest compressions"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "can-look-like-this",
        "reason": "Both cause worsening shock after trauma, often together; neck veins may not distend with severe bleeding, which 4.23 treats with tourniquets and TXA",
        "words": [
          {
            "in": "cpg-4-18",
            "text": "most patients have coexisting bleeding"
          },
          {
            "in": "cpg-4-18",
            "text": "distended jugular veins may not be present if the patient has both tension pneumothorax and severe hypovolaemic shock"
          },
          {
            "in": "cpg-4-23",
            "text": "Administer tranexamic acid IV"
          }
        ],
        "closeCall": "Can look like this (the shock differential) or Used together (coexisting bleeding; 4.23's chest seals)"
      },
      {
        "to": "cpg-2-1",
        "label": "can-look-like-this",
        "reason": "In ventilated asthma, shock is usually dynamic hyperinflation and neck veins are already distended; 2.1 decompresses only on very convincing signs",
        "words": [
          {
            "in": "cpg-4-18",
            "text": "for example COPD, asthma or autoimmune lung disease"
          },
          {
            "in": "cpg-2-1",
            "text": "the cause is usually dynamic hyperinflation rather than tension pneumothorax"
          },
          {
            "in": "cpg-2-1",
            "text": "The jugular veins are already distended because of raised intrathoracic pressure"
          }
        ],
        "closeCall": "2.1 sends tension here, so a link back needs part of the answer to be only in 2.1 (principle 3): how to tell tension from dynamic hyperinflation is"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-23"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-49"
      }
    ],
    "notes": [
      "Oxygen comes only from 1.27's checklist, a sequence left to the 1.27 tile (RL-AK)"
    ],
    "leftOut": [
      {
        "to": "cpg-9-7",
        "why": "9.7's DOPES sends suspected tension here; 4.18 names positive pressure ventilation itself",
        "closeCall": true
      },
      {
        "to": "cpg-3-14",
        "why": "3.14 prefers finger thoracostomy in arrest and sends trauma arrest to 4.22, which is linked"
      },
      {
        "to": "cpg-3-13",
        "why": "Names tension pneumothorax as a look-alike: the link belongs on 3.13's list"
      },
      {
        "to": "cpg-2-5",
        "why": "Says to use NIV with caution if pneumothorax is suspected: the link belongs on 2.5's list"
      },
      {
        "to": "cpg-12-10",
        "why": "Its harder landmarks echo 4.18's own 'particularly if the chest wall is thick'"
      },
      {
        "to": "cpg-7-2",
        "why": "Only a child's cefazolin (RL-AI)"
      },
      {
        "to": "cpg-2-2",
        "why": "COPD is named as a cause, but 2.2 never mentions pneumothorax"
      },
      {
        "to": "cpg-4-2",
        "why": "4.18 states its own major trauma destination"
      }
    ],
    "cutFirst": [
      "cpg-2-1",
      "cpg-1-27"
    ]
  },
  "cpg-5-3": {
    "batch": 5,
    "tiles": [
      {
        "to": "cpg-7-3",
        "label": "used-together",
        "reason": "5.3 sends a newborn there: hypoglycaemic only below 2.5 mmol/litre, gel first, and 10 ml of 10% glucose IV only if no rise after 20 minutes",
        "words": [
          {
            "in": "cpg-5-3",
            "text": "See the 'neonatal resuscitation' guideline if the patient is a newborn baby"
          },
          {
            "in": "cpg-7-3",
            "text": "a neonate is not hypoglycaemic unless the glucose concentration is less than 2.5 mmol/litre"
          },
          {
            "in": "cpg-7-3",
            "text": "Administer 10 ml of 10% glucose IV if the blood glucose concentration does not rise 20 minutes after oral glucose"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "5.3 names severe sepsis as a cause, mainly in young children, where glucagon won't work; 6.2 holds the fluids, and clinical advice on antibiotics under 12",
        "words": [
          {
            "in": "cpg-5-3",
            "text": "severe sepsis (particularly in young children)"
          },
          {
            "in": "cpg-5-3",
            "text": "Glucagon will be ineffective if the patient has depleted glycogen stores"
          },
          {
            "in": "cpg-6-2",
            "text": "Seek clinical advice regarding antibiotic administration if the patient is aged less than 12 years and is very unwell"
          }
        ],
        "closeCall": "5.3 names sepsis as a cause but does not send it on; 6.3 is the sepsis guideline that names hypoglycaemia, but it covers meningococcal septicaemia only, and 6.2 sends that on"
      },
      {
        "to": "cpg-5-5",
        "label": "used-together",
        "reason": "5.3 makes overdose of insulin or oral hypoglycaemics a red flag; 5.5 holds poisoning's referral: ED if the dose may be harmful, 1.4 if an attempt declines",
        "words": [
          {
            "in": "cpg-5-3",
            "text": "Overdose (including accidental) of insulin or oral hypoglycaemics"
          },
          {
            "in": "cpg-5-5",
            "text": "the medicine/dose taken is potentially harmful"
          },
          {
            "in": "cpg-5-5",
            "text": "See the 'patient capacity' guideline for more information if the poisoning is a suicide attempt"
          }
        ],
        "closeCall": "The mirror of 5.5's agreed 5.3 tile; 5.5 says nothing about hypoglycaemic medicines, so the tile rests on its general referral rules"
      },
      {
        "to": "cpg-12-16",
        "label": "used-together",
        "reason": "5.3 never mentions it: adrenal crisis causes hypoglycaemia and needs hydrocortisone (12.16), and glucagon may fail in adrenal insufficiency (14.15)",
        "words": [
          {
            "in": "cpg-12-16",
            "text": "Adrenal crisis is a life-threatening form of adrenal insufficiency, leading to shock and/or hypoglycaemia"
          },
          {
            "in": "cpg-12-16",
            "text": "Hydrocortisone is the primary treatment"
          },
          {
            "in": "cpg-14-15",
            "text": "Is suffering from adrenal insufficiency"
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE): 5.3 holds the glucose, but only 12.16 holds the hydrocortisone, and the glucagon caveat is on its page, not in 5.3"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-16"
      },
      {
        "name": "10% Glucose",
        "noPage": true
      },
      {
        "page": "cpg-14-15"
      }
    ],
    "notes": [
      "The Glucose Gel chip stands for 5.3's oral glucose (10-20 g PO): 5.3 accepts any simple carbohydrate (tablets, gel, sugar, juice), and 14.16 is the only oral glucose page. Close call: a 'Glucose PO' chip with no medicine page is the alternative",
      "Glucagon stays a chip although 5.3 says it is ineffective with depleted glycogen and is not repeated: it is given, and 'will not be harmful' (principle 7)",
      "5.2 Hyperglycaemia is left out (close call): the classic pairing, and 1.17 and 5.1 name them together, but neither guideline names the other, so principle 4's named differential is missing; owner may prefer a Can look like this tile both ways"
    ],
    "leftOut": [
      {
        "to": "cpg-5-2",
        "why": "Neither names the other as a differential, and they share no treatment (principle 4); see notes",
        "closeCall": true
      },
      {
        "to": "cpg-5-6",
        "why": "Sends alcohol hypoglycaemia here; its one-dose-of-10%-glucose non-transport rule belongs on 5.6's list (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-6-3",
        "why": "Names hypoglycaemia as common in meningococcal septicaemia, but 6.2 covers sepsis and sends meningococcal on; the link belongs on 6.3"
      },
      {
        "to": "cpg-7-2",
        "why": "5.3 states its own child doses (2 ml/kg of 10% glucose, 0.5 mg glucagon) and does not send you there"
      },
      {
        "to": "cpg-1-17",
        "why": "Its glucose check is general; 5.3 holds its own measuring rules (capillary blood, not the patient's meter)"
      },
      {
        "to": "cpg-5-8",
        "why": "Sends hypoglycaemia here (\"treat accordingly\"); the link belongs on 5.8"
      },
      {
        "to": "cpg-4-10",
        "why": "Names hypoglycaemia as a TBI mimic; the contrast belongs on 4.10"
      },
      {
        "to": "cpg-12-6",
        "why": "Names hypoglycaemia as a stroke mimic; the contrast belongs on 12.6"
      },
      {
        "to": "cpg-11-3",
        "why": "Names hypoglycaemia in severe hyperthermia; belongs on 11.3"
      },
      {
        "to": "cpg-1-12",
        "why": "5.3 holds its own helicopter criterion"
      }
    ],
    "cutFirst": [
      "cpg-12-16",
      "cpg-5-5"
    ]
  },
  "cpg-5-2": {
    "batch": 5,
    "tiles": [
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "Diabetes raises the risk of infection (5.2, and a sepsis risk factor in 6.2); 6.2 gives 1-2 litres, but hyperglycaemic hypovolaemia avoids rapid boluses",
        "words": [
          {
            "in": "cpg-5-2",
            "text": "increased risk of developing infection"
          },
          {
            "in": "cpg-6-2",
            "text": "1-2 litres for an adult"
          },
          {
            "in": "cpg-5-2",
            "text": "Rapid boluses of IV fluid are avoided if the cause of hypovolaemia is hyperglycaemia, unless the patient has severe shock"
          }
        ],
        "closeCall": "Rests on 5.2's \"patients with diabetes who are unwell\" note; the fluid difference is the point, so it could also be a Can look like this tile"
      },
      {
        "to": "cpg-3-17",
        "label": "used-together",
        "reason": "5.2 warns of electrolyte disorders; 3.17 names very severe DKA as a cause, treated by its ECG changes: salbutamol, then calcium and bicarbonate",
        "words": [
          {
            "in": "cpg-5-2",
            "text": "metabolic or electrolyte disorders"
          },
          {
            "in": "cpg-3-17",
            "text": "Very severe diabetic ketoacidosis"
          },
          {
            "in": "cpg-3-17",
            "text": "Determine the severity of ECG changes"
          }
        ],
        "closeCall": "5.2 does not name hyperkalaemia; 3.17 names DKA. Kept because hyperkalaemia is a lethal complication of DKA and only 3.17 holds its care; 3.17 is for 12 years and over"
      },
      {
        "to": "cpg-3-2",
        "label": "used-together",
        "reason": "Unwell patients with diabetes risk silent ischaemia (5.2); 3.2 diagnoses it only from 12 lead ECG signs, and may give GTN",
        "words": [
          {
            "in": "cpg-5-2",
            "text": "silent myocardial ischaemia"
          },
          {
            "in": "cpg-3-2",
            "text": "Patients who are elderly or have diabetes are particularly at risk of this because they may have autonomic neuropathy"
          },
          {
            "in": "cpg-3-2",
            "text": "there must be signs of myocardial ischaemia on the 12 lead ECG"
          }
        ]
      },
      {
        "to": "cpg-12-13",
        "label": "can-look-like-this",
        "reason": "Vomiting and hypovolaemia in both; 12.13 sends hyperglycaemic fluid loss here, and only 12.13 may leave a patient at home after a litre",
        "words": [
          {
            "in": "cpg-5-2",
            "text": "reduced oral intake and vomiting"
          },
          {
            "in": "cpg-12-13",
            "text": "See the 'hyperglycaemia' guideline if the fluid loss is associated with a hyperglycaemic state"
          },
          {
            "in": "cpg-12-13",
            "text": "A maximum of one litre of 0.9% sodium chloride is administered for an adult"
          },
          {
            "in": "cpg-5-2",
            "text": "The patient must be given a clear recommendation to be transported to an ED by ambulance if DKA or HHNS is suspected"
          }
        ],
        "closeCall": "12.13 sends this boundary here, and 5.2 names vomiting, not gastroenteritis; kept as the contrast that prevents DKA being treated as a gastro bug (principle 4, as 3.8 on 3.14)"
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "Insulin",
        "noPage": true,
        "reason": "no role out of hospital: rapid falls in glucose risk causing cerebral oedema",
        "words": [
          {
            "in": "cpg-5-2",
            "text": "There is no role for out-of-hospital administration of insulin because rapid falls in glucose risk causing cerebral oedema"
          }
        ]
      }
    ],
    "notes": [
      "0.9% sodium chloride's \"no rapid boluses unless severe shock\" is withhold-unless, so it stays a chip; the 6.2 tile names the difference (principle 7)",
      "Insulin has no medicine page; its line is marked noPage. 1.3 uses insulin as its example of a medicine outside the CPGs, given only on the on-call doctor's instruction; left to 1.3",
      "5.2 holds its own rules that matter most (do not coach the breathing down; euglycaemic DKA with SGLT2 inhibitors; children most at risk of cerebral oedema), so no tile is needed for them"
    ],
    "leftOut": [
      {
        "to": "cpg-5-3",
        "why": "Neither names the other as a differential, and they share no treatment (principle 4); the owner may prefer a Can look like this tile both ways",
        "closeCall": true
      },
      {
        "to": "cpg-13-2",
        "why": "5.2 names non-specific abdominal pain, but 13.2 never names DKA and gives no treatment (principle 4)"
      },
      {
        "to": "cpg-1-3",
        "why": "Uses insulin only as an example (principle 1)"
      },
      {
        "to": "cpg-7-2",
        "why": "5.2 states its own child fluid dose"
      },
      {
        "to": "cpg-1-17",
        "why": "Its glucose check is general; 5.2 holds its ketone measurement"
      },
      {
        "to": "cpg-12-16",
        "why": "Another metabolic emergency with fluids, but no shared process or named confusion (principle 5)"
      }
    ],
    "cutFirst": [
      "cpg-3-2",
      "cpg-3-17"
    ]
  },
  "cpg-5-4": {
    "batch": 5,
    "tiles": [
      {
        "to": "cpg-2-1",
        "label": "used-together",
        "reason": "5.4's nebulised bronchodilators come from 2.1, whose \"Other causes of bronchospasm\" says they rarely help after toxic gas and usually withholds adrenaline and steroids",
        "words": [
          {
            "in": "cpg-5-4",
            "text": "Administer nebulised bronchodilators if clinical signs of bronchospasm are prominent"
          },
          {
            "in": "cpg-2-1",
            "text": "bronchospasm resulting from smoke inhalation, toxic gas inhalation"
          },
          {
            "in": "cpg-2-1",
            "text": "usually withholding adrenaline and steroids"
          }
        ]
      },
      {
        "to": "cpg-10-3",
        "label": "used-together",
        "reason": "5.4 sends a suicide attempt there (CO often is one); 10.3 judges the threat to life, and a life-threatening attempt can't be declined",
        "words": [
          {
            "in": "cpg-5-4",
            "text": "CO poisoning may occur as a suicide attempt"
          },
          {
            "in": "cpg-5-4",
            "text": "See the 'attempted suicide' and 'non-suicidal self-harm' guidelines"
          },
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this, even if they have capacity"
          }
        ]
      },
      {
        "to": "cpg-4-4",
        "label": "used-together",
        "reason": "Smoke is in 5.4's scope, but only 4.4 holds airway burns: burns inside the mouth or nose, lost nasal hair, stridor, voice change, and a CCP",
        "words": [
          {
            "in": "cpg-5-4",
            "text": "gases, solvents, smoke and/or fumes"
          },
          {
            "in": "cpg-4-4",
            "text": "Burn involving the inside of the mouth or nose"
          },
          {
            "in": "cpg-4-4",
            "text": "Backup from a CCP or should be requested if the patient has airway burns"
          }
        ],
        "closeCall": "4.4 sends smoke's CO here, so this is partly a link back; kept as a gap link (principle 3, RL-AE) because 5.4 never mentions airway burns"
      },
      {
        "to": "cpg-1-11",
        "label": "used-together",
        "reason": "5.4 starts with scene safety; 1.11's HAZMAT section: suspect it when responders get symptoms, and do not approach three or more casualties",
        "words": [
          {
            "in": "cpg-5-4",
            "text": "Ensure scene safety"
          },
          {
            "in": "cpg-1-11",
            "text": "Unexplained symptoms in responding personnel such as chest pain, respiratory distress or headache"
          },
          {
            "in": "cpg-1-11",
            "text": "Three or more casualties: Do not approach"
          }
        ],
        "closeCall": "Rare but high-stakes (principle 2); 5.4 names HAZMAT only for H₂S, and 1.11 is mostly about major incidents"
      },
      {
        "to": "cpg-5-7",
        "label": "similar",
        "reason": "H₂S acts like cyanide, at a mitochondrial level; 5.7 holds the cyanide kits 5.4 says to use (hydroxocobalamin, amyl nitrite, thiosulfate) and the same three-minute shower",
        "words": [
          {
            "in": "cpg-5-4",
            "text": "H₂S impairs oxygen utilisation at a mitochondrial level"
          },
          {
            "in": "cpg-5-4",
            "text": "if a cyanide antidote kit is immediately available, the contents should be administered"
          },
          {
            "in": "cpg-5-7",
            "text": "Cyanide antidotes include hydroxocobalamin, amyl nitrite and sodium thiosulfate"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "page": "cpg-14-42"
      },
      {
        "page": "cpg-14-22"
      },
      {
        "name": "Cyanide antidotes (the kit's contents)",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-27",
        "reason": "after smoke inhalation: bronchospasm following inhalational injury is not usually responsive to bronchodilators, and magnesium and steroids are not given (4.4's words)",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "Bronchospasm following inhalational injury is not usually responsive to bronchodilators"
          },
          {
            "in": "cpg-4-4",
            "text": "do not administer magnesium or steroids"
          }
        ],
        "closeCall": "RL-AJ (4.4 sends smoke's CO here), but 4.4's words cover smoke only; for other toxic gases the 2.1 tile carries 2.1's softer \"usually withholding adrenaline and steroids\""
      },
      {
        "medicine": "cpg-14-38",
        "reason": "as Magnesium Sulphate",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "do not administer magnesium or steroids"
          }
        ]
      },
      {
        "medicine": "cpg-14-20",
        "reason": "as Magnesium Sulphate",
        "words": [
          {
            "in": "cpg-4-4",
            "text": "do not administer magnesium or steroids"
          }
        ]
      }
    ],
    "notes": [
      "Salbutamol and ipratropium stand for 5.4's \"nebulised bronchodilators\", as on 4.4's row; both pages list smoke inhalation",
      "Cyanide antidotes are a no-page chip because 5.4 gives the kit's contents for H₂S; 5.7 names them. Close call: they could be left to the 5.7 tile instead",
      "Oxygen is a chip: a reservoir mask at 10 L/min for CO, high flow for H₂S"
    ],
    "leftOut": [
      {
        "to": "cpg-1-16",
        "why": "Sends smoke inhalation here, and its CO pulse oximetry warning repeats 5.4's; the link belongs on 1.16"
      },
      {
        "to": "cpg-10-4",
        "why": "Sends poisoning back to 10.3 (as from 5.5)"
      },
      {
        "to": "cpg-4-20",
        "why": "Chlorine's mucous membrane irritation is flushed in a shower and settles in 1-2 hours; 4.20's chemical eye care is for burns",
        "closeCall": true
      },
      {
        "to": "cpg-13-6",
        "why": "Headache is the first CO symptom, but 13.6 never names CO and 5.4 names no headache differential (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-3-6",
        "why": "Chlorine can cause pulmonary oedema, but 5.4 gives it no treatment and names no confusion; 3.6's care is for cardiogenic oedema (principle 4)"
      },
      {
        "to": "cpg-3-14",
        "why": "5.4 holds the one arrest rule that differs (H₂S arrest is almost certainly fatal; no prolonged resuscitation)"
      },
      {
        "to": "cpg-5-5",
        "why": "Same layout, different poisons; 5.7 is the closer Similar (principle 5)"
      },
      {
        "to": "cpg-1-4",
        "why": "5.4 does not send there; 10.3 holds the rule for attempts"
      }
    ],
    "cutFirst": [
      "cpg-1-11",
      "cpg-4-4"
    ]
  },
  "cpg-5-6": {
    "batch": 5,
    "tiles": [
      {
        "to": "cpg-5-5",
        "label": "used-together",
        "reason": "5.6 never names it: MDMA and amphetamines can cause serotonin syndrome, treated in 5.5: cool above 39°C, low-dose midazolam, no ondansetron",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "Examples include SSRIs, MDMA, amphetamines, antidepressants and tramadol"
          },
          {
            "in": "cpg-5-5",
            "text": "Commence cooling and administer 0.9% sodium chloride IV if the temperature is greater than 39°C"
          },
          {
            "in": "cpg-5-5",
            "text": "Treat agitation using low dose midazolam"
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE), replacing the Similar tile 5.5 gives 5.6: from here the serotonin syndrome care is what 5.6 lacks"
      },
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "Alcohol can cause hypoglycaemia, especially in the young; 5.6 allows one dose of 10% glucose, then 5.3's non-transport criteria (a competent adult for four hours)",
        "words": [
          {
            "in": "cpg-5-6",
            "text": "Alcohol impairs gluconeogenesis and may occasionally cause hypoglycaemia, particularly in children and adolescents"
          },
          {
            "in": "cpg-5-6",
            "text": "provided only one dose of 10% glucose is required and the non-transport criteria within the 'hypoglycaemia' guideline are followed"
          },
          {
            "in": "cpg-5-3",
            "text": "A competent adult can stay with the patient for the next four hours"
          }
        ]
      },
      {
        "to": "cpg-5-8",
        "label": "used-together",
        "reason": "Seizures after drugs, especially synthetics, are common and 5.6 gives no anticonvulsant: 5.8's midazolam if generalised for over five minutes",
        "words": [
          {
            "in": "cpg-5-6",
            "text": "Seizures following recreational drug use are common, particularly with synthetics"
          },
          {
            "in": "cpg-5-8",
            "text": "Administer midazolam if the seizure is generalised and continues for longer than five minutes"
          }
        ]
      },
      {
        "to": "cpg-5-1",
        "label": "used-together",
        "reason": "Amphetamines and cathinones can cause severe disturbed behaviour; 5.1 grades the risk and sedates, ketamine if severe, since uncontrolled agitation can cause arrest",
        "words": [
          {
            "in": "cpg-5-6",
            "text": "Amphetamines and methamphetamine may cause severe hypertension, tachycardia and disturbed behaviour"
          },
          {
            "in": "cpg-5-1",
            "text": "Acute alcohol and drug intoxication"
          },
          {
            "in": "cpg-5-1",
            "text": "Uncontrolled severe agitation carries a risk of precipitating cardiac arrest"
          }
        ]
      },
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "5.6 gives antiemetics at events; 12.5 holds them: not usually with an altered level of consciousness, and low-dose droperidol for cannabinoid hyperemesis",
        "words": [
          {
            "in": "cpg-5-6",
            "text": "Antiemetics for nausea and/or vomiting"
          },
          {
            "in": "cpg-12-5",
            "text": "Antiemetics should not usually be administered for vomiting associated with an altered level of consciousness"
          },
          {
            "in": "cpg-12-5",
            "text": "The patient has cannabinoid hyperemesis syndrome"
          }
        ]
      },
      {
        "to": "cpg-11-3",
        "label": "used-together",
        "reason": "MDMA can cause hyperthermia; 11.3, which names poisoning, holds how to cool above 40°C",
        "words": [
          {
            "in": "cpg-5-6",
            "text": "MDMA may cause an altered level of consciousness, seizures and hyperthermia"
          },
          {
            "in": "cpg-11-3",
            "text": "If the patient is febrile due to another cause (for example sepsis or poisoning)"
          },
          {
            "in": "cpg-11-3",
            "text": "utilise the cooling principles within this guideline if their temperature is greater than 40°C"
          }
        ],
        "closeCall": "The 5.5 tile already sends MDMA's serotonin syndrome to cooling above 39°C; 11.3 adds the method (the 39/40°C difference is already under Later, RL-AL)"
      },
      {
        "to": "cpg-4-10",
        "label": "can-look-like-this",
        "reason": "5.6's non-transport needs no sign of TBI; after trauma, 4.10 presumes severe TBI in an intoxicated patient who can't obey commands",
        "words": [
          {
            "in": "cpg-5-6",
            "text": "There is no history, signs or symptoms of acute traumatic brain injury"
          },
          {
            "in": "cpg-4-10",
            "text": "A patient with alcohol or drug intoxication who cannot obey commands following trauma should be presumed to have severe TBI until proven otherwise"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-33"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "name": "10% Glucose",
        "noPage": true
      },
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-35",
        "reason": "if serotonin syndrome is suspected (MDMA, amphetamines): it may worsen serotonin syndrome (5.5's words; a contraindication on 14.35)",
        "words": [
          {
            "in": "cpg-14-35",
            "text": "Suspected serotonin syndrome"
          },
          {
            "in": "cpg-5-5",
            "text": "Nausea and/or vomiting must not be treated with ondansetron as this may worsen serotonin syndrome"
          }
        ],
        "closeCall": "RL-AO allows a chip a line where its own page contradicts the guideline for a situation it names; 5.6 names MDMA and gives antiemetics, but never names serotonin syndrome"
      }
    ],
    "notes": [
      "Ondansetron and droperidol stand for 5.6's \"antiemetics\" (12.5's two); close call, as for 5.7's antiemetic",
      "Naloxone stays a chip although given only when opiate poisoning is strongly suspected; 0.9% sodium chloride stays although \"not indicated\" for alcohol alone unless hypovolaemic (withhold-unless, principle 7)",
      "5.6 is a hub: its care is supportive, so most tiles are where its named drugs' complications are treated"
    ],
    "leftOut": [
      {
        "to": "cpg-4-9",
        "why": "Lowers the transport threshold with intoxication, but 4.10 holds the stronger rule (presume severe TBI); one tile covers it",
        "closeCall": true
      },
      {
        "to": "cpg-10-3",
        "why": "5.6 states its one rule (no mental health assessment unless an attempt) and does not send there"
      },
      {
        "to": "cpg-1-4",
        "why": "5.6 holds its own non-transport and police criteria; 1.4's intoxication rule is reached from 5.5 and 5.7"
      },
      {
        "to": "cpg-11-4",
        "why": "Names intoxication as contributing to hypothermia; belongs on 11.4"
      },
      {
        "to": "cpg-3-2",
        "why": "Cocaine coronary spasm is named in a list of drug effects only; 3.2 never mentions cocaine (principle 1)"
      },
      {
        "to": "cpg-3-14",
        "why": "Synthetics can cause arrest, but 3.14 holds no recreational-drug arrest care (its opiate rule is from 5.5)"
      },
      {
        "to": "cpg-7-2",
        "why": "Only a child's naloxone (as from 5.5, RL-AI)"
      }
    ],
    "cutFirst": [
      "cpg-11-3",
      "cpg-12-5"
    ]
  },
  "cpg-5-7": {
    "batch": 5,
    "tiles": [
      {
        "to": "cpg-10-3",
        "label": "used-together",
        "reason": "5.7 sends you there; 10.3 judges a poisoning's threat to life (dose, timing, Toxinz), and a life-threatening attempt can't be declined",
        "words": [
          {
            "in": "cpg-5-7",
            "text": "See the 'attempted suicide' and 'non-suicidal self-harm' guidelines for more information"
          },
          {
            "in": "cpg-10-3",
            "text": "Information from the Toxinz website"
          },
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this, even if they have capacity"
          }
        ]
      },
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "5.7 sends a declining suicide attempt there: intoxication alone doesn't remove capacity, and suicidal intent isn't counted",
        "words": [
          {
            "in": "cpg-5-7",
            "text": "See the 'patient capacity' guideline for more information if the poisoning is a suicide attempt and the patient declines the recommendation"
          },
          {
            "in": "cpg-1-4",
            "text": "by itself does not prevent the patient from having capacity"
          },
          {
            "in": "cpg-1-4",
            "text": "Suicidal intent is not taken into account when assessing capacity"
          }
        ]
      },
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "5.7 has a low threshold for an antiemetic after acid or alkali, but names none; 12.5 holds them: 8 mg ondansetron IV, then 0.625 mg droperidol",
        "words": [
          {
            "in": "cpg-5-7",
            "text": "Have a low threshold for administering an antiemetic"
          },
          {
            "in": "cpg-12-5",
            "text": "Administer 8 mg of ondansetron IV once for an adult"
          },
          {
            "in": "cpg-12-5",
            "text": "Consider administering 0.625 mg droperidol IV/IM"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "can-look-like-this",
        "reason": "Same atropine: 3.12 gives 0.6 mg for slow rates with compromise, and sends secondary bradycardia away; organophosphates get 1.2 mg every five minutes, escalating",
        "words": [
          {
            "in": "cpg-3-12",
            "text": "Consider administering 0.6 mg of atropine IV"
          },
          {
            "in": "cpg-3-12",
            "text": "Refer to the relevant guideline if the bradycardia is suspected to be secondary to another clinical condition"
          },
          {
            "in": "cpg-5-7",
            "text": "Administer 1.2 mg atropine IV"
          },
          {
            "in": "cpg-5-7",
            "text": "Repeated and escalating doses may be required"
          }
        ]
      },
      {
        "to": "cpg-5-4",
        "label": "similar",
        "reason": "Cyanide acts like 5.4's H₂S, at a mitochondrial level, with the same antidote kits and three-minute shower; but H₂S endangers crews: do not enter",
        "words": [
          {
            "in": "cpg-5-7",
            "text": "Cyanide impairs oxygen utilisation at a mitochondrial level"
          },
          {
            "in": "cpg-5-4",
            "text": "of approximately three minutes' duration"
          },
          {
            "in": "cpg-5-4",
            "text": "Do not enter the enclosed space"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-7"
      },
      {
        "name": "Cyanide antidotes (the kit's contents)",
        "noPage": true
      },
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      }
    ],
    "notes": [
      "Ondansetron and droperidol stand for 5.7's \"antiemetic\" (12.5's two, given through the 12.5 tile). Close call: they treat the caustic ingestion's vomiting, so they count under RL-AK, but 5.7 names neither",
      "Cyanide antidotes (hydroxocobalamin, amyl nitrite, sodium thiosulfate) are one no-page chip: 5.7 gives the kit as a whole",
      "Methylene blue, the nitrite antidote, is given in ED, not by ambulance, so it is not a chip; inducing vomiting is not a medicine, so 5.7's \"Do not induce vomiting\" gets no line",
      "3.12's contrast is the one-medicine-two-uses kind (RL-AN), except that 5.7 does not itself tell them apart; 14.7's page holds both (0.6 mg, and escalating doses for organophosphates)"
    ],
    "leftOut": [
      {
        "to": "cpg-5-1",
        "why": "5.7 sends agitation there, but names nothing that changes 5.1's care (unlike 5.5's serotonin syndrome), and its Backup says when (RL-AK, RL-AA)",
        "closeCall": true
      },
      {
        "to": "cpg-10-4",
        "why": "Sends poisoning back to 10.3 (as from 5.5)"
      },
      {
        "to": "cpg-2-1",
        "why": "Organophosphate wheeze resolves with atropine, not 2.1's bronchodilators, but neither guideline says so (clinical knowledge only, principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-3-14",
        "why": "5.7 holds the one arrest rule that differs (nitrite arrest under 10 minutes from ED: transport with CPR for the antidote); 3.14 holds nothing on these poisons"
      },
      {
        "to": "cpg-1-23",
        "why": "Nitrite poisoning needs early notification, but 1.23's method is general (principle 1)"
      },
      {
        "to": "cpg-2-3",
        "why": "5.7 is for swallowed objects, not inhaled ones, and names no airway obstruction"
      },
      {
        "to": "cpg-4-4",
        "why": "House-fire cyanide is named, but nothing changes at a house fire without a kit (as on 4.4's list)"
      },
      {
        "to": "cpg-5-5",
        "why": "Same layout, different poisons; 5.4 is the closer Similar (principle 5)"
      },
      {
        "to": "cpg-1-16",
        "why": "Its nitrite pulse oximetry warning adds little to 5.7's \"often unresponsive to supplemental oxygen\""
      }
    ],
    "cutFirst": [
      "cpg-12-5",
      "cpg-1-4"
    ]
  },
  "cpg-5-1": {
    "batch": 5,
    "tiles": [
      {
        "to": "cpg-5-5",
        "label": "used-together",
        "reason": "5.1 names overdose and serotonin syndrome as causes; in serotonin syndrome 5.5 uses low-dose midazolam and avoids high-dose droperidol",
        "words": [
          {
            "in": "cpg-5-1",
            "text": "including drug overdose and serotonin syndrome"
          },
          {
            "in": "cpg-5-5",
            "text": "Treat agitation using low dose midazolam"
          },
          {
            "in": "cpg-5-5",
            "text": "avoid high dose droperidol as this may worsen serotonin syndrome"
          }
        ]
      },
      {
        "to": "cpg-12-9",
        "label": "used-together",
        "reason": "5.1 names dementia and keeps ketamine as a last resort; 12.9 avoids sedation where safe (higher mortality) and looks for pain or sepsis first",
        "words": [
          {
            "in": "cpg-5-1",
            "text": "Ketamine should not be administered to patients with dementia unless all other options have been exhausted"
          },
          {
            "in": "cpg-12-9",
            "text": "Avoid sedation whenever it is feasible and safe to do so"
          },
          {
            "in": "cpg-12-9",
            "text": "is associated with an increased risk of mortality"
          },
          {
            "in": "cpg-12-9",
            "text": "Assessing for a treatable underlying cause, for example sepsis"
          }
        ]
      },
      {
        "to": "cpg-1-24",
        "label": "used-together",
        "reason": "5.1 sedates and restrains without consent but never says when that is lawful; 1.24 holds it: best interest if no capacity, and every sedation and restraint documented",
        "words": [
          {
            "in": "cpg-1-24",
            "text": "Administer sedation only if required to ensure the safety of the patient or personnel"
          },
          {
            "in": "cpg-1-24",
            "text": "treatment and/or transport may occur if personnel believe this is clearly in the best interest of the patient"
          },
          {
            "in": "cpg-1-24",
            "text": "Any sedation and/or restraint provided"
          }
        ],
        "closeCall": "1.24 sends sedation and restraint here, so this is partly a link back; kept as a gap link (principle 3, RL-AE) because 5.1 holds the police's legal limits but not the crew's"
      },
      {
        "to": "cpg-4-10",
        "label": "can-look-like-this",
        "reason": "TBI is a cause 5.1 names: 4.10 avoids sedation unless care can't be given safely, and then prefers ketamine, not 5.1's olanzapine first",
        "words": [
          {
            "in": "cpg-5-1",
            "text": "Traumatic brain injury"
          },
          {
            "in": "cpg-4-10",
            "text": "Sedation increases the risk of secondary brain injury and must be avoided unless"
          },
          {
            "in": "cpg-4-10",
            "text": "If sedation is required, the preferred medicine is ketamine"
          }
        ]
      },
      {
        "to": "cpg-5-3",
        "label": "can-look-like-this",
        "reason": "Hypoglycaemia is a cause 5.1 names that glucose, not sedation, corrects; 5.3 gives IV glucose when the patient cannot swallow safely",
        "words": [
          {
            "in": "cpg-5-1",
            "text": "Hypoglycaemia or hyperglycaemia"
          },
          {
            "in": "cpg-5-3",
            "text": "Administer glucose IV if the patient has a significantly altered level of consciousness or cannot swallow safely"
          }
        ]
      },
      {
        "to": "cpg-1-27",
        "label": "similar",
        "reason": "Same dissociating ketamine, 1 mg/kg IV (max 150 mg); 5.1 repeats it every five minutes, 1.27 only once, halving doses if a caution is present",
        "words": [
          {
            "in": "cpg-5-1",
            "text": "1 mg/kg of ketamine IV (up to a maximum of 150 mg) every five minutes as required"
          },
          {
            "in": "cpg-1-27",
            "text": "1 mg/kg IV up to a maximum of 150 mg. This may be repeated once"
          },
          {
            "in": "cpg-1-27",
            "text": "Halve all doses if a caution is present"
          }
        ],
        "closeCall": "1.27 sends agitation here, and 5.1 never names 1.27; kept as Similar (shared process: dissociation, principle 5) rather than a link back. RL-AN's contrast needs the guideline itself to tell the uses apart, which 5.1 does not"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-34"
      },
      {
        "page": "cpg-14-11"
      },
      {
        "page": "cpg-14-31"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-34",
        "reason": "after poisoning with an antipsychotic such as quetiapine, risperidone or olanzapine (a contraindication on its own page, 14.34, which gives no reason)",
        "words": [
          {
            "in": "cpg-14-34",
            "text": "Poisoning with an antipsychotic, for example quetiapine, risperidone or olanzapine"
          },
          {
            "in": "cpg-5-1",
            "text": "including drug overdose"
          }
        ]
      },
      {
        "medicine": "cpg-14-11",
        "reason": "high-dose droperidol in serotonin syndrome: it may worsen serotonin syndrome (5.5's words)",
        "words": [
          {
            "in": "cpg-5-5",
            "text": "avoid high dose droperidol as this may worsen serotonin syndrome"
          }
        ]
      }
    ],
    "notes": [
      "Both lines follow RL-AO: 5.1 sends overdose and serotonin syndrome to \"the relevant CPG\", and olanzapine's page contradicts 5.1's first step for an overdose it names. They mirror 5.5's agreed lines",
      "Ketamine's \"not in dementia unless all other options have been exhausted\" is withhold-unless, so it stays a chip; the 12.9 tile carries it",
      "5.1 lists nine causes; tiles go to the four whose guideline changes the sedation or replaces it (5.5, 12.9, 4.10, 5.3)"
    ],
    "leftOut": [
      {
        "to": "cpg-5-6",
        "why": "Intoxication is a cause 5.1 names, but 5.6's care is supportive and its police section repeats 5.1's",
        "closeCall": true
      },
      {
        "to": "cpg-6-2",
        "why": "Sepsis is a named cause and 6.2 says it may present as agitation, but its care does not change the sedation (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-5-8",
        "why": "Epilepsy is a named cause; 5.8's postictal agitation passes, and its capacity rule adds little here"
      },
      {
        "to": "cpg-5-2",
        "why": "Named with hypoglycaemia, but 5.2's fluids don't change the sedation; 5.3 is the tile"
      },
      {
        "to": "cpg-10-1",
        "why": "Acute psychosis is a named cause, but 10.1 holds no sedation of its own"
      },
      {
        "to": "cpg-1-4",
        "why": "Covered by 1.24, which reads with it"
      },
      {
        "to": "cpg-3-14",
        "why": "5.1 states the rule that matters (uncontrolled agitation risks arrest)"
      },
      {
        "to": "cpg-7-2",
        "why": "5.1 is for 12 years and over; under 12, seek clinical advice"
      }
    ],
    "cutFirst": [
      "cpg-1-24",
      "cpg-1-27"
    ]
  },
  "cpg-5-8": {
    "batch": 5,
    "tiles": [
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "5.8 starts with glucose and \"treat accordingly\"; 5.3 holds how: glucose PO or 10% IV, or glucagon IM if there's no IV access",
        "words": [
          {
            "in": "cpg-5-8",
            "text": "Measure the blood glucose concentration and treat accordingly"
          },
          {
            "in": "cpg-5-3",
            "text": "Administer glucagon if unable to gain IV access"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "5.8 sends you there for a child's midazolam IV and IM (the seizure rows) and levetiracetam",
        "words": [
          {
            "in": "cpg-5-8",
            "text": "See the paediatric drug dose tables for a child"
          },
          {
            "in": "cpg-7-2",
            "text": "Midazolam IV (seizures)"
          },
          {
            "in": "cpg-7-2",
            "text": "Midazolam IM (seizures)"
          }
        ]
      },
      {
        "to": "cpg-8-4",
        "label": "used-together",
        "reason": "5.8 sends suspected eclampsia after 20 weeks there: the same midazolam, with 5 g magnesium IV given alongside, and labetalol for high BP",
        "words": [
          {
            "in": "cpg-5-8",
            "text": "If the patient is more than 20 weeks pregnant and eclampsia is suspected, refer to the 'eclampsia' guideline"
          },
          {
            "in": "cpg-8-4",
            "text": "Administer magnesium and midazolam concurrently if possible"
          },
          {
            "in": "cpg-8-4",
            "text": "Administer 20 mmol (5 g) of magnesium IV, over approximately 15 minutes"
          }
        ]
      },
      {
        "to": "cpg-9-3",
        "label": "used-together",
        "reason": "5.8 considers RSI if the seizure continues; 9.3 then keeps the full ketamine dose, an anticonvulsant dose, despite the midazolam given",
        "words": [
          {
            "in": "cpg-5-8",
            "text": "Consider performing RSI if the seizure continues"
          },
          {
            "in": "cpg-9-3",
            "text": "Do not reduce the dose of ketamine in the setting of RSI for prolonged seizures"
          },
          {
            "in": "cpg-9-3",
            "text": "an anticonvulsant dose of ketamine is required"
          }
        ]
      },
      {
        "to": "cpg-6-10",
        "label": "used-together",
        "reason": "Febrile seizures are usually from a viral illness; 6.10 holds the under-fives' flags and paracetamol only above 39°C with discomfort",
        "words": [
          {
            "in": "cpg-5-8",
            "text": "The most common cause of febrile seizures is a viral illness"
          },
          {
            "in": "cpg-6-10",
            "text": "Assess paediatric patients using the paediatric assessment triangle"
          },
          {
            "in": "cpg-6-10",
            "text": "Administer paracetamol if the patient has a temperature greater than 39 degrees and the fever is causing discomfort"
          }
        ],
        "closeCall": "5.8 holds its own febrile cooling rule and never names 6.10; kept because febrile seizures are common and 6.10 holds the fever's referral flags (principle 3)"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-31"
      },
      {
        "page": "cpg-14-51"
      },
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "The patient's own prescribed seizure medicine (rectal, nasal or buccal)",
        "noPage": true
      }
    ],
    "notes": [
      "The patient's own medicine is a chip, as 2.1's own inhaler: all personnel may give it after five minutes or with recurrent seizures",
      "Glucose and glucagon are left to the 5.3 tile, as a sequence the patient enters there (RL-AK). Close call: they treat a hypoglycaemic seizure, so they could be chips; 12.16 is drafted the same way",
      "Midazolam's \"maximum of two doses\" if seizures continue is a dose limit, not a withholding, so there is no line"
    ],
    "leftOut": [
      {
        "to": "cpg-13-8",
        "why": "Names seizure signs (rhythmic jerking, tongue biting) for telling syncope apart; 5.8 never names syncope, so the contrast belongs on 13.8 (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-4-10",
        "why": "Sends seizures here for midazolam and adds levetiracetam even if they stop; belongs on 4.10"
      },
      {
        "to": "cpg-11-3",
        "why": "Sends seizures here; 5.8 holds its own cooling rule (aggressive cooling only above 40°C)"
      },
      {
        "to": "cpg-5-6",
        "why": "Its recreational-drug seizure section repeats 5.8's word for word (principle 3)"
      },
      {
        "to": "cpg-12-6",
        "why": "12.6 is not used after a seizure; the boundary belongs on 12.6's list"
      },
      {
        "to": "cpg-1-4",
        "why": "5.8 holds the postictal capacity rule"
      },
      {
        "to": "cpg-5-5",
        "why": "Names seizures in some poisonings, but 5.8's care doesn't change (as on 5.5's list)"
      },
      {
        "to": "cpg-1-12",
        "why": "5.8 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-6-10",
      "cpg-9-3"
    ]
  },
  "cpg-12-16": {
    "batch": 5,
    "tiles": [
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "Adrenal crisis can cause hypoglycaemia, and 12.16 says \"treat accordingly\": 5.3's glucose, but glucagon may fail in adrenal insufficiency (14.15)",
        "words": [
          {
            "in": "cpg-12-16",
            "text": "leading to shock and/or hypoglycaemia"
          },
          {
            "in": "cpg-12-16",
            "text": "Measure the blood glucose concentration and treat accordingly"
          },
          {
            "in": "cpg-14-15",
            "text": "Is suffering from adrenal insufficiency"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "If not responding rapidly with no obvious cause, 12.16 sends suspected sepsis there for antibiotics; 6.2 counts oral steroids as an impaired immune system",
        "words": [
          {
            "in": "cpg-12-16",
            "text": "if the patient is not responding rapidly to the above treatment, consider the possibility of bacterial sepsis"
          },
          {
            "in": "cpg-6-2",
            "text": "Administer an antibiotic if indicated"
          },
          {
            "in": "cpg-6-2",
            "text": "Impaired immune system (illness or drugs, including oral steroids)"
          }
        ]
      },
      {
        "to": "cpg-3-17",
        "label": "used-together",
        "reason": "12.16 sends suspected hyperkalaemia there, with ICP/CCP backup; 3.17 treats by ECG changes: salbutamol, then calcium and bicarbonate",
        "words": [
          {
            "in": "cpg-12-16",
            "text": "Patients with adrenal crisis are at risk of hyperkalaemia"
          },
          {
            "in": "cpg-12-16",
            "text": "See the 'hyperkalaemia' guideline for additional treatment if this is suspected"
          },
          {
            "in": "cpg-3-17",
            "text": "Determine the severity of ECG changes"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "12.16 sends you there for a child's hydrocortisone (IV 10 mg/ml, or IM undiluted) and metaraminol boluses",
        "words": [
          {
            "in": "cpg-12-16",
            "text": "See the paediatric drug dose tables for a child"
          },
          {
            "in": "cpg-7-2",
            "text": "Hydrocortisone IM"
          },
          {
            "in": "cpg-7-2",
            "text": "Metaraminol IV 0.1 mg/ml"
          }
        ]
      },
      {
        "to": "cpg-12-13",
        "label": "can-look-like-this",
        "reason": "Vomiting or diarrhoea in someone at risk (such as over a month of steroids) is treated here: hydrocortisone first, not only 12.13's fluids",
        "words": [
          {
            "in": "cpg-12-16",
            "text": "An illness such as infection, vomiting, or diarrhea (status three or worse)"
          },
          {
            "in": "cpg-12-16",
            "text": "taking a steroid (for example prednisone or dexamethasone) for more than one month"
          },
          {
            "in": "cpg-12-13",
            "text": "For example, from gastroenteritis"
          }
        ],
        "closeCall": "12.16 names vomiting and diarrhoea as a stress, not 12.13 as a differential; kept because a missed adrenal crisis looks like a gastro bug, and the treatments differ (principle 4)"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-20"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-28"
      }
    ],
    "notes": [
      "Glucose is left to the 5.3 tile, as for 5.8 (close call: hypoglycaemia is part of adrenal crisis in 12.16's own words, so glucose could be a chip)",
      "Glucagon gets no line: 14.15 says it may be ineffective in adrenal insufficiency, not that it is withheld; the 5.3 tile carries it",
      "Hydrocortisone: 12.16 has a low threshold (\"unlikely to cause harm if the diagnosis is unclear\") and follows the patient's own plan and their own hydrocortisone"
    ],
    "leftOut": [
      {
        "to": "cpg-13-2",
        "why": "Abdominal pain is one sign of adrenal crisis, but 13.2 never names it (principle 4)"
      },
      {
        "to": "cpg-2-1",
        "why": "Hydrocortisone for another use, which 12.16 does not tell apart (RL-AN)"
      },
      {
        "to": "cpg-8-6",
        "why": "Labour is named as a stress, but 8.6 holds nothing on adrenal insufficiency"
      },
      {
        "to": "cpg-3-13",
        "why": "Shares the metaraminol infusion, but 6.2 already holds it and is the linked shock (principle 5)"
      }
    ],
    "cutFirst": [
      "cpg-12-13",
      "cpg-3-17"
    ]
  },
  "cpg-4-11": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.11 calls a Paramedic for significant pain but gives no medicine; 1.18's fascia iliaca block is for a fractured neck or proximal shaft of femur, over 30 minutes from hospital",
        "words": [
          {
            "in": "cpg-4-11",
            "text": "Backup from a Paramedic should be requested if the patient has significant pain"
          },
          {
            "in": "cpg-1-18",
            "text": "pain associated with a fractured neck of the femur, or a fractured proximal shaft of femur"
          },
          {
            "in": "cpg-1-18",
            "text": "transport time (including extrication time) to hospital is greater than 30 minutes"
          }
        ],
        "closeCall": "4.11 never names 1.18; drafted as a gap link (principle 3, RL-AE), since 4.11 names significant pain and the femur fractures 1.18's block is for. 1.18 left 4.11 out, which is the direction principle at work"
      },
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "Realigning a displaced fracture usually needs dissociation: 4.11 calls an ICP/CCP, and 1.27 holds the checklist and 1 mg/kg ketamine (max 150 mg)",
        "words": [
          {
            "in": "cpg-4-11",
            "text": "Backup from an ICP/CCP should be requested if the patient is likely to require dissociation"
          },
          {
            "in": "cpg-1-27",
            "text": "for example limb alignment"
          },
          {
            "in": "cpg-1-27",
            "text": "1 mg/kg IV up to a maximum of 150 mg"
          }
        ]
      },
      {
        "to": "cpg-4-15",
        "label": "used-together",
        "reason": "4.11 sends dislocations on; 4.15 relocates a wrist, knee or ankle with ketamine even with a compound fracture, but not a hip or elbow without advice",
        "words": [
          {
            "in": "cpg-4-11",
            "text": "Consider relocating a dislocated joint. See the relevant guideline."
          },
          {
            "in": "cpg-4-15",
            "text": "the presence of associated fractures (including compound fractures) does not change the need to relocate/realign the joint"
          },
          {
            "in": "cpg-4-15",
            "text": "Do not attempt to relocate a dislocated hip or elbow without seeking clinical advice"
          }
        ],
        "closeCall": "4.11's 'relevant guideline' is any of 4.12 to 4.15; 4.15 is drafted as the one that shares 4.11's realignment of severe deformity and its orthopaedic destination (the other three under Left out)"
      },
      {
        "to": "cpg-4-2",
        "label": "used-together",
        "reason": "One obvious fracture goes to an orthopaedic hospital here; more than one femur, tibia or humerus shaft is major trauma in 4.2, and the neck of femur doesn't count",
        "words": [
          {
            "in": "cpg-4-11",
            "text": "unless major trauma is present"
          },
          {
            "in": "cpg-4-2",
            "text": "More than one long bone fracture"
          },
          {
            "in": "cpg-4-2",
            "text": "A fracture that is clinically isolated to the neck of femur or to the ankle is not considered a long bone fracture"
          }
        ]
      },
      {
        "to": "cpg-4-21",
        "label": "can-look-like-this",
        "reason": "4.21 takes minor wounds, with cefazolin only if large and contaminated; a wound beyond minor or over a compound fracture is treated here, cefazolin always",
        "words": [
          {
            "in": "cpg-4-21",
            "text": "See the 'limb and/or soft tissue injuries' guideline if the wound is more than minor, or is associated with a compound fracture"
          },
          {
            "in": "cpg-4-21",
            "text": "Administer 1 g cefazolin IV for an adult if the wound is large and contaminated"
          },
          {
            "in": "cpg-4-11",
            "text": "Administer cefazolin IV if a compound fracture is present"
          }
        ],
        "closeCall": "4.21 sends wounds here and principle 3 gives no link back; 4.11 never names minor wounds. Drafted as a contrast because the boundary and the cefazolin difference are written only in 4.21 (as 3.9's 3.8 tile). Could be Similar instead"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-49"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notes": [
      "Ketamine is a chip although 4.11 names only dissociation, not ketamine: the dissociation is for realigning this guideline's fractures, and 1.27's only dissociative medicine is ketamine (close call, principle 7). Oxygen comes only from 1.27's checklist, a sequence left to the 1.27 tile (RL-AK)",
      "1.18's analgesics are not chips: 4.11 never sends you to 1.18, as 4.4 (the 1.18 tile carries them)",
      "The text reads 'ther impaired perfusion' and 'a compound fr is present'; quoted words avoid the gaps"
    ],
    "leftOut": [
      {
        "to": "cpg-4-12",
        "why": "One of 4.11's 'relevant guideline' for dislocations, but a minor relocation with analgesia and no fracture realignment; 4.15 is the one that shares 4.11's process",
        "closeCall": true
      },
      {
        "to": "cpg-4-13",
        "why": "As 4.12; 4.13 relocates only without a humeral fracture",
        "closeCall": true
      },
      {
        "to": "cpg-4-14",
        "why": "As 4.12; its compound fracture link is drafted on 4.14",
        "closeCall": true
      },
      {
        "to": "cpg-4-23",
        "why": "4.11 names no bleeding or shock; 4.21 sends severe bleeding there, and 4.23 holds 'splint long bone fractures' itself (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-7-2",
        "why": "Only a child's cefazolin (RL-AI, RL-AT)"
      },
      {
        "to": "cpg-4-19",
        "why": "Same cefazolin, but 4.11 never names amputation; 4.2 covers severe limb injury with amputation"
      },
      {
        "to": "cpg-4-5",
        "why": "4.11 never names crush; 4.5 is for a whole lower limb trapped over 60 minutes"
      },
      {
        "to": "cpg-1-10",
        "why": "Grades fractures and dislocations by limb ischaemia, but 4.11 never sends you there (principle 1)"
      },
      {
        "to": "cpg-4-22",
        "why": "4.22 holds its own task, aligning long bones in arrest; 4.11 adds nothing for arrest"
      },
      {
        "to": "cpg-11-4",
        "why": "A fractured neck of femur on a cold floor is only an example in 11.4 (principle 1)"
      }
    ],
    "cutFirst": [
      "cpg-4-21",
      "cpg-4-2"
    ]
  },
  "cpg-4-12": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.12's 'appropriate analgesia' is 1.18's: IN fentanyl 100 mcg, or methoxyflurane, which 1.18 keeps for pain worsening during relocation of a joint",
        "words": [
          {
            "in": "cpg-4-12",
            "text": "Administer appropriate analgesia."
          },
          {
            "in": "cpg-1-18",
            "text": "100 mcg for an adult"
          },
          {
            "in": "cpg-1-18",
            "text": "for example during relocation of a joint but not during IV insertion"
          }
        ]
      },
      {
        "to": "cpg-4-15",
        "label": "can-look-like-this",
        "reason": "Feel for the patella laterally: a dislocated knee, unlike the patella, risks the popliteal artery and peroneal nerve, and is relocated under ketamine, then taken for surgery",
        "words": [
          {
            "in": "cpg-4-12",
            "text": "this needs to be confirmed by palpating it"
          },
          {
            "in": "cpg-4-15",
            "text": "This is in contrast to a dislocated patella, which is not associated with arterial or nerve damage"
          },
          {
            "in": "cpg-4-15",
            "text": "may be associated with damage to the popliteal artery or peroneal nerve"
          },
          {
            "in": "cpg-4-15",
            "text": "Administer 1 mg/kg of ketamine IV"
          }
        ],
        "closeCall": "4.12 never names knee dislocation; the contrast is written in 4.15 (a gap link, principle 3, as 3.9 to 3.8)"
      },
      {
        "to": "cpg-4-13",
        "label": "similar",
        "reason": "Same non-transport rule after fentanyl, methoxyflurane or midazolam and review within 48 hours; but a shoulder is relocated only after a previous anterior dislocation",
        "words": [
          {
            "in": "cpg-4-12",
            "text": "An attempt to relocate a dislocated patella should usually occur"
          },
          {
            "in": "cpg-4-13",
            "text": "The patient has had a previous dislocation of the same joint"
          },
          {
            "in": "cpg-4-13",
            "text": "The shoulder is dislocated anteriorly"
          },
          {
            "in": "cpg-4-12",
            "text": "Is instructed not to drive a vehicle or operate machinery for at least 24 hours"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-29"
      },
      {
        "page": "cpg-14-31"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "The three chips are the medicines 4.12's own non-transport rule names ('a patient administered fentanyl, methoxyflurane or midazolam'); 'appropriate analgesia' is otherwise left to the 1.18 tile. Midazolam is named only there (close call); 14.31 lists 'sedation, for example, for joint relocation'",
      "Paracetamol and an anti-inflammatory are advice for after relocation, not given by the crew, so not chips (close call)",
      "Reversal line: if opiates cause too much effect, Naloxone (14.33's indication; 4.12 never mentions it; RL-AP)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-14",
        "why": "Also usually relocated by the crew, but its x-ray is always needed; 4.13 is the closer pair, with the same non-transport rule (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-4-11",
        "why": "Only sends dislocations to 'the relevant guideline' (principle 3)"
      },
      {
        "to": "cpg-1-27",
        "why": "4.12 uses no dissociation"
      },
      {
        "to": "cpg-1-6",
        "why": "4.12 holds its own transport and non-transport criteria"
      }
    ],
    "cutFirst": [
      "cpg-4-13"
    ]
  },
  "cpg-4-13": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.13 sends its low-dose midazolam there: 0.5–1 mg IV, aged 12 or more, for spasm or anxiety, only after enough opiate (usually 150–200 mcg fentanyl)",
        "words": [
          {
            "in": "cpg-4-13",
            "text": "Administer low dose midazolam IV (as per the 'analgesia' guideline) if required"
          },
          {
            "in": "cpg-1-18",
            "text": "Pain is associated with muscle spasm or anxiety"
          },
          {
            "in": "cpg-1-18",
            "text": "This will usually require 150-200 mcg of fentanyl"
          }
        ]
      },
      {
        "to": "cpg-4-12",
        "label": "similar",
        "reason": "Same non-transport rule and review within 48 hours; but a patella is usually relocated even the first time, with an x-ray after a first dislocation",
        "words": [
          {
            "in": "cpg-4-12",
            "text": "An attempt to relocate a dislocated patella should usually occur"
          },
          {
            "in": "cpg-4-12",
            "text": "if it is the first time that the patella has dislocated"
          },
          {
            "in": "cpg-4-13",
            "text": "Has a GCS of 15"
          }
        ]
      },
      {
        "to": "cpg-4-15",
        "label": "similar",
        "reason": "Same sustained traction, but 4.15's joints are relocated under ketamine dissociation; a shoulder only with analgesia and low-dose midazolam, obeying commands, two attempts at most",
        "words": [
          {
            "in": "cpg-4-15",
            "text": "Administer 1 mg/kg of ketamine IV (up to a maximum of 150 mg) to achieve dissociation"
          },
          {
            "in": "cpg-4-13",
            "text": "provided the patient can obey commands at all times"
          },
          {
            "in": "cpg-4-13",
            "text": "A maximum of two attempts may be made"
          }
        ],
        "closeCall": "4.13 and 4.15 never name each other (4.15 lists no shoulder); kept for the sedation contrast, midazolam with commands obeyed against ketamine dissociation"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-31"
      },
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-29"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "Oxygen is routine whenever midazolam is given (4.13's own 'Providing sedation'). Fentanyl and methoxyflurane are the analgesia 4.13's non-transport rule names; 'appropriate analgesia' is otherwise left to the 1.18 tile",
      "Paracetamol and an anti-inflammatory are advice for after relocation, not given by the crew, so not chips (close call)",
      "Reversal line: if opiates cause too much effect, Naloxone (14.33's indication; 4.13 never mentions it; RL-AP)",
      "Acromioclavicular joint dislocation, the look-alike 4.13 names, has no guideline"
    ],
    "leftOut": [
      {
        "to": "cpg-4-11",
        "why": "The humeral fracture 4.13 excludes is 4.11's, but 4.11's 'realign as soon as possible' could read as permission to manipulate a fracture-dislocation; 4.13 holds the rule that matters, no relocation (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-1-27",
        "why": "4.13 sedates with midazolam, keeping the patient obeying commands, and holds its own sedation precautions; 1.27 is ketamine dissociation"
      },
      {
        "to": "cpg-4-14",
        "why": "Also relocated by the crew, but with a ring block; 4.12 is the closer pair (principle 5)"
      },
      {
        "to": "cpg-1-6",
        "why": "4.13 holds its own transport and non-transport criteria"
      }
    ],
    "cutFirst": [
      "cpg-4-15",
      "cpg-4-12"
    ]
  },
  "cpg-4-14": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.14's ring block is 1.18's: 1% lignocaine 1–2 ml per site (20 ml at most for several digits), sensation recorded first, repeated once after 30 minutes",
        "words": [
          {
            "in": "cpg-4-14",
            "text": "Administer a digital ring block."
          },
          {
            "in": "cpg-1-18",
            "text": "1-2 ml per injection site"
          },
          {
            "in": "cpg-1-18",
            "text": "The maximum for multiple digits is 20 ml for an adult"
          },
          {
            "in": "cpg-1-18",
            "text": "May be repeated once after 30 minutes if the block was effective and pain returns"
          }
        ]
      },
      {
        "to": "cpg-4-11",
        "label": "used-together",
        "reason": "Fracture is common: a compound one makes the x-ray urgent, and 4.11 gives cefazolin, sending it to orthopaedics unless it is isolated to the tip of a digit",
        "words": [
          {
            "in": "cpg-4-14",
            "text": "provided there are no signs of a compound fracture"
          },
          {
            "in": "cpg-4-11",
            "text": "Administer cefazolin IV if a compound fracture is present"
          },
          {
            "in": "cpg-4-11",
            "text": "except those isolated to the tip of a digit"
          }
        ],
        "closeCall": "4.14 names a compound fracture only as what makes the x-ray urgent, and never names 4.11; Used together (treated alongside) or Can look like this"
      },
      {
        "to": "cpg-4-12",
        "label": "similar",
        "reason": "Also usually relocated by the crew, often without ambulance transport; but a digit always needs an x-ray, a patella only after a first dislocation",
        "words": [
          {
            "in": "cpg-4-14",
            "text": "An x-ray is always required as there is a high association with fracture"
          },
          {
            "in": "cpg-4-12",
            "text": "An x-ray is required if it is the first time the patella has dislocated"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-25"
      }
    ],
    "notes": [
      "'Administer additional analgesia if required' names no medicine; left to the 1.18 tile",
      "Lignocaine's anticoagulant caution for ring blocks stays on 14.25 (RL-AO)"
    ],
    "leftOut": [
      {
        "to": "cpg-7-2",
        "why": "1.18 sends a child's maximum lignocaine there, but 4.14 does not, and it is only that dose (RL-AI, RL-AT)"
      },
      {
        "to": "cpg-4-13",
        "why": "Also relocated by the crew, but with midazolam and strict conditions; 4.12 is the closer pair (principle 5)"
      },
      {
        "to": "cpg-4-19",
        "why": "4.14 never names amputation; a digit amputation is not a look-alike"
      },
      {
        "to": "cpg-4-21",
        "why": "Wounds to the hands may need specialist care, but 4.14 names no wound"
      }
    ],
    "cutFirst": [
      "cpg-4-12"
    ]
  },
  "cpg-4-15": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "4.15 gives the IV dose and sends you to the checklist; 1.27 adds the IM dose (5 mg/kg, max 400 mg), halving with a caution, and advice under five",
        "words": [
          {
            "in": "cpg-4-15",
            "text": "Use the 'preparation for dissociation' checklist."
          },
          {
            "in": "cpg-1-27",
            "text": "5 mg/kg IM up to a maximum of 400 mg, once only"
          },
          {
            "in": "cpg-1-27",
            "text": "Halve all doses if a caution is present"
          },
          {
            "in": "cpg-1-27",
            "text": "Seek clinical advice if the patient is aged less than five years"
          }
        ]
      },
      {
        "to": "cpg-4-11",
        "label": "used-together",
        "reason": "Fractures, even compound, don't stop relocation here; 4.11 adds cefazolin for a compound fracture and realigns displaced fractures",
        "words": [
          {
            "in": "cpg-4-15",
            "text": "the presence of associated fractures (including compound fractures) does not change the need to relocate/realign the joint"
          },
          {
            "in": "cpg-4-11",
            "text": "Administer cefazolin IV if a compound fracture is present"
          },
          {
            "in": "cpg-4-11",
            "text": "Fractures with significant displacement should be realigned as soon as possible"
          }
        ]
      },
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.15 gives only dissociation; pain before it, or when hospital is under 15 minutes away, is 1.18's, where ketamine suits traumatic pain after enough opiate",
        "words": [
          {
            "in": "cpg-4-15",
            "text": "unless time to hospital is less than 15 minutes"
          },
          {
            "in": "cpg-1-18",
            "text": "Ketamine is particularly useful in the context of severe pain associated with traumatic injuries or burns"
          }
        ],
        "closeCall": "4.15 never names analgesia or 1.18; a gap link (principle 3, RL-AE) like 4.4 Burns, since every patient with a dislocated joint is in pain before and without dissociation"
      },
      {
        "to": "cpg-4-12",
        "label": "can-look-like-this",
        "reason": "A dislocated knee threatens the popliteal artery and peroneal nerve; a dislocated patella doesn't: analgesia, push it medially, often no transport",
        "words": [
          {
            "in": "cpg-4-15",
            "text": "This is in contrast to a dislocated patella, which is not associated with arterial or nerve damage"
          },
          {
            "in": "cpg-4-12",
            "text": "Grasp the patella and push it medially (inwards) while simultaneously straightening the knee"
          }
        ]
      },
      {
        "to": "cpg-4-13",
        "label": "similar",
        "reason": "The shoulder is not in 4.15: relocated only after a previous anterior dislocation, with analgesia and low-dose midazolam instead of ketamine",
        "words": [
          {
            "in": "cpg-4-15",
            "text": "This guideline is for dislocations or severe deformities of the wrist, elbow, knee, ankle or hip joint"
          },
          {
            "in": "cpg-4-13",
            "text": "The patient has had a previous dislocation of the same joint"
          },
          {
            "in": "cpg-4-13",
            "text": "Administer low dose midazolam IV"
          }
        ],
        "closeCall": "4.15 never names the shoulder; kept for the sedation contrast (ketamine dissociation against midazolam with commands obeyed), as on 4.13"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-23"
      }
    ],
    "notes": [
      "Oxygen comes only from 1.27's checklist, a sequence left to the 1.27 tile (RL-AK)",
      "Hip and elbow: seek clinical advice before any attempt; no guideline holds more"
    ],
    "leftOut": [
      {
        "to": "cpg-4-2",
        "why": "4.2 counts signs of limb ischaemia as an additional risk factor, but 4.15 states its own destination (an orthopaedic hospital) and never names major trauma"
      },
      {
        "to": "cpg-1-10",
        "why": "Grades dislocations by limb ischaemia, but 4.15 never sends you there (principle 1)"
      },
      {
        "to": "cpg-4-14",
        "why": "Digits are not in 4.15, and their ring block is a different process (principle 5)"
      },
      {
        "to": "cpg-7-2",
        "why": "4.15's dose is per kg and it sends no child dose there"
      },
      {
        "to": "cpg-4-23",
        "why": "4.15 names damage to arteries, but treats it by relocation and traction; 4.23's bleeding care is not named (principle 3)"
      }
    ],
    "cutFirst": [
      "cpg-4-13",
      "cpg-1-18"
    ]
  },
  "cpg-4-19": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-4-23",
        "label": "used-together",
        "reason": "4.19 holds the tourniquet and calls backup for severe shock, but no fluid: 4.23 gives 500 ml boluses, minimising the total, and 2 g tranexamic acid",
        "words": [
          {
            "in": "cpg-4-19",
            "text": "Backup from an ICP/CCP should be requested if the patient has severe shock"
          },
          {
            "in": "cpg-4-19",
            "text": "appropriate fluid resuscitation has been commenced"
          },
          {
            "in": "cpg-4-23",
            "text": "Repeat as required, minimising the total volume"
          },
          {
            "in": "cpg-4-23",
            "text": "2 g IV for an adult"
          }
        ],
        "closeCall": "4.19 never names 4.23; a gap link (principle 3, RL-AE), since 4.19 assumes fluid resuscitation but gives none. 4.23 left 4.19 out because 4.23 holds the tourniquet itself"
      },
      {
        "to": "cpg-4-2",
        "label": "used-together",
        "reason": "4.2 makes amputation above the wrist or ankle major trauma, and a tourniquet left on needs vascular surgery; 4.19 sends an isolated amputation to plastic surgery",
        "words": [
          {
            "in": "cpg-4-19",
            "text": "If there are signs or symptoms of major trauma in addition to the amputation, the patient must be transported to a major trauma hospital"
          },
          {
            "in": "cpg-4-2",
            "text": "amputation or severe limb injury must occur proximal to the wrist or the ankle"
          },
          {
            "in": "cpg-4-2",
            "text": "a tourniquet remains in place the patient should be transported to a major trauma hospital with vascular surgical facilities"
          }
        ],
        "closeCall": "As on 4.2's list (batch 4): for an isolated amputation above the wrist or ankle the two destinations can differ (4.19's list includes Hutt, not a major trauma hospital); the tile puts them side by side rather than settling it"
      },
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.19 gives no pain medicine; 1.18 usually prefers fentanyl with signs of shock, halving IN and IM doses, and calls ketamine useful for traumatic pain",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "Fentanyl is usually preferred if the patient"
          },
          {
            "in": "cpg-1-18",
            "text": "Halve the dose if the patient is frail or has signs of shock"
          },
          {
            "in": "cpg-1-18",
            "text": "Ketamine is particularly useful in the context of severe pain associated with traumatic injuries or burns"
          }
        ],
        "closeCall": "4.19 never names pain or 1.18; a gap link (principle 3, RL-AE) like 4.4 Burns"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-49"
      }
    ],
    "notes": [
      "0.9% sodium chloride washes a severely contaminated amputated part; it is not given to the patient, so not a chip (close call, as 14.2's flush in 3.9)",
      "Fluids, tranexamic acid and analgesia are left to the 4.23 and 1.18 tiles: 4.19 never sends you there (as 4.4's analgesia)",
      "4.19 holds its own tourniquet section (almost word for word 4.23's) and helicopter criteria"
    ],
    "leftOut": [
      {
        "to": "cpg-4-11",
        "why": "Same 1 g cefazolin, and a near-complete amputation can look like a severe compound fracture (plastic surgery within four hours here, orthopaedics there), but 4.19 never names fractures",
        "closeCall": true
      },
      {
        "to": "cpg-4-5",
        "why": "4.5's amputation is surgical, for a trapped limb; 4.19 notes only that crushed parts still travel (title-like mention, principle 1)"
      },
      {
        "to": "cpg-1-12",
        "why": "4.19 holds its own helicopter criteria"
      },
      {
        "to": "cpg-7-2",
        "why": "Only a child's cefazolin (RL-AI, RL-AT)"
      },
      {
        "to": "cpg-4-14",
        "why": "Digits appear in both, but a dislocation is not an amputation"
      }
    ],
    "cutFirst": [
      "cpg-4-2",
      "cpg-1-18"
    ]
  },
  "cpg-4-20": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "4.20 sends you there for an antiemetic, routine if the globe looks penetrated, since vomiting raises eye pressure; 12.5: ondansetron 8 mg IV (4 mg IM), then droperidol",
        "words": [
          {
            "in": "cpg-4-20",
            "text": "See the 'nausea and/or vomiting' guideline"
          },
          {
            "in": "cpg-4-20",
            "text": "Vomiting raises intraocular pressure and this is why an antiemetic is routinely administered"
          },
          {
            "in": "cpg-12-5",
            "text": "Administer 8 mg of ondansetron IV once for an adult"
          },
          {
            "in": "cpg-12-5",
            "text": "Nausea and/or vomiting persists despite ondansetron"
          }
        ]
      },
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "4.20 names deep or severe pain but gives no pain medicine; 1.18 holds it (4.20 forbids only lignocaine or ropivacaine dropped on the eye)",
        "words": [
          {
            "in": "cpg-4-20",
            "text": "Deep and/or severe pain."
          },
          {
            "in": "cpg-4-20",
            "text": "Do not apply lignocaine or ropivacaine topically to the eye"
          },
          {
            "in": "cpg-1-18",
            "text": "Administer an opiate (IV, IN or IM) and titrate further doses to effect"
          }
        ],
        "closeCall": "4.20 never names 1.18; a gap link (principle 3, RL-AE) like 4.4 Burns, though many eye injuries need little analgesia (photokeratitis: oral pain relief)"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-25",
        "reason": "topically to the eye: the solutions contain a preservative that may cause harm",
        "words": [
          {
            "in": "cpg-4-20",
            "text": "Do not apply lignocaine or ropivacaine topically to the eye because the solutions contain a preservative that may cause harm"
          }
        ]
      },
      {
        "medicine": "cpg-14-41",
        "reason": "topically to the eye: the solutions contain a preservative that may cause harm",
        "words": [
          {
            "in": "cpg-4-20",
            "text": "Do not apply lignocaine or ropivacaine topically to the eye because the solutions contain a preservative that may cause harm"
          }
        ]
      }
    ],
    "notes": [
      "Ondansetron and droperidol come through 12.5, which 4.20 sends you to for its antiemetic (principle 7, as 4.4's nebulisers from 2.1); droperidol is 12.5's second line",
      "0.9% sodium chloride is a chip because 4.20 gives it to the patient as treatment: flushing a floating foreign body and saline drops to keep the eye moist (close call: irrigation could be read as cleaning, like a dressing). Diphoterine is a buffering agent used only 'if available', not a chip",
      "The Not given lines are 4.20's own words and reason; neither medicine is a chip here (the 1.18 tile gives lignocaine only for ring blocks and IO pain)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-4",
        "why": "Same 30-minute irrigation for chemical eye burns, word for word, but 4.20 holds it in full and more (contact lenses, buffer); 4.4 links 4.20 on its own list (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-4-10",
        "why": "An unequal pupil after a blow could be a lateralising sign, but 4.20 is for injuries isolated to the eye and names no brain injury (clinical knowledge only, principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-4-9",
        "why": "As 4.10: a 'black eye' is a blow to the head, but 4.20 says the facial bones shield the eye and names no head injury"
      },
      {
        "to": "cpg-1-12",
        "why": "4.20 holds its own helicopter criteria"
      },
      {
        "to": "cpg-4-2",
        "why": "Severe facial injury is major trauma, but 4.20 takes injuries isolated to the eye"
      },
      {
        "to": "cpg-5-7",
        "why": "4.20 holds capsicum spray itself"
      }
    ],
    "cutFirst": [
      "cpg-1-18"
    ]
  },
  "cpg-4-21": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-4-11",
        "label": "used-together",
        "reason": "4.21 sends a wound beyond minor, or over a compound fracture, there: cefazolin for every compound fracture, and an orthopaedic hospital",
        "words": [
          {
            "in": "cpg-4-21",
            "text": "if the wound is more than minor, or is associated with a compound fracture"
          },
          {
            "in": "cpg-4-11",
            "text": "Administer cefazolin IV if a compound fracture is present"
          },
          {
            "in": "cpg-4-11",
            "text": "Transport the patient to a hospital with orthopaedic surgical facilities"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "used-together",
        "reason": "4.21 sends severe bleeding there: a tourniquet if a limb's bleeding isn't easily controlled by pressure, packing otherwise, and 2 g tranexamic acid",
        "words": [
          {
            "in": "cpg-4-21",
            "text": "See the 'bleeding following trauma' guideline if the bleeding is severe"
          },
          {
            "in": "cpg-4-23",
            "text": "Apply an arterial tourniquet if life-threatening bleeding from a limb is not easily controlled by manual external pressure"
          },
          {
            "in": "cpg-4-23",
            "text": "Consider packing the wound"
          },
          {
            "in": "cpg-4-23",
            "text": "2 g IV for an adult"
          }
        ]
      },
      {
        "to": "cpg-6-4",
        "label": "can-look-like-this",
        "reason": "An infected wound without systemic signs, or a bite, goes to primary care here; as cellulitis (6.4), a bite is a red flag for ED, and cefazolin is given if not referred directly",
        "words": [
          {
            "in": "cpg-4-21",
            "text": "Signs of infection without systemic involvement."
          },
          {
            "in": "cpg-4-21",
            "text": "Secondary to a bite."
          },
          {
            "in": "cpg-6-4",
            "text": "Associated with a bite wound."
          },
          {
            "in": "cpg-6-4",
            "text": "Administer 1 g cefazolin IV if the patient is not being directly referred to a medical facility or to an ECP"
          }
        ],
        "closeCall": "4.21 names infection, not cellulitis; drafted because 6.4 treats the infected skin differently (cefazolin, the bite red flag). 6.4 also leads into 6.2 for sepsis, which 4.21 sends to ED"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-49"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notes": [
      "0.9% sodium chloride is a chip as one of 4.21's two irrigation fluids, 'clean running water or 0.9% sodium chloride' (close call, as on 4.20: irrigation could be read as cleaning, like a dressing)",
      "Tetanus prophylaxis is a referral within 24 hours, not given by the crew; petroleum jelly is advice for grazes; dressings and wound tape are not medicines"
    ],
    "leftOut": [
      {
        "to": "cpg-6-2",
        "why": "4.21 sends infection with systemic involvement to ED; the 6.4 tile leads into 6.2 (principle 3)"
      },
      {
        "to": "cpg-7-2",
        "why": "Only a child's cefazolin (RL-AI, RL-AT)"
      },
      {
        "to": "cpg-4-5",
        "why": "Crush injury is only an ED referral reason here; 4.5 is for a whole lower limb trapped over 60 minutes"
      },
      {
        "to": "cpg-4-19",
        "why": "Significant tissue loss is an ED referral reason; 4.21 never names amputation"
      },
      {
        "to": "cpg-12-9",
        "why": "Skin tears matter most in the elderly, but 12.9 says only that skin thins with age (principle 1)"
      },
      {
        "to": "cpg-4-20",
        "why": "Eyelid lacerations are 4.20 referral signs, but 4.21 names face wounds only generally"
      },
      {
        "to": "cpg-12-4",
        "why": "12.4 covers allergy to bites and stings, not the wound"
      }
    ],
    "cutFirst": [
      "cpg-6-4"
    ]
  },
  "cpg-1-19": {
    "batch": 6,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "1.19 sends you there for paracetamol, ibuprofen and early droperidol (0.625 mg once, an adjunct for chronic opiate use); 1.18's opiates, ketamine and midazolam are avoided here",
        "words": [
          {
            "in": "cpg-1-19",
            "text": "Administer paracetamol and/or ibuprofen PO as per the 'analgesia' guideline"
          },
          {
            "in": "cpg-1-19",
            "text": "Consider early use of droperidol as per the 'analgesia' guideline"
          },
          {
            "in": "cpg-1-18",
            "text": "Chronic use of opiates."
          },
          {
            "in": "cpg-1-18",
            "text": "Dosage: 0.625 mg IV/IM, once only"
          }
        ],
        "closeCall": "Used together (1.19 sends you there for its doses) or Can look like this (the same medicines used differently, as 1.18 labels 1.19, RL-AN)"
      },
      {
        "to": "cpg-13-2",
        "label": "can-look-like-this",
        "reason": "1.19's own example: appendicitis on chronic lower abdominal pain; 13.2's red flags (tenderness, pain worse on movement) mean a doctor within two hours",
        "words": [
          {
            "in": "cpg-1-19",
            "text": "consider the possibility of a new clinical problem unrelated to their chronic condition"
          },
          {
            "in": "cpg-1-19",
            "text": "a patient may develop acute appendicitis on a background of chronic lower abdominal pain"
          },
          {
            "in": "cpg-13-2",
            "text": "Pain made worse by movement."
          },
          {
            "in": "cpg-13-2",
            "text": "must be given a clear recommendation to be assessed by a doctor within two hours"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "similar",
        "reason": "Same plan first, with the patient's usual clinicians, and often no transport; but 1.14 repeats opiates with no maximum, as those already on opiates may need more",
        "words": [
          {
            "in": "cpg-1-19",
            "text": "Locate and follow the patient's care plan/pain management plan if they have one"
          },
          {
            "in": "cpg-1-14",
            "text": "There is no total maximum dose"
          },
          {
            "in": "cpg-1-14",
            "text": "patients that are already taking opiates or other palliative medications may need higher doses than anticipated"
          },
          {
            "in": "cpg-1-19",
            "text": "Avoid the administration of parenteral opiates, ketamine, and/or midazolam, if feasible"
          }
        ]
      },
      {
        "to": "cpg-13-7",
        "label": "similar",
        "reason": "Same movement, heat and oral analgesia, with IV analgesia held back; but 13.7 allows one dose of methoxyflurane to mobilise, which 1.19 forbids",
        "words": [
          {
            "in": "cpg-1-19",
            "text": "Encourage movement even during an acute episode"
          },
          {
            "in": "cpg-13-7",
            "text": "Withold IV analgesia unless pain is very severe"
          },
          {
            "in": "cpg-13-7",
            "text": "Consider administering one dose of methoxyflurane, if required, to enable the patient to be mobilised"
          },
          {
            "in": "cpg-1-19",
            "text": "Do not administer methoxyflurane."
          }
        ],
        "closeCall": "Neither guideline names the other, nor says which applies to a flare of chronic back pain, where the methoxyflurane rules differ (see notes). Similar (shared process) rather than Can look like this, since 1.19 names no back pain"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-37"
      },
      {
        "page": "cpg-14-21"
      },
      {
        "page": "cpg-14-11"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "page": "cpg-14-31"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-29",
        "reason": "acute exacerbations of chronic pain are physiologically very different to other forms of acute pain, and standard analgesic medicines are often not the most effective treatment (1.19's nearest words, RL-AD)",
        "words": [
          {
            "in": "cpg-1-19",
            "text": "Do not administer methoxyflurane."
          },
          {
            "in": "cpg-1-19",
            "text": "Acute exacerbations of chronic pain are physiologically very different to other forms of acute pain"
          },
          {
            "in": "cpg-1-19",
            "text": "administration of standard analgesic medicines is often not the most effective treatment"
          }
        ]
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "Parenteral opiates, ketamine and midazolam are avoided 'if feasible', and the transport rule covers a patient given them, so they stay chips with no line (principle 7). 'An opiate' is unnamed, so Fentanyl and Morphine are both chips, as in 1.18",
      "The patient's own prescribed oral analgesia comes first, but names no medicine, so it is not a chip (unlike 2.1's named inhaler)",
      "Reversal line: if opiates cause too much effect, Naloxone (14.33's indication; 1.19 never mentions it; RL-AP)",
      "The 1.19/14.29 methoxyflurane mismatch is already under Later (RL-AQ). A second for the possible report: a flare of chronic lumbar back pain fits both 1.19 (no methoxyflurane) and 13.7 (one dose to mobilise), and neither says which applies"
    ],
    "leftOut": [
      {
        "to": "cpg-13-6",
        "why": "1.18 sends headache there, but 1.19 names no headache"
      },
      {
        "to": "cpg-1-6",
        "why": "1.19 holds its own transport and non-transport criteria"
      },
      {
        "to": "cpg-1-27",
        "why": "Ketamine is avoided here; dissociation is not in 1.19"
      },
      {
        "to": "cpg-12-9",
        "why": "1.19 names no age group (principle 1)"
      }
    ],
    "cutFirst": [
      "cpg-1-14",
      "cpg-13-7"
    ]
  },
  "cpg-9-2": {
    "batch": 7,
    "tiles": [
      {
        "to": "cpg-9-3",
        "label": "used-together",
        "reason": "What you prepare for: RSI at GCS 10 or less, and the CCP backup is worth waiting for only if it arrives 15 minutes faster than transport",
        "words": [
          {
            "in": "cpg-9-2",
            "text": "prepare a patient for RSI while awaiting CCP backup"
          },
          {
            "in": "cpg-9-3",
            "text": "RSI is indicated for a patient with a GCS less than or equal to 10"
          },
          {
            "in": "cpg-9-3",
            "text": "such backup must arrive at least 15 minutes faster than the patient can be transported to an appropriate hospital"
          }
        ]
      },
      {
        "to": "cpg-9-4",
        "label": "used-together",
        "reason": "The CCP's checklist picks up where 9.2 stops: roles, the PEEP valve set to 5 cmH₂O, medicines drawn up and a team brief",
        "words": [
          {
            "in": "cpg-9-4",
            "text": "Manual ventilation bag with PEEP valve set to 5 cmH₂O"
          },
          {
            "in": "cpg-9-4",
            "text": "Medicines drawn up, labelled and doses confirmed"
          },
          {
            "in": "cpg-9-4",
            "text": "Team briefing"
          }
        ],
        "closeCall": "Could be Similar (the same preparation, principle 5); drafted as Used together because the two run one after the other on the same patient"
      },
      {
        "to": "cpg-1-16",
        "label": "used-together",
        "reason": "9.2's bag with a PEEP valve: 1.16 sets PEEP at 5 cmH₂O and warns it reduces cardiac output, so use it with caution in shock",
        "words": [
          {
            "in": "cpg-9-2",
            "text": "Prepare a manual ventilation bag with PEEP valve"
          },
          {
            "in": "cpg-1-16",
            "text": "Apply PEEP at 5 cmH₂O for all other conditions"
          },
          {
            "in": "cpg-1-16",
            "text": "PEEP reduces cardiac output and should be used with caution in patients showing signs of shock"
          }
        ],
        "closeCall": "9.2 never mentions 1.16; drafted as a gap link (principle 3, RL-AE) because 9.2 names the PEEP valve but not its setting. Weakest of the three"
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notes": [
      "0.9% sodium chloride is only a prepared running line, not a treatment dose; kept as a chip because 9.2 names it (RL-AH). Close call: the other choice is to leave it off as 1.18's intraosseous fluid was",
      "9.2 is a short checklist used below CCP level; the indications that call for it (4.10, 5.8, 3.15, 4.4) are reached through the 9.3 tile, as their own Backup sections say when to call (RL-AA)"
    ],
    "leftOut": [
      {
        "to": "cpg-12-10",
        "why": "'Position the patient for optimal airway control' is 12.10's ramping in an obese patient, but 9.2 names no obesity; the link is on 9.3's list",
        "closeCall": true
      },
      {
        "to": "cpg-4-10",
        "why": "With 5.8 and 3.15: they call CCP backup for RSI, and their own lists carry 9.3; 9.2 holds nothing condition-specific"
      },
      {
        "to": "cpg-5-8",
        "why": "As 4.10"
      },
      {
        "to": "cpg-3-15",
        "why": "As 4.10"
      },
      {
        "to": "cpg-9-6",
        "why": "Care after intubation, done by the CCP; reached through 9.3 and 9.4"
      },
      {
        "to": "cpg-1-12",
        "why": "'Consider travelling toward backup' is not in 1.12, which names RSI only as an example of a specific requirement"
      },
      {
        "to": "cpg-1-8",
        "why": "Its team brief belongs with 9.4's roles and briefing; it is on 9.4's list"
      }
    ],
    "cutFirst": [
      "cpg-1-16"
    ]
  },
  "cpg-9-3": {
    "batch": 7,
    "tiles": [
      {
        "to": "cpg-9-4",
        "label": "used-together",
        "reason": "'Utilise the RSI checklist': roles, monitoring, medicines drawn up including post intubation sedation and metaraminol, and a failed-intubation plan",
        "words": [
          {
            "in": "cpg-9-3",
            "text": "Utilise the RSI checklist"
          },
          {
            "in": "cpg-9-4",
            "text": "Post intubation sedation"
          },
          {
            "in": "cpg-9-4",
            "text": "Airway plan, including failed intubation"
          }
        ]
      },
      {
        "to": "cpg-9-6",
        "label": "used-together",
        "reason": "9.3 sends ongoing sedation, paralysis and vasopressor there: fluid, then metaraminol, as positive pressure reduces venous return",
        "words": [
          {
            "in": "cpg-9-3",
            "text": "Administer ongoing sedation, analgesia, neuromuscular blockade and vasopressor"
          },
          {
            "in": "cpg-9-3",
            "text": "Positive pressure ventilation will further reduce venous return to the heart"
          },
          {
            "in": "cpg-9-6",
            "text": "Administer metaraminol IV in addition to 0.9% sodium chloride, if the patient remains hypotensive"
          }
        ]
      },
      {
        "to": "cpg-9-2",
        "label": "used-together",
        "reason": "Calling a CCP: backup must arrive 15 minutes faster than transport; 9.2 is what the crew prepares while it comes",
        "words": [
          {
            "in": "cpg-9-3",
            "text": "Personnel calling for backup from a CCP must consider how long it will take for backup to arrive"
          },
          {
            "in": "cpg-9-2",
            "text": "This checklist should be used to prepare a patient for RSI while awaiting CCP backup"
          }
        ],
        "closeCall": "9.3 never names 9.2; drafted because 9.3 addresses the crew calling for backup, and 9.2 is their part (RL-AA)"
      },
      {
        "to": "cpg-4-10",
        "label": "used-together",
        "reason": "Severe TBI is 9.3's first reason for fentanyl; 4.10 calls RSI indicated for it, then ventilates to an ETCO₂ of 30-35 mmHg",
        "words": [
          {
            "in": "cpg-9-3",
            "text": "Traumatic brain injury, or"
          },
          {
            "in": "cpg-4-10",
            "text": "RSI is indicated for severe TBI"
          },
          {
            "in": "cpg-4-10",
            "text": "The target ETCO₂ for patients ventilated via an endotracheal tube is 30-35 mmHg"
          }
        ],
        "closeCall": "4.10 sends you here, but 9.3 names TBI in its indications, fentanyl and general principles, so it is not only a link back (principle 3)"
      },
      {
        "to": "cpg-5-8",
        "label": "used-together",
        "reason": "5.8 considers RSI if a seizure continues after midazolam and levetiracetam; 9.3 then keeps the full ketamine dose, not the reduced one",
        "words": [
          {
            "in": "cpg-5-8",
            "text": "Consider performing RSI if the seizure continues"
          },
          {
            "in": "cpg-9-3",
            "text": "Do not reduce the dose of ketamine in the setting of RSI for prolonged seizures"
          }
        ]
      },
      {
        "to": "cpg-12-10",
        "label": "used-together",
        "reason": "9.3 counts morbid obesity in the balance of risk; 12.10: they desaturate faster, so ramp and use a bougie routinely",
        "words": [
          {
            "in": "cpg-9-3",
            "text": "specific patient factors such as morbid obesity and pregnancy"
          },
          {
            "in": "cpg-12-10",
            "text": "causing the patient to desaturate faster than a non-obese patient"
          },
          {
            "in": "cpg-12-10",
            "text": "Routinely ramp the patient by elevating their upper body to align their ears with their sternal notch"
          },
          {
            "in": "cpg-12-10",
            "text": "Routinely use a bougie and anterior laryngeal manipulation"
          }
        ]
      },
      {
        "to": "cpg-5-6",
        "label": "can-look-like-this",
        "reason": "Meets the GCS and poor-breathing criteria, but GHB usually improves in 20-30 minutes with assisted ventilation, so 9.3 shifts RSI to hospital",
        "words": [
          {
            "in": "cpg-9-3",
            "text": "a trajectory of expected improvement such as GHB poisoning usually shifts the balance of risk toward RSI occurring in hospital"
          },
          {
            "in": "cpg-5-6",
            "text": "Commonly the patient requires assisted ventilation and improves rapidly after 20-30 minutes"
          }
        ],
        "closeCall": "9.3 names GHB as its example of an improving trajectory, not as a differential; drafted as a contrast because the same patient is treated differently there (principle 4)"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "page": "cpg-14-40"
      },
      {
        "page": "cpg-14-44"
      },
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notes": [
      "Fentanyl stays a chip although it is withheld without its indications, in shock and in a crash RSI: withheld only in some situations (principle 7)",
      "Oxygen: pre-oxygenation, and nasal prongs at 15 L/min during laryngoscopy if hypoxia is severe; 9.3's own device and flow, so 1.16 is not linked",
      "Midazolam is named only as already given for seizures (5.8's), so it is not a chip; 9.6's sedation, metaraminol and adrenaline are its general sequence, left to that tile (RL-AK)",
      "Suxamethonium's contraindications (malignant hyperthermia, paraplegia or quadriplegia, long-term muscle weakness, suspected hyperkalaemia) stay on its page: 9.3 names none of those situations (RL-AO)",
      "No reversal line for fentanyl: naloxone would undo intended sedation in an intubated patient, so principle 7 is not applied literally here (raised with the owner in the report)"
    ],
    "leftOut": [
      {
        "to": "cpg-9-7",
        "why": "Reached through 9.6, which sends you there (principle 3)"
      },
      {
        "to": "cpg-1-27",
        "why": "Same ketamine at 1 mg/kg, the dose 9.3 uses for delayed sequence intubation and in shock, but 9.3 names no confusion with dissociation (principle 4); the contrast belongs on 1.27's list if anywhere",
        "closeCall": true
      },
      {
        "to": "cpg-3-15",
        "why": "Sends ROSC patients for RSI backup; 9.3 holds the trajectory rule that matters (ROSC after prolonged arrest shifts RSI out of hospital)"
      },
      {
        "to": "cpg-1-8",
        "why": "Its PACE example is set during an RSI, but the team brief is 9.4's; it is on 9.4's list"
      },
      {
        "to": "cpg-7-2",
        "why": "7.2 says RSI doses are not in its tables but in 9.3, which has its own paediatric table"
      },
      {
        "to": "cpg-4-4",
        "why": "With 2.5, 12.8 and 12.14: they send patients here with their own caveats; the links belong on their lists"
      },
      {
        "to": "cpg-2-5",
        "why": "As 4.4"
      },
      {
        "to": "cpg-12-8",
        "why": "As 4.4"
      },
      {
        "to": "cpg-12-14",
        "why": "As 4.4"
      },
      {
        "to": "cpg-4-23",
        "why": "9.3's 'S: Shock' holds the rule (RSI usually in hospital, with concurrent resuscitation); 4.23 never mentions RSI"
      },
      {
        "to": "cpg-3-17",
        "why": "Suxamethonium's hyperkalaemia contraindication stays on its page (RL-AO); 9.3 names no hyperkalaemia"
      },
      {
        "to": "cpg-8-3",
        "why": "9.3 names pregnancy as a special circumstance, but 8.3 holds nothing on airway or RSI"
      },
      {
        "to": "cpg-1-16",
        "why": "9.3 states its own oxygen device and flow"
      }
    ],
    "cutFirst": [
      "cpg-12-10",
      "cpg-5-6"
    ]
  },
  "cpg-9-4": {
    "batch": 7,
    "tiles": [
      {
        "to": "cpg-9-3",
        "label": "used-together",
        "reason": "The procedure the checklist precedes; 9.3 decides 'Fentanyl (if indicated)': TBI, intracranial pathology or hypertension, never in shock",
        "words": [
          {
            "in": "cpg-9-4",
            "text": "Fentanyl (if indicated)"
          },
          {
            "in": "cpg-9-3",
            "text": "Withhold fentanyl if the above clinical indications are not present, or there are signs of shock"
          }
        ],
        "closeCall": "9.3 sends you here; kept because 9.4 holds no doses or indications at all, so what each line means is only in 9.3 (as 3.7 keeps the rhythm guidelines)"
      },
      {
        "to": "cpg-9-6",
        "label": "used-together",
        "reason": "'Post intubation sedation' and 'Metaraminol' are drawn up for 9.6: fentanyl 200 mcg with ketamine 200 mg in 20 ml, metaraminol 0.5-1 mg",
        "words": [
          {
            "in": "cpg-9-4",
            "text": "Post intubation sedation"
          },
          {
            "in": "cpg-9-6",
            "text": "Draw up 200 mcg of fentanyl in combination with 200 mg of ketamine"
          },
          {
            "in": "cpg-9-6",
            "text": "Administer an initial bolus of 0.5-1 mg metaraminol IV"
          }
        ]
      },
      {
        "to": "cpg-1-8",
        "label": "used-together",
        "reason": "9.4's roles and team brief are 1.8's team check, and 1.8's PACE example is an RSI: 'STOP the intubation attempt, we need to reoxygenate'",
        "words": [
          {
            "in": "cpg-9-4",
            "text": "Any concerns before proceeding?"
          },
          {
            "in": "cpg-1-8",
            "text": "Below is an example of PACE used during an RSI"
          },
          {
            "in": "cpg-1-8",
            "text": "STOP the intubation attempt, we need to reoxygenate the patient"
          }
        ],
        "closeCall": "9.4 never names 1.8; a chapter 1 guideline judged on its own (principle 1), kept because its one worked example is this procedure"
      },
      {
        "to": "cpg-9-2",
        "label": "similar",
        "reason": "The same preparation done before the CCP arrives: pre-oxygenation, ETCO₂, a running line, the PEEP valve, ETT holder and suction",
        "words": [
          {
            "in": "cpg-9-2",
            "text": "Pre-oxygenate by mask"
          },
          {
            "in": "cpg-9-2",
            "text": "Prepare a manual ventilation bag with PEEP valve"
          },
          {
            "in": "cpg-9-4",
            "text": "IV access patent. Running line attached"
          }
        ],
        "closeCall": "From 9.2 it is Used together; here Similar, because the CCP checks what 9.2's crew did rather than following it (direction principle)"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "page": "cpg-14-40"
      },
      {
        "page": "cpg-14-44"
      },
      {
        "page": "cpg-14-28"
      },
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notes": [
      "9.4 names 'Neuromuscular blocker' without choosing; Rocuronium and Suxamethonium are both chips because 9.3 gives either (close call: the other choice is no chip for an unnamed medicine)",
      "Post intubation sedation is fentanyl with ketamine (9.6), already chips. 'Running line attached' names no fluid, so 0.9% sodium chloride is not a chip"
    ],
    "leftOut": [
      {
        "to": "cpg-12-10",
        "why": "'Position optimised' is ramping in obesity, with a bougie and video laryngoscope; 9.4 names no obesity, and 9.3's list carries 12.10",
        "closeCall": true
      },
      {
        "to": "cpg-7-2",
        "why": "Holds a child's ETT size and length at lips, but 9.4 does not send you there and RSI doses are not in its tables",
        "closeCall": true
      },
      {
        "to": "cpg-1-16",
        "why": "9.4 states its own PEEP setting"
      },
      {
        "to": "cpg-9-7",
        "why": "Reached through 9.6"
      },
      {
        "to": "cpg-4-10",
        "why": "With 5.8: indications reach 9.4 through 9.3"
      },
      {
        "to": "cpg-5-8",
        "why": "As 4.10"
      }
    ],
    "cutFirst": [
      "cpg-9-2",
      "cpg-1-8"
    ]
  },
  "cpg-9-6": {
    "batch": 7,
    "tiles": [
      {
        "to": "cpg-9-7",
        "label": "used-together",
        "reason": "9.6 ventilates by 9.7: settings by lung type, FiO₂ titrated to an SpO₂ of 94-98%, and action cards when it goes wrong",
        "words": [
          {
            "in": "cpg-9-6",
            "text": "Ventilate using the 'mechanical ventilation' guideline"
          },
          {
            "in": "cpg-9-7",
            "text": "Provided pulse oximetry is reliable FiO₂ should be adjusted to maintain an SpO₂ of 94-98%"
          },
          {
            "in": "cpg-9-7",
            "text": "Use the action cards to troubleshoot the following problems"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "9.6 sends a child's sedation, rocuronium, metaraminol and adrenaline there: the post intubation mix is its own row, and adrenaline the 'not cardiac arrest' row",
        "words": [
          {
            "in": "cpg-9-6",
            "text": "For a child administer the volume described in the paediatric drug dose tables"
          },
          {
            "in": "cpg-7-2",
            "text": "Fentanyl and ketamine IV for post intubation sedation"
          },
          {
            "in": "cpg-7-2",
            "text": "Adrenaline IV (not cardiac arrest)"
          }
        ]
      },
      {
        "to": "cpg-4-10",
        "label": "used-together",
        "reason": "After TBI, metaraminol starts below 120 mmHg systolic, and raised ICP (signs include severe hypertension with tachycardia) gets sodium bicarbonate",
        "words": [
          {
            "in": "cpg-4-10",
            "text": "if the systolic blood pressure is less than 120 mmHg in an adult"
          },
          {
            "in": "cpg-4-10",
            "text": "If the patient has been intubated and has clinical signs of raised intracranial pressure"
          },
          {
            "in": "cpg-4-10",
            "text": "Severe hypertension with bradycardia or tachycardia"
          },
          {
            "in": "cpg-9-6",
            "text": "Increase the dose and frequency of administration if the patient has hypertension and tachycardia"
          }
        ],
        "closeCall": "9.6 never names TBI; drafted as a gap link (principle 3, RL-AE): 9.6's 'hypotensive' has no number, and its sign of light sedation overlaps 4.10's sign of raised ICP"
      },
      {
        "to": "cpg-3-15",
        "label": "used-together",
        "reason": "After arrest, 9.6 applies only once ROSC is sustained; 3.15 sets the target for the same fluid and metaraminol: systolic 100 mmHg or more",
        "words": [
          {
            "in": "cpg-9-6",
            "text": "this guideline should only be used if sustained ROSC occurs"
          },
          {
            "in": "cpg-3-15",
            "text": "targeting a systolic BP of greater than or equal to 100 mmHg in an adult"
          }
        ],
        "closeCall": "3.15 sends you here, and principle 3 gives no link back to a guideline that only sends you here; drafted because 9.6 names ROSC and 3.15 holds the blood pressure target 9.6 lacks"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-23"
      },
      {
        "page": "cpg-14-40"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-28"
      },
      {
        "page": "cpg-14-3"
      }
    ],
    "notes": [
      "Adrenaline stays a chip with no line although 9.6 says not to give it as an IV infusion under five: only the route is withheld (principle 7)",
      "Rocuronium's page says to withhold it if possible in an adult with a very poor prognosis; 9.6 says the same in its own words (sedation without neuromuscular blockade if end of life care in ED is likely), so no line (RL-AO)",
      "9.6 never names oxygen (9.7 sets the FiO₂), so it is not a chip",
      "No reversal line for fentanyl, as for 9.3 (raised with the owner in the report)",
      "The 4.10 and 3.15 tiles give the two blood pressure targets for the same vasopressor sequence, 120 and 100 mmHg systolic"
    ],
    "leftOut": [
      {
        "to": "cpg-9-3",
        "why": "Sends you here ('using the post intubation guideline'); 9.6 also covers intubation without RSI and after arrest, and 9.3's list carries 9.6 (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-9-4",
        "why": "Draws up 9.6's medicines; its own list carries 9.6"
      },
      {
        "to": "cpg-3-13",
        "why": "The same 500 ml, metaraminol then adrenaline, but 9.6 holds its own sequence (principle 5)"
      },
      {
        "to": "cpg-3-12",
        "why": "9.6 holds its own adrenaline for a patient hypotensive and bradycardic"
      },
      {
        "to": "cpg-1-14",
        "why": "9.6's 'end of life care within the emergency department' is about withholding paralysis; 1.14 is care at home"
      },
      {
        "to": "cpg-12-10",
        "why": "Its ventilation advice belongs with 9.7, and 9.6's lower doses for small or frail patients hold the sedation rule"
      },
      {
        "to": "cpg-1-16",
        "why": "9.6 gives no oxygen"
      }
    ],
    "cutFirst": [
      "cpg-3-15",
      "cpg-4-10"
    ]
  },
  "cpg-9-7": {
    "batch": 7,
    "tiles": [
      {
        "to": "cpg-9-6",
        "label": "used-together",
        "reason": "'Plan for ongoing sedation and neuromuscular blockade': 9.6's fentanyl-ketamine and rocuronium, given more often if hypertensive and tachycardic",
        "words": [
          {
            "in": "cpg-9-7",
            "text": "Plan for ongoing sedation and neuromuscular blockade"
          },
          {
            "in": "cpg-9-6",
            "text": "Increase the dose and frequency of administration if the patient has hypertension and tachycardia"
          }
        ],
        "closeCall": "9.6 sends you here; kept because 9.7 names the sedation plan but holds none of it"
      },
      {
        "to": "cpg-4-10",
        "label": "used-together",
        "reason": "4.10 targets an ETCO₂ of 30-35 mmHg in every ventilated TBI, and after bicarbonate expects to raise the rate about 20% for 5-15 minutes",
        "words": [
          {
            "in": "cpg-9-7",
            "text": "Mild hyperventilation to ETCO₂ of 30-35 mmHg"
          },
          {
            "in": "cpg-4-10",
            "text": "The target ETCO₂ for patients ventilated via an endotracheal tube is 30-35 mmHg"
          },
          {
            "in": "cpg-4-10",
            "text": "Anticipate the possibility that an increase in the ventilation rate by approximately 20% may be needed"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "used-together",
        "reason": "Bronchospasm: 2.1 keeps the rate at six a minute, and says shock is usually hyperinflation, not tension; decompress only on very convincing signs",
        "words": [
          {
            "in": "cpg-9-7",
            "text": "Monitor for dynamic hyperinflation and tension pneumothorax"
          },
          {
            "in": "cpg-2-1",
            "text": "the ventilation rate must be kept at six breaths/minute in patients receiving positive pressure ventilation for immediately life-threatening asthma"
          },
          {
            "in": "cpg-2-1",
            "text": "the cause is usually dynamic hyperinflation rather than tension pneumothorax"
          },
          {
            "in": "cpg-2-1",
            "text": "Chest decompression should only be undertaken if there are very convincing clinical signs of a tension pneumothorax"
          }
        ]
      },
      {
        "to": "cpg-4-18",
        "label": "used-together",
        "reason": "DOPES 'P': 4.18 decompresses every ventilated patient by finger thoracostomy, and reopens the wound if signs recur",
        "words": [
          {
            "in": "cpg-9-7",
            "text": "Decompress the chest if tension pneumothorax is suspected, preferably by finger thoracostomy"
          },
          {
            "in": "cpg-4-18",
            "text": "If the patient is ventilated or is peri-arrest/in cardiac arrest"
          },
          {
            "in": "cpg-4-18",
            "text": "Reopen the thoracostomy wounds if signs of tension pneumothorax recur"
          }
        ]
      },
      {
        "to": "cpg-1-16",
        "label": "used-together",
        "reason": "When troubleshooting fails, 9.7 goes to manual ventilation: 1.16's bag at 10 L/min with PEEP 5 cmH₂O, none during arrest",
        "words": [
          {
            "in": "cpg-9-7",
            "text": "disconnect the patient from the mechanical ventilator and commence manual ventilation"
          },
          {
            "in": "cpg-1-16",
            "text": "Manual ventilation bag 10 litres/minute"
          },
          {
            "in": "cpg-1-16",
            "text": "Apply PEEP at 5 cmH₂O for all other conditions"
          },
          {
            "in": "cpg-1-16",
            "text": "Do not attach PEEP during cardiac arrest"
          }
        ],
        "closeCall": "9.7 never names 1.16; a gap link (principle 3) for the fallback, and the weakest tile"
      },
      {
        "to": "cpg-2-5",
        "label": "similar",
        "reason": "Both set positive pressure by condition, start PEEP or EPAP at 5 cmH₂O and use it with caution in shock; NIV is for patients still breathing",
        "words": [
          {
            "in": "cpg-9-7",
            "text": "PEEP reduces venous return to the heart and should be used with caution in patients with signs of shock"
          },
          {
            "in": "cpg-2-5",
            "text": "5 cmH₂O expiratory positive airway pressure (EPAP)"
          },
          {
            "in": "cpg-2-5",
            "text": "Ineffective breathing or inadequate ventilatory drive"
          }
        ],
        "closeCall": "A shared process (setting positive pressure by lung type, principle 5) rather than a shared topic; neither names the other"
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notes": [
      "Oxygen is 9.7's only medicine (FiO₂ 1.0, titrated to an SpO₂ of 94-98%); sedation and paralysis are 9.6's, left to that tile (RL-AK)",
      "9.7 gives hyperventilation to 30-35 mmHg for raised intracranial pressure; 4.10 targets 30-35 mmHg for every ventilated severe TBI. 9.7's obstructive column says 6-8/min; 2.1 says the rate 'must be kept at six' in immediately life-threatening asthma. Each tile quotes its own guideline; not reported (as RL-AG)"
    ],
    "leftOut": [
      {
        "to": "cpg-12-10",
        "why": "9.7's restrictive column names obesity and already holds 12.10's advice (PEEP 10 cmH₂O, higher relief pressure, raising the head)",
        "closeCall": true
      },
      {
        "to": "cpg-2-2",
        "why": "In the obstructive column; 2.2's 88-92% target is for a patient breathing for themselves, and 9.7 sets its own target"
      },
      {
        "to": "cpg-11-1",
        "why": "Aspiration is in the restrictive column; 11.1 holds ventilation during arrest, which 9.7 excludes"
      },
      {
        "to": "cpg-3-14",
        "why": "9.7 is for intubated patients not in cardiac arrest; 3.14 holds arrest ventilation"
      },
      {
        "to": "cpg-9-3",
        "why": "Reaches 9.7 through 9.6"
      },
      {
        "to": "cpg-7-2",
        "why": "9.7 holds its own child ventilation rates; 7.2 holds no ventilator settings"
      },
      {
        "to": "cpg-2-9",
        "why": "Bronchiolitis is in the obstructive column, but 9.7 says seek clinical advice under five"
      },
      {
        "to": "cpg-3-15",
        "why": "States its own ETCO₂ target, 35-45 mmHg, 9.7's normal-lung target"
      }
    ],
    "cutFirst": [
      "cpg-1-16",
      "cpg-2-5"
    ]
  },
  "cpg-1-16": {
    "batch": 7,
    "tiles": [
      {
        "to": "cpg-2-2",
        "label": "used-together",
        "reason": "1.16's commonest patient at risk of hypercarbia: 2.2 starts oxygen only below 88%, not 92%, then titrates to 88-92%",
        "words": [
          {
            "in": "cpg-1-16",
            "text": "Patients at high risk of hypercarbia include patients with COPD"
          },
          {
            "in": "cpg-2-2",
            "text": "Only administer oxygen if the patient has an SpO₂ less than 88%"
          },
          {
            "in": "cpg-2-2",
            "text": "Titrate the oxygen flow to maintain an SpO₂ of 88-92%"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "used-together",
        "reason": "1.16 sends an adult with cardiogenic pulmonary oedema there: PEEP at 10 cmH₂O, up to 15, not 1.16's 5",
        "words": [
          {
            "in": "cpg-1-16",
            "text": "if the patient is an adult and has cardiogenic pulmonary oedema"
          },
          {
            "in": "cpg-3-6",
            "text": "Apply PEEP at 10 cmH₂O"
          },
          {
            "in": "cpg-3-6",
            "text": "Consider increasing PEEP to 15 cmH₂O if the patient is not improving"
          }
        ]
      },
      {
        "to": "cpg-5-4",
        "label": "used-together",
        "reason": "1.16 sends smoke inhalation there: oxygen only for suspected CO, by reservoir mask at 10 L/min, and SpO₂ is unreliable",
        "words": [
          {
            "in": "cpg-1-16",
            "text": "should be reserved for patients that have suspected CO poisoning"
          },
          {
            "in": "cpg-5-4",
            "text": "Administer oxygen via a reservoir mask at 10 litres/minute if"
          },
          {
            "in": "cpg-5-4",
            "text": "Measurement of SpO₂ is unreliable if the patient has CO poisoning"
          }
        ]
      },
      {
        "to": "cpg-7-3",
        "label": "used-together",
        "reason": "1.16 keeps PEEP at 5 cmH₂O for newborns even in arrest; 7.3 ventilates without oxygen first, adding 10 L/min if the heart rate stays at 100 or below",
        "words": [
          {
            "in": "cpg-1-16",
            "text": "Apply PEEP at 5 cmH₂O, including during cardiac arrest"
          },
          {
            "in": "cpg-1-16",
            "text": "Routine oxygen administration during neonatal resuscitation appears to make outcomes worse"
          },
          {
            "in": "cpg-7-3",
            "text": "Ventilate at a rate of 60/minute, using PEEP set to 5 cmH₂O, initially without added oxygen"
          },
          {
            "in": "cpg-7-3",
            "text": "add oxygen at 10 litres/minute if the heart rate fails to rise above 100/minute after two minutes"
          }
        ]
      },
      {
        "to": "cpg-2-5",
        "label": "used-together",
        "reason": "When oxygen is not enough: 2.5's CPAP for an SpO₂ below 92% despite treatment (88% in COPD), the PEEP effect 1.16 explains",
        "words": [
          {
            "in": "cpg-2-5",
            "text": "An SpO₂ of less than 92% due to a respiratory problem despite treatment"
          },
          {
            "in": "cpg-2-5",
            "text": "less than 88% if COPD or known chronic hypoxia"
          },
          {
            "in": "cpg-1-16",
            "text": "PEEP improves oxygenation and reduces work of breathing"
          }
        ],
        "closeCall": "1.16 never names 2.5; a gap link (principle 3) for the next step when its own targets are not met"
      },
      {
        "to": "cpg-4-10",
        "label": "used-together",
        "reason": "A 'specific indication': 4.10 gives oxygen routinely in severe TBI, even at an SpO₂ of 92% or more, usually by simple mask at 6 L/min",
        "words": [
          {
            "in": "cpg-1-16",
            "text": "or a specific indication as described within these CPGs"
          },
          {
            "in": "cpg-4-10",
            "text": "even if their SpO₂ is greater than or equal to 92%"
          },
          {
            "in": "cpg-4-10",
            "text": "for most patients a simple mask at 6 litres/minute is appropriate"
          }
        ],
        "closeCall": "One example of the guidelines that give oxygen whatever the SpO₂ (also 13.6, 11.2, 5.1, 4.13, 1.27); 4.10 chosen as the highest-stakes. Could be dropped, or the others added"
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notes": [
      "1.16 is in effect oxygen's medicine page (oxygen has none in chapter 14), but it is drafted as a condition list: a medicine-page \"Used in\" row would list most of the CPGs",
      "Nothing is \"not given here\": oxygen is withheld only in some situations (no indication, smoke without CO, after bleomycin, confined spaces), so it stays a chip (principle 7)"
    ],
    "leftOut": [
      {
        "to": "cpg-9-7",
        "why": "Ventilated patients are titrated to 94-98%, not 1.16's 92-96%; a CCP reference 1.16 does not send you to (principle 2)",
        "closeCall": true
      },
      {
        "to": "cpg-13-6",
        "why": "With 11.2, 5.1, 4.13 and 1.27: other specific indications for oxygen; 4.10 is the one example kept",
        "closeCall": true
      },
      {
        "to": "cpg-11-2",
        "why": "As 13.6"
      },
      {
        "to": "cpg-5-1",
        "why": "As 13.6"
      },
      {
        "to": "cpg-4-13",
        "why": "As 13.6"
      },
      {
        "to": "cpg-1-27",
        "why": "As 13.6"
      },
      {
        "to": "cpg-3-14",
        "why": "1.16 holds the arrest rule (no PEEP during CPR); 3.14 says only 'Oxygen flow and supply adequate' (principle 3)"
      },
      {
        "to": "cpg-12-10",
        "why": "Repeats 1.16's list of patients at risk of hypercarbia"
      },
      {
        "to": "cpg-2-9",
        "why": "1.16 holds the warning about an exhausted small child and the bag's valves; 2.9's list carries 1.16"
      },
      {
        "to": "cpg-2-1",
        "why": "Oxygen-driven nebulisers; the difference is carried by the 2.2 tile"
      },
      {
        "to": "cpg-4-4",
        "why": "Repeats the smoke rule and also sends you to 5.4, which is linked"
      },
      {
        "to": "cpg-5-7",
        "why": "1.16 names nitrites only as making pulse oximetry unreliable"
      },
      {
        "to": "cpg-1-17",
        "why": "1.16 holds its own pulse oximetry guidance"
      }
    ],
    "cutFirst": [
      "cpg-4-10",
      "cpg-2-5"
    ]
  },
  "cpg-1-27": {
    "batch": 7,
    "tiles": [
      {
        "to": "cpg-4-15",
        "label": "used-together",
        "reason": "1.27's 'limb alignment': 4.15 relocates a wrist, knee or ankle under its dose and checklist, unless hospital is under 15 minutes away",
        "words": [
          {
            "in": "cpg-1-27",
            "text": "for example limb alignment or cardioversion"
          },
          {
            "in": "cpg-4-15",
            "text": "Administer 1 mg/kg of ketamine IV (up to a maximum of 150 mg) to achieve dissociation"
          },
          {
            "in": "cpg-4-15",
            "text": "unless time to hospital is less than 15 minutes"
          }
        ],
        "closeCall": "4.15 sends you here; kept because 1.27 holds no indication, so when dissociation is used lives only in the procedure guidelines (as 3.7 keeps the rhythm guidelines)"
      },
      {
        "to": "cpg-3-8",
        "label": "used-together",
        "reason": "1.27's 'cardioversion': required unless unconscious; a paramedic without an ICP/CCP seeks clinical advice first (also 3.9)",
        "words": [
          {
            "in": "cpg-3-8",
            "text": "Dissociation is required prior to cardioversion unless the patient is unconscious"
          },
          {
            "in": "cpg-3-8",
            "text": "Paramedics should seek clinical advice if dissociation is required for cardioversion and an ICP/CCP is not immediately available"
          }
        ],
        "closeCall": "3.9 has the same words and 3.11 the action list; 3.8 chosen as the rhythm cardioverted at the lowest grade. 1.27 says nothing on practice level, so the paramedic rule is part of the reason (RL-AA)"
      },
      {
        "to": "cpg-5-1",
        "label": "can-look-like-this",
        "reason": "1.27 sends agitation there: same 1 mg/kg IV (max 150 mg), but given every five minutes as required, not repeated only once",
        "words": [
          {
            "in": "cpg-1-27",
            "text": "if the patient requires sedation for control of agitation"
          },
          {
            "in": "cpg-1-27",
            "text": "1 mg/kg IV up to a maximum of 150 mg. This may be repeated once"
          },
          {
            "in": "cpg-5-1",
            "text": "1 mg/kg of ketamine IV (up to a maximum of 150 mg) every five minutes as required"
          }
        ]
      },
      {
        "to": "cpg-1-18",
        "label": "can-look-like-this",
        "reason": "Same ketamine at a fifth of the dose: 0.2 mg/kg (max 20 mg) there; a patient already given its opiates has a caution, so halve 1.27's dose",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "0.2 mg/kg IV for an adult, up to a maximum of 20 mg"
          },
          {
            "in": "cpg-1-18",
            "text": "for analgesia (as opposed to dissociation)"
          },
          {
            "in": "cpg-1-27",
            "text": "Halve all doses if a caution is present"
          },
          {
            "in": "cpg-14-23",
            "text": "Concurrent administration of opiates or midazolam"
          }
        ],
        "closeCall": "1.27 never names 1.18; 1.18 tells the two uses apart (RL-AN), and this is the mirror of 1.18's tile. The halving is a caution on 14.23, the chip's page"
      },
      {
        "to": "cpg-4-13",
        "label": "similar",
        "reason": "Same oxygen, one person monitoring and bag and mask ready, but 4.13's low-dose midazolam keeps the patient obeying commands at all times",
        "words": [
          {
            "in": "cpg-1-27",
            "text": "One person monitoring airway, breathing and vital signs"
          },
          {
            "in": "cpg-4-13",
            "text": "During midazolam administration the patient must be able to obey commands at all times"
          },
          {
            "in": "cpg-4-13",
            "text": "Have a manual ventilation bag and mask immediately available"
          }
        ],
        "closeCall": "Neither names the other; a shared process (procedural sedation with the same preparation, principle 5) at a different depth"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-23"
      },
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-31",
        "reason": "routinely, for hallucinations after ketamine: with ketamine it commonly reduces the level of consciousness, and most hallucinations settle with explanation and time (14.23's words; RL-AJ)",
        "words": [
          {
            "in": "cpg-14-23",
            "text": "Do not treat hallucinations routinely with midazolam because the combination of midazolam and ketamine is commonly associated with a reduced level of consciousness"
          },
          {
            "in": "cpg-14-23",
            "text": "Most hallucinations will settle with a combination of explanation and time"
          }
        ],
        "closeCall": "Not absolute: 14.23 allows low-dose IV midazolam for severe hallucinations if the patient obeys commands and is stable. Drafted under RL-AJ (the page of a medicine 1.27 gives); the other choice is to leave it on 14.23"
      }
    ],
    "notes": [
      "Ketamine's cautions (altered consciousness, shock, opiates or midazolam, 75 or older, under five) stay on its page; 1.27's 'halve all doses if a caution is present' points there, and the 1.18 tile names the commonest one (RL-AO)",
      "1.27 is short and holds no indication: its tiles are the procedures it names and the other ketamine and sedation uses it must not be confused with"
    ],
    "leftOut": [
      {
        "to": "cpg-3-11",
        "why": "The cardioversion action list ('Ensure the patient is dissociated if indicated'); the 3.8 tile holds when it is indicated",
        "closeCall": true
      },
      {
        "to": "cpg-3-9",
        "why": "Same dissociation words as 3.8, named in its tile"
      },
      {
        "to": "cpg-4-11",
        "why": "Requests ICP/CCP backup if dissociation is likely; the 4.15 tile carries limb alignment and the 3.8 tile the practice-level rule",
        "closeCall": true
      },
      {
        "to": "cpg-7-2",
        "why": "Holds the 10 mg/ml dilution for a child's dissociation, but 1.27 does not send you there and gives its dose per kg; 1.18's list carries the 7.2 contrast",
        "closeCall": true
      },
      {
        "to": "cpg-9-3",
        "why": "Ketamine 2 mg/kg for anaesthesia with neuromuscular blockade; 1.27 names no confusion with RSI (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-4-18",
        "why": "Considers a dissociative dose before finger thoracostomy; the link belongs on its list"
      },
      {
        "to": "cpg-8-2",
        "why": "Considers dissociation for bimanual compression; the link belongs on its list"
      },
      {
        "to": "cpg-1-3",
        "why": "Uses a paramedic giving ketamine for dissociation as its example; the 3.8 tile carries the clinical-advice rule"
      },
      {
        "to": "cpg-1-5",
        "why": "'Informed consent gained if appropriate' is general (principle 1)"
      },
      {
        "to": "cpg-1-16",
        "why": "1.27 holds its own rule, 'Oxygen being administered'"
      },
      {
        "to": "cpg-12-9",
        "why": "The 75-and-over caution is on 14.23's page (RL-AO)"
      }
    ],
    "cutFirst": [
      "cpg-4-13",
      "cpg-5-1"
    ]
  },
  "cpg-6-2": {
    "batch": 8,
    "tiles": [
      {
        "to": "cpg-12-16",
        "label": "used-together",
        "reason": "6.2 never says it: after over a month of steroids, an infection at status three or worse needs 12.16's hydrocortisone; 6.2 counts oral steroids only as a feature of concern",
        "words": [
          {
            "in": "cpg-6-2",
            "text": "Impaired immune system (illness or drugs, including oral steroids)"
          },
          {
            "in": "cpg-12-16",
            "text": "taking a steroid (for example prednisone or dexamethasone) for more than one month"
          },
          {
            "in": "cpg-12-16",
            "text": "An illness such as infection"
          },
          {
            "in": "cpg-12-16",
            "text": "They should be administered hydrocortisone for any illness or injury where their status is three or worse"
          }
        ],
        "closeCall": "6.2 never names adrenal insufficiency; drafted as a gap link (principle 3, RL-AE) because 12.16 names infection as the stress and 6.2 names the steroids. 12.16 already links 6.2 the other way"
      },
      {
        "to": "cpg-1-14",
        "label": "used-together",
        "reason": "In the last days of life antibiotics are not routinely given, as they can prolong dying; 1.14 calls treating sepsis or hypotension usually inappropriate",
        "words": [
          {
            "in": "cpg-6-2",
            "text": "Antibiotics should not routinely be administered to patients who are receiving care during the last days of life, as they can prolong the dying process"
          },
          {
            "in": "cpg-1-14",
            "text": "It is usually inappropriate to commence treatment for sepsis or hypotension"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "6.2 sends you there for a child's metaraminol boluses and the 'not cardiac arrest' 1:1,000,000 adrenaline boluses",
        "words": [
          {
            "in": "cpg-6-2",
            "text": "see the paediatric drug dose tables"
          },
          {
            "in": "cpg-7-2",
            "text": "Metaraminol IV 0.1 mg/ml"
          },
          {
            "in": "cpg-7-2",
            "text": "Adrenaline IV (not cardiac arrest)"
          }
        ]
      },
      {
        "to": "cpg-6-3",
        "label": "can-look-like-this",
        "reason": "6.2 sends suspected meningococcal septicaemia there: ceftriaxone without 6.2's age and 30-minute limits, IM if no IV, and backup must be requested",
        "words": [
          {
            "in": "cpg-6-2",
            "text": "See the 'meningococcal septicaemia' guideline if this is suspected"
          },
          {
            "in": "cpg-6-2",
            "text": "Time to hospital is greater than 30 minutes"
          },
          {
            "in": "cpg-14-9",
            "text": "Suspected meningococcal septicaemia"
          },
          {
            "in": "cpg-6-3",
            "text": "Administer the dose IM if IV access cannot be immediately obtained"
          },
          {
            "in": "cpg-6-3",
            "text": "Backup must be requested from an ICP/CCP"
          }
        ]
      },
      {
        "to": "cpg-3-10",
        "label": "can-look-like-this",
        "reason": "New AF is common in elderly sepsis; 3.10 then gives no rate control, as metoprolol or amiodarone may drop cardiac output, until sepsis is treated in hospital",
        "words": [
          {
            "in": "cpg-6-2",
            "text": "New onset of tachydysrhythmia (particularly atrial fibrillation) is common in the elderly with sepsis"
          },
          {
            "in": "cpg-3-10",
            "text": "If this is considered possible, do not administer medicines for rate control"
          },
          {
            "in": "cpg-3-10",
            "text": "it is crucial that the underlying condition is treated in hospital before administering metoprolol or amiodarone"
          }
        ],
        "closeCall": "6.2 names AF as a sign of sepsis rather than a differential; drafted because 3.10 says septic shock \"must be ruled out\" and its rate control would harm here (principle 4). Metoprolol and amiodarone get no \"Not given here\" line: 6.2 gives neither and 3.10 does not send AF here (RL-AJ), so the tile carries it"
      },
      {
        "to": "cpg-3-13",
        "label": "similar",
        "reason": "Same metaraminol, then adrenaline if unresponsive or bradycardic, but sepsis gets 1-2 litres; cardiogenic shock only 500 ml, repeated once",
        "words": [
          {
            "in": "cpg-6-2",
            "text": "1-2 litres for an adult"
          },
          {
            "in": "cpg-3-13",
            "text": "Administer 500 ml IV. This may be repeated once, if required"
          },
          {
            "in": "cpg-6-2",
            "text": "Consider administering adrenaline IV if the blood pressure is unresponsive to metaraminol, or the patient is hypotensive and bradycardic"
          }
        ],
        "closeCall": "6.2 never names cardiogenic shock; kept as Similar for the shared vasopressor process (principle 5) and the fluid contrast, as 3.13 keeps 6.2"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-49"
      },
      {
        "page": "cpg-14-9"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-28"
      },
      {
        "page": "cpg-14-3"
      }
    ],
    "notes": [
      "Oxygen is not a chip: 6.2 never gives it. \"New need for oxygen via reservoir mask\" is a feature in its table, not an instruction (as 5.5)",
      "Cefazolin and ceftriaxone are \"not routinely\" given in the last days of life: withheld only in some situations, so they stay chips with no line, and the 1.14 tile carries it (principle 7, RL-AO)",
      "Hydrocortisone is not a chip: 6.2 never sends patients to 12.16, so the 12.16 tile carries it (RL-AK). Ketamine appears only in 6.2's version history"
    ],
    "leftOut": [
      {
        "to": "cpg-6-4",
        "why": "Sends suspected sepsis here; the same 1 g cefazolin, but 6.4 gives it only to a patient not referred on. The contrast belongs on 6.4's list (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-12-9",
        "why": "Its beta-blocker that may stop a tachycardia matters against 6.2's heart rate above 130, but 6.2 holds its own elderly signs (a fall in temperature, new AF, a fall in blood pressure without hypotension, residential care) (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-5-3",
        "why": "Names severe sepsis as a cause, particularly in young children, but 6.2 never mentions glucose; 6.3 holds the glucose check for meningococcal septicaemia",
        "closeCall": true
      },
      {
        "to": "cpg-6-10",
        "why": "Sends presumed sepsis here; the link belongs on 6.10's list (principle 3)"
      },
      {
        "to": "cpg-6-7",
        "why": "As 6.10"
      },
      {
        "to": "cpg-6-8",
        "why": "As 6.10"
      },
      {
        "to": "cpg-6-6",
        "why": "Uses 6.2's susceptibility factors to lower its threshold; the link belongs on 6.6's list"
      },
      {
        "to": "cpg-1-13",
        "why": "6.2's advance care plan point is carried by the 1.14 tile, whose first step is to follow the plan"
      },
      {
        "to": "cpg-11-4",
        "why": "Names sepsis as a cause to rule out; the link belongs on 11.4's list"
      },
      {
        "to": "cpg-12-2",
        "why": "Checks for sepsis before flushing a catheter; the link belongs on 12.2's list"
      },
      {
        "to": "cpg-12-13",
        "why": "Hypovolaemia triggers 6.2's fluids, but 6.2 holds its own volumes"
      },
      {
        "to": "cpg-1-12",
        "why": "6.2 holds its own helicopter criteria"
      },
      {
        "to": "cpg-1-16",
        "why": "6.2 gives no oxygen"
      }
    ],
    "cutFirst": [
      "cpg-3-13",
      "cpg-3-10"
    ]
  },
  "cpg-6-3": {
    "batch": 8,
    "tiles": [
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "6.3 sends you there for a child's ceftriaxone, IV at 200 mg/ml or IM at 400 mg/ml split into two syringes, and the metaraminol and adrenaline boluses",
        "words": [
          {
            "in": "cpg-6-3",
            "text": "See the paediatric drug dose tables for a child"
          },
          {
            "in": "cpg-7-2",
            "text": "Ceftriaxone IV 200 mg/ml"
          },
          {
            "in": "cpg-7-2",
            "text": "Ceftriaxone IM 400 mg/ml"
          },
          {
            "in": "cpg-7-2",
            "text": "Draw up 2.5 ml in each of two syringes"
          },
          {
            "in": "cpg-7-2",
            "text": "Metaraminol IV 0.1 mg/ml"
          }
        ]
      },
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "Hypoglycaemia is common here and 6.3 says treat accordingly: 5.3's glucose, though glucagon may fail in sepsis (14.15)",
        "words": [
          {
            "in": "cpg-6-3",
            "text": "Hypoglycaemia is common in patients with meningococcal septicaemia"
          },
          {
            "in": "cpg-6-3",
            "text": "Measure the blood glucose concentration and treat accordingly"
          },
          {
            "in": "cpg-5-3",
            "text": "100 ml of 10% glucose IV for an adult"
          },
          {
            "in": "cpg-14-15",
            "text": "Has sepsis"
          }
        ]
      },
      {
        "to": "cpg-6-9",
        "label": "used-together",
        "reason": "6.3's first step is droplet PPE; 6.9's table lists meningococcal disease as droplet, with an N95 mask for aerosol procedures",
        "words": [
          {
            "in": "cpg-6-3",
            "text": "Don droplet level PPE"
          },
          {
            "in": "cpg-6-9",
            "text": "Meningococcal disease | Droplet"
          },
          {
            "in": "cpg-6-9",
            "text": "Aerosol procedures"
          }
        ]
      },
      {
        "to": "cpg-1-3",
        "label": "used-together",
        "reason": "Antibiotics for meningococcal septicaemia are one of 1.3's few life-saving treatments that may be given outside one's authorised medicines, if clinical advice can't be reached",
        "words": [
          {
            "in": "cpg-1-3",
            "text": "Antibiotic administration for meningococcal septicaemia"
          },
          {
            "in": "cpg-1-3",
            "text": "provided they have made all reasonable attempts to obtain clinical advice"
          },
          {
            "in": "cpg-6-3",
            "text": "antibiotics should be administered out-of-hospital whenever possible"
          }
        ],
        "closeCall": "6.3 never mentions it; kept as rare, high-stakes care (principle 2): ceftriaxone is authorised for Paramedics, ICPs and CCPs only (14.9), so this is what lets an EMT give it. A chapter 1 guideline judged on its own (principle 1); 1.3 also names chest decompression, so it may belong on 4.18 too"
      },
      {
        "to": "cpg-6-6",
        "label": "can-look-like-this",
        "reason": "Early meningococcal septicaemia looks like flu: no antibiotics without clear signs such as petechiae, so re-examine the skin every 10-15 minutes",
        "words": [
          {
            "in": "cpg-6-3",
            "text": "Patients with early meningococcal septicaemia commonly have non-specific influenza-like symptoms"
          },
          {
            "in": "cpg-6-3",
            "text": "the patient's skin should be re-examined every 10-15 minutes looking for new petechiae"
          },
          {
            "in": "cpg-6-6",
            "text": "Include an assessment for signs of meningococcal septicaemia"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "can-look-like-this",
        "reason": "Meningitis is a different disease: antibiotics only on 6.2's criteria (12 or over, over 30 minutes away); endotoxin shock after antibiotics is rare in other sepsis",
        "words": [
          {
            "in": "cpg-6-3",
            "text": "Meningitis is inflammation of the meninges of the brain and is a completely different disease to meningococcal septicaemia"
          },
          {
            "in": "cpg-6-3",
            "text": "administration of antibiotics IV should only occur if they meet criteria as outlined in the 'bacterial sepsis' guideline"
          },
          {
            "in": "cpg-6-2",
            "text": "Time to hospital is greater than 30 minutes"
          },
          {
            "in": "cpg-6-3",
            "text": "It is rare for significant amounts of endotoxin to be released from other bacteria"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-9"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-28"
      },
      {
        "page": "cpg-14-3"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-25",
        "reason": "to dissolve IM ceftriaxone: in suspected meningococcal septicaemia the reduction in pain is not significant, so ceftriaxone is dissolved in 0.9% sodium chloride (14.9's words)",
        "words": [
          {
            "in": "cpg-14-9",
            "text": "In the setting of suspected meningococcal septicaemia this reduction in pain is not significant and ceftriaxone should be dissolved using 0.9% sodium chloride"
          }
        ],
        "closeCall": "Lignocaine would be a diluent, not a treatment, and the words are on a chip's page for this condition (RL-AJ); the other option is a note only"
      }
    ],
    "notes": [
      "Glucose is left to the 5.3 tile, as for 5.8 and 12.16 (close call: hypoglycaemia is common here in 6.3's own words, so glucose could be a chip). Glucagon gets no line: 14.15 says it may be ineffective in sepsis, not that it is withheld",
      "Ceftriaxone is \"not indicated unless there are clear clinical signs\": withheld only in some situations, so it stays a chip and the 6.6 tile carries it (principle 7)",
      "0.9% sodium chloride, metaraminol and adrenaline are also what 6.3 prepares for the endotoxin worsening of shock after antibiotics",
      "6.3 gives no oxygen. Its advice to personnel after close contact is carried by 6.9's 6.3 tile"
    ],
    "leftOut": [
      {
        "to": "cpg-6-10",
        "why": "Makes petechiae or purpura a red flag and names meningococcal septicaemia, but 6.3 names no fever, and 6.6 is its named look-alike; the link belongs on 6.10's list",
        "closeCall": true
      },
      {
        "to": "cpg-13-6",
        "why": "Holds meningitis as a headache mimic; 6.3 sends meningitis to 6.2's criteria, which the 6.2 tile carries"
      },
      {
        "to": "cpg-2-7",
        "why": "Names petechiae as a reason to think again; the link belongs on 2.7's list"
      },
      {
        "to": "cpg-3-13",
        "why": "Shares the vasopressors, but 6.2 is the closer sepsis guideline (principle 5)"
      },
      {
        "to": "cpg-1-12",
        "why": "6.3 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-1-3",
      "cpg-6-9"
    ]
  },
  "cpg-6-4": {
    "batch": 8,
    "tiles": [
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "6.4 sends suspected sepsis there: the same 1 g cefazolin for a soft tissue source, but only if over 30 minutes from hospital; 6.4 gives it only when not referred on",
        "words": [
          {
            "in": "cpg-6-4",
            "text": "If the patient has suspected bacterial sepsis, move to the 'bacterial sepsis' guideline"
          },
          {
            "in": "cpg-6-2",
            "text": "1 g cefazolin IV if the source of sepsis appears to be the soft tissues or a joint"
          },
          {
            "in": "cpg-6-2",
            "text": "Time to hospital is greater than 30 minutes"
          },
          {
            "in": "cpg-6-4",
            "text": "Administer 1 g cefazolin IV if the patient is not being directly referred to a medical facility or to an ECP"
          }
        ]
      },
      {
        "to": "cpg-12-12",
        "label": "used-together",
        "reason": "6.4 waits 20 minutes after cefazolin for severe allergy; medications are a common cause of anaphylaxis, and 12.12 treats it with early adrenaline",
        "words": [
          {
            "in": "cpg-6-4",
            "text": "Wait a minimum of 20 minutes before leaving, to ensure there are no signs or symptoms of severe allergy"
          },
          {
            "in": "cpg-12-12",
            "text": "food (particularly eggs, peanuts and shellfish) or medications"
          },
          {
            "in": "cpg-12-12",
            "text": "The most important priority is the early administration of adrenaline"
          }
        ]
      },
      {
        "to": "cpg-4-21",
        "label": "can-look-like-this",
        "reason": "4.21 sends a wound infection without systemic signs, even after a bite, to primary care; once cellulitis is associated with a bite wound, 6.4 makes it an ED red flag",
        "words": [
          {
            "in": "cpg-4-21",
            "text": "Signs of infection without systemic involvement"
          },
          {
            "in": "cpg-4-21",
            "text": "Secondary to a bite"
          },
          {
            "in": "cpg-6-4",
            "text": "Associated with a bite wound"
          }
        ],
        "closeCall": "6.4 names a bite wound but not 4.21; drafted because both guidelines take an infected bite and send it to different places (principle 4). Reading 4.21's \"signs of infection\" as cellulitis is clinical knowledge"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-49"
      }
    ],
    "notes": [
      "Paracetamol and ibuprofen are self-care advice (\"Take paracetamol and/or ibuprofen for analgesia\"), not given by personnel, so they are not chips (as 2.7's paracetamol). Ibuprofen's sepsis contraindication (14.21) gets no line: 6.4 sends suspected sepsis to 6.2",
      "6.4 gives no fluid: its IV line is for cefazolin and is removed before leaving"
    ],
    "leftOut": [
      {
        "to": "cpg-1-18",
        "why": "6.4 gives no analgesia, but severe pain is a red flag for deeper infection and a reason to refer, not a treatment 6.4 needs; 1.18 names no infection (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-6-7",
        "why": "The same age limit and flag-and-referral process, but it adds little beyond the 6.2 tile (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-6-10",
        "why": "Its single-joint and single-muscle flags (septic arthritis, fasciitis) repeat 6.4's own red flags"
      },
      {
        "to": "cpg-12-4",
        "why": "Names spreading inflammation; the link belongs on 12.4's list"
      },
      {
        "to": "cpg-7-2",
        "why": "Under 12s: seek clinical advice; 6.4 sends no dose there"
      }
    ],
    "cutFirst": [
      "cpg-4-21",
      "cpg-12-12"
    ]
  },
  "cpg-6-6": {
    "batch": 8,
    "tiles": [
      {
        "to": "cpg-6-9",
        "label": "used-together",
        "reason": "6.6 says don appropriate PPE; 6.9 makes viral respiratory illness airborne level, with the vehicle's doors open for ten minutes afterwards",
        "words": [
          {
            "in": "cpg-6-6",
            "text": "Don appropriate PPE"
          },
          {
            "in": "cpg-6-9",
            "text": "Viral respiratory illness | Airborne"
          },
          {
            "in": "cpg-6-9",
            "text": "Open all vehicle doors for ten minutes with nobody in the vehicle, if the infectious disease was airborne"
          }
        ]
      },
      {
        "to": "cpg-3-2",
        "label": "used-together",
        "reason": "Chest pain not clearly from breathing or coughing, cardiac in nature, or ischaemic on the 12 lead is treated as possible ischaemia: 3.2's aspirin and GTN",
        "words": [
          {
            "in": "cpg-6-6",
            "text": "The patient should be treated as possibly having myocardial ischaemia or myocarditis if"
          },
          {
            "in": "cpg-6-6",
            "text": "The pain is not clearly associated with the respiratory cycle or coughing"
          },
          {
            "in": "cpg-3-2",
            "text": "Administer 300 mg of aspirin PO"
          }
        ]
      },
      {
        "to": "cpg-6-3",
        "label": "can-look-like-this",
        "reason": "Very early meningococcal septicaemia can look like influenza; petechiae or purpura change it to 6.3's ceftriaxone and fluids",
        "words": [
          {
            "in": "cpg-6-6",
            "text": "which in the very early phase may be indistinguishable from viral respiratory illnesses, particularly influenza"
          },
          {
            "in": "cpg-6-3",
            "text": "Antibiotics are not indicated unless there are clear clinical signs of meningococcal septicaemia such as petechiae or purpura"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "can-look-like-this",
        "reason": "Mottled skin or new altered mental status are red flags here; in 6.2 they indicate antibiotics if 12 or over and over 30 minutes from hospital",
        "words": [
          {
            "in": "cpg-6-6",
            "text": "Mottled or ashen appearance"
          },
          {
            "in": "cpg-6-2",
            "text": "Objective evidence of new onset of an altered mental status"
          },
          {
            "in": "cpg-6-2",
            "text": "Time to hospital is greater than 30 minutes"
          }
        ],
        "closeCall": "6.6 names no bacterial sepsis as a differential, but its red flags are 6.2's features indicating antibiotics and it uses 6.2's susceptibility factors; the treatment that changes is only in 6.2 (principle 4)"
      }
    ],
    "medicines": [],
    "notes": [
      "6.6 gives no medicine: paracetamol and ibuprofen are advice, the medical mask is PPE, and \"SpO₂ < 94% on air\" is a red flag, not oxygen. Possible ischaemia enters 3.2's sequence (aspirin, GTN, opiate), left to that tile (RL-AK)"
    ],
    "leftOut": [
      {
        "to": "cpg-6-10",
        "why": "Sends fever with a suspected source to the relevant guideline; its flags for five and over overlap 6.6's, which holds its own"
      },
      {
        "to": "cpg-6-8",
        "why": "Sore throat is one of 6.6's symptoms; the rheumatic fever contrast belongs on 6.8's list"
      },
      {
        "to": "cpg-13-6",
        "why": "Severe headache is a red flag here and 13.6 excludes a temperature with influenza symptoms from its own red flag, but 6.6 sends severe headache to ED either way (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-2-2",
        "why": "COPD is an orange flag, but 6.6 never names wheeze or an exacerbation (principle 4)"
      },
      {
        "to": "cpg-2-1",
        "why": "As 2.2"
      },
      {
        "to": "cpg-2-9",
        "why": "RSV in children under two; 6.6 starts at five"
      },
      {
        "to": "cpg-8-3",
        "why": "Pregnancy is an orange flag only"
      }
    ],
    "cutFirst": [
      "cpg-6-2",
      "cpg-3-2"
    ]
  },
  "cpg-6-7": {
    "batch": 8,
    "tiles": [
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "6.7 sends suspected sepsis there; a urinary source gets 2 g ceftriaxone, not cefazolin, if 12 or over and over 30 minutes from hospital",
        "words": [
          {
            "in": "cpg-6-7",
            "text": "If the patient has suspected bacterial sepsis, move to the 'bacterial sepsis' guideline"
          },
          {
            "in": "cpg-6-2",
            "text": "2 g ceftriaxone IV for all other sources of sepsis"
          },
          {
            "in": "cpg-6-2",
            "text": "Time to hospital is greater than 30 minutes"
          }
        ]
      },
      {
        "to": "cpg-13-2",
        "label": "can-look-like-this",
        "reason": "Flank or loin pain suggests pyelonephritis to 6.7; 13.2 also names a leaking AAA, with pain radiating to the back and signs of shock",
        "words": [
          {
            "in": "cpg-6-7",
            "text": "Flank/loin pain indicates that pyelonephritis is possible"
          },
          {
            "in": "cpg-13-2",
            "text": "pyelonephritis, or a leaking abdominal aortic aneurysm"
          },
          {
            "in": "cpg-13-2",
            "text": "A leaking abdominal aortic aneurysm usually presents with abdominal pain that radiates to the back and signs of shock"
          }
        ],
        "closeCall": "6.7 names no AAA; drafted because missing a leak is the high-stakes error and 13.2 names it beside pyelonephritis (principle 4, RL-AF). Both already send flank pain to ED"
      }
    ],
    "medicines": [],
    "notes": [
      "6.7 gives no medicine: paracetamol and ibuprofen are self-care advice, and antibiotics are left to primary care",
      "Two tiles only: 6.7 is a referral guideline whose flags hold most of its care (principle 1, fewer strong links)"
    ],
    "leftOut": [
      {
        "to": "cpg-12-2",
        "why": "Sediment in a catheter bag does not mean a UTI, and 12.2 won't flush with significant sepsis, but 6.7 names no catheter; the link belongs on 12.2's list",
        "closeCall": true
      },
      {
        "to": "cpg-12-9",
        "why": "6.7 itself says UTIs commonly cause altered mental status in the elderly; 12.9's search for a treatable cause adds nothing (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-1-18",
        "why": "6.7 gives no analgesia; severe pain is a reason to refer (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-13-7",
        "why": "Also names pyelonephritis and a leaking AAA for flank pain; 13.2 is the closer, holding lower abdominal pain"
      },
      {
        "to": "cpg-6-10",
        "why": "Its flank or back pain flag repeats 6.7's own red flag"
      },
      {
        "to": "cpg-6-4",
        "why": "The same age limit and flag-and-referral process, but it adds little (principle 5)"
      },
      {
        "to": "cpg-8-3",
        "why": "Pregnancy is an orange flag only"
      },
      {
        "to": "cpg-7-2",
        "why": "Under 12s: seek clinical advice; 6.7 gives no medicine"
      }
    ],
    "cutFirst": [
      "cpg-13-2"
    ]
  },
  "cpg-6-8": {
    "batch": 8,
    "tiles": [
      {
        "to": "cpg-2-6",
        "label": "used-together",
        "reason": "6.8 names epiglottitis, tracheitis and abscess but treats none; 2.6 holds their stridor care: 5 mg nebulised adrenaline for moderate or severe distress",
        "words": [
          {
            "in": "cpg-6-8",
            "text": "Epiglottitis is an emergency because the risk of airway occlusion is relatively high"
          },
          {
            "in": "cpg-2-6",
            "text": "Epiglottitis/supraglottitis. Patients usually"
          },
          {
            "in": "cpg-2-6",
            "text": "Administer 5 mg of nebulised adrenaline if stridor is causing moderate or severe respiratory distress"
          }
        ],
        "closeCall": "6.8 never sends airway compromise to 2.6; drafted as a gap link (principle 3, RL-AE). 2.6 left 6.8 out the other way"
      },
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "6.8 sends suspected sepsis there: 2 g ceftriaxone, but only from age 12; a very unwell younger child needs clinical advice",
        "words": [
          {
            "in": "cpg-6-8",
            "text": "If the patient has suspected bacterial sepsis, move to the 'bacterial sepsis' guideline"
          },
          {
            "in": "cpg-6-2",
            "text": "2 g ceftriaxone IV for all other sources of sepsis"
          },
          {
            "in": "cpg-6-2",
            "text": "Seek clinical advice regarding antibiotic administration if the patient is aged less than 12 years and is very unwell"
          }
        ]
      },
      {
        "to": "cpg-6-6",
        "label": "can-look-like-this",
        "reason": "A viral sore throat fits 6.6 too, but 6.8 still sends under-15s, and Māori and Pacific people aged 16-45, to primary care: strep throat may cause rheumatic fever",
        "words": [
          {
            "in": "cpg-6-8",
            "text": "Sore throats are commonly viral in origin"
          },
          {
            "in": "cpg-6-6",
            "text": "cough, sore throat and chest discomfort"
          },
          {
            "in": "cpg-6-8",
            "text": "Māori or Pacific People, or"
          },
          {
            "in": "cpg-6-8",
            "text": "the immune response to untreated throat infections due to Group A Streptococcus may cause rheumatic fever"
          }
        ],
        "closeCall": "Neither sends to the other; drafted because only 6.8 holds the rheumatic fever flags (principle 4). Could be Similar"
      }
    ],
    "medicines": [],
    "notes": [
      "6.8 gives no medicine. 2.6's nebulised adrenaline is not a chip: 6.8 does not send patients there (RL-AK), so the 2.6 tile carries it (close call)"
    ],
    "leftOut": [
      {
        "to": "cpg-2-7",
        "why": "Croup is a different, viral illness; 6.8's tracheitis is in 2.6's differential, which the 2.6 tile carries"
      },
      {
        "to": "cpg-2-3",
        "why": "Named only as a cause of pharyngeal abscess (trauma from a foreign body)"
      },
      {
        "to": "cpg-12-14",
        "why": "Bleeding after tonsillectomy, not infection; 6.8 never names it"
      },
      {
        "to": "cpg-6-10",
        "why": "6.8 holds its own temperature flags"
      },
      {
        "to": "cpg-9-3",
        "why": "Airway occlusion from epiglottitis is backup care; 2.6's Backup section says when (RL-AA)"
      }
    ],
    "cutFirst": [
      "cpg-6-6",
      "cpg-6-2"
    ]
  },
  "cpg-6-10": {
    "batch": 8,
    "tiles": [
      {
        "to": "cpg-7-1",
        "label": "used-together",
        "reason": "6.10 assesses children with the paediatric assessment triangle; 7.1 holds it: two abnormal segments mean seriously ill, likely status two",
        "words": [
          {
            "in": "cpg-6-10",
            "text": "Assess paediatric patients using the paediatric assessment triangle"
          },
          {
            "in": "cpg-7-1",
            "text": "If two segments of the PAT are abnormal, the child is seriously ill or injured and is likely to be status two"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "6.10 sends presumed sepsis there; 6.2: fever is not diagnostic, and a fall in temperature is a very important sign in the elderly",
        "words": [
          {
            "in": "cpg-6-10",
            "text": "If the patient has presumed bacterial sepsis, refer to the 'bacterial sepsis' guideline"
          },
          {
            "in": "cpg-6-2",
            "text": "the presence or absence of fever is not a diagnostic sign"
          },
          {
            "in": "cpg-6-2",
            "text": "A fall in temperature is a very important sign that is often associated with sepsis in the elderly"
          }
        ]
      },
      {
        "to": "cpg-11-3",
        "label": "used-together",
        "reason": "6.10 names environmental stress as a cause; 11.3 calls hyperthermia distinct from fever, and cools any fever above 40°C",
        "words": [
          {
            "in": "cpg-6-10",
            "text": "environmental stress, pulmonary embolism, and inflammatory conditions may all cause fever in the absence of clinical infection"
          },
          {
            "in": "cpg-11-3",
            "text": "Hyperthermia is distinct from fever"
          },
          {
            "in": "cpg-11-3",
            "text": "utilise the cooling principles within this guideline if their temperature is greater than 40°C"
          }
        ],
        "closeCall": "6.10 never mentions cooling; Used together for the cooling above 40°C (a gap link, principle 3), though it is also a contrast and could be Can look like this"
      },
      {
        "to": "cpg-1-20",
        "label": "used-together",
        "reason": "Concern about neglect or non-accidental injury is a red flag; 1.20 says report it, to Oranga Tamariki for a child, even if the patient is transported",
        "words": [
          {
            "in": "cpg-6-10",
            "text": "Concern regarding neglect or non-accidental injury"
          },
          {
            "in": "cpg-1-20",
            "text": "Oranga Tamariki if the patient is aged less than 18 years"
          },
          {
            "in": "cpg-1-20",
            "text": "even if the patient is transported to a medical facility"
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE): 6.10 names the concern but not what to do. 1.20 was left out of 4.4 and 5.5 because they name no safeguarding concern; 6.10 does"
      },
      {
        "to": "cpg-6-3",
        "label": "can-look-like-this",
        "reason": "Petechiae or purpura are a red flag and commonly mean meningococcal septicaemia: then 6.3's ceftriaxone out of hospital, a child's dose from the tables",
        "words": [
          {
            "in": "cpg-6-10",
            "text": "Petechiae or purpura commonly occur with meningococcal septicaemia"
          },
          {
            "in": "cpg-6-3",
            "text": "antibiotics should be administered out-of-hospital whenever possible"
          },
          {
            "in": "cpg-6-3",
            "text": "See the paediatric drug dose tables for a child"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-37"
      }
    ],
    "notes": [
      "Paracetamol is given only above 39°C with discomfort and \"should generally not be administered\" if the patient is comfortable: withheld only in some situations, so it stays a chip with no line (principle 7)",
      "Ibuprofen is advice for those not transported (\"Administer paracetamol and/or ibuprofen if indicated\"), not given by personnel, so it is not a chip; oral fluids are encouraged, not given",
      "6.10 sends fever with a suspected source to \"the relevant guideline\" in one generic sentence; its own red flags name the sources that matter, so 6.4, 6.6, 6.7 and 6.8 are left out"
    ],
    "leftOut": [
      {
        "to": "cpg-7-2",
        "why": "Holds only a child's paracetamol, as 7.2 from 5.5 (RL-AI)",
        "closeCall": true
      },
      {
        "to": "cpg-5-8",
        "why": "6.10 never names febrile seizures; 5.8 links 6.10 the other way",
        "closeCall": true
      },
      {
        "to": "cpg-6-6",
        "why": "Named only through \"the relevant guideline\"; 6.6 holds its own fever flags (see notes)",
        "closeCall": true
      },
      {
        "to": "cpg-6-7",
        "why": "As 6.6; 6.10's flank or back pain flag names pyelonephritis itself"
      },
      {
        "to": "cpg-6-4",
        "why": "As 6.6; 6.10's single-muscle flag names fasciitis itself"
      },
      {
        "to": "cpg-6-8",
        "why": "As 6.6"
      },
      {
        "to": "cpg-13-2",
        "why": "Fever with abdominal tenderness is already a 6.10 red flag needing surgical review"
      },
      {
        "to": "cpg-13-6",
        "why": "Neck stiffness and headache are 6.10's own red flags for meningitis"
      },
      {
        "to": "cpg-1-6",
        "why": "6.10 holds its own rule for parents who want ambulance transport (principle 3)"
      },
      {
        "to": "cpg-2-9",
        "why": "6.10 names neither under-five respiratory illness (principle 4)"
      },
      {
        "to": "cpg-2-7",
        "why": "As 2.9"
      }
    ],
    "cutFirst": [
      "cpg-1-20",
      "cpg-11-3"
    ]
  },
  "cpg-6-9": {
    "batch": 8,
    "tiles": [
      {
        "to": "cpg-6-3",
        "label": "used-together",
        "reason": "Meningococcal disease is droplet level here; only 6.3 says what counts as close contact (mouth to mouth, a cough into an unmasked face) and to notify public health",
        "words": [
          {
            "in": "cpg-6-9",
            "text": "Meningococcal disease | Droplet"
          },
          {
            "in": "cpg-6-3",
            "text": "mouth to mouth ventilation or the patient coughing or sneezing directly into the face of personnel not wearing a mask"
          },
          {
            "in": "cpg-6-3",
            "text": "Should notify public health"
          }
        ]
      },
      {
        "to": "cpg-6-6",
        "label": "used-together",
        "reason": "Viral respiratory illness is airborne level here; 6.6 also has the patient wear a medical mask if feasible",
        "words": [
          {
            "in": "cpg-6-9",
            "text": "Viral respiratory illness | Airborne"
          },
          {
            "in": "cpg-6-6",
            "text": "Have the patient wear a medical mask if this is feasible"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "6.9 is a reference table and gives no medicine. Its tiles are the guidelines that name a PPE level and hold something 6.9 does not",
      "The ticks in the PPE levels table do not come through in the guideline text, so reasons quote only the levels and \"Aerosol procedures\""
    ],
    "leftOut": [
      {
        "to": "cpg-2-9",
        "why": "Also says to don airborne level PPE (RSV, a viral respiratory illness in 6.6's words), but holds nothing more on precautions (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-5-7",
        "why": "Its PPE is for chemical contamination, a different hazard"
      },
      {
        "to": "cpg-12-13",
        "why": "Names gastroenteritis only as a cause of fluid loss (principle 1)"
      },
      {
        "to": "cpg-1-8",
        "why": "Names wearing appropriate PPE as general preparation"
      },
      {
        "to": "cpg-12-2",
        "why": "Its clean technique is for flushing a catheter, not infection precautions"
      }
    ],
    "cutFirst": [
      "cpg-6-6"
    ]
  },
  "cpg-12-6": {
    "batch": 9,
    "tiles": [
      {
        "to": "cpg-5-3",
        "label": "can-look-like-this",
        "reason": "Stroke-like signs can persist for hours after hypoglycaemia is treated: use 5.3 instead, with glucose, or glucagon IM if no IV",
        "words": [
          {
            "in": "cpg-12-6",
            "text": "Hypoglycaemia can cause signs and symptoms that mimic a stroke, and these may persist for many hours following treatment"
          },
          {
            "in": "cpg-5-3",
            "text": "Administer glucagon if unable to gain IV access"
          }
        ]
      },
      {
        "to": "cpg-5-8",
        "label": "can-look-like-this",
        "reason": "Postictal signs can mimic stroke for hours: after any seizure use 5.8, where a first seizure goes to ED",
        "words": [
          {
            "in": "cpg-12-6",
            "text": "Seizures can cause signs and symptoms that mimic a stroke during the postictal phase"
          },
          {
            "in": "cpg-5-8",
            "text": "if this is the first time they have had a seizure"
          }
        ]
      },
      {
        "to": "cpg-13-9",
        "label": "can-look-like-this",
        "reason": "FAST can miss cerebellar stroke: vertigo with nystagmus beyond ten seconds or a failed finger-nose test points to it; BPPV gets an Epley",
        "words": [
          {
            "in": "cpg-12-6",
            "text": "The FAST assessment can miss posterior circulation strokes"
          },
          {
            "in": "cpg-13-9",
            "text": "Nystagmus that persists for longer than ten seconds when the patient is focusing on your finger is usually due to a central cause such as cerebellar stroke"
          },
          {
            "in": "cpg-13-9",
            "text": "Perform an Epley manoeuvre if the patient has known or suspected BPPV"
          }
        ]
      },
      {
        "to": "cpg-12-7",
        "label": "can-look-like-this",
        "reason": "If every sign has fully resolved it is a TIA: still a doctor the same day, but primary care with a confirmed appointment is allowed",
        "words": [
          {
            "in": "cpg-12-7",
            "text": "Treat as a transient ischaemic attack (TIA) only if all signs and symptoms have completely resolved"
          },
          {
            "in": "cpg-12-7",
            "text": "an appointment is confirmed for the same day"
          }
        ],
        "closeCall": "12.6 never names TIA; its exclusion \"The FAST assessment is normal (negative)\" is where 12.7 begins, and 12.7 sends persisting signs here. Could be Similar instead"
      }
    ],
    "medicines": [],
    "notes": [
      "12.6 gives no medicine (IV access only, preferably an 18G in the antecubital fossa), so it has no medicines row",
      "Hypertension: 12.6 says not to treat it without clinical advice but names no medicine, so there is no \"Not given here\" line (principle 7 needs a medicine); 12.8 holds the treatment after fibrinolysis",
      "12.6 is an assessment and destination guideline, so its tiles are the two mimics it names, the cerebellar stroke FAST can miss, and the TIA boundary; none is Used together",
      "Possible item for the report to the CPG authors (Later, RL-AL): 12.6 holds two different helicopter criteria, \"Helicopter criteria\" (within eight hours of the last known well time; road time usually over 100 minutes) and \"Response and/or transport by helicopter\" (within four hours from onset; road time usually over 90 minutes)"
    ],
    "leftOut": [
      {
        "to": "cpg-12-8",
        "why": "Where stroke clot retrieval care goes on, and its BP treatment after fibrinolysis contrasts with 12.6's untreated hypertension, but it is an ICP/CCP transfer between hospitals, not this crew's next step (as 3.5 from 3.16); 12.6 holds its own IV and BP rules (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-13-6",
        "why": "Sudden severe headache with focal signs is 13.6's intracerebral haemorrhage, but 12.6 never names headache and already says to follow 12.6 even if haemorrhagic stroke is suspected: the contrast belongs on 13.6's list",
        "closeCall": true
      },
      {
        "to": "cpg-11-2",
        "why": "Gas embolism after diving gives stroke-like symptoms, but 12.6 never names it: the link belongs on 11.2's list (principle 4)"
      },
      {
        "to": "cpg-1-17",
        "why": "Requires a glucose in every patient with stroke signs; the 5.3 tile carries why (principle 3)"
      },
      {
        "to": "cpg-1-12",
        "why": "12.6 holds its own helicopter criteria"
      },
      {
        "to": "cpg-1-23",
        "why": "12.6 lists what to tell the hospital: FAST, PASTA result and last known well time"
      },
      {
        "to": "cpg-1-10",
        "why": "12.6 states its own status codes"
      },
      {
        "to": "cpg-9-3",
        "why": "Names haemorrhagic stroke only for fentanyl before ketamine in RSI; 12.6 gives no airway care"
      }
    ],
    "cutFirst": [
      "cpg-12-7",
      "cpg-13-9"
    ]
  },
  "cpg-12-7": {
    "batch": 9,
    "tiles": [
      {
        "to": "cpg-12-6",
        "label": "used-together",
        "reason": "Any sign that persists makes it a stroke: 12.6's FAST, PASTA and last known well time decide a stroke hospital at status two",
        "words": [
          {
            "in": "cpg-12-7",
            "text": "Treat using the 'stroke' guideline if the patient has any signs or symptoms of stroke that persist"
          },
          {
            "in": "cpg-12-6",
            "text": "Designate the patient as status two and transport to a designated stroke hospital"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "12.7 gives no medicine",
      "One tile: 12.7 is the boundary of 12.6, and its only other care is the same-day doctor rule it holds itself (principle 1: fewer strong links)"
    ],
    "leftOut": [
      {
        "to": "cpg-5-3",
        "why": "12.6 excludes hypoglycaemia because its stroke-like signs can persist for hours after treatment, but 12.7 names no mimic (principle 4); the 12.6 tile leads there",
        "closeCall": true
      },
      {
        "to": "cpg-5-8",
        "why": "As 5.3, for postictal signs",
        "closeCall": true
      },
      {
        "to": "cpg-13-8",
        "why": "Another transient event, but 12.7 never names loss of consciousness (principle 4)"
      },
      {
        "to": "cpg-1-6",
        "why": "12.7 holds its own referral rule: a doctor the same day, primary care only with a confirmed appointment"
      },
      {
        "to": "cpg-3-4",
        "why": "Names TIA within three months only as a fibrinolysis checklist item"
      }
    ],
    "cutFirst": []
  },
  "cpg-12-8": {
    "batch": 9,
    "tiles": [
      {
        "to": "cpg-12-12",
        "label": "can-look-like-this",
        "reason": "Isolated swelling after alteplase is angioedema: hydrocortisone and nebulised adrenaline, never IM, and IV only for convincing anaphylaxis",
        "words": [
          {
            "in": "cpg-12-12",
            "text": "Isolated oedema, particularly of the mouth and/or face in the absence of systemic signs of anaphylaxis is usually caused by angioedema and not anaphylaxis"
          },
          {
            "in": "cpg-12-8",
            "text": "Do not administer adrenaline IM because it has no useful role in treating angioedema"
          },
          {
            "in": "cpg-12-8",
            "text": "Do not administer adrenaline IV unless there are convincing signs of anaphylaxis"
          }
        ]
      },
      {
        "to": "cpg-3-5",
        "label": "similar",
        "reason": "Same labetalol infusion and 140–160 target after fibrinolysis, but STEMI starts with an opiate and GTN SL, which 12.8 forbids",
        "words": [
          {
            "in": "cpg-3-5",
            "text": "Administer 0.4 - 0.8 mg of GTN SL every five minutes"
          },
          {
            "in": "cpg-12-8",
            "text": "Do not use GTN SL in this setting"
          },
          {
            "in": "cpg-3-5",
            "text": "maintain a systolic BP of 140-160 mmHg"
          }
        ]
      },
      {
        "to": "cpg-3-18",
        "label": "similar",
        "reason": "Same handover and labetalol infusion, but dissection is treated above SBP 120 to a 100–120 target, with a heart rate target too",
        "words": [
          {
            "in": "cpg-12-8",
            "text": "commence treatment with labetalol to maintain a systolic BP of 140-160 mmHg"
          },
          {
            "in": "cpg-3-18",
            "text": "maintain a target systolic BP of 100-120 mmHg"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-24"
      },
      {
        "page": "cpg-14-20"
      },
      {
        "page": "cpg-14-3"
      },
      {
        "name": "Alteplase",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-17",
        "reason": "after fibrinolysis for stroke: it may cause a rapid fall in BP which may worsen brain ischaemia (12.8's words)",
        "words": [
          {
            "in": "cpg-12-8",
            "text": "Do not use GTN SL in this setting because it may be associated with a rapid fall in BP which may worsen brain ischaemia"
          }
        ]
      }
    ],
    "notes": [
      "Alteplase is a chip marked no medicine page: 12.8 continues the infusion started at the referring hospital until it is complete and stops it for set signs, so it is given here (principle 7, RL-AH). Close call: 3.18 left blood out because the CPGs never call blood a medicine; alteplase is one. Tenecteplase (14.45) is a different fibrinolytic and not a chip",
      "Adrenaline is a chip (5 mg nebulised for stridor or airway concern); \"do not administer adrenaline IM\" and IV only for convincing anaphylaxis are carried by the 12.12 tile, not a line, as on 2.6 (principle 7). Close call: a line \"Not given here: Adrenaline IM, for angioedema after fibrinolysis: no useful role, and it risks haemorrhage\" was the other option",
      "Hydrocortisone is supplied by the referring hospital unless ambulance personnel carry it; 14.20 lists this angioedema as its first indication",
      "The three labetalol transfers (3.5, 3.18, 12.8) link to each other as in batch 2"
    ],
    "leftOut": [
      {
        "to": "cpg-12-6",
        "why": "The same patient before CT, but 12.6 holds no fibrinolysis care, and 12.8 states its own rule for a patient not given fibrinolysis (clinical advice), the same as 12.6's (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-2-6",
        "why": "Holds angioedema's features and the same nebulised adrenaline, but 12.8 states its own 5 mg dose and the 12.12 tile carries the IM and IV rule (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-9-3",
        "why": "12.8 holds the warning that matters: RSI with extreme caution, as intubation is likely to be difficult (RL-AA)"
      },
      {
        "to": "cpg-13-6",
        "why": "Sudden headache is one of 12.8's own signs of intracranial haemorrhage, which stop the alteplase"
      },
      {
        "to": "cpg-12-15",
        "why": "12.8 sends severe bleeding to clinical advice, and 12.15 never names fibrinolysis"
      },
      {
        "to": "cpg-3-4",
        "why": "Another fibrinolytic, given at the scene for STEMI; 3.5 is the closer transfer (principle 5)"
      },
      {
        "to": "cpg-8-4",
        "why": "The same labetalol infusion and target, but not a transfer; the Similar group is the three transfers"
      },
      {
        "to": "cpg-1-9",
        "why": "12.8 lists what the handover must include"
      }
    ],
    "cutFirst": [
      "cpg-3-18"
    ]
  },
  "cpg-13-6": {
    "batch": 9,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "13.6 takes only 1.18's oral doses: paracetamol 1–1.5 g and ibuprofen 400–600 mg by weight; 1.18 sends headache back here",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Administer paracetamol and/or ibuprofen PO as per the 'analgesia' guideline"
          },
          {
            "in": "cpg-1-18",
            "text": "1.5 g PO for an adult weighing greater than 80 kg"
          },
          {
            "in": "cpg-1-18",
            "text": "600 mg PO for an adult weighing greater than 80 kg"
          }
        ]
      },
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "13.6 sends you there for ondansetron: 8 mg IV once, or 4 mg IM; 12.5's droperidol is 0.625 mg, half 13.6's headache dose",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Administer ondansetron as per the 'nausea and vomiting' guideline"
          },
          {
            "in": "cpg-12-5",
            "text": "Administer 8 mg of ondansetron IV once for an adult"
          },
          {
            "in": "cpg-12-5",
            "text": "Consider administering 0.625 mg droperidol IV/IM"
          }
        ]
      },
      {
        "to": "cpg-8-4",
        "label": "used-together",
        "reason": "13.6 sends suspected pre-eclampsia there: contact the LMC for urgent assessment, and seek advice above SBP 160 or DBP 110",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Headache during pregnancy is a potential sign of pre-eclampsia"
          },
          {
            "in": "cpg-8-4",
            "text": "If pre-eclampsia is suspected, contact the LMC directly and arrange for an urgent assessment to occur"
          },
          {
            "in": "cpg-8-4",
            "text": "Seek clinical advice if the patient has a systolic blood pressure greater than 160 mmHg"
          }
        ]
      },
      {
        "to": "cpg-12-6",
        "label": "can-look-like-this",
        "reason": "Sudden severe headache with focal signs may be a bleed: 12.6 applies even if haemorrhagic stroke is suspected, and opiates are then allowed",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Intracerebral haemorrhage usually presents with sudden onset of severe headache and focal neurological signs"
          },
          {
            "in": "cpg-12-6",
            "text": "Follow this guideline even if haemorrhagic stroke is suspected"
          },
          {
            "in": "cpg-13-6",
            "text": "may be administered if the headache has a secondary cause such as presumed subarachnoid haemorrhage or intracerebral haemorrhage"
          }
        ]
      },
      {
        "to": "cpg-4-9",
        "label": "can-look-like-this",
        "reason": "Headache after a blow to the head is concussion, not 13.6's: 4.9's red flags (any loss of consciousness, repeated vomiting) send it to ED",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Do not use this guideline if the headache is thought to be secondary to another underlying cause such as meningitis or concussion"
          },
          {
            "in": "cpg-4-9",
            "text": "Assess for symptoms of concussion such as headache and nausea"
          },
          {
            "in": "cpg-4-9",
            "text": "Loss of consciousness at any time"
          },
          {
            "in": "cpg-4-9",
            "text": "More than one episode of vomiting"
          }
        ]
      },
      {
        "to": "cpg-6-3",
        "label": "can-look-like-this",
        "reason": "Meningitis pain comes on more slowly, is constant and persists; 6.3: not usually time critical, antibiotics only on 6.2's criteria",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "The symptoms of meningitis are similar to those of migraine"
          },
          {
            "in": "cpg-6-3",
            "text": "Meningitis is not usually time critical in terms of commencing antibiotic treatment"
          }
        ],
        "closeCall": "Meningitis is one paragraph of 6.3, whose subject is meningococcal septicaemia; kept because 13.6 names meningitis in its exclusion and red flags, and only 6.3 says whether to give antibiotics (principle 3)"
      },
      {
        "to": "cpg-13-9",
        "label": "similar",
        "reason": "Same droperidol 1.25 mg, ondansetron, fluid and red-flag referral; 13.9 gives droperidol to every patient, and counts headache as a red flag",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Administer droperidol 1.25 mg IV/IM if headache is severe"
          },
          {
            "in": "cpg-13-9",
            "text": "Administer droperidol 1.25 mg IV/IM"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-11"
      },
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-37"
      },
      {
        "page": "cpg-14-21"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "name": "Oxygen",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-13",
        "reason": "for primary headache: opiates should not be administered, but may be if the headache has a secondary cause such as presumed subarachnoid or intracerebral haemorrhage (13.6's words)",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Do not administer an opiate or methoxyflurane"
          },
          {
            "in": "cpg-13-6",
            "text": "Opiates should not be administered for primary headache"
          }
        ]
      },
      {
        "medicine": "cpg-14-32",
        "reason": "as Fentanyl",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Opiates should not be administered for primary headache"
          }
        ]
      },
      {
        "medicine": "cpg-14-29",
        "reason": "it does not have a role in treating primary headache syndromes (13.6's words)",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Methoxyflurane does not have a role in treating primary headache syndromes"
          }
        ]
      },
      {
        "medicine": "cpg-14-21",
        "reason": "with signs of dehydration: it can worsen renal impairment (its own page, 14.21), although 13.6 gives paracetamol and/or ibuprofen and names dehydration as a reason for fluid",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "The presence of sepsis, dehydration, shock or clinically significant bleeding"
          },
          {
            "in": "cpg-13-6",
            "text": "or has signs of dehydration"
          }
        ],
        "closeCall": "A chip's own page against a situation 13.6 names (RL-AO), as 1.18's ibuprofen line; 13.6 does not pair ibuprofen with dehydration itself"
      }
    ],
    "notes": [
      "Ondansetron is a chip given through 12.5, and paracetamol and ibuprofen through 1.18, because 13.6 sends you there for them (principle 7)",
      "Oxygen is a chip (no medicine page): 15 L/min by reservoir mask for 15-20 minutes for cluster headache, a use no other guideline holds",
      "Tramadol gets no line: 13.6 takes only paracetamol and ibuprofen from 1.18, and whether its \"no opiate\" covers tramadol would rest on 14.46's \"including opiate receptor stimulation\", as on 14.33 (close call)",
      "Ibuprofen in pregnancy stays on its page: 13.6 sends headache in pregnancy to 8.4 (RL-AO)",
      "13.6 is defined by what it excludes, so its contrasts are the secondary headaches that have their own guideline (seven tiles; the grouping is the point, principle 1)"
    ],
    "leftOut": [
      {
        "to": "cpg-12-1",
        "why": "Headache from hypertension in chronic spinal cord impairment, treated there with opiates, but 13.6 never names it: the contrast belongs on 12.1's list (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-6-10",
        "why": "Fever with severe headache or neck stiffness is a red flag there too; 6.3 holds the meningitis antibiotic rule (principle 3)"
      },
      {
        "to": "cpg-6-2",
        "why": "6.3 sends meningitis antibiotics to 6.2's criteria; covered by the 6.3 tile (principle 3)"
      },
      {
        "to": "cpg-5-4",
        "why": "Headache is the first symptom of CO poisoning, but neither guideline names the other (as on 5.4's list, principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-4-10",
        "why": "Covered by the 4.9 tile, whose red flags lead there (principle 3)"
      },
      {
        "to": "cpg-1-19",
        "why": "13.6 names no chronic pain; 1.18 sends you to both (principle 4)"
      },
      {
        "to": "cpg-12-8",
        "why": "Sudden headache as a sign of bleeding after fibrinolysis is transfer care 12.8 holds whole"
      },
      {
        "to": "cpg-1-6",
        "why": "13.6 holds its own red-flag referral and worsening advice"
      }
    ],
    "cutFirst": [
      "cpg-6-3",
      "cpg-13-9"
    ]
  },
  "cpg-13-9": {
    "batch": 9,
    "tiles": [
      {
        "to": "cpg-12-6",
        "label": "used-together",
        "reason": "Suspected cerebellar stroke, which FAST can miss, goes to a designated stroke hospital, with clinical advice if that bypasses another hospital",
        "words": [
          {
            "in": "cpg-13-9",
            "text": "Cerebellar stroke is less common but much more serious and can easily be missed"
          },
          {
            "in": "cpg-12-6",
            "text": "If an acute posterior circulation stroke is confidently suspected the patient should be transported to a designated stroke hospital"
          },
          {
            "in": "cpg-12-6",
            "text": "Personnel should seek clinical advice if transport to a designated stroke hospital will bypass another hospital"
          }
        ]
      },
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "13.9 sends you there for ondansetron: 8 mg IV once, or 4 mg IM; 12.5's droperidol is 0.625 mg, half 13.9's dose",
        "words": [
          {
            "in": "cpg-13-9",
            "text": "Administer ondansetron as per the 'nausea and vomiting' guideline"
          },
          {
            "in": "cpg-12-5",
            "text": "Administer 8 mg of ondansetron IV once for an adult"
          },
          {
            "in": "cpg-12-5",
            "text": "Consider administering 0.625 mg droperidol IV/IM"
          }
        ]
      },
      {
        "to": "cpg-13-6",
        "label": "similar",
        "reason": "Same droperidol 1.25 mg, ondansetron, fluid and red-flag referral; 13.6 gives droperidol only if severe, and adds oral analgesia",
        "words": [
          {
            "in": "cpg-13-9",
            "text": "Administer droperidol 1.25 mg IV/IM"
          },
          {
            "in": "cpg-13-6",
            "text": "Administer droperidol 1.25 mg IV/IM if headache is severe"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-11"
      },
      {
        "page": "cpg-14-35"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notes": [
      "The Epley manoeuvre is a procedure, not a medicine",
      "Ondansetron is a chip given through 12.5 (principle 7)",
      "13.9 holds its own tests for telling cerebellar stroke from BPPV and vestibular neuritis (nystagmus, finger-nose test), so the 12.6 tile names only where the stroke goes"
    ],
    "leftOut": [
      {
        "to": "cpg-4-9",
        "why": "4.9 also uses the finger-nose test, but 13.9 names only \"recent trauma, especially head or neck injury\" as a red flag, not concussion (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-13-8",
        "why": "13.9 separates vertigo from light-headedness, but 13.8 is for loss of consciousness and neither names the other (principle 4)"
      },
      {
        "to": "cpg-12-7",
        "why": "13.9 names no transient symptoms"
      },
      {
        "to": "cpg-1-6",
        "why": "13.9 holds its own red-flag referral and worsening advice"
      }
    ],
    "cutFirst": [
      "cpg-13-6"
    ]
  },
  "cpg-13-8": {
    "batch": 9,
    "tiles": [
      {
        "to": "cpg-5-8",
        "label": "can-look-like-this",
        "reason": "Rhythmic jerking, tongue biting or confusion beyond a few minutes point to a seizure: 5.8 sends a first seizure to ED",
        "words": [
          {
            "in": "cpg-13-8",
            "text": "rhythmic jerking movements or more than brief abnormal movements suggest a seizure may have occurred"
          },
          {
            "in": "cpg-13-8",
            "text": "Tongue biting and/or urinary incontinence suggest a seizure has occurred"
          },
          {
            "in": "cpg-5-8",
            "text": "if this is the first time they have had a seizure"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "can-look-like-this",
        "reason": "Benign syncope's bradycardia is brief and recovers lying down; a persistent rate under 50 is a feature of concern, and 3.12 treats below 40 with compromise",
        "words": [
          {
            "in": "cpg-13-8",
            "text": "Benign syncope is due to a brief fall in cardiac output, usually associated with bradycardia"
          },
          {
            "in": "cpg-13-8",
            "text": "A persistent heart rate of less than 50/minute"
          },
          {
            "in": "cpg-3-12",
            "text": "Initiate treatment if the heart rate is less than 40/minute and there is moderate or severe cardiovascular compromise"
          }
        ]
      },
      {
        "to": "cpg-8-5",
        "label": "can-look-like-this",
        "reason": "Pregnancy is a red flag: syncope in early pregnancy goes to ED, and a bleeding ectopic may not cause tachycardia",
        "words": [
          {
            "in": "cpg-8-5",
            "text": "Syncope has occurred"
          },
          {
            "in": "cpg-8-5",
            "text": "Some patients may not become tachycardic despite significant hypovolaemia"
          },
          {
            "in": "cpg-13-8",
            "text": "usually associated with bradycardia"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "13.8 names \"Pregnant\" only as a red flag, not ectopic pregnancy; 8.5 names syncope and vagal slowing of the heart in ectopic pregnancy, which is what makes it look like benign syncope (principle 4, RL-AF)"
      }
    ],
    "medicines": [],
    "notes": [
      "13.8 gives no medicine",
      "13.8 is a red- and orange-flag referral guideline, so its tiles are the causes it warns about whose care lives elsewhere; 5.8 and 3.12 left 13.8 out of their own lists so the contrast would sit here"
    ],
    "leftOut": [
      {
        "to": "cpg-3-7",
        "why": "A dysrhythmia still present is graded through 3.7, but 13.8 uses \"any dysrhythmia\" only as an ECG feature of concern that sends the patient to ED (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-5-3",
        "why": "The commonest reason not to wake quickly, but 13.8 names only a neurological cause for slow recovery (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-4-9",
        "why": "Loss of consciousness is a 4.9 red flag after a head strike, but 13.8 names only \"clinically significant injury\" (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-3-3",
        "why": "ST elevation is one ECG feature of concern sending the patient to ED; 13.8 needs no STEMI criteria (principle 1)"
      },
      {
        "to": "cpg-13-3",
        "why": "Sends a fall from loss of consciousness here; the link belongs on 13.3's list (principle 3)"
      },
      {
        "to": "cpg-12-16",
        "why": "Names syncope among adrenal crisis signs; 13.8 never names adrenal insufficiency"
      },
      {
        "to": "cpg-12-12",
        "why": "Fainting is one anaphylaxis sign; 13.8 never names it (as on 12.12's list)"
      },
      {
        "to": "cpg-1-17",
        "why": "13.8 defines postural hypotension itself"
      }
    ],
    "cutFirst": [
      "cpg-8-5"
    ]
  },
  "cpg-12-1": {
    "batch": 9,
    "tiles": [
      {
        "to": "cpg-12-2",
        "label": "used-together",
        "reason": "The commonest stimulus is a full bladder: 12.2's checks of bag and tubing, then a flush, but straight to transport if septic",
        "words": [
          {
            "in": "cpg-12-1",
            "text": "Bladder distension, for example from a blocked urinary catheter"
          },
          {
            "in": "cpg-12-2",
            "text": "Drainage bag is below pubic height"
          },
          {
            "in": "cpg-12-2",
            "text": "Recommend transport to a medical facility without further intervention if clinically significant signs of sepsis are present"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "can-look-like-this",
        "reason": "Bradycardia here is a reflex to the hypertension, treated by its cause; 3.12 sends bradycardia secondary to another condition to that condition's guideline",
        "words": [
          {
            "in": "cpg-12-1",
            "text": "Bradycardia. This occurs as a reflex cardiovascular response to hypertension"
          },
          {
            "in": "cpg-3-12",
            "text": "Refer to the relevant guideline if the bradycardia is suspected to be secondary to another clinical condition"
          }
        ]
      },
      {
        "to": "cpg-13-6",
        "label": "can-look-like-this",
        "reason": "Headache with chronic cord impairment and high BP is dysreflexia: opiates are given here, which 13.6 withholds for primary headache",
        "words": [
          {
            "in": "cpg-12-1",
            "text": "Headache. This occurs as a result of the hypertension"
          },
          {
            "in": "cpg-12-1",
            "text": "even if the patient cannot feel pain"
          },
          {
            "in": "cpg-13-6",
            "text": "Do not administer an opiate or methoxyflurane"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "Neither guideline names the other; 12.1 names headache as a sign, and the same medicine used in opposite ways is the contrast (principle 4, RL-AF)"
      },
      {
        "to": "cpg-3-5",
        "label": "similar",
        "reason": "The same steps and target: an opiate, GTN SL every five minutes, then labetalol to SBP 140–160; 3.5 starts above 180 after fibrinolysis",
        "words": [
          {
            "in": "cpg-3-5",
            "text": "Ensure an opiate has been administered IV and be generous with dosing"
          },
          {
            "in": "cpg-3-5",
            "text": "If the systolic BP is greater than 180 mmHg"
          },
          {
            "in": "cpg-12-1",
            "text": "If the patient remains symptomatic with a systolic BP greater than 160 mmHg"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      },
      {
        "page": "cpg-14-17"
      },
      {
        "page": "cpg-14-24"
      },
      {
        "name": "The patient's own enema",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-24",
        "reason": "with bradycardia: labetalol will further reduce the heart rate (its own page), yet 12.1 names bradycardia as a usual sign of dysreflexia and gives labetalol",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Bradycardia. Labetalol will further reduce the heart rate"
          },
          {
            "in": "cpg-12-1",
            "text": "Bradycardia. This occurs as a reflex cardiovascular response to hypertension"
          }
        ],
        "closeCall": "A chip's own page against a situation 12.1 names (RL-AO), but as a \"Not given here\" line it reads against 12.1's own treatment, as with 3.18 in batch 2; possibly an item for the report to the CPG authors (Later, RL-AL) instead"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        }
      ]
    },
    "notes": [
      "Fentanyl and morphine are given \"even if the patient cannot feel pain\"; both pages list autonomic dysreflexia",
      "Reversal line: if opiates cause too much effect, Naloxone (RL-AP)",
      "The patient's own enema is a chip marked no medicine page, as the patient's own medicines in 2.1 and 5.8: personnel may give it if no caregiver is there (close call: it treats the stimulus, not the dysreflexia)",
      "GTN IV is not a chip: 12.1 names it only in its transport rule (\"GTN IV or labetalol IV is administered\") and never gives it, and 14.50 lists only cardiogenic pulmonary oedema (close call)",
      "GTN's contraindication below 40/minute stays on its page: 12.1 names bradycardia without a rate (RL-AO)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-16",
        "why": "Acute cord injury gives neurogenic shock (hypotension, vasodilation below the injury), the opposite of dysreflexia, but 12.1 never names it and the BP tells them apart (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-12-8",
        "why": "The same labetalol infusion and target, but no GTN; 3.5 shares 12.1's whole sequence (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-3-18",
        "why": "The same labetalol infusion, but a different target and no GTN (principle 5)"
      },
      {
        "to": "cpg-8-4",
        "why": "Labour is a named stimulus and 8.4 uses the same labetalol from SBP 160, but 12.1 notes these women are usually admitted electively, and 8.4 is for seizures (principle 4)"
      },
      {
        "to": "cpg-1-18",
        "why": "12.1 holds its own opiate doses"
      },
      {
        "to": "cpg-4-11",
        "why": "Fractures are named only as a stimulus"
      },
      {
        "to": "cpg-4-4",
        "why": "Burns are named only as a stimulus"
      },
      {
        "to": "cpg-7-1",
        "why": "Children: 12.1 says seek clinical advice"
      }
    ],
    "cutFirst": [
      "cpg-13-6",
      "cpg-3-5"
    ]
  },
  "cpg-8-1": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-8-3",
        "label": "used-together",
        "reason": "8.1 never says it: view the perineum for bleeding, but hands inside the vagina only for severe PPH, shoulder dystocia or breech; an LMC present directs care",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "It is appropriate to view the patient's perineum with their consent, looking for signs of the baby, umbilical cord, or bleeding"
          },
          {
            "in": "cpg-8-3",
            "text": "It is inappropriate to place your fingers or hands inside the vagina except in the setting of severe PPH, shoulder dystocia, or breech presentation"
          },
          {
            "in": "cpg-8-3",
            "text": "If a lead maternity carer (LMC) is present, the LMC is in charge of directing the treatment unless this responsibility is formally handed over to ambulance personnel"
          }
        ],
        "closeCall": "8.1 never names 8.3; drafted as a gap link (principle 3, RL-AE) because 8.1 holds no rule on examining or on who leads. The other reason considered was 8.3's trauma rule (see 4.23 under Left out)"
      },
      {
        "to": "cpg-8-5",
        "label": "can-look-like-this",
        "reason": "The 20-week line: before it, 8.5 gives TXA only for severe shock and light bleeding may stay home; after it, even spotting is APH",
        "words": [
          {
            "in": "cpg-8-1",
            "text": "even if only 'spotting', occurring after 20 weeks gestation must be considered antepartum haemorrhage (APH) until proven otherwise"
          },
          {
            "in": "cpg-8-5",
            "text": "If shock is severe"
          },
          {
            "in": "cpg-8-5",
            "text": "Provide a clear recommendation that the patient is seen within 24 hours by their LMC or in primary care"
          }
        ],
        "closeCall": "8.5 sends bleeding after 20 weeks here, and principle 3 gives no Used together link back; kept as a contrast because the gestation decides the guideline and is often only estimated (8.5: 'how many weeks have elapsed since the last menstrual period')"
      },
      {
        "to": "cpg-8-2",
        "label": "similar",
        "reason": "Same fluids, warming, blood and vasopressor advice; after birth, every PPH gets TXA, with oxytocin and firm uterine massage",
        "words": [
          {
            "in": "cpg-8-1",
            "text": "occurring after 20 weeks gestation and prior to birth"
          },
          {
            "in": "cpg-8-2",
            "text": "Administer 1 g of tranexamic acid IV"
          },
          {
            "in": "cpg-8-2",
            "text": "Massage the uterus firmly for approximately 10 minutes"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-47"
      }
    ],
    "notes": [
      "Tranexamic acid is given only if shock and/or bleeding is severe; withheld in some situations, so a chip with no line (principle 7)",
      "Vasopressor support is only 'seek clinical advice regarding the possibility', and 8.1 names no medicine, so no chip (metaraminol would be clinical knowledge). Blood is not a chip (as 4.23: called for only under a protocol)",
      "14.47 lists APH as an indication but gives no APH dose (its doses are for trauma, non-traumatic bleeding, tonsillectomy and epistaxis); 8.1's 1 g matches the non-traumatic dose. Not an owner decision; noted for a possible report"
    ],
    "leftOut": [
      {
        "to": "cpg-4-23",
        "why": "Bleeding after trauma in pregnancy changes TXA to 2 g and the destination, but 8.1 never names trauma or warns of it (principle 4, RL-AF); 8.3 sends trauma to its own guideline and an ED, and 4.2 links from 8.3",
        "closeCall": true
      },
      {
        "to": "cpg-8-8",
        "why": "Used only with an LMC present, a rule 8.3 holds; the 8.3 tile's 'LMC present' leads there (principle 3)"
      },
      {
        "to": "cpg-12-15",
        "why": "Same fluid and blood wording, but it is for bleeding that does not fit another guideline (principle 5)"
      },
      {
        "to": "cpg-3-14",
        "why": "Severe shock can end in arrest, but 8.1 never sends arrest on (principle 2); 3.14's arrest after 20 weeks is linked from 8.3"
      },
      {
        "to": "cpg-1-12",
        "why": "8.1 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-8-2",
      "cpg-8-3"
    ]
  },
  "cpg-8-2": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-8-6",
        "label": "used-together",
        "reason": "8.6 gives every mother 10 units of oxytocin IM after birth; if PPH follows, 8.2 still gives another 10 units",
        "words": [
          {
            "in": "cpg-8-6",
            "text": "Administer 10 units of oxytocin IM into the mother's lateral thigh"
          },
          {
            "in": "cpg-8-2",
            "text": "If oxytocin has already been administered after birth, an additional 10 units of oxytocin should be administered in the setting of PPH"
          }
        ]
      },
      {
        "to": "cpg-1-27",
        "label": "used-together",
        "reason": "8.2 considers ketamine for bimanual compression in severe shock; 1.27 holds the checklist and 1 mg/kg IV, halved because shock is a ketamine caution",
        "words": [
          {
            "in": "cpg-8-2",
            "text": "Perform bimanual compression of the uterus. Consider dissociation with ketamine"
          },
          {
            "in": "cpg-1-27",
            "text": "1 mg/kg IV up to a maximum of 150 mg"
          },
          {
            "in": "cpg-1-27",
            "text": "Halve all doses if a caution is present"
          },
          {
            "in": "cpg-14-23",
            "text": "Signs of shock. Ketamine may make shock worse"
          }
        ]
      },
      {
        "to": "cpg-8-7",
        "label": "used-together",
        "reason": "Placenta not delivered: 8.2 seeks urgent advice on cord traction if no LMC; 8.7 calls it retained at 60 minutes, for the nearest obstetric unit",
        "words": [
          {
            "in": "cpg-8-2",
            "text": "If the placenta has not delivered and an LMC is not present, seek urgent clinical advice regarding controlled cord traction"
          },
          {
            "in": "cpg-8-7",
            "text": "This is when the placenta has not been delivered within 60 minutes of birth"
          },
          {
            "in": "cpg-8-7",
            "text": "Commence urgent transport to the nearest obstetric unit"
          }
        ],
        "closeCall": "8.7's retained placenta list sends PPH here, and principle 3 gives no link back to a guideline that only sends you here; drafted because 8.2 names the undelivered placenta and retained products as a common cause, and only 8.7 defines it and its destination"
      },
      {
        "to": "cpg-8-1",
        "label": "similar",
        "reason": "Same fluids, warming, blood and vasopressor advice; before birth, TXA waits until shock or bleeding is severe, and there is no oxytocin",
        "words": [
          {
            "in": "cpg-8-1",
            "text": "If shock and/or bleeding is severe"
          },
          {
            "in": "cpg-8-1",
            "text": "Administer 1 g of tranexamic acid IV"
          },
          {
            "in": "cpg-8-2",
            "text": "Administer 1 g of tranexamic acid IV"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-36"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-47"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notes": [
      "Ketamine is a chip because 8.2 names it ('Consider dissociation with ketamine'); its dose and checklist are left to the 1.27 tile. Its shock caution is carried by that tile, not a line (RL-AO)",
      "Adrenaline is not a chip (close call): for amniotic fluid embolism an infusion 'may have a role' and personnel 'should seek clinical advice if this is being considered', so 8.2 does not give it on its own authority. Vasopressor support is unnamed; blood is not a chip (as 4.23)",
      "14.47 lists PPH as an indication but gives no PPH dose; 8.2's 1 g matches its non-traumatic dose (noted for a possible report, as for 8.1)"
    ],
    "leftOut": [
      {
        "to": "cpg-6-2",
        "why": "Birth in the last four weeks is one of 6.2's sources, and infection can lie behind secondary PPH, but for shock out of proportion to blood loss 8.2 names only amniotic fluid embolism (principle 4; clinical knowledge only)",
        "closeCall": true
      },
      {
        "to": "cpg-8-3",
        "why": "Its exception for hands inside the vagina in severe PPH is 8.2's own bimanual compression, which 8.2 explains itself (principle 3)"
      },
      {
        "to": "cpg-3-14",
        "why": "8.2 never sends arrest on (principle 2); 3.14's pregnancy section is for gestation over 20 weeks, not after birth"
      },
      {
        "to": "cpg-4-23",
        "why": "Same fluid, warming and blood wording, but a different bleed with a different TXA dose that 8.2 never names (principle 5)"
      },
      {
        "to": "cpg-12-15",
        "why": "For bleeding that does not fit another guideline"
      },
      {
        "to": "cpg-8-5",
        "why": "Bleeding before 20 weeks; 8.1 is the closer Similar (principle 5)"
      },
      {
        "to": "cpg-1-12",
        "why": "8.2 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-8-1",
      "cpg-8-7"
    ]
  },
  "cpg-8-3": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-8-8",
        "label": "used-together",
        "reason": "8.3 sends you there before every transport with an LMC present: roles, monitoring (SpO₂, plus NIBP for the mother), the baby's restraint, heaters",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "If an LMC is present, always utilise the pregnancy related transport checklist prior to commencing transport"
          },
          {
            "in": "cpg-8-8",
            "text": "the minimum monitoring required is pulse oximetry and NIBP"
          },
          {
            "in": "cpg-8-8",
            "text": "Confirm the restraint requirement/plan for the baby"
          }
        ]
      },
      {
        "to": "cpg-8-7",
        "label": "used-together",
        "reason": "8.3's cord prolapse and its hands-inside exceptions (shoulder dystocia, breech) are 8.7's lists; for cord prolapse: no pushing, head down, urgent transport",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "Exclude an obvious cord prolapse. If this is present, the patient requires immediate transport by ambulance"
          },
          {
            "in": "cpg-8-3",
            "text": "except in the setting of severe PPH, shoulder dystocia, or breech presentation"
          },
          {
            "in": "cpg-8-7",
            "text": "Instruct the patient not to push"
          },
          {
            "in": "cpg-8-7",
            "text": "so that their head is below their pelvis"
          }
        ]
      },
      {
        "to": "cpg-7-3",
        "label": "used-together",
        "reason": "Pre-term labour: be ready for neonatal resuscitation; 7.3 wraps a premature baby in plastic without drying, and doses adrenaline by gestation",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "be prepared to provide neonatal resuscitation if required"
          },
          {
            "in": "cpg-7-3",
            "text": "The torso and limbs of a premature baby requiring resuscitation should be immediately wrapped in plastic without being dried"
          },
          {
            "in": "cpg-7-3",
            "text": "0.01 mg (0.1 ml of 1:10,000) for gestation less than or equal to 26 weeks"
          }
        ]
      },
      {
        "to": "cpg-4-2",
        "label": "used-together",
        "reason": "Trauma follows its own guideline; 4.2 counts pregnancy as a reason to consider a major trauma hospital, and 8.3 sends any abdominal or pelvic injury after 20 weeks to ED",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "If a pregnant patient has a non-pregnancy-related condition, for example asthma or trauma, treat according to the appropriate guideline"
          },
          {
            "in": "cpg-4-2",
            "text": "Additional patient risk factors of concern, such as pregnancy"
          },
          {
            "in": "cpg-8-3",
            "text": "even if the trauma is minor and the patient is asymptomatic"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "The same supine hypotension in arrest after 20 weeks: displace the uterus by hand, and transport with CPR if hospital is under 10 minutes, for caesarean to save the mother",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "manually displace the uterus to the left if feasible"
          },
          {
            "in": "cpg-3-14",
            "text": "Manually displace the uterus to the left to alleviate this"
          },
          {
            "in": "cpg-3-14",
            "text": "if ROSC is not immediately achieved and time to a hospital is less than 10 minutes"
          },
          {
            "in": "cpg-3-14",
            "text": "the primary reason for emergency caesarean section is to improve the chance of survival for the mother"
          }
        ],
        "closeCall": "8.3 never mentions arrest; drafted under principle 2 (rare, high-stakes) and principle 3 (the pregnancy arrest rules live only in 3.14). 3.14 leaves 8.3 out, which is the direction principle at work"
      },
      {
        "to": "cpg-1-10",
        "label": "used-together",
        "reason": "8.3's destination turns on status one or two; 1.10 raises the mother's status when the unborn baby is at risk",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "If the patient is status one or status two, transport should usually be to an ED"
          },
          {
            "in": "cpg-1-10",
            "text": "Consideration should be given to adjusting the status code of the mother to take into account the threat to life for the unborn baby"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "8.3 gives no medicine. It is a hub of principles, so its tiles are where its own sections lead: the transport checklist, the birth emergencies, neonatal resuscitation, trauma and arrest"
    ],
    "leftOut": [
      {
        "to": "cpg-4-23",
        "why": "8.3 names trauma only generally; 4.2 holds the pregnancy point (principle 3)"
      },
      {
        "to": "cpg-8-6",
        "why": "8.3 names a rapid birth only; the 7.3 and 8.7 tiles carry what pre-term labour and ruptured membranes lead into",
        "closeCall": true
      },
      {
        "to": "cpg-8-1",
        "why": "8.3 never names it; 8.1 holds its own tilt and destination, and links 8.3 on its own list"
      },
      {
        "to": "cpg-8-4",
        "why": "8.3 never names it; 8.4 holds its own positioning and destination"
      },
      {
        "to": "cpg-8-5",
        "why": "8.3 never names it; its principles mostly start at 20 weeks"
      },
      {
        "to": "cpg-1-5",
        "why": "8.3 holds its own consent rule for viewing the perineum and emergency interventions"
      },
      {
        "to": "cpg-1-26",
        "why": "Has a version for pregnant women, but 8.3 never names it"
      },
      {
        "to": "cpg-2-1",
        "why": "Asthma is only 8.3's example of a non-pregnancy condition"
      }
    ],
    "cutFirst": [
      "cpg-1-10",
      "cpg-4-2"
    ]
  },
  "cpg-8-4": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "8.4 checks glucose in every seizure; 5.3 holds 'treat accordingly': 100 ml of 10% glucose IV, or glucagon IM without IV access",
        "words": [
          {
            "in": "cpg-8-4",
            "text": "Measure the blood glucose concentration and treat accordingly"
          },
          {
            "in": "cpg-5-3",
            "text": "100 ml of 10% glucose IV for an adult"
          },
          {
            "in": "cpg-5-3",
            "text": "Administer glucagon if unable to gain IV access"
          }
        ]
      },
      {
        "to": "cpg-5-8",
        "label": "can-look-like-this",
        "reason": "Same midazolam and levetiracetam, but 5.8 waits five minutes and gives no magnesium; from 20 weeks to six weeks after birth, presume eclampsia",
        "words": [
          {
            "in": "cpg-8-4",
            "text": "should be presumed to have eclampsia"
          },
          {
            "in": "cpg-8-4",
            "text": "Administer magnesium and midazolam concurrently if possible"
          },
          {
            "in": "cpg-5-8",
            "text": "Administer midazolam if the seizure is generalised and continues for longer than five minutes"
          }
        ]
      },
      {
        "to": "cpg-13-6",
        "label": "can-look-like-this",
        "reason": "Headache in pregnancy may be pre-eclampsia, which 13.6 sends here: not 13.6's droperidol (contraindicated in pregnancy, 14.11), but the LMC for urgent assessment",
        "words": [
          {
            "in": "cpg-13-6",
            "text": "Headache during pregnancy is a potential sign of pre-eclampsia"
          },
          {
            "in": "cpg-13-6",
            "text": "Administer droperidol 1.25 mg IV/IM if headache is severe"
          },
          {
            "in": "cpg-14-11",
            "text": "Pregnancy (unless indicated for acute behavioural disturbance)"
          },
          {
            "in": "cpg-8-4",
            "text": "If pre-eclampsia is suspected, contact the LMC directly and arrange for an urgent assessment to occur"
          }
        ],
        "closeCall": "13.6 sends pre-eclampsia here (principle 3 gives no Used together link back); kept as a contrast because 8.4 names headache as a feature of pre-eclampsia and the treatment differs"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-27"
      },
      {
        "page": "cpg-14-31"
      },
      {
        "page": "cpg-14-51"
      },
      {
        "page": "cpg-14-24"
      }
    ],
    "notes": [
      "Glucose and glucagon are left to the 5.3 tile, as batch 5 did for 5.8: they treat hypoglycaemia, not eclampsia (RL-AK)",
      "Labetalol: paramedics may give it only after seeking clinical advice (14.24's practice levels); left to the chip",
      "Possible report item, not an owner decision: 5.8 refers eclampsia on only 'If the patient is more than 20 weeks pregnant', while 8.4 presumes eclampsia up to six weeks postpartum",
      "Droperidol gets no line: 8.4 never leads to it; the 13.6 tile carries the contraindication. Methoxyflurane's pre-eclampsia caution (14.29) stays on its page: 8.4 never leads to it (RL-AO)"
    ],
    "leftOut": [
      {
        "to": "cpg-9-3",
        "why": "5.8 considers RSI for a continuing seizure; 8.4 never mentions it, and its Backup requests a CCP (RL-AA)",
        "closeCall": true
      },
      {
        "to": "cpg-12-1",
        "why": "Same labetalol and a similar threshold, but a different condition (principle 5); it names labour as a trigger, so the link belongs on its list"
      },
      {
        "to": "cpg-5-1",
        "why": "8.4 sends agitation in pre-eclampsia to clinical advice, not to 5.1"
      },
      {
        "to": "cpg-8-3",
        "why": "8.4 holds its own positioning and destination"
      },
      {
        "to": "cpg-1-12",
        "why": "8.4 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-13-6",
      "cpg-5-3"
    ]
  },
  "cpg-8-5": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-8-1",
        "label": "can-look-like-this",
        "reason": "8.5 sends bleeding after 20 weeks there: even spotting is APH, transport starts at once, and TXA is for severe bleeding as well as severe shock",
        "words": [
          {
            "in": "cpg-8-5",
            "text": "Refer to the 'antepartum haemorrhage guideline' for patients with vaginal bleeding occurring after 20 weeks gestation"
          },
          {
            "in": "cpg-8-1",
            "text": "Commence transport as soon as possible"
          },
          {
            "in": "cpg-8-1",
            "text": "If shock and/or bleeding is severe"
          }
        ]
      },
      {
        "to": "cpg-13-2",
        "label": "can-look-like-this",
        "reason": "Ectopic pregnancy may bring pain without bleeding; under 13.2 an overdue period or pregnancy is a red flag for ED, and no fluids are given",
        "words": [
          {
            "in": "cpg-8-5",
            "text": "Although ectopic pregnancy does not always present with vaginal bleeding"
          },
          {
            "in": "cpg-13-2",
            "text": "A female aged 10-50 years whose menstrual period is overdue may have an ectopic pregnancy"
          }
        ],
        "closeCall": "13.2 is referral only, so the treatment differs little; kept because a painful ectopic without bleeding falls outside 8.5 and is the most concerning cause it names"
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-47"
      }
    ],
    "notes": [
      "14.47's indications do not name early-pregnancy bleeding; the nearest is 'Non-traumatic bleeding and shock is severe', with the same 1 g (noted for a possible report)",
      "A ruptured ectopic without vaginal bleeding falls outside 8.5's scope, which needs vaginal bleeding; 12.15 would then apply in its own words. Left to the reviewer"
    ],
    "leftOut": [
      {
        "to": "cpg-12-15",
        "why": "Same fluids and 1 g TXA for severe shock, but it is for bleeding that does not fit another guideline (principle 5); see the ectopic note",
        "closeCall": true
      },
      {
        "to": "cpg-13-8",
        "why": "Syncope is one of 8.5's own reasons for ED (principle 3)"
      },
      {
        "to": "cpg-6-2",
        "why": "Miscarriage in the last four weeks is one of 6.2's sources, but 8.5 never names infection (principle 4)"
      },
      {
        "to": "cpg-8-3",
        "why": "Its principles mostly start at 20 weeks; 8.5 holds its own referral"
      },
      {
        "to": "cpg-1-12",
        "why": "8.5 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-13-2"
    ]
  },
  "cpg-8-6": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-7-3",
        "label": "used-together",
        "reason": "8.6 moves there if activity or breathing is abnormal: stimulate while drying, ventilate at 60/min without oxygen at first, and cut the cord at once if needed to ventilate",
        "words": [
          {
            "in": "cpg-8-6",
            "text": "If at any stage the baby's activity or breathing is abnormal, move to the 'newborn resuscitation' guideline"
          },
          {
            "in": "cpg-7-3",
            "text": "Ventilate at a rate of 60/minute, using PEEP set to 5 cmH₂O, initially without added oxygen"
          },
          {
            "in": "cpg-7-3",
            "text": "Clamp and cut the cord immediately if this is required to enable ventilation"
          }
        ]
      },
      {
        "to": "cpg-8-7",
        "label": "used-together",
        "reason": "Where normal birth stops: no birth two contractions after the head (traction there, never in 8.6), breech, cord prolapse, or no placenta by 60 minutes",
        "words": [
          {
            "in": "cpg-8-7",
            "text": "This is when the baby's head is born, but birth does not occur with the next two contractions"
          },
          {
            "in": "cpg-8-6",
            "text": "Support the baby's head and shoulders as they appear, without applying traction"
          },
          {
            "in": "cpg-8-7",
            "text": "Apply traction to the baby's head"
          },
          {
            "in": "cpg-8-6",
            "text": "This usually occurs within 30 minutes but may take up to 60 minutes"
          },
          {
            "in": "cpg-8-7",
            "text": "This is when the placenta has not been delivered within 60 minutes of birth"
          }
        ]
      },
      {
        "to": "cpg-8-2",
        "label": "used-together",
        "reason": "Bleeding over 500 ml after birth: another 10 units of oxytocin despite 8.6's routine dose, with TXA and firm uterine massage",
        "words": [
          {
            "in": "cpg-8-2",
            "text": "vaginal bleeding estimated to be more than 500 ml, occurring within six weeks of birth"
          },
          {
            "in": "cpg-8-2",
            "text": "If oxytocin has already been administered after birth, an additional 10 units of oxytocin should be administered in the setting of PPH"
          },
          {
            "in": "cpg-8-2",
            "text": "Massage the uterus firmly for approximately 10 minutes"
          }
        ]
      },
      {
        "to": "cpg-8-3",
        "label": "used-together",
        "reason": "8.6 never says who leads: an LMC present directs care unless formally handed over; labour before 37 weeks goes to hospital, ready for neonatal resuscitation",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "If a lead maternity carer (LMC) is present, the LMC is in charge of directing the treatment unless this responsibility is formally handed over to ambulance personnel"
          },
          {
            "in": "cpg-8-3",
            "text": "This is the onset of labour after 20 weeks and prior to 37 weeks of pregnancy"
          },
          {
            "in": "cpg-8-3",
            "text": "be prepared to provide neonatal resuscitation if required"
          }
        ],
        "closeCall": "8.6 never names 8.3; drafted as a gap link (principle 3, RL-AE) because 8.6 holds no rule on who leads or on pre-term labour"
      },
      {
        "to": "cpg-8-8",
        "label": "used-together",
        "reason": "With an LMC present, 8.8 is run before transport: it confirms the baby's restraint plan from 8.6's options, the monitoring and heaters",
        "words": [
          {
            "in": "cpg-8-8",
            "text": "This checklist is to be used prior to transport (including from birthing units) if an LMC is present"
          },
          {
            "in": "cpg-8-8",
            "text": "Confirm the restraint requirement/plan for the baby"
          },
          {
            "in": "cpg-8-6",
            "text": "The choice of restraint for the mother and baby requires clinical judgment"
          }
        ],
        "closeCall": "8.6 never names 8.8 (8.3 holds the rule); drafted because the baby restraint plan 8.8 confirms is set out only in 8.6"
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-36"
      }
    ],
    "notes": [
      "Oxytocin's 'If multiple babies are present, administration must occur after delivery of the last baby' stays on its page: 8.6 names no twins (RL-AO)",
      "Possible report item, not an owner decision: for a well baby 8.6 clamps the cord '5 or more minutes after birth', while 7.3 (updated June 2026) clamps it 'at 2-3 minutes'. The tiles avoid quoting either timing"
    ],
    "leftOut": [
      {
        "to": "cpg-1-2",
        "why": "Sends newborn restraint here"
      },
      {
        "to": "cpg-12-16",
        "why": "Names labour as a stress, but 8.6 holds nothing on adrenal insufficiency"
      },
      {
        "to": "cpg-12-1",
        "why": "Names labour as a trigger; 8.6 holds nothing on it"
      },
      {
        "to": "cpg-1-7",
        "why": "8.6 asks for times to be documented; general (principle 1)"
      },
      {
        "to": "cpg-5-3",
        "why": "Sends a newborn's low glucose to 7.3, which the 7.3 tile covers"
      }
    ],
    "cutFirst": [
      "cpg-8-8",
      "cpg-8-3"
    ]
  },
  "cpg-8-7": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-7-3",
        "label": "used-together",
        "reason": "Every list ends 'Prepare for newborn resuscitation': 7.3 ventilates at 60/min without oxygen at first, CPR 3:1 below 60/min, and ICP/CCP or LMC backup",
        "words": [
          {
            "in": "cpg-8-7",
            "text": "Prepare for newborn resuscitation"
          },
          {
            "in": "cpg-7-3",
            "text": "Ventilate at a rate of 60/minute, using PEEP set to 5 cmH₂O, initially without added oxygen"
          },
          {
            "in": "cpg-7-3",
            "text": "Start CPR at a ratio of 3:1"
          },
          {
            "in": "cpg-7-3",
            "text": "Backup from an ICP/CCP and/or LMC must be requested if ventilation is required at any stage"
          }
        ]
      },
      {
        "to": "cpg-8-6",
        "label": "used-together",
        "reason": "Once the baby is born, care moves to 8.6, which never applies traction; 8.7 pulls only in shoulder dystocia and breech",
        "words": [
          {
            "in": "cpg-8-7",
            "text": "Move to the 'birth' guideline if the baby is born"
          },
          {
            "in": "cpg-8-6",
            "text": "Support the baby's body as it appears, without applying traction"
          },
          {
            "in": "cpg-8-7",
            "text": "Apply traction to the baby's head"
          }
        ]
      },
      {
        "to": "cpg-8-2",
        "label": "used-together",
        "reason": "Retained placenta: watch for PPH and move there, for oxytocin, TXA and urgent advice on cord traction",
        "words": [
          {
            "in": "cpg-8-7",
            "text": "Monitor closely for signs of PPH"
          },
          {
            "in": "cpg-8-2",
            "text": "If the placenta has not delivered and an LMC is not present, seek urgent clinical advice regarding controlled cord traction"
          }
        ]
      },
      {
        "to": "cpg-8-3",
        "label": "used-together",
        "reason": "8.3 allows hands inside the vagina only for shoulder dystocia, breech or severe PPH, explaining as you act; it checks for cord prolapse when the waters break",
        "words": [
          {
            "in": "cpg-8-3",
            "text": "It is inappropriate to place your fingers or hands inside the vagina except in the setting of severe PPH, shoulder dystocia, or breech presentation"
          },
          {
            "in": "cpg-8-3",
            "text": "it is appropriate to initiate emergency interventions while explaining what is being done"
          },
          {
            "in": "cpg-8-3",
            "text": "Exclude an obvious cord prolapse"
          }
        ],
        "closeCall": "8.3 names 8.7's emergencies but neither guideline names the other; drafted because 8.3 holds the consent and examination rule 8.7's hands-in steps rest on"
      }
    ],
    "medicines": [],
    "notes": [
      "8.7 gives no medicine: retained placenta gains IV access only. Oxytocin is in 8.6 and 8.2, reached through their tiles"
    ],
    "leftOut": [
      {
        "to": "cpg-8-8",
        "why": "8.7 never names it; 8.3 holds the rule and 8.7's urgent transports leave care to the lists"
      },
      {
        "to": "cpg-8-1",
        "why": "Bleeding before birth; 8.7 names none"
      },
      {
        "to": "cpg-3-14",
        "why": "8.7's lists end in newborn resuscitation, not maternal arrest"
      }
    ],
    "cutFirst": [
      "cpg-8-3"
    ]
  },
  "cpg-8-8": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-8-3",
        "label": "used-together",
        "reason": "'Confirm roles' rests on 8.3: an LMC present directs treatment unless formally handed over, but transfer from a birthing unit is ambulance personnel's responsibility",
        "words": [
          {
            "in": "cpg-8-8",
            "text": "Confirm roles"
          },
          {
            "in": "cpg-8-3",
            "text": "the LMC is in charge of directing the treatment unless this responsibility is formally handed over to ambulance personnel"
          },
          {
            "in": "cpg-8-3",
            "text": "Ambulance transfer (by both road and air) from primary birthing units is the responsibility of ambulance personnel"
          }
        ],
        "closeCall": "8.3 sends you here, and principle 3 gives no link back to a guideline that only sends you here; drafted because the checklist names roles but only 8.3 says what they are"
      },
      {
        "to": "cpg-8-6",
        "label": "used-together",
        "reason": "'Restraint plan for the baby' is 8.6's: on the stretcher if treated or monitored, a car seat only if never treated, or skin to skin for warmth",
        "words": [
          {
            "in": "cpg-8-8",
            "text": "Confirm the restraint requirement/plan for the baby"
          },
          {
            "in": "cpg-8-6",
            "text": "The baby should be transported on a stretcher if active treatment and/or continuous monitoring of vital signs is required"
          },
          {
            "in": "cpg-8-6",
            "text": "provided the baby has never required any form of intervention or treatment"
          },
          {
            "in": "cpg-8-6",
            "text": "The baby may be transported on the mother's chest, skin to skin"
          }
        ]
      },
      {
        "to": "cpg-7-3",
        "label": "used-together",
        "reason": "Concern about the baby: SpO₂ at minimum, on the right hand (7.3); 'heaters on' because 7.3 makes the ambulance as hot as possible",
        "words": [
          {
            "in": "cpg-8-8",
            "text": "If the reason for transport is concern about the baby, the minimum monitoring required is pulse oximetry"
          },
          {
            "in": "cpg-7-3",
            "text": "Pulse oximetry should be monitored using the right hand whenever possible"
          },
          {
            "in": "cpg-8-8",
            "text": "Confirm heaters are on if appropriate"
          },
          {
            "in": "cpg-7-3",
            "text": "The interior of the ambulance should be made as hot as possible"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "8.8 gives no medicine. It is a checklist, so its tiles are where each item is explained"
    ],
    "leftOut": [
      {
        "to": "cpg-8-1",
        "why": "Concern about the mother (SpO₂ and NIBP) applies to 8.1, 8.2 and 8.4 alike; none names 8.8 and the checklist adds nothing to their care"
      },
      {
        "to": "cpg-8-2",
        "why": "As 8.1"
      },
      {
        "to": "cpg-8-4",
        "why": "As 8.1"
      },
      {
        "to": "cpg-1-8",
        "why": "'Confirm roles' is 8.3's LMC rule, not general teamwork (principle 1)"
      },
      {
        "to": "cpg-1-2",
        "why": "General restraint rules; 8.6 holds the baby's and 1.2 sends you there"
      }
    ],
    "cutFirst": [
      "cpg-7-3"
    ]
  },
  "cpg-7-3": {
    "batch": 10,
    "tiles": [
      {
        "to": "cpg-8-6",
        "label": "used-together",
        "reason": "7.3 requires the baby restrained; 8.6 holds how: on the stretcher if treated or monitored, never a car seat after any intervention",
        "words": [
          {
            "in": "cpg-7-3",
            "text": "Mother and baby must be safely restrained during transport"
          },
          {
            "in": "cpg-8-6",
            "text": "The baby should be transported on a stretcher if active treatment and/or continuous monitoring of vital signs is required"
          },
          {
            "in": "cpg-8-6",
            "text": "The baby may be transported in a baby car seat, provided the baby has never required any form of intervention or treatment"
          }
        ],
        "closeCall": "8.6 sends abnormal babies here, and principle 3 gives no link back to a guideline that only sends you here; drafted as a gap link because the baby's restraint is only in 8.6"
      },
      {
        "to": "cpg-8-8",
        "label": "used-together",
        "reason": "Leaving a birthing unit with the LMC: 8.8 confirms roles, SpO₂ monitoring at minimum, the baby's restraint and heaters",
        "words": [
          {
            "in": "cpg-7-3",
            "text": "If a lead maternity carer (LMC) is present, they are usually the team leader"
          },
          {
            "in": "cpg-8-8",
            "text": "This checklist is to be used prior to transport (including from birthing units) if an LMC is present"
          },
          {
            "in": "cpg-8-8",
            "text": "If the reason for transport is concern about the baby, the minimum monitoring required is pulse oximetry"
          }
        ],
        "closeCall": "7.3 never names 8.8 (8.3 holds the rule); drafted because a resuscitated baby is often transported with an LMC present"
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "page": "cpg-14-3"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-16"
      },
      {
        "name": "10% Glucose",
        "noPage": true
      }
    ],
    "notes": [
      "Oxygen is withheld at first ('Routine oxygen administration during neonatal resuscitation appears to make outcomes worse') but given if the heart rate stays low; withheld only in some situations, so a chip with no line (principle 7)",
      "0.9% sodium chloride: 'consider administering 10 ml/kg' if the baby has bled or shows shock. 10% glucose IV has no medicine page",
      "14.3 Adrenaline gives no newborn dose and no newborn indication; 7.3's gestation doses are only in 7.3. 14.16 repeats glucose gel every ten minutes, 7.3 every 5-10 minutes (minor; noted only)",
      "Possible report item, not an owner decision: 7.3 clamps a well baby's cord at 2-3 minutes, 8.6 at 5 or more minutes (see 8.6's note)"
    ],
    "leftOut": [
      {
        "to": "cpg-8-7",
        "why": "Sends 'prepare for newborn resuscitation' here; 7.3 never names it (principle 3)"
      },
      {
        "to": "cpg-3-14",
        "why": "3.14 names newborns' 3:1 as its exception, but 7.3 names no confusion with it (principle 4), and the process differs (principle 5, RL-O); the link belongs on 3.14's list",
        "closeCall": true
      },
      {
        "to": "cpg-7-2",
        "why": "Holds the newborn ETT size and length at lips, but 7.3 does not send you there and holds its own doses (principle 2)",
        "closeCall": true
      },
      {
        "to": "cpg-5-3",
        "why": "Sends newborns here; 7.3 holds the neonatal glucose rule"
      },
      {
        "to": "cpg-1-16",
        "why": "7.3 holds its own oxygen rule; 1.16 links 7.3 on its own list"
      },
      {
        "to": "cpg-8-3",
        "why": "7.3 holds its own LMC team-leader rule"
      },
      {
        "to": "cpg-1-15",
        "why": "7.3 holds its own stopping rule"
      },
      {
        "to": "cpg-1-12",
        "why": "7.3 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-8-8"
    ]
  },
  "cpg-11-1": {
    "batch": 11,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "11.1's arrest care is added to 3.14's usual treatment: 15:2 even for an adult, an ETT within minutes (not after 10), IV drugs a very low priority",
        "words": [
          {
            "in": "cpg-11-1",
            "text": "In addition to usual treatment"
          },
          {
            "in": "cpg-11-1",
            "text": "use a CPR ratio of 15:2 unless an ETT is in place"
          },
          {
            "in": "cpg-3-14",
            "text": "If ROSC has not been achieved within 10 minutes, intubation with an ETT may occur"
          }
        ]
      },
      {
        "to": "cpg-2-5",
        "label": "used-together",
        "reason": "11.1 calls CPAP usually helpful; 2.5 lists drowning's pulmonary oedema for CPAP (adults only), with caution in shock, and 11.1's patient may be hypovolaemic",
        "words": [
          {
            "in": "cpg-11-1",
            "text": "CPAP or PEEP is usually helpful"
          },
          {
            "in": "cpg-2-5",
            "text": "Pulmonary oedema due to drowning"
          },
          {
            "in": "cpg-2-5",
            "text": "Signs of shock"
          },
          {
            "in": "cpg-11-1",
            "text": "The patient may be hypovolaemic"
          }
        ]
      },
      {
        "to": "cpg-11-4",
        "label": "used-together",
        "reason": "11.1 sends moderate to severe hypothermia to ED; 11.4 grades it by signs (thermometers are unreliable) and avoids IV fluid unless shock is severe",
        "words": [
          {
            "in": "cpg-11-1",
            "text": "Assess for signs or symptoms of hypothermia"
          },
          {
            "in": "cpg-11-1",
            "text": "The patient has moderate to severe hypothermia"
          },
          {
            "in": "cpg-11-4",
            "text": "Tympanic and digital thermometers are unreliable when the patient is hypothermic"
          },
          {
            "in": "cpg-11-4",
            "text": "avoid IV fluid administration unless signs of severe hypovolaemic shock are clearly present"
          }
        ]
      },
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "A medical event such as hypoglycaemia may have caused the drowning, but 11.1 holds no glucose check; 5.3 treats below 3.5 mmol/litre",
        "words": [
          {
            "in": "cpg-11-1",
            "text": "a medical event (for example, hypoglycaemia or a seizure) may have occurred prior to drowning"
          },
          {
            "in": "cpg-5-3",
            "text": "a blood glucose concentration less than 3.5 mmol/litre"
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE) resting on a cause 11.1 names only as something to consider; 5.8 Seizures, the other cause it names, is left out"
      },
      {
        "to": "cpg-3-6",
        "label": "can-look-like-this",
        "reason": "Same crackles and CPAP or PEEP, but drowning oedema comes from the circulation: no GTN, and fluid may be needed; 3.6 gives GTN 0.8 mg",
        "words": [
          {
            "in": "cpg-11-1",
            "text": "There is no role for treatment with GTN"
          },
          {
            "in": "cpg-11-1",
            "text": "the pulmonary oedema fluid has come from the circulation"
          },
          {
            "in": "cpg-3-6",
            "text": "Administer 0.8 mg of GTN SL"
          }
        ],
        "closeCall": "11.1 names no diagnostic confusion (the history tells them apart); the contrast is one finding treated in opposite ways, GTN given there and withheld here, as RL-AN allows for one medicine used two ways. Similar (shared CPAP) was the other label"
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-17",
        "reason": "for drowning's pulmonary oedema: there is no role for it, as the fluid has come from the circulation and the patient may be hypovolaemic (11.1's nearest words, RL-AD)",
        "words": [
          {
            "in": "cpg-11-1",
            "text": "There is no role for treatment with GTN"
          },
          {
            "in": "cpg-11-1",
            "text": "The patient may be hypovolaemic (the pulmonary oedema fluid has come from the circulation)"
          }
        ]
      }
    ],
    "notes": [
      "Oxygen is a close call: 11.1 never says to give it, but it keeps 'the oxygen mask' on rather than suction, and its CPAP is 2.5's, which titrates FiO₂ (as 3.6's oxygen chip)",
      "The arrest medicines (adrenaline and the rest) are 3.14's sequence, left to its tile (RL-AK); 11.1 says only that IV drugs have a very low priority",
      "The GTN line names the spray (14.17); 11.1 withholds GTN in any form, so it covers GTN IV (14.50) too",
      "11.1 and 11.4 meet in a cold drowned patient in arrest: 11.1 ventilates 15:2 and says water temperature should not change the duration; 11.4 ventilates at 6/minute and stops for asystole. Each list quotes its own guideline; not a principle conflict"
    ],
    "leftOut": [
      {
        "to": "cpg-5-8",
        "why": "The other prior medical event 11.1 names; by the time of care the seizure has usually stopped and 5.8's care is unchanged (as from 5.5, principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-11-2",
        "why": "A diver found in the water may have arterial gas embolism, but 11.1 never names diving; clinical knowledge only (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-3-12",
        "why": "\"Beware misdiagnosing severe bradycardia as asystole\" is a passing diagnostic warning (principle 4)"
      },
      {
        "to": "cpg-4-17",
        "why": "11.1 holds the rule: cervical spine injury is rare without trauma and not an initial priority (principle 3)"
      },
      {
        "to": "cpg-1-15",
        "why": "Needed only once resuscitation has stopped (principle 2)"
      },
      {
        "to": "cpg-9-3",
        "why": "11.1's ETT is placed in cardiac arrest, not by RSI; its CPAP and transport rules cover the patient who is breathing"
      },
      {
        "to": "cpg-1-12",
        "why": "11.1 holds its own helicopter criteria"
      },
      {
        "to": "cpg-1-16",
        "why": "11.1 holds its own oxygen rule (keep the mask on, do not suction); the 2.5 tile carries CPAP"
      }
    ],
    "cutFirst": [
      "cpg-5-3",
      "cpg-11-4"
    ]
  },
  "cpg-11-2": {
    "batch": 11,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "Joint pain is 11.2's first sign of decompression sickness, but 11.2 gives no analgesia; 1.18 holds it, an opiate titrated to effect for moderate or severe pain",
        "words": [
          {
            "in": "cpg-11-2",
            "text": "Joint pain, particularly in large joints"
          },
          {
            "in": "cpg-1-18",
            "text": "Administer an opiate (IV, IN or IM) and titrate further doses to effect"
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE) as 1.18 from 4.4, but 1.18 says nothing about diving, unlike its \"particularly useful for burns\""
      },
      {
        "to": "cpg-4-16",
        "label": "can-look-like-this",
        "reason": "Same cord signs: without trauma after a dive, 11.2 lays the patient flat, gives reservoir-mask oxygen and goes to a recompression ED, not an SCI centre",
        "words": [
          {
            "in": "cpg-11-2",
            "text": "Treat the patient using this guideline and not the 'spinal cord injury' guideline"
          },
          {
            "in": "cpg-11-2",
            "text": "Administer oxygen via a reservoir mask"
          },
          {
            "in": "cpg-4-16",
            "text": "Transport the patient direct to a spinal cord impairment (SCI) centre"
          }
        ]
      },
      {
        "to": "cpg-12-6",
        "label": "can-look-like-this",
        "reason": "Sudden stroke-like signs during or just after ascent are arterial gas embolism, treated as decompression sickness, not by 12.6 at a stroke hospital",
        "words": [
          {
            "in": "cpg-11-2",
            "text": "during or immediately after ascent"
          },
          {
            "in": "cpg-11-2",
            "text": "The treatment of a patient with arterial gas embolism is the same as the treatment of a patient with decompression sickness"
          },
          {
            "in": "cpg-12-6",
            "text": "Transport to a designated stroke hospital without delay"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "Oxygen",
        "noPage": true
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notes": [
      "Oxygen is by reservoir mask whatever the SpO₂, a specific device 1.16 allows ('unless specific devices and/or flow rates are described')",
      "No analgesics in the row: 11.2 never gives or sends to any (as 4.4, whose row has none; RL-AK)",
      "The 12.6 tile is close to clinical knowledge: 11.2 says 'stroke- like symptoms' (its own spacing) but never names 12.6; the destination differs (North Shore or Christchurch ED)"
    ],
    "leftOut": [
      {
        "to": "cpg-11-1",
        "why": "A diver may also have drowned, but 11.2 never names drowning (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-1-16",
        "why": "11.2 holds its own device (reservoir mask); 1.16 defers to it"
      },
      {
        "to": "cpg-1-12",
        "why": "11.2 holds its own helicopter criteria and the 300-metre altitude rule"
      },
      {
        "to": "cpg-4-18",
        "why": "Lung damage from gas expansion on ascent could cause pneumothorax, but 11.2 names only gas embolism; clinical knowledge only (principle 4)"
      },
      {
        "to": "cpg-3-2",
        "why": "Chest pain is one sign in a list; 11.2 holds the rule for any symptom within 24 hours of a dive"
      },
      {
        "to": "cpg-4-17",
        "why": "Its \"diving headfirst into shallow water\" is a different diving; a word match only (principle 1)"
      },
      {
        "to": "cpg-7-2",
        "why": "11.2 states its own child fluid dose"
      }
    ],
    "cutFirst": [
      "cpg-1-18",
      "cpg-12-6"
    ]
  },
  "cpg-11-3": {
    "batch": 11,
    "tiles": [
      {
        "to": "cpg-5-8",
        "label": "used-together",
        "reason": "11.3 sends seizures there: midazolam if generalised beyond five minutes; 11.3 adds that hyponatraemia can cause them and needs urgent advice",
        "words": [
          {
            "in": "cpg-11-3",
            "text": "Treat seizures as per the 'seizures' guideline"
          },
          {
            "in": "cpg-5-8",
            "text": "Administer midazolam if the seizure is generalised and continues for longer than five minutes"
          },
          {
            "in": "cpg-11-3",
            "text": "Seek urgent clinical advice if hyponatremia is suspected"
          }
        ]
      },
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "Hypoglycaemia may occur, especially when severe; 11.3 says measure glucose and treat accordingly, and 5.3 holds how",
        "words": [
          {
            "in": "cpg-11-3",
            "text": "Hypoglycaemia may occur, particularly in the setting of severe hyperthermia"
          },
          {
            "in": "cpg-11-3",
            "text": "Measure the blood glucose concentration and treat accordingly"
          },
          {
            "in": "cpg-5-3",
            "text": "Administer glucose IV if the patient has a significantly altered level of consciousness or cannot swallow safely"
          }
        ]
      },
      {
        "to": "cpg-5-1",
        "label": "used-together",
        "reason": "11.3 has a low threshold for midazolam or ketamine but gives no dose; 5.1 holds them (2–3 mg midazolam IV, 1 mg/kg ketamine IV), after its olanzapine and droperidol steps",
        "words": [
          {
            "in": "cpg-11-3",
            "text": "Have a low threshold for controlling agitation with midazolam or ketamine"
          },
          {
            "in": "cpg-5-1",
            "text": "2-3 mg of midazolam IV every five minutes as required"
          },
          {
            "in": "cpg-5-1",
            "text": "1 mg/kg of ketamine IV (up to a maximum of 150 mg)"
          }
        ],
        "closeCall": "11.3 names only midazolam and ketamine, skipping 5.1's olanzapine and droperidol, but gives no reason; 5.1 is for 12 and over"
      },
      {
        "to": "cpg-3-17",
        "label": "used-together",
        "reason": "11.3 warns that potassium from heat-injured muscle causes dysrhythmias but holds no treatment; 3.17 grades the ECG: salbutamol, then calcium chloride and bicarbonate",
        "words": [
          {
            "in": "cpg-11-3",
            "text": "Electrolyte abnormalities (particularly hyperkalaemia) will interfere with normal cardiac conduction"
          },
          {
            "in": "cpg-3-17",
            "text": "Administer continuous nebulised salbutamol"
          },
          {
            "in": "cpg-3-17",
            "text": "Administer 6.8 mmol (1 g) of calcium chloride IV"
          }
        ],
        "closeCall": "3.17 names rhabdomyolysis only from prolonged immobility; a gap link (principle 3) for a rare complication"
      },
      {
        "to": "cpg-6-10",
        "label": "can-look-like-this",
        "reason": "Fever raises the set point: 6.10 gives paracetamol above 39 degrees for discomfort; 11.3 cools physically, and cools fever only above 40°C",
        "words": [
          {
            "in": "cpg-11-3",
            "text": "Hyperthermia is distinct from fever"
          },
          {
            "in": "cpg-11-3",
            "text": "utilise the cooling principles within this guideline if their temperature is greater than 40°C"
          },
          {
            "in": "cpg-6-10",
            "text": "Administer paracetamol if the patient has a temperature greater than 39 degrees"
          }
        ]
      },
      {
        "to": "cpg-5-5",
        "label": "can-look-like-this",
        "reason": "Hot, agitated and seizing after medicines may be serotonin syndrome: 5.5 cools above 39°C, uses low-dose midazolam and avoids high-dose droperidol",
        "words": [
          {
            "in": "cpg-11-3",
            "text": "If the patient is febrile due to another cause (for example sepsis or poisoning)"
          },
          {
            "in": "cpg-5-5",
            "text": "Commence cooling and administer 0.9% sodium chloride IV if the temperature is greater than 39°C"
          },
          {
            "in": "cpg-5-5",
            "text": "avoid high dose droperidol as this may worsen serotonin syndrome"
          }
        ]
      },
      {
        "to": "cpg-11-4",
        "label": "similar",
        "reason": "The mirror: same severity table and community criteria, but 11.3 cools at the scene before transport and repeats fluid; 11.4 avoids IV fluid and cannot rewarm",
        "words": [
          {
            "in": "cpg-11-3",
            "text": "Immediately commence rapid cooling at the scene, as a higher priority than commencing transport"
          },
          {
            "in": "cpg-11-4",
            "text": "It is not feasible to provide sufficient heat to warm a patient with moderate to severe hypothermia in the out-of-hospital setting"
          },
          {
            "in": "cpg-11-4",
            "text": "avoid IV fluid administration unless signs of severe hypovolaemic shock are clearly present"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-31"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notes": [
      "Midazolam and ketamine are chips because 11.3 names them for agitation; their doses are 5.1's (the 5.1 tile)",
      "Glucose and the seizure medicines are left to the 5.3 and 5.8 tiles (RL-AK), as on 5.8 and 12.16",
      "Sodium bicarbonate is not a chip: 11.3 says hyponatraemia 'may' need it, only after urgent clinical advice (close call)",
      "The 5.5 tile shows 5.5 cooling at 39°C against 11.3 applying its cooling to poisoning above 40°C, the difference saved under Later (RL-AL)"
    ],
    "leftOut": [
      {
        "to": "cpg-6-2",
        "why": "Named as a cause to rule out before leaving the patient at home; the fever contrast is carried by 6.10, and 6.2's fluid is the same",
        "closeCall": true
      },
      {
        "to": "cpg-5-6",
        "why": "Names MDMA hyperthermia but holds no treatment for it; 5.5 is the poisoning contrast with its own treatment"
      },
      {
        "to": "cpg-3-15",
        "why": "\"No role for active cooling unless the patient has hyperthermia\" after ROSC; 11.3 holds the cooling"
      },
      {
        "to": "cpg-4-5",
        "why": "Rhabdomyolysis too, but from crush; 11.3 names no confusion (principle 4)"
      },
      {
        "to": "cpg-12-13",
        "why": "11.3 holds its own fluid and transport rules for dehydration"
      },
      {
        "to": "cpg-7-2",
        "why": "11.3 states its own child fluid doses"
      }
    ],
    "cutFirst": [
      "cpg-3-17",
      "cpg-5-1"
    ]
  },
  "cpg-11-4": {
    "batch": 11,
    "tiles": [
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "Prolonged shivering depletes glucose, and hypoglycaemia can also cause the exposure, but 11.4 holds no glucose check; 5.3 treats it",
        "words": [
          {
            "in": "cpg-11-4",
            "text": "Hypoglycaemia may occur in patients with hypothermia"
          },
          {
            "in": "cpg-11-4",
            "text": "for example sepsis, stroke, hypoglycaemia, intoxication or injuries"
          },
          {
            "in": "cpg-5-3",
            "text": "Administer glucose IV if the patient has a significantly altered level of consciousness or cannot swallow safely"
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE): 11.3 measures glucose, 11.4 does not"
      },
      {
        "to": "cpg-3-14",
        "label": "can-look-like-this",
        "reason": "Hypothermic arrest changes 3.14's routine: no IV medicines, at most three shocks, ventilation 6/min not 10, and no compressions in PEA",
        "words": [
          {
            "in": "cpg-11-4",
            "text": "Do not administer IV medicines"
          },
          {
            "in": "cpg-11-4",
            "text": "providing a maximum of three shocks"
          },
          {
            "in": "cpg-11-4",
            "text": "stop chest compressions and ventilate at a rate of six breaths/minute"
          },
          {
            "in": "cpg-3-14",
            "text": "the ventilation rate should be no more than 10/minute"
          }
        ],
        "closeCall": "3.14 only sends hypothermic arrest here, and principle 3 gives no link back; drafted as a contrast, as 3.14's own list holds 4.22 (same arrest, different cause, different treatment)"
      },
      {
        "to": "cpg-6-2",
        "label": "can-look-like-this",
        "reason": "Sepsis can bring the cold: 6.2 counts a fall in temperature as a sign in the elderly and gives 1–2 litres; 11.4 avoids IV fluid unless shock is severe",
        "words": [
          {
            "in": "cpg-11-4",
            "text": "An underlying medical condition (for example sepsis) contributing to hypothermia is ruled out"
          },
          {
            "in": "cpg-6-2",
            "text": "A fall in temperature is a very important sign that is often associated with sepsis in the elderly"
          },
          {
            "in": "cpg-6-2",
            "text": "1-2 litres for an adult"
          }
        ]
      },
      {
        "to": "cpg-11-3",
        "label": "similar",
        "reason": "The mirror: same severity table and community criteria, but 11.3 cools at the scene and repeats fluid; 11.4 only prevents further loss and avoids fluid",
        "words": [
          {
            "in": "cpg-11-4",
            "text": "The goal is to prevent further heat loss and transport the patient to a hospital"
          },
          {
            "in": "cpg-11-3",
            "text": "Immediately commence rapid cooling at the scene, as a higher priority than commencing transport"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-3",
        "reason": "in cardiac arrest: do not administer IV medicines; 11.4's nearest words are that impaired cellular metabolism may impair the response to treatment (RL-AD)",
        "words": [
          {
            "in": "cpg-11-4",
            "text": "Do not administer IV medicines"
          },
          {
            "in": "cpg-11-4",
            "text": "Impaired cellular metabolism may impair the response to treatment"
          }
        ],
        "closeCall": "11.4 gives no reason for withholding IV medicines; its nearest words are about pacing, cardioversion and defibrillation"
      },
      {
        "medicine": "cpg-14-4",
        "reason": "in cardiac arrest, as adrenaline",
        "words": [
          {
            "in": "cpg-11-4",
            "text": "Do not administer IV medicines"
          }
        ]
      }
    ],
    "notes": [
      "0.9% sodium chloride stays a chip: withheld unless severe hypovolaemic shock is clearly present, then warmed (principle 7)",
      "The carbohydrate drink and food for mild hypothermia are food, not medicines",
      "The not-given lines name 3.14's two main arrest medicines; 11.4's 'IV medicines' covers the rest of 3.14's (magnesium, bicarbonate) too"
    ],
    "leftOut": [
      {
        "to": "cpg-11-1",
        "why": "11.1 sends hypothermia here; 11.4 never names drowning, though the two differ for a cold drowned patient in arrest (note on 11.1)",
        "closeCall": true
      },
      {
        "to": "cpg-3-12",
        "why": "11.4 names bradycardia as a sign of its grades and warns pacing may fail, but never says how or whether to treat it (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-3-15",
        "why": "After ROSC, 3.15 actively warms only hypothermic arrest, which matches 11.4's own wrap and heat source",
        "closeCall": true
      },
      {
        "to": "cpg-1-15",
        "why": "Telling hypothermic arrest from death and cooling is in 11.4; 1.15 never mentions cold (principle 2)"
      },
      {
        "to": "cpg-12-9",
        "why": "Names the elderly's lower heat production; 11.4 holds its own risk groups"
      },
      {
        "to": "cpg-13-3",
        "why": "11.4's example of a fall and a long lie is its own"
      },
      {
        "to": "cpg-5-6",
        "why": "Names hypothermia among abnormal signs; the link belongs on its list"
      }
    ],
    "cutFirst": [
      "cpg-11-3",
      "cpg-5-3"
    ]
  },
  "cpg-12-15": {
    "batch": 11,
    "tiles": [
      {
        "to": "cpg-12-14",
        "label": "can-look-like-this",
        "reason": "Vomiting blood within three weeks of tonsillectomy is 12.14, not gut bleeding: TXA nebulised and IV even without hypovolaemia, to an ENT hospital",
        "words": [
          {
            "in": "cpg-12-15",
            "text": "for example gastrointestinal bleeding"
          },
          {
            "in": "cpg-12-14",
            "text": "Bleeding often presents as vomiting of blood"
          },
          {
            "in": "cpg-12-14",
            "text": "TXA is indicated if there are any signs of bleeding, even if the patent does not have signs of hypovolaemia"
          }
        ],
        "closeCall": "12.15 names no confusion, only that it takes bleeding that 'does not clearly fit into another guideline'; the look-alike is 12.14's own words"
      },
      {
        "to": "cpg-12-13",
        "label": "can-look-like-this",
        "reason": "Hypovolaemia from fluid loss gets 1 litre, repeated as required; from bleeding, 500 ml with the total minimised, as fluid worsens coagulopathy",
        "words": [
          {
            "in": "cpg-12-13",
            "text": "1 litre for an adult"
          },
          {
            "in": "cpg-12-15",
            "text": "500 ml IV for an adult"
          },
          {
            "in": "cpg-12-15",
            "text": "Large volumes of crystalloid may worsen bleeding by contributing to coagulopathy"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "12.15 never names fluid loss; kept for the same fluid used differently (principle 4, RL-AF), since gut bleeding can pass as gastroenteritis until the blood is seen"
      },
      {
        "to": "cpg-4-23",
        "label": "similar",
        "reason": "Same 500 ml boluses, warming, blood and metaraminol below 80 systolic, but 4.23 gives 2 g TXA with the first fluid; 12.15 gives 1 g only if shock is severe",
        "words": [
          {
            "in": "cpg-4-23",
            "text": "2 g IV for an adult"
          },
          {
            "in": "cpg-4-23",
            "text": "it should usually be administered with the first dose of 0.9% sodium chloride"
          },
          {
            "in": "cpg-12-15",
            "text": "If shock is severe"
          },
          {
            "in": "cpg-12-15",
            "text": "1 g IV for an adult"
          }
        ]
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-47"
      },
      {
        "page": "cpg-14-28"
      }
    ],
    "notes": [
      "Blood is not a chip (as 4.23: called for only under a protocol, not carried). Metaraminol is adults only, with clinical advice considered, and is not a priority",
      "12.15 is a catch-all for bleeding with no guideline of its own, so its contrasts are the guidelines that take bleeding away from it or treat it differently"
    ],
    "leftOut": [
      {
        "to": "cpg-8-5",
        "why": "Takes its own bleeding (with 8.1 and 8.2) and treats it almost the same: 500 ml, 1 g TXA if severe, warming, blood"
      },
      {
        "to": "cpg-8-1",
        "why": "As 8.5; a bleed in pregnancy is not easily mistaken for gut bleeding"
      },
      {
        "to": "cpg-8-2",
        "why": "As 8.1"
      },
      {
        "to": "cpg-12-3",
        "why": "Takes nosebleeds; 12.3 lacks fluid for shock, so the link belongs on 12.3's list (gap link)"
      },
      {
        "to": "cpg-13-2",
        "why": "Names a leaking aneurysm, which 12.15 would treat, but 13.2 holds no treatment; the link belongs on 13.2's list"
      },
      {
        "to": "cpg-7-2",
        "why": "Only a child's TXA (RL-AI); the table's row is named 'non-traumatic bleeding', so it is hard to mistake",
        "closeCall": true
      },
      {
        "to": "cpg-11-4",
        "why": "12.15 holds its own active warming rule"
      },
      {
        "to": "cpg-4-2",
        "why": "12.15 holds its own staging rule for blood"
      },
      {
        "to": "cpg-12-5",
        "why": "12.15 gives no antiemetic and 12.5 names vomiting of blood only in its worsening advice"
      },
      {
        "to": "cpg-1-12",
        "why": "12.15 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-12-13",
      "cpg-12-14"
    ]
  },
  "cpg-12-14": {
    "batch": 11,
    "tiles": [
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "12.14 sends vomiting there with a low threshold (ondansetron 8 mg IV), but warns antiemetics may fail: blood in the stomach makes people vomit",
        "words": [
          {
            "in": "cpg-12-14",
            "text": "Have a low threshold for administering antiemetics, using the 'nausea and vomiting' guideline"
          },
          {
            "in": "cpg-12-5",
            "text": "Administer 8 mg of ondansetron IV once for an adult"
          },
          {
            "in": "cpg-12-14",
            "text": "vomiting is a normal physiological response to blood in the stomach"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "Most patients are children: look up 7.2's 'non-traumatic bleeding' TXA row, half the trauma row, since 12.14's IV dose is lower than trauma's",
        "words": [
          {
            "in": "cpg-12-14",
            "text": "See the paediatric drug dose tables for a child"
          },
          {
            "in": "cpg-7-2",
            "text": "Tranexamic acid IV (non-traumatic bleeding)"
          },
          {
            "in": "cpg-12-14",
            "text": "The IV dose of TXA administered for post tonsillectomy bleeding is lower than the dose of TXA for bleeding following trauma"
          }
        ],
        "closeCall": "RL-AI and RL-AT leave 7.2 out when it holds only one child's dose; kept here because 7.2 has two TXA IV rows that differ two-fold and neither is named for tonsillectomy. 'Most patients are children' is clinical knowledge (12.14 says 'particularly in young children')"
      },
      {
        "to": "cpg-12-15",
        "label": "similar",
        "reason": "Same 500 ml, 1 g TXA, warming and blood, but 12.15 gives TXA only if shock is severe; 12.14 gives it, nebulised too, for any sign of bleeding",
        "words": [
          {
            "in": "cpg-12-15",
            "text": "If shock is severe"
          },
          {
            "in": "cpg-12-14",
            "text": "TXA is indicated if there are any signs of bleeding, even if the patent does not have signs of hypovolaemia"
          },
          {
            "in": "cpg-12-14",
            "text": "500 mg nebulised for an adult or a child"
          }
        ]
      },
      {
        "to": "cpg-12-3",
        "label": "similar",
        "reason": "TXA also goes onto the bleeding site, IN with compression, but after IN adrenaline; nebulised adrenaline has no role after tonsillectomy",
        "words": [
          {
            "in": "cpg-12-3",
            "text": "Administer 200 mg of tranexamic acid (2 ml undiluted) per bleeding nostril"
          },
          {
            "in": "cpg-12-3",
            "text": "Administer adrenaline IN into each bleeding nostril"
          },
          {
            "in": "cpg-12-14",
            "text": "Nebulised adrenaline does not have a role in the treatment of post tonsillectomy bleeding"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-47"
      },
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      },
      {
        "page": "cpg-14-28"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-3",
        "reason": "nebulised: it does not have a role in post tonsillectomy bleeding (12.14 gives no reason)",
        "words": [
          {
            "in": "cpg-12-14",
            "text": "Nebulised adrenaline does not have a role in the treatment of post tonsillectomy bleeding"
          }
        ]
      },
      {
        "medicine": "cpg-14-9",
        "reason": "although the bleeding is commonly associated with infection, there is no role for antibiotics out of hospital",
        "words": [
          {
            "in": "cpg-12-14",
            "text": "Although commonly associated with infection, there is no role for antibiotics in the out-of-hospital setting"
          }
        ],
        "closeCall": "12.14 names antibiotics as a class; ceftriaxone (14.9) is the line because it is the general antibiotic, but cefazolin (14.49) is equally covered"
      }
    ],
    "notes": [
      "Ondansetron and droperidol are chips through 12.5 (RL-AK): they treat this guideline's vomiting, as 4.4's nebulisers through 2.1. Close call: droperidol is 12.5's second step, for 12 and over",
      "Metaraminol is a chip as a close call: 12.14 says it may have a role in severe shock with a prolonged transport, usually after clinical advice",
      "Blood is not a chip (as 12.15)"
    ],
    "leftOut": [
      {
        "to": "cpg-9-3",
        "why": "12.14 holds the rule that matters: RSI carries significant additional risks here and needs clinical advice (RL-AA)",
        "closeCall": true
      },
      {
        "to": "cpg-4-23",
        "why": "Only the TXA dose contrast ('lower than ... trauma'), carried by the 7.2 tile"
      },
      {
        "to": "cpg-6-8",
        "why": "Throat infection, but 12.14 says no antibiotics; the line carries it"
      },
      {
        "to": "cpg-2-3",
        "why": "Airway obstruction is named as a cause of harm, but from blood, which 12.14 handles (sit forward, suction from the front)"
      },
      {
        "to": "cpg-11-4",
        "why": "12.14 holds its own active warming rule"
      },
      {
        "to": "cpg-1-12",
        "why": "12.14 holds its own helicopter criteria"
      }
    ],
    "cutFirst": [
      "cpg-12-3",
      "cpg-7-2"
    ]
  },
  "cpg-12-3": {
    "batch": 11,
    "tiles": [
      {
        "to": "cpg-12-15",
        "label": "used-together",
        "reason": "12.3 gives no fluid for severe uncontrolled bleeding; 12.15 holds it: 500 ml, total minimised, warming, and transport to a surgical hospital",
        "words": [
          {
            "in": "cpg-12-3",
            "text": "Severe bleeding that remains uncontrolled"
          },
          {
            "in": "cpg-12-15",
            "text": "500 ml IV for an adult"
          },
          {
            "in": "cpg-12-15",
            "text": "minimising the total volume of IV fluid"
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE): 12.15 takes bleeding 'that does not clearly fit into another guideline', and epistaxis has one, but 12.3 holds no hypovolaemia care"
      },
      {
        "to": "cpg-12-14",
        "label": "similar",
        "reason": "Also TXA on the bleeding site, nebulised there (500 mg, repeated after 30 minutes), with 1 g IV for any bleeding; but nebulised adrenaline has no role",
        "words": [
          {
            "in": "cpg-12-14",
            "text": "500 mg nebulised for an adult or a child"
          },
          {
            "in": "cpg-12-14",
            "text": "Nebulised adrenaline does not have a role in the treatment of post tonsillectomy bleeding"
          },
          {
            "in": "cpg-12-3",
            "text": "Administer adrenaline IN into each bleeding nostril"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-3"
      },
      {
        "page": "cpg-14-47"
      }
    ],
    "notes": [
      "12.3 gives its own IN doses for ages 5-11 and sends under-fives to clinical advice; only the child's IV TXA is in 7.2, so 7.2 is left out (RL-AI)",
      "12.3 gives no fluid, oxygen or analgesia, so the row is its two topical medicines (TXA also IV)",
      "Hypertension \"should not be specifically treated by ambulance personnel without seeking clinical advice\": no medicine is named, so there is no line"
    ],
    "leftOut": [
      {
        "to": "cpg-7-2",
        "why": "Only a child's IV TXA (RL-AI); 12.3 states its own IN doses"
      },
      {
        "to": "cpg-3-4",
        "why": "Tenecteplase causes epistaxis (its page), but 12.3 names only anticoagulants and dual antiplatelet therapy, as reasons for follow-up"
      },
      {
        "to": "cpg-4-23",
        "why": "12.3 never names trauma; the same TXA IV dose is carried by 12.15 and 12.14"
      },
      {
        "to": "cpg-1-6",
        "why": "12.3 holds its own referral criteria"
      }
    ],
    "cutFirst": [
      "cpg-12-14"
    ]
  },
  "cpg-12-13": {
    "batch": 11,
    "tiles": [
      {
        "to": "cpg-5-2",
        "label": "used-together",
        "reason": "12.13 sends hyperglycaemic fluid loss there: the same litre but over an hour, ketones measured, and always to ED",
        "words": [
          {
            "in": "cpg-12-13",
            "text": "See the 'hyperglycaemia' guideline if the fluid loss is associated with a hyperglycaemic state"
          },
          {
            "in": "cpg-5-2",
            "text": "1 litre for an adult over one hour"
          },
          {
            "in": "cpg-5-2",
            "text": "The patient must be given a clear recommendation to be transported to an ED by ambulance if DKA or HHNS is suspected"
          }
        ]
      },
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "Gastroenteritis vomits, but 12.13 gives no antiemetic; 12.5 gives ondansetron and still allows the patient to stay home if the problem is minor",
        "words": [
          {
            "in": "cpg-12-13",
            "text": "For example, from gastroenteritis"
          },
          {
            "in": "cpg-12-5",
            "text": "Administer 8 mg of ondansetron IV once for an adult"
          },
          {
            "in": "cpg-12-5",
            "text": "Appears to have a minor clinical problem"
          }
        ],
        "closeCall": "12.13 never mentions vomiting or 12.5; a gap link (principle 3, RL-AE) on its own example, gastroenteritis"
      },
      {
        "to": "cpg-12-16",
        "label": "can-look-like-this",
        "reason": "Vomiting or diarrhoea in someone at risk of adrenal crisis (such as over a month of steroids): 12.16 gives hydrocortisone first and always transports",
        "words": [
          {
            "in": "cpg-12-16",
            "text": "An illness such as infection, vomiting, or diarrhea (status three or worse)"
          },
          {
            "in": "cpg-12-16",
            "text": "taking a steroid (for example prednisone or dexamethasone) for more than one month"
          },
          {
            "in": "cpg-12-16",
            "text": "100 mg IV or IM for an adult"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "12.13 names no differential; 12.16 links 12.13 the same way (batch 5). Kept because a missed adrenal crisis looks like a gastro bug and only the hydrocortisone differs (RL-AF)"
      },
      {
        "to": "cpg-12-15",
        "label": "can-look-like-this",
        "reason": "If the loss is blood, fluid changes: 500 ml with the total minimised, as crystalloid worsens coagulopathy, and TXA if shock is severe",
        "words": [
          {
            "in": "cpg-12-15",
            "text": "500 ml IV for an adult"
          },
          {
            "in": "cpg-12-15",
            "text": "Large volumes of crystalloid may worsen bleeding by contributing to coagulopathy"
          },
          {
            "in": "cpg-12-15",
            "text": "If shock is severe"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "12.13 never names bleeding; kept for the same fluid used differently (principle 4, RL-AF)"
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      }
    ],
    "notes": [
      "Antiemetics are not chips: 12.13 never gives or sends to them (RL-AK); the 12.5 tile carries them",
      "Fluid boluses are given over 30-60 minutes unless shock is severe, and patients are encouraged to drink"
    ],
    "leftOut": [
      {
        "to": "cpg-6-2",
        "why": "Sepsis can also cause vomiting and hypovolaemia, but 12.13 names no confusion and 6.2 never names fluid loss (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-11-3",
        "why": "11.3 holds its own fluid for heat dehydration; the link would belong on its list"
      },
      {
        "to": "cpg-1-6",
        "why": "12.13 sends you to the generic non-transport checklist and adds its own criteria; general (principle 1)",
        "closeCall": true
      },
      {
        "to": "cpg-7-1",
        "why": "12.13 states its own child dose and never sends there"
      },
      {
        "to": "cpg-12-9",
        "why": "Not named; general (principle 1)"
      }
    ],
    "cutFirst": [
      "cpg-12-15",
      "cpg-12-5"
    ]
  },
  "cpg-10-1": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-10-2",
        "label": "used-together",
        "reason": "10.1 says always assess mental status; 10.2 holds how (BATOMI), and many patients with abnormal mental status have a normal GCS",
        "words": [
          {
            "in": "cpg-10-1",
            "text": "Always assess and document the patient’s mental status"
          },
          {
            "in": "cpg-10-2",
            "text": "many patients with abnormal mental status will have a normal GCS"
          },
          {
            "in": "cpg-10-2",
            "text": "The BATOMI mnemonic provides a useful structure"
          }
        ]
      },
      {
        "to": "cpg-10-6",
        "label": "used-together",
        "reason": "Depression and bipolar disorder raise the risk of suicide, and suicidal ideation is a sign of depression; 10.6 screens that risk",
        "words": [
          {
            "in": "cpg-10-1",
            "text": "Patients who have depression are at an increased risk of suicide"
          },
          {
            "in": "cpg-10-1",
            "text": "Patients with bipolar disorder are at increased risk of suicide"
          },
          {
            "in": "cpg-10-6",
            "text": "to assess their risk of committing suicide"
          }
        ]
      },
      {
        "to": "cpg-10-4",
        "label": "used-together",
        "reason": "Personality disorders raise the risk of non-suicidal self-harm; 10.4 tells it from a suicide attempt by intent, not method",
        "words": [
          {
            "in": "cpg-10-1",
            "text": "Patients with a personality disorder are at increased risk of non-suicidal self-harm"
          },
          {
            "in": "cpg-10-4",
            "text": "these patients do not intend for their actions to be lethal"
          }
        ]
      },
      {
        "to": "cpg-10-3",
        "label": "used-together",
        "reason": "After an attempt, 10.3 judges the threat to life; a life-threatening attempt cannot be declined, even with capacity",
        "words": [
          {
            "in": "cpg-10-1",
            "text": "at an increased risk of suicide, or attempted suicide"
          },
          {
            "in": "cpg-10-3",
            "text": "Assess the threat to the patient’s life from the suicide attempt"
          },
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this, even if they have capacity"
          }
        ]
      },
      {
        "to": "cpg-5-1",
        "label": "used-together",
        "reason": "10.1 adds safety for hallucinations or severe agitation; 5.1 names acute psychosis as a cause, but anxiety or distress alone is not agitation",
        "words": [
          {
            "in": "cpg-10-1",
            "text": "Additional attention to safety is required if the patient has hallucinations, severe agitation or very abnormal behaviour"
          },
          {
            "in": "cpg-5-1",
            "text": "Acute psychosis"
          },
          {
            "in": "cpg-5-1",
            "text": "Anxiety and/or signs of mental distress alone are not enough to define the patient as being agitated"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "10.1 gives no medicine, so it has no medicines row and no lines",
      "10.1 is the chapter's introduction and holds no treatment: its tiles are the rest of chapter 10 where its conditions lead (mental status, suicide screening, self-harm, attempts) and 5.1 for the safety it asks for. 10.1 never names them by title; each rests on a risk or principle 10.1 states (principle 3, RL-AE)"
    ],
    "leftOut": [
      {
        "to": "cpg-6-2",
        "why": "Named only as an example of physical illness that often co-exists with a mental health deterioration, not as a look-alike, and its care does not change here (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-1-4",
        "why": "10.1 never mentions capacity; its rules for these patients are reached through 10.3 and 10.6, which state them",
        "closeCall": true
      },
      {
        "to": "cpg-12-9",
        "why": "Dementia's hallucinations and delusions are in 12.9, but 10.1 never names dementia (principle 4)"
      },
      {
        "to": "cpg-1-6",
        "why": "10.1's transport principle (community assessment unless ED is needed for a physical problem) is its own; 1.6 is general (principle 1)"
      },
      {
        "to": "cpg-5-8",
        "why": "Names a mental health problem only for a minority of non-epileptic seizures; belongs on 5.8"
      },
      {
        "to": "cpg-10-5",
        "why": "For personnel's own wellness, not patients"
      }
    ],
    "cutFirst": [
      "cpg-10-3",
      "cpg-10-4"
    ]
  },
  "cpg-10-2": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-10-1",
        "label": "used-together",
        "reason": "Hallucinations and delusions are most common in schizophrenia and psychotic disorders; 10.1 holds those conditions and asks for this check every time",
        "words": [
          {
            "in": "cpg-10-2",
            "text": "They are most common in patients with schizophrenia or other psychotic disorders"
          },
          {
            "in": "cpg-10-1",
            "text": "Always assess and document the patient’s mental status"
          }
        ],
        "closeCall": "10.1 asks for this assessment, and principle 3 gives no link back to a guideline that only sends you here; kept because 10.2 names no condition, so what its findings point to is only in 10.1 (as 3.7 links the rhythms)"
      },
      {
        "to": "cpg-10-6",
        "label": "used-together",
        "reason": "Suicidal ideation is the example 10.2 gives of harmful ideas; 10.6 grades the risk with its screening tool",
        "words": [
          {
            "in": "cpg-10-2",
            "text": "may be harmful, for example suicidal ideation"
          },
          {
            "in": "cpg-10-6",
            "text": "to assess their risk of committing suicide"
          }
        ]
      },
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "10.2 checks memory and insight; 1.4 tests them against the decision: after 2-3 minutes, can they explain it back?",
        "words": [
          {
            "in": "cpg-10-2",
            "text": "Assess the patient’s insight by noting whether they can understand their situation and act appropriately"
          },
          {
            "in": "cpg-1-4",
            "text": "After 2-3 minutes, ask them to explain back to you their clinical condition"
          },
          {
            "in": "cpg-1-4",
            "text": "Remember information to the extent needed to make a decision"
          }
        ],
        "closeCall": "Neither names the other; kept because a declining patient is where a mental status check is most often acted on, and 1.4, not 10.2, decides capacity. Could be left out as general"
      },
      {
        "to": "cpg-12-9",
        "label": "used-together",
        "reason": "Memory and orientation can be low for years in dementia; 12.9 says family and caregivers are the most likely to notice a change in mental status",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "resulting in a long-term reduction in cognition, intellect and memory"
          },
          {
            "in": "cpg-12-9",
            "text": "they are the most likely to notice subtle changes, for example changes in mental status"
          }
        ],
        "closeCall": "10.2 never mentions dementia or the elderly (a gap link, principle 3): its memory and orientation tests cannot tell a new change from the patient's usual, and only 12.9 says how to find out"
      }
    ],
    "medicines": [],
    "notes": [
      "10.2 gives no medicine, so it has no medicines row and no lines",
      "10.2 is an assessment tool: its tiles are where its findings are used (10.1, 10.6, 1.4) and the one guideline that says how to read them against a baseline (12.9)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-9",
        "why": "4.9 sends you here to check mental status; it links 10.2 on its own list (principle 3)"
      },
      {
        "to": "cpg-6-2",
        "why": "6.2, 6.6, 6.10 and 2.2 make new onset of altered mental status a red flag, but 10.2 names none of them, and one tile among four would be arbitrary",
        "closeCall": true
      },
      {
        "to": "cpg-5-8",
        "why": "Partial seizures can bring hallucinations and repetitive movements (10.2's lip smacking), but 10.2 names no seizures; the contrast would rest on clinical knowledge only (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-5-1",
        "why": "10.2's restlessness is not 5.1's agitation, but 10.2 names no confusion with it (principle 4); 10.1 carries 5.1"
      },
      {
        "to": "cpg-4-10",
        "why": "The GCS is named only as too basic for mental status"
      }
    ],
    "cutFirst": [
      "cpg-12-9",
      "cpg-1-4"
    ]
  },
  "cpg-10-3": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-1-24",
        "label": "used-together",
        "reason": "10.3 sends you there: a life-threatening attempt can't be declined; 1.24 holds what to do if they resist: TENR, sedation only for safety, police",
        "words": [
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this, even if they have capacity"
          },
          {
            "in": "cpg-1-24",
            "text": "Assess and manage the risks using the TENR tool"
          },
          {
            "in": "cpg-1-24",
            "text": "Administer sedation only if required to ensure the safety of the patient or personnel"
          },
          {
            "in": "cpg-1-24",
            "text": "Call for assistance from police if there is a significant risk of physical harm"
          }
        ]
      },
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "If not life-threatening, a patient with capacity may decline the ED; 1.4: intoxication alone doesn't remove capacity, and suicidal intent isn't counted",
        "words": [
          {
            "in": "cpg-10-3",
            "text": "The patient may decline this if they have capacity"
          },
          {
            "in": "cpg-1-4",
            "text": "by itself does not prevent the patient from having capacity"
          },
          {
            "in": "cpg-1-4",
            "text": "Suicidal intent is not taken into account when assessing capacity"
          }
        ]
      },
      {
        "to": "cpg-5-5",
        "label": "used-together",
        "reason": "Self-poisoning is treated there; 5.5 lets the mental health assessment happen in the community only if clearly not harmful and a competent adult observes",
        "words": [
          {
            "in": "cpg-10-3",
            "text": "Treat and/or transport in conjunction with the relevant guidelines if the suicide attempt is associated with poisoning"
          },
          {
            "in": "cpg-5-5",
            "text": "The poisoning is clearly not harmful"
          },
          {
            "in": "cpg-5-5",
            "text": "The patient can be observed by a competent adult until assessment occurs"
          }
        ]
      },
      {
        "to": "cpg-1-13",
        "label": "used-together",
        "reason": "10.3 never says it: an advance directive can't refuse treatment for a life-threatening attempt; seek clinical advice if there is one",
        "words": [
          {
            "in": "cpg-1-13",
            "text": "a patient cannot refuse treatment for attempted suicide if the attempt is life-threatening"
          },
          {
            "in": "cpg-1-13",
            "text": "Seek clinical advice if a patient with a valid advance directive has attempted suicide"
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE): rare, but the rule is only in 1.13 and the stakes are high (principle 2). Could be left out as rare"
      },
      {
        "to": "cpg-10-4",
        "label": "can-look-like-this",
        "reason": "10.3 sends an attempt not considered genuine there: the same methods, such as cutting the wrists, but no intent to die, and no routine mental health assessment",
        "words": [
          {
            "in": "cpg-10-3",
            "text": "if the suicide attempt is not considered to be genuine"
          },
          {
            "in": "cpg-10-4",
            "text": "for example, cutting the wrists"
          },
          {
            "in": "cpg-10-4",
            "text": "does not routinely require referral for a mental health assessment"
          }
        ]
      },
      {
        "to": "cpg-10-6",
        "label": "similar",
        "reason": "Same crisis-team referral and safety plan; with thoughts only, 10.6 grades risk by screening and makes ED a last resort",
        "words": [
          {
            "in": "cpg-10-3",
            "text": "Refer the patient via phone to a mental health crisis team"
          },
          {
            "in": "cpg-10-6",
            "text": "Refer the patient via phone to a mental health crisis team"
          },
          {
            "in": "cpg-10-6",
            "text": "Transport to ED should be a last resort"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "10.3 gives no medicine: poisoning and injury are treated by \"the relevant guidelines\", and sedation of a resisting patient is a general sequence reached through 1.24 and 5.1 (RL-AK)",
      "1.4 is linked although 10.3 sends only to 1.24 by name: whether the patient \"may decline\" turns on capacity at every branch, and 1.4 holds the test (principle 3)",
      "5.5 also sends attempts here; it stays because 10.3 sends poisoning to \"the relevant guidelines\" and 5.5 holds the commonest one (self-poisoning) and the community-assessment conditions"
    ],
    "leftOut": [
      {
        "to": "cpg-5-7",
        "why": "One of \"the relevant guidelines\" for poisoning; it links 10.3 on its own list, and 5.5 is the commoner self-poisoning",
        "closeCall": true
      },
      {
        "to": "cpg-5-4",
        "why": "As 5.7 (CO); 5.4 links 10.3 on its own list"
      },
      {
        "to": "cpg-5-6",
        "why": "5.6 states its one rule (no mental health assessment unless an attempt) and does not send here"
      },
      {
        "to": "cpg-5-1",
        "why": "Reached through 1.24, which sends sedation and restraint there (principle 3: one tile covers the subjects it leads into)"
      },
      {
        "to": "cpg-4-21",
        "why": "Injuries are treated by \"the relevant guidelines\"; no single injury guideline is the usual one for an attempt"
      },
      {
        "to": "cpg-1-5",
        "why": "10.3 states its own rule: a reasonable attempt to gain informed consent whenever feasible"
      },
      {
        "to": "cpg-1-20",
        "why": "Its \"safeguarding plan\" is for harm from others or neglect; 10.3 holds its own safety plan"
      },
      {
        "to": "cpg-10-1",
        "why": "10.1's raised risks lead here; 10.3 needs none of 10.1's content to act"
      }
    ],
    "cutFirst": [
      "cpg-1-13",
      "cpg-10-6"
    ]
  },
  "cpg-10-4": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-10-6",
        "label": "used-together",
        "reason": "10.4 sends thoughts of suicide there; its screening tool grades the risk, and refusing to engage counts as high risk",
        "words": [
          {
            "in": "cpg-10-4",
            "text": "If the patient has thoughts of suicide"
          },
          {
            "in": "cpg-10-6",
            "text": "Assume that the patient is at high risk if they refuse to engage with screening"
          }
        ]
      },
      {
        "to": "cpg-4-21",
        "label": "used-together",
        "reason": "Cutting is 10.4's first example; 4.21 checks function beyond the wound, sends its loss to ED, and can call an ECP to close it at home",
        "words": [
          {
            "in": "cpg-10-4",
            "text": "Examples include cutting or burning skin"
          },
          {
            "in": "cpg-4-21",
            "text": "Assess sensation, movement and blood supply in the area of (and distal to) the wound"
          },
          {
            "in": "cpg-4-21",
            "text": "Loss of distal sensory or motor function"
          },
          {
            "in": "cpg-4-21",
            "text": "Consider requesting backup from an ECP if one is available, for wounds requiring closure"
          }
        ],
        "closeCall": "10.4 says only \"injury ... requiring transport\", naming no guideline; 4.21 is linked as the injury in its own example (principle 3). 4.21 is for minor wounds and sends larger ones to 4.11"
      },
      {
        "to": "cpg-5-5",
        "label": "used-together",
        "reason": "5.5 sends self-harm poisoning here, and recommends ED if vital signs are abnormal or the dose is potentially harmful",
        "words": [
          {
            "in": "cpg-10-4",
            "text": "Assess the patient for injury and/or poisoning requiring transport to a medical facility"
          },
          {
            "in": "cpg-5-5",
            "text": "if they have abnormal vital signs or the medicine/dose taken is potentially harmful"
          }
        ]
      },
      {
        "to": "cpg-10-1",
        "label": "used-together",
        "reason": "10.4 never names it: personality disorder raises the risk of self-harm, and 10.1 says to communicate optimistically, encourage coping skills and set clear boundaries",
        "words": [
          {
            "in": "cpg-10-1",
            "text": "Patients with a personality disorder are at increased risk of non-suicidal self-harm"
          },
          {
            "in": "cpg-10-1",
            "text": "communicate with these patients in an optimistic manner, to encourage coping skills and to establish clear boundaries"
          }
        ],
        "closeCall": "A gap link (principle 3): 10.4 says what support is needed but not how to talk with the patient; 10.1 holds that for the condition it ties to self-harm. Could be left out as background"
      },
      {
        "to": "cpg-10-3",
        "label": "can-look-like-this",
        "reason": "Same methods, such as cutting the wrists, but meaning to die: 10.3 recommends an ED mental health assessment, and a crisis-team referral if declined",
        "words": [
          {
            "in": "cpg-10-4",
            "text": "Assess the patient to rule out a suicide attempt"
          },
          {
            "in": "cpg-10-4",
            "text": "for example, cutting the wrists"
          },
          {
            "in": "cpg-10-3",
            "text": "Make a clear recommendation that a face to face mental health assessment is required in an ED"
          },
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this referral, even if they have capacity"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "10.4 gives no medicine, so it has no medicines row and no lines",
      "10.3 is a Can look like this tile although 10.4 sends you there: telling the two apart is the point of 10.4 (\"It is important to differentiate\"), and what changes is the referral (principle 4)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-4",
        "why": "Burning is 10.4's second example, but 4.4's care is for burns of any cause and adds nothing self-harm-specific; 4.21 carries the injury link",
        "closeCall": true
      },
      {
        "to": "cpg-4-11",
        "why": "Reached through 4.21, which sends wounds that are more than minor there"
      },
      {
        "to": "cpg-1-4",
        "why": "10.4 holds no decision the patient may decline beyond injury care, which the injury guidelines handle"
      },
      {
        "to": "cpg-1-20",
        "why": "Self-harm is not abuse or neglect; 10.4 holds its own support and follow up"
      }
    ],
    "cutFirst": [
      "cpg-10-1",
      "cpg-4-21"
    ]
  },
  "cpg-10-6": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-1-24",
        "label": "used-together",
        "reason": "Without consent only if risk is high and no safety plan can be made; 10.6 sends the risk to personnel there: TENR, and police if resisting",
        "words": [
          {
            "in": "cpg-10-6",
            "text": "A safety plan must be unable to be implemented"
          },
          {
            "in": "cpg-10-6",
            "text": "must be balanced with the risks to personnel"
          },
          {
            "in": "cpg-1-24",
            "text": "Assess and manage the risks using the TENR tool"
          },
          {
            "in": "cpg-1-24",
            "text": "Call for assistance from police if there is a significant risk of physical harm"
          }
        ]
      },
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "Low and medium risk may decline with capacity; 10.6 asks about alcohol and drugs, and 1.4: intoxication alone doesn't remove capacity, nor is suicidal intent counted",
        "words": [
          {
            "in": "cpg-10-6",
            "text": "The patient may decline these recommendations if they have capacity"
          },
          {
            "in": "cpg-10-6",
            "text": "Any recent alcohol and/or recreational drug use"
          },
          {
            "in": "cpg-1-4",
            "text": "by itself does not prevent the patient from having capacity"
          },
          {
            "in": "cpg-1-4",
            "text": "Suicidal intent is not taken into account when assessing capacity"
          }
        ]
      },
      {
        "to": "cpg-10-3",
        "label": "similar",
        "reason": "Same crisis-team referral and safety plan; once they have acted, 10.3 judges the threat to life, and a life-threatening attempt can't be declined",
        "words": [
          {
            "in": "cpg-10-6",
            "text": "Refer the patient via phone to a mental health crisis team"
          },
          {
            "in": "cpg-10-3",
            "text": "Assess the threat to the patient’s life from the suicide attempt"
          },
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this, even if they have capacity"
          }
        ],
        "closeCall": "Could be Can look like this: an act now (for example pills taken) moves the patient to 10.3, but 10.6 names no such confusion, so it is drafted as Similar for the shared referral and safety plan (principle 5)"
      }
    ],
    "medicines": [],
    "notes": [
      "10.6 gives no medicine, so it has no medicines row and no lines",
      "10.6 holds its own screening tool, threshold and safety plan, so its list is short: the two consent guidelines its decisions turn on, and its sister guideline (principle 1)"
    ],
    "leftOut": [
      {
        "to": "cpg-10-4",
        "why": "10.4 sends thoughts of suicide here; it links 10.6 on its own list (principle 3)"
      },
      {
        "to": "cpg-10-2",
        "why": "10.2's suicidal ideation leads here; it links 10.6 on its own list"
      },
      {
        "to": "cpg-10-1",
        "why": "10.6 asks only for \"any history of mental illness\"; the screening tool, not the diagnosis, grades the risk",
        "closeCall": true
      },
      {
        "to": "cpg-1-6",
        "why": "10.6 holds its own transport rules (ED a last resort; an agreed place for assessment)"
      },
      {
        "to": "cpg-7-1",
        "why": "10.6 is for 12 years and over, and no guideline holds suicide screening for younger children"
      }
    ],
    "cutFirst": [
      "cpg-10-3"
    ]
  },
  "cpg-10-5": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-1-25",
        "label": "used-together",
        "reason": "After a critical case, 1.25's hot debrief discusses psychological welfare and support options; MANERS then follows up",
        "words": [
          {
            "in": "cpg-1-25",
            "text": "Psychological welfare"
          },
          {
            "in": "cpg-1-25",
            "text": "Options of additional support, such as employee counselling services, peer support, or managerial support, should be discussed"
          },
          {
            "in": "cpg-10-5",
            "text": "Arrange a follow-up phone call or visit to check on how they are doing"
          }
        ],
        "closeCall": "Could be Similar (both are structured team reflections: 10.5 ends each shift asking what could be done better, 1.25 asks for opportunities to improve). Drafted as Used together because a distressing case calls for both"
      }
    ],
    "medicines": [],
    "notes": [
      "10.5 is for personnel, not patients, and gives no medicine; its only close partner is the hot debrief, so the list is one tile (principle 1: fewer strong links)"
    ],
    "leftOut": [
      {
        "to": "cpg-1-8",
        "why": "1.8's self check asks whether you are mentally ready, with controlled breathing, but it is about performance on scene, not wellness (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-10-1",
        "why": "About patients' mental health conditions, not personnel's"
      }
    ],
    "cutFirst": []
  },
  "cpg-1-4": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-1-24",
        "label": "used-together",
        "reason": "1.4 lets a person legally able to consent decide; only 1.24 says who (a parent of an under-16, an active EPOA, a welfare guardian) and what to do if the patient resists",
        "words": [
          {
            "in": "cpg-1-4",
            "text": "If a person legally able to provide informed consent on behalf of the patient is contactable"
          },
          {
            "in": "cpg-1-24",
            "text": "Is the parent or guardian of a child aged under 16 years"
          },
          {
            "in": "cpg-1-24",
            "text": "Holds an active enduring power of attorney (EPOA) for personal care and welfare"
          },
          {
            "in": "cpg-1-24",
            "text": "Is legally appointed as a welfare guardian"
          },
          {
            "in": "cpg-1-24",
            "text": "Assess and manage the risks using the TENR tool"
          }
        ]
      },
      {
        "to": "cpg-10-3",
        "label": "used-together",
        "reason": "1.4's first exception: 10.3 judges the attempt's threat to life; if not life-threatening, a patient with capacity may decline the ED but not the crisis-team referral",
        "words": [
          {
            "in": "cpg-1-4",
            "text": "They have attempted suicide, and treatment and/or transport is indicated for a life-threatening condition"
          },
          {
            "in": "cpg-10-3",
            "text": "Assess the threat to the patient’s life from the suicide attempt"
          },
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this referral, even if they have capacity"
          }
        ]
      },
      {
        "to": "cpg-10-6",
        "label": "used-together",
        "reason": "1.4's second exception, but 10.6 sets the bar: high risk and no workable safety plan; screening high risk alone is not enough",
        "words": [
          {
            "in": "cpg-1-4",
            "text": "Treatment and/or transport is indicated to prevent suicide"
          },
          {
            "in": "cpg-10-6",
            "text": "A safety plan must be unable to be implemented"
          },
          {
            "in": "cpg-10-6",
            "text": "Solely screening as high risk does not, by itself, meet the threshold"
          }
        ]
      },
      {
        "to": "cpg-1-13",
        "label": "used-together",
        "reason": "Without capacity, 1.4 weighs any advance directive; 1.13 says when to comply: it is available, applies to now, and is clear",
        "words": [
          {
            "in": "cpg-1-4",
            "text": "Any information within an advance directive"
          },
          {
            "in": "cpg-1-13",
            "text": "An advance directive comes into effect when a patient no longer has capacity"
          },
          {
            "in": "cpg-1-13",
            "text": "Personnel must comply with the requests in an advance directive or advance care plan provided that"
          }
        ]
      },
      {
        "to": "cpg-1-20",
        "label": "used-together",
        "reason": "1.4 sends you there: a patient with capacity can decline care but not a report the law requires; 1.20 needs no consent to report",
        "words": [
          {
            "in": "cpg-1-4",
            "text": "notification to an appropriate agency must occur and the patient cannot decline this"
          },
          {
            "in": "cpg-1-20",
            "text": "Consent is not required for personnel to report their concerns"
          }
        ]
      },
      {
        "to": "cpg-1-5",
        "label": "used-together",
        "reason": "Capacity is the first condition of consent; 1.5 adds telling the patient about any student, and documenting whenever they decline",
        "words": [
          {
            "in": "cpg-1-5",
            "text": "The patient must be explicitly informed if a student is present"
          },
          {
            "in": "cpg-1-5",
            "text": "personnel must document when a patient declines to accept information or to give consent"
          }
        ],
        "closeCall": "1.4 asks to be read with 1.5, but 1.5's explanation of condition, recommendations, benefits and risks repeats 1.4's own capacity steps; kept for the two duties only 1.5 holds. Could be left out"
      }
    ],
    "medicines": [],
    "notes": [
      "1.4 gives no medicine: paracetamol and oxygen appear only as examples (a non-essential medicine a patient may decline; hypoxia improving with oxygen). No medicines row and no lines",
      "1.4 and 1.24 share four sections word for word (capacity, no capacity, diminished or fluctuating, a child); the 1.24 tile names only what 1.24 adds",
      "1.13 is linked although 1.4 never names it: 1.4 weighs \"any information within an advance directive\" twice, and only 1.13 says when one must be followed (principle 3)"
    ],
    "leftOut": [
      {
        "to": "cpg-1-6",
        "why": "1.4 asks to be read with it, but 1.6 only says to assess capacity and sends back to 1.4 and 1.24",
        "closeCall": true
      },
      {
        "to": "cpg-5-8",
        "why": "The postictal patient usually lacks capacity and often refuses, and 5.8 warns forcing care may not be in their interest: a good example, but 1.4 holds the balance rule and its own fluctuating-capacity example (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-5-5",
        "why": "Sends a declining suicide attempt here; it links 1.4 on its own list (principle 3)"
      },
      {
        "to": "cpg-5-7",
        "why": "As 5.5"
      },
      {
        "to": "cpg-5-6",
        "why": "1.4 holds the intoxication rule; 5.6's refusals add nothing to it"
      },
      {
        "to": "cpg-7-1",
        "why": "1.4 has its own section for children"
      },
      {
        "to": "cpg-12-9",
        "why": "Dementia reduces comprehension, but 12.9 never mentions capacity (principle 4)"
      },
      {
        "to": "cpg-3-14",
        "why": "Sends family declining resuscitation to 1.24; the link belongs on 3.14's list"
      }
    ],
    "cutFirst": [
      "cpg-1-5",
      "cpg-1-13"
    ]
  },
  "cpg-1-5": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "1.5 sends you there: capacity means they can understand, weigh consequences, remember and communicate, checked by explain-back after 2-3 minutes",
        "words": [
          {
            "in": "cpg-1-5",
            "text": "Consider the patient's capacity to make informed decisions"
          },
          {
            "in": "cpg-1-4",
            "text": "The patient has capacity if they demonstrate they can"
          },
          {
            "in": "cpg-1-4",
            "text": "After 2-3 minutes, ask them to explain back to you their clinical condition"
          }
        ]
      },
      {
        "to": "cpg-1-24",
        "label": "used-together",
        "reason": "Without capacity, care may go ahead without consent; 1.24 says who may consent for the patient, and that family/whānau cannot unless legally able",
        "words": [
          {
            "in": "cpg-1-5",
            "text": "it may be appropriate to provide treatment without informed consent, when this is in the best interest of the patient"
          },
          {
            "in": "cpg-1-24",
            "text": "Provide informed consent on behalf of the patient, unless they have the legal ability to do so"
          }
        ],
        "closeCall": "1.5 sends you to 1.4 and 1.6 for this, not 1.24 by name; linked because 1.4 and 1.6 both send it on to 1.24, which holds the rule (principle 3)"
      },
      {
        "to": "cpg-3-4",
        "label": "similar",
        "reason": "3.4 is the CPGs' one worked consent script: the condition, the clot, why early, and the rare fatal bleed, in plain words",
        "words": [
          {
            "in": "cpg-3-4",
            "text": "Written consent is not required for fibrinolytic therapy, but the patient needs to provide informed consent"
          },
          {
            "in": "cpg-3-4",
            "text": "Very rarely this bleeding can cause death but the risk of this is very low"
          },
          {
            "in": "cpg-1-5",
            "text": "The benefits and risks of the proposed treatments and/or transport"
          }
        ],
        "closeCall": "1.5 never mentions it; kept as Similar for the shared process (principle 5): a worked example of 1.5's list in non-clinical language. Could be left out as a title-free extra"
      }
    ],
    "medicines": [],
    "notes": [
      "1.5 gives no medicine, so it has no medicines row and no lines"
    ],
    "leftOut": [
      {
        "to": "cpg-1-6",
        "why": "1.5 sends you there for additional information, but 1.6 repeats the duty to obtain consent and sends capacity on to 1.4 and 1.24",
        "closeCall": true
      },
      {
        "to": "cpg-1-3",
        "why": "Repeats 1.5's rule that the patient may decline a student's involvement"
      },
      {
        "to": "cpg-1-27",
        "why": "Its checklist only says \"informed consent gained if appropriate\""
      },
      {
        "to": "cpg-1-13",
        "why": "Advance directives apply once capacity is lost; reached through 1.4 and 1.24"
      },
      {
        "to": "cpg-10-3",
        "why": "Holds its own rule (a reasonable attempt to gain consent whenever feasible); reached through 1.24"
      }
    ],
    "cutFirst": [
      "cpg-3-4"
    ]
  },
  "cpg-1-24": {
    "batch": 12,
    "tiles": [
      {
        "to": "cpg-5-1",
        "label": "used-together",
        "reason": "1.24 sends sedation and restraint there: verbal de-escalation first unless the risk is severe, the minimum of each, and never face down",
        "words": [
          {
            "in": "cpg-1-24",
            "text": "Administer sedation only if required to ensure the safety of the patient or personnel"
          },
          {
            "in": "cpg-5-1",
            "text": "must occur prior to providing sedation and/or restraint unless there is a severe or immediately life-threatening risk to safety"
          },
          {
            "in": "cpg-5-1",
            "text": "Never restrain the patient face down"
          }
        ]
      },
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "Every branch here starts from capacity; 1.4 holds the test (explain-back after 2-3 minutes) and presumes it diminished with severely impaired vital signs",
        "words": [
          {
            "in": "cpg-1-4",
            "text": "After 2-3 minutes, ask them to explain back to you their clinical condition"
          },
          {
            "in": "cpg-1-4",
            "text": "The patient should be presumed to have diminished capacity if they have severely impaired vital signs"
          }
        ]
      },
      {
        "to": "cpg-10-3",
        "label": "used-together",
        "reason": "The first exception: 10.3 sets the threshold (a clear and genuine threat to life) and judges a poisoning's by dose, timing and Toxinz",
        "words": [
          {
            "in": "cpg-1-24",
            "text": "They have attempted suicide, and treatment and/or transport is indicated for a life-threatening condition"
          },
          {
            "in": "cpg-10-3",
            "text": "There must be a clear and genuine threat to the patient’s life"
          },
          {
            "in": "cpg-10-3",
            "text": "Information from the Toxinz website"
          }
        ]
      },
      {
        "to": "cpg-10-6",
        "label": "used-together",
        "reason": "The second exception: 10.6 needs high risk and no workable safety plan, and mental health advice first whenever feasible",
        "words": [
          {
            "in": "cpg-1-24",
            "text": "Treatment and/or transport is indicated to prevent suicide"
          },
          {
            "in": "cpg-10-6",
            "text": "A safety plan must be unable to be implemented"
          },
          {
            "in": "cpg-10-6",
            "text": "advice from mental healthcare personnel should be obtained prior to deciding"
          }
        ]
      },
      {
        "to": "cpg-1-20",
        "label": "used-together",
        "reason": "1.24 sends you there: a report the law requires can't be declined; 1.20 says when it must be made and to which agency",
        "words": [
          {
            "in": "cpg-1-24",
            "text": "notification to an appropriate agency must occur and the patient cannot decline this"
          },
          {
            "in": "cpg-1-20",
            "text": "personnel must report their concerns to a statutory agency"
          }
        ]
      },
      {
        "to": "cpg-1-13",
        "label": "used-together",
        "reason": "1.24 weighs any advance directive when there is no capacity; 1.13 says when to comply, and to treat while unsure",
        "words": [
          {
            "in": "cpg-1-24",
            "text": "Any information within an advance directive"
          },
          {
            "in": "cpg-1-13",
            "text": "Personnel must comply with the requests in an advance directive or advance care plan provided that"
          },
          {
            "in": "cpg-1-13",
            "text": "If there is uncertainty, resuscitation and/or treatment should commence when personnel believe it is in the best interest of the patient"
          }
        ],
        "closeCall": "1.24 never names 1.13 (a gap link, principle 3); 1.24 holds the EPOA rules itself, so 1.13 adds only the advance directive. Could be left out"
      }
    ],
    "medicines": [],
    "notes": [
      "1.24 gives no medicine of its own: it sends sedation to 5.1, a general sequence left to the 5.1 tile (RL-AK). No medicines row and no lines",
      "10.3 and 10.6 are both linked: 1.24 names two suicide exceptions, and each one's threshold is held only in its own guideline (principle 3)"
    ],
    "leftOut": [
      {
        "to": "cpg-1-5",
        "why": "1.24 asks to be read with it, but 1.24 is about care without consent; the capacity link is carried by 1.4",
        "closeCall": true
      },
      {
        "to": "cpg-1-6",
        "why": "1.24 asks to be read with it, but 1.6 only says to insist when it is in the best interest of a patient without capacity, and sends that here"
      },
      {
        "to": "cpg-5-8",
        "why": "With 5.6: forcing care on a postictal or intoxicated patient may need restraint and sedation more dangerous than the condition; 1.24 holds the balance and TENR (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-5-6",
        "why": "As 5.8"
      },
      {
        "to": "cpg-3-14",
        "why": "Sends family declining resuscitation here; the link belongs on 3.14's list"
      },
      {
        "to": "cpg-7-1",
        "why": "1.24 has its own section for children, including Oranga Tamariki"
      }
    ],
    "cutFirst": [
      "cpg-1-13",
      "cpg-1-20"
    ]
  },
  "cpg-12-5": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-12-13",
        "label": "used-together",
        "reason": "12.5 gives no fluid: vomiting from gastroenteritis with signs of hypovolaemia gets 1 litre (20 ml/kg for a child), and then usually transport",
        "words": [
          {
            "in": "cpg-12-13",
            "text": "For example, from gastroenteritis."
          },
          {
            "in": "cpg-12-13",
            "text": "1 litre for an adult."
          },
          {
            "in": "cpg-12-13",
            "text": "The patient should usually be given a clear recommendation to be transported to an ED by ambulance if 0.9% sodium chloride is administered."
          }
        ],
        "closeCall": "12.5 never mentions fluid: a gap link (principle 3, RL-AE), because dehydration is the commonest harm of vomiting; 13.6 and 13.9 both give 1 litre for significant vomiting"
      },
      {
        "to": "cpg-13-2",
        "label": "used-together",
        "reason": "Severe abdominal pain is a call-111 sign here; 13.2 makes persistent or recurrent vomiting a red flag: seen by a doctor within two hours",
        "words": [
          {
            "in": "cpg-12-5",
            "text": "Severe abdominal pain."
          },
          {
            "in": "cpg-13-2",
            "text": "Persistent or recurrent vomiting."
          },
          {
            "in": "cpg-13-2",
            "text": "must be given a clear recommendation to be assessed by a doctor within two hours"
          }
        ]
      },
      {
        "to": "cpg-12-16",
        "label": "used-together",
        "reason": "12.5 never mentions it: vomiting in known or at-risk adrenal insufficiency, status three or worse, needs 100 mg hydrocortisone, not only an antiemetic",
        "words": [
          {
            "in": "cpg-12-16",
            "text": "An illness such as infection, vomiting, or diarrhea (status three or worse)."
          },
          {
            "in": "cpg-12-16",
            "text": "100 mg IV or IM for an adult."
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE): uncommon, but the missed hydrocortisone is high-stakes and only 12.16 holds it (principle 2). 12.5 names no cause to look for"
      },
      {
        "to": "cpg-13-9",
        "label": "can-look-like-this",
        "reason": "Vertigo brings nausea too: 13.9 gives droperidol first, at 1.25 mg, double 12.5's dose, and red-flags cerebellar stroke",
        "words": [
          {
            "in": "cpg-13-9",
            "text": "is usually accompanied by nausea and loss of balance"
          },
          {
            "in": "cpg-13-9",
            "text": "Administer droperidol 1.25 mg IV/IM"
          },
          {
            "in": "cpg-12-5",
            "text": "Consider administering 0.625 mg droperidol IV/IM"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "12.5 names motion sickness, not vertigo; vertigo is the likeliest look-alike for \"nausea\" and changes the dose and the referral (principle 4, RL-AF)"
      },
      {
        "to": "cpg-4-9",
        "label": "can-look-like-this",
        "reason": "After a blow to the head vomiting is a concussion sign, and more than one episode means ED; an antiemetic can affect the neurological assessment",
        "words": [
          {
            "in": "cpg-4-9",
            "text": "Assess for signs of concussion such as vomiting"
          },
          {
            "in": "cpg-4-9",
            "text": "More than one episode of vomiting."
          },
          {
            "in": "cpg-12-5",
            "text": "can affect the neurological assessment of the patient"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "12.5's warning is about vomiting with an altered level of consciousness; head injury is drafted as its most likely alternative, where the patient obeys commands but referral changes (principle 4, RL-AF)"
      },
      {
        "to": "cpg-1-14",
        "label": "similar",
        "reason": "Same droperidol for nausea, but in the last days of life it comes first, at 1.25 mg IV or 2.5 mg IM/SC, repeated as required",
        "words": [
          {
            "in": "cpg-1-14",
            "text": "Administer droperidol 1.25 mg IV or 2.5 mg IM/SC and administer additional doses as required."
          },
          {
            "in": "cpg-14-11",
            "text": "0.625 mg IV/IM for an adult, once only."
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-35"
      },
      {
        "page": "cpg-14-11"
      },
      {
        "name": "Alcohol swab (inhaled vapour)",
        "noPage": true
      }
    ],
    "notes": [
      "The alcohol swab is a chip marked no medicine page: it is inhaled for its antiemetic effect, so it counts as a medicine (RL-AH), unlike a dressing. Close call: it could be left out as a non-medicine measure",
      "Ondansetron for motion sickness is \"usually ineffective\" and droperidol preferred, and antiemetics are \"not usually\" given with an altered level of consciousness: withheld only in some situations, so both stay chips with no line (principle 7)",
      "Ondansetron's contraindications on 14.35 (under one year, suspected serotonin syndrome) and droperidol's on 14.11 (under 12, pregnancy) stay on the chips' pages: 12.5 names none of these situations (RL-AO)",
      "0.9% sodium chloride is not a chip: 12.5 never gives it or sends you to a guideline that does; the 12.13 tile carries it"
    ],
    "leftOut": [
      {
        "to": "cpg-7-2",
        "why": "Only a child's ondansetron, as 7.2 from 5.5 (RL-AI); droperidol is for 12 and over"
      },
      {
        "to": "cpg-5-5",
        "why": "Nausea in serotonin syndrome must not get ondansetron, but 12.5 never names serotonin syndrome; the contraindication is on 14.35 (RL-AO)",
        "closeCall": true
      },
      {
        "to": "cpg-13-6",
        "why": "Sends nausea here; its 1.25 mg droperidol is the same contrast as 13.9's, and its 'persistent vomiting after antiemetics' red flag is for headache (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-8-3",
        "why": "Droperidol is contraindicated in pregnancy for nausea (14.11) and ondansetron allowed if severe (14.35), but 12.5 names no pregnancy and 8.3 says nothing on nausea (RL-AO)",
        "closeCall": true
      },
      {
        "to": "cpg-4-10",
        "why": "Vomiting with an altered level of consciousness: 12.5 states the rule itself; 4.9 is the closer look-alike"
      },
      {
        "to": "cpg-5-4",
        "why": "Carbon monoxide causes headache, nausea and vomiting, but 12.5 names no poisoning (principle 4)"
      },
      {
        "to": "cpg-5-2",
        "why": "DKA brings vomiting, but 12.5 does not name it (principle 4)"
      },
      {
        "to": "cpg-12-12",
        "why": "Severe vomiting can be gastrointestinal anaphylaxis, but 12.5 names no allergen (principle 4)"
      },
      {
        "to": "cpg-5-6",
        "why": "Sends its antiemetics here; its cannabis line adds nothing to 12.5's cannabinoid hyperemesis section"
      },
      {
        "to": "cpg-1-18",
        "why": "Gives its own droperidol for pain with nausea; 12.5 names no opiates (the mirror of 1.18 leaving 12.5 out)"
      },
      {
        "to": "cpg-4-17",
        "why": "Sends prophylaxis here; 12.5's 'transport position' rule covers it. The link belongs on 4.17's list"
      },
      {
        "to": "cpg-12-14",
        "why": "Sends a low threshold for antiemetics here; the link belongs on its list"
      },
      {
        "to": "cpg-4-20",
        "why": "Sends a penetrated globe here; the link belongs on its list"
      }
    ],
    "cutFirst": [
      "cpg-4-9",
      "cpg-1-14"
    ]
  },
  "cpg-13-2": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "13.2 gives no pain relief: 1.18 gives an opiate, preferably IV, for severe pain; oral medicines are usually withheld if very unwell or vomiting (14.37)",
        "words": [
          {
            "in": "cpg-1-18",
            "text": "Administer an opiate, preferably IV, and titrate further doses to effect."
          },
          {
            "in": "cpg-14-37",
            "text": "the possibility of significant intra-abdominal pathology exists and oral medicines should usually be withheld"
          }
        ],
        "closeCall": "13.2 never mentions analgesia: a gap link (principle 3, RL-AE), as 1.18's own list noted"
      },
      {
        "to": "cpg-12-15",
        "label": "used-together",
        "reason": "Haematemesis is a red flag; 12.15 treats gastrointestinal bleeding: 500 ml, TXA if shock is severe, to a hospital with acute surgical facilities",
        "words": [
          {
            "in": "cpg-13-2",
            "text": "Haematemesis"
          },
          {
            "in": "cpg-12-15",
            "text": "for example gastrointestinal bleeding"
          },
          {
            "in": "cpg-12-15",
            "text": "This should be to a hospital with acute surgical facilities"
          }
        ],
        "closeCall": "A leaking AAA with shock is also non-traumatic bleeding, but 12.15 does not name it, so the reason keeps to haematemesis"
      },
      {
        "to": "cpg-12-5",
        "label": "used-together",
        "reason": "Persistent or recurrent vomiting is a red flag; 13.2 gives no antiemetic, 12.5 gives 8 mg ondansetron IV, then droperidol",
        "words": [
          {
            "in": "cpg-13-2",
            "text": "Persistent or recurrent vomiting."
          },
          {
            "in": "cpg-12-5",
            "text": "Administer 8 mg of ondansetron IV once for an adult."
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE); cut first if the list must be shorter"
      },
      {
        "to": "cpg-3-2",
        "label": "can-look-like-this",
        "reason": "Epigastric pain over 35 gets an ECG: ischaemia can mimic upper abdominal pain, a normal ECG does not rule it out, and 3.2 gives aspirin and GTN",
        "words": [
          {
            "in": "cpg-13-2",
            "text": "Acquire a 12 lead ECG if the abdominal pain is epigastric and the patient is aged over 35 years."
          },
          {
            "in": "cpg-3-2",
            "text": "may mimic the pain from many other causes in terms of location, sensation and radiation"
          },
          {
            "in": "cpg-13-2",
            "text": "noting that a normal ECG does not rule out myocardial ischaemia"
          }
        ]
      },
      {
        "to": "cpg-8-5",
        "label": "can-look-like-this",
        "reason": "An overdue period at 10-50 may be ectopic; 8.5 sends abdominal or shoulder tip pain to ED by ambulance unless an intrauterine pregnancy is confirmed",
        "words": [
          {
            "in": "cpg-13-2",
            "text": "A female aged 10-50 years whose menstrual period is overdue may have an ectopic pregnancy."
          },
          {
            "in": "cpg-8-5",
            "text": "Abdominal or shoulder tip pain are present and intrauterine pregnancy has not been confirmed by imaging."
          }
        ]
      },
      {
        "to": "cpg-6-7",
        "label": "can-look-like-this",
        "reason": "Lower abdominal discomfort with dysuria is 6.7's UTI, where 38-40°C is only an orange flag (red here); flank or loin pain is red in both",
        "words": [
          {
            "in": "cpg-6-7",
            "text": "Lower abdominal discomfort."
          },
          {
            "in": "cpg-6-7",
            "text": "Temperature 38-40°C."
          },
          {
            "in": "cpg-13-2",
            "text": "Temperature ≤ 35°C or ≥ 38°C."
          },
          {
            "in": "cpg-6-7",
            "text": "Flank/loin pain."
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "13.2 names pyelonephritis but not UTI; drafted for the different fever threshold, which changes the referral (principle 4)"
      },
      {
        "to": "cpg-13-7",
        "label": "can-look-like-this",
        "reason": "Pain radiating to the back may be a leaking AAA; 13.7 makes abdominal pain or tenderness a red flag for back pain, and examines both",
        "words": [
          {
            "in": "cpg-13-2",
            "text": "A leaking abdominal aortic aneurysm usually presents with abdominal pain that radiates to the back and signs of shock."
          },
          {
            "in": "cpg-13-7",
            "text": "Abdominal pain or tenderness."
          },
          {
            "in": "cpg-13-7",
            "text": "Always examine the back and abdomen for signs of tenderness."
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "13.2 gives no medicine, so it has no medicines row and no lines; its one action besides assessment is the ECG for epigastric pain",
      "13.2 is a referral hub like 3.7: its tiles are the care it never gives (analgesia, antiemetic, bleeding) and the red flags that another guideline treats differently"
    ],
    "leftOut": [
      {
        "to": "cpg-6-2",
        "why": "Rigors and abnormal temperature are red flags here, but 13.2 only refers them on; 6.7 and 6.10 lead into 6.2 (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-12-16",
        "why": "Adrenal crisis can present with abdominal pain, but 13.2 names steroids only as immunocompromise (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-12-13",
        "why": "Abnormal vital signs are a red flag, but 13.2 names no fluid loss; vomiting reaches 12.13 through 12.5",
        "closeCall": true
      },
      {
        "to": "cpg-5-2",
        "why": "Non-specific abdominal pain in DKA; 13.2 does not name it (principle 4)"
      },
      {
        "to": "cpg-8-3",
        "why": "'Pregnant' is a red flag; 8.3's abdominal section is about injury, and 8.5 carries early pregnancy"
      },
      {
        "to": "cpg-3-18",
        "why": "Inter-hospital transfer only; 13.2 names a leaking AAA, not dissection"
      },
      {
        "to": "cpg-1-19",
        "why": "Names appendicitis on a background of chronic abdominal pain; the link belongs on 1.19's list"
      },
      {
        "to": "cpg-6-10",
        "why": "Lists abdominal tenderness among its flags; the link belongs on 6.10's list"
      },
      {
        "to": "cpg-12-12",
        "why": "Abdominal pain can be gastrointestinal anaphylaxis, but 13.2 names no allergen (principle 4)"
      }
    ],
    "cutFirst": [
      "cpg-12-5",
      "cpg-6-7"
    ]
  },
  "cpg-13-7": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "13.7 sends oral analgesia there: paracetamol 1-1.5 g, ibuprofen, tramadol 50 mg; 1.18 otherwise reserves methoxyflurane for when an opiate can't be given",
        "words": [
          {
            "in": "cpg-13-7",
            "text": "Administer oral analgesia as per the 'analgesia' guideline."
          },
          {
            "in": "cpg-1-18",
            "text": "1 g PO for an adult weighing 80 kg or less."
          },
          {
            "in": "cpg-1-18",
            "text": "Methoxyflurane should be reserved for when:"
          },
          {
            "in": "cpg-13-7",
            "text": "Consider administering one dose of methoxyflurane, if required, to enable the patient to be mobilised."
          }
        ]
      },
      {
        "to": "cpg-1-19",
        "label": "can-look-like-this",
        "reason": "If it is a flare of chronic pain, 1.19 uses the patient's own analgesia first and gives no methoxyflurane, which 13.7 gives to help mobilise",
        "words": [
          {
            "in": "cpg-1-19",
            "text": "Utilise the patient's own prescribed oral analgesia, in preference to administration of medicines from ambulance personnel."
          },
          {
            "in": "cpg-1-19",
            "text": "Do not administer methoxyflurane."
          },
          {
            "in": "cpg-13-7",
            "text": "to enable the patient to be mobilised"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "13.7 never names chronic pain, but back pain is the commonest chronic pain and the methoxyflurane rule is reversed (principle 4, RL-AF). Neither guideline says which applies to a flare of chronic lumbar back pain (already noted on the 1.19 draft, batch 6, for the possible report)"
      },
      {
        "to": "cpg-13-2",
        "label": "can-look-like-this",
        "reason": "Abdominal pain radiating to the back may be a leaking AAA, pancreatitis or pyelonephritis: a red flag here, and 13.2 red-flags pain radiating to the back",
        "words": [
          {
            "in": "cpg-13-7",
            "text": "Abdominal pain radiating to the lumbar spine or flank may result from conditions such as pancreatitis"
          },
          {
            "in": "cpg-13-7",
            "text": "Abdominal pain or tenderness."
          },
          {
            "in": "cpg-13-2",
            "text": "Pain radiating to the back."
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-37"
      },
      {
        "page": "cpg-14-21"
      },
      {
        "page": "cpg-14-46"
      },
      {
        "page": "cpg-14-29"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-32"
      }
    ],
    "notes": [
      "Fentanyl and Morphine are chips because 13.7 gives 'IV analgesia' when pain is very severe and transport to ED is planned, without naming it; 1.18's severe pain gives an opiate, preferably IV. Close call, as for 3.12's unnamed opiate",
      "'Withold IV analgesia unless' is carried by the medicines row and 1.18's list (its 13.7 tile), not a line: withheld only in some situations (principle 7, RL-AO)",
      "1.19's 'Do not administer methoxyflurane' gets no line: 13.7 sends no chronic pain there, so the 1.19 tile carries it (RL-AO)"
    ],
    "leftOut": [
      {
        "to": "cpg-6-7",
        "why": "Pyelonephritis and kidney tenderness are named, but 6.7 adds only that flank pain is a red flag; the 13.2 tile covers the abdominal causes",
        "closeCall": true
      },
      {
        "to": "cpg-4-16",
        "why": "Cord compression signs are 13.7's red flags, but 4.16 is spinal cord injury after trauma (principle 4)"
      },
      {
        "to": "cpg-6-10",
        "why": "Fever as a sign of epidural abscess: 13.7 holds the rule, a red flag"
      },
      {
        "to": "cpg-3-2",
        "why": "Thoracic spine or chest pain is a red flag, but 13.7 names no cause (principle 4)"
      },
      {
        "to": "cpg-3-18",
        "why": "As 3.2; inter-hospital transfer only"
      },
      {
        "to": "cpg-12-16",
        "why": "Back pain is a sign of adrenal crisis, but 13.7 does not name it (principle 4)"
      },
      {
        "to": "cpg-13-3",
        "why": "13.7 is non-traumatic; back pain after a fall is assessed there"
      },
      {
        "to": "cpg-12-9",
        "why": "13.7 names no age-related cause (principle 4)"
      }
    ],
    "cutFirst": [
      "cpg-13-2"
    ]
  },
  "cpg-13-3": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-13-8",
        "label": "used-together",
        "reason": "13.3 sends a fall from loss of consciousness there: a suspected cardiac cause, a worrying ECG or onset on exertion are red flags",
        "words": [
          {
            "in": "cpg-13-3",
            "text": "Use the 'transient loss of consciousness' guideline if the patient is suspected to have fallen due to loss of consciousness."
          },
          {
            "in": "cpg-13-8",
            "text": "Suspected cardiac cause, for example suspected dysrhythmia."
          },
          {
            "in": "cpg-13-8",
            "text": "Occurred during exertion."
          }
        ]
      },
      {
        "to": "cpg-4-9",
        "label": "used-together",
        "reason": "A head strike in a fall: 13.3 flags a new headache with vomiting or an anticoagulant; 4.9 red-flags any loss of consciousness and more than one vomit",
        "words": [
          {
            "in": "cpg-13-3",
            "text": "New onset of headache following the fall, especially if worsening, or associated with nausea and/or vomiting."
          },
          {
            "in": "cpg-4-9",
            "text": "Loss of consciousness at any time."
          },
          {
            "in": "cpg-4-9",
            "text": "More than one episode of vomiting."
          }
        ],
        "closeCall": "13.3 never names 4.9 (it borrows 13.6's red flags for headache); drafted because 4.9 is the guideline for a blow to the head, and 13.6 excludes concussion (principle 3, RL-AE)"
      },
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "13.3 red-flags significant pain but gives no analgesia: 1.18 halves opiate doses if frail and adds a fascia iliaca block for a fractured neck of femur",
        "words": [
          {
            "in": "cpg-13-3",
            "text": "Clinically significant pain."
          },
          {
            "in": "cpg-1-18",
            "text": "Halve the dose if the patient is frail or has signs of shock."
          },
          {
            "in": "cpg-1-18",
            "text": "may be administered for pain associated with a fractured neck of the femur"
          }
        ],
        "closeCall": "13.3 never mentions analgesia: a gap link (principle 3, RL-AE), as 4.4 links 1.18"
      },
      {
        "to": "cpg-11-4",
        "label": "used-together",
        "reason": "13.3 never mentions a long lie: 11.4 names the elderly faller with a fractured neck of femur on a cold floor, and passive warming helps only above 35°C",
        "words": [
          {
            "in": "cpg-11-4",
            "text": "elderly patients with a fractured neck of femur who lie on a cold floor for a prolonged period"
          },
          {
            "in": "cpg-11-4",
            "text": "Passive warming (for example the use of blankets) is only useful when the patient has a temperature over 35°C."
          }
        ],
        "closeCall": "A gap link resting on 11.4's words, not 13.3's (principle 3, RL-AE); cut it if the long lie is thought too rare (principle 2)"
      },
      {
        "to": "cpg-4-2",
        "label": "used-together",
        "reason": "13.3's raised suspicion starts at a one-metre fall; 4.2 considers a major trauma hospital above three metres, or if elderly or anticoagulated",
        "words": [
          {
            "in": "cpg-13-3",
            "text": "Has fallen a significant height, for example greater than one metre or five stairs in an adult, or"
          },
          {
            "in": "cpg-4-2",
            "text": "Fall greater than three metres."
          },
          {
            "in": "cpg-4-2",
            "text": "Taking an oral anticoagulant or dual antiplatelet therapy."
          }
        ],
        "closeCall": "13.3 never mentions 4.2; drafted for the two height thresholds, which a learner easily mixes up. Could be Can look like this"
      },
      {
        "to": "cpg-12-6",
        "label": "can-look-like-this",
        "reason": "A fall can be a stroke: 'signs of stroke' is only a red flag here, but 12.6 sends it to a stroke hospital without delay within eight hours of last known well",
        "words": [
          {
            "in": "cpg-13-3",
            "text": "Signs of stroke."
          },
          {
            "in": "cpg-12-6",
            "text": "Transport to a designated stroke hospital without delay if:"
          },
          {
            "in": "cpg-12-6",
            "text": "The patient will arrive in hospital within eight hours of the last known well time"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "13.3 gives no medicine, so it has no medicines row and no lines",
      "13.3 is a referral hub: its tiles are where a fall's cause or injury is treated, and the care it never gives (analgesia, warming)"
    ],
    "leftOut": [
      {
        "to": "cpg-12-9",
        "why": "Sends falls here; its fragile bones and subtle subdural bleeding are general to the elderly, and the 1.18 tile carries frailty dosing (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-13-6",
        "why": "13.3 borrows its red flags for a headache after a fall, but 13.6 is for primary headache and excludes concussion; 4.9 drafted instead",
        "closeCall": true
      },
      {
        "to": "cpg-4-11",
        "why": "'Clinically significant injury' is a red flag; the hip, the injury that matters most, is carried by the 1.18 tile (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-5-3",
        "why": "Named only as an example of an unstable condition (diabetes with poor glucose control), principle 4"
      },
      {
        "to": "cpg-1-20",
        "why": "13.3 says nothing on safeguarding (principles 1 and 6)"
      },
      {
        "to": "cpg-1-13",
        "why": "13.3 names no ceiling of care; 12.9 does"
      }
    ],
    "cutFirst": [
      "cpg-4-2",
      "cpg-11-4"
    ]
  },
  "cpg-12-2": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "12.2 checks for sepsis first, since a flush may precipitate severe sepsis; 6.2 holds the sepsis features, fluids and 2 g ceftriaxone",
        "words": [
          {
            "in": "cpg-12-2",
            "text": "Examine the patient for signs of sepsis."
          },
          {
            "in": "cpg-12-2",
            "text": "flushing the catheter may precipitate severe sepsis"
          },
          {
            "in": "cpg-6-2",
            "text": "2 g ceftriaxone IV for all other sources of sepsis."
          }
        ]
      },
      {
        "to": "cpg-12-1",
        "label": "used-together",
        "reason": "12.2 never says it: a blocked catheter is among 12.1's commonest triggers of autonomic dysreflexia, and then must be replaced urgently",
        "words": [
          {
            "in": "cpg-12-1",
            "text": "Bladder distension, for example from a blocked urinary catheter."
          },
          {
            "in": "cpg-12-1",
            "text": "If the urinary catheter is blocked and cannot be unblocked, it needs to be replaced urgently."
          }
        ],
        "closeCall": "12.2 never mentions it: a gap link (principle 3, RL-AE). Uncommon, but a patient with chronic spinal cord impairment and a catheter is a common user of 12.2, and the hypertension is high-stakes (principle 2)"
      },
      {
        "to": "cpg-6-7",
        "label": "can-look-like-this",
        "reason": "Sediment in catheter urine is very common and is not a UTI; 6.7 judges a UTI by its flags, with significant haematuria or retention sent to ED",
        "words": [
          {
            "in": "cpg-12-2",
            "text": "This does not mean that a urinary tract infection is present."
          },
          {
            "in": "cpg-6-7",
            "text": "Significant haematuria."
          },
          {
            "in": "cpg-6-7",
            "text": "Urinary retention."
          }
        ],
        "closeCall": "12.2 names UTI only to say sediment is not one; kept because over-calling infection is the likely error, and red urine after a flush is sent by ambulance here too"
      }
    ],
    "medicines": [
      {
        "name": "0.9% Sodium Chloride",
        "noPage": true
      },
      {
        "name": "Sterile water",
        "noPage": true
      }
    ],
    "notes": [
      "Both are chips as 12.2's two flush fluids, '0.9% sodium chloride or sterile water' (close call, as 4.20 and 4.21's irrigation: a flush could be read as device care, not a medicine)",
      "12.1 is reached through its own words only; its reason says so"
    ],
    "leftOut": [
      {
        "to": "cpg-12-15",
        "why": "12.2 holds its own rule for large clots or red urine after a flush (transport by ambulance)"
      },
      {
        "to": "cpg-13-2",
        "why": "Urinary retention is not named there; 12.2 holds its own referral"
      },
      {
        "to": "cpg-6-10",
        "why": "Fever is reached through 6.2's features; 12.2 names sepsis, not fever"
      },
      {
        "to": "cpg-1-18",
        "why": "Discomfort during the flush is expected; 12.2 holds the rule (stop if severe pain)"
      },
      {
        "to": "cpg-4-16",
        "why": "12.1 is for chronic spinal cord impairment; 4.16 is the acute injury"
      }
    ],
    "cutFirst": [
      "cpg-6-7"
    ]
  },
  "cpg-12-11": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-3-17",
        "label": "used-together",
        "reason": "3.17's commonest patient is on dialysis: calcium and bicarbonate, with a large flush between them, may justify a fistula or line when no other access can be gained",
        "words": [
          {
            "in": "cpg-3-17",
            "text": "The most common cause is end stage renal failure, particularly if the patient is on dialysis"
          },
          {
            "in": "cpg-3-17",
            "text": "The flush of 0.9% sodium chloride between calcium administration and sodium bicarbonate administration is required"
          },
          {
            "in": "cpg-12-11",
            "text": "immediately life- threatening condition and alternative vascular access cannot be obtained"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "12.11 gives no medicine: it says when a line may be used, 'Administer medicines or fluids as usual followed by a minimum of a 10 ml flush', without naming the flush, so there is no row",
      "12.11 is a procedure reference that no other guideline sends you to; 3.17 is the one condition whose patients it names (dialysis), so the list is one tile"
    ],
    "leftOut": [
      {
        "to": "cpg-3-14",
        "why": "Arrest is the commonest 'immediately life-threatening condition', but 12.11 holds the rule and 3.14 names no line (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-6-2",
        "why": "A line can be a source of sepsis, but 12.11 does not say so (principle 4)"
      },
      {
        "to": "cpg-12-2",
        "why": "Also a patient's own device with a clean technique and a flush, but a different process (principle 5)"
      },
      {
        "to": "cpg-1-18",
        "why": "Its IO lignocaine concerns the alternative access, which 12.11 never names"
      }
    ],
    "cutFirst": []
  },
  "cpg-12-9": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "12.9: the elderly are less likely to get pain relief, and doses are reduced if frail; 1.18 halves them and adds a fascia iliaca block 'particularly if elderly'",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "There is some evidence that the elderly are less likely to receive pain relief than younger patients."
          },
          {
            "in": "cpg-1-18",
            "text": "Halve the dose if the patient is frail or has signs of shock."
          },
          {
            "in": "cpg-1-18",
            "text": "particularly if the patient is elderly and/or frail"
          }
        ]
      },
      {
        "to": "cpg-5-1",
        "label": "used-together",
        "reason": "If sedation is needed in dementia, 12.9 uses 5.1's order, olanzapine, droperidol, midazolam, at the reduced dose (75 or over is a caution); ketamine rarely",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "the preferred medicines (in order) are olanzapine, droperidol and midazolam"
          },
          {
            "in": "cpg-5-1",
            "text": "10 mg of olanzapine PO. Consider reducing the dose to 5 mg if a caution is present."
          },
          {
            "in": "cpg-14-34",
            "text": "Aged greater than or equal to 75 years, particularly if frail."
          },
          {
            "in": "cpg-12-9",
            "text": "ketamine administration to patients with dementia should be rare"
          }
        ]
      },
      {
        "to": "cpg-1-13",
        "label": "used-together",
        "reason": "12.9's uncertain ceiling of treatment: 1.13's shared goals of care form, common in aged residential care, sets four levels, from curative to the last days of life",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "uncertainty regarding what ceiling (or maximum level) of treatment and/or intervention is appropriate"
          },
          {
            "in": "cpg-1-13",
            "text": "Patients in hospital level care or aged residential care may have a 'shared goals of care' form"
          }
        ]
      },
      {
        "to": "cpg-13-3",
        "label": "used-together",
        "reason": "12.9 sends falls there: three questions, and a falls prevention referral for anyone 65 or over living independently and not transported",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "See the 'falls' guideline."
          },
          {
            "in": "cpg-13-3",
            "text": "Have you slipped, tripped or fallen in the last year?"
          },
          {
            "in": "cpg-13-3",
            "text": "perform a falls risk assessment if the patient is aged greater than or equal to 65 years, is living independently"
          }
        ]
      },
      {
        "to": "cpg-4-9",
        "label": "used-together",
        "reason": "12.9's subtle subdural bleeding: 4.9 says it can follow a fall where the patient seems uninjured, slowly over days, as a slight drop in cognition",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "The signs and symptoms of subdural bleeding may be subtle"
          },
          {
            "in": "cpg-4-9",
            "text": "even with minor injury such as a fall where the patient appears to be uninjured"
          },
          {
            "in": "cpg-4-9",
            "text": "Subdural bleeding may occur slowly over many days, and the patient may present with subtle signs and/or symptoms such as a slight reduction in cognitive function."
          }
        ],
        "closeCall": "12.9 never mentions 4.9; drafted because 4.9's elderly section holds what 'subtle' looks like and its red flags decide referral (principle 3, RL-AE). Could be Can look like this (a slight drop in cognition read as dementia)"
      },
      {
        "to": "cpg-3-2",
        "label": "can-look-like-this",
        "reason": "12.9's atypical myocardial ischaemia: 3.2 says the elderly may have it silently, as breathlessness, weakness or malaise, seen only on the ECG",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "they are more likely to have an atypical presentation of myocardial ischaemia"
          },
          {
            "in": "cpg-3-2",
            "text": "Patients who are elderly or have diabetes are particularly at risk of this"
          },
          {
            "in": "cpg-3-2",
            "text": "there must be signs of myocardial ischaemia on the 12 lead ECG"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "can-look-like-this",
        "reason": "Worse dementia behaviour may be sepsis (12.9); 6.2: in the elderly a fall in temperature is a very important sign, and new AF is common",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "Assessing for a treatable underlying cause, for example sepsis."
          },
          {
            "in": "cpg-6-2",
            "text": "A fall in temperature is a very important sign that is often associated with sepsis in the elderly."
          },
          {
            "in": "cpg-6-2",
            "text": "New onset of tachydysrhythmia (particularly atrial fibrillation) is common in the elderly with sepsis."
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-34"
      },
      {
        "page": "cpg-14-11"
      },
      {
        "page": "cpg-14-31"
      },
      {
        "page": "cpg-14-23"
      }
    ],
    "notGiven": [
      {
        "medicine": "cpg-14-46",
        "reason": "for pain in a patient with dementia: drugs with anticholinergic activity may make confusion worse",
        "words": [
          {
            "in": "cpg-12-9",
            "text": "avoid tramadol because drugs with anticholinergic activity may make confusion worse"
          }
        ]
      }
    ],
    "notes": [
      "The four chips are 12.9's own sedation order for dementia, 'if sedation is required to ensure safety'; ketamine 'must be reserved' and should be rare, so it stays a chip with no line (principle 7). Close call: 12.9 is a patient-group guideline, and the row could be left empty with the 5.1 tile carrying them",
      "Pain relief is given 'a lowered threshold' but no medicine is named, so the analgesics are left to the 1.18 tile",
      "12.9 is a hub for a patient group; seven tiles because the grouping is the point (principle 1, as 2.1)"
    ],
    "leftOut": [
      {
        "to": "cpg-6-7",
        "why": "Names UTI as a common cause of altered mental status in the elderly; 6.2, the higher-stakes cause 12.9 names, is drafted instead",
        "closeCall": true
      },
      {
        "to": "cpg-4-2",
        "why": "Lists 'elderly' as a risk factor for a major trauma hospital, but 12.9 names no trauma (principle 4)"
      },
      {
        "to": "cpg-11-4",
        "why": "12.9's lower heat production is general physiology; 11.4 names the elderly but 12.9 sends nothing there"
      },
      {
        "to": "cpg-11-3",
        "why": "As 11.4, for a hot environment"
      },
      {
        "to": "cpg-1-14",
        "why": "12.9 names the ceiling of care; 1.13 holds how it is set, and 1.14 follows only once last days are recognised"
      },
      {
        "to": "cpg-7-1",
        "why": "The other end of age, a similar topic but a different process (principle 5)"
      },
      {
        "to": "cpg-12-10",
        "why": "Another patient-group guideline; a shared topic only (principle 5)"
      },
      {
        "to": "cpg-1-4",
        "why": "12.9 never mentions capacity; dementia is named only for communication and behaviour"
      }
    ],
    "cutFirst": [
      "cpg-4-9",
      "cpg-3-2"
    ]
  },
  "cpg-12-10": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-1-16",
        "label": "used-together",
        "reason": "12.10's hypercarbia with oxygen: 1.16 names morbid obesity as high risk and titrates oxygen to the known normal SpO₂, or else 88-92%",
        "words": [
          {
            "in": "cpg-12-10",
            "text": "The patient is at higher risk of hypercarbia with oxygen administration."
          },
          {
            "in": "cpg-1-16",
            "text": "Patients at high risk of hypercarbia include patients with COPD, morbid obesity"
          },
          {
            "in": "cpg-1-16",
            "text": "titrate the oxygen flow rate to an SpO₂ of 88-92%"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "12.10 never mentions arrest: 3.14 routinely places the pads anterior/posterior for morbidly obese patients",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "Routinely place pads in the anterior/posterior position for small children and morbidly obese patients."
          }
        ],
        "closeCall": "A gap link (principle 3, RL-AE): 12.10 covers the airway, ventilation and finger thoracostomy but not defibrillation, and the pad position changes the shock"
      },
      {
        "to": "cpg-9-7",
        "label": "used-together",
        "reason": "12.10 considers PEEP 10 and a higher peak pressure; 9.7 ventilates obesity on its restrictive lung settings, and cautions PEEP in shock",
        "words": [
          {
            "in": "cpg-12-10",
            "text": "Consider increasing the PEEP to 10 cmH₂O."
          },
          {
            "in": "cpg-9-7",
            "text": "For patients with restrictive or stiff lungs, for example, pneumonia, COVID, aspiration, ARDS, or obesity."
          },
          {
            "in": "cpg-9-7",
            "text": "PEEP reduces venous return to the heart and should be used with caution in patients with signs of shock."
          }
        ]
      },
      {
        "to": "cpg-9-3",
        "label": "used-together",
        "reason": "Intubation is harder (ramp, video laryngoscope, bougie); 9.3 counts morbid obesity among the special circumstances that weigh where RSI happens",
        "words": [
          {
            "in": "cpg-12-10",
            "text": "Routinely ramp the patient by elevating their upper body to align their ears with their sternal notch."
          },
          {
            "in": "cpg-9-3",
            "text": "specific patient factors such as morbid obesity and pregnancy"
          }
        ],
        "closeCall": "12.10 holds the technique itself and 9.3 only names obesity as a factor; kept because the decision to intubate out of hospital is 9.3's (RL-AA)"
      },
      {
        "to": "cpg-3-2",
        "label": "can-look-like-this",
        "reason": "A flat or inverted T wave may be from obesity, but not from obesity alone; 3.2 reads the same T waves as silent ischaemia",
        "words": [
          {
            "in": "cpg-12-10",
            "text": "Flattening or inversion of the T wave may be due to obesity, but should not be attributed to obesity alone."
          },
          {
            "in": "cpg-3-2",
            "text": "These signs include ST depression, T wave inversion and T wave flattening."
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "12.10 gives no medicine: it warns about oxygen, opiates and midazolam, but gives none, so it has no row and no lines",
      "12.10 is a patient-group guideline: its tiles are where each of its warnings is acted on"
    ],
    "leftOut": [
      {
        "to": "cpg-3-12",
        "why": "Obese patients are likely to need a higher pacing energy, but 12.10 never mentions pacing; 3.14's pads are the more common need",
        "closeCall": true
      },
      {
        "to": "cpg-4-17",
        "why": "4.17 gives alternatives when a collar will not fit in severe obesity, but 12.10 never mentions spinal care",
        "closeCall": true
      },
      {
        "to": "cpg-1-18",
        "why": "12.10 states the respiratory depression warning itself; it is also a caution on the fentanyl and midazolam pages"
      },
      {
        "to": "cpg-4-18",
        "why": "12.10 holds its own finger thoracostomy rule (a longer incision, assertive dissection), principle 3"
      },
      {
        "to": "cpg-2-2",
        "why": "The same hypercarbia group, but 1.16 holds the shared oxygen rule"
      },
      {
        "to": "cpg-2-5",
        "why": "12.10 holds the rule that matters: bring the patient's own CPAP or BiPAP"
      },
      {
        "to": "cpg-6-2",
        "why": "Lists morbid obesity as a sepsis risk, but 12.10 holds the lowered threshold for assessment"
      },
      {
        "to": "cpg-1-12",
        "why": "12.10 holds the air transport rule (discuss with Air Desk)"
      },
      {
        "to": "cpg-12-9",
        "why": "Another patient-group guideline; a shared topic only (principle 5)"
      }
    ],
    "cutFirst": [
      "cpg-9-3",
      "cpg-9-7"
    ]
  },
  "cpg-7-1": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "7.1 judges a child against age: 7.2 holds the normal heart rate, breathing rate and systolic BP by age, and the infant GCS",
        "words": [
          {
            "in": "cpg-7-1",
            "text": "the trend of blood pressure and pulse pressure over time are useful"
          },
          {
            "in": "cpg-7-1",
            "text": "GCS scoring is more difficult in small children."
          },
          {
            "in": "cpg-7-2",
            "text": "Paediatric vital signs"
          },
          {
            "in": "cpg-7-2",
            "text": "Infant Glasgow Coma Scale"
          }
        ],
        "closeCall": "7.1 never names 7.2: a gap link (principle 3, RL-AE), because 7.1 says what is abnormal but not the normal values"
      },
      {
        "to": "cpg-6-10",
        "label": "used-together",
        "reason": "6.10 assesses a feverish child with 7.1's paediatric assessment triangle; infants may not raise a temperature, and under 12 months 6.10 sends to ED by ambulance",
        "words": [
          {
            "in": "cpg-6-10",
            "text": "Assess paediatric patients using the paediatric assessment triangle"
          },
          {
            "in": "cpg-7-1",
            "text": "infants may not be able to generate an elevated temperature in response to infection"
          },
          {
            "in": "cpg-6-10",
            "text": "Provide a clear recommendation to be transported to ED by ambulance if the patient is aged less than 12 months"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "used-together",
        "reason": "Small children can be shocked by scalp or skull bleeding, and their BP falls late; 4.23 gives 10 ml/kg, rarely past 40 ml/kg",
        "words": [
          {
            "in": "cpg-7-1",
            "text": "small children can become shocked from bleeding within their skull or from their scalp"
          },
          {
            "in": "cpg-4-23",
            "text": "10 ml/kg IV for a child."
          },
          {
            "in": "cpg-4-23",
            "text": "it should be rare to exceed two litres in an adult or 40 ml/kg in a child"
          }
        ],
        "closeCall": "7.1 names the bleeding but not where it is treated; 4.23 drafted as the guideline that holds a child's volume (principle 3). 4.10 holds the same 10 ml/kg for a head injury"
      },
      {
        "to": "cpg-3-12",
        "label": "can-look-like-this",
        "reason": "A child's falling heart rate in hypoxia is a very late sign of imminent arrest; 3.12 is for adults and says treat a child's hypoxia or hypovolaemia first",
        "words": [
          {
            "in": "cpg-7-1",
            "text": "If hypoxia is very severe the heart rate will begin to fall."
          },
          {
            "in": "cpg-3-12",
            "text": "Bradycardia in children is usually due to hypoxia or hypovolaemia and treating the underlying cause takes priority over drug therapy."
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "7.1 gives no medicine, so it has no medicines row and no lines",
      "7.1 is physiology for a patient group: its tiles are where each of its warnings changes care"
    ],
    "leftOut": [
      {
        "to": "cpg-4-10",
        "why": "Children are more prone to TBI, but 7.1 states the airway and GCS points itself; 4.23 carries the child's fluid volume",
        "closeCall": true
      },
      {
        "to": "cpg-4-2",
        "why": "Its Children section (Starship, a tertiary hospital by helicopter) is about destination; 7.1 names hidden internal injuries but no destination",
        "closeCall": true
      },
      {
        "to": "cpg-7-3",
        "why": "7.1's neonates section is about a low threshold for transport, not resuscitation, a different process (principle 5)"
      },
      {
        "to": "cpg-11-4",
        "why": "Heat loss is general physiology here; 7.1 sends nothing to 11.4"
      },
      {
        "to": "cpg-1-10",
        "why": "7.1 states its own link from the triangle to status one and two"
      },
      {
        "to": "cpg-1-26",
        "why": "Has a children's version, but 7.1 uses the triangle (principle 5)"
      },
      {
        "to": "cpg-2-9",
        "why": "7.1's signs of respiratory distress apply to every breathing guideline; none is named"
      },
      {
        "to": "cpg-12-9",
        "why": "The other end of age, a similar topic but a different process (principle 5)"
      }
    ],
    "cutFirst": [
      "cpg-4-23",
      "cpg-3-12"
    ]
  },
  "cpg-7-2": {
    "batch": 13,
    "tiles": [
      {
        "to": "cpg-7-1",
        "label": "used-together",
        "reason": "7.2's vital signs and infant GCS are read through 7.1: a child's blood pressure falls very late in shock, and the motor score matters most",
        "words": [
          {
            "in": "cpg-7-2",
            "text": "Infant Glasgow Coma Scale"
          },
          {
            "in": "cpg-7-1",
            "text": "a fall in blood pressure is a very late sign of shock"
          },
          {
            "in": "cpg-7-1",
            "text": "Focus on the motor score as it is the most important component."
          }
        ]
      },
      {
        "to": "cpg-9-3",
        "label": "used-together",
        "reason": "RSI doses are not in these tables but in 9.3's own; 7.2's fentanyl/ketamine and rocuronium rows are for after intubation",
        "words": [
          {
            "in": "cpg-7-2",
            "text": "Drug doses for rapid sequence intubation (RSI) are not contained within these tables, but are contained within the 'RSI' guideline."
          },
          {
            "in": "cpg-9-3",
            "text": "Paediatric dose summary table"
          },
          {
            "in": "cpg-7-2",
            "text": "Fentanyl/ketamine IV (post intubation)"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "can-look-like-this",
        "reason": "Two IV adrenaline rows: 3.14's arrest dose, 1:10,000, comes first in each table; 'not cardiac arrest' boluses are 1:1,000,000, a fiftieth of the dose",
        "words": [
          {
            "in": "cpg-7-2",
            "text": "Adrenaline 1:10,000 (0.1 mg/ml)"
          },
          {
            "in": "cpg-7-2",
            "text": "Adrenaline IV 1:1,000,000 (0.001 mg/ml)"
          },
          {
            "in": "cpg-7-2",
            "text": "Adrenaline IV (not cardiac arrest)"
          },
          {
            "in": "cpg-3-14",
            "text": "See the paediatric drug dose tables for a child."
          }
        ],
        "closeCall": "Two uses of one medicine that 7.2 itself tells apart (principle 4, RL-AN); 3.14 chosen as the target because the arrest row is its own, while the 'not cardiac arrest' row serves many guidelines (12.12, 3.13, 3.15, 6.2)"
      },
      {
        "to": "cpg-1-27",
        "label": "can-look-like-this",
        "reason": "Two IV ketamine rows: 1.27's dissociation is 10 mg/ml as a bolus; analgesia is 1 mg/ml, diluted again and given over about 15 minutes",
        "words": [
          {
            "in": "cpg-7-2",
            "text": "Ketamine IV for dissociation 10 mg/ml"
          },
          {
            "in": "cpg-7-2",
            "text": "Ketamine IV for analgesia 1 mg/ml"
          },
          {
            "in": "cpg-7-2",
            "text": "Administer IV over approximately 15 minutes."
          }
        ],
        "closeCall": "As the adrenaline tile (RL-AN); 1.27 chosen over 1.18 because 1.18 sends its child doses here and only that (principle 3), while the tenfold error is giving the dissociation strength for pain"
      },
      {
        "to": "cpg-7-3",
        "label": "can-look-like-this",
        "reason": "A newborn's arrest doses are 7.3's, by gestation: 0.01-0.05 mg adrenaline every four minutes, not the under-one row's 0.05 mg",
        "words": [
          {
            "in": "cpg-7-3",
            "text": "0.01 mg (0.1 ml of 1:10,000) for gestation less than or equal to 26 weeks."
          },
          {
            "in": "cpg-7-3",
            "text": "0.05 mg (0.5 ml of 1:10,000) for gestation greater than or equal to 38 weeks."
          },
          {
            "in": "cpg-7-2",
            "text": "5 kg / less than one year"
          }
        ],
        "clinicalKnowledge": true,
        "closeCall": "7.2 never mentions newborns; a preterm baby given the under-one row gets up to five times 7.3's dose (principle 4, RL-AF). Rare, but high-stakes (principle 2)"
      }
    ],
    "medicines": [],
    "notes": [
      "No medicines row (RL-AT and the agreed 14.33, whose Used in leaves 7.2 out): 7.2 holds only children's doses of medicines other guidelines give, so it would otherwise sit in the Used in row of 24 medicine pages. Set by the coordinator from the 14.33 precedent; the agent had drafted all 26 medicines as chips",
      "Blank cells (for example ondansetron, ketamine and magnesium under one year) are not 'Not given here' lines: the tables give no reason, and the pages hold the age contraindications (RL-AD, RL-AO)",
      "7.2 is a reference table that most guidelines send children to; those guidelines do not earn a link back (principle 3), so its tiles are the physiology behind it, the one dose set it sends elsewhere, and the rows most easily confused"
    ],
    "leftOut": [
      {
        "to": "cpg-1-18",
        "why": "Sends its child analgesia here and holds nothing more for children (principle 3); its two ketamine uses are carried by the 1.27 tile",
        "closeCall": true
      },
      {
        "to": "cpg-12-12",
        "why": "Its child IM adrenaline and 'not cardiac arrest' boluses come from here; the adrenaline contrast is carried by the 3.14 tile",
        "closeCall": true
      },
      {
        "to": "cpg-9-6",
        "why": "Its post-intubation rows are here; 9.6 sends children here (principle 3)"
      },
      {
        "to": "cpg-5-8",
        "why": "Sends its midazolam and levetiracetam here (principle 3)"
      },
      {
        "to": "cpg-14-1",
        "why": "7.2 says to read the tables with the 'medicines' section, but tiles are conditions only"
      },
      {
        "to": "cpg-1-1",
        "why": "General; the practice levels for each medicine are on its page"
      }
    ],
    "cutFirst": [
      "cpg-7-3",
      "cpg-1-27"
    ]
  },
  "cpg-1-13": {
    "batch": 14,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "A clear directive is one of 3.14's reasons not to start; futility is another, such as dying from cancer, even without one",
        "words": [
          {
            "in": "cpg-3-14",
            "text": "A clear advance directive not to receive resuscitation for cardiac arrest"
          },
          {
            "in": "cpg-3-14",
            "text": "patients who are dying from cancer and patients with severe life-limiting disease"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "used-together",
        "reason": "The last goals-of-care category is comfort only; 1.14 follows the advance care plan and gives the opiate, midazolam and droperidol",
        "words": [
          {
            "in": "cpg-1-13",
            "text": "Treatment is limited to that which provides comfort and alleviates suffering"
          },
          {
            "in": "cpg-1-14",
            "text": "Locate and follow the patient's advance care plan if this is available"
          }
        ]
      },
      {
        "to": "cpg-10-3",
        "label": "used-together",
        "reason": "A directive cannot refuse treatment for a life-threatening suicide attempt; 10.3 judges the threat to life, then treats and transports even with capacity",
        "words": [
          {
            "in": "cpg-1-13",
            "text": "a patient cannot refuse treatment for attempted suicide if the attempt is life-threatening"
          },
          {
            "in": "cpg-10-3",
            "text": "Assess the threat to the patient's life from the suicide attempt"
          },
          {
            "in": "cpg-10-3",
            "text": "The patient cannot decline this, even if they have capacity"
          }
        ]
      },
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "A directive comes into effect only once capacity is lost; 1.4 holds the test: understand, weigh the consequences, remember, communicate",
        "words": [
          {
            "in": "cpg-1-13",
            "text": "An advance directive comes into effect when a patient no longer has capacity"
          },
          {
            "in": "cpg-1-4",
            "text": "Understand and consider the consequences of their decision"
          },
          {
            "in": "cpg-1-4",
            "text": "Any information within an advance directive"
          }
        ]
      },
      {
        "to": "cpg-1-24",
        "label": "used-together",
        "reason": "Only an active EPOA (a doctor finds no capacity, a lawyer activates it) can decline for the patient; family otherwise give the patient's views",
        "words": [
          {
            "in": "cpg-1-24",
            "text": "For an EPOA to be active, a registered medical practitioner must determine the patient does not have capacity, and a lawyer must activate the EPOA"
          },
          {
            "in": "cpg-1-24",
            "text": "have a role in providing information on the known views of the patient"
          },
          {
            "in": "cpg-3-14",
            "text": "Family/whānau do not have the right to decline resuscitation on behalf of a patient unless they have an Enduring Power of Attorney"
          }
        ],
        "closeCall": "1.13 never mentions an EPOA or who may decide for the patient; drafted as a gap link (principle 3, RL-AE) because 1.13 sends you to the family for information, and 3.14 sends family declining resuscitation to 1.24. Overlaps the 1.4 tile (1.24 repeats 1.4's capacity sections)"
      }
    ],
    "medicines": [],
    "notGiven": [
      {
        "medicine": "0.9% Sodium Chloride",
        "noPage": true,
        "reason": "IV for shock, with an allow natural death request: a resuscitative treatment for an illness or injury that is immediately life-threatening",
        "words": [
          {
            "in": "cpg-1-13",
            "text": "0.9% sodium chloride IV for shock"
          },
          {
            "in": "cpg-1-13",
            "text": "in the event of an illness or injury that is immediately life-threatening"
          }
        ],
        "closeCall": "1.13 gives no medicine, so there is no row above this line; sodium chloride is only its example of a resuscitative treatment, but the one medicine it says not to give (principle 7). Could be left to the text"
      }
    ],
    "notes": [
      "1.13 gives no medicine. IV pain relief for a fractured neck of femur is its example of usual treatment that an allow natural death request never withholds; it names no medicine, so no chip",
      "The DNR/DNAR versus allow natural death distinction is within 1.13, so it has no tile; its examples of resuscitation a DNR may still allow (choking, anaphylaxis) were left out of 2.3 and 12.12 too"
    ],
    "leftOut": [
      {
        "to": "cpg-1-15",
        "why": "Needed once the decision not to resuscitate is made (principle 2, RL-J); 1.15 itself says verifying death is a different decision from futility",
        "closeCall": true
      },
      {
        "to": "cpg-6-2",
        "why": "1.13's third category allows limited antibiotics, and 6.2 holds when they help (life expectancy of months to years), but 6.2's point is carried by the 1.14 tile and 1.14's own list",
        "closeCall": true
      },
      {
        "to": "cpg-1-3",
        "why": "Its rule for following written care-plan instructions matches 1.13's own (available, apply, clear); its pre-supplied medicines belong on 1.14's list"
      },
      {
        "to": "cpg-12-9",
        "why": "Sends the ceiling-of-treatment question to the patient's known wishes; the link belongs on 12.9's list"
      },
      {
        "to": "cpg-1-6",
        "why": "Names advance directives among all available information, and the DEWS; general (principle 1)"
      },
      {
        "to": "cpg-1-5",
        "why": "General; 1.13 is about patients who can no longer consent, carried by the 1.4 tile"
      },
      {
        "to": "cpg-2-3",
        "why": "Choking is only an example of resuscitation a DNR may still allow"
      },
      {
        "to": "cpg-12-12",
        "why": "As 2.3"
      },
      {
        "to": "cpg-1-18",
        "why": "IV pain relief for a fractured neck of femur is only an example; 1.13 holds the rule that relief of pain is never withheld"
      }
    ],
    "cutFirst": [
      "cpg-1-24",
      "cpg-1-4"
    ]
  },
  "cpg-1-14": {
    "batch": 14,
    "tiles": [
      {
        "to": "cpg-1-13",
        "label": "used-together",
        "reason": "The advance care plan 1.14 follows; 1.13's last goals-of-care category limits treatment to comfort, and a clear plan must be complied with",
        "words": [
          {
            "in": "cpg-1-14",
            "text": "Locate and follow the patient's advance care plan if this is available"
          },
          {
            "in": "cpg-1-13",
            "text": "Treatment is limited to that which provides comfort and alleviates suffering"
          },
          {
            "in": "cpg-1-13",
            "text": "Personnel must comply with the requests in an advance directive or advance care plan"
          }
        ]
      },
      {
        "to": "cpg-1-3",
        "label": "used-together",
        "reason": "A last days of life plan may come with pre-supplied medicines: 1.3 says give them, even outside your authority, if indicated with clear written instructions",
        "words": [
          {
            "in": "cpg-1-3",
            "text": "example a patient with a last days of life care plan"
          },
          {
            "in": "cpg-1-3",
            "text": "including providing treatments outside their authorised medicines and interventions"
          },
          {
            "in": "cpg-1-3",
            "text": "There are clear written instructions"
          }
        ],
        "closeCall": "1.14 never mentions 1.3; drafted as a gap link (principle 3, RL-AE) because 1.14 sends you to the care plan, and only 1.3 says what to do with the medicines that come with it. 1.3 is chapter 1 but not one of the general three (principle 1)"
      },
      {
        "to": "cpg-1-18",
        "label": "used-together",
        "reason": "1.14 says only \"an opiate\": 1.18 prefers morphine in the last days of life and holds the doses, though here there is no total maximum",
        "words": [
          {
            "in": "cpg-1-14",
            "text": "Administer an opiate IV/IM/SC"
          },
          {
            "in": "cpg-1-18",
            "text": "Is receiving care during the last days of life"
          },
          {
            "in": "cpg-1-14",
            "text": "There is no total maximum dose"
          }
        ],
        "closeCall": "1.18 sends you here, and principle 3 gives no link back to a guideline that only sends you here; drafted because the choice of opiate is only in 1.18. 1.18 lists 1.14 as Similar; from here it could be Similar too"
      },
      {
        "to": "cpg-6-2",
        "label": "used-together",
        "reason": "1.14 calls treating sepsis usually inappropriate; 6.2: no routine antibiotics in the last days of life, as they can prolong dying",
        "words": [
          {
            "in": "cpg-1-14",
            "text": "It is usually inappropriate to commence treatment for sepsis or hypotension"
          },
          {
            "in": "cpg-6-2",
            "text": "Antibiotics should not routinely be administered to patients who are receiving care during the last days of life, as they can prolong the dying process"
          }
        ]
      }
    ],
    "medicines": [
      {
        "page": "cpg-14-32"
      },
      {
        "page": "cpg-14-13"
      },
      {
        "page": "cpg-14-11"
      },
      {
        "page": "cpg-14-31"
      }
    ],
    "reversal": {
      "medicine": "cpg-14-33",
      "reason": "If opiates cause too much effect",
      "words": [
        {
          "in": "cpg-14-33",
          "text": "Excess adverse effects from administration of opiates"
        },
        {
          "in": "cpg-14-33",
          "text": "If the patient is taking an opiate chronically, there is a risk of adverse physiological effects associated with rapid opiate withdrawal"
        }
      ]
    },
    "notes": [
      "\"An opiate\" is unnamed, so both opiates are chips; Morphine first, because 1.18 prefers it in the last days of life",
      "Close call on the reversal line (principle 7, RL-AP, applied as written): 1.14's aim is relief \"without intentionally hastening the patient's death\", and 14.33 cautions that chronic opiate use risks withdrawal on rapid reversal, so the reviewer may judge the line unhelpful here",
      "Midazolam's page (14.31) gives it for anxiety or shortness of breath \"that does not respond to an opiate during the last days of life\", but 1.14 gives midazolam first for both, and an opiate only if shortness of breath does not respond to midazolam. Not a \"Not given here\" line (nothing is withheld); raised for the owner as a possible report to the CPG authors",
      "Morphine's page lists renal failure as a contraindication; a patient-group contraindication, so it stays on the chip's page (RL-AO)",
      "Antibiotics and fluids are not \"Not given here\" lines: 1.14 names no medicine for sepsis or hypotension, and 6.2's antibiotic rule is carried by its tile",
      "The SC flush (0.5-1 ml) names no fluid, so no chip; the medicines in a care plan (1.3) are unnamed, so no chips"
    ],
    "leftOut": [
      {
        "to": "cpg-1-15",
        "why": "The patient may die while you are there, and 1.15 holds the expected-death-at-home path (doctor or nurse practitioner, not the Coroner), but it is needed once care is over (principle 2, RL-J)",
        "closeCall": true
      },
      {
        "to": "cpg-2-2",
        "why": "Midazolam for breathlessness here, never for distress in 2.2, but 1.14 never names COPD; 2.2 links 1.14 on its own list (principle 4)",
        "closeCall": true
      },
      {
        "to": "cpg-5-1",
        "why": "Same midazolam and droperidol for agitation at other doses, but 1.14 names no confusion (principle 4)"
      },
      {
        "to": "cpg-12-5",
        "why": "1.14 holds its own droperidol for nausea"
      },
      {
        "to": "cpg-1-17",
        "why": "Names the last days of life as a reason not to record vital signs; the link belongs on 1.17's list"
      },
      {
        "to": "cpg-1-26",
        "why": "As 1.17, for the EWS"
      },
      {
        "to": "cpg-12-9",
        "why": "Its frailty dose reduction does not apply where 1.14 sets no maximum; 12.9's advance directive point is carried by the 1.13 tile"
      },
      {
        "to": "cpg-4-16",
        "why": "Traumatic cord injury only; metastatic spinal cord compression, a palliative emergency 1.14 names, has no guideline"
      },
      {
        "to": "cpg-2-6",
        "why": "Stridor is one symptom of superior vena cava obstruction, which 1.14 sends to ED if active treatment fits the goals of care"
      },
      {
        "to": "cpg-1-6",
        "why": "1.14 holds its own referral and transport"
      },
      {
        "to": "cpg-1-1",
        "why": "General; practice levels for midazolam are on its page"
      }
    ],
    "cutFirst": [
      "cpg-6-2",
      "cpg-1-3"
    ]
  },
  "cpg-1-15": {
    "batch": 14,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "can-look-like-this",
        "reason": "1.15 is not for deciding resuscitation is futile; 3.14 decides that: rigor mortis, lividity, a clear directive or futility",
        "words": [
          {
            "in": "cpg-1-15",
            "text": "It is not to be used to determine whether resuscitation attempts are futile as these two decisions are very different"
          },
          {
            "in": "cpg-3-14",
            "text": "Signs of rigor mortis or post-mortem lividity"
          },
          {
            "in": "cpg-3-14",
            "text": "Scenarios where resuscitation is futile or clearly not in the best interest of the patient"
          }
        ]
      },
      {
        "to": "cpg-11-4",
        "label": "can-look-like-this",
        "reason": "Rigidity, unreactive pupils and undetectable output can be severe hypothermia; 11.4 tells hypothermic arrest from a body that cooled after death",
        "words": [
          {
            "in": "cpg-1-15",
            "text": "Pupils that are dilated and unreactive to light"
          },
          {
            "in": "cpg-11-4",
            "text": "Unreactive pupils"
          },
          {
            "in": "cpg-11-4",
            "text": "It is important to try to differentiate cardiac arrest secondary to hypothermia, from the circumstance where a patient has died and then cooled after death"
          },
          {
            "in": "cpg-11-4",
            "text": "The patient is likely to have cardiac output that cannot be detected clinically"
          }
        ],
        "closeCall": "1.15 never mentions cold, so this is not a differential it names (principle 4); drafted as a gap link (principle 3, RL-AE) for rare, high-stakes care (principle 2), with the distinction in 11.4's own words. 11.4 leaves 1.15 out, which is the direction principle at work"
      }
    ],
    "medicines": [],
    "notes": [
      "1.15 gives no medicine, so it has no medicines row and no lines",
      "1.15 is mostly reference (RL-J), so its list is short: the two contrasts that keep a wrong verification from happening"
    ],
    "leftOut": [
      {
        "to": "cpg-1-14",
        "why": "An expected death at home is 1.15's \"not unexpected\" path, but 1.15 holds it and 1.14's care is over by then",
        "closeCall": true
      },
      {
        "to": "cpg-4-22",
        "why": "Has its own start and stop rules after trauma; the futility contrast is carried by the 3.14 tile"
      },
      {
        "to": "cpg-1-13",
        "why": "1.15 never mentions directives; carried by the 3.14 tile"
      },
      {
        "to": "cpg-3-12",
        "why": "Slow broad complexes at the second examination: 1.15 holds the rule (wait for asystole)"
      },
      {
        "to": "cpg-7-3",
        "why": "1.15 holds its own rule for an infant's pulse (brachial)"
      },
      {
        "to": "cpg-1-10",
        "why": "Status zero is dead; a label only"
      },
      {
        "to": "cpg-10-3",
        "why": "Suicide appears only as a reason to report to the Coroner"
      },
      {
        "to": "cpg-1-7",
        "why": "General; 1.15 holds its own documentation"
      }
    ],
    "cutFirst": [
      "cpg-11-4"
    ]
  },
  "cpg-1-17": {
    "batch": 14,
    "tiles": [
      {
        "to": "cpg-1-26",
        "label": "used-together",
        "reason": "1.17 never names it: 1.26 makes the EWS an extra vital sign, scored from these for status two and three patients",
        "words": [
          {
            "in": "cpg-1-26",
            "text": "The EWS should be considered as an additional vital sign"
          },
          {
            "in": "cpg-1-26",
            "text": "An EWS should be recorded for patients who are status two or status three, and are having vital signs recorded"
          }
        ]
      },
      {
        "to": "cpg-1-10",
        "label": "used-together",
        "reason": "Status sets how often: every 10-15 minutes at status one or two, 20-30 at three; 1.10 sets the status, partly from vital signs",
        "words": [
          {
            "in": "cpg-1-17",
            "text": "Vital signs should usually be recorded every 10-15 minutes for a patient that is status one or status two"
          },
          {
            "in": "cpg-1-17",
            "text": "every 20-30 minutes for a patient that is status three"
          },
          {
            "in": "cpg-1-10",
            "text": "Allocated to a patient after considering the nature of the illness or injuries, the vital signs and the potential threat to life"
          }
        ]
      },
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "1.17 gives no normal ranges; look up a child's heart rate, respiratory rate and systolic BP by age in 7.2's paediatric vital signs table",
        "words": [
          {
            "in": "cpg-7-2",
            "text": "Paediatric vital signs"
          },
          {
            "in": "cpg-1-17",
            "text": "Interaction and activity, particularly in small children"
          }
        ],
        "closeCall": "Principle 2 links a reference table this guideline sends you to, and 1.17 does not send you there; drafted as a gap link (principle 3, RL-AE), because a child's vital signs cannot be judged abnormal without it"
      },
      {
        "to": "cpg-5-3",
        "label": "used-together",
        "reason": "Glucose is checked to rule out hypoglycaemia (diabetes, altered consciousness, seizure, stroke, poisoning); 5.3 treats below 3.5 mmol/litre",
        "words": [
          {
            "in": "cpg-1-17",
            "text": "It should be recorded to rule out hypoglycaemia or hyperglycaemia"
          },
          {
            "in": "cpg-5-3",
            "text": "This guideline is for patients with a blood glucose concentration less than 3.5 mmol/litre"
          }
        ]
      },
      {
        "to": "cpg-11-3",
        "label": "used-together",
        "reason": "Above 40°C is potentially life-threatening; 11.3 cools fever from sepsis or poisoning above 40°C, and calls hyperthermia distinct from fever",
        "words": [
          {
            "in": "cpg-1-17",
            "text": "A temperature greater than 40°C is potentially life-threatening"
          },
          {
            "in": "cpg-11-3",
            "text": "utilise the cooling principles within this guideline if their temperature is greater than 40°C"
          },
          {
            "in": "cpg-11-3",
            "text": "Hyperthermia is distinct from fever"
          },
          {
            "in": "cpg-1-17",
            "text": "Hyperthermia is most commonly due to infection"
          }
        ],
        "closeCall": "1.17 never mentions cooling; Used together for cooling above 40°C (a gap link, principle 3). It is also a contrast of terms (1.17 calls a raised temperature from infection hyperthermia; 11.3 separates the two), so it could be Can look like this"
      }
    ],
    "medicines": [],
    "notes": [
      "1.17 gives no medicine, so it has no medicines row and no lines",
      "1.17 is an assessment hub named by many guidelines (as an example of time-critical care, a prerequisite for GTN and so on); its tiles are where its own rules lead: the score built from the signs, the status that times them, the normal values for a child, and the two signs it gives a threshold for (glucose, temperature)"
    ],
    "leftOut": [
      {
        "to": "cpg-1-6",
        "why": "Its non-transport checklist needs \"no unexplained abnormal vital signs\", but 1.17 holds its own non-transport rules (a set of vital signs, a temperature, 40°C and 35°C) (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-1-16",
        "why": "1.17 says SpO₂ measures oxygenation, not ventilation; 1.16 holds the targets, but 1.17 never gives oxygen",
        "closeCall": true
      },
      {
        "to": "cpg-3-7",
        "why": "Uses capillary refill and pulse pressure to grade compromise; 1.17 explains the signs and 3.7 left 1.17 out the other way",
        "closeCall": true
      },
      {
        "to": "cpg-11-4",
        "why": "A temperature below 35°C is read here as a sign of low cardiac output, not environmental exposure; 1.17 holds the transport rule"
      },
      {
        "to": "cpg-5-2",
        "why": "Glucose rules out hyperglycaemia too, but 5.3 carries the commoner, faster threat; 5.2 holds its own threshold"
      },
      {
        "to": "cpg-6-10",
        "why": "1.17's temperature rules for non-transport stand alone; 6.10 holds its own flags"
      },
      {
        "to": "cpg-1-14",
        "why": "1.17 holds the rule (vital signs are not a prerequisite in the last days of life)"
      },
      {
        "to": "cpg-12-12",
        "why": "Only an example of a time-critical problem"
      },
      {
        "to": "cpg-7-1",
        "why": "Repeats 1.17's tympanic thermometer point and holds no normal values; its assessment triangle is linked from 1.10"
      },
      {
        "to": "cpg-9-6",
        "why": "1.17 holds the ETCO₂ rule for an intubated patient"
      }
    ],
    "cutFirst": [
      "cpg-11-3",
      "cpg-5-3"
    ]
  },
  "cpg-1-26": {
    "batch": 14,
    "tiles": [
      {
        "to": "cpg-1-17",
        "label": "used-together",
        "reason": "The EWS is scored from vital signs; 1.17 holds the minimum set, temperature included, and how they mislead (a beta blocker hides tachycardia)",
        "words": [
          {
            "in": "cpg-1-26",
            "text": "The EWS should be considered as an additional vital sign"
          },
          {
            "in": "cpg-1-17",
            "text": "A set of vital signs should include as a minimum: respiratory rate, heart rate, blood pressure, capillary refill time, SpO₂, GCS and temperature"
          },
          {
            "in": "cpg-1-17",
            "text": "tachycardia may not be present if the patient is taking a beta blocker"
          }
        ]
      },
      {
        "to": "cpg-1-10",
        "label": "used-together",
        "reason": "A worsening EWS prompts a status code review, but they can disagree: a STEMI may score low and is still status one",
        "words": [
          {
            "in": "cpg-1-26",
            "text": "A deterioration in the EWS should prompt a review of the"
          },
          {
            "in": "cpg-1-26",
            "text": "With an immediate threat to life from STEMI may have a low EWS"
          },
          {
            "in": "cpg-1-10",
            "text": "ST elevation myocardial infarction"
          }
        ]
      },
      {
        "to": "cpg-1-6",
        "label": "can-look-like-this",
        "reason": "Aged residential care's DEWS uses the same colours, but no DEWS threshold mandates anything; an EWS of 5 or more reviews non-transport",
        "words": [
          {
            "in": "cpg-1-6",
            "text": "being progressively introduced into aged residential care facilities"
          },
          {
            "in": "cpg-1-6",
            "text": "There is no threshold at which a specific DEWS mandates treatment or transport"
          },
          {
            "in": "cpg-1-26",
            "text": "An EWS greater than or equal to five, or any vital sign in the red or blue zone, must trigger a review of the non-transport decision"
          }
        ],
        "closeCall": "1.26 never names the DEWS; drafted as a contrast because the two scores share colours and purpose but differ in their rules (principle 4). 1.6's non-transport checklist also holds the EWS rule, so it could be Used together instead"
      }
    ],
    "medicines": [],
    "notes": [
      "1.26 gives no medicine (\"supplemental O₂ required\" is scored, not given), so it has no medicines row and no lines"
    ],
    "leftOut": [
      {
        "to": "cpg-2-9",
        "why": "Grades bronchiolitis by EWS zone; the link belongs on 2.9's list"
      },
      {
        "to": "cpg-8-3",
        "why": "1.26 has a maternity version, but 8.3 never names the EWS"
      },
      {
        "to": "cpg-7-2",
        "why": "1.26 holds its own paediatric tables"
      },
      {
        "to": "cpg-3-3",
        "why": "STEMI is only an example of a low EWS with a threat to life; carried by the 1.10 tile"
      },
      {
        "to": "cpg-3-9",
        "why": "SVT is only an example of a high EWS without a threat to life"
      },
      {
        "to": "cpg-1-14",
        "why": "An example of when an EWS is not needed; 1.26 holds the rule"
      },
      {
        "to": "cpg-4-2",
        "why": "As 1.14"
      },
      {
        "to": "cpg-12-8",
        "why": "As 1.14"
      },
      {
        "to": "cpg-1-9",
        "why": "1.26 holds its own handover rule (the EWS and its trend)"
      },
      {
        "to": "cpg-1-7",
        "why": "General"
      }
    ],
    "cutFirst": [
      "cpg-1-6"
    ]
  },
  "cpg-1-10": {
    "batch": 14,
    "tiles": [
      {
        "to": "cpg-3-7",
        "label": "used-together",
        "reason": "1.10 codes a dysrhythmia by its compromise grade; 3.7 defines the grades and checks them against how the patient looks",
        "words": [
          {
            "in": "cpg-1-10",
            "text": "Dysrhythmia causing severe cardiovascular compromise"
          },
          {
            "in": "cpg-3-7",
            "text": "If the patient 'looks status one' the patient is usually severely compromised"
          }
        ]
      },
      {
        "to": "cpg-7-1",
        "label": "used-together",
        "reason": "Age does not change the code; for a child, 7.1's assessment triangle: two abnormal segments likely status two, three likely status one",
        "words": [
          {
            "in": "cpg-1-10",
            "text": "the physical environment (for example, trapped or not trapped) or the patient's age"
          },
          {
            "in": "cpg-7-1",
            "text": "If two segments of the PAT are abnormal, the child is seriously ill or injured and is likely to be status two"
          },
          {
            "in": "cpg-7-1",
            "text": "If three segments of the PAT are abnormal, the child is severely ill or injured and is likely to be status one"
          }
        ],
        "closeCall": "1.10 never mentions children or the PAT; drafted as a gap link (principle 3, RL-AE), because assigning a child's status is where 1.10's examples help least"
      },
      {
        "to": "cpg-1-11",
        "label": "used-together",
        "reason": "1.11 triages a major incident with these codes and wristbands; a patient almost certain to die may be red, yet wait",
        "words": [
          {
            "in": "cpg-1-11",
            "text": "Perform primary (or initial) triage using status codes"
          },
          {
            "in": "cpg-1-11",
            "text": "Patients considered almost certain to die may initially be triaged as red"
          },
          {
            "in": "cpg-1-10",
            "text": "Triage tag colour"
          }
        ]
      },
      {
        "to": "cpg-1-26",
        "label": "used-together",
        "reason": "1.26 scores status two and three patients; a worsening EWS prompts a status review, but a STEMI may score low",
        "words": [
          {
            "in": "cpg-1-26",
            "text": "An EWS should be recorded for patients who are status two or status three"
          },
          {
            "in": "cpg-1-26",
            "text": "A deterioration in the EWS should prompt a review of the"
          },
          {
            "in": "cpg-1-26",
            "text": "With an immediate threat to life from STEMI may have a low EWS"
          }
        ]
      },
      {
        "to": "cpg-1-17",
        "label": "used-together",
        "reason": "The status sets how often 1.17 records vital signs: every 10-15 minutes at status one or two, 20-30 at three",
        "words": [
          {
            "in": "cpg-1-17",
            "text": "Vital signs should usually be recorded every 10-15 minutes for a patient that is status one or status two"
          },
          {
            "in": "cpg-1-17",
            "text": "every 20-30 minutes for a patient that is status three"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "1.10 gives no medicine, so it has no medicines row and no lines",
      "1.10 is a hub of examples naming many guidelines (stridor, STEMI, ischaemia, fractures, TIA, fever, headache). Examples alone do not earn tiles (principle 1); the tiles are the guidelines that use the codes themselves (3.7, 7.1, 1.11, 1.26, 1.17). 3.7 sends you here too; it stays because 1.10 names its grades"
    ],
    "leftOut": [
      {
        "to": "cpg-8-3",
        "why": "Uses status one or two for the destination; 1.10 holds its own pregnancy rule"
      },
      {
        "to": "cpg-3-2",
        "why": "Nitrate response moves ischaemia between status two and three, but it is one example among many (principle 1)",
        "closeCall": true
      },
      {
        "to": "cpg-4-2",
        "why": "Uses status one or two only for children in the Auckland area"
      },
      {
        "to": "cpg-3-3",
        "why": "STEMI is an example only"
      },
      {
        "to": "cpg-2-6",
        "why": "Stridor grades are examples only"
      },
      {
        "to": "cpg-1-15",
        "why": "Status zero is dead; a label only"
      },
      {
        "to": "cpg-13-8",
        "why": "An example only, as are 12.7, 6.10 and 13.6"
      }
    ],
    "cutFirst": [
      "cpg-1-17",
      "cpg-1-26"
    ]
  },
  "cpg-1-20": {
    "batch": 14,
    "tiles": [
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "1.20 may act without consent at medium to high risk; 1.4: a patient with capacity may decline transport even at serious risk, but not a notification the law requires",
        "words": [
          {
            "in": "cpg-1-20",
            "text": "Consider taking actions without the patient's consent if"
          },
          {
            "in": "cpg-1-4",
            "text": "the patient may decline recommendations for treatment and/or transport, even if doing so risks serious harm, including death"
          },
          {
            "in": "cpg-1-4",
            "text": "In situations required by law, notification to an appropriate agency must occur and the patient cannot decline this"
          }
        ],
        "closeCall": "1.4 sends you here, and principle 3 gives no link back to a guideline that only sends you here; drafted because 1.20 never says whether a patient with capacity can decline transport to a place of safety, and only 1.4 does"
      },
      {
        "to": "cpg-10-6",
        "label": "similar",
        "reason": "Same shape: risk graded low to high, a plan to keep the person safe, a place of safety; consent needed at low risk, not for a high-risk referral",
        "words": [
          {
            "in": "cpg-1-20",
            "text": "Transport the patient to a place of safety"
          },
          {
            "in": "cpg-10-6",
            "text": "Consider transport to a place of safety if a safety plan cannot be implemented"
          },
          {
            "in": "cpg-10-6",
            "text": "Refer the patient via phone to a mental health crisis team. The patient cannot decline this referral, even if they have capacity"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "1.20 gives no medicine, so it has no medicines row and no lines",
      "1.20 stands largely alone: its agencies, reports and documentation are all in its own text, so its list is short"
    ],
    "leftOut": [
      {
        "to": "cpg-1-24",
        "why": "Same words as 1.4 on capacity and notification"
      },
      {
        "to": "cpg-6-10",
        "why": "Sends concern about neglect or non-accidental injury here; the link belongs on 6.10's list"
      },
      {
        "to": "cpg-10-3",
        "why": "Has a safety plan too, but is not graded by risk; 10.6 is the closer Similar (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-13-3",
        "why": "A falls prevention referral with consent, but 1.20 says general social issues without risk of harm are not vulnerability"
      },
      {
        "to": "cpg-4-4",
        "why": "Burning is only an example of abuse"
      },
      {
        "to": "cpg-5-5",
        "why": "Poisoning is only an example of abuse"
      },
      {
        "to": "cpg-12-9",
        "why": "Holds nothing on elder abuse or neglect"
      },
      {
        "to": "cpg-1-7",
        "why": "General; 1.20 holds its own documentation"
      }
    ],
    "cutFirst": [
      "cpg-1-4"
    ]
  },
  "cpg-1-1": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-1-3",
        "label": "used-together",
        "reason": "1.1's list is the limit; only 1.3 says when you may go beyond it, such as a Paramedic giving ketamine for dissociation, not 1.1's 'analgesia only'",
        "words": [
          {
            "in": "cpg-1-1",
            "text": "Each practice level has an associated list of authorised medicines and interventions"
          },
          {
            "in": "cpg-1-1",
            "text": "Ketamine IM, IV and PO (analgesia only)"
          },
          {
            "in": "cpg-1-3",
            "text": "a Paramedic is administering ketamine for dissociation"
          },
          {
            "in": "cpg-1-3",
            "text": "When instructed to do so as a result of seeking clinical advice"
          }
        ],
        "closeCall": "1.3 sends you to 1.1, so principle 3 would leave the link on 1.3's list only; drafted as a gap link (RL-AE) because the exceptions to 1.1's list are only in 1.3"
      }
    ],
    "medicines": [],
    "notes": [
      "1.1 authorises medicines by practice level but gives none (no indication or dose), so the medicines row is empty (close call: the other option is every medicine in its table, about 60 chips, which would repeat the table)",
      "Each medicine page has its own \"Authorised practice levels\", including First Responders, whom 1.1 does not list (14.16 Glucose Gel: ATP is not required); a medicine page is not a tile, so this is left to the pages",
      "One tile: 1.1 is a general guideline (principle 1) and a reference table; the only guideline it cannot be studied without is 1.3"
    ],
    "leftOut": [
      {
        "to": "cpg-1-2",
        "why": "General (principle 1); its standing orders and ECPs' additional CPGs overlap 1.1's ATP paragraphs, but 1.1 never sends you there",
        "closeCall": true
      },
      {
        "to": "cpg-1-12",
        "why": "Its Skill criterion requests the skills needed and leaves dispatch to choose who brings them; 1.1 holds no backup rules"
      },
      {
        "to": "cpg-1-27",
        "why": "1.1 limits Paramedics' ketamine to analgesia, but 1.27 states no practice levels (14.23 does); the 1.3 tile carries the example"
      }
    ],
    "cutFirst": []
  },
  "cpg-1-2": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-7-2",
        "label": "used-together",
        "reason": "1.2's doses are for adults and children rounded to 50 kg or more; for 40 kg or less, 7.2's tables by weight rounded up",
        "words": [
          {
            "in": "cpg-1-2",
            "text": "all medicine doses and fluid volumes in these CPGs are for adults, and children whose weight has been rounded to 50 kg or more"
          },
          {
            "in": "cpg-7-2",
            "text": "They are based on rounding the child's weight up to 5, 10, 20, 30 or 40 kg"
          }
        ]
      },
      {
        "to": "cpg-8-6",
        "label": "used-together",
        "reason": "1.2 sends a newborn's restraint there: never in an adult's arms, but 8.6 allows skin to skin on the mother's chest under the stretcher belts",
        "words": [
          {
            "in": "cpg-1-2",
            "text": "See the 'normal birth' guideline for additional guidance on the restraint of a newborn baby"
          },
          {
            "in": "cpg-1-2",
            "text": "Children must not be transported in the arms of an adult"
          },
          {
            "in": "cpg-8-6",
            "text": "The baby may be transported on the mother's chest, skin to skin"
          },
          {
            "in": "cpg-8-6",
            "text": "with all stretcher seat belts over the blanket"
          }
        ]
      },
      {
        "to": "cpg-1-3",
        "label": "used-together",
        "reason": "1.2's ISBAR call may ask permission; 1.3 says when treatment beyond your practice level's list needs it",
        "words": [
          {
            "in": "cpg-1-2",
            "text": "I am calling for permission to administer adrenaline IM"
          },
          {
            "in": "cpg-1-3",
            "text": "When instructed to do so as a result of seeking clinical advice"
          }
        ],
        "closeCall": "1.2 never names 1.3; drafted as a gap link (RL-AE) because 1.2's own example is a call for permission, which only 1.3 explains"
      },
      {
        "to": "cpg-1-9",
        "label": "similar",
        "reason": "Another structured report: ISBAR to seek advice from someone not at the scene; IMIST AMBO to hand over in person, in 30-60 seconds",
        "words": [
          {
            "in": "cpg-1-2",
            "text": "When seeking clinical advice, use ISBAR"
          },
          {
            "in": "cpg-1-9",
            "text": "Use the IMIST AMBO acronym when handing over a patient to another healthcare provider"
          },
          {
            "in": "cpg-1-9",
            "text": "Aim to deliver the handover in 30-60 seconds"
          }
        ],
        "closeCall": "Similar needs a shared process (principle 5): both are structured verbal reports to another clinician, easily mixed up. 1.23's radio notification and 1.12's RAS are the same kind; one is kept"
      }
    ],
    "medicines": [],
    "notes": [
      "1.2 gives no medicine. Its tiles are the two guidelines it sends you to (7.2, 8.6), the guideline that explains its call for permission (1.3) and one structured-report comparison (1.9)"
    ],
    "leftOut": [
      {
        "to": "cpg-1-1",
        "why": "General (principle 1); 1.2 names ATP only in who gives clinical advice"
      },
      {
        "to": "cpg-1-7",
        "why": "General (principle 1); 1.2's documentation rule (record the advice and who gave it) is its own"
      },
      {
        "to": "cpg-1-23",
        "why": "Another structured call (radio notification); 1.9 is the closer Similar (principle 1)",
        "closeCall": true
      },
      {
        "to": "cpg-1-12",
        "why": "As 1.23 (RAS radio request to the Air Desk)"
      },
      {
        "to": "cpg-3-14",
        "why": "CPR en route is the clearest \"vital treatment\" without restraint, but 3.14 holds its own rule (unrestrained personnel are at risk; rarely transport with CPR), principle 3",
        "closeCall": true
      },
      {
        "to": "cpg-12-10",
        "why": "1.2 names morbid obesity as when a stretcher restraint may fail; 12.10 repeats \"restrain as per normal\" and modified driving, which 1.2 holds (principle 3)"
      },
      {
        "to": "cpg-2-7",
        "why": "Applies 1.2's rule (an approved restraint, not a parent's arms) to croup; the link belongs on 2.7's list"
      },
      {
        "to": "cpg-1-6",
        "why": "Sends you to seek clinical advice, which 1.2 holds; 1.2 never mentions it (principle 3)"
      },
      {
        "to": "cpg-4-2",
        "why": "Repeats the Auckland under-15 Starship rule for trauma; 1.2 holds the general rule"
      }
    ],
    "cutFirst": [
      "cpg-1-9",
      "cpg-8-6"
    ]
  },
  "cpg-1-3": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-1-1",
        "label": "used-together",
        "reason": "1.3 sends you there for each level's list; its example, a Paramedic giving ketamine for dissociation, is outside 1.1's 'analgesia only'",
        "words": [
          {
            "in": "cpg-1-3",
            "text": "authorised list associated with their practice level, as per CPG EAS 1.1"
          },
          {
            "in": "cpg-1-3",
            "text": "a Paramedic is administering ketamine for dissociation"
          },
          {
            "in": "cpg-1-1",
            "text": "Ketamine IM, IV and PO (analgesia only)"
          }
        ]
      },
      {
        "to": "cpg-1-2",
        "label": "used-together",
        "reason": "1.3's permission comes from seeking clinical advice; 1.2 says whom to call, with ISBAR, and to record who advised",
        "words": [
          {
            "in": "cpg-1-3",
            "text": "When instructed to do so as a result of seeking clinical advice"
          },
          {
            "in": "cpg-1-2",
            "text": "When seeking clinical advice, use ISBAR"
          },
          {
            "in": "cpg-1-2",
            "text": "The advice and the name of the person providing it must be recorded"
          }
        ],
        "closeCall": "1.2 is a general guideline (principle 1) and 1.3 does not name it, but every exception in 1.3 that starts with clinical advice relies on 1.2's section; drafted as sent for something specific"
      },
      {
        "to": "cpg-1-8",
        "label": "used-together",
        "reason": "1.3 lets you follow instructions from doctors or nurses on scene; 1.8 lets them use your kit only if they follow good practice, and records their name",
        "words": [
          {
            "in": "cpg-1-3",
            "text": "an EMT is administering adrenaline following the instructions of a PRIME responder on scene"
          },
          {
            "in": "cpg-1-8",
            "text": "including allowing access to medicines and/or equipment"
          },
          {
            "in": "cpg-1-8",
            "text": "Appear to be following good clinical practice"
          },
          {
            "in": "cpg-1-8",
            "text": "The name of other healthcare personnel treating the patient must be recorded on the PRF"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "used-together",
        "reason": "1.3's example: anyone gives pre-supplied last-days medicines if indicated, with clear written instructions; 1.14 follows the care plan",
        "words": [
          {
            "in": "cpg-1-3",
            "text": "for example a patient with a last days of life care plan"
          },
          {
            "in": "cpg-1-3",
            "text": "There are clear written instructions"
          },
          {
            "in": "cpg-1-14",
            "text": "Locate and follow the patient's advance care plan if this is available"
          }
        ],
        "closeCall": "1.14 never mentions pre-supplied medicines; the link rests on 1.3's own example and 1.14's care plan"
      }
    ],
    "medicines": [],
    "notes": [
      "1.3's medicines (insulin, midazolam, ketamine, adrenaline, antibiotics) are examples of treatment outside a list, not medicines it gives, so the row is empty"
    ],
    "leftOut": [
      {
        "to": "cpg-1-5",
        "why": "1.5 also says a student's involvement must be explained and may be declined; 1.3 holds the same rule for supervision (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-1-13",
        "why": "Its \"must comply ... provided that they are clear\" is about declining treatment; 1.3's care-plan rule is about giving it, and 1.14 is the case 1.3 names",
        "closeCall": true
      },
      {
        "to": "cpg-6-3",
        "why": "Named only as an example of immediately life-saving treatment (antibiotics); 6.3's care is unchanged (principle 1)"
      },
      {
        "to": "cpg-4-18",
        "why": "As 6.3 (chest decompression)"
      },
      {
        "to": "cpg-1-7",
        "why": "General (principle 1); 1.3 holds its own audit rule"
      },
      {
        "to": "cpg-1-4",
        "why": "\"If they have capacity\" only, for a student's consent"
      }
    ],
    "cutFirst": [
      "cpg-1-14",
      "cpg-1-8"
    ]
  },
  "cpg-1-6": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "1.6 sends you there: explain, then after 2-3 minutes ask them to explain back; without all four abilities there is no capacity",
        "words": [
          {
            "in": "cpg-1-6",
            "text": "Fully assess the patient's capacity to provide informed consent"
          },
          {
            "in": "cpg-1-4",
            "text": "After 2-3 minutes, ask them to explain back to you their clinical condition"
          },
          {
            "in": "cpg-1-4",
            "text": "The patient does not have capacity if they clearly do not meet all of the above criteria"
          }
        ]
      },
      {
        "to": "cpg-1-24",
        "label": "used-together",
        "reason": "1.6 sends you there to insist; 1.24 holds who may consent for the patient (parent, active EPOA, welfare guardian) and the TENR tool for resistance",
        "words": [
          {
            "in": "cpg-1-6",
            "text": "Insist on treatment and/or transport if it is clearly in the best interest of a patient who does not have capacity"
          },
          {
            "in": "cpg-1-24",
            "text": "Holds an active enduring power of attorney (EPOA) for personal care and welfare"
          },
          {
            "in": "cpg-1-24",
            "text": "Assess and manage the risks using the TENR tool"
          }
        ]
      },
      {
        "to": "cpg-1-26",
        "label": "used-together",
        "reason": "The non-transport checklist considers the EWS; at 5 or more, or a red or blue vital sign, 1.26 requires the rationale documented",
        "words": [
          {
            "in": "cpg-1-6",
            "text": "The EWS has been considered if EWS greater than or equal to five, or there is a vital sign in the red or blue zone"
          },
          {
            "in": "cpg-1-26",
            "text": "clear documentation on the clinical rationale is required if non-transport remains the outcome"
          }
        ]
      },
      {
        "to": "cpg-1-17",
        "label": "used-together",
        "reason": "Before non-transport, 1.17 adds: vital signs if more than minor injury, a temperature in any non-trauma condition, and over 40°C means transport",
        "words": [
          {
            "in": "cpg-1-6",
            "text": "There are no unexplained abnormal vital signs"
          },
          {
            "in": "cpg-1-17",
            "text": "a set of vital signs must be recorded before making a recommendation that transport to a medical facility is not required"
          },
          {
            "in": "cpg-1-17",
            "text": "A temperature must be recorded if the patient has a clinical condition that does not involve trauma"
          },
          {
            "in": "cpg-1-17",
            "text": "A temperature greater than 40°C is potentially life-threatening"
          }
        ],
        "closeCall": "1.6 never names 1.17; drafted as a gap link (RL-AE) because 1.17's non-transport rules are not in 1.6's checklist"
      }
    ],
    "medicines": [],
    "notes": [
      "1.6 gives no medicine. Its tiles are the two guidelines it sends you to (1.4, 1.24), the EWS its checklist names, and 1.17's non-transport rules",
      "1.6's DEWS (aged residential care) is a different scale from 1.26's EWS (DEWS 1-9 \"may have a serious condition\", EWS 1-5); the reviewer may want that difference in the 1.26 reason instead of the documentation rule"
    ],
    "leftOut": [
      {
        "to": "cpg-1-5",
        "why": "1.6 states the informed-consent duty itself; 1.5 adds a translator and documenting a declined consent (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-1-7",
        "why": "General (principle 1); 1.6 states its own \"fully document\""
      },
      {
        "to": "cpg-1-2",
        "why": "General (principle 1); \"seek clinical advice\" is a passing send"
      },
      {
        "to": "cpg-1-22",
        "why": "Fit to sit follows a decision to take the patient to ED, but neither guideline names the other",
        "closeCall": true
      },
      {
        "to": "cpg-1-12",
        "why": "1.6's mode of transport is ambulance or alternative transport; helicopter criteria are 1.12's own"
      },
      {
        "to": "cpg-1-13",
        "why": "Named only as information to consider with the DEWS"
      },
      {
        "to": "cpg-1-20",
        "why": "1.6 names social factors only; the notification duty is in 1.4 and 1.24"
      },
      {
        "to": "cpg-1-14",
        "why": "Has its own non-transport plan in the last days of life"
      }
    ],
    "cutFirst": [
      "cpg-1-17",
      "cpg-1-24"
    ]
  },
  "cpg-1-7": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-1-6",
        "label": "used-together",
        "reason": "Documentation matters most when a patient is not transported; 1.6's non-transport checklist is what it must show was done",
        "words": [
          {
            "in": "cpg-1-7",
            "text": "Comprehensive documentation is particularly important when a patient is not transported"
          },
          {
            "in": "cpg-1-6",
            "text": "Appropriate documentation is completed"
          }
        ]
      },
      {
        "to": "cpg-1-4",
        "label": "used-together",
        "reason": "When a patient declines, 1.4 says document their capacity: the four abilities, with example wording",
        "words": [
          {
            "in": "cpg-1-4",
            "text": "Document the patient's ability to demonstrate they can"
          },
          {
            "in": "cpg-1-4",
            "text": "When asked to describe their understanding, the patient was able to describe the information we had provided"
          },
          {
            "in": "cpg-1-7",
            "text": "A third party should be able to read the documentation and understand what happened and why"
          }
        ]
      },
      {
        "to": "cpg-1-5",
        "label": "used-together",
        "reason": "Consent need not be routinely documented, but a patient declining information or consent must be",
        "words": [
          {
            "in": "cpg-1-5",
            "text": "Personnel are not required to routinely document that informed consent was obtained"
          },
          {
            "in": "cpg-1-5",
            "text": "personnel must document when a patient declines to accept information or to give consent"
          }
        ]
      },
      {
        "to": "cpg-1-17",
        "label": "used-together",
        "reason": "1.7 sends you there for the set: respiratory rate, heart rate, BP, capillary refill, SpO₂, GCS and temperature; if any is not recorded, why",
        "words": [
          {
            "in": "cpg-1-7",
            "text": "At least one set of 'vital signs'"
          },
          {
            "in": "cpg-1-17",
            "text": "A set of vital signs should include as a minimum: respiratory rate, heart rate, blood pressure, capillary refill time, SpO₂, GCS and temperature"
          },
          {
            "in": "cpg-1-17",
            "text": "When vital signs are not recorded (or are unable to be recorded), the reason for this must be documented on the PRF"
          }
        ]
      },
      {
        "to": "cpg-1-26",
        "label": "used-together",
        "reason": "1.7's 'if applicable': 1.26 records an EWS for status two or three, preferably in the PRF's vital signs section",
        "words": [
          {
            "in": "cpg-1-7",
            "text": "including an early warning score (if applicable)"
          },
          {
            "in": "cpg-1-26",
            "text": "An EWS should be recorded for patients who are status two or status three, and are having vital signs recorded"
          },
          {
            "in": "cpg-1-26",
            "text": "Record the EWS on the PRF, preferably in the vital signs section"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "1.7 is a general guideline that other guidelines lean on; its tiles are the guidelines holding documentation rules it lacks (gap links, RL-AE), led by non-transport and declined care, where a third party is most likely to read the PRF"
    ],
    "leftOut": [
      {
        "to": "cpg-1-3",
        "why": "Its audit rule (the PRF goes for audit when treatment is not described in the CPGs) belongs to 1.3's situations and is stated there",
        "closeCall": true
      },
      {
        "to": "cpg-1-2",
        "why": "Recording clinical advice and who gave it: a one-line rule held where the advice is sought",
        "closeCall": true
      },
      {
        "to": "cpg-1-8",
        "why": "As 1.2: recording other healthcare personnel's names, and declined poor practice"
      },
      {
        "to": "cpg-1-22",
        "why": "ED reads the ACS instead of a handover, so the documentation stands alone; but 1.7 holds that rule (a third party understands what happened), and 1.22 links 1.7 on its own list",
        "closeCall": true
      },
      {
        "to": "cpg-1-9",
        "why": "Handover is spoken; \"complete the PRF\" is a passing step"
      },
      {
        "to": "cpg-1-24",
        "why": "Overlaps 1.4; 1.4 holds the documentation of capacity"
      }
    ],
    "cutFirst": [
      "cpg-1-26",
      "cpg-1-5"
    ]
  },
  "cpg-1-8": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "used-together",
        "reason": "3.14's arrest checklist is 1.8's team check in use: team leader identified, roles allocated, defibrillator screen visible to the leader",
        "words": [
          {
            "in": "cpg-1-8",
            "text": "A team leader is identified"
          },
          {
            "in": "cpg-3-14",
            "text": "Establish a team leader and utilise the cardiac arrest checklist"
          },
          {
            "in": "cpg-3-14",
            "text": "Defibrillator screen visible to the team leader"
          }
        ],
        "closeCall": "1.8 never names 3.14; drafted because the commonest team resuscitation applies 1.8 by checklist (principle 1's test)"
      },
      {
        "to": "cpg-9-4",
        "label": "used-together",
        "reason": "1.8's PACE example is an RSI; 9.4 assigns its roles and ends the team briefing with 'any concerns before proceeding?'",
        "words": [
          {
            "in": "cpg-1-8",
            "text": "Below is an example of PACE used during an RSI"
          },
          {
            "in": "cpg-9-4",
            "text": "Roles assigned"
          },
          {
            "in": "cpg-9-4",
            "text": "Any concerns before proceeding?"
          }
        ]
      },
      {
        "to": "cpg-1-25",
        "label": "used-together",
        "reason": "After a critical case, 1.25's hot debrief reflects on 1.8's teamwork: communication, leadership, use of time and resources",
        "words": [
          {
            "in": "cpg-1-25",
            "text": "Hot debriefs should reflect on team performance, covering technical skills, decision-making, communication, leadership, and use of time and resources"
          }
        ]
      },
      {
        "to": "cpg-1-3",
        "label": "used-together",
        "reason": "1.8 lets healthcare personnel on scene use your kit if they follow good practice; 1.3 says when you may follow their instructions",
        "words": [
          {
            "in": "cpg-1-8",
            "text": "including allowing access to medicines and/or equipment"
          },
          {
            "in": "cpg-1-3",
            "text": "When instructed to do so by a registered medical or nursing practitioner involved in the patient's care"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "1.8 gives no medicine. Its tiles are where its principles are applied by checklist (3.14, 9.4), reviewed afterwards (1.25), and the rule for other clinicians at the scene (1.3)"
    ],
    "leftOut": [
      {
        "to": "cpg-7-3",
        "why": "Also clarifies the team leader (a lead maternity carer usually leads), echoing 1.8's \"not necessarily the highest practice level\"; the arrest and RSI checklists are stronger links",
        "closeCall": true
      },
      {
        "to": "cpg-1-11",
        "why": "Command roles at a major incident (Operations Manager, Triage Officer) share 1.8's tasking, but its process is triage, not teamwork (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-10-5",
        "why": "1.8's self check (controlled breathing) prepares for a scene; 10.5 supports wellness after it (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-9-3",
        "why": "PACE's example is an RSI, but 9.4 holds the team part"
      },
      {
        "to": "cpg-1-9",
        "why": "Names the team leader only as who to tell first"
      },
      {
        "to": "cpg-1-2",
        "why": "General (principle 1); \"seek clinical advice\" is a passing send"
      },
      {
        "to": "cpg-1-7",
        "why": "General (principle 1); 1.8's PRF rules (names, declined poor practice) are its own"
      }
    ],
    "cutFirst": [
      "cpg-1-3",
      "cpg-9-4"
    ]
  },
  "cpg-1-9": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-1-23",
        "label": "used-together",
        "reason": "The radio call comes first, about 30 seconds of what ED needs to prepare; detailed history waits for this handover",
        "words": [
          {
            "in": "cpg-1-23",
            "text": "It should usually take approximately 30 seconds"
          },
          {
            "in": "cpg-1-23",
            "text": "A description of additional detailed relevant history should wait for the verbal handover in hospital"
          }
        ]
      },
      {
        "to": "cpg-1-26",
        "label": "used-together",
        "reason": "1.9's T is treatment and trends; 1.26 puts the EWS and its trend in every handover",
        "words": [
          {
            "in": "cpg-1-9",
            "text": "Treatment provided and trends"
          },
          {
            "in": "cpg-1-26",
            "text": "The EWS, and the trend of any changes, should be included in the handover to other healthcare personnel"
          }
        ]
      },
      {
        "to": "cpg-1-22",
        "label": "similar",
        "reason": "Fit to sit hands over without speaking: ED reads your ACS from the advice sheet's handover code, so no clinical handover",
        "words": [
          {
            "in": "cpg-1-22",
            "text": "ED staff can access the patient's ACS and a clinical handover is not required"
          }
        ],
        "closeCall": "Similar needs a shared process (principle 5): both pass the patient to ED, one by voice, one by documentation; could be Used together"
      }
    ],
    "medicines": [],
    "leftOut": [
      {
        "to": "cpg-1-2",
        "why": "ISBAR is another structured report, but 1.2 is general (principle 1); the pair is on 1.2's list",
        "closeCall": true
      },
      {
        "to": "cpg-1-7",
        "why": "General (principle 1); \"complete the PRF\" is a passing step"
      },
      {
        "to": "cpg-1-8",
        "why": "Names the team leader only"
      },
      {
        "to": "cpg-12-6",
        "why": "Also hands over on the ambulance stretcher; 1.9 holds the rule (principle 3)"
      },
      {
        "to": "cpg-1-17",
        "why": "Its \"vital signs just prior to, or on arrival, at ED\" feeds the trend; the 1.26 tile carries trends"
      }
    ],
    "cutFirst": [
      "cpg-1-22"
    ]
  },
  "cpg-1-11": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-1-10",
        "label": "used-together",
        "reason": "Primary triage uses status codes; 1.10's examples say which injuries are status one, two, three or four",
        "words": [
          {
            "in": "cpg-1-11",
            "text": "Perform primary (or initial) triage using status codes"
          },
          {
            "in": "cpg-1-10",
            "text": "Allocated to a patient after considering the nature of the illness or injuries"
          },
          {
            "in": "cpg-1-10",
            "text": "Two or more fractures (including closed fractures) involving the shaft of the femur, the tibia or the humerus"
          }
        ]
      },
      {
        "to": "cpg-1-12",
        "label": "used-together",
        "reason": "1.12's Number criterion: tell the dispatcher how many need transport, and they arrange the resources, perhaps helicopters",
        "words": [
          {
            "in": "cpg-1-12",
            "text": "the number of patients at the scene exceeds the capacity of road resources"
          },
          {
            "in": "cpg-1-12",
            "text": "Personnel should inform the dispatcher of the number of patients requiring transport"
          },
          {
            "in": "cpg-1-11",
            "text": "Establish clear communication with the dispatcher through one single point"
          }
        ],
        "closeCall": "1.11 never names helicopters; drafted as a gap link (RL-AE) because 1.12's Number criterion is about a scene like this"
      },
      {
        "to": "cpg-5-4",
        "label": "used-together",
        "reason": "1.11's HAZMAT rule is stay clear and call FENZ; 5.4's hydrogen sulphide: don't enter, wait for breathing apparatus, no rescue attempt",
        "words": [
          {
            "in": "cpg-1-11",
            "text": "Stay clear of the area, upwind if possible"
          },
          {
            "in": "cpg-5-4",
            "text": "wait for FENZ or HAZMAT personnel with breathing apparatus"
          },
          {
            "in": "cpg-5-4",
            "text": "do not break windows or attempt rescue"
          }
        ],
        "closeCall": "HAZMAT is 1.11's additional information and hydrogen sulphide one rare cause, but both say do not approach, and rare, high-stakes care is kept (principle 2)"
      }
    ],
    "medicines": [],
    "notes": [
      "1.11 gives no medicine; its tiles are the triage scale it uses (1.10), how extra transport is requested (1.12) and the one guideline that applies its HAZMAT rule (5.4)"
    ],
    "leftOut": [
      {
        "to": "cpg-4-23",
        "why": "Primary triage compresses life-threatening bleeding; 4.23 adds the tourniquet, but 1.11 limits triage to compression and other people do it (principle 3)",
        "closeCall": true
      },
      {
        "to": "cpg-4-2",
        "why": "Destinations come from the transport coordinator, not from 4.2's criteria",
        "closeCall": true
      },
      {
        "to": "cpg-1-8",
        "why": "Team leadership in one crew; 1.11's command structure is its own (principle 5)"
      },
      {
        "to": "cpg-3-14",
        "why": "1.11 holds its own rule: CPR not usually performed"
      },
      {
        "to": "cpg-1-25",
        "why": "A debrief comes after the incident (principle 2)"
      },
      {
        "to": "cpg-1-15",
        "why": "Status zero is dead; verification comes after the action (principle 2)"
      },
      {
        "to": "cpg-1-23",
        "why": "The transport coordinator assigns destinations; 1.11 does not name radio notification"
      }
    ],
    "cutFirst": [
      "cpg-5-4"
    ]
  },
  "cpg-1-12": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-4-2",
        "label": "used-together",
        "reason": "1.12 sends you to each guideline's time saving; trauma's: over 15 minutes if immediately life-threatening, over 30 if not",
        "words": [
          {
            "in": "cpg-1-12",
            "text": "Guidance on the required time saving for specific clinical conditions is described within the additional information section of relevant guidelines"
          },
          {
            "in": "cpg-4-2",
            "text": "Transport by helicopter may be indicated if the patient has an immediately life-threatening problem"
          },
          {
            "in": "cpg-4-2",
            "text": "it will save more than 15 minutes compared with road transport"
          },
          {
            "in": "cpg-4-2",
            "text": "it will save more than 30 minutes compared with road transport"
          }
        ]
      },
      {
        "to": "cpg-12-6",
        "label": "used-together",
        "reason": "Stroke's own helicopter criteria: PASTA positive, clearly reaching a stroke hospital within four hours of onset, and saving over 30 minutes",
        "words": [
          {
            "in": "cpg-12-6",
            "text": "Transport by helicopter may be indicated if the patient is:"
          },
          {
            "in": "cpg-12-6",
            "text": "PASTA positive, and"
          },
          {
            "in": "cpg-12-6",
            "text": "It will save more than 30 minutes compared to road transport"
          },
          {
            "in": "cpg-12-6",
            "text": "The patient will clearly arrive in a stroke hospital within four hours from onset."
          }
        ]
      },
      {
        "to": "cpg-1-11",
        "label": "used-together",
        "reason": "Number: too many patients for road resources; at a major incident, 1.11 sends all dispatch contact through one point",
        "words": [
          {
            "in": "cpg-1-12",
            "text": "the number of patients at the scene exceeds the capacity of road resources"
          },
          {
            "in": "cpg-1-11",
            "text": "Establish clear communication with the dispatcher through one single point"
          }
        ]
      },
      {
        "to": "cpg-12-10",
        "label": "used-together",
        "reason": "A specific requirement for the request: 12.10 says air transport may be unsafe if morbidly obese, to discuss with the Air Desk",
        "words": [
          {
            "in": "cpg-1-12",
            "text": "Specific requirements"
          },
          {
            "in": "cpg-12-10",
            "text": "it may be unsafe for them to be transported by air and whenever feasible this should be discussed with Air Desk personnel when making the request"
          }
        ],
        "closeCall": "1.12 never mentions weight; a gap link (RL-AE) resting on one line of 12.10"
      }
    ],
    "medicines": [],
    "notes": [
      "About 35 guidelines have a \"Response and/or transport by helicopter\" section; 4.2 and 12.6 are kept as the commonest and clearest thresholds (15 or 30 minutes, with usual road times of 75, 90 or 100 minutes). The rest are left to their own lists (principle 1)"
    ],
    "leftOut": [
      {
        "to": "cpg-3-16",
        "why": "Also 15 minutes and usually 75 minutes of road, as trauma; 4.2 and 12.6 already show both thresholds",
        "closeCall": true
      },
      {
        "to": "cpg-3-14",
        "why": "\"It is uncommon for a helicopter to locate a patient within a timeframe that provides meaningful clinical benefit\" is a useful contrast, but 1.12 names no arrest",
        "closeCall": true
      },
      {
        "to": "cpg-1-23",
        "why": "Another structured radio call; 1.12 holds what its own must include (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-9-3",
        "why": "RSI is named only as an example of a specific requirement"
      },
      {
        "to": "cpg-1-1",
        "why": "General (principle 1); the Skill criterion asks for skills and leaves dispatch to choose who brings them"
      }
    ],
    "cutFirst": [
      "cpg-12-10",
      "cpg-1-11"
    ]
  },
  "cpg-1-22": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-1-7",
        "label": "used-together",
        "reason": "With no handover, ED learns only what you wrote; 1.7: a third party should understand what happened and why",
        "words": [
          {
            "in": "cpg-1-22",
            "text": "enables hospital personnel to access the paperwork we have written about your condition"
          },
          {
            "in": "cpg-1-7",
            "text": "A third party should be able to read the documentation and understand what happened and why"
          }
        ],
        "closeCall": "1.7 is general (principle 1) and 1.22 never names it, but fit to sit makes the PRF the only handover, so drafted as a gap link (RL-AE)"
      },
      {
        "to": "cpg-1-9",
        "label": "similar",
        "reason": "Both hand the patient to ED: 1.9 by IMIST AMBO in person, 1.22 by the ACS advice sheet's handover code instead",
        "words": [
          {
            "in": "cpg-1-9",
            "text": "Use the IMIST AMBO acronym when handing over a patient to another healthcare provider"
          },
          {
            "in": "cpg-1-22",
            "text": "ED staff can access the patient's ACS and a clinical handover is not required"
          }
        ],
        "closeCall": "Similar needs a shared process (principle 5): both pass the patient to ED, one by voice, one by documentation; could be Used together"
      }
    ],
    "medicines": [],
    "notes": [
      "1.22's text holds no criteria for who is fit to sit, only its purpose and the script for explaining it, so its list is short. If the CPG's criteria (perhaps a flowchart not in the text) name vital signs or the EWS, 1.17 or 1.26 may belong"
    ],
    "leftOut": [
      {
        "to": "cpg-1-6",
        "why": "1.6 decides whether and where to refer; fit to sit follows a decision to take the patient to ED, and neither names the other",
        "closeCall": true
      },
      {
        "to": "cpg-1-10",
        "why": "1.22's \"low acuity\" is not defined by status code"
      },
      {
        "to": "cpg-1-26",
        "why": "1.22 holds no criteria to link to an EWS"
      }
    ],
    "cutFirst": [
      "cpg-1-7"
    ]
  },
  "cpg-1-23": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-1-9",
        "label": "used-together",
        "reason": "The radio call is a 30-second summary so ED can prepare; detailed history waits for the 1.9 handover in hospital",
        "words": [
          {
            "in": "cpg-1-23",
            "text": "A description of additional detailed relevant history should wait for the verbal handover in hospital"
          },
          {
            "in": "cpg-1-9",
            "text": "Aim to deliver the handover in 30-60 seconds"
          }
        ]
      },
      {
        "to": "cpg-1-10",
        "label": "used-together",
        "reason": "The call opens with the status code; 1.10 says what makes a patient status one, two, three or four",
        "words": [
          {
            "in": "cpg-1-23",
            "text": "Patient is a status"
          },
          {
            "in": "cpg-1-10",
            "text": "A numerical estimate of the severity of a patient's clinical condition"
          }
        ]
      },
      {
        "to": "cpg-1-17",
        "label": "used-together",
        "reason": "Only abnormal vital signs are read out, the GCS with its motor score, which 1.17 calls the most important component",
        "words": [
          {
            "in": "cpg-1-23",
            "text": "Only abnormal vital signs should be described"
          },
          {
            "in": "cpg-1-23",
            "text": "describe the total GCS and the motor score"
          },
          {
            "in": "cpg-1-17",
            "text": "the motor score is the most important component of the GCS"
          }
        ]
      }
    ],
    "medicines": [],
    "leftOut": [
      {
        "to": "cpg-1-12",
        "why": "Another structured radio call (RAS to the Air Desk); the list stays on what this call contains (principle 5)",
        "closeCall": true
      },
      {
        "to": "cpg-1-26",
        "why": "The call gives abnormal vital signs, not the EWS"
      },
      {
        "to": "cpg-4-23",
        "why": "Notifies early and activates a critical haemorrhage pathway: it applies 1.23, so the link belongs on its list (principle 3)"
      },
      {
        "to": "cpg-12-6",
        "why": "Requires notification before arrival; it sends you here (principle 3)"
      },
      {
        "to": "cpg-1-2",
        "why": "General (principle 1); ISBAR is for clinical advice, and 1.23 says a detailed conversation goes by phone"
      }
    ],
    "cutFirst": [
      "cpg-1-17"
    ]
  },
  "cpg-1-25": {
    "batch": 15,
    "tiles": [
      {
        "to": "cpg-10-5",
        "label": "used-together",
        "reason": "1.25's psychological welfare step discusses support options; 10.5's MANERS follows up afterwards and at each shift's end",
        "words": [
          {
            "in": "cpg-1-25",
            "text": "Options of additional support, such as employee counselling services, peer support, or managerial support, should be discussed"
          },
          {
            "in": "cpg-10-5",
            "text": "Arrange a follow-up phone call or visit to check on how they are doing"
          },
          {
            "in": "cpg-10-5",
            "text": "Pause briefly at the end of each shift"
          }
        ]
      },
      {
        "to": "cpg-1-8",
        "label": "used-together",
        "reason": "The debrief reflects on team performance, which 1.8 sets out: leadership, closed-loop communication, use of resources",
        "words": [
          {
            "in": "cpg-1-25",
            "text": "Hot debriefs should reflect on team performance"
          },
          {
            "in": "cpg-1-8",
            "text": "Human factors, also known as crew resource management"
          },
          {
            "in": "cpg-1-8",
            "text": "Utilise closed loop communication"
          }
        ]
      }
    ],
    "medicines": [],
    "notes": [
      "1.25 gives no medicine. 10.5 links 1.25 on its own list (batch 12) with the same pairing"
    ],
    "leftOut": [
      {
        "to": "cpg-1-11",
        "why": "A major incident is a critical case, but 1.11 does not mention debriefing"
      },
      {
        "to": "cpg-10-1",
        "why": "About patients' mental health, not personnel's"
      }
    ],
    "cutFirst": [
      "cpg-1-8"
    ]
  },
  "cpg-14-2": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-9",
        "label": "indication",
        "reason": "SVT at 150/minute or more, aged 12 or over, not severely compromised, that fails to revert after two Valsalva manoeuvres",
        "words": [
          {
            "in": "cpg-14-2",
            "text": "Patients aged greater than or equal to 12 years with SVT and a ventricular rate greater than or equal to 150/minute"
          },
          {
            "in": "cpg-14-2",
            "text": "The patient is not severely compromised"
          },
          {
            "in": "cpg-14-2",
            "text": "The rhythm fails to revert following two Valsalva manoeuvres"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-3-12",
        "why": "Sick sinus syndrome and heart block are contraindications because adenosine may cause bradycardia; 3.12 names neither"
      },
      {
        "to": "cpg-3-10",
        "why": "Possibly fast atrial fibrillation in WPW is a caution, not a contraindication"
      },
      {
        "to": "cpg-2-1",
        "why": "Asthma is a caution, not a contraindication"
      }
    ]
  },
  "cpg-14-4": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "indication",
        "reason": "Cardiac arrest with VF or VT after three shocks. Contraindicated: torsades de pointes is present or has occurred",
        "words": [
          {
            "in": "cpg-14-4",
            "text": "Cardiac arrest with VF or VT after three shocks"
          },
          {
            "in": "cpg-14-4",
            "text": "If torsades de pointes is present or has occurred"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "indication",
        "reason": "Adults with sustained VT in the absence of cardiac arrest. Contraindicated: torsades de pointes is present or has occurred",
        "words": [
          {
            "in": "cpg-14-4",
            "text": "Adults with sustained VT in the absence of cardiac arrest"
          },
          {
            "in": "cpg-14-4",
            "text": "If torsades de pointes is present or has occurred"
          }
        ]
      },
      {
        "to": "cpg-3-10",
        "label": "indication",
        "reason": "Adults with moderate cardiovascular compromise as a result of atrial fibrillation, where the ventricular rate is predominantly greater than 130/minute and metoprolol PO is contraindicated",
        "words": [
          {
            "in": "cpg-14-4",
            "text": "Adults with moderate cardiovascular compromise as a result of atrial fibrillation, where the ventricular rate is predominantly greater than 130/minute and metoprolol PO is contraindicated"
          }
        ]
      },
      {
        "to": "cpg-3-19",
        "label": "indication",
        "reason": "Adults with moderate cardiovascular compromise as a result of atrial flutter, where the ventricular rate is predominantly greater than 130/minute",
        "words": [
          {
            "in": "cpg-14-4",
            "text": "Adults with moderate cardiovascular compromise as a result of atrial flutter, where the ventricular rate is predominantly greater than 130/minute"
          }
        ]
      },
      {
        "to": "cpg-5-5",
        "label": "contraindication",
        "reason": "VT secondary to cyclic antidepressant poisoning: it can severely worsen shock without resolving the rhythm",
        "words": [
          {
            "in": "cpg-14-4",
            "text": "VT secondary to cyclic antidepressant poisoning"
          },
          {
            "in": "cpg-14-4",
            "text": "can be associated with severe worsening of shock, without resolution of the rhythm"
          }
        ]
      }
    ]
  },
  "cpg-14-52": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-10",
        "label": "indication",
        "reason": "Adults with moderate cardiovascular compromise as a result of atrial fibrillation, where the ventricular rate is predominantly greater than 130/minute",
        "words": [
          {
            "in": "cpg-14-52",
            "text": "Adults with moderate cardiovascular compromise as a result of atrial fibrillation, where the ventricular rate is predominantly greater than 130/minute"
          }
        ]
      }
    ],
    "notes": [
      "Hypotension is a contraindication with no guideline of its own"
    ]
  },
  "cpg-14-7": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-12",
        "label": "indication",
        "reason": "Adults with bradycardia, particularly if the rhythm is narrow complex",
        "words": [
          {
            "in": "cpg-14-7",
            "text": "Adults with bradycardia, particularly if the rhythm is narrow complex"
          }
        ]
      },
      {
        "to": "cpg-5-7",
        "label": "indication",
        "reason": "Organophosphate poisoning",
        "words": [
          {
            "in": "cpg-14-7",
            "text": "Organophosphate poisoning"
          }
        ]
      }
    ]
  },
  "cpg-14-6": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-2",
        "label": "indication",
        "reason": "Myocardial ischaemia",
        "words": [
          {
            "in": "cpg-14-6",
            "text": "Myocardial ischaemia"
          }
        ]
      },
      {
        "to": "cpg-3-16",
        "label": "indication",
        "reason": "STEMI",
        "words": [
          {
            "in": "cpg-14-6",
            "text": "STEMI"
          }
        ]
      },
      {
        "to": "cpg-3-4",
        "label": "indication",
        "reason": "STEMI",
        "words": [
          {
            "in": "cpg-14-6",
            "text": "STEMI"
          }
        ]
      },
      {
        "to": "cpg-8-3",
        "label": "contraindication",
        "reason": "Third trimester of pregnancy",
        "words": [
          {
            "in": "cpg-14-6",
            "text": "Third trimester of pregnancy"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-3-3",
        "why": "Diagnosing STEMI; the two pathways hold its treatment"
      }
    ]
  },
  "cpg-14-17": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-2",
        "label": "indication",
        "reason": "Myocardial ischaemia",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "Myocardial ischaemia"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "indication",
        "reason": "Cardiogenic pulmonary oedema",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "Cardiogenic pulmonary oedema"
          }
        ]
      },
      {
        "to": "cpg-12-1",
        "label": "indication",
        "reason": "Control of hypertension associated with autonomic dysreflexia",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "Control of hypertension associated with autonomic dysreflexia"
          }
        ]
      },
      {
        "to": "cpg-3-4",
        "label": "indication",
        "reason": "STEMI, and control of hypertension (usually in conjunction with labetalol) prior to fibrinolytic treatment",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "STEMI"
          },
          {
            "in": "cpg-14-17",
            "text": "Control of hypertension (usually in conjunction with labetalol) prior to fibrinolytic treatment for STEMI"
          }
        ]
      },
      {
        "to": "cpg-3-5",
        "label": "indication",
        "reason": "Control of hypertension (usually in conjunction with labetalol) during inter-hospital transfer for STEMI",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "Control of hypertension (usually in conjunction with labetalol) during inter-hospital transfer for STEMI"
          }
        ]
      },
      {
        "to": "cpg-3-16",
        "label": "indication",
        "reason": "STEMI",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "STEMI"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "contraindication",
        "reason": "Ventricular tachycardia",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "Ventricular tachycardia"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "contraindication",
        "reason": "Heart rate less than 40/minute",
        "words": [
          {
            "in": "cpg-14-17",
            "text": "Heart rate less than 40/minute"
          }
        ]
      }
    ],
    "notes": [
      "Systolic BP less than 110 mmHg and a heart rate over 150/minute are contraindications with no one guideline of their own"
    ]
  },
  "cpg-14-50": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-6",
        "label": "indication",
        "reason": "Cardiogenic pulmonary oedema and the patient is not rapidly improving with GTN SL and CPAP",
        "words": [
          {
            "in": "cpg-14-50",
            "text": "Cardiogenic pulmonary oedema and the patient is not rapidly improving with GTN SL and CPAP"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "contraindication",
        "reason": "Ventricular tachycardia",
        "words": [
          {
            "in": "cpg-14-50",
            "text": "Ventricular tachycardia"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "contraindication",
        "reason": "Heart rate less than 40/minute",
        "words": [
          {
            "in": "cpg-14-50",
            "text": "Heart rate less than 40/minute"
          }
        ]
      }
    ],
    "notes": [
      "As the GTN spray for systolic BP and fast heart rates"
    ]
  },
  "cpg-14-10": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-4",
        "label": "indication",
        "reason": "STEMI in conjunction with fibrinolytic therapy",
        "words": [
          {
            "in": "cpg-14-10",
            "text": "STEMI in conjunction with fibrinolytic therapy"
          }
        ]
      }
    ]
  },
  "cpg-14-12": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-4",
        "label": "indication",
        "reason": "STEMI in conjunction with fibrinolytic therapy",
        "words": [
          {
            "in": "cpg-14-12",
            "text": "STEMI in conjunction with fibrinolytic therapy"
          }
        ]
      }
    ]
  },
  "cpg-14-45": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-4",
        "label": "indication",
        "reason": "STEMI when following the fibrinolytic pathway",
        "words": [
          {
            "in": "cpg-14-45",
            "text": "STEMI when following the fibrinolytic pathway"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-3-16",
        "why": "Primary PCI; the indication names the fibrinolytic pathway"
      }
    ]
  },
  "cpg-14-53": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-16",
        "label": "indication",
        "reason": "STEMI, in conjunction with the primary PCI pathway, when requested by the accepting clinician",
        "words": [
          {
            "in": "cpg-14-53",
            "text": "STEMI, in conjunction with the primary PCI pathway, when requested by the accepting clinician"
          }
        ]
      }
    ]
  },
  "cpg-14-24": {
    "batch": 16,
    "tiles": [
      {
        "to": "cpg-3-4",
        "label": "indication",
        "reason": "Control of hypertension prior to fibrinolytic therapy for STEMI",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Control of hypertension prior to fibrinolytic therapy for STEMI"
          }
        ]
      },
      {
        "to": "cpg-3-5",
        "label": "indication",
        "reason": "Control of hypertension during inter-hospital transfer for STEMI",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Control of hypertension during inter-hospital transfer for STEMI"
          }
        ]
      },
      {
        "to": "cpg-12-8",
        "label": "indication",
        "reason": "Control of hypertension during inter-hospital transfer for stroke clot retrieval",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Control of hypertension during inter-hospital transfer for stroke clot retrieval"
          }
        ]
      },
      {
        "to": "cpg-12-1",
        "label": "indication",
        "reason": "Control of hypertension associated with autonomic dysreflexia",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Control of hypertension associated with autonomic dysreflexia"
          }
        ]
      },
      {
        "to": "cpg-8-4",
        "label": "indication",
        "reason": "Control of hypertension associated with eclampsia",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Control of hypertension associated with eclampsia"
          }
        ]
      },
      {
        "to": "cpg-3-18",
        "label": "indication",
        "reason": "Control of hypertension during inter-hospital transfer for acute aortic dissection",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Control of hypertension during inter-hospital transfer for acute aortic dissection"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "contraindication",
        "reason": "Bradycardia: labetalol will further reduce the heart rate",
        "words": [
          {
            "in": "cpg-14-24",
            "text": "Bradycardia. Labetalol will further reduce the heart rate"
          }
        ]
      }
    ],
    "notes": [
      "Hypotension is a contraindication with no guideline of its own"
    ]
  },
  "cpg-14-3": {
    "batch": 17,
    "tiles": [
      {
        "to": "cpg-3-14",
        "label": "indication",
        "reason": "Cardiac arrest",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Cardiac arrest"
          }
        ]
      },
      {
        "to": "cpg-12-12",
        "label": "indication",
        "reason": "Anaphylaxis",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Anaphylaxis"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "indication",
        "reason": "Severe asthma",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Severe asthma"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "indication",
        "reason": "Imminent respiratory arrest from COPD",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Imminent respiratory arrest from COPD"
          }
        ]
      },
      {
        "to": "cpg-3-12",
        "label": "indication",
        "reason": "Bradycardia with moderate or severe cardiovascular compromise",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Bradycardia with moderate or severe cardiovascular compromise"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "indication",
        "reason": "Septic shock unresponsive to 0.9% sodium chloride IV and metaraminol IV",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Septic shock, cardiogenic shock, and neurogenic shock, unresponsive to 0.9% sodium chloride IV and metaraminol IV"
          }
        ]
      },
      {
        "to": "cpg-3-13",
        "label": "indication",
        "reason": "Cardiogenic shock unresponsive to 0.9% sodium chloride IV and metaraminol IV",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Septic shock, cardiogenic shock, and neurogenic shock, unresponsive to 0.9% sodium chloride IV and metaraminol IV"
          }
        ]
      },
      {
        "to": "cpg-4-16",
        "label": "indication",
        "reason": "Neurogenic shock unresponsive to 0.9% sodium chloride IV and metaraminol IV",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Septic shock, cardiogenic shock, and neurogenic shock, unresponsive to 0.9% sodium chloride IV and metaraminol IV"
          }
        ]
      },
      {
        "to": "cpg-2-6",
        "label": "indication",
        "reason": "Stridor causing moderate or severe respiratory distress",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Stridor causing moderate or severe respiratory distress"
          }
        ]
      },
      {
        "to": "cpg-2-7",
        "label": "indication",
        "reason": "Stridor causing moderate or severe respiratory distress, here from croup",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Stridor causing moderate or severe respiratory distress"
          }
        ]
      },
      {
        "to": "cpg-12-3",
        "label": "indication",
        "reason": "IN for clinically significant epistaxis",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "IN for clinically significant epistaxis"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "indication",
        "reason": "Topical for clinically significant bleeding from a wound",
        "words": [
          {
            "in": "cpg-14-3",
            "text": "Topical for clinically significant bleeding from a wound"
          }
        ]
      }
    ],
    "notes": [
      "2.7 is a tile beside 2.6 because 2.6 sends stridor from croup there",
      "\"Blood pressure support if unresponsive to metaraminol\" names no condition, so it adds no tile"
    ],
    "leftOut": [
      {
        "to": "cpg-6-3",
        "why": "Meningococcal septicaemia; 6.2 covers septic shock"
      }
    ]
  },
  "cpg-14-28": {
    "batch": 17,
    "tiles": [
      {
        "to": "cpg-6-2",
        "label": "indication",
        "reason": "Hypotension in the setting of septic shock",
        "words": [
          {
            "in": "cpg-14-28",
            "text": "Hypotension in the setting of septic shock"
          }
        ]
      },
      {
        "to": "cpg-3-15",
        "label": "indication",
        "reason": "Hypotension post cardiac arrest",
        "words": [
          {
            "in": "cpg-14-28",
            "text": "Hypotension in the setting of septic shock, post cardiac arrest"
          }
        ]
      },
      {
        "to": "cpg-3-13",
        "label": "indication",
        "reason": "Hypotension in the setting of cardiogenic shock",
        "words": [
          {
            "in": "cpg-14-28",
            "text": "cardiogenic shock"
          }
        ]
      },
      {
        "to": "cpg-12-16",
        "label": "indication",
        "reason": "Hypotension in the setting of adrenal crisis",
        "words": [
          {
            "in": "cpg-14-28",
            "text": "adrenal crisis"
          }
        ]
      },
      {
        "to": "cpg-4-10",
        "label": "indication",
        "reason": "Hypotension in the setting of severe traumatic brain injury",
        "words": [
          {
            "in": "cpg-14-28",
            "text": "severe traumatic brain injury"
          }
        ]
      },
      {
        "to": "cpg-4-16",
        "label": "indication",
        "reason": "Hypotension in the setting of neurogenic shock",
        "words": [
          {
            "in": "cpg-14-28",
            "text": "neurogenic shock"
          }
        ]
      },
      {
        "to": "cpg-9-4",
        "label": "indication",
        "reason": "Hypotension in the setting of rapid sequence intubation",
        "words": [
          {
            "in": "cpg-14-28",
            "text": "rapid sequence intubation and post intubation"
          }
        ]
      },
      {
        "to": "cpg-9-6",
        "label": "indication",
        "reason": "Hypotension post intubation",
        "words": [
          {
            "in": "cpg-14-28",
            "text": "rapid sequence intubation and post intubation"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-9-3",
        "why": "Never names metaraminol; the RSI checklist (9.4) does"
      },
      {
        "to": "cpg-6-3",
        "why": "Meningococcal septicaemia; 6.2 covers septic shock"
      }
    ]
  },
  "cpg-14-42": {
    "batch": 17,
    "tiles": [
      {
        "to": "cpg-2-1",
        "label": "indication",
        "reason": "Bronchospasm secondary to asthma",
        "words": [
          {
            "in": "cpg-14-42",
            "text": "Bronchospasm secondary to asthma or COPD"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "indication",
        "reason": "Bronchospasm secondary to COPD",
        "words": [
          {
            "in": "cpg-14-42",
            "text": "Bronchospasm secondary to asthma or COPD"
          }
        ]
      },
      {
        "to": "cpg-4-4",
        "label": "indication",
        "reason": "Prominent bronchospasm secondary to airway burns",
        "words": [
          {
            "in": "cpg-14-42",
            "text": "Prominent bronchospasm secondary to airway burns, smoke inhalation or chest infection"
          }
        ]
      },
      {
        "to": "cpg-5-4",
        "label": "indication",
        "reason": "Prominent bronchospasm secondary to smoke inhalation",
        "words": [
          {
            "in": "cpg-14-42",
            "text": "Prominent bronchospasm secondary to airway burns, smoke inhalation or chest infection"
          }
        ]
      },
      {
        "to": "cpg-4-5",
        "label": "indication",
        "reason": "Release syndrome following crush injury",
        "words": [
          {
            "in": "cpg-14-42",
            "text": "Release syndrome following crush injury"
          }
        ]
      },
      {
        "to": "cpg-3-17",
        "label": "indication",
        "reason": "Known or suspected hyperkalaemia with ECG changes",
        "words": [
          {
            "in": "cpg-14-42",
            "text": "Known or suspected hyperkalaemia with ECG changes"
          }
        ]
      }
    ],
    "notes": [
      "No guideline covers bronchospasm from a chest infection"
    ],
    "leftOut": [
      {
        "to": "cpg-2-9",
        "why": "Gives salbutamol, but bronchiolitis is not in the indications"
      }
    ]
  },
  "cpg-14-22": {
    "batch": 17,
    "tiles": [
      {
        "to": "cpg-2-1",
        "label": "indication",
        "reason": "Bronchospasm secondary to asthma",
        "words": [
          {
            "in": "cpg-14-22",
            "text": "Bronchospasm secondary to asthma or COPD"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "indication",
        "reason": "Bronchospasm secondary to COPD",
        "words": [
          {
            "in": "cpg-14-22",
            "text": "Bronchospasm secondary to asthma or COPD"
          }
        ]
      },
      {
        "to": "cpg-4-4",
        "label": "indication",
        "reason": "Prominent bronchospasm secondary to airway burns",
        "words": [
          {
            "in": "cpg-14-22",
            "text": "Prominent bronchospasm secondary to airway burns, smoke inhalation or chest infection"
          }
        ]
      },
      {
        "to": "cpg-5-4",
        "label": "indication",
        "reason": "Prominent bronchospasm secondary to smoke inhalation",
        "words": [
          {
            "in": "cpg-14-22",
            "text": "Prominent bronchospasm secondary to airway burns, smoke inhalation or chest infection"
          }
        ]
      }
    ],
    "notes": [
      "No guideline covers bronchospasm from a chest infection"
    ]
  },
  "cpg-14-27": {
    "batch": 17,
    "tiles": [
      {
        "to": "cpg-2-1",
        "label": "indication",
        "reason": "Bronchospasm secondary to severe or immediately life-threatening asthma",
        "words": [
          {
            "in": "cpg-14-27",
            "text": "Bronchospasm secondary to severe or immediately life-threatening asthma"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "indication",
        "reason": "Bronchospasm secondary to severe COPD or imminent respiratory arrest from COPD",
        "words": [
          {
            "in": "cpg-14-27",
            "text": "Bronchospasm secondary to severe COPD or imminent respiratory arrest from COPD"
          }
        ]
      },
      {
        "to": "cpg-3-8",
        "label": "indication",
        "reason": "Torsades de pointes is present or has occurred",
        "words": [
          {
            "in": "cpg-14-27",
            "text": "If torsades de pointes is present or has occurred"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "indication",
        "reason": "Torsades de pointes is present or has occurred, in cardiac arrest",
        "words": [
          {
            "in": "cpg-14-27",
            "text": "If torsades de pointes is present or has occurred"
          }
        ]
      },
      {
        "to": "cpg-8-4",
        "label": "indication",
        "reason": "Suspected eclampsia",
        "words": [
          {
            "in": "cpg-14-27",
            "text": "Suspected eclampsia"
          }
        ]
      }
    ]
  },
  "cpg-14-20": {
    "batch": 17,
    "tiles": [
      {
        "to": "cpg-12-8",
        "label": "indication",
        "reason": "Adults with angioedema occurring during inter-hospital transfer for stroke clot retrieval",
        "words": [
          {
            "in": "cpg-14-20",
            "text": "Adults with angioedema occurring during inter-hospital transfer for stroke clot retrieval"
          }
        ]
      },
      {
        "to": "cpg-12-16",
        "label": "indication",
        "reason": "At risk of adrenal crisis or suspected to have adrenal crisis",
        "words": [
          {
            "in": "cpg-14-20",
            "text": "At risk of adrenal crisis or suspected to have adrenal crisis"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "indication",
        "reason": "Severe or immediately life-threatening asthma",
        "words": [
          {
            "in": "cpg-14-20",
            "text": "Severe or immediately life-threatening asthma"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "indication",
        "reason": "Severe COPD or imminent respiratory arrest from COPD",
        "words": [
          {
            "in": "cpg-14-20",
            "text": "Severe COPD or imminent respiratory arrest from COPD"
          }
        ]
      }
    ]
  },
  "cpg-14-38": {
    "batch": 17,
    "tiles": [
      {
        "to": "cpg-2-1",
        "label": "indication",
        "reason": "Bronchospasm associated with asthma",
        "words": [
          {
            "in": "cpg-14-38",
            "text": "Bronchospasm associated with asthma or COPD"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "indication",
        "reason": "Bronchospasm associated with COPD",
        "words": [
          {
            "in": "cpg-14-38",
            "text": "Bronchospasm associated with asthma or COPD"
          }
        ]
      },
      {
        "to": "cpg-2-7",
        "label": "indication",
        "reason": "Croup",
        "words": [
          {
            "in": "cpg-14-38",
            "text": "Croup"
          }
        ]
      },
      {
        "to": "cpg-12-4",
        "label": "indication",
        "reason": "Minor allergy associated with rash",
        "words": [
          {
            "in": "cpg-14-38",
            "text": "Minor allergy associated with rash"
          }
        ]
      }
    ]
  },
  "cpg-14-26": {
    "batch": 17,
    "tiles": [
      {
        "to": "cpg-12-4",
        "label": "indication",
        "reason": "Minor allergic reactions confined to skin involvement",
        "words": [
          {
            "in": "cpg-14-26",
            "text": "Minor allergic reactions confined to skin involvement"
          }
        ]
      },
      {
        "to": "cpg-12-12",
        "label": "indication",
        "reason": "Itch or rash associated with anaphylaxis, provided all systemic signs of anaphylaxis are improving",
        "words": [
          {
            "in": "cpg-14-26",
            "text": "Itch or rash associated with anaphylaxis, provided all systemic signs of anaphylaxis are improving"
          }
        ]
      }
    ]
  },
  "cpg-14-13": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Moderate to severe pain",
        "words": [
          {
            "in": "cpg-14-13",
            "text": "Moderate to severe pain"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "indication",
        "reason": "Cardiogenic pulmonary oedema with severe anxiety",
        "words": [
          {
            "in": "cpg-14-13",
            "text": "Cardiogenic pulmonary oedema with severe anxiety"
          }
        ]
      },
      {
        "to": "cpg-9-3",
        "label": "indication",
        "reason": "Rapid sequence intubation",
        "words": [
          {
            "in": "cpg-14-13",
            "text": "Rapid sequence intubation"
          }
        ]
      },
      {
        "to": "cpg-9-6",
        "label": "indication",
        "reason": "Sedation post intubation",
        "words": [
          {
            "in": "cpg-14-13",
            "text": "Sedation post intubation"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "indication",
        "reason": "Control of pain, agitation, or shortness of breath during the last days of life",
        "words": [
          {
            "in": "cpg-14-13",
            "text": "Control of pain, agitation, or shortness of breath during the last days of life"
          }
        ]
      },
      {
        "to": "cpg-12-1",
        "label": "indication",
        "reason": "Autonomic dysreflexia, even if the patient cannot feel pain",
        "words": [
          {
            "in": "cpg-14-13",
            "text": "Autonomic dysreflexia, even if the patient cannot feel pain"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-4-12",
        "why": "Pain is covered by 1.18 (as for 4.13, 13.7, 1.19 and the chest pain guidelines)"
      }
    ]
  },
  "cpg-14-32": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Moderate to severe pain",
        "words": [
          {
            "in": "cpg-14-32",
            "text": "Moderate to severe pain"
          }
        ]
      },
      {
        "to": "cpg-3-6",
        "label": "indication",
        "reason": "Cardiogenic pulmonary oedema with severe anxiety",
        "words": [
          {
            "in": "cpg-14-32",
            "text": "Cardiogenic pulmonary oedema with severe anxiety"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "indication",
        "reason": "Control of pain, agitation, or shortness of breath during the last days of life",
        "words": [
          {
            "in": "cpg-14-32",
            "text": "Control of pain, agitation, or shortness of breath during the last days of life"
          }
        ]
      },
      {
        "to": "cpg-12-1",
        "label": "indication",
        "reason": "Autonomic dysreflexia, even if patient cannot feel pain",
        "words": [
          {
            "in": "cpg-14-32",
            "text": "Autonomic dysreflexia, even if patient cannot feel pain"
          }
        ]
      }
    ],
    "notes": [
      "Renal failure is a contraindication with no guideline of its own"
    ]
  },
  "cpg-14-46": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Moderate to severe pain, particularly if an opiate and/or ketamine is not going to be administered",
        "words": [
          {
            "in": "cpg-14-46",
            "text": "Moderate to severe pain, particularly if an opiate and/or ketamine is not going to be administered"
          }
        ]
      }
    ]
  },
  "cpg-14-29": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Acute moderate to severe pain if an opiate can’t be given or will be significantly delayed, or pain will severely worsen during a procedure or extrication",
        "words": [
          {
            "in": "cpg-14-29",
            "text": "Acute moderate to severe pain if"
          },
          {
            "in": "cpg-14-29",
            "text": "An opiate cannot be administered because of a contraindication or caution"
          },
          {
            "in": "cpg-14-29",
            "text": "Opiate administration will be significantly delayed"
          },
          {
            "in": "cpg-14-29",
            "text": "There will be severe worsening of pain during a procedure or extrication"
          }
        ]
      }
    ],
    "notes": [
      "Malignant hyperthermia, renal impairment and recent doses are contraindications with no guideline of their own"
    ]
  },
  "cpg-14-37": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Mild or moderate pain, and moderate to severe pain in addition to other medicines",
        "words": [
          {
            "in": "cpg-14-37",
            "text": "Mild or moderate pain"
          },
          {
            "in": "cpg-14-37",
            "text": "Moderate to severe pain, in addition to other medicines"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-6-10",
        "why": "Fever is not in the indications"
      }
    ]
  },
  "cpg-14-21": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Mild to moderate pain, usually with paracetamol; moderate to severe pain, usually with other medicines",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "Mild to moderate pain, usually in combination with paracetamol"
          },
          {
            "in": "cpg-14-21",
            "text": "Moderate to severe pain, usually in combination with other medicines"
          }
        ]
      },
      {
        "to": "cpg-8-3",
        "label": "contraindication",
        "reason": "Pregnancy",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "Pregnancy"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "contraindication",
        "reason": "Sepsis: ibuprofen can worsen renal impairment",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "The presence of sepsis, dehydration, shock or clinically significant bleeding"
          },
          {
            "in": "cpg-14-21",
            "text": "Ibuprofen can worsen renal impairment and increase the risk of bleeding"
          }
        ]
      },
      {
        "to": "cpg-12-13",
        "label": "contraindication",
        "reason": "Dehydration: ibuprofen can worsen renal impairment",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "The presence of sepsis, dehydration, shock or clinically significant bleeding"
          },
          {
            "in": "cpg-14-21",
            "text": "Ibuprofen can worsen renal impairment and increase the risk of bleeding"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "contraindication",
        "reason": "Clinically significant bleeding: ibuprofen can increase the risk of bleeding",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "The presence of sepsis, dehydration, shock or clinically significant bleeding"
          },
          {
            "in": "cpg-14-21",
            "text": "Ibuprofen can worsen renal impairment and increase the risk of bleeding"
          }
        ]
      },
      {
        "to": "cpg-12-15",
        "label": "contraindication",
        "reason": "Clinically significant bleeding: ibuprofen can increase the risk of bleeding",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "The presence of sepsis, dehydration, shock or clinically significant bleeding"
          },
          {
            "in": "cpg-14-21",
            "text": "Ibuprofen can worsen renal impairment and increase the risk of bleeding"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "contraindication",
        "reason": "Asthma with known worsening of bronchospasm with NSAIDs",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "Known worsening of bronchospasm with NSAIDs"
          },
          {
            "in": "cpg-14-21",
            "text": "Some patients with asthma or COPD have known worsening of bronchospasm with NSAIDs"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "contraindication",
        "reason": "COPD with known worsening of bronchospasm with NSAIDs",
        "words": [
          {
            "in": "cpg-14-21",
            "text": "Known worsening of bronchospasm with NSAIDs"
          },
          {
            "in": "cpg-14-21",
            "text": "Some patients with asthma or COPD have known worsening of bronchospasm with NSAIDs"
          }
        ]
      }
    ]
  },
  "cpg-14-23": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Severe pain that has not been adequately controlled with an opiate",
        "words": [
          {
            "in": "cpg-14-23",
            "text": "Severe pain that has not been adequately controlled with an opiate"
          }
        ]
      },
      {
        "to": "cpg-1-27",
        "label": "indication",
        "reason": "Inducing dissociation",
        "words": [
          {
            "in": "cpg-14-23",
            "text": "Inducing dissociation"
          }
        ]
      },
      {
        "to": "cpg-5-1",
        "label": "indication",
        "reason": "Acute behavioural disturbance causing a severe to immediately life-threatening risk to safety",
        "words": [
          {
            "in": "cpg-14-23",
            "text": "Acute behavioural disturbance causing a severe to immediately life-threatening risk to safety"
          }
        ]
      },
      {
        "to": "cpg-9-3",
        "label": "indication",
        "reason": "Rapid sequence intubation (RSI)",
        "words": [
          {
            "in": "cpg-14-23",
            "text": "Rapid sequence intubation (RSI)"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "indication",
        "reason": "Significant movement during CPR that is interfering with resuscitation",
        "words": [
          {
            "in": "cpg-14-23",
            "text": "Significant movement during CPR that is interfering with resuscitation"
          }
        ]
      },
      {
        "to": "cpg-2-1",
        "label": "indication",
        "reason": "Asthma with severe agitation that is impairing the ability to safely provide treatment or transport",
        "words": [
          {
            "in": "cpg-14-23",
            "text": "Asthma with severe agitation that is impairing the ability to safely provide treatment or transport"
          }
        ]
      }
    ]
  },
  "cpg-14-25": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Digital ring blocks for analgesia, and significant bone pain associated with intraosseous administration",
        "words": [
          {
            "in": "cpg-14-25",
            "text": "Subcutaneous injection for digital ring blocks for analgesia"
          },
          {
            "in": "cpg-14-25",
            "text": "Intraosseous injection for significant bone pain associated with intraosseous administration"
          }
        ]
      }
    ],
    "notes": [
      "No guideline covers lignocaine before IV cannulation"
    ],
    "leftOut": [
      {
        "to": "cpg-4-14",
        "why": "Uses the ring block; 1.18 holds how it is done"
      }
    ]
  },
  "cpg-14-41": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Severe pain from an obvious fractured neck or proximal shaft of femur, not adequately controlled with an opiate, more than 30 minutes from hospital",
        "words": [
          {
            "in": "cpg-14-41",
            "text": "Severe pain associated with clinically obvious fractured neck of femur or fractured proximal shaft of femur, where pain has not been adequately controlled with an opiate and transport time (including extrication time) to hospital is greater than 30 minutes"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-4-11",
        "why": "Limb injuries; 1.18 holds the fascia iliaca block"
      }
    ]
  },
  "cpg-14-11": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-5-1",
        "label": "indication",
        "reason": "Acute behavioural disturbance causing a mild to moderate risk to safety, aged 12 or over, when olanzapine has not been administered or is ineffective",
        "words": [
          {
            "in": "cpg-14-11",
            "text": "Patients aged greater than or equal to 12 years with acute behavioural disturbance causing a mild to moderate risk to safety, when olanzapine has not been administered or is ineffective"
          }
        ]
      },
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Severe pain, usually in conjunction with an opiate, with chronic use of opiates, severe psychological distress, or nausea and/or vomiting",
        "words": [
          {
            "in": "cpg-14-11",
            "text": "Severe pain, usually in conjunction with an opiate, associated with one of the following"
          },
          {
            "in": "cpg-14-11",
            "text": "Chronic use of opiates"
          },
          {
            "in": "cpg-14-11",
            "text": "Severe psychological distress"
          },
          {
            "in": "cpg-14-11",
            "text": "Nausea and/or vomiting"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "indication",
        "reason": "Management of nausea and agitation or pain that does not respond to an opiate during the last days of life",
        "words": [
          {
            "in": "cpg-14-11",
            "text": "Management of nausea and agitation or pain that does not respond to an opiate during the last days of life"
          }
        ]
      },
      {
        "to": "cpg-12-5",
        "label": "indication",
        "reason": "Nausea and/or vomiting that persists despite ondansetron, or with motion sickness or cannabinoid hyperemesis syndrome",
        "words": [
          {
            "in": "cpg-14-11",
            "text": "That persists despite ondansetron"
          },
          {
            "in": "cpg-14-11",
            "text": "Where motion sickness is a component of the patient’s nausea and/or vomiting"
          },
          {
            "in": "cpg-14-11",
            "text": "The patient has cannabinoid hyperemesis syndrome"
          }
        ]
      },
      {
        "to": "cpg-13-9",
        "label": "indication",
        "reason": "Vertigo",
        "words": [
          {
            "in": "cpg-14-11",
            "text": "Vertigo"
          }
        ]
      },
      {
        "to": "cpg-13-6",
        "label": "indication",
        "reason": "Primary headache that is severe",
        "words": [
          {
            "in": "cpg-14-11",
            "text": "Primary headache that is severe"
          }
        ]
      },
      {
        "to": "cpg-8-3",
        "label": "contraindication",
        "reason": "Pregnancy (unless indicated for acute behavioural disturbance)",
        "words": [
          {
            "in": "cpg-14-11",
            "text": "Pregnancy (unless indicated for acute behavioural disturbance)"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-7-1",
        "why": "Aged less than 12 years is a contraindication; 7.1 holds nothing about it"
      }
    ]
  },
  "cpg-14-34": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-5-1",
        "label": "indication",
        "reason": "Acute behavioural disturbance causing a mild to moderate risk to safety, aged 12 or over, when the patient will take an oral medicine",
        "words": [
          {
            "in": "cpg-14-34",
            "text": "Patients aged greater than or equal to 12 years with acute behavioural disturbance causing a mild to moderate risk to safety, when the patient will take an oral medicine"
          }
        ]
      },
      {
        "to": "cpg-5-5",
        "label": "contraindication",
        "reason": "Poisoning with an antipsychotic, for example quetiapine, risperidone or olanzapine",
        "words": [
          {
            "in": "cpg-14-34",
            "text": "Poisoning with an antipsychotic, for example quetiapine, risperidone or olanzapine"
          }
        ]
      }
    ]
  },
  "cpg-14-35": {
    "batch": 18,
    "tiles": [
      {
        "to": "cpg-12-5",
        "label": "indication",
        "reason": "Clinically significant nausea and/or vomiting",
        "words": [
          {
            "in": "cpg-14-35",
            "text": "Clinically significant nausea and/or vomiting"
          }
        ]
      },
      {
        "to": "cpg-5-5",
        "label": "contraindication",
        "reason": "Suspected serotonin syndrome",
        "words": [
          {
            "in": "cpg-14-35",
            "text": "Suspected serotonin syndrome"
          }
        ]
      }
    ]
  },
  "cpg-14-31": {
    "batch": 19,
    "tiles": [
      {
        "to": "cpg-5-8",
        "label": "indication",
        "reason": "Generalised seizures that continue for more than five minutes, or seizures are recurrent",
        "words": [
          {
            "in": "cpg-14-31",
            "text": "Generalised seizures that continue for more than five minutes, or seizures are recurrent"
          }
        ]
      },
      {
        "to": "cpg-5-1",
        "label": "indication",
        "reason": "Acute behavioural disturbance causing a mild to moderate risk to safety and droperidol is unavailable or ineffective",
        "words": [
          {
            "in": "cpg-14-31",
            "text": "Acute behavioural disturbance causing a mild to moderate risk to safety and droperidol is unavailable or ineffective"
          }
        ]
      },
      {
        "to": "cpg-1-18",
        "label": "indication",
        "reason": "Pain associated with severe muscle spasm or severe anxiety if adequate analgesia is not being achieved with an opiate and ketamine is not appropriate",
        "words": [
          {
            "in": "cpg-14-31",
            "text": "Pain associated with severe muscle spasm or severe anxiety if adequate analgesia is not being achieved with an opiate and ketamine is not appropriate"
          }
        ]
      },
      {
        "to": "cpg-4-13",
        "label": "indication",
        "reason": "Sedation, for example, for joint relocation",
        "words": [
          {
            "in": "cpg-14-31",
            "text": "Sedation, for example, for joint relocation"
          }
        ]
      },
      {
        "to": "cpg-4-12",
        "label": "indication",
        "reason": "Sedation, for example, for joint relocation",
        "words": [
          {
            "in": "cpg-14-31",
            "text": "Sedation, for example, for joint relocation"
          }
        ]
      },
      {
        "to": "cpg-2-2",
        "label": "indication",
        "reason": "Severe anxiety associated with COPD",
        "words": [
          {
            "in": "cpg-14-31",
            "text": "Severe anxiety associated with COPD"
          }
        ]
      },
      {
        "to": "cpg-1-14",
        "label": "indication",
        "reason": "Control of anxiety or shortness of breath that does not respond to an opiate during the last days of life",
        "words": [
          {
            "in": "cpg-14-31",
            "text": "Control of anxiety or shortness of breath that does not respond to an opiate during the last days of life"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-8-4",
        "why": "Eclampsia gives it, but the indication is seizures, covered by 5.8"
      },
      {
        "to": "cpg-4-14",
        "why": "Relocation there uses a ring block, not midazolam"
      }
    ]
  },
  "cpg-14-51": {
    "batch": 19,
    "tiles": [
      {
        "to": "cpg-5-8",
        "label": "indication",
        "reason": "Seizure that continues or recurs after two doses of parenteral midazolam",
        "words": [
          {
            "in": "cpg-14-51",
            "text": "Seizure that continues or recurs after two doses of parenteral midazolam"
          }
        ]
      },
      {
        "to": "cpg-4-10",
        "label": "indication",
        "reason": "Seizure activity associated with severe TBI, even if seizure activity has ceased following midazolam",
        "words": [
          {
            "in": "cpg-14-51",
            "text": "Seizure activity associated with severe TBI, even if seizure activity has ceased following midazolam"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-8-4",
        "why": "Eclampsia is not in the indications"
      }
    ]
  },
  "cpg-14-40": {
    "batch": 19,
    "tiles": [
      {
        "to": "cpg-9-3",
        "label": "indication",
        "reason": "Neuromuscular blockade for RSI",
        "words": [
          {
            "in": "cpg-14-40",
            "text": "Neuromuscular blockade for RSI"
          }
        ]
      },
      {
        "to": "cpg-9-6",
        "label": "indication",
        "reason": "Neuromuscular blockade following endotracheal intubation. Contraindicated: tube position has not been confirmed by capnography",
        "words": [
          {
            "in": "cpg-14-40",
            "text": "Neuromuscular blockade following endotracheal intubation"
          },
          {
            "in": "cpg-14-40",
            "text": "Endotracheal tube position has not been confirmed by capnography"
          }
        ]
      },
      {
        "to": "cpg-3-14",
        "label": "indication",
        "reason": "Movement during cardiac arrest that interferes with resuscitation despite ketamine, once intubated. Contraindicated: tube position has not been confirmed by capnography",
        "words": [
          {
            "in": "cpg-14-40",
            "text": "Patient movement during cardiac arrest that is interferring with resuscitation, despite ketamine administration, provided the patient has been intubated"
          },
          {
            "in": "cpg-14-40",
            "text": "Endotracheal tube position has not been confirmed by capnography"
          }
        ]
      }
    ]
  },
  "cpg-14-44": {
    "batch": 19,
    "tiles": [
      {
        "to": "cpg-9-3",
        "label": "indication",
        "reason": "Neuromuscular blockade for rapid sequence intubation (RSI)",
        "words": [
          {
            "in": "cpg-14-44",
            "text": "Neuromuscular blockade for rapid sequence intubation (RSI)"
          }
        ]
      },
      {
        "to": "cpg-3-17",
        "label": "contraindication",
        "reason": "Hyperkalaemia is strongly suspected: suxamethonium will cause a brief rise in potassium",
        "words": [
          {
            "in": "cpg-14-44",
            "text": "Hyperkalaemia is strongly suspected"
          },
          {
            "in": "cpg-14-44",
            "text": "Suxamethonium will cause a brief rise in the potassium concentration"
          }
        ]
      }
    ],
    "notes": [
      "Malignant hyperthermia and muscle disorders are contraindications with no guideline of their own"
    ],
    "leftOut": [
      {
        "to": "cpg-4-16",
        "why": "A new spinal cord injury; the contraindication is paraplegia or quadriplegia the patient already has"
      },
      {
        "to": "cpg-12-1",
        "why": "As 4.16: it covers dysreflexia, not RSI"
      }
    ]
  },
  "cpg-14-8": {
    "batch": 19,
    "tiles": [
      {
        "to": "cpg-4-5",
        "label": "indication",
        "reason": "Release syndrome following crush injury in adults",
        "words": [
          {
            "in": "cpg-14-8",
            "text": "Release syndrome following crush injury in adults"
          }
        ]
      },
      {
        "to": "cpg-3-17",
        "label": "indication",
        "reason": "Suspected hyperkalaemia with severe ECG changes, or cardiac arrest secondary to it",
        "words": [
          {
            "in": "cpg-14-8",
            "text": "Suspected hyperkalaemia with severe ECG changes"
          },
          {
            "in": "cpg-14-8",
            "text": "Cardiac arrest secondary to suspected hyperkalaemia"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-3-14",
        "why": "Sends hyperkalaemic arrest to 3.17, which holds the dose"
      }
    ]
  },
  "cpg-14-43": {
    "batch": 19,
    "tiles": [
      {
        "to": "cpg-4-5",
        "label": "indication",
        "reason": "Release syndrome following crush injury in an adult",
        "words": [
          {
            "in": "cpg-14-43",
            "text": "Release syndrome following crush injury in an adult"
          }
        ]
      },
      {
        "to": "cpg-3-17",
        "label": "indication",
        "reason": "Known or suspected hyperkalaemia with severe ECG changes, or cardiac arrest secondary to it",
        "words": [
          {
            "in": "cpg-14-43",
            "text": "Known or suspected hyperkalaemia with severe ECG changes"
          },
          {
            "in": "cpg-14-43",
            "text": "Cardiac arrest secondary to hyperkalaemia"
          }
        ]
      },
      {
        "to": "cpg-5-5",
        "label": "indication",
        "reason": "Suspected cyclic antidepressant poisoning with QRS prolongation",
        "words": [
          {
            "in": "cpg-14-43",
            "text": "Suspected cyclic antidepressant poisoning with QRS prolongation"
          }
        ]
      },
      {
        "to": "cpg-4-10",
        "label": "indication",
        "reason": "Severe TBI and intubated with clinical signs of raised intracranial pressure",
        "words": [
          {
            "in": "cpg-14-43",
            "text": "Severe TBI and intubated with clinical signs of raised intracranial pressure"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-3-14",
        "why": "Sends hyperkalaemic arrest to 3.17, which holds the dose"
      }
    ]
  },
  "cpg-14-15": {
    "batch": 19,
    "tiles": [
      {
        "to": "cpg-5-3",
        "label": "indication",
        "reason": "Hypoglycaemia when the patient cannot safely swallow glucose/food and IV access cannot be obtained",
        "words": [
          {
            "in": "cpg-14-15",
            "text": "Hypoglycaemia when the patient cannot safely swallow glucose/food and IV access cannot be obtained"
          }
        ]
      }
    ]
  },
  "cpg-14-16": {
    "batch": 19,
    "tiles": [
      {
        "to": "cpg-5-3",
        "label": "indication",
        "reason": "Hypoglycaemia in adults and children provided the patient is conscious enough to be able to swallow safely",
        "words": [
          {
            "in": "cpg-14-16",
            "text": "Hypoglycaemia in adults and children provided the patient is conscious enough to be able to swallow safely"
          }
        ]
      },
      {
        "to": "cpg-7-3",
        "label": "indication",
        "reason": "Hypoglycaemia in neonates",
        "words": [
          {
            "in": "cpg-14-16",
            "text": "Hypoglycaemia in neonates"
          }
        ]
      }
    ]
  },
  "cpg-14-49": {
    "batch": 20,
    "tiles": [
      {
        "to": "cpg-6-2",
        "label": "indication",
        "reason": "Sepsis that appears to be from the soft tissues or a joint, with features indicating antibiotics, more than 30 minutes from hospital",
        "words": [
          {
            "in": "cpg-14-49",
            "text": "Sepsis, where the source of infection appears to be the soft tissues or joint"
          },
          {
            "in": "cpg-14-49",
            "text": "Has one or more clinical features indicating antibiotics"
          },
          {
            "in": "cpg-14-49",
            "text": "Time to hospital is greater than 30 minutes"
          }
        ]
      },
      {
        "to": "cpg-4-11",
        "label": "indication",
        "reason": "Compound fracture",
        "words": [
          {
            "in": "cpg-14-49",
            "text": "Compound fracture"
          }
        ]
      },
      {
        "to": "cpg-4-21",
        "label": "indication",
        "reason": "Large contaminated wound",
        "words": [
          {
            "in": "cpg-14-49",
            "text": "Large contaminated wound"
          }
        ]
      },
      {
        "to": "cpg-4-18",
        "label": "indication",
        "reason": "Following chest decompression",
        "words": [
          {
            "in": "cpg-14-49",
            "text": "Following chest decompression"
          }
        ]
      },
      {
        "to": "cpg-4-19",
        "label": "indication",
        "reason": "Following amputation",
        "words": [
          {
            "in": "cpg-14-49",
            "text": "Following amputation"
          }
        ]
      },
      {
        "to": "cpg-6-4",
        "label": "indication",
        "reason": "Cellulitis: a single dose if the patient is not being directly referred or transported to a medical facility",
        "words": [
          {
            "in": "cpg-14-49",
            "text": "Cellulitis. In this setting a single dose may be administered if the patient is not being directly referred (or transported) to a medical facility"
          }
        ]
      }
    ],
    "leftOut": [
      {
        "to": "cpg-4-10",
        "why": "Severe TBI is not in the indications"
      }
    ]
  },
  "cpg-14-9": {
    "batch": 20,
    "tiles": [
      {
        "to": "cpg-6-3",
        "label": "indication",
        "reason": "Suspected meningococcal septicaemia",
        "words": [
          {
            "in": "cpg-14-9",
            "text": "Suspected meningococcal septicaemia"
          }
        ]
      },
      {
        "to": "cpg-6-2",
        "label": "indication",
        "reason": "Sepsis where cefazolin is not indicated, with features indicating antibiotics, more than 30 minutes from hospital",
        "words": [
          {
            "in": "cpg-14-9",
            "text": "Sepsis, where cefazolin is not indicated"
          },
          {
            "in": "cpg-14-9",
            "text": "One or more clinical features indicating antibiotics are present"
          },
          {
            "in": "cpg-14-9",
            "text": "Time to hospital is greater than 30 minutes"
          }
        ]
      }
    ]
  },
  "cpg-14-47": {
    "batch": 20,
    "tiles": [
      {
        "to": "cpg-8-2",
        "label": "indication",
        "reason": "Postpartum haemorrhage",
        "words": [
          {
            "in": "cpg-14-47",
            "text": "Postpartum haemorrhage"
          }
        ]
      },
      {
        "to": "cpg-4-23",
        "label": "indication",
        "reason": "Clinically significant bleeding or signs of hypovolaemia following trauma. Contraindicated: more than three hours after the time of injury",
        "words": [
          {
            "in": "cpg-14-47",
            "text": "Clinically significant bleeding or signs of hypovolaemia following trauma"
          },
          {
            "in": "cpg-14-47",
            "text": "Trauma when tranexamic acid will be administered more than three hours after the time of injury"
          }
        ]
      },
      {
        "to": "cpg-12-15",
        "label": "indication",
        "reason": "Non-traumatic bleeding and shock is severe",
        "words": [
          {
            "in": "cpg-14-47",
            "text": "Non-traumatic bleeding and shock is severe"
          }
        ]
      },
      {
        "to": "cpg-4-22",
        "label": "indication",
        "reason": "Cardiac arrest secondary to trauma",
        "words": [
          {
            "in": "cpg-14-47",
            "text": "Cardiac arrest secondary to trauma"
          }
        ]
      },
      {
        "to": "cpg-12-14",
        "label": "indication",
        "reason": "Bleeding following tonsillectomy",
        "words": [
          {
            "in": "cpg-14-47",
            "text": "Bleeding following tonsillectomy"
          }
        ]
      },
      {
        "to": "cpg-4-5",
        "label": "indication",
        "reason": "Crush injury",
        "words": [
          {
            "in": "cpg-14-47",
            "text": "Crush injury"
          }
        ]
      },
      {
        "to": "cpg-12-3",
        "label": "indication",
        "reason": "Moderate to severe epistaxis, not controlled following one dose of adrenaline IN",
        "words": [
          {
            "in": "cpg-14-47",
            "text": "Moderate to severe epistaxis, not controlled following one dose of adrenaline IN"
          }
        ]
      },
      {
        "to": "cpg-8-1",
        "label": "indication",
        "reason": "Antepartum haemorrhage if shock and/or bleeding is severe",
        "words": [
          {
            "in": "cpg-14-47",
            "text": "Antepartum haemorrhage if shock and/or bleeding is severe"
          }
        ]
      }
    ],
    "notes": [
      "The three-hour contraindication applies to all trauma; it is on 4.23, the general trauma bleeding guideline"
    ],
    "leftOut": [
      {
        "to": "cpg-8-5",
        "why": "Bleeding in early pregnancy is not in the indications by name"
      }
    ]
  },
  "cpg-14-36": {
    "batch": 20,
    "tiles": [
      {
        "to": "cpg-8-6",
        "label": "indication",
        "reason": "Following normal birth",
        "words": [
          {
            "in": "cpg-14-36",
            "text": "Following normal birth"
          }
        ]
      },
      {
        "to": "cpg-8-2",
        "label": "indication",
        "reason": "Postpartum haemorrhage",
        "words": [
          {
            "in": "cpg-14-36",
            "text": "Postpartum haemorrhage"
          }
        ]
      }
    ]
  }
};
