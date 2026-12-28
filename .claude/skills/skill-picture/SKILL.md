---
name: skill-picture
description: Make, change or add the realistic equipment pictures on the skill cards ("Choose skills and techniques") in the CPGstudy repo. Use when the owner asks for a skill picture or icon, sends a photo of a device for one, or approves a drafted one.
---

# Make a skill picture

The style is in plan section 8.2, "Skill pictures"; the decision is SK-AX in `docs/skills-log-decisions.md`.
Tools are in `scripts/skill-icons/`: `studio.py` (shapes, materials, lights, camera), one file per
device in `devices/<skill id>.py`, `render.py` and `add.py`. Set-up: `pip install bpy pillow`.

## 1. Start from a photo

- Never model from memory: the first cannula took three redraws. If the owner has not sent a photo
  of the device, ask for one clear side-on photo of each, all in one message. Take the brand from
  the table below and add new ones to it.
- Read positions and proportions off the photo in pixels before writing anything.
- One object for one skill, unless the owner names two (`cric`, `finger`). A hands-on skill with no
  equipment (relocations, breech, Epley) gets no picture: its card shows the name only.

## 2. Model it

- Read `studio.py`'s function list and the one device most like the new one, not all of them:
  tubes and balloons `ett`, a body with a grip `io`, straps `haemorrhage` and `cpap`, clear plastic
  and dials `peep`, bags and masks `bvm`, soft moulded shapes `sga`, metal `laryngoscopy`,
  a hand `finger`, flat sheets `chest-seal`, a boxed machine `ventilation`. `scalpel(...)` is in the studio.
- `P = photo(scale, cx, cy)` takes the photo's own pixels and turns the object square to the
  camera, so a side-on photo can be copied point by point. For a three-quarter view, build along x
  and set `root.rotation_euler` instead (`peep`, `cpap`).
- Keep lengths true. Thicken only parts too thin to see at 48 px. No text, numbers or brand marks.
- Colours are linear, so they come out lighter than typed: a deep red is about (.36, .006, .035).
- Round rims with `rounded(...)`; corners in a profile otherwise show as flat facets.

## 3. Draft, look, fix

- Model the whole batch, then `python3 scripts/skill-icons/render.py <id> <id>...` (about 8 s
  each) and Read the one sheet it names: large, then 48 px on light and dark.
- Fix everything seen in one pass, redraft only those, then `--final` (about 1 min each).

## 4. Show the owner

- Send the final sheet and say what was guessed. Push the device files to `dev` (they change
  nothing in the app), but add no picture to the app until the owner approves it.

## 5. Add the approved ones

- `python3 scripts/skill-icons/add.py <id> <id>...` does the image, `picture: true` and
  `version.json`. The tests check the three agree.
- Update the table below, add a changelog line, then `npm run check`, commit and push to `dev`.

## The owner's equipment

| Skill id       | Device                                       | Picture    |
| -------------- | -------------------------------------------- | ---------- |
| `laryngoscopy` | Macintosh blade and handle                   | In the app |
| `iv`           | BD Insyte Autoguard, 18G, no wings           | In the app |
| `ett`          | Parker Flex-Tip, cuffed                      | In the app |
| `io`           | Arrow EZ-IO driver, yellow needle set        | In the app |
| `haemorrhage`  | C-A-T Gen 7, orange                          | In the app |
| `bvm`          | Ambu SPUR II                                 | In the app |
| `peep`         | Ambu disposable PEEP valve                   | In the app |
| `cpap`         | O-Two single-use, with manometer             | In the app |
| `sga`          | i-gel, size 4 (green)                        | In the app |
| `needle`       | Long cannula over needle, tan hub, lilac cap | In the app |
| `finger`       | Gloved finger and disposable scalpel         | In the app |
| `cric`         | Disposable scalpel and the cuffed ETT        | In the app |
| `ventilation`  | Weinmann MEDUMAT Standard, in its frame      | In the app |
| `chest-seal`   | HyFin Vent, single                           | In the app |
| `stoma`        | Standard cuffed tracheostomy tube            | In the app |
| `picc`         | Standard double-lumen PICC, purple           | In the app |
| `opa`          | One-piece Guedel, size 3 (orange)            | Drafted    |
| `npa`          | Clear blue PVC, fixed trumpet flange         | Drafted    |

"Drafted" means modelled and shown to the owner, not yet approved.
