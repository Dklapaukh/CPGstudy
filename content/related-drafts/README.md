# Related-guideline drafts

Feature 35 (`docs/related-guidelines.md`). One YAML file per drafting batch (`batch-01.yaml` to
`batch-20.yaml`, in the order of the "Batch drafting" table), written by Claude and waiting for the
owner's review in the editor page (RL-AY). `tests/relatedDrafts.test.js` checks every file; to
check one while drafting: `node scripts/check-related-drafts.js content/related-drafts/batch-NN.yaml`.
After changing any draft file run `node scripts/build-related-drafts.js`: it rebuilds
`content/related-drafts/drafts.js`, which the editor page reads, and the test fails while it is out of date.

Each top-level key is a guideline id (`cpg-3-9`, with its number and name in a comment) holding:

- `batch`: the batch number.
- `tiles`: in card order, each with `to` (guideline id), `label` (`used-together`,
  `can-look-like-this` or `similar`), `reason`, `words` (below), and `closeCall` (why it is close)
  or `clinicalKnowledge: true` when they apply.
- `medicines`: the medicines row, each `{ page: <medicine guideline id> }` or
  `{ name: <medicine>, noPage: true }` (RL-AH).
- `notGiven`: "Not given here" lines, each with `medicine` (a medicine page id, or a name with
  `noPage: true`), `reason`, `words`, optional `closeCall`. On a medicine page these are its
  "Not given in" lines: `to` (the guideline that says not to give it) in place of `medicine` (RL-BC).
- `reversal`: the reversal line, with `medicine`, `reason` and `words`. On a guideline (RL-AP)
  `medicine` is the reversing medicine and `reason` the lead-in the card shows before it ("If
  opiates cause too much effect"); on a medicine page it is its "Reverses" row, `medicine` a list of
  the medicine page ids it reverses and `reason` an optional qualifier ("if they cause too much
  effect").
- `usedIn`: medicine pages only, the guideline ids whose medicines rows hold this medicine (RL-AR).
  For the reviewer only: the app builds "Used in" from the reviewed medicines rows.
- `notes`: close calls and choices outside the tiles, for the reviewer.
- `leftOut`: candidates left out, each with `to`, `why`, optional `closeCall: true`.
- `cutFirst`: the tile targets to cut first if the list must be shorter.

`words` is a list of `{ in: <guideline id>, text: <exact words in that guideline> }`: the words the
reason rests on (RL-Z). Matching ignores case, curly quotes and spacing; anything else must be the
guideline's own text, typos included.

Batch 0 is the agreed worked examples (3.8, 3.14, 2.1, 4.4, 5.5, 1.18, 14.33): they reach the app
only once written in this format and saved in the editor page like any other list (RL-BD). The
batch names and guidelines the editor page counts are in `content/related-drafts/batches.js`.
