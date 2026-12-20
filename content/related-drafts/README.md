# Related-guideline drafts

Feature 35 (`docs/related-guidelines.md`). One YAML file per drafting batch (`batch-01.yaml` to
`batch-20.yaml`, in the order of the "Batch drafting" table), written by Claude and waiting for the
owner's review in the editor page (RL-AY). `tests/relatedDrafts.test.js` checks every file; to
check one while drafting: `node scripts/check-related-drafts.js content/related-drafts/batch-NN.yaml`.

Each top-level key is a guideline id (`cpg-3-9`, with its number and name in a comment) holding:

- `batch`: the batch number.
- `tiles`: in card order, each with `to` (guideline id), `label` (`used-together`,
  `can-look-like-this` or `similar`), `reason`, `words` (below), and `closeCall` (why it is close)
  or `clinicalKnowledge: true` when they apply.
- `medicines`: the medicines row, each `{ page: <medicine guideline id> }` or
  `{ name: <medicine>, noPage: true }` (RL-AH).
- `notGiven`: "Not given here" lines, each with `medicine`, `reason`, `words`, optional `closeCall`.
- `reversal`: a medicine page's "Reverses" line, with `medicine` and `words` (RL-AP).
- `usedIn`: medicine pages only, the guideline ids whose medicines rows hold this medicine (RL-AR).
- `notes`: close calls and choices outside the tiles, for the reviewer.
- `leftOut`: candidates left out, each with `to`, `why`, optional `closeCall: true`.
- `cutFirst`: the tile targets to cut first if the list must be shorter.

`words` is a list of `{ in: <guideline id>, text: <exact words in that guideline> }`: the words the
reason rests on (RL-Z). Matching ignores case, curly quotes and spacing; anything else must be the
guideline's own text, typos included.
