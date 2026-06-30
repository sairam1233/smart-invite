import math, os
OUT = os.path.join(os.path.dirname(__file__), "assets")
os.makedirs(OUT, exist_ok=True)

GOLD = "#e7b94e"
GOLD_L = "#f6d784"
CREAM = "#fff7e9"
BLUSH = "#f2a7b0"
MINT  = "#9ed8c6"
SKY   = "#b9cdf0"
NAVY  = "#3a4a78"

def svg(vb, body, extra=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" '
            f'fill="none" {extra}>{body}</svg>')

def star_pts(cx, cy, r, ri, n=5, rot=-90):
    pts=[]
    for i in range(n*2):
        rad = math.radians(rot + i*180/n)
        rr = r if i%2==0 else ri
        pts.append(f"{cx+rr*math.cos(rad):.1f},{cy+rr*math.sin(rad):.1f}")
    return " ".join(pts)

# ---------------- STAR (filled gold) ----------------------------------------
def star():
    body = (f'<polygon points="{star_pts(30,30,26,11)}" fill="{GOLD}" '
            f'stroke="{GOLD_L}" stroke-width="1.5" stroke-linejoin="round"/>'
            f'<polygon points="{star_pts(30,29,13,5.5)}" fill="{GOLD_L}" opacity=".5"/>')
    return svg("0 0 60 60", body)

def star_outline():
    body = (f'<polygon points="{star_pts(30,30,25,10.5)}" stroke="{GOLD}" '
            f'stroke-width="2" stroke-linejoin="round"/>')
    return svg("0 0 60 60", body)

# ---------------- CRESCENT MOON ---------------------------------------------
def moon():
    body = (f'<path d="M70 16 A44 44 0 1 0 70 104 A34 34 0 1 1 70 16 Z" '
            f'fill="{GOLD_L}" stroke="{GOLD}" stroke-width="2"/>'
            # little stars around
            f'<polygon points="{star_pts(96,30,7,3)}" fill="{GOLD}"/>'
            f'<polygon points="{star_pts(88,70,5,2.2)}" fill="{GOLD}"/>')
    return svg("0 0 120 120", body)

# ---------------- CLOUD -----------------------------------------------------
def cloud(col=CREAM):
    body = (f'<path d="M40 96 '
            f'a30 30 0 0 1 6 -59 a34 34 0 0 1 64 6 '
            f'a26 26 0 0 1 22 24 a23 23 0 0 1 -23 23 Z" '
            f'fill="{col}" opacity=".95"/>')
    return svg("0 0 150 110", body)

# ---------------- BALLOON ---------------------------------------------------
def balloon(col):
    body = (f'<ellipse cx="40" cy="46" rx="34" ry="42" fill="{col}"/>'
            f'<ellipse cx="30" cy="34" rx="9" ry="13" fill="#ffffff" opacity=".35"/>'
            f'<path d="M40 88 l-6 9 h12 Z" fill="{col}"/>'
            f'<path d="M40 97 q6 12 -2 22 q-8 10 2 22" stroke="{col}" stroke-width="1.6" fill="none" opacity=".7"/>')
    return svg("0 0 80 150", body)

# ---------------- BUNTING (triangle flags) ----------------------------------
def bunting():
    cols=[BLUSH,GOLD_L,MINT,SKY,BLUSH,GOLD_L,MINT]
    body=[f'<path d="M6 14 Q200 56 394 14" stroke="{GOLD}" stroke-width="2" fill="none"/>']
    n=len(cols)
    for i,c in enumerate(cols):
        x = 24 + i*(352/(n-1))
        # find y on the curve approx
        t=(x-6)/388
        y=14 + 42*math.sin(math.pi*t)
        body.append(f'<path d="M{x-16:.0f} {y:.0f} L{x+16:.0f} {y:.0f} L{x:.0f} {y+34:.0f} Z" '
                    f'fill="{c}" stroke="#ffffff" stroke-width="1.2"/>')
    return svg("0 0 400 70", "".join(body))

# ---------------- STAR DIVIDER ----------------------------------------------
def divider():
    g=GOLD
    body=(f'<line x1="40" y1="20" x2="170" y2="20" stroke="{g}" stroke-width="1.5"/>'
          f'<line x1="230" y1="20" x2="360" y2="20" stroke="{g}" stroke-width="1.5"/>'
          f'<circle cx="40" cy="20" r="2" fill="{g}"/><circle cx="360" cy="20" r="2" fill="{g}"/>'
          f'<polygon points="{star_pts(200,20,13,5.5)}" fill="{g}"/>'
          f'<polygon points="{star_pts(180,20,6,2.6)}" fill="{g}"/>'
          f'<polygon points="{star_pts(220,20,6,2.6)}" fill="{g}"/>')
    return svg("0 0 400 40", body)

# ---------------- NUMBER ONE BADGE (decorative) -----------------------------
def one_badge():
    g, gl = GOLD, GOLD_L
    body=[f'<circle cx="90" cy="90" r="78" fill="none" stroke="{g}" stroke-width="2" stroke-dasharray="2 7"/>']
    body.append(f'<circle cx="90" cy="90" r="66" fill="none" stroke="{g}" stroke-width="1.5"/>')
    # rays
    for k in range(24):
        a=math.radians(k*15)
        x1=90+70*math.cos(a); y1=90+70*math.sin(a)
        x2=90+78*math.cos(a); y2=90+78*math.sin(a)
        body.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{g}" stroke-width="1.2" opacity=".5"/>')
    # the "1"
    body.append(f'<path d="M78 64 Q90 56 98 56 L98 124" stroke="{gl}" stroke-width="9" '
                f'stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
    body.append(f'<line x1="80" y1="124" x2="116" y2="124" stroke="{gl}" stroke-width="9" stroke-linecap="round"/>')
    body.append(f'<polygon points="{star_pts(90,30,9,3.8)}" fill="{gl}"/>')
    return svg("0 0 180 180", "".join(body))

def w(n,d):
    with open(os.path.join(OUT,n),"w") as f: f.write(d)

w("star.svg", star())
w("star-outline.svg", star_outline())
w("moon.svg", moon())
w("cloud.svg", cloud(CREAM))
w("cloud-white.svg", cloud("#ffffff"))
w("balloon-blush.svg", balloon(BLUSH))
w("balloon-mint.svg", balloon(MINT))
w("balloon-sky.svg", balloon(SKY))
w("balloon-gold.svg", balloon(GOLD_L))
w("bunting.svg", bunting())
w("divider.svg", divider())
w("one.svg", one_badge())
print("generated:", sorted(os.listdir(OUT)))
