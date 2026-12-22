"""IV cannula: push-button self-locking, no wings, 18G green, needle in place.
Lengths follow the owner's photo, out of 10: needle and catheter 2.2, hub 1.5, grip 2, barrel 4.2."""
from studio import *

def build():
    steel = mat("steel", (.62,.66,.72), .8, .30)
    green = mat("green", (.03,.56,.27), 0, .34, trans=.15, coat=.25)
    cath = mat("cath", (.66,.75,.82), 0, .4)
    clear = mat("clear", (.95,.98,1), 0, .07, trans=.90, ior=1.13)
    frost = mat("frost", (.95,.98,1), 0, .3, trans=.82, ior=1.1)
    white = mat("white", (.88,.90,.92), 0, .42)
    dark = mat("dark", (.13,.12,.11), 0, .5)
    # hollow needle with a bevelled point, running back through the hub into the grip
    rows = []
    for x, r, k in ((.9,.062,0),(4.75,.062,0),(5.1,.062,1),(5.1,.04,1),(4.75,.036,0)):
        rows.append([(x-k*r*4.2*sin(2*pi*j/40), r*cos(2*pi*j/40), r*sin(2*pi*j/40)) for j in range(40)])
    mesh("needle", *grid(rows, True), steel)
    lathe("catheter", [(2.5,.10),(4.1,.095),(4.5,.078),(4.52,.065)], cath)
    # slim green hub: tapered nose, middle ring, straight body, back flange
    lathe("hub", [(2.80,.10),(2.76,.13),(2.2,.22),(2.02,.235),(2.0,.29),(1.97,.31),(1.90,.31),(1.87,.29),
                  (1.85,.225),(1.42,.235),(1.40,.30),(1.37,.33),(1.26,.33),(1.23,.31)], green)
    for i in range(4):
        a = pi*i/2+pi/4; box("rib", (1.64,.23*cos(a),.23*sin(a)), (.42,.08,.08), green, .03)
    # clear finger grip: swells at both ends, waisted between
    lathe("grip", [(1.22,.24),(1.20,.36),(1.12,.42),(.80,.42),(.45,.37),(0,.36),(-.40,.38),(-.62,.42),(-.74,.42),(-.82,.38),
                   (-.82,.31),(.95,.31),(1.10,.24)], clear, cap=False)
    # needle carrier and its spring inside the grip
    lathe("carrier", [(1.12,.10),(1.08,.20),(.42,.20),(.38,.12)], dark)
    cu = bpy.data.curves.new("spring",'CURVE'); cu.dimensions='3D'; cu.bevel_depth=.028; cu.bevel_resolution=3
    p = cu.splines.new('POLY'); p.points.add(160)
    for i in range(161):
        t = 2*pi*6*i/160; p.points[i].co = (.36-1.0*i/160, .17*cos(t), .17*sin(t), 1)
    o = bpy.data.objects.new("spring",cu); S.collection.objects.link(o); o.parent=root; cu.materials.append(steel)
    # white push button that retracts and locks the needle
    b = box("button", (0,0,0), (.62,.34,.26), white, .10); b.location = (.86,0,.43)
    # long clear barrel, slightly tapered, rounded closed end; frosted band where the parts overlap
    lathe("barrel", [(-.78,.35),(-.86,.37),(-4.70,.325),(-4.90,.30),(-4.98,.24),(-5.0,.14),
                     (-4.92,.14),(-4.84,.23),(-4.68,.265),(-.78,.31)], clear)
    lathe("band", [(-1.35,.30),(-2.3,.285),(-2.3,.24),(-1.35,.25)], frost, cap=False)
    # thickened only a little, to keep the real slim shape; laid corner to corner, button to camera
    root.scale = (1,1.4,1.4); root.rotation_euler = (math.radians(38),0,math.radians(62))
