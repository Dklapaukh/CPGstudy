"""Endotracheal tube: Parker Flex-Tip, cuffed, with its beak-shaped tip and blue pilot balloon."""
from studio import *

def build():
    P = photo(40, 210, 220)
    clear = clear_plastic((.88,.94,.98), .10, .85)
    cuff = mat("cuff", (.86,.92,.96), 0, .25, trans=.45, ior=1.08)
    white = mat("white", (.86,.89,.92), 0, .4, trans=.1)
    blue = mat("blue", (.02,.48,.70), 0, .3, trans=.2, coat=.3)
    dark = mat("dark", (.06,.08,.11), 0, .5)
    line = mat("line", (.10,.34,.62), 0, .5)
    r = .36
    path = [(393,122),(388,165),(368,212),(335,258),(288,300),(235,328),(180,345),(120,355),(66,360)]
    tube("shaft", [(*P(x,y), r) for x,y in path]+[(*P(46,361),.35),(*P(32,361),.28),(*P(19,358),.18),(*P(7,351),.05)], r, clear)
    tube("line", [(*P(x,y)[:2], r*.96) for x,y in path[1:-2]], .035, line)
    # the side eye and the two black depth bands
    ball("eye", P(48,359,.30), (.24,.13,.07), dark)
    for a, b in (((150,351),(141,352.5)),((168,347.5),(159,349.5))):
        tube("band", [P(*a),P(*b)], r*1.04, dark, False)
    o = lathe("cuff", rounded([(-.80,.37),(-.74,.52),(-.55,.74),(-.25,.84),(.25,.84),(.55,.74),(.74,.52),(.80,.37)]), cuff)
    place(o, P(93,357.5), (1,.06,0))
    # 15 mm connector
    o = lathe("connector", [(-.35,.30),(-.02,.34),(0,.74),(.05,.80),(.17,.80),(.22,.74),(.24,.56),(1.42,.53),(1.45,.50),(1.45,.40),(.3,.40)], white)
    place(o, P(394,116), (.03,1,0))
    # pilot line and balloon
    tube("pilot", [P(377,196,.2),P(384,160,.5),P(366,136,.5),P(322,146,.3),P(272,180,.2),P(262,222,.2),P(250,262,.2),P(215,282,.2),P(182,285,.2)], .075, white)
    o = lathe("balloon", rounded([(0,.10),(.1,.2),(.32,.44),(.8,.50),(1.15,.42),(1.4,.24),(1.45,.22),(1.95,.22),(2.0,.16)]), blue)
    place(o, P(186,285,.2), (-1,-.06,0))
