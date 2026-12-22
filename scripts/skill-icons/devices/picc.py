"""PICC line: standard double-lumen, purple, with its winged hub, two clamps and red and purple ports."""
from studio import *

def build():
    P = photo(85, 462, 440)
    line = mat("line", (.34,.07,.42), 0, .36, coat=.2)
    purple = mat("purple", (.20,.05,.42), 0, .34, coat=.3)
    violet = mat("violet", (.30,.10,.75), 0, .32, coat=.3)
    red = mat("red", (.80,.02,.015), 0, .32, coat=.3)
    white = mat("white", (.88,.89,.92), 0, .4)
    lumen = mat("lumen", (.50,.45,.85), 0, .2, trans=.35, ior=1.1)
    dark = mat("dark", (.03,.01,.05), 0, .5)
    path = [(168,467,0),(300,425,0),(430,398,0),(560,380,0),(650,377,0),(740,397,0),(830,445,0),(878,505,0),(850,542,0),
            (780,520,.1),(690,455,.3),(600,375,.4),(530,330,.3),(430,265,.1),(330,241,0),(230,262,0),(130,335,0),(70,420,0),
            (46,500,0),(65,570,0),(110,603,0),(165,613,0)]
    tube("catheter", [P(*p) for p in path], .13, line)
    # hub with its two stitching wings
    o = lathe("hub", rounded([(0,.12),(.1,.16),(.8,.22),(1.5,.30),(2.05,.32),(2.12,.24)]), purple); place(o, P(158,612), (1,-.09,0))
    wing = [(228,618),(236,590),(246,580),(270,578),(279,590),(268,606),(262,622),(248,634),(244,655),(234,666),(212,664),(203,652),(204,634),(214,622)]
    pillow("wings", [P(x,y)[:2] for x, y in wing], .20, .08, purple, .05)
    for x, y in ((255,592),(224,644)):
        ball("hole", P(x,y,.13), (.09,.09,.05), white)
    # two extension lines, each to its own port
    for pts, m, a, b in (([(330,618,.1),(440,606,.15),(540,588,.15),(640,564,.1)], violet, (628,567), (746,542)),
                         ([(330,634,.1),(440,650,.15),(540,653,.15),(630,650,.1)], red, (618,651), (746,641))):
        tube("lumen", [P(*p) for p in pts], .10, lumen)
        place(lathe("port", rounded([(0,.10),(.03,.18),(.25,.22),(.45,.26),(.62,.20),(.9,.20),(1.05,.26),(1.36,.27),(1.40,.22)]), m), P(*a,.1), (b[0]-a[0],a[1]-b[1],0))
    # pinch clamps: a loop round the line with a white marker
    for cx, cy, m in ((412,622,purple),(538,598,purple)):
        k = Vector(P(cx,cy)); loop = [(-.55,-.30),(-.30,.10),(.10,.42),(.48,.40),(.52,.05),(.36,-.22),(-.05,-.42)]
        tube("clamp", [(k.x+x, k.y+y, .30) for x, y in loop+loop[:1]], .085, m)
        o = ball("marker", (k.x-.13,k.y-.05,.36), (.40,.25,.10), white); o.rotation_euler = (0,0,.75)
