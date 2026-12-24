"""Tracheostomy: standard cuffed tube with its neck flange, 15 mm connector and blue pilot balloon."""
from studio import *

def build():
    clear = clear_plastic((.84,.92,.97), .10, .78)
    cuff = mat("cuff", (.80,.89,.95), 0, .22, trans=.45, ior=1.08, coat=.2)
    flange = mat("flange", (.82,.88,.93), 0, .32, trans=.12, coat=.3)
    white = mat("white", (.88,.90,.93), 0, .38)
    blue = mat("blue", (.02,.48,.70), 0, .3, trans=.2, coat=.3)
    line = mat("line", (.05,.26,.62), 0, .45)
    dark = mat("dark", (.07,.09,.12), 0, .5)
    R = 4.4; r = .64                           # a quarter turn, 7 cm long; opening towards the lungs at the end
    def arc(a, out=0): return ((R+out)*sin(a), -R+(R+out)*cos(a), 0)
    end = math.radians(96)
    tube("shaft", [arc(end*i/20) for i in range(21)], r, clear)
    tube("line", [(*arc(end*i/20)[:2], r*.98) for i in range(21)], .055, line)
    place(lathe("opening", [(-.02,.46),(.03,.46)], dark), arc(end), (cos(end),-sin(end),0))
    tube("cuff", [(*arc(math.radians(50+36*i/40)), .64+.46*sin(pi*i/40)**.55) for i in range(41)], 1, cuff, False)
    # neck flange: wings either side, swept slightly back to follow the neck, with a slot in each for the tie
    rows = []
    for i in range(97):                        # closer together at the tips, so they come out round
        z = -4.1*cos(pi*i/96); e = abs(z)/4.1
        h = .02+(1.40-.62*smooth(.10,.85,e))*math.sqrt(max(0, 1-max(0,(e-.80)/.20)**2))
        rows.append([(-.05+.75*e*e, h*q, z) for q in (-1,-.8,-.4,0,.4,.8,1)])
    mesh("flange", *grid(rows), flange, solid=.24, bevel=.05)
    for s in (-1,1): box("slot", (.50,0,s*3.42), (.34,.62,.26), dark, .08)
    # connector standing out of the flange
    lathe("collar", rounded([(-.05,.7),(-.08,.98),(-.35,1.0),(-.50,.92),(-.52,.7)]), flange)
    lathe("connector", [(-.4,.80),(-.62,.80),(-.70,.84),(-1.95,.79),(-2.0,.75),(-2.0,.60),(-.5,.60)], white)
    lathe("bore", [(-1.3,.60),(-1.25,.60)], dark)
    # pilot line and balloon
    tube("pilot", [(.35,.55,.55),(-.2,1.35,1.0),(-.5,2.2,1.5),(.3,2.8,2.0),(1.5,2.5,2.2),(2.5,2.3,2.2)], .085, white)
    place(lathe("balloon", rounded([(0,.10),(.1,.2),(.32,.44),(.8,.50),(1.15,.42),(1.4,.24),(1.45,.22),(1.95,.22),(2.0,.16)]), blue), (2.4,2.3,2.2), (1,-.12,0))
    root.rotation_euler = (math.radians(24),math.radians(48),0)
