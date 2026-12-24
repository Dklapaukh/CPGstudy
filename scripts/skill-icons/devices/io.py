"""IO access: Arrow EZ-IO power driver with a yellow (45 mm) needle set."""
from studio import *

def build():
    P = photo(100, 480, 500)
    red = mat("red", (.36,.006,.035), .15, .36, coat=.35)
    dark = mat("dark", (.035,.045,.065), 0, .45)
    yellow = mat("yellow", (.95,.80,.01), 0, .25, trans=.25, coat=.3)
    steel = mat("steel", (.66,.69,.74), .8, .3)
    ring = mat("ring", (.05,.05,.06), 0, .5)
    axis = Vector((310,-150,0)).normalized()
    o = lathe("body", [(0,.35),(.02,.52),(.10,.60),(.35,.68),(1.0,.74),(1.85,.80),(1.90,.85),(2.02,.85),(2.07,.80),
                       (2.9,.79),(3.25,.74),(3.45,.62),(3.56,.42),(3.60,.15)], red)
    place(o, P(468,322), axis)
    # pistol grip with finger grooves
    grip = [(520,395),(487,440),(480,500),(482,570),(535,598),(552,640),(538,690),(558,738),(545,785),(548,830),(585,860),
            (650,866),(730,842),(784,790),(782,700),(772,600),(778,520),(700,420),(600,380)]
    pillow("grip", [P(*q)[:2] for q in grip], 1.45, .54, red)
    pillow("trigger", [P(*q)[:2] for q in ((498,446),(560,452),(574,490),(566,540),(538,552),(488,546),(484,500))], 1.60, .22, dark)
    ball("button", P(502,494,.1), (.30,.25,.62), dark)
    # needle hub and 15G needle with its black depth marks
    d = Vector((-150,72,0)).normalized(); start = Vector(P(474,322))
    o = lathe("hub", [(0,.50),(.25,.49),(.45,.36),(1.0,.31),(1.35,.33),(1.55,.44),(1.60,.52),(1.72,.52),(1.76,.46),(1.76,.1)], yellow)
    place(o, start, d)
    o = lathe("needle", [(1.6,.085),(4.05,.085),(4.38,.015)], steel, seg=40); place(o, start, d)
    for x in (2.25,2.85,3.45):
        o = lathe("mark", [(x,.09),(x+.09,.09)], ring, seg=40); place(o, start, d)
