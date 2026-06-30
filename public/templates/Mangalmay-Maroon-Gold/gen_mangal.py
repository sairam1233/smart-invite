import math, os
OUT = os.path.join(os.path.dirname(__file__), "assets")
os.makedirs(OUT, exist_ok=True)

GOLD   = "#d8b25a"
GOLD_L = "#f0d893"
GOLD_D = "#a87f2e"

def svg(vb, body, extra=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" '
            f'fill="none" {extra}>{body}</svg>')

# tiny helpers ---------------------------------------------------------------
def petal(cx, cy, ang, ln, w, g=GOLD, sw=1.4):
    """a leaf/petal as two mirrored quadratic curves"""
    a = math.radians(ang)
    tx, ty = cx + ln*math.cos(a), cy + ln*math.sin(a)
    pa = a + math.pi/2
    c1x, c1y = cx + ln*0.4*math.cos(a) + w*math.cos(pa), cy + ln*0.4*math.sin(a) + w*math.sin(pa)
    c2x, c2y = cx + ln*0.4*math.cos(a) - w*math.cos(pa), cy + ln*0.4*math.sin(a) - w*math.sin(pa)
    return (f'<path d="M{cx:.1f} {cy:.1f} Q{c1x:.1f} {c1y:.1f} {tx:.1f} {ty:.1f} '
            f'Q{c2x:.1f} {c2y:.1f} {cx:.1f} {cy:.1f} Z" stroke="{g}" stroke-width="{sw}"/>')

def dot(x, y, r=2, g=GOLD):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{g}"/>'

# ---------------- ORNATE PAISLEY CORNER (top-left) --------------------------
def corner():
    g = GOLD
    body = []
    # main large mango/paisley sweep (outer + inner contour = closed teardrop)
    body.append(f'<path d="M16 132 C12 64 64 16 132 14 C168 13 192 34 190 66 '
                f'C188 92 168 108 142 104 C122 101 112 84 118 68 '
                f'C123 55 138 52 146 62 C141 56 130 58 128 70 '
                f'C126 84 138 96 156 92 C176 88 184 70 182 52 '
                f'C178 26 150 12 120 14 C58 18 24 66 28 132 Z" '
                f'stroke="{g}" stroke-width="2.2"/>')
    # decorative leaves growing along the spine of the sweep
    spine=[(150,72,165),(134,54,150),(112,42,120),(86,46,95),
           (62,62,75),(44,86,62),(34,112,52)]
    for px,py,ang in spine:
        body.append(petal(px,py,ang,15,6,g,1.2))
        body.append(petal(px,py,ang+180,9,4,g,1.0))
        body.append(dot(px,py,1.4,g))
    # filigree scroll near the tip
    body.append(f'<path d="M150 30 q30 2 34 34 M166 22 q24 6 26 36" '
                f'stroke="{g}" stroke-width="1.1" opacity=".65"/>')
    # corner rosette
    cx,cy=22,22
    for k in range(8):
        body.append(petal(cx,cy,k*45,12,5,g,1.1))
    body.append(f'<circle cx="{cx}" cy="{cy}" r="5" stroke="{g}" stroke-width="1.2"/>')
    body.append(dot(cx,cy,2.4,g))
    # dotted accent arc + hanging buds
    for a in range(12,80,11):
        rad=math.radians(a); body.append(dot(22+96*math.cos(rad),22+96*math.sin(rad),1.4,g))
    for bx in (104,126):
        body.append(f'<path d="M{bx} 14 v22" stroke="{g}" stroke-width="1" opacity=".6"/>')
        body.append(f'<path d="M{bx-5} 36 q5 11 10 0 q-5 -7 -5 -7 q0 0 -5 7 Z" stroke="{g}" stroke-width="1.2"/>')
    return svg("0 0 200 145", "".join(body))

# ---------------- GANESHA CREST (clean symmetric line-art) ------------------
def ganesha():
    g = GOLD
    b=[]
    cx=90
    # ---- crown (mukut): three-tier with a finial ----
    b.append(f'<path d="M{cx-26} 40 Q{cx-26} 16 {cx} 14 Q{cx+26} 16 {cx+26} 40 Z" stroke="{g}" stroke-width="2"/>')
    b.append(f'<path d="M{cx-18} 24 Q{cx} 10 {cx+18} 24" stroke="{g}" stroke-width="1.5"/>')
    b.append(f'<path d="M{cx} 14 V4" stroke="{g}" stroke-width="1.6"/>')
    b.append(f'<circle cx="{cx}" cy="3" r="2.6" fill="{g}"/>')
    b.append(f'<path d="M{cx-26} 40 h52" stroke="{g}" stroke-width="1.6"/>')
    b.append(dot(cx,30,2,g)); b.append(dot(cx-12,33,1.4,g)); b.append(dot(cx+12,33,1.4,g))
    # ---- face (rounded, pointed chin) ----
    b.append(f'<path d="M{cx-28} 56 Q{cx-28} 40 {cx} 40 Q{cx+28} 40 {cx+28} 56 '
             f'Q{cx+28} 74 {cx} 86 Q{cx-28} 74 {cx-28} 56 Z" stroke="{g}" stroke-width="2"/>')
    # ---- big ears with inner spiral ----
    b.append(f'<path d="M{cx-28} 50 q-26 -8 -26 18 q0 22 26 16" stroke="{g}" stroke-width="2"/>')
    b.append(f'<path d="M{cx+28} 50 q26 -8 26 18 q0 22 -26 16" stroke="{g}" stroke-width="2"/>')
    b.append(f'<path d="M{cx-30} 56 q-14 -3 -15 14 q0 9 8 10" stroke="{g}" stroke-width="1" opacity=".6"/>')
    b.append(f'<path d="M{cx+30} 56 q14 -3 15 14 q0 9 -8 10" stroke="{g}" stroke-width="1" opacity=".6"/>')
    # ---- eyes + tilak ----
    b.append(f'<path d="M{cx} 44 v10" stroke="{g}" stroke-width="1.6"/>')
    b.append(f'<path d="M{cx-15} 54 q5 -5 10 0 M{cx+5} 54 q5 -5 10 0" stroke="{g}" stroke-width="1.3"/>')
    b.append(dot(cx-10,56,1.6,g)); b.append(dot(cx+10,56,1.6,g))
    # ---- trunk curving to its left, tusks ----
    b.append(f'<path d="M{cx} 66 q0 16 -6 24 q-8 14 6 18 q10 3 12 -6" stroke="{g}" stroke-width="2.2"/>')
    b.append(f'<path d="M{cx} 70 q0 12 -5 20" stroke="{g}" stroke-width="1" opacity=".5"/>')
    b.append(f'<path d="M{cx-12} 74 q-3 7 -9 8 M{cx+12} 74 q3 7 9 8" stroke="{g}" stroke-width="1.3"/>')
    # ---- shoulders/body ----
    b.append(f'<path d="M{cx-30} 92 Q{cx} 82 {cx+30} 92 Q{cx+44} 120 {cx} 128 '
             f'Q{cx-44} 120 {cx-30} 92 Z" stroke="{g}" stroke-width="2"/>')
    # ---- two arms ----
    b.append(f'<path d="M{cx-30} 96 q-20 6 -24 24 M{cx+30} 96 q20 6 24 24" stroke="{g}" stroke-width="1.5"/>')
    b.append(dot(cx-54,120,2.6,g)); b.append(dot(cx+54,120,2.6,g))
    # ---- lotus seat ----
    for k in range(-3,4):
        b.append(petal(cx,130,90+k*20,16,6,g,1.3))
    b.append(f'<path d="M{cx-30} 132 q30 12 60 0" stroke="{g}" stroke-width="1.3"/>')
    return svg("0 0 180 150", "".join(b))

# ---------------- GOLD FLOURISH DIVIDER -------------------------------------
def divider():
    g=GOLD; cx=200
    b=f'''
    <line x1="40" y1="26" x2="158" y2="26" stroke="{g}" stroke-width="1.3"/>
    <line x1="242" y1="26" x2="360" y2="26" stroke="{g}" stroke-width="1.3"/>
    <circle cx="40" cy="26" r="2" fill="{g}"/><circle cx="360" cy="26" r="2" fill="{g}"/>
    <path d="M158 26 q14 0 18 -10 q3 -8 -5 -10 q-7 -1 -7 8 q0 8 12 8" stroke="{g}" stroke-width="1.3"/>
    <path d="M242 26 q-14 0 -18 -10 q-3 -8 5 -10 q7 -1 7 8 q0 8 -12 8" stroke="{g}" stroke-width="1.3"/>
    <path d="M186 26 q14 -14 14 -20 q0 6 14 20" stroke="{g}" stroke-width="1.4"/>
    <path d="M200 6 q-9 10 -9 18 q0 8 9 8 q9 0 9 -8 q0 -8 -9 -18 Z" stroke="{g}" stroke-width="1.6"/>
    <circle cx="200" cy="24" r="2.6" fill="{g}"/>
    '''
    return svg("0 0 400 52", b)

# ---------------- SMALL PAISLEY ACCENT --------------------------------------
def paisley():
    g=GOLD
    b=f'''
    <path d="M30 6 q24 6 24 36 q0 26 -24 24 q-18 -2 -18 -20 q0 -14 14 -14 q10 0 9 11"
          stroke="{g}" stroke-width="1.8"/>
    <circle cx="30" cy="42" r="2.6" fill="{g}"/>
    <path d="M24 22 q8 2 10 10" stroke="{g}" stroke-width="1.1" opacity=".7"/>
    '''
    return svg("0 0 64 72", b)

# ---------------- KALASH FINIAL ---------------------------------------------
def kalash():
    g=GOLD; cx=40
    b=f'''
    <path d="M{cx-16} 40 q0 -18 16 -18 q16 0 16 18 q0 16 -16 24 q-16 -8 -16 -24 Z" stroke="{g}" stroke-width="2"/>
    <path d="M{cx-18} 40 h36" stroke="{g}" stroke-width="2"/>
    <rect x="{cx-9}" y="22" width="18" height="6" rx="2" stroke="{g}" stroke-width="1.6"/>
    <path d="M{cx} 22 v-6" stroke="{g}" stroke-width="1.6"/>
    <circle cx="{cx}" cy="13" r="3" stroke="{g}" stroke-width="1.6"/>
    <path d="M{cx-7} 28 q7 8 14 0" stroke="{g}" stroke-width="1.2" opacity=".7"/>
    '''
    return svg("0 0 80 76", b)

# ---------------- LOTUS BLOOM (events accent) -------------------------------
def lotus():
    g=GOLD; cx,cy=40,46
    b=[]
    for k in range(-3,4):
        b.append(petal(cx,cy,-90+k*24,26,8,g,1.5))
    for k in range(-2,3):
        b.append(petal(cx,cy,-90+k*30,16,6,g,1.2))
    b.append(f'<path d="M14 50 q26 12 52 0" stroke="{g}" stroke-width="1.4"/>')
    return svg("0 0 80 64", "".join(b))

def write(name, data):
    with open(os.path.join(OUT,name),"w") as f: f.write(data)

write("corner.svg", corner())
write("ganesha.svg", ganesha())
write("divider.svg", divider())
write("paisley.svg", paisley())
write("kalash.svg", kalash())
write("lotus.svg", lotus())
print("generated:", os.listdir(OUT))
