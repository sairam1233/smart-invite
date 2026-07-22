import math, os
OUT=os.path.join(os.path.dirname(__file__),"assets")
os.makedirs(OUT,exist_ok=True)

# JUNGLE palette (totally different from pastel-sky v2)
G_D="#1f4a2c"; G="#2f6b3f"; G_L="#4e9b57"; G_LL="#7fc07a"
TERRA="#d9683f"; TERRA_D="#b64e2b"; MUST="#e8b13b"; MUST_D="#cf9421"
CREAM="#f5ead2"; SAND="#efd9a8"; BARK="#7a4a2b"; INK="#243024"; WHITE="#fff"; NIGHT="#123020"

def wr(n,d): open(os.path.join(OUT,n),"w").write(d)
def svg(vb,body,extra=""): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none" {extra}>{body}</svg>'

# ---------- MONSTERA leaf ----------
def monstera():
    b=[f'<path d="M60 118 C 6 96 6 30 60 8 C 114 30 114 96 60 118 Z" fill="{G}" stroke="{G_D}" stroke-width="3"/>',
       f'<path d="M60 112 L60 20" stroke="{G_D}" stroke-width="2.4"/>']
    # slits
    for yy in (34,54,74,94):
        b.append(f'<path d="M60 {yy} q-22 6 -34 -2" stroke="{G_D}" stroke-width="2" fill="none"/>')
        b.append(f'<path d="M60 {yy+6} q22 6 34 -2" stroke="{G_D}" stroke-width="2" fill="none"/>')
    b.append(f'<path d="M28 40 q-14 -6 -18 4 M28 40 q10 6 8 16" stroke="{G_LL}" stroke-width="0" fill="none"/>')
    return svg("0 0 120 126", "".join(b))

# ---------- PALM / banana leaf ----------
def palm():
    b=[f'<path d="M100 8 C 40 30 12 90 8 140 C 60 120 108 74 100 8 Z" fill="{G_L}" stroke="{G_D}" stroke-width="3"/>',
       f'<path d="M96 14 C 52 40 26 92 16 132" stroke="{G_D}" stroke-width="2.2" fill="none"/>']
    for t in range(1,7):
        x1=96-t*13; y1=14+t*19
        b.append(f'<path d="M{x1} {y1} q-16 -4 -30 2" stroke="{G_D}" stroke-width="1.6" fill="none"/>')
    return svg("0 0 110 148", "".join(b))

# ---------- FERN sprig ----------
def fern():
    b=[f'<path d="M75 138 C 70 90 66 40 72 8" stroke="{G_D}" stroke-width="2.4" fill="none"/>']
    for t in range(0,10):
        yy=20+t*12; ln=26-t*2
        b.append(f'<path d="M{72-t*0.3} {yy} q-{ln} -2 -{ln+4} -10" stroke="{G_L}" stroke-width="2" fill="none"/>')
        b.append(f'<path d="M{72+t*0.3} {yy} q{ln} -2 {ln+4} -10" stroke="{G_L}" stroke-width="2" fill="none"/>')
    return svg("0 0 150 150","".join(b))

# ---------- SUN ----------
def sun():
    cx=cy=70; b=[f'<circle cx="{cx}" cy="{cy}" r="34" fill="{MUST}" stroke="{MUST_D}" stroke-width="3"/>']
    for k in range(12):
        a=math.radians(k*30); x1=cx+42*math.cos(a); y1=cy+42*math.sin(a); x2=cx+58*math.cos(a); y2=cy+58*math.sin(a)
        b.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{MUST_D}" stroke-width="4" stroke-linecap="round"/>')
    return svg("0 0 140 140","".join(b))

# ---------- LION face ----------
def lion():
    cx=cy=90; b=[]
    for k in range(16):
        a=math.radians(k*22.5); x=cx+60*math.cos(a); y=cy+60*math.sin(a)
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="18" fill="{TERRA}" stroke="{TERRA_D}" stroke-width="2"/>')
    b.append(f'<circle cx="{cx}" cy="{cy}" r="50" fill="{MUST}" stroke="{MUST_D}" stroke-width="3"/>')
    b.append(f'<circle cx="{cx-18}" cy="{cy-8}" r="5" fill="{INK}"/><circle cx="{cx+18}" cy="{cy-8}" r="5" fill="{INK}"/>')
    b.append(f'<path d="M{cx-8} {cy+8} q8 8 16 0" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    b.append(f'<path d="M{cx} {cy+2} l-7 8 h14 Z" fill="{TERRA_D}"/>')
    b.append(f'<circle cx="{cx-30}" cy="{cy+6}" r="6" fill="{TERRA}" opacity=".5"/><circle cx="{cx+30}" cy="{cy+6}" r="6" fill="{TERRA}" opacity=".5"/>')
    return svg("0 0 180 180","".join(b))

# ---------- ELEPHANT ----------
def elephant():
    b=[# ear (big, behind)
       f'<circle cx="52" cy="78" r="34" fill="{G_L}" stroke="{G_D}" stroke-width="3"/>',
       # head
       f'<circle cx="92" cy="76" r="48" fill="{G_LL}" stroke="{G_D}" stroke-width="3"/>',
       # inner ear
       f'<circle cx="52" cy="78" r="18" fill="{G}" opacity=".5"/>',
       # trunk
       f'<path d="M92 108 c 0 26 -30 30 -30 6 c 0 -12 12 -14 12 -2" fill="none" stroke="{G_D}" stroke-width="9" stroke-linecap="round"/>',
       # eyes
       f'<circle cx="82" cy="66" r="5.5" fill="{INK}"/><circle cx="112" cy="66" r="5.5" fill="{INK}"/>',
       f'<circle cx="84" cy="64" r="1.8" fill="{WHITE}"/><circle cx="114" cy="64" r="1.8" fill="{WHITE}"/>',
       # cheeks
       f'<circle cx="74" cy="86" r="6" fill="{TERRA}" opacity=".45"/><circle cx="120" cy="86" r="6" fill="{TERRA}" opacity=".45"/>']
    return svg("0 0 170 150","".join(b))

# ---------- MONKEY ----------
def monkey():
    cx=cy=80; b=[f'<circle cx="{cx-40}" cy="{cy-30}" r="16" fill="{BARK}"/><circle cx="{cx+40}" cy="{cy-30}" r="16" fill="{BARK}"/>',
       f'<circle cx="{cx}" cy="{cy}" r="46" fill="{BARK}" stroke="#5c3820" stroke-width="2.5"/>',
       f'<ellipse cx="{cx}" cy="{cy+8}" rx="30" ry="28" fill="{SAND}"/>',
       f'<circle cx="{cx-14}" cy="{cy-6}" r="4.5" fill="{INK}"/><circle cx="{cx+14}" cy="{cy-6}" r="4.5" fill="{INK}"/>',
       f'<ellipse cx="{cx}" cy="{cy+6}" rx="5" ry="3.5" fill="{INK}"/>',
       f'<path d="M{cx-10} {cy+16} q10 8 20 0" stroke="{INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>']
    return svg("0 0 160 160","".join(b))

# ---------- GIRAFFE (head/neck) ----------
def giraffe():
    b=[f'<rect x="56" y="40" width="30" height="90" rx="14" fill="{MUST}" stroke="{MUST_D}" stroke-width="3"/>',
       f'<ellipse cx="86" cy="40" rx="30" ry="22" fill="{MUST}" stroke="{MUST_D}" stroke-width="3"/>',
       f'<circle cx="98" cy="34" r="4" fill="{INK}"/>',
       f'<circle cx="60" cy="16" r="4" fill="{MUST_D}"/><line x1="60" y1="20" x2="62" y2="30" stroke="{MUST_D}" stroke-width="3"/>',
       f'<circle cx="72" cy="14" r="4" fill="{MUST_D}"/><line x1="72" y1="18" x2="72" y2="28" stroke="{MUST_D}" stroke-width="3"/>']
    for (x,y) in [(64,60),(74,78),(63,96),(76,112),(66,124)]:
        b.append(f'<circle cx="{x}" cy="{y}" r="6" fill="{TERRA}" opacity=".7"/>')
    return svg("0 0 130 140","".join(b))

# ---------- PAW print ----------
def paw():
    b=[f'<ellipse cx="40" cy="52" rx="20" ry="17" fill="{BARK}"/>']
    for (x,y) in [(18,26),(34,16),(52,20),(64,34)]:
        b.append(f'<ellipse cx="{x}" cy="{y}" rx="8" ry="10" fill="{BARK}"/>')
    return svg("0 0 80 80","".join(b))

# ---------- VINE (repeating top border) ----------
def vine():
    b=[f'<path d="M0 20 C 60 4 120 36 180 20 C 240 4 300 36 300 20" stroke="{G_D}" stroke-width="3" fill="none"/>']
    for x in range(20,300,40):
        up = (x//40)%2==0
        yy=8 if up else 34
        b.append(f'<path d="M{x} {20} C {x-10} {yy}, {x-2} {yy-6 if up else yy+6}, {x} {yy}" stroke="{G_D}" stroke-width="0" fill="none"/>')
        b.append(f'<ellipse cx="{x}" cy="{yy}" rx="9" ry="5" fill="{G_L if up else G}" stroke="{G_D}" stroke-width="1.5" transform="rotate({-30 if up else 30} {x} {yy})"/>')
    return svg("0 0 300 44","".join(b),'width="300" height="44"')

# ---------- BANNER / bunting (leaf flags) ----------
def banner():
    cols=[G_L,MUST,TERRA,G,MUST_D]
    b=[f'<path d="M0 6 Q150 30 300 6" stroke="{BARK}" stroke-width="2.5" fill="none"/>']
    x=16
    for i in range(7):
        t=x/300; cy=6+30*math.sin(math.pi*t)*0.5
        c=cols[i%len(cols)]
        b.append(f'<path d="M{x} {cy:.0f} q20 -6 40 0 q-14 30 -20 40 q-6 -10 -20 -40 Z" fill="{c}" stroke="{INK}" stroke-width="1" opacity=".95"/>')
        x+=41
    return svg("0 0 300 60","".join(b),'width="300" height="60"')

# ---------- WILD ONE arch/frame divider ----------
def divider():
    b=[f'<line x1="20" y1="20" x2="118" y2="20" stroke="{G_L}" stroke-width="2"/>',
       f'<line x1="182" y1="20" x2="280" y2="20" stroke="{G_L}" stroke-width="2"/>',
       f'<ellipse cx="140" cy="20" rx="14" ry="8" fill="{G}" stroke="{G_D}" stroke-width="1.6" transform="rotate(-25 140 20)"/>',
       f'<ellipse cx="160" cy="20" rx="14" ry="8" fill="{G_L}" stroke="{G_D}" stroke-width="1.6" transform="rotate(25 160 20)"/>',
       f'<circle cx="150" cy="20" r="4" fill="{TERRA}"/>']
    return svg("0 0 300 40","".join(b),'width="300" height="40"')

wr("monstera.svg",monstera()); wr("palm.svg",palm()); wr("fern.svg",fern())
wr("sun.svg",sun()); wr("lion.svg",lion()); wr("elephant.svg",elephant())
wr("monkey.svg",monkey()); wr("giraffe.svg",giraffe()); wr("paw.svg",paw())
wr("vine.svg",vine()); wr("banner.svg",banner()); wr("divider.svg",divider())
print("done:", sorted(os.listdir(OUT)))
