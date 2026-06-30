#!/usr/bin/env python3
"""Temple-style gold EDGE ornaments for the Azure & Gold invitation.
All single-stroke gold linework; framing the screen, not filling it."""
import math, os
OUT = os.path.join(os.path.dirname(__file__), "assets")
os.makedirs(OUT, exist_ok=True)
GOLD="#c2a14d"; GOLD_L="#dcc079"; EUC="#9bb0a0"; BLUE="#6e88ab"

def write(name, body, w, h, extra=""):
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
         f'width="{w}" height="{h}" fill="none">{extra}\n{body}\n</svg>\n')
    open(os.path.join(OUT,name),"w").write(svg); print("wrote",name)

# ---------- 1) Temple-arch (gopuram) crown ----------
def gen_temple_crown():
    w,h=360,150; cx=w/2; sw=2
    p=[]
    # central peak (kalasha) + stepped temple tower outline, mirrored
    # base line
    p.append(f'<path d="M20 {h-8} L{w-20} {h-8}" stroke="{GOLD}" stroke-width="{sw}" stroke-linecap="round"/>')
    # stepped pyramid tiers (gopuram), drawn as one polyline each side from base to apex
    tiers=[(150,h-8),(135,118),(120,118),(108,96),(94,96),(84,74),(72,74),(64,54),(176,54),(168,74),(156,74),(146,96),(132,96),(120,118),(105,118),(90,h-8)]
    # build symmetric stepped silhouette
    L=[(cx-150,h-8),(cx-150,124),(cx-120,124),(cx-120,104),(cx-94,104),(cx-94,84),(cx-70,84),(cx-70,64),(cx-44,64),(cx-44,46)]
    R=[(cx+44,46),(cx+44,64),(cx+70,64),(cx+70,84),(cx+94,84),(cx+94,104),(cx+120,104),(cx+120,124),(cx+150,124),(cx+150,h-8)]
    apex=[(cx-44,46),(cx,30),(cx+44,46)]
    d="M "+" L ".join(f"{x:.0f} {y:.0f}" for x,y in L+apex+R)
    p.append(f'<path d="{d}" stroke="{GOLD}" stroke-width="{sw}" stroke-linejoin="round"/>')
    # kalasha finial on apex
    p.append(f'<circle cx="{cx}" cy="24" r="5" stroke="{GOLD}" stroke-width="{sw}"/>')
    p.append(f'<path d="M{cx} 19 L{cx} 8" stroke="{GOLD}" stroke-width="{sw}" stroke-linecap="round"/>')
    p.append(f'<circle cx="{cx}" cy="6" r="2.4" fill="{GOLD_L}"/>')
    # small dots along the base for filigree
    for i in range(-5,6):
        p.append(f'<circle cx="{cx+i*26:.0f}" cy="{h-8}" r="1.8" fill="{GOLD_L}"/>')
    write("temple-crown.svg","\n".join(p),w,h)

# ---------- 2) Ornate corner bracket (temple pillar + leaf scroll) ----------
def gen_corner():
    w,h=120,120; sw=1.8; m=8
    p=[]
    # L frame
    p.append(f'<path d="M{m} {h-m} L{m} {m} L{w-m} {m}" stroke="{GOLD}" stroke-width="{sw}" stroke-linecap="round"/>')
    # inner parallel line (double frame)
    p.append(f'<path d="M{m+7} {h-m} L{m+7} {m+7} L{w-m} {m+7}" stroke="{GOLD_L}" stroke-width="1" opacity=".8"/>')
    # corner rosette
    p.append(f'<circle cx="{m}" cy="{m}" r="4" stroke="{GOLD}" stroke-width="{sw}"/>')
    p.append(f'<circle cx="{m}" cy="{m}" r="1.6" fill="{GOLD}"/>')
    # clean symmetric palmette pointing diagonally inward along 45deg
    a=math.radians(45); ux,uy=math.cos(a),math.sin(a); px,py=-uy,ux  # along & perp
    bx,by=m+10*ux,m+10*uy          # base of palmette
    tx,ty=m+34*ux,m+34*uy          # tip (stem)
    p.append(f'<path d="M{bx:.1f} {by:.1f} L{tx:.1f} {ty:.1f}" stroke="{GOLD}" stroke-width="1.5" stroke-linecap="round"/>')
    for L,wd in ((30,12),(22,9),(14,6)):  # three leaf pairs, decreasing
        mx,my=m+L*ux,m+L*uy
        for s in (1,-1):
            ex,ey=mx+ (L+8)*ux*0.0 , my  # placeholder
            lx,ly=mx+8*ux+s*wd*px, my+8*uy+s*wd*py
            p.append(f'<path d="M{mx:.1f} {my:.1f} Q{(mx+lx)/2+ux*3:.1f} {(my+ly)/2+uy*3:.1f} {lx:.1f} {ly:.1f}" '
                     f'stroke="{EUC}" stroke-width="1.4" stroke-linecap="round" fill="none"/>')
    # small gold dot at the palmette tip
    p.append(f'<circle cx="{tx:.1f}" cy="{ty:.1f}" r="2.2" fill="{GOLD_L}"/>')
    write("corner.svg","\n".join(p),w,h)

# ---------- 3) Side edge band (repeating temple-railing / lotus-bud) ----------
def gen_side():
    w,h=46,300; sw=1.6
    p=[f'<path d="M{w-10} 6 L{w-10} {h-6}" stroke="{GOLD}" stroke-width="{sw}"/>']  # vertical rail
    # repeating buds + dots toward the screen interior
    step=44
    y=24
    while y<h-20:
        # lotus bud pointing left (toward content)
        bx=w-10
        p.append(f'<path d="M{bx} {y} q-12 -7 -20 0 q8 7 20 0 q12 7 20 0 q-8 -7 -20 0Z" '
                 f'fill="none" stroke="{GOLD}" stroke-width="1.3"/>')
        p.append(f'<circle cx="{bx-20}" cy="{y}" r="1.6" fill="{GOLD_L}"/>')
        # small eucalyptus leaf between buds
        my=y+step/2
        if my<h-20:
            p.append(f'<path d="M{bx} {my} q-9 -4 -16 0 q7 4 16 0" stroke="{EUC}" stroke-width="1.2"/>')
        y+=step
    write("edge-side.svg","\n".join(p),w,h)

# ---------- 4) Eucalyptus sprig divider ----------
def gen_divider():
    w,h=200,46; cx=w/2
    p=[f'<circle cx="{cx}" cy="{h/2}" r="3" fill="{GOLD}"/>']
    for s in (-1,1):
        x0=cx+s*10
        p.append(f'<path d="M{x0} {h/2} q{s*40} -2 {s*78} 0" stroke="{GOLD}" stroke-width="1.4" stroke-linecap="round"/>')
        for k in range(1,6):
            lx=x0+s*(14*k); ly=h/2
            p.append(f'<path d="M{lx} {ly} q{s*5} -10 {s*14} -9" stroke="{EUC}" stroke-width="1.3" stroke-linecap="round"/>')
            p.append(f'<path d="M{lx} {ly} q{s*5} 10 {s*14} 9" stroke="{EUC}" stroke-width="1.3" stroke-linecap="round"/>')
    write("divider.svg","\n".join(p),w,h)

# ---------- 5) Big arch outline for hero/cover ----------
def gen_arch():
    w,h=300,360; r=w/2; sw=2
    d=f"M{sw} {h-sw} L{sw} {r} A {r-sw} {r-sw} 0 0 1 {w-sw} {r} L{w-sw} {h-sw}"
    body=(f'<path d="{d}" stroke="{GOLD}" stroke-width="{sw}"/>'
          f'<path d="M{sw+8} {h-sw} L{sw+8} {r} A {r-sw-8} {r-sw-8} 0 0 1 {w-sw-8} {r} L{w-sw-8} {h-sw}" '
          f'stroke="{GOLD_L}" stroke-width="1" opacity=".7"/>')
    write("arch.svg",body,w,h)

if __name__=="__main__":
    gen_temple_crown(); gen_corner(); gen_side(); gen_divider(); gen_arch()
    print("done")
