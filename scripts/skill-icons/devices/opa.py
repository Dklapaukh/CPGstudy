"""Oropharyngeal airway: one-piece Guedel, size 3 (orange), standing on its flange."""
from studio import *

def build():
    P = photo(18, 535, 365)
    clear = mat("clear", (.80,.86,.88), 0, .16, trans=.45, ior=1.10, coat=.3)
    orange = mat("orange", (.90,.22,.008), 0, .32, coat=.3)
    dark = mat("dark", (.16,.07,.03), 0, .5)
    up = Vector((.02,.93,.36))                 # leaning towards the viewer, so the flange shows
    base = Vector(P(553,440))
    flange = lathe("flange", rounded([(0,1.2),(0,1.75),(.05,1.93),(.16,1.96),(.27,1.90),(.31,1.7),(.31,.9)]), orange)
    place(flange, base, up)
    block = lathe("bite block", rounded([(.2,1.22),(.45,1.10),(1.0,1.08),(2.5,1.06),(2.75,.98),(2.9,.80),(2.92,.4)]), orange)
    place(block, base, up); block.scale = (1,.80,1)
    # the curved channel, with the coloured core running along its inside edge
    z = 1.0
    curve = [(554,398),(560,372),(563,350),(557,326),(541,307),(519,296),(497,292)]
    tube("channel", [(*P(x,y,z), r) for (x,y),r in zip(curve,(.74,.74,.72,.70,.68,.67,.68))], .7, clear)
    inside = [(547,398),(551.5,372),(553.5,350),(547,331),(534,316),(516,306),(496,303)]
    tube("core", [P(x,y,z+.50) for x,y in inside], .17, orange)
    # the soft coloured rim round the opening at the tip
    end = Vector(P(495,292,z)); out = Vector((-.80,.12,.58)).normalized()
    place(lathe("rim", rounded([(-.16,.62),(-.12,.80),(.05,.88),(.20,.80),(.24,.62),(.20,.50),(.05,.47)]), orange), end, out)
    place(lathe("opening", [(.02,.50),(.05,.50)], dark), end, out)
