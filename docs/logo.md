# Logo (feature 39)

A rat, front on, in wraparound sunnies on the app's green (#0b7a5a), in the streak rat's own colours
(`src/views/ratDrawings.js`): fur #26211f, mint frames #8fe8d3, yellow to orange to magenta lenses.

| Where                              | File                           | Drawn from                       |
| ---------------------------------- | ------------------------------ | -------------------------------- |
| Android, computers, a reminder     | `icons/icon-192.png`, `-512`   | `icons/source/logo.svg`          |
| Android, cropped by the phone      | `icons/icon-maskable-512.png`  | `icons/source/logo-maskable.svg` |
| iPhone and iPad (they round it)    | `icons/apple-touch-icon.png`   | `icons/source/logo-square.svg`   |
| Browser tab, every page            | `icons/favicon.svg`, `-32.png` | `icons/favicon.svg`              |
| Android's status bar on a reminder | `icons/badge-96.png`           | `icons/source/badge.svg`         |

- The maskable drawing keeps the whole rat inside the middle 80% circle, which no phone crops.
- The tab one is simpler: bigger sunnies, a pale outline, no whiskers or teeth.
- The badge is white on see-through: Android uses only its outline, so a solid square shows as a block.
- To change one: edit its SVG, then save it as a PNG at the size in the file's name (180 px for the iPhone).

## Decisions

Owner, 24 Dec 2026, from the "Up to Scratch logo" design canvas:

- LG-A: the logo draws on what the app does, not on the name; dry humour, fine to show a manager. No crosses
  or stars, nothing like Hato Hone St John's, nothing American-looking.
- LG-B: the rat in sunnies, front on, in the exact colours of the streak rat ("B2"), over a pencil that is a
  syringe, a tally, a heart trace, a glove, a kit bag, and rats with a book or a syringe.
- LG-C: "we don't need the logo in the app so we don't have two rats": the top bar has the name only.
  The one exception is the Get the app screens, which show the icon to look for (GA-F).
- LG-D (Claude): the sunnies stay plain, with no brand's name or shape; the rat is never red (Red Rat is a New
  Zealand clothing brand).
