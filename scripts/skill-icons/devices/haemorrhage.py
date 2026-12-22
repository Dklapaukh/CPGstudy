"""Haemorrhage control: orange C-A-T Gen 7 tourniquet, folded, windlass locked in its clip."""
from studio import *

def build():
    strap = mat("strap", (1,.20,.012), 0, .75)
    loop = mat("loop", (.88,.075,.008), 0, .95)
    plastic = mat("plastic", (.60,.10,.008), 0, .42, coat=.15)
    white = mat("white", (.90,.90,.91), 0, .85)
    def folded(n, x0, x1, half, z0, z1, m):            # one flat fold of strap with round ends
        r = (z1-z0)/2; c = (z0+z1)/2
        pts = [(x0+r-r*sin(pi*i/10), 0, c-r*cos(pi*i/10)) for i in range(11)]+[(x1-r+r*sin(pi*i/10), 0, c+r*cos(pi*i/10)) for i in range(11)]
        rows = [[(x,y,z) for x,_,z in pts] for y in (-half,-half+.06,half-.06,half)]
        v, f = grid(rows, True); k = len(pts); f += [tuple(range(k)), tuple(range(3*k,4*k))]
        return mesh(n, v, f, m, bevel=.05)
    folded("under", -4.7, 5.0, 1.65, 0, .55, loop)
    folded("band", -4.9, .4, 1.6, .5, 1.0, strap)
    folded("velcro", 1.0, 5.3, 1.65, .5, 1.05, loop)
    folded("velcro2", 2.9, 4.9, 1.62, 1.0, 1.45, loop)
    # stabilisation plate and buckle bars across the strap
    box("plate", (-1.2,0,.42), (6.2,3.75,.2), plastic, .09)
    for x in (-3.75,-1.35): box("bar", (x,0,1.02), (.42,3.95,.42), plastic, .12)
    for s in (-1,1): box("side", (-2.55,s*1.86,.80), (2.8,.26,.55), plastic, .10)
    # windlass clip: two hooks standing either side of the strap
    cx = 1.75
    for s in (-1,1):
        ribbon("hook", [(cx-.62,s*.95,.9),(cx-.72,s*.95,1.6),(cx-.55,s*.95,2.2)], 1.25, .24, plastic, (0,1,0), .07)
        ribbon("hook", [(cx+.62,s*.95,.9),(cx+.72,s*.95,1.6),(cx+.55,s*.95,2.2)], 1.25, .24, plastic, (0,1,0), .07)
    box("base", (cx,0,.98), (1.5,3.5,.26), plastic, .1)
    # the windlass, ribbed at both ends, lying through the clip across the band
    ribs = []
    for i in range(121):
        x = -5.0+10*i/120; e = abs(x)
        ribs.append((x, (.36 if e < 2.6 else .40+.07*cos(2*pi*(e-2.6)/.6)) if e < 4.9 else .30))
    o = lathe("windlass", ribs, plastic); place(o, (-.45,-.15,1.78), (1,.30,.015))
    # inner band rising through the windlass slot
    ribbon("inner", [(-2.5,-.3,1.02),(-1.5,-.3,1.25),(-.6,-.25,1.95),(.2,-.2,1.3),(.9,-.15,1.05)], 1.7, .10, strap, (0,1,0))
    # white time strap over the clip
    ribbon("time", [(cx-1.0,-.05,1.1),(cx-.92,-.05,2.0),(cx-.45,-.05,2.5),(cx+.45,-.05,2.5),(cx+.92,-.05,2.0),(cx+1.0,-.05,1.1)], 2.7, .14, white, (0,1,0), .05)
    root.rotation_euler = (math.radians(8),0,math.radians(16))
