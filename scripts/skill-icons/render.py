"""Renders skill pictures, then one sheet to check them on.

  python3 render.py <skill id>... [--final] [--out <folder>]     needs `pip install bpy pillow`

A draft is quick (48 samples); --final is what goes in the app (256). The sheet shows each one
large, then at 48 px on light and dark, as the skill cards do.
"""
import importlib.util, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

def render_one(skill, path, samples):
    # by path, not by name: a skill id can match one of Python's own modules (io)
    spec = importlib.util.spec_from_file_location("device", f"{HERE}/devices/{skill}.py")
    device = importlib.util.module_from_spec(spec); spec.loader.exec_module(device)
    device.build()
    import studio
    studio.render(path, 512, samples)

def sheet(skills, out):
    from PIL import Image
    cell, across = 400, min(4, len(skills)); down = -(-len(skills)//across)
    im = Image.new("RGB", (cell*across, (cell+70)*down), "white")
    for i, skill in enumerate(skills):
        x, y = i % across*cell, i//across*(cell+70)
        a = Image.open(f"{out}/{skill}.png"); big = a.resize((cell,cell),3); small = a.resize((48,48),3)
        im.paste(big, (x,y), big); im.paste((27,30,36), (x+cell//2,y+cell,x+cell,y+cell+70))
        for sx in (x+70, x+cell//2+70): im.paste(small, (sx,y+cell+11), small)
    im.save(f"{out}/sheet.png")

if __name__ == "__main__":
    args = sys.argv[1:]; final = "--final" in args; out = "/tmp/skill-pictures"
    if "--out" in args: i = args.index("--out"); out = args[i+1]; del args[i:i+2]
    if args[0] == "--one": render_one(args[1], args[2], int(args[3])); sys.exit()
    skills = [a for a in args if not a.startswith("--")]; os.makedirs(out, exist_ok=True)
    for skill in skills:                       # a fresh Blender for each
        r = subprocess.run([sys.executable, __file__, "--one", skill, f"{out}/{skill}.png", "256" if final else "48"],
                           capture_output=True, text=True)
        if r.returncode: sys.exit(f"{skill} failed:\n{r.stderr[-1500:]}")
    sheet(skills, out); print(f"{out}/sheet.png")
