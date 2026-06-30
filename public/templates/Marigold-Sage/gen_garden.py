#!/usr/bin/env python3
"""Generate bright 'Marigold & Sage' garden-wedding vector assets (SVG)."""
import math, os

OUT = os.path.join(os.path.dirname(__file__), "assets")
os.makedirs(OUT, exist_ok=True)

MARI_O = "#f4a52a"   # marigold outer
MARI_M = "#ffba38"   # marigold mid
MARI_I = "#ffd36a"   # marigold inner
MARI_C = "#e07a17"   # center
LEAF   = "#6fae6a"
LEAF_D = "#4f7a4d"
CORAL  = "#ef7a5a"

def write(name, body, vb):
    with open(os.path.join(OUT, name), "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none">\n{body}\n</svg>\n')
    print("wrote", name)

# ---------- single marigold flower ----------
def marigold(cx, cy, r, rings=(1.0, 0.74, 0.5)):
    out = []
    cols = [MARI_O, MARI_M, MARI_I]
    for ri, frac in enumerate(rings):
        rr = r * frac
        n = max(8, int(14 * frac) + 6)
        col = cols[min(ri, 2)]
        for i in range(n):
            a = (i / n) * 2 * math.pi + (ri * 0.4)
            px = cx + math.cos(a) * rr * 0.62
            py = cy + math.sin(a) * rr * 0.62
            pr = rr * 0.30
            out.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{pr:.1f}" fill="{col}"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{r*0.30:.1f}" fill="{MARI_C}"/>')
    return "\n".join(out)

write("marigold.svg", marigold(60, 60, 56), "0 0 120 120")

# ---------- single petal (for falling animation) ----------
write("petal.svg",
      f'<path d="M16 2 C26 6 30 20 16 38 C2 20 6 6 16 2 Z" fill="{MARI_M}"/>'
      f'<path d="M16 6 C22 10 24 20 16 34 C9 20 10 10 16 6 Z" fill="{MARI_I}" opacity="0.7"/>',
      "0 0 32 40")

# ---------- leaf ----------
def leaf(x, y, scale, rot, color=LEAF):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({scale})">'
            f'<path d="M0 0 C16 -6 30 6 40 0 C30 14 14 16 0 0 Z" fill="{color}"/>'
            f'<path d="M2 1 C16 2 30 3 38 0" stroke="{LEAF_D}" stroke-width="1.2" fill="none"/></g>')

# ---------- toran (hanging marigold + mango-leaf string) ----------
def toran(width=480, drop=64):
    parts = [f'<path d="M0 6 Q{width/2} 30 {width} 6" stroke="{LEAF_D}" stroke-width="3" fill="none"/>']
    n = 13
    for i in range(n + 1):
        t = i / n
        x = t * width
        y = 6 + math.sin(t * math.pi) * 14
        # alternating mango leaf / marigold strand
        if i % 2 == 0:
            parts.append(f'<path d="M{x-9:.0f} {y:.0f} Q{x:.0f} {y+34:.0f} {x+9:.0f} {y:.0f} Q{x:.0f} {y+14:.0f} {x-9:.0f} {y:.0f} Z" fill="{LEAF}"/>')
            parts.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x:.0f}" y2="{y+30:.0f}" stroke="{LEAF_D}" stroke-width="1"/>')
        else:
            # marigold drop strand
            for k, ry in enumerate(range(0, drop, 16)):
                parts.append(marigold(x, y + 14 + ry, 8))
    return f'<g>{"".join(parts)}</g>'

write("toran.svg", toran(480, 70), "0 0 480 150")

# ---------- floral arch (greenery semicircle for hero) ----------
def arch(w=380, h=240):
    cx = w / 2
    parts = [f'<path d="M30 {h} A{cx-30} {cx-30} 0 0 1 {w-30} {h}" stroke="{LEAF_D}" stroke-width="3" fill="none"/>']
    n = 22
    for i in range(n + 1):
        a = math.pi * (i / n)
        x = cx - (cx - 30) * math.cos(a)
        y = h - (cx - 30) * math.sin(a)
        rot = math.degrees(a) - 90
        if i % 3 == 0:
            parts.append(marigold(x, y, 13))
        elif i % 3 == 1:
            parts.append(leaf(x, y, 0.7, rot + 20))
        else:
            parts.append(leaf(x, y, 0.6, rot - 30, CORAL if i % 2 else LEAF))
    return "\n".join(parts)

write("arch.svg", arch(380, 230), "0 0 380 250")

# ---------- leaf divider ----------
def divider():
    parts = [f'<line x1="20" y1="20" x2="170" y2="20" stroke="{LEAF_D}" stroke-width="1.6"/>',
             f'<line x1="230" y1="20" x2="380" y2="20" stroke="{LEAF_D}" stroke-width="1.6"/>',
             leaf(150, 20, 0.7, 10), leaf(250, 20, 0.7, 170, CORAL),
             marigold(200, 20, 16)]
    return "\n".join(parts)

write("divider.svg", divider(), "0 0 400 44")

# ---------- corner leaf spray ----------
def corner():
    parts = [f'<path d="M6 6 Q70 14 110 70" stroke="{LEAF_D}" stroke-width="2" fill="none"/>',
             leaf(34, 18, 0.8, 25), leaf(64, 34, 0.8, 40),
             leaf(92, 56, 0.7, 60, CORAL), marigold(20, 16, 12), marigold(108, 74, 10)]
    return "\n".join(parts)

write("corner.svg", corner(), "0 0 120 120")
print("done")
