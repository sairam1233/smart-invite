"""Render the Azure & Gold premium invitation and assemble a layered PSD."""
import os, json
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
from pytoshop.user import nested_layers
from pytoshop import enums
from pytoshop.image_data import ImageData

URL = "http://localhost:8128/index.html"
SCALE = 2; VW = 480
OUTDIR = "/tmp/psd_premium"; os.makedirs(OUTDIR, exist_ok=True)
ASSETS = os.path.expanduser("~/wedding-premium/assets")
PSD_OUT = os.path.expanduser("~/wedding-premium/Azure-Gold-Wedding.psd")
BG = (0xf5, 0xf1, 0xe8)

SECTIONS = [
    ("Hero", "#hero"), ("Invitation", "#invite"), ("Countdown", "#countdown"),
    ("Our Story", "#story"), ("The Couple", "#couple"), ("Our Families", "#families"),
    ("Wedding Events", "#events"), ("Scratch to Reveal", "#scratch"),
    ("Our Film", "#film"), ("Moments (Gallery)", "#gallery"), ("The Venue", "#venue"),
    ("RSVP", "#rsvp"), ("Blessing", "#blessing"), ("Footer", ".footer"),
]
CANVAS_W = VW * SCALE

def cap(page, sel, name):
    el = page.query_selector(sel)
    if not el: print("  MISSING", sel); return None
    rect = el.evaluate("e => { const r = e.getBoundingClientRect();"
                       " return {x:r.left+window.scrollX, y:r.top+window.scrollY, w:r.width, h:r.height}; }")
    path = os.path.join(OUTDIR, name.replace(" ", "_").replace("(", "").replace(")", "") + ".png")
    el.screenshot(path=path)
    return {"name": name, "path": path,
            "x": int(round(rect["x"]*SCALE)), "y": int(round(rect["y"]*SCALE))}

def to_layer(meta):
    arr = np.array(Image.open(meta["path"]).convert("RGBA"))
    h, w = arr.shape[0], arr.shape[1]
    top = meta["y"]; left = max(0, (CANVAS_W - w)//2)
    return nested_layers.Image(name=meta["name"], visible=meta.get("visible", True),
        top=top, left=left, bottom=top+h, right=left+w,
        channels={0: np.ascontiguousarray(arr[:,:,0]), 1: np.ascontiguousarray(arr[:,:,1]),
                  2: np.ascontiguousarray(arr[:,:,2]), -1: np.ascontiguousarray(arr[:,:,3])})

def render_svg(page, fname, w):
    """Render an SVG asset to a transparent PNG of the given pixel width."""
    src = "http://localhost:8128/assets/" + fname
    page.set_content(f'<body style="margin:0;background:transparent"><img id="t" src="{src}" style="width:{w}px;display:block"></body>')
    page.wait_for_selector("#t")
    page.eval_on_selector("#t", "img => img.complete || new Promise(r=>{img.onload=r;img.onerror=r;})")
    page.wait_for_timeout(150)
    el = page.query_selector("#t")
    out = os.path.join(OUTDIR, "fr_"+fname.replace(".svg","")+".png")
    el.screenshot(path=out, omit_background=True)
    im = Image.open(out).convert("RGBA")
    print(f"  rendered {fname}: {im.size}")
    return im

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--no-sandbox"])
    ctx = browser.new_context(viewport={"width": VW, "height": 900}, device_scale_factor=SCALE)
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle"); page.wait_for_timeout(1200)

    intro_meta = cap(page, ".intro", "Opening Screen")
    if intro_meta: intro_meta["visible"] = False; intro_meta["y"] = 0

    page.evaluate("() => document.getElementById('openBtn').click()")
    page.wait_for_timeout(1300)
    page.evaluate("""() => {
        document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));
        var i = document.getElementById('intro'); if (i) i.style.display = 'none';
        document.getElementById('frame').style.display='none';   // captured separately
        document.getElementById('musicToggle').style.display='none';
        document.documentElement.style.scrollBehavior='auto';
        document.body.style.overflow = 'auto'; window.scrollTo(0,0);
    }""")
    page.wait_for_timeout(700)

    sec_metas = []
    for name, sel in SECTIONS:
        m = cap(page, sel, name)
        if m: sec_metas.append(m)

    # render ornament PNGs for the temple-frame layer
    crown = render_svg(page, "temple-crown.svg", 460)
    corner = render_svg(page, "corner.svg", 116)
    side = render_svg(page, "edge-side.svg", 70)
    ctx.close(); browser.close()

full_w = CANVAS_W; full_h = 0
for m in sec_metas:
    full_h = max(full_h, m["y"] + Image.open(m["path"]).size[1])
full_h += 8 * SCALE

# ---- build a full-canvas Temple Frame layer (crown + 4 corners + tiled side rails) ----
frame_img = Image.new("RGBA", (full_w, full_h), (0,0,0,0))
M = 16  # edge margin (px @2x)
# corners
c = corner; cf = c.transpose(Image.FLIP_LEFT_RIGHT); cvf = c.transpose(Image.FLIP_TOP_BOTTOM)
cvhf = c.transpose(Image.FLIP_LEFT_RIGHT).transpose(Image.FLIP_TOP_BOTTOM)
frame_img.alpha_composite(c, (M, M))
frame_img.alpha_composite(cf, (full_w - M - c.width, M))
frame_img.alpha_composite(cvf, (M, full_h - M - c.height))
frame_img.alpha_composite(cvhf, (full_w - M - c.width, full_h - M - c.height))
# tiled side rails down both edges (between corners)
sf = side.transpose(Image.FLIP_LEFT_RIGHT)  # left edge mirror so buds face inward
y = M + c.height + 20
while y < full_h - M - c.height - side.height:
    frame_img.alpha_composite(sf, (M - 6, y))
    frame_img.alpha_composite(side, (full_w - M - side.width + 6, y))
    y += side.height + 16
# crown centred at top
frame_img.alpha_composite(crown, ((full_w - crown.width)//2, 4))
frame_png = os.path.join(OUTDIR, "Temple_Frame.png"); frame_img.save(frame_png)

def img_to_layer(name, im, visible=True):
    arr = np.array(im)
    return nested_layers.Image(name=name, visible=visible, top=0, left=0,
        bottom=im.height, right=im.width,
        channels={0: np.ascontiguousarray(arr[:,:,0]), 1: np.ascontiguousarray(arr[:,:,1]),
                  2: np.ascontiguousarray(arr[:,:,2]), -1: np.ascontiguousarray(arr[:,:,3])})

with open(os.path.join(OUTDIR, "manifest.json"), "w") as f:
    json.dump({"full_w": full_w, "full_h": full_h, "sections": sec_metas}, f, indent=2)
print("canvas", full_w, "x", full_h)

bg = np.zeros((full_h, full_w), dtype=np.uint8)
bg_layer = nested_layers.Image(name="Background (ivory)", visible=True, top=0, left=0,
    bottom=full_h, right=full_w,
    channels={0: np.ascontiguousarray(bg+BG[0]), 1: np.ascontiguousarray(bg+BG[1]),
              2: np.ascontiguousarray(bg+BG[2]), -1: np.ascontiguousarray(bg+255)})

groups = [nested_layers.Group(name="Temple Frame (Edges)", visible=True, layers=[img_to_layer("Temple Frame", frame_img)]),
          nested_layers.Group(name="Invitation — Sections", visible=True, layers=[to_layer(m) for m in sec_metas])]
if intro_meta:
    groups.append(nested_layers.Group(name="Opening (Intro)", visible=False, layers=[to_layer(intro_meta)]))
groups.append(bg_layer)

psd = nested_layers.nested_layers_to_psd(groups, color_mode=enums.ColorMode.rgb,
        compression=enums.Compression.raw, size=(full_w, full_h))

flat = Image.new("RGBA", (full_w, full_h), BG + (255,))
for m in sec_metas:
    im = Image.open(m["path"]).convert("RGBA")
    flat.alpha_composite(im, (max(0, (full_w-im.width)//2), m["y"]))
flat.alpha_composite(frame_img, (0,0))
flat_arr = np.array(flat); nc = psd.num_channels
chans = [np.ascontiguousarray(flat_arr[:,:,i]) for i in range(min(nc,3))]
if nc >= 4: chans.append(np.ascontiguousarray(flat_arr[:,:,3]))
psd.image_data = ImageData(channels=np.ascontiguousarray(np.stack(chans, axis=0)),
                           compression=enums.Compression.raw)
with open(PSD_OUT, "wb") as f: psd.write(f)
flat.convert("RGB").save(os.path.expanduser("~/wedding-premium/Azure-Gold-Preview.jpg"), quality=88)
print("WROTE", PSD_OUT, os.path.getsize(PSD_OUT), "bytes")
