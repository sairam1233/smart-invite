import math, os
OUT = os.path.join(os.path.dirname(__file__), "assets")
os.makedirs(OUT, exist_ok=True)

GOLD   = "#c9a24b"
GOLD_L = "#e6c878"
GREEN  = "#2e6b4f"
GREEN_L= "#4f9173"

def svg(vb, body, extra=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" '
            f'fill="none" {extra}>{body}</svg>')

def leaf(cx, cy, ang, ln, w, col, sw=1.2, fill="none"):
    a=math.radians(ang)
    tx,ty=cx+ln*math.cos(a),cy+ln*math.sin(a)
    pa=a+math.pi/2
    c1x,c1y=cx+ln*.5*math.cos(a)+w*math.cos(pa),cy+ln*.5*math.sin(a)+w*math.sin(pa)
    c2x,c2y=cx+ln*.5*math.cos(a)-w*math.cos(pa),cy+ln*.5*math.sin(a)-w*math.sin(pa)
    d=(f'<path d="M{cx:.1f} {cy:.1f} Q{c1x:.1f} {c1y:.1f} {tx:.1f} {ty:.1f} '
       f'Q{c2x:.1f} {c2y:.1f} {cx:.1f} {cy:.1f} Z" stroke="{col}" stroke-width="{sw}" fill="{fill}"/>')
    # midrib
    d+=f'<line x1="{cx:.1f}" y1="{cy:.1f}" x2="{tx:.1f}" y2="{ty:.1f}" stroke="{col}" stroke-width="{sw*0.5:.2f}" opacity=".7"/>'
    return d

def sprig(cx, cy, ang, length, leaves=6, col=GREEN_L, size=14):
    a=math.radians(ang)
    ex,ey=cx+length*math.cos(a),cy+length*math.sin(a)
    b=[f'<line x1="{cx:.1f}" y1="{cy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="{col}" stroke-width="1.3"/>']
    for i in range(1,leaves+1):
        t=i/(leaves+1)
        px,py=cx+length*t*math.cos(a),cy+length*t*math.sin(a)
        s=size*(1-0.5*t)
        b.append(leaf(px,py,ang-42,s,s*0.4,col,1))
        b.append(leaf(px,py,ang+42,s,s*0.4,col,1))
    b.append(leaf(ex,ey,ang,size*0.7,size*0.3,col,1))
    return "".join(b)

# ---------- WREATH MONOGRAM (circular leaf ring) ----------------------------
def wreath():
    cx=cy=150; R=110
    b=[]
    n=22
    for i in range(n):
        ang=i*360/n
        a=math.radians(ang)
        px,py=cx+R*math.cos(a),cy+R*math.sin(a)
        col = GREEN_L if i%2 else GOLD
        # leaf tangent to circle
        b.append(leaf(px,py,ang+90,22,8,col,1.2))
        b.append(leaf(px,py,ang+90,15,5,col,1.0))
    # small berries
    for i in range(n):
        ang=(i+0.5)*360/n; a=math.radians(ang)
        px,py=cx+(R-2)*math.cos(a),cy+(R-2)*math.sin(a)
        b.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="2.4" fill="{GOLD_L}"/>')
    return svg("0 0 300 300", "".join(b))

# ---------- ARCH FRAME (tall botanical arch) --------------------------------
def arch():
    g=GOLD
    # arch outline
    b=[f'<path d="M30 380 L30 150 Q30 30 160 30 Q290 30 290 150 L290 380" '
       f'stroke="{g}" stroke-width="2.5"/>',
       f'<path d="M44 380 L44 152 Q44 44 160 44 Q276 44 276 152 L276 380" '
       f'stroke="{g}" stroke-width="1" opacity=".6"/>']
    # leafy sprigs climbing both sides
    b.append(sprig(34,360,-90,250,8,GREEN,18))
    b.append(sprig(286,360,-90,250,8,GREEN,18))
    # crown sprig at apex
    b.append(sprig(160,40,-90,46,4,GOLD,16))
    b.append(leaf(160,30,-90,26,9,GOLD,1.4))
    return svg("0 0 320 400", "".join(b))

# ---------- SPRIG DIVIDER ---------------------------------------------------
def divider():
    cx=200
    b=[f'<line x1="40" y1="20" x2="150" y2="20" stroke="{GOLD}" stroke-width="1.2"/>',
       f'<line x1="250" y1="20" x2="360" y2="20" stroke="{GOLD}" stroke-width="1.2"/>']
    b.append(sprig(cx,20,200,46,4,GREEN_L,13))
    b.append(sprig(cx,20,-20,46,4,GREEN_L,13))
    b.append(f'<circle cx="{cx}" cy="20" r="4" fill="none" stroke="{GOLD}" stroke-width="1.2"/>')
    b.append(f'<circle cx="{cx}" cy="20" r="1.6" fill="{GOLD}"/>')
    return svg("0 0 400 40", "".join(b))

# ---------- CORNER LEAF SPRAY -----------------------------------------------
def corner():
    b=[sprig(16,16,35,120,7,GREEN,18),
       sprig(16,16,62,90,5,GREEN_L,14),
       sprig(16,16,12,90,5,GOLD,12)]
    return svg("0 0 150 150", "".join(b))

# ---------- SINGLE FLOATING SPRIG (parallax) --------------------------------
def float_sprig():
    return svg("0 0 160 120", sprig(10,110,-30,150,8,GREEN_L,18))

def float_gold():
    return svg("0 0 160 120", sprig(150,110,210,150,8,GOLD,18))

# ---------- LEAF (single, for particles) ------------------------------------
def single_leaf():
    return svg("0 0 40 40", leaf(20,38,-90,34,11,GOLD,1.4))

def w(n,d):
    with open(os.path.join(OUT,n),"w") as f: f.write(d)

w("wreath.svg", wreath())
w("arch.svg", arch())
w("divider.svg", divider())
w("corner.svg", corner())
w("sprig-l.svg", float_sprig())
w("sprig-r.svg", float_gold())
w("leaf.svg", single_leaf())
print("generated:", sorted([f for f in os.listdir(OUT) if f.endswith('.svg')]))
