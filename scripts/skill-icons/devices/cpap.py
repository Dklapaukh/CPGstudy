"""CPAP: O-Two single-use system, orange valve with manometer, clear mask, grey head harness."""
from studio import *

def build():
    clear = clear_plastic((.80,.90,.97), .10, .72)
    cushion = mat("cushion", (.72,.84,.93), 0, .2, trans=.45, ior=1.08)
    orange = mat("orange", (1,.24,.02), 0, .22, trans=.25, coat=.4)
    blue = mat("blue", (.02,.06,.55), 0, .35)
    grey = mat("grey", (.26,.28,.28), 0, .9)
    white = mat("white", (.84,.89,.93), 0, .3, trans=.2)
    red = mat("red", (.85,.05,.02), 0, .4); green = mat("green", (.02,.50,.12), 0, .4)
    steel = mat("steel", (.45,.48,.52), .7, .35)
    # mask: axis along x, patient side at +x, taller than it is wide
    for n, pr, m in (("dome", [(.0,.55),(.25,.62),(.45,1.0),(.9,1.55),(1.5,1.95),(2.1,2.15)], clear),
                     ("cushion", [(1.95,1.95),(2.0,2.25),(2.2,2.42),(2.5,2.45),(2.8,2.30),(2.92,2.0),(2.85,1.8)], cushion)):
        o = lathe(n, pr, m, cap=False); o.scale = (1,1.22,1)
    lathe("ring", [(.05,.6),(.07,.98),(.12,1.04),(.26,1.04),(.31,.98),(.33,.6)], blue)
    # orange valve with finger tabs
    lathe("valve", [(.1,.52),(-.45,.56),(-.5,.70),(-.75,.72),(-.8,.62),(-1.5,.58),(-1.6,.46),(-2.4,.34),(-2.5,.24)], orange)
    for i in range(4):
        a = pi/4+i*pi/2; b = box("tab", (0,0,0), (.85,.16,.62), orange, .07)
        b.location = (-1.35,-.85*sin(a),.85*cos(a)); b.rotation_euler = (a,0,0)
    tube("line", [(-2.4,0,0),(-3.4,-.25,0),(-4.6,-.95,0),(-5.6,-2.0,0)], .17, white)
    # manometer hanging from the valve
    o = lathe("stem", [(0,.18),(.9,.18)], white); place(o, (-.6,-.5,.2), (.10,-1,.1))
    m = place(lathe("gauge", [(.8,.30),(.85,.46),(3.0,.46),(3.05,.38)], clear, seg=8), (-.6,-.5,.2), (.10,-1,.1))
    place(lathe("low", [(1.0,.36),(1.25,.36)], red), (-.6,-.5,.2), (.10,-1,.1))
    place(lathe("mid", [(1.4,.30),(2.0,.30)], green), (-.6,-.5,.2), (.10,-1,.1))
    place(lathe("spring", [(2.0+.9*i/60,.24+.05*cos(2*pi*6*i/60)) for i in range(61)], steel), (-.6,-.5,.2), (.10,-1,.1))
    # harness: an upper and a lower strap round the back of the head, joined behind
    for y0, y1, y2 in ((.85,2.0,2.5),(-.85,-1.7,-1.5)):
        ribbon("strap", [(.0,y0,.95),(.7,y0*1.15,1.7),(2.3,y1*.85,2.75),(4.4,y1,2.75),(6.1,y2,1.6),(6.7,y2,0),(6.1,y2,-1.6),
                         (4.4,y1,-2.75),(2.3,y1*.85,-2.75),(.7,y0*1.15,-1.7),(.0,y0,-.95)], .85, .12, grey, (.12 if y0 > 0 else -.12,1,0), .04)
        ball("stud", (.35,y0*1.05,1.42), (.15,.15,.15), blue)
    for z in (-.9,.9):
        ribbon("join", [(6.45,2.5,z),(6.85,1.5,z*.7),(6.95,.5,z*.6),(6.85,-.5,z*.7),(6.45,-1.5,z)], .8, .12, grey, (0,0,1), .04)
    root.rotation_euler = (math.radians(6),math.radians(24),math.radians(14))
