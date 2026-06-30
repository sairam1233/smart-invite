import math, os
OUT = os.path.join(os.path.dirname(__file__), "assets")
os.makedirs(OUT, exist_ok=True)

GOLD   = "#c9a24b"
GOLD_L = "#e6c878"
NAVY   = "#16244a"

def svg(vb, body, extra=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" '
            f'fill="none" {extra}>{body}</svg>')

def petal(cx, cy, ang, ln, w, g=GOLD, sw=1.3):
    a=math.radians(ang)
    tx,ty=cx+ln*math.cos(a),cy+ln*math.sin(a)
    pa=a+math.pi/2
    c1x,c1y=cx+ln*.45*math.cos(a)+w*math.cos(pa),cy+ln*.45*math.sin(a)+w*math.sin(pa)
    c2x,c2y=cx+ln*.45*math.cos(a)-w*math.cos(pa),cy+ln*.45*math.sin(a)-w*math.sin(pa)
    return (f'<path d="M{cx:.1f} {cy:.1f} Q{c1x:.1f} {c1y:.1f} {tx:.1f} {ty:.1f} '
            f'Q{c2x:.1f} {c2y:.1f} {cx:.1f} {cy:.1f} Z" stroke="{g}" stroke-width="{sw}"/>')

# ---------- CORNER BRACKET (slim traditional) -------------------------------
def corner():
    g=GOLD
    b=[]
    # double L frame
    b.append(f'<path d="M14 92 L14 30 Q14 14 30 14 L92 14" stroke="{g}" stroke-width="2.2" stroke-linecap="round"/>')
    b.append(f'<path d="M22 92 L22 32 Q22 22 32 22 L92 22" stroke="{g}" stroke-width="1" opacity=".8"/>')
    # little scroll at the elbow
    b.append(f'<path d="M30 30 q16 -2 18 14 q-14 2 -18 -14 Z" stroke="{g}" stroke-width="1.2"/>')
    b.append(f'<circle cx="30" cy="30" r="2.4" fill="{g}"/>')
    # leaf flourishes along the arms
    for d,(x,y) in [(0,(56,22)),(0,(80,22)),(90,(22,56)),(90,(22,80))]:
        b.append(petal(x,y,d-90,12,4,g,1))
    b.append(f'<circle cx="92" cy="14" r="2" fill="{g}"/>')
    b.append(f'<circle cx="14" cy="92" r="2" fill="{g}"/>')
    return svg("0 0 110 110", "".join(b))

# ---------- TOP CREST (small centered motif) --------------------------------
def crest():
    g, gl = GOLD, GOLD_L
    cx=120
    b=[f'<line x1="14" y1="26" x2="96" y2="26" stroke="{g}" stroke-width="1.4"/>',
       f'<line x1="144" y1="26" x2="226" y2="26" stroke="{g}" stroke-width="1.4"/>',
       f'<circle cx="14" cy="26" r="2" fill="{g}"/><circle cx="226" cy="26" r="2" fill="{g}"/>']
    # central diamond + lotus fan
    b.append(f'<path d="M{cx} 8 L{cx+12} 26 L{cx} 44 L{cx-12} 26 Z" stroke="{g}" stroke-width="1.4"/>')
    b.append(f'<circle cx="{cx}" cy="26" r="3.4" fill="{g}"/>')
    for ang in (-150,-120,-90,-60,-30):
        b.append(petal(cx,26,ang,16,4.5,g,1.1))
    for ang in (30,60,90,120,150):
        b.append(petal(cx,26,ang,11,3.4,g,1))
    return svg("0 0 240 52", "".join(b))

# ---------- DIVIDER ---------------------------------------------------------
def divider():
    g=GOLD
    cx=160
    b=[f'<line x1="20" y1="14" x2="130" y2="14" stroke="{g}" stroke-width="1.3"/>',
       f'<line x1="190" y1="14" x2="300" y2="14" stroke="{g}" stroke-width="1.3"/>']
    b.append(petal(cx,14,0,22,6,g,1.2))
    b.append(petal(cx,14,180,22,6,g,1.2))
    b.append(f'<circle cx="{cx}" cy="14" r="4" fill="none" stroke="{g}" stroke-width="1.3"/>')
    b.append(f'<circle cx="{cx}" cy="14" r="1.6" fill="{g}"/>')
    b.append(f'<circle cx="130" cy="14" r="1.6" fill="{g}"/><circle cx="190" cy="14" r="1.6" fill="{g}"/>')
    return svg("0 0 320 28", "".join(b))

# ---------- SIDE EDGE (thin repeating rail) ---------------------------------
def edge_side():
    g=GOLD
    b=[f'<line x1="6" y1="0" x2="6" y2="240" stroke="{g}" stroke-width="1.2"/>']
    for y in range(20,240,40):
        b.append(petal(6,y,0,12,3.6,g,1))
        b.append(f'<circle cx="6" cy="{y}" r="1.6" fill="{g}"/>')
    return svg("0 0 26 240", "".join(b))

# ---------- DOOR MEDALLION (the clickable circle, drawn in CSS too) ---------
def medallion_ring():
    g, gl = GOLD, GOLD_L
    b=[f'<circle cx="90" cy="90" r="82" stroke="{gl}" stroke-width="2"/>',
       f'<circle cx="90" cy="90" r="74" stroke="{g}" stroke-width="1" opacity=".75"/>',
       f'<circle cx="90" cy="90" r="60" stroke="{g}" stroke-width="0.8" opacity=".5"/>']
    # short dotted ring between r74 and r82
    for k in range(48):
        a=math.radians(k*7.5)
        x1=90+76*math.cos(a); y1=90+76*math.sin(a)
        x2=90+80*math.cos(a); y2=90+80*math.sin(a)
        b.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{g}" stroke-width="0.9" opacity=".6"/>')
    # four tiny petal accents at N/E/S/W on the inner ring
    for ang in (0,90,180,270):
        a=math.radians(ang)
        px=90+60*math.cos(a); py=90+60*math.sin(a)
        b.append(petal(px,py,ang,9,3,gl,1))
    return svg("0 0 180 180", "".join(b))

# ---------- LOTUS SYMBOL (inside medallion) ---------------------------------
def lotus():
    g=GOLD_L
    cx,cy=40,46
    b=[]
    for ang,ln,w in [(-90,26,7),(-58,22,6),(-122,22,6),(-30,17,5),(-150,17,5)]:
        b.append(petal(cx,cy,ang,ln,w,g,1.3))
    b.append(f'<path d="M10 48 Q40 60 70 48" stroke="{g}" stroke-width="1.3"/>')
    return svg("0 0 80 70", "".join(b))

def w(n,d):
    with open(os.path.join(OUT,n),"w") as f: f.write(d)

w("corner.svg", corner())
w("crest.svg", crest())
w("divider.svg", divider())
w("edge-side.svg", edge_side())
w("medallion.svg", medallion_ring())
w("lotus.svg", lotus())
print("generated:", sorted(os.listdir(OUT)))
