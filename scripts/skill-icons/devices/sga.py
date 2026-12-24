"""Supraglottic airway: i-gel, size 4 green, seen from behind."""
from studio import *

def build():
    P = photo(45, 220, 225)
    body = mat("body", (.80,.88,.89), 0, .2, trans=.35, ior=1.08, coat=.3)
    gel = mat("gel", (.10,.62,.42), 0, .22, trans=.18, coat=.35)
    pale = mat("pale", (.55,.82,.74), 0, .22, trans=.2, coat=.3)
    green = mat("green", (.0,.46,.27), 0, .35, coat=.2)
    white = mat("white", (.90,.92,.93), 0, .35)
    inner = mat("inner", (.62,.72,.75), 0, .3)
    spine = [(352,133),(315,143),(270,163),(228,191),(190,224),(160,252)]
    o = tube("stem", [(*P(x,y),r) for (x,y),r in zip(spine,(.62,.64,.66,.68,.72,.70))], .66, body); o.scale = (1,1,.78)
    tube("channel", [(*P(x,y)[:2],.42) for x,y in spine[:-1]], .13, inner)   # the airway inside
    # the cuff: a soft leaf shape with a groove down the middle
    c = [Vector(q) for q in spline([(P(*q)[0],P(*q)[1],w,d) for q,w,d in (((190,224),.76,.60),((158,254),.92,.64),((130,275),1.12,.66),
         ((98,298),1.22,.62),((66,320),1.05,.50),((44,336),.68,.36),((32,345),.10,.08))], 8)]
    def leaf(n, part, m, grow=1):
        rows = []
        for i in part:
            a, b = c[max(i-1,0)], c[min(i+1,len(c)-1)]; t = Vector((b[0]-a[0],b[1]-a[1])).normalized(); nx, ny = -t.y, t.x; row = []
            for j in range(64):
                u = 2*pi*j/64; v = cos(u); h = sin(u)*c[i][3]*(1-.34*math.exp(-(v/.13)**2)*smooth(4,14,i))
                row.append((c[i][0]+nx*v*c[i][2]*grow, c[i][1]+ny*v*c[i][2]*grow, h*grow))
            rows.append(row)
        v, f = grid(rows, True); f += [tuple(range(64)), tuple(range(len(v)-64,len(v)))]
        return mesh(n, v, f, m)
    k = len(c); leaf("throat", range(0,14), pale); leaf("cuff", range(13,k), gel)
    # green collar with its hook ring, then the 15 mm connector
    d = (Vector(P(405,104))-Vector(P(352,133))).normalized()
    o = lathe("collar", [(0,.60),(.03,.78),(.10,.82),(.26,.82),(.32,.76),(.34,.5)], green); place(o, P(352,133), d); 
    tube("hook", [P(366,146,.3),P(382,152,.35),P(385,164,.35),P(375,173,.35),P(365,166,.35),P(366,152,.3)], .09, green)
    o = lathe("connector", [(.3,.44),(1.25,.42),(1.28,.38),(1.28,.30),(.5,.30)], white); place(o, P(352,133), d)
