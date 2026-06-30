#!/usr/bin/env python3
"""Clean ornate vectors for the Amethyst & Pearl (purple Mughal) invitation.
Procedurally generated for precision: radial mandalas + a cusped multifoil arch."""
import math, os
OUT = os.path.join(os.path.dirname(__file__), "assets"); os.makedirs(OUT, exist_ok=True)

GOLD="#caa24a"; GOLD_L="#e6c976"; WHITE="#ffffff"; PLUM="#6d1f55"; MAGENTA="#a01e6e"

def P(x,y): return f"{x:.2f} {y:.2f}"

def write(name, inner, w, h, defs=""):
    svg=(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" fill="none">'
         f'{defs}{inner}</svg>\n')
    open(os.path.join(OUT,name),"w").write(svg); print("wrote",name,f"({w}x{h})")

# ---------------- MANDALA ENGINE ----------------
def petal(cx,cy,a,r0,r1,wd,stroke,sw=1.4,fill="none"):
    """A pointed lotus petal from radius r0 to r1 at angle a, half-width wd (deg-perp)."""
    ca,sa=math.cos(a),math.sin(a); px,py=-sa,ca
    ix,iy=cx+r0*ca,cy+r0*sa; ox,oy=cx+r1*ca,cy+r1*sa
    mx,my=cx+(r0+r1)/2*ca,cy+(r0+r1)/2*sa
    l=(mx+px*wd,my+py*wd); r=(mx-px*wd,my-py*wd)
    return (f'<path d="M {P(ix,iy)} Q {P(*l)} {P(ox,oy)} Q {P(*r)} {P(ix,iy)} Z" '
            f'stroke="{stroke}" stroke-width="{sw}" fill="{fill}" stroke-linejoin="round"/>')

def dots(cx,cy,r,n,rad,fill,phase=0):
    s=[]
    for i in range(n):
        a=phase+2*math.pi*i/n
        s.append(f'<circle cx="{cx+r*math.cos(a):.2f}" cy="{cy+r*math.sin(a):.2f}" r="{rad}" fill="{fill}"/>')
    return "".join(s)

def scallops(cx,cy,r,n,depth,stroke,sw=1.2,phase=0):
    """Ring of outward arcs (scalloped circle)."""
    s=[]
    for i in range(n):
        a0=phase+2*math.pi*i/n; a1=phase+2*math.pi*(i+1)/n; am=(a0+a1)/2
        x0,y0=cx+r*math.cos(a0),cy+r*math.sin(a0)
        x1,y1=cx+r*math.cos(a1),cy+r*math.sin(a1)
        xm,ym=cx+(r+depth)*math.cos(am),cy+(r+depth)*math.sin(am)
        s.append(f'<path d="M {P(x0,y0)} Q {P(xm,ym)} {P(x1,y1)}" stroke="{stroke}" stroke-width="{sw}" fill="none"/>')
    return "".join(s)

def ring(cx,cy,r,stroke,sw=1.2):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" stroke="{stroke}" stroke-width="{sw}" fill="none"/>'

def mandala(cx,cy,R,stroke=GOLD,accent=GOLD_L,sw=1.4):
    """Full layered mandala of radius R."""
    s=[]
    s.append(ring(cx,cy,R*0.16,stroke,sw))
    s.append(dots(cx,cy,R*0.16,12,1.6,accent))
    # inner petal ring
    n1=12
    for i in range(n1):
        s.append(petal(cx,cy,2*math.pi*i/n1,R*0.18,R*0.40,R*0.05,stroke,sw))
    s.append(ring(cx,cy,R*0.44,stroke,1))
    # mid scallops
    s.append(scallops(cx,cy,R*0.44,24,R*0.03,accent,1))
    # outer petal ring (offset)
    n2=16
    for i in range(n2):
        a=2*math.pi*i/n2+math.pi/n2
        s.append(petal(cx,cy,a,R*0.50,R*0.82,R*0.055,stroke,sw))
        s.append(f'<circle cx="{cx+R*0.88*math.cos(a):.2f}" cy="{cy+R*0.88*math.sin(a):.2f}" r="{R*0.018:.2f}" fill="{accent}"/>')
    s.append(ring(cx,cy,R*0.86,stroke,1))
    s.append(scallops(cx,cy,R*0.90,36,R*0.04,stroke,1))
    s.append(dots(cx,cy,R*0.97,36,R*0.012,accent))
    return "".join(s)

def gen_mandala_files():
    R=170; W=2*R+40; c=W/2
    write("mandala-gold.svg", mandala(c,c,R,GOLD,GOLD_L), W, W)
    write("mandala-white.svg", mandala(c,c,R,WHITE,WHITE), W, W)
    write("mandala-plum.svg", mandala(c,c,R,"#c79bbd","#d9b9d2"), W, W)
    # small divider mandala
    Rd=44; Wd=2*Rd+10; cd=Wd/2
    write("mandala-small.svg", mandala(cd,cd,Rd,GOLD,GOLD_L,1.0), Wd, Wd)

# ---------------- DIVIDER (mandala + rule) ----------------
def gen_divider():
    w,h=260,40; cy=h/2
    s=[f'<circle cx="{w/2}" cy="{cy}" r="5" fill="{GOLD}"/>',
       f'<circle cx="{w/2}" cy="{cy}" r="9" stroke="{GOLD}" stroke-width="1.2" fill="none"/>']
    for sgn in (-1,1):
        x0=w/2+sgn*16
        s.append(f'<path d="M {P(x0,cy)} q {sgn*40} -9 {sgn*70} 0" stroke="{GOLD}" stroke-width="1.3" fill="none"/>')
        s.append(f'<path d="M {P(x0,cy)} q {sgn*40} 9 {sgn*70} 0" stroke="{GOLD}" stroke-width="1.3" fill="none"/>')
        for k in range(2,7):
            xx=x0+sgn*(12*k)
            s.append(f'<circle cx="{xx:.1f}" cy="{cy}" r="1.6" fill="{GOLD_L}"/>')
        s.append(f'<circle cx="{x0+sgn*86:.1f}" cy="{cy}" r="2.6" fill="{GOLD}"/>')
    write("divider.svg","".join(s),w,h)

# ---------------- CUSPED MULTIFOIL ARCH (Mughal mehrab, ref #2) ----------------
import math as _m
def _arch_points(W,S,B,apexY,N,pad=0.0):
    """Cusp points along a two-centre pointed arch intrados, left->apex->right.
    pad insets the whole arch uniformly toward its centre for a parallel inner line."""
    L=14+pad; R=W-14-pad; cx=W/2
    Sp=S+pad*0.4; ap=apexY+pad*0.9
    # arc centre on springline for the LEFT side
    dx=L-cx; D=ap-Sp
    xc=(L*L-cx*cx-D*D)/(2*(L-cx)); rho=abs(L-xc)
    a0=_m.atan2(0, L-xc)                      # springer angle (=pi)
    a1=_m.atan2(ap-Sp, cx-xc)                 # apex angle
    while a1<=a0: a1+=2*_m.pi                  # unwrap to take the short upper arc
    pts=[]
    for i in range(N+1):
        a=a0+(a1-a0)*i/N
        pts.append((xc+rho*_m.cos(a), Sp+rho*_m.sin(a)))
    # mirror for right side (exclude apex dup)
    right=[(W-x,y) for (x,y) in pts[:-1][::-1]]
    return pts+right, L, R, Sp

def _arch_d(W,S,B,apexY,N,pad=0.0,fd=7.0):
    pts,L,R,Sp=_arch_points(W,S,B,apexY,N,pad)
    cx=W/2; ax,ay=cx, Sp-92          # interior anchor; foils bulge toward it
    d=f"M {P(L,B)} L {P(L,Sp)} "
    for i in range(1,len(pts)):
        x,y=pts[i]; px,py=pts[i-1]
        mx,my=(x+px)/2,(y+py)/2
        nx,ny=ax-mx,ay-my; nl=_m.hypot(nx,ny) or 1; nx,ny=nx/nl,ny/nl
        d+=f"Q {P(mx+nx*fd,my+ny*fd)} {P(x,y)} "
    d+=f"L {P(R,B)} Z"
    return d

def cusped_arch():
    W,H=300,360; S=212; B=H-6; apexY=24; N=9
    body=_arch_d(W,S,B,apexY,N,0)
    inner=_arch_d(W,S,B,apexY,N,10)
    defs=('<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">'
          '<stop offset="0" stop-color="#7d1f60"/><stop offset="1" stop-color="#c41f80"/></linearGradient></defs>')
    s=(f'<path d="{body}" fill="url(#ag)"/>'
       f'<path d="{body}" fill="none" stroke="{GOLD}" stroke-width="2.4" stroke-linejoin="round"/>'
       f'<path d="{inner}" fill="none" stroke="{GOLD_L}" stroke-width="1.1" stroke-linejoin="round" opacity=".85"/>')
    write("arch-body.svg", s, W, H, defs)
    s2=(f'<path d="{body}" fill="none" stroke="{GOLD}" stroke-width="2.6" stroke-linejoin="round"/>'
        f'<path d="{inner}" fill="none" stroke="{GOLD_L}" stroke-width="1.2" stroke-linejoin="round" opacity=".8"/>')
    write("arch-frame.svg", s2, W, H)
    s3=(f'<path d="{body}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'
        f'<path d="{_arch_d(W,S,B,apexY,N,11)}" fill="none" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" opacity=".7"/>')
    write("arch-white.svg", s3, W, H)
    open(os.path.join(OUT,"arch-path.txt"),"w").write(body)


def gen_corner():
    """A graceful corner flourish: a sweeping scroll, a paisley bud and small leaves."""
    W=140
    s=[]
    # main sweeping stem (quarter arc) from near corner outward
    s.append(f'<path d="M 10 10 C 10 60 40 96 96 100" stroke="{GOLD}" stroke-width="1.8" fill="none"/>')
    s.append(f'<path d="M 10 10 C 56 14 90 44 96 100" stroke="{GOLD}" stroke-width="1.1" fill="none" opacity=".7"/>')
    # paisley bud at the tip
    s.append(f'<path d="M 96 100 C 70 104 64 80 84 74 C 100 70 108 86 96 100 Z" stroke="{GOLD}" stroke-width="1.4" fill="none"/>')
    s.append(f'<circle cx="89" cy="88" r="3" fill="{GOLD_L}"/>')
    # small leaves along the stem
    for (x,y,a) in [(34,30,35),(54,52,30),(20,55,75)]:
        s.append(f'<g transform="translate({x},{y}) rotate({a})">'
                 f'<path d="M0 0 Q 9 -5 18 0 Q 9 5 0 0 Z" stroke="{GOLD}" stroke-width="1.1" fill="none"/></g>')
    # tiny spiral curl near corner
    s.append(f'<path d="M 12 12 q 14 2 12 16 q -2 10 -12 8" stroke="{GOLD}" stroke-width="1.1" fill="none" opacity=".8"/>')
    # dots
    for (x,y) in [(30,16),(16,30),(70,84)]:
        s.append(f'<circle cx="{x}" cy="{y}" r="1.6" fill="{GOLD_L}"/>')
    write("corner.svg","".join(s),W,W)

if __name__=="__main__":
    gen_mandala_files()
    gen_divider()
    cusped_arch()
    print("all vectors done")
