import math, os
OUT=os.path.join(os.path.dirname(__file__),"assets")
os.makedirs(OUT,exist_ok=True)

# palette
SKY="#8Fc7e8"; SKY_D="#5aa7d4"; CREAM="#fff7ea"; GOLD="#f2c14e"; GOLD_D="#e0a92e"
BLUSH="#f7a8b8"; BLUSH_D="#ef7f97"; MINT="#9bd8b6"; LILAC="#c9b6e8"; CORAL="#f79f79"
INK="#3b4a63"; WHITE="#ffffff"

def wr(n,d):
    open(os.path.join(OUT,n),"w").write(d)

def svg(vb,body,extra=""):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none" {extra}>{body}</svg>'

def star_pts(cx,cy,ro,ri,n=5,rot=-90):
    pts=[]
    for k in range(n*2):
        r=ro if k%2==0 else ri
        a=math.radians(rot+k*180/n)
        pts.append(f'{cx+r*math.cos(a):.1f},{cy+r*math.sin(a):.1f}')
    return " ".join(pts)

# ---- star (filled gold, with shine) ----
def star():
    b=[f'<polygon points="{star_pts(40,40,32,14)}" fill="{GOLD}" stroke="{GOLD_D}" stroke-width="2" stroke-linejoin="round"/>',
       f'<circle cx="31" cy="33" r="4" fill="{WHITE}" opacity=".7"/>']
    return svg("0 0 80 80", "".join(b))

# ---- tiny twinkle star (outline) ----
def twinkle():
    b=[f'<polygon points="{star_pts(20,20,15,6)}" fill="{CREAM}" stroke="{GOLD}" stroke-width="1.6" stroke-linejoin="round"/>']
    return svg("0 0 40 40","".join(b))

# ---- crescent moon with face ----
def moon():
    b=[f'<path d="M78 60 A38 38 0 1 1 60 20 A30 30 0 1 0 78 60 Z" fill="{GOLD}" stroke="{GOLD_D}" stroke-width="2.5" stroke-linejoin="round"/>',
       f'<circle cx="46" cy="46" r="2.6" fill="{INK}"/>',
       f'<path d="M40 56 q7 6 14 0" stroke="{INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
       f'<circle cx="37" cy="54" r="4" fill="{BLUSH}" opacity=".6"/>']
    return svg("0 0 100 100","".join(b))

# ---- cloud ----
def cloud():
    b=[f'<path d="M30 78 Q10 78 12 60 Q6 42 28 42 Q34 22 60 30 Q86 20 92 46 Q116 46 110 66 Q116 82 92 80 Z" '
       f'fill="{WHITE}" stroke="{SKY_D}" stroke-width="2" stroke-linejoin="round" opacity=".95"/>']
    return svg("0 0 130 100","".join(b))

# ---- balloon (color param) ----
def balloon(col,cold,name):
    b=[f'<ellipse cx="45" cy="52" rx="38" ry="46" fill="{col}" stroke="{cold}" stroke-width="2.5"/>',
       f'<ellipse cx="32" cy="36" rx="10" ry="16" fill="{WHITE}" opacity=".45"/>',
       f'<polygon points="45,96 38,108 52,108" fill="{cold}"/>',
       f'<path d="M45 108 q10 20 -2 40 q-12 20 2 40" stroke="{cold}" stroke-width="1.6" fill="none"/>']
    wr(name, svg("0 0 90 200","".join(b),'width="90" height="200"'))

# ---- bunting flag (repeating) ----
def bunting():
    cols=[BLUSH,GOLD,MINT,LILAC,SKY,CORAL]
    b=[f'<path d="M0 8 Q150 40 300 8" stroke="{INK}" stroke-width="2" fill="none" opacity=".5"/>']
    x=14
    for i in range(7):
        c=cols[i%len(cols)]
        yy=8+ (300-2*x)*0 # baseline follow curve approx
        # place along slight arc
        t=x/300
        cy=8+40*math.sin(math.pi*t)*0.6
        b.append(f'<path d="M{x} {cy:.0f} l40 0 l-20 34 Z" fill="{c}" stroke="{INK}" stroke-width="1.2" stroke-linejoin="round" opacity=".95"/>')
        x+=41
    return svg("0 0 300 60","".join(b),'width="300" height="60"')

# ---- birthday cake ----
def cake():
    b=[f'<rect x="20" y="70" width="90" height="42" rx="8" fill="{BLUSH}" stroke="{BLUSH_D}" stroke-width="2.5"/>',
       f'<rect x="30" y="44" width="70" height="34" rx="8" fill="{CREAM}" stroke="{GOLD_D}" stroke-width="2.5"/>',
       # drips
       f'<path d="M30 60 q8 12 16 0 q8 12 16 0 q8 12 16 0 q8 12 16 0" fill="none" stroke="{BLUSH_D}" stroke-width="2"/>',
       # candle
       f'<rect x="61" y="20" width="8" height="24" rx="3" fill="{SKY}" stroke="{SKY_D}" stroke-width="1.5"/>',
       f'<path d="M65 8 q7 6 0 12 q-7 -6 0 -12 Z" fill="{GOLD}" stroke="{GOLD_D}" stroke-width="1.4"/>',
       f'<circle cx="45" cy="90" r="4" fill="{GOLD}"/><circle cx="65" cy="94" r="4" fill="{MINT}"/><circle cx="85" cy="90" r="4" fill="{LILAC}"/>']
    return svg("0 0 130 120","".join(b))

# ---- teddy bear ----
def teddy():
    b=[f'<circle cx="24" cy="24" r="12" fill="{CORAL}" stroke="{INK}" stroke-width="2"/>',
       f'<circle cx="76" cy="24" r="12" fill="{CORAL}" stroke="{INK}" stroke-width="2"/>',
       f'<circle cx="24" cy="24" r="6" fill="{BLUSH}"/>',f'<circle cx="76" cy="24" r="6" fill="{BLUSH}"/>',
       f'<circle cx="50" cy="52" r="34" fill="{CORAL}" stroke="{INK}" stroke-width="2"/>',
       f'<ellipse cx="50" cy="60" rx="17" ry="14" fill="{CREAM}"/>',
       f'<circle cx="40" cy="46" r="3.2" fill="{INK}"/>',f'<circle cx="60" cy="46" r="3.2" fill="{INK}"/>',
       f'<ellipse cx="50" cy="56" rx="5" ry="3.6" fill="{INK}"/>',
       f'<path d="M44 64 q6 5 12 0" stroke="{INK}" stroke-width="2" fill="none" stroke-linecap="round"/>']
    return svg("0 0 100 100","".join(b))

# ---- rainbow ----
def rainbow():
    cols=[BLUSH,CORAL,GOLD,MINT,SKY,LILAC]
    b=[]
    for i,c in enumerate(cols):
        r=70-i*10
        b.append(f'<path d="M{80-r} 80 A{r} {r} 0 0 1 {80+r} 80" stroke="{c}" stroke-width="8" fill="none" stroke-linecap="round"/>')
    b.append(f'<circle cx="18" cy="82" r="12" fill="{WHITE}" stroke="{SKY_D}" stroke-width="2"/>')
    b.append(f'<circle cx="142" cy="82" r="12" fill="{WHITE}" stroke="{SKY_D}" stroke-width="2"/>')
    return svg("0 0 160 96","".join(b))

# ---- star age badge (number inserted via <text> in HTML; here just frame) ----
def badge():
    b=[f'<polygon points="{star_pts(90,90,82,44,5,-90)}" fill="{GOLD}" stroke="{GOLD_D}" stroke-width="3" stroke-linejoin="round"/>',
       f'<polygon points="{star_pts(90,90,66,34,5,-90)}" fill="none" stroke="{CREAM}" stroke-width="2" stroke-linejoin="round" opacity=".8"/>']
    return svg("0 0 180 180","".join(b))

# ---- divider (stars + line) ----
def divider():
    b=[f'<line x1="10" y1="20" x2="120" y2="20" stroke="{GOLD}" stroke-width="1.6"/>',
       f'<line x1="180" y1="20" x2="290" y2="20" stroke="{GOLD}" stroke-width="1.6"/>',
       f'<polygon points="{star_pts(150,20,14,6)}" fill="{GOLD}" stroke="{GOLD_D}" stroke-width="1.4" stroke-linejoin="round"/>',
       f'<circle cx="128" cy="20" r="3" fill="{BLUSH}"/><circle cx="172" cy="20" r="3" fill="{MINT}"/>']
    return svg("0 0 300 40","".join(b),'width="300" height="40"')

wr("star.svg",star()); wr("twinkle.svg",twinkle()); wr("moon.svg",moon())
wr("cloud.svg",cloud()); wr("bunting.svg",bunting()); wr("cake.svg",cake())
wr("teddy.svg",teddy()); wr("rainbow.svg",rainbow()); wr("badge.svg",badge())
wr("divider.svg",divider())
balloon(BLUSH,BLUSH_D,"balloon-pink.svg")
balloon(SKY,SKY_D,"balloon-blue.svg")
balloon(MINT,"#5cb98a","balloon-mint.svg")
balloon(GOLD,GOLD_D,"balloon-gold.svg")
balloon(LILAC,"#a98fd6","balloon-lilac.svg")
print("done:", sorted(os.listdir(OUT)))
