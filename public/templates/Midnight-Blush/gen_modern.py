#!/usr/bin/env python3
"""Generate clean, modern background vectors for the Midnight & Blush site.
Each asset is a single robust shape (no fiddly multi-part character art)."""
import math, os, random

OUT = os.path.join(os.path.dirname(__file__), "assets")
os.makedirs(OUT, exist_ok=True)

# palette
OAT="#f7f2ea"; MID="#202844"; INDIGO="#2f3a63"; ROSE="#c98a86"; BLUSH="#f3dcd8"
CHAMP="#cdab73"; CHAMP_L="#e0c79a"; INK="#2a2f45"

def write(name, body, w, h):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
           f'width="{w}" height="{h}" fill="none">\n{body}\n</svg>\n')
    with open(os.path.join(OUT, name), "w") as f:
        f.write(svg)
    print("wrote", name)

def smooth_closed_path(pts):
    """Catmull-Rom through pts -> cubic bezier, closed loop. Smooth, no kinks."""
    n = len(pts)
    d = f"M {pts[0][0]:.2f} {pts[0][1]:.2f} "
    for i in range(n):
        p0 = pts[(i - 1) % n]; p1 = pts[i]; p2 = pts[(i + 1) % n]; p3 = pts[(i + 2) % n]
        c1x = p1[0] + (p2[0] - p0[0]) / 6.0; c1y = p1[1] + (p2[1] - p0[1]) / 6.0
        c2x = p2[0] - (p3[0] - p1[0]) / 6.0; c2y = p2[1] - (p3[1] - p1[1]) / 6.0
        d += f"C {c1x:.2f} {c1y:.2f} {c2x:.2f} {c2y:.2f} {p2[0]:.2f} {p2[1]:.2f} "
    return d + "Z"

def blob(seed, w=420, h=420, fill="url(#bg)", n=8, jitter=0.18):
    random.seed(seed)
    cx, cy, R = w/2, h/2, min(w, h)*0.42
    pts = []
    for i in range(n):
        a = (i/n)*2*math.pi
        rr = R*(1 + random.uniform(-jitter, jitter))
        pts.append((cx+math.cos(a)*rr, cy+math.sin(a)*rr))
    return smooth_closed_path(pts)

# 1) soft blob with champagne->blush gradient
def gen_blob():
    p = blob(7, n=8, jitter=0.16)
    body = (f'<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="{BLUSH}"/>'
            f'<stop offset="1" stop-color="{CHAMP_L}"/></linearGradient></defs>'
            f'<path d="{p}" fill="url(#bg)"/>')
    write("blob.svg", body, 420, 420)

# 2) blob in midnight (for dark accents)
def gen_blob_dark():
    p = blob(13, n=9, jitter=0.2)
    body = (f'<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="{INDIGO}"/>'
            f'<stop offset="1" stop-color="{MID}"/></linearGradient></defs>'
            f'<path d="{p}" fill="url(#bg)"/>')
    write("blob-dark.svg", body, 420, 420)

# 3) thin modern arch outline (single stroke)
def gen_arch():
    w, h = 300, 360; r = w/2; sw = 2
    # half-arch: up the left, semicircle top, down the right
    d = (f"M {sw} {h-sw} L {sw} {r} "
         f"A {r-sw} {r-sw} 0 0 1 {w-sw} {r} L {w-sw} {h-sw}")
    body = (f'<path d="{d}" stroke="{CHAMP}" stroke-width="{sw}" '
            f'stroke-linecap="round"/>')
    write("arch.svg", body, w, h)

# 4) self-drawing arch line for the opening (same path; length annotated)
def gen_arch_draw():
    w, h = 320, 300; r = w/2; sw = 2.4
    d = (f"M {sw} {h-sw} L {sw} {r} "
         f"A {r-sw} {r-sw} 0 0 1 {w-sw} {r} L {w-sw} {h-sw}")
    body = (f'<path id="archpath" d="{d}" stroke="{CHAMP}" stroke-width="{sw}" '
            f'stroke-linecap="round"/>')
    write("arch-draw.svg", body, w, h)

# 5) halftone dot field — fades top->bottom
def gen_halftone():
    w, h = 240, 240; cols, rows = 12, 12
    dots = []
    for j in range(rows):
        for i in range(cols):
            x = (i+0.5)*(w/cols); y = (j+0.5)*(h/rows)
            rad = 1.0 + 3.2*(1 - j/(rows-1))  # bigger at top
            op = 0.10 + 0.45*(1 - j/(rows-1))
            dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rad:.2f}" '
                        f'fill="{CHAMP}" opacity="{op:.2f}"/>')
    write("halftone.svg", "\n".join(dots), w, h)

# 6) single continuous-line sprig
def gen_sprig():
    w, h = 160, 90
    stem = "M 8 78 C 50 70 90 48 150 14"
    body = [f'<path d="{stem}" stroke="{CHAMP}" stroke-width="1.6" stroke-linecap="round"/>']
    random.seed(3)
    for t in [0.28, 0.42, 0.56, 0.7, 0.84]:
        # point along stem (approx via cubic)
        def cub(t,p0,p1,p2,p3):
            mt=1-t
            return (mt**3*p0+3*mt*mt*t*p1+3*mt*t*t*p2+t**3*p3)
        x=cub(t,8,50,90,150); y=cub(t,78,70,48,14)
        for s in (-1,1):
            lx=x+s*16; ly=y-10
            body.append(f'<path d="M {x:.1f} {y:.1f} Q {(x+lx)/2+s*4:.1f} {y-14:.1f} {lx:.1f} {ly:.1f}" '
                        f'stroke="{ROSE}" stroke-width="1.4" stroke-linecap="round"/>')
    write("sprig.svg", "\n".join(body), w, h)

# 7) thin corner bracket (modern frame accent)
def gen_corner():
    w, h = 90, 90; sw = 1.6; m = 6; L = 54
    d = f"M {m} {m+L} L {m} {m} L {m+L} {m}"
    body = (f'<path d="{d}" stroke="{CHAMP}" stroke-width="{sw}" stroke-linecap="round"/>'
            f'<circle cx="{m}" cy="{m}" r="3" fill="{ROSE}"/>')
    write("corner.svg", body, w, h)

if __name__ == "__main__":
    gen_blob(); gen_blob_dark(); gen_arch(); gen_arch_draw()
    gen_halftone(); gen_sprig(); gen_corner()
    print("done")
