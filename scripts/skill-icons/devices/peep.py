"""PEEP: Ambu disposable PEEP valve, orange-red dial on a clear body."""
from studio import *

def build():
    clear = clear_plastic((.95,.98,1), .06, .90)
    red = mat("red", (.92,.06,.015), 0, .32, coat=.4)
    inner = mat("inner", (.95,.17,.08), 0, .5)
    white = mat("white", (.90,.91,.92), 0, .5)
    dark = mat("dark", (.08,.09,.10), 0, .5)
    steel = mat("steel", (.7,.73,.78), .8, .3)
    lathe("skirt", [(0,1.38),(0,1.52),(1.65,1.60),(1.65,1.46)], clear, cap=False)
    lathe("flange", rounded([(1.55,1.50),(1.58,2.02),(1.68,2.12),(2.45,2.12),(2.56,2.02),(2.62,1.70),(3.0,1.12),(3.0,1.0),(2.5,1.6),(1.7,1.9),(1.6,1.4)], 5), clear, cap=False)
    lathe("seat", [(1.95,1.72),(2.02,1.80),(2.22,1.80),(2.28,1.72)], inner)
    lathe("neck", [(2.2,.98),(2.25,1.02),(3.75,1.02),(3.75,.9)], white)
    for x, half in ((2.95,.42),(3.17,.24),(3.39,.42)):   # scale marks, no numbers
        for c in (.4,2.2,4.0,5.6):
            lathe_pts = [[(x+dx, 1.035*sin(c+half*k/8), 1.035*cos(c+half*k/8)) for k in range(-8,9)] for dx in (-.03,.03)]
            mesh("mark", *grid(lathe_pts), dark, solid=.02)
    def ribs(a, t):                            # shallow grips round the dial
        return -.05*smooth(3.95,4.1,a)*(1-smooth(4.95,5.1,a))*(cos(10*t) > .55)
    lathe("dial", [(3.55,1.1),(3.57,1.50),(3.63,1.58),(3.80,1.58),(3.87,1.50),(3.90,1.40)]+[(3.92+1.25*i/40,1.40-.05*i/40) for i in range(41)]
          +[(5.28,1.27),(5.37,1.10),(5.43,.7),(5.45,.05)], red, seg=240, disp=ribs)
    root.rotation_euler = (0,math.radians(-34),math.radians(42))
