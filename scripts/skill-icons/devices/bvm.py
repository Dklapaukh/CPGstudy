"""BVM ventilation: Ambu SPUR II with reservoir bag, red valve discs and mask."""
from studio import *

def build():
    P = photo(60, 370, 190)
    bag = mat("bag", (.86,.92,.95), 0, .38, trans=.2, coat=.2)
    clear = clear_plastic((.84,.91,.96), .12, .6)
    film = mat("film", (.93,.96,.98), 0, .22, trans=.6, ior=1.05)
    red = mat("red", (.90,.07,.03), 0, .35, coat=.3)
    white = mat("white", (.86,.89,.91), 0, .4)
    smoke = mat("smoke", (.50,.55,.60), 0, .2, trans=.45, ior=1.1)
    cushion = mat("cushion", (.62,.70,.76), 0, .3, coat=.3)
    # self-inflating bag, with a pair of raised ribs near each shoulder
    prof = []
    for i in range(121):
        x = -2.75+5.5*i/120; r = .62+1.08*max(0,cos(pi*x/5.9))**.75
        for c in (-1.55,-1.25,1.25,1.55): r += .055*math.exp(-((x-c)/.06)**2)
        prof.append((x,r))
    o = lathe("bag", prof, bag); o.location = P(404,170); o.scale = (.92,1.04,1.04)
    tube("handle", [P(330,122,.2),P(312,75,.2),P(345,42,.2),P(395,32,.2),P(435,52,.2),P(452,84,.2)], .10, white)
    # inlet valve and reservoir bag
    box("inlet", P(232,167), (1.05,1.15,1.05), clear, .14)
    o = lathe("disc", [(0,.40),(.14,.40),(.2,.34)], red, seg=48); place(o, P(233,167,.50), (0,0,1))
    def crumple(a, t):
        w = smooth(.2,1.5,a)*(1-smooth(3.0,3.4,a))
        return w*(.10*sin(5*t+2.3*a)+.08*sin(9*t-3.1*a+1)+.06*sin(14*t+5*a))
    o = lathe("reservoir", rounded([(0,.42),(.2,.46),(.6,1.0),(1.0,1.6),(1.5,2.2),(2.0,2.45),(2.5,2.3),(2.95,1.75),(3.25,1.0),(3.4,.2)], 10), film, seg=160, disp=crumple)
    place(o, P(210,167), (-1,.001,0)); o.scale = (.9,1.1,.62)
    # patient valve, red disc, exhaust cap
    o = lathe("neck", [(0,.62),(.3,.5),(.6,.48)], bag); o.location = P(550,172)
    box("valve", P(598,176), (.95,1.05,1.05), clear, .14)
    o = lathe("disc", [(0,.33),(.14,.33),(.2,.27)], red, seg=48); place(o, P(597,178,.5), (0,0,1))
    o = lathe("cap", rounded([(0,.52),(.15,.60),(.75,.60),(.82,.52),(1.05,.50),(1.25,.36),(1.28,.1)], 4), white); o.location = P(622,178)
    box("port", P(612,135), (.42,.55,.42), white, .08)
    # face mask, cushion down
    o = lathe("mask", rounded([(0,.36),(.45,.38),(.55,.50),(.9,.85),(1.35,1.18),(1.75,1.40)]), smoke); place(o, P(618,212), (0,-1,0)); o.scale = (1,1.15,1)
    o = lathe("cushion", rounded([(1.62,1.25),(1.66,1.52),(1.80,1.66),(2.0,1.70),(2.2,1.62),(2.32,1.40),(2.30,1.2)]), cushion); place(o, P(618,212), (0,-1,0)); o.scale = (1,1.15,1)
