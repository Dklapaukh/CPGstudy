"""Mechanical ventilation: Weinmann MEDUMAT Standard in its carrying frame, with the hose, valve and mask."""
from studio import *

def build():
    P = photo(90, 555, 540)
    shell = mat("shell", (.72,.74,.76), 0, .42, coat=.2)
    panel = mat("panel", (.80,.82,.84), 0, .35)
    grey = mat("grey", (.36,.40,.46), 0, .4)
    black = mat("black", (.018,.020,.024), 0, .45, coat=.15)
    strap = mat("strap", (.02,.022,.025), 0, .85)
    handle = mat("handle", (.07,.08,.095), 0, .42, coat=.2)
    lcd = mat("lcd", (.62,.68,.72), 0, .2, emit=.15)
    white = mat("white", (.90,.91,.92), 0, .35)
    hose = mat("hose", (.66,.77,.86), 0, .22, trans=.35, ior=1.1)
    valve = mat("valve", (.10,.34,.85), 0, .25, trans=.15, coat=.4)
    clear = clear_plastic((.80,.90,.97), .10, .60)
    def slab(n, x0, y0, x1, y1, z, d, m, bevel):   # a block from its photo corners, front face at z
        a, b = P(x0,y0), P(x1,y1); box(n, ((a[0]+b[0])/2,(a[1]+b[1])/2,z-d/2), (b[0]-a[0],a[1]-b[1],d), m, bevel)
    # soft side pouches with their black straps, and the frame between them
    for x0, x1, s in ((150,372,-1),(738,950,1)):
        slab("pouch", x0,335,x1,655, .35, 2.9, shell, .62)
        xm = x0+(x1-x0)*(.62 if s < 0 else .42)
        slab("strap", xm-13,331,xm+13,659, .40, 3.0, strap, .10)
        slab("buckle", xm-32,318,xm+32,346, .15, .8, handle, .08)
        slab("clip", xm-20,590,xm+20,625, .52, .4, handle, .08)
    slab("frame", 352,335,758,655, .10, 2.4, shell, .16)
    slab("recess", 364,362,752,645, .16, .3, black, .06)
    # ventilator front: black panel, grey key strip, screen, dial and three keys
    slab("front", 376,378,698,632, .52, .7, panel, .10)
    slab("face", 388,390,622,622, .57, .2, black, .05)
    slab("keys", 618,390,686,622, .57, .2, grey, .05)
    slab("screen", 404,404,606,532, .62, .1, lcd, .03)
    for y, c in ((418,(.02,.42,.52)),(446,(.95,.62,.03)),(474,(.95,.28,.02)),(502,(.85,.09,.02))):
        slab("row", 411,y-12,470,y+12, .66, .08, mat("row", c, 0, .4), .02)
    for y in (446,474,502): slab("line", 484,y-4,590,y+4, .65, .06, grey, .01)
    place(lathe("dial", rounded([(0,.27),(.22,.27),(.30,.23),(.32,.05)]), white), P(512,577,.55), (0,0,1))
    for y in (437,492,577): place(lathe("key", rounded([(0,.20),(.08,.20),(.12,.16),(.13,.03)]), white), P(652,y,.55), (0,0,1))
    # carrying handle
    for x in (392,668): slab("post", x-24,285,x+24,342, -.6, .7, handle, .12)
    ribbon("grip", [P(376,300,-.95),P(420,276,-.95),P(530,262,-.95),P(640,276,-.95),P(684,300,-.95)], .62, .26, handle, (0,0,1), .09)
    # hose from the port on the right, looping in front to the patient valve and the mask
    slab("port", 706,395,748,470, .45, .5, black, .06)
    tube("hose", [P(727,432,.4),P(742,470,1.0),P(790,560,1.35),P(850,660,1.4),P(830,752,1.5),P(720,790,1.6),P(560,796,1.7),P(470,780,1.8)], .20, hose)
    place(lathe("body", [(-.6,.24),(-.5,.30),(1.6,.30),(1.7,.24)], clear), P(385,765,1.8), (1,-.08,0))
    place(lathe("disc", rounded([(-.12,.40),(-.10,.54),(.0,.58),(.16,.56),(.22,.46),(.23,.05)]), valve), P(400,762,2.0), (0,0,1))
    m = P(262,748,1.6)
    o = lathe("mask", rounded([(0,.26),(.25,.30),(.4,.55),(.75,.82),(1.1,.95)]), clear, cap=False); place(o, P(338,762,1.8), (-1,.10,-.1))
    o = lathe("cushion", rounded([(.92,.86),(.90,1.02),(1.08,1.14),(1.32,1.10),(1.40,.92),(1.28,.78)]), black); place(o, P(338,762,1.8), (-1,.10,-.1))
    turn = Vector((0,0,1)).rotation_difference(Vector((-.26,.22,1)))
    root.rotation_quaternion = root.rotation_quaternion @ turn
