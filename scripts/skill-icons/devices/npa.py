"""Nasopharyngeal airway: soft clear blue PVC, with its trumpet flange and bevelled tip."""
from studio import *

def build():
    P = photo(45, 330, 560)
    soft = mat("soft", (.22,.50,.80), 0, .20, trans=.38, ior=1.10, coat=.35)
    inner = mat("inner", (.05,.17,.36), 0, .45)
    line = mat("line", (.72,.86,.96), 0, .4)
    # the shaft: a smooth curve whose last ring is cut at a slant, facing the viewer
    path = [Vector(q) for q in spline([P(x,y) for x,y in ((415,335),(426,430),(424,520),(404,602),(366,674),(306,744),(238,808))], 12)]
    r, seg, bevel, rows = .70, 64, 1.05, []
    n = len(path)
    for i, c in enumerate(path):
        t = (path[min(i+1,n-1)]-path[max(i-1,0)]).normalized(); side = Vector((-t.y,t.x,0))
        slant = bevel*smooth(n-16, n-1, i)     # grows towards the tip, so the rings never cross
        rows.append([tuple(c+side*r*cos(a)+Vector((0,0,1))*r*sin(a)-t*slant*sin(a)) for a in (2*pi*j/seg for j in range(seg))])
    v, f = grid(rows, True); mesh("shaft", v, f, soft)
    # the open end: a rounded rim with the dark bore inside it
    last = [Vector(q) for q in rows[-1]]; middle = sum(last, Vector())/seg
    tube("rim", [tuple(q) for q in last]+[tuple(last[0])], .075, soft, False)
    ring = [tuple(middle+(q-middle)*.88) for q in last]
    mesh("bore", ring, [tuple(range(seg))], inner)
    tube("line", [(q.x+.12,q.y,q.z+r*.97) for q in path[4:-22]], .05, line)   # the X-ray line
    # the trumpet flange, tipped towards the viewer
    up = Vector((-.05,.70,.71)).normalized(); top = Vector(P(414,318,.1))
    place(lathe("flange", rounded([(-.95,.68),(-.55,.76),(-.28,1.02),(-.10,1.34),(.02,1.48),(.12,1.46),(.16,1.30),(.08,1.02),(-.05,.72)]), soft, cap=False), top, up)
    place(lathe("mouth", [(-.05,.72),(-.03,.72)], inner), top, up)
