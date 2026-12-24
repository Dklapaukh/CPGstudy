"""Cricothyroidotomy: the scalpel and the cuffed endotracheal tube, side by side."""
from studio import *
from devices import ett

def build():
    ett.build()                                # its own photo scale: 40 px to a unit, middle (210,220)
    scalpel((-1.55,-5.75,.3), 39, 7.6)
