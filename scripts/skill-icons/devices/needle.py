"""Needle chest decompression: long cannula over a needle, tan hub, clear flash chamber, lilac cap."""
from studio import *

def build():
    P = photo(80, 566, 557)
    cream = mat("cream", (.80,.80,.62), 0, .38, coat=.15)
    tan = mat("tan", (.68,.36,.23), 0, .36, coat=.2)
    clear = clear_plastic((.86,.90,.96), .08, .80)
    cap = mat("cap", (.46,.45,.72), 0, .35, trans=.25)
    steel = mat("steel", (.55,.59,.65), .85, .28)
    # distances from the needle's tip along the device and radii, in the photo's pixels; a little thickened
    def part(n, prof, m, **k):
        return place(lathe(n, [(a/80, r*1.35/80) for a, r in prof], m, **k), P(198,905), (414,393,0))
    rows = []                                  # hollow bevelled point
    for a, r, cut in ((60,8,0),(34,8,1),(34,5,1),(60,5,0)):
        rows.append([((a-cut*34*sin(2*pi*j/40))/80, r*1.35/80*cos(2*pi*j/40), r*1.35/80*sin(2*pi*j/40)) for j in range(40)])
    place(mesh("point", *grid(rows, True), steel), P(198,905), (414,393,0))
    part("cannula", [(30,8.5),(34,9.5),(52,12),(80,13.5),(580,12.5)], cream)
    part("hub", rounded([(566,13),(568,16),(606,17),(622,20),(645,26),(690,27)])+[(692,28.5),(696,28.5),(698,27.5),(742,29.5),(744,26)], tan)
    part("flange", rounded([(738,28),(740,38),(746,40),(758,40),(764,38),(766,28)]), clear)
    part("chamber", [(762,28),(850,23),(862,18),(862,14),(764,20)], clear,
         seg=120, disp=lambda a, t: .035*(cos(6*t) > .6))
    part("core", [(700,10),(850,10)], steel)
    part("cap", rounded([(832,18),(834,22),(850,23),(985,22),(996,25),(1006,28),(1012,28),(1013,24),(1008,16)]), cap)
