"""Laryngoscope: the open (right-hand) side of a Macintosh blade."""
from studio import *

def build():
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
