# Moves the X display's own pointer (the XTest extension, by ctypes; nothing installed): python3 xmouse.py x y [x y ...]
# Each pair is one move; a short pause between them so that each is told on its own.
import ctypes, sys, time
x11 = ctypes.CDLL('libX11.so.6'); xtst = ctypes.CDLL('libXtst.so.6')
x11.XOpenDisplay.restype = ctypes.c_void_p
d = x11.XOpenDisplay(None)
if not d: sys.exit('no display')
a = [int(v) for v in sys.argv[1:]]
for i in range(0, len(a), 2):
    xtst.XTestFakeMotionEvent(ctypes.c_void_p(d), 0, a[i], a[i + 1], 0)
    x11.XFlush(ctypes.c_void_p(d))
    time.sleep(0.06)
x11.XCloseDisplay(ctypes.c_void_p(d))
