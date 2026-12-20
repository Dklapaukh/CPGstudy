/*
 * Drafted related-guideline lists waiting for the owner's review (feature 35), by guideline id,
 * from content/related-drafts/*.yaml. Built by scripts/build-related-drafts.js; do not edit by
 * hand: change the YAML and run the script again.
 */
export const relatedDrafts = {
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
  }
};
