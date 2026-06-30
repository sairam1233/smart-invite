import math, os
OUT = os.path.join(os.path.dirname(__file__), "assets")

GOLD   = "#caa24a"
GOLD_L = "#e7c873"
GOLD_D = "#9a7424"

def svg(vb, body, extra=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none" {extra}>{body}</svg>'

# ---------------- CUSPED MANDAPAM ARCH (line-art gold) ----------------
def arch():
    W,H = 380,470
    cx = W/2
    baseY = 430
    springY = 175           # where arch springs from pillars
    R = 150
    cyc = springY           # circle center y for arch
    body = []

    # --- pillars ---
    for x0 in (44, W-44-26):
        # shaft
        body.append(f'<rect x="{x0}" y="{springY}" width="26" height="{baseY-springY}" rx="3" stroke="{GOLD}" stroke-width="2.4"/>')
        body.append(f'<line x1="{x0+13}" y1="{springY+8}" x2="{x0+13}" y2="{baseY-8}" stroke="{GOLD}" stroke-width="1" opacity=".5"/>')
        # capital
        body.append(f'<rect x="{x0-7}" y="{springY-14}" width="40" height="16" rx="3" stroke="{GOLD}" stroke-width="2.2"/>')
        # base
        body.append(f'<rect x="{x0-8}" y="{baseY}" width="42" height="16" rx="3" stroke="{GOLD}" stroke-width="2.2"/>')
        body.append(f'<rect x="{x0-12}" y="{baseY+16}" width="50" height="10" rx="2" stroke="{GOLD}" stroke-width="2"/>')

    # --- foliated (cusped) inner arch ---
    leftX, rightX = 57, W-57
    n = 11
    pts = []
    for i in range(n+1):
        ang = math.pi - i*(math.pi/n)          # 180deg -> 0deg
        x = cx + R*math.cos(ang)
        y = cyc - R*math.sin(ang)
        pts.append((x,y))
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f} "
    for i in range(1,len(pts)):
        x,y = pts[i]
        rr = R*math.tan(math.pi/(2*n))*1.15     # cusp radius
        d += f"A{rr:.1f} {rr:.1f} 0 0 0 {x:.1f} {y:.1f} "
    body.append(f'<path d="{d}" stroke="{GOLD}" stroke-width="2.4"/>')

    # --- outer smooth arch ---
    Ro = R+20
    d2 = (f"M{cx-Ro:.1f} {cyc:.1f} "
          f"A{Ro:.1f} {Ro:.1f} 0 0 1 {cx+Ro:.1f} {cyc:.1f}")
    body.append(f'<path d="{d2}" stroke="{GOLD}" stroke-width="2.4"/>')
    # connect outer ends down to capitals
    body.append(f'<line x1="{cx-Ro:.1f}" y1="{cyc:.1f}" x2="{cx-Ro:.1f}" y2="{springY-14:.1f}" stroke="{GOLD}" stroke-width="2.4"/>')
    body.append(f'<line x1="{cx+Ro:.1f}" y1="{cyc:.1f}" x2="{cx+Ro:.1f}" y2="{springY-14:.1f}" stroke="{GOLD}" stroke-width="2.4"/>')

    # small dots along band between inner & outer arch
    for i in range(n):
        ang = math.pi - (i+0.5)*(math.pi/n)
        rx = cx + (R+10)*math.cos(ang); ry = cyc - (R+10)*math.sin(ang)
        body.append(f'<circle cx="{rx:.1f}" cy="{ry:.1f}" r="1.8" fill="{GOLD}"/>')

    # --- kalasha finial at apex ---
    ax, ay = cx, cyc-Ro
    body.append(f'<path d="M{ax-10} {ay} q10 -12 20 0 q-3 8 -10 8 q-7 0 -10 -8 Z" stroke="{GOLD}" stroke-width="2"/>')
    body.append(f'<line x1="{ax}" y1="{ay-2}" x2="{ax}" y2="{ay-16}" stroke="{GOLD}" stroke-width="2"/>')
    body.append(f'<circle cx="{ax}" cy="{ay-20}" r="4" stroke="{GOLD}" stroke-width="2"/>')
    body.append(f'<path d="M{ax-7} {ay-8} h14" stroke="{GOLD}" stroke-width="2"/>')

    return svg(f"0 0 {W} {H}", "".join(body))

# ---------------- ORNATE GOLD CORNER (symmetric filigree) ----------------
def corner():
    g = GOLD
    dots=""
    for a in (28,45,62):
        rad=math.radians(a)
        x=14+72*math.cos(rad); y=14+72*math.sin(rad)
        dots+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2" fill="{g}"/>'
    body = f'''
    <path d="M8 8 H46" stroke="{g}" stroke-width="2.4"/>
    <path d="M8 8 V46" stroke="{g}" stroke-width="2.4"/>
    <circle cx="8" cy="8" r="4" fill="{g}"/>
    <path d="M14 86 A72 72 0 0 1 86 14" stroke="{g}" stroke-width="2"/>
    <path d="M14 102 A88 88 0 0 1 102 14" stroke="{g}" stroke-width="1.3" opacity=".75"/>
    {dots}
    <g>
      <path d="M36 36 Q42 70 70 70 Q66 42 36 36 Z" stroke="{g}" stroke-width="1.6"/>
      <path d="M36 36 Q56 48 70 50 M36 36 Q48 56 50 70" stroke="{g}" stroke-width="1.1" opacity=".7"/>
      <circle cx="36" cy="36" r="3" fill="{g}"/>
      <circle cx="64" cy="64" r="2.2" fill="{g}"/>
    </g>
    '''
    return svg("0 0 120 120", body)

# ---------------- GOLD DIVIDER (paisley + flourish) ----------------
def divider():
    g = GOLD; cx=200
    body = f'''
    <line x1="34" y1="26" x2="150" y2="26" stroke="{g}" stroke-width="1.4"/>
    <line x1="250" y1="26" x2="366" y2="26" stroke="{g}" stroke-width="1.4"/>
    <circle cx="150" cy="26" r="2.6" fill="{g}"/>
    <circle cx="250" cy="26" r="2.6" fill="{g}"/>
    <circle cx="34" cy="26" r="2.2" fill="{g}"/>
    <circle cx="366" cy="26" r="2.2" fill="{g}"/>
    <path d="M168 26 Q168 8 186 8 Q200 8 200 22" stroke="{g}" stroke-width="1.6"/>
    <path d="M232 26 Q232 8 214 8 Q200 8 200 22" stroke="{g}" stroke-width="1.6"/>
    <path d="M200 14 q-14 6 -14 20 q0 12 14 12 q14 0 14 -12 q0 -14 -14 -20 Z" stroke="{g}" stroke-width="1.8"/>
    <circle cx="200" cy="34" r="3.2" fill="{g}"/>
    <path d="M186 26 q-12 -2 -16 -12 M214 26 q12 -2 16 -12" stroke="{g}" stroke-width="1.2" opacity=".7"/>
    '''
    return svg("0 0 400 52", body)

# ---------------- SMALL PAISLEY (accent) ----------------
def paisley():
    g=GOLD
    body=f'''
    <path d="M30 6 q22 6 22 34 q0 24 -22 24 q-18 0 -18 -18 q0 -14 14 -14 q10 0 10 10"
          stroke="{g}" stroke-width="2"/>
    <circle cx="30" cy="42" r="3" fill="{g}"/>
    <path d="M22 20 q8 2 10 10" stroke="{g}" stroke-width="1.2" opacity=".7"/>
    '''
    return svg("0 0 60 70", body)

with open(os.path.join(OUT,"arch.svg"),"w") as f: f.write(arch())
with open(os.path.join(OUT,"corner.svg"),"w") as f: f.write(corner())
with open(os.path.join(OUT,"divider.svg"),"w") as f: f.write(divider())
with open(os.path.join(OUT,"paisley.svg"),"w") as f: f.write(paisley())
print("generated arch, corner, divider, paisley")
