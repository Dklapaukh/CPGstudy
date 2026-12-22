"""Puts approved skill pictures in the app: python3 add.py <skill id>... [--from <folder>]

For each: scales its final render to 144 px as icons/skills/<id>.png, sets `picture: true` on the
skill in content/skills-log.js and lists the file in version.json. Safe to run again.
"""
import json, os, re, subprocess, sys
from PIL import Image
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
args = sys.argv[1:]; source = "/tmp/skill-pictures"
if "--from" in args: i = args.index("--from"); source = args[i+1]; del args[i:i+2]

listing = f"{REPO}/content/skills-log.js"; text = open(listing).read()
published = f"{REPO}/version.json"; version = json.load(open(published))
for skill in args:
    # a skill's whole { ... } entry, on one line or several
    entry = re.search(r"\{[^{}]*\bid: '" + re.escape(skill) + r"'[^{}]*\bgroup:[^{}]*\}", text)
    if not entry: sys.exit(f"No skill with the id {skill} in content/skills-log.js")
    if "picture:" not in entry[0]:
        text = text[:entry.end()-1].rstrip().rstrip(",") + ", picture: true }" + text[entry.end():]
    Image.open(f"{source}/{skill}.png").resize((144,144), Image.LANCZOS).save(
        f"{REPO}/icons/skills/{skill}.png", optimize=True)
    if f"icons/skills/{skill}.png" not in version["files"]: version["files"].append(f"icons/skills/{skill}.png")
open(listing, "w").write(text)
with open(published, "w") as out: json.dump(version, out, indent=2, ensure_ascii=False); out.write("\n")
subprocess.run(["npx", "prettier", "--write", listing, published], cwd=REPO, check=True, stdout=subprocess.DEVNULL)
print("Added:", ", ".join(args))
