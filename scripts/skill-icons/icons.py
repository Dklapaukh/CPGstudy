"""Render the realistic skill icons (style: plan section 8.2, "Skill pictures").

Usage: python3 icons.py <laryngoscopy|cannulation> <size> <samples> [output folder]
Final icons: size 512, samples 256, then scaled to 144 px as icons/skills/<skill id>.png. Needs `pip install bpy pillow`.
Units are roughly centimetres. Each object is a function; the studio below it is shared by all.
"""
import bpy, sys, math
from math import sin, cos, pi
from mathutils import Vector
from PIL import Image, ImageChops, ImageFilter

name, SIZE, SAMPLES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
OUT = sys.argv[4] if len(sys.argv) > 4 else "."
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
root = bpy.data.objects.new("root", None); S.collection.objects.link(root)

# ---------- helpers ----------
def mat(n, col, metal=0, rough=.3, trans=0, emit=0, ior=1.45, coat=0):
    m = bpy.data.materials.new(n); m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    for k, v in {"Base Color": (*col, 1), "Metallic": metal, "Roughness": rough,
                 "Transmission Weight": trans, "IOR": ior, "Coat Weight": coat,
                 "Emission Color": (*col, 1), "Emission Strength": emit}.items():
        b.inputs[k].default_value = v
    return m

def mesh(n, v, f, m, bevel=0, solid=0):
    me = bpy.data.meshes.new(n); me.from_pydata(v, [], f); me.validate()
    o = bpy.data.objects.new(n, me); S.collection.objects.link(o); o.parent = root
    me.materials.append(m)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
    if solid:
        q = o.modifiers.new("s", 'SOLIDIFY'); q.thickness = solid; q.offset = 0
    if bevel:
        q = o.modifiers.new("b", 'BEVEL'); q.width = bevel; q.segments = 5; q.limit_method = 'ANGLE'
    return o

def grid(rows, closed=False):
    n = len(rows[0]); v = [p for r in rows for p in r]; f = []
    for i in range(len(rows)-1):
        for j in range(n if closed else n-1):
            k = (j+1) % n; f.append((i*n+j, i*n+k, (i+1)*n+k, (i+1)*n+j))
    return v, f

def lathe(n, prof, m, axis='x', seg=96, disp=None, cap=True):
    """Revolve (position, radius) points around an axis; disp(position, angle) adds to the radius."""
    rows = []
    for a, r in prof:
        row = []
        for j in range(seg):
            t = 2*pi*j/seg; q = r + (disp(a, t) if disp else 0)
            row.append((a, q*cos(t), q*sin(t)) if axis == 'x' else (q*cos(t), a, q*sin(t)))
        rows.append(row)
    v, f = grid(rows, True)
    if cap: f += [tuple(range(seg)), tuple(range(len(v)-seg, len(v)))]
    return mesh(n, v, f, m)

def box(n, c, s, m, bevel):
    v = [(c[0]+s[0]*x/2, c[1]+s[1]*y/2, c[2]+s[2]*z/2) for x in (-1,1) for y in (-1,1) for z in (-1,1)]
    return mesh(n, v, [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)], m, bevel=bevel)

def smooth(a, b, x):
    x = max(0, min(1, (x-a)/(b-a))); return x*x*(3-2*x)

# ---------- laryngoscope: the open (right-hand) side of a Macintosh blade ----------
def laryngoscopy():
    steel = mat("steel", (.86,.88,.91), .8, .30)
    satin = mat("satin", (.66,.70,.76), .75, .38)
    dark = mat("dark", (.16,.18,.21), .3, .5)
    lamp = mat("lamp", (1,.78,.30), 0, .25, emit=.55, coat=1)
    R = 1.5
    # handle: broad diamond grip between two plain collars, simpler than real knurling
    def grip(y, t):
        w = smooth(3.0, 3.3, y)*(1-smooth(10.7, 11.0, y))
        return w*.17*(abs(sin(7*t+2.6*y))*abs(sin(7*t-2.6*y))-.55)
    p = [(1.5,.9),(1.55,1.1),(1.7,1.25),(2.2,1.3),(2.35,R),(2.8,R)]
    p += [(2.9+8.2*i/360, R) for i in range(361)]
    p += [(12.0,R),(12.25,R-.08),(12.42,R-.25),(12.48,R-.55)]
    lathe("handle", p, satin, 'y', 360, grip)
    # hook-on joint: fork on the handle, heel block on the blade, cross pin
    box("fork", (0,1.25,0), (1.9,.9,1.5), steel, .2)
    box("heel", (.35,.15,0), (2.7,1.75,1.25), steel, .3)
    box("slot", (-.25,1.02,0), (1.5,.12,1.62), dark, .02)
    o = lathe("pin", [(0,.3),(.07,.3),(.12,.24)], dark, 'x', 40)
    o.rotation_euler = (0,-pi/2,0); o.location = (-.35,.25,.62)
    # blade centre line (cubic Bezier): the tip curls towards the handle
    P = [Vector(q) for q in ((1.2,.55),(5.2,-.9),(9.6,-.9),(12.6,3.3))]
    def cur(t):
        u = 1-t; c = u**3*P[0]+3*u*u*t*P[1]+3*u*t*t*P[2]+t**3*P[3]
        d = (3*u*u*(P[1]-P[0])+6*u*t*(P[2]-P[1])+3*t*t*(P[3]-P[2])).normalized()
        return c, Vector((d.y,-d.x))          # normal points away from the handle
    N = 90; zw = -.55; sp = []; wb = []
    for i in range(N+1):
        t = i/N; c, n = cur(t)
        w = 1.35+.35*smooth(.1,.8,t); w *= 1-.45*smooth(.93,1,t)**2
        lo, hi = zw-.15*smooth(.75,.95,t)+.22*smooth(.93,1,t), zw+w+.1
        sp.append([(c.x-n.x*.10*sin(pi*j/12), c.y-n.y*.10*sin(pi*j/12), lo+(hi-lo)*j/12) for j in range(13)])
        if t <= .86:
            h = (.85+.85*smooth(0,.32,t))*(1-smooth(.34,.88,t))+.05
            fl = .62*(1-smooth(.45,.86,t))+.10; r = min(.22, h*.4, fl*.6)
            row = [(c.x+n.x*h*q, c.y+n.y*h*q, zw) for q in (0,.25,.5,.75)]
            for q in range(7):                 # rounded web-to-flange corner
                a = q/6*pi/2; d = h-r+r*sin(a); row.append((c.x+n.x*d, c.y+n.y*d, zw-r+r*cos(a)))
            row.append((c.x+n.x*h, c.y+n.y*h, zw-fl)); wb.append(row)
    mesh("spatula", *grid(sp), steel, solid=.24, bevel=.08)
    mesh("web", *grid(wb), steel, solid=.18)
    c, n = cur(1)                              # beaded atraumatic tip
    o = lathe("bead", [(-.62,.05),(-.58,.15),(-.5,.2),(.5,.2),(.58,.15),(.62,.05)], steel, 'x', 32)
    o.rotation_euler = (0,pi/2,0); o.location = (c.x,c.y,.18)
    # light carrier along the web, ending in the bulb
    cu = bpy.data.curves.new("tube",'CURVE'); cu.dimensions='3D'; cu.bevel_depth=.15; cu.bevel_resolution=6; cu.use_fill_caps=True
    s = cu.splines.new('POLY'); pts=[]
    for i in range(41):
        c, n = cur(.56*i/40); pts.append((c.x+n.x*.42, c.y+n.y*.42, zw+.3, 1))
    s.points.add(40); [setattr(s.points[i],'co',q) for i,q in enumerate(pts)]
    o = bpy.data.objects.new("tube",cu); S.collection.objects.link(o); o.parent=root; cu.materials.append(satin)
    b = Vector(pts[-1][:3]); d = (b-Vector(pts[-2][:3])).normalized(); ang = math.atan2(d.y,d.x)
    for nm, pr, m in (("collar",[(-.45,.26),(.08,.26),(.12,.22)],steel),("bulb",[(.1,.25),(.4,.32),(.6,.28),(.75,.16),(.8,.03)],lamp)):
        o = lathe(nm, pr, m, 'x', 40); o.location = b; o.rotation_euler = (0,0,ang)
    root.rotation_euler = (0,0,math.radians(14))

# ---------- self-locking IV cannula, no wings, 18G green, needle still in place ----------
# Lengths follow the owner's photo, out of 10: needle and catheter 2.2, hub 1.5, grip 2, barrel 4.2.
def cannulation():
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

globals()[name]()
bpy.context.view_layer.update()

# ---------- studio: soft boxes, a gentle light-to-dark surround, camera framed on the object ----------
def area(loc, size, power, sy=None):
    l = bpy.data.lights.new("a",'AREA'); l.energy=power; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o = bpy.data.objects.new("a",l); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-9,9,17), 12, 1700); area((13,-3,11), 6, 600, 14); area((-3,-15,8), 12, 500, 5)
W = bpy.data.worlds.new("w"); S.world=W; W.use_nodes=True
nt=W.node_tree; bg=next(x for x in nt.nodes if x.type=='BACKGROUND')
co=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ')
mr=nt.nodes.new('ShaderNodeMapRange'); cr=nt.nodes.new('ShaderNodeValToRGB')
mr.inputs[1].default_value=-1
nt.links.new(co.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs['Z'],mr.inputs[0])
nt.links.new(mr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.22,.24,.28,1); e[1].position=1; e[1].color=(.92,.95,1,1)
for p,v in ((.45,.28),(.62,.66),(.78,.50)):
    q=e.new(p); q.color=(v,v,v*1.04,1)
bg.inputs[1].default_value=.9
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); S.collection.objects.link(cam); S.camera=cam
cam.data.type='ORTHO'; el=math.radians(60); d=Vector((.12,-cos(el),sin(el))).normalized()
cam.rotation_euler=d.to_track_quat('Z','Y').to_euler(); bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get(); inv=cam.matrix_world.to_3x3().inverted(); xs=[];ys=[]
for o in S.objects:
    if o.parent==root:
        ev=o.evaluated_get(dg); m=ev.to_mesh()
        for v in m.vertices: q=inv@(ev.matrix_world@v.co); xs.append(q.x); ys.append(q.y)
cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; ext=max(max(xs)-min(xs),max(ys)-min(ys))
cam.data.ortho_scale=ext*1.10
cam.location=cam.matrix_world.to_3x3()@Vector((cx,cy,0))+d*40
R=S.render; R.engine='CYCLES'; C=S.cycles; C.samples=SAMPLES; C.use_denoising=True; C.max_bounces=12
R.film_transparent=True; C.film_transparent_glass=True
R.resolution_x=R.resolution_y=SIZE; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'
S.view_settings.view_transform='Standard'
import os
R.filepath=os.path.abspath(f"{OUT}/{name}.png"); bpy.ops.render.render(write_still=True)

# ---------- faint contact shadow: blurred silhouette tucked under the object ----------
a=Image.open(R.filepath).convert("RGBA"); u=SIZE/512
sh=ImageChops.offset(a.getchannel("A"),int(3*u),int(7*u)).filter(ImageFilter.GaussianBlur(6*u)).point(lambda v:int(v*.30))
b=Image.new("RGBA",a.size,(20,24,32,0)); b.putalpha(sh); Image.alpha_composite(b,a).save(R.filepath)
