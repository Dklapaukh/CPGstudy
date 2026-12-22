"""Chest seal: HyFin Vent, out of its packet: clear square sheet, three vent channels, red pull tab."""
from studio import *

def build():
    P = photo(38, 284, 366)
    sheet = mat("sheet", (.42,.58,.72), 0, .20, trans=.42, ior=1.1, coat=.3)
    pad = mat("pad", (.78,.87,.94), 0, .24, trans=.30, ior=1.1, coat=.4)
    liner = mat("liner", (.70,.80,.88), 0, .18, trans=.45, ior=1.08)
    red = mat("red", (.80,.018,.03), 0, .35, coat=.3)
    def flat(pts): return [P(x,y)[:2] for x, y in pts]
    def corners(pts, r, steps=6):              # a polygon with its corners rounded by r pixels
        out = []
        for i, (x, y) in enumerate(pts):
            v = Vector((x,y)); a = Vector(pts[i-1])-v; b = Vector(pts[(i+1) % len(pts)])-v
            p, q = v+a.normalized()*min(r, a.length*.45), v+b.normalized()*min(r, b.length*.45)
            out += [tuple((1-t)**2*p+2*t*(1-t)*v+t*t*q) for t in (k/steps for k in range(steps+1))]
        return flat(out)
    pillow("liner", corners([(115,160),(285,160),(285,300),(115,300)], 30), .06, .025, liner, -.07, False)
    pillow("tab", flat([(122+77*(1-cos(pi*i/24)), 236-72*sin(pi*i/24)) for i in range(25)]), .08, .035, red, .0, False)
    pillow("sheet", corners([(115,228),(453,228),(453,570),(115,570)], 42), .09, .04, sheet, 0, False)
    # the three raised pads; the gaps between them are the vent channels that meet over the wound
    for pts, r in (([(124,237),(428,237),(322,344),(262,346),(226,384),(124,384)], 16),
                   ([(445,254),(445,540),(334,434),(320,398),(334,362)], 14),
                   ([(124,414),(226,414),(262,452),(322,454),(428,561),(124,561)], 16)):
        pillow("pad", corners(pts, r), .15, .06, pad, .06, False)
    root.rotation_quaternion = root.rotation_quaternion @ Vector((1,0,0)).rotation_difference(Vector((1,.16,-.22)))
