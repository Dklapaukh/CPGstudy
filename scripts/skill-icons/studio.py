"""The shared studio for the skill pictures: shapes, materials, lights, camera and shadow.
Every device in devices/ is built from these, so the set matches. Used by render.py.
Units are roughly centimetres. A device lies in the x-y plane, z towards the viewer; the camera
looks down at about 60 degrees. Style: plan section 8.2, "Skill pictures".
"""
import bpy, math, os
from math import sin, cos, pi
from mathutils import Vector
from PIL import Image, ImageChops, ImageFilter

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
root = bpy.data.objects.new("root", None); S.collection.objects.link(root)
VIEW = Vector((.12, -cos(math.radians(60)), sin(math.radians(60)))).normalized()  # towards the camera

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

def spline(pts, per=10):
    """A smooth (Catmull-Rom) path through points of any size, `per` steps between each two."""
    p = [tuple(map(float, q)) for q in pts]; p = [p[0]]+p+[p[-1]]; out = []
    for i in range(1, len(p)-2):
        a, b, c, d = p[i-1:i+3]
        for k in range(per):
            t = k/per
            out.append(tuple(.5*(2*y+(z-x)*t+(2*x-5*y+4*z-w)*t*t+(3*y-x-3*z+w)*t**3) for x,y,z,w in zip(a,b,c,d)))
    return out+[p[-2]]

def tube(n, pts, r, m, smooth_path=True):
    """A round tube through (x, y, z) points, or (x, y, z, radius) for a changing thickness."""
    q = [(*p, r) if len(p) == 3 else p for p in pts]
    if smooth_path: q = spline(q)
    cu = bpy.data.curves.new(n,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=8; cu.use_fill_caps=True
    s = cu.splines.new('POLY'); s.points.add(len(q)-1)
    for a, b in zip(s.points, q): a.co = (*b[:3],1); a.radius = max(b[3], .001)
    o = bpy.data.objects.new(n,cu); S.collection.objects.link(o); o.parent=root; cu.materials.append(m)
    return o

def ribbon(n, pts, width, thick, m, across=(0,0,1), bevel=.03):
    """A flat strap through points; `across` is the direction its width lies in."""
    q = [Vector(p) for p in spline(pts)]; w = Vector(across).normalized()*width/2
    return mesh(n, *grid([[p-w, p-w/2, p, p+w/2, p+w] for p in q]), m, solid=thick, bevel=bevel)

def pillow(n, outline, depth, rounding, m, z=0, smooth_path=True):
    """A solid with this (x, y) outline and soft rounded edges, `depth` thick, centred on z."""
    p = [Vector(q) for q in (spline(list(outline)+[outline[0]], 8)[:-1] if smooth_path else outline)]; k = len(p)
    area2 = sum(p[i].x*p[(i+1)%k].y-p[(i+1)%k].x*p[i].y for i in range(k)); turn = 1 if area2 > 0 else -1
    nor = []
    for i in range(k):
        t = (p[(i+1)%k]-p[i-1]).normalized(); nor.append(Vector((-t.y,t.x))*turn)   # inwards
    rows = []; steps = 8
    for side in (-1,1):
        for q in (range(steps+1) if side < 0 else range(steps,-1,-1)):
            a = q/steps*pi/2; off = rounding*(1-sin(a)); h = side*(depth/2-rounding+rounding*cos(a))
            row = [v+c*off for v, c in zip(p,nor)]
            for _ in range(int(off*60)):       # relaxes the inset so tight grooves never cross over
                row = [(row[i-1]+row[i]*2+row[(i+1)%k])/4 for i in range(k)]
            rows.append([(v.x, v.y, z+h) for v in row])
    v, f = grid(rows, True); f += [tuple(range(k)), tuple(range(len(v)-k,len(v)))]
    return mesh(n, v, f, m)

def ball(n, c, s, m):
    """An ellipsoid at c with half-sizes s."""
    o = lathe(n, [(-cos(pi*i/24), max(sin(pi*i/24),.001)) for i in range(25)], m, 'x', 48)
    o.location = c; o.scale = s; return o

def rounded(prof, per=6):
    """A lathe profile with its corners softened into a curve."""
    return [(a, max(r,.001)) for a, r in spline(prof, per)]

def place(o, loc, towards):
    """Moves an object made along x so that it starts at loc and points towards a direction."""
    o.location = loc; o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((1,0,0)).rotation_difference(Vector(towards)); return o

def scalpel(at, angle, size):
    """A disposable scalpel (No. 10 blade, blue handle) lying flat: blade tip at `at`, pointing back
    along `angle` (degrees), `size` long. Shared by cric and finger."""
    steel = mat("blade", (.62,.66,.72), .85, .28)
    blue = mat("handle", (.015,.17,.62), 0, .35, coat=.3)
    k = size/856; c, s = cos(math.radians(angle)), sin(math.radians(angle)); z0 = at[2]
    def T(x, y, z=0):                          # pixels on the reference photo, tip at (72,290)
        u, v = (x-72)*k, (290-y)*k; return at[0]+u*c-v*s, at[1]+u*s+v*c, z0+z*k
    back = [T(x,y)[:2] for x,y in ((190,287),(130,284),(95,284),(74,289))]
    belly = [q[:2] for q in spline([T(x,y) for x,y in ((74,291),(88,308),(112,325),(150,335),(205,336),(262,333))], 6)]
    pillow("blade", back+belly+[T(300,325)[:2]], 12*k, 5*k, steel, z0, False)
    outline = [T(x,y)[:2] for x, y in ((180,284),(170,294),(188,310),(240,318),(300,327),(385,344),(480,348),(600,348),
        (740,348),(870,347),(912,336),(930,310),(912,284),(870,272),(740,273),(600,274),(480,276),(385,278),(300,280),(240,282))]
    pillow("handle", outline, 46*k, 8*k, blue, z0)
    for i in range(6):                         # slanted finger grips
        x = 425+38*i; tube("grip", [T(x,290,22), T(x+28,332,22)], 8*k, blue, False)

def photo(scale, cx, cy):
    """Turns a photo's pixel position into model units: P(px, py, z) with (cx, cy) as the middle.
    Also turns the object square to the camera, so it is seen exactly as the photo shows it."""
    root.rotation_mode = 'QUATERNION'; root.rotation_quaternion = VIEW.to_track_quat('Z','Y')
    return lambda x, y, z=0: ((x-cx)/scale, (cy-y)/scale, z)

def clear_plastic(tint=(.95,.98,1), rough=.07, trans=.90):
    return mat("clear", tint, 0, rough, trans=trans, ior=1.13)

def render(path, size, samples):
    """Lights, frames and renders what has been built, then adds the contact shadow."""
    bpy.context.view_layer.update()
    # ---------- studio: soft boxes, a gentle light-to-dark surround, camera framed on the object ----------
    def light(loc, width, power, sy=None):
        l = bpy.data.lights.new("a",'AREA'); l.energy=power; l.size=width
        if sy: l.shape='RECTANGLE'; l.size_y=sy
        o = bpy.data.objects.new("a",l); S.collection.objects.link(o); o.location=loc
        o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    light((-9,9,17), 12, 1700); light((13,-3,11), 6, 600, 14); light((-3,-15,8), 12, 500, 5)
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
    cam.data.type='ORTHO'; d=VIEW
    cam.rotation_euler=d.to_track_quat('Z','Y').to_euler(); bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get(); inv=cam.matrix_world.to_3x3().inverted(); xs=[];ys=[]
    for o in S.objects:
        if o.parent==root:
            ev=o.evaluated_get(dg); m=ev.to_mesh()
            for v in m.vertices: q=inv@(ev.matrix_world@v.co); xs.append(q.x); ys.append(q.y)
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; ext=max(max(xs)-min(xs),max(ys)-min(ys))
    cam.data.ortho_scale=ext*1.10
    cam.location=cam.matrix_world.to_3x3()@Vector((cx,cy,0))+d*40
    R=S.render; R.engine='CYCLES'; C=S.cycles; C.samples=samples; C.use_denoising=True; C.max_bounces=12
    R.film_transparent=True; C.film_transparent_glass=True
    R.resolution_x=R.resolution_y=size; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'
    S.view_settings.view_transform='Standard'
    R.filepath=os.path.abspath(path); bpy.ops.render.render(write_still=True)

    # ---------- faint contact shadow: blurred silhouette tucked under the object ----------
    a=Image.open(R.filepath).convert("RGBA"); u=size/512
    sh=ImageChops.offset(a.getchannel("A"),int(3*u),int(7*u)).filter(ImageFilter.GaussianBlur(6*u)).point(lambda v:int(v*.30))
    b=Image.new("RGBA",a.size,(20,24,32,0)); b.putalpha(sh); Image.alpha_composite(b,a).save(R.filepath)
