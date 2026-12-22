"""Finger thoracostomy: a gloved index finger, and the scalpel."""
from studio import *

def build():
    photo(1, 0, 0)
    glove = mat("glove", (.10,.42,.72), 0, .42, coat=.12)
    # the palm side of a pointing hand, in centimetres: index straight, three fingers folded, thumb above
    parts = [tube("index", [(-6.75,1.98,0,.12),(-6.66,1.98,0,.38),(-6.35,1.99,0,.62),(-5.8,2.0,0,.77),(-3.6,2.05,0,.82),(-1.0,2.1,0,.92),(1.8,2.0,0,1.05),(4.5,1.6,0,1.3)], 1, glove)]
    for y, k in ((.25,1),(-1.45,.93),(-3.0,.78)):
        parts.append(tube("folded", [(2.6,y,-.3,1.0),(.6,y,-.2,.95),(-1.5*k,y,.3,.92),(-1.75*k,y,1.2,.88),(-.6,y,1.75,.88),(1.0,y,1.75,.86),(2.3,y,1.3,.78)], 1, glove))
    for y0, y1 in ((2.0,.9),(.25,.1),(-1.45,-.7),(-2.9,-1.4)):
        parts.append(tube("palm", [(2.2,y0,-.1,1.15),(4.6,y0*.95,0,1.35),(6.8,(y0+y1)/2,0,1.45),(9.0,y1*.8,0,1.4)], 1, glove))
    parts.append(tube("thumb", [(7.6,1.0,.4,1.4),(5.6,2.4,.9,1.25),(3.8,3.5,1.1,.98),(2.2,3.95,1.1,.90),(.8,3.95,1.0,.82),(.2,3.93,1.0,.66),(-.10,3.92,1.0,.40),(-.19,3.92,1.0,.12)], 1, glove))
    parts.append(tube("wrist", [(7.8,-.2,0,1.8),(9.4,-.3,0,2.05),(11.0,-.35,0,2.2),(12.4,-.4,0,2.4)], 1, glove))
    # melt the pieces into one smooth glove
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); hand = bpy.context.view_layer.objects.active
    m = hand.modifiers.new("r",'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .11; m.use_smooth_shade = True
    m = hand.modifiers.new("s",'SMOOTH'); m.factor = .5; m.iterations = 5
    # rolled cuff
    o = lathe("cuff", rounded([(-.12,2.25),(-.16,2.55),(0,2.68),(.16,2.55),(.12,2.25)]), glove); place(o, (12.4,-.4,0), (1,0,0))
    scalpel((-4.6,-5.9,.5), 0, 13.5)
    tilt = Vector((1,0,0)).rotation_difference(Vector((cos(.42),sin(.42),0)))
    root.rotation_quaternion = root.rotation_quaternion @ tilt
