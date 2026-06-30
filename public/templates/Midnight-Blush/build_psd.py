"""Render the Midnight & Blush modern invitation and assemble a layered PSD."""
import os, json
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
from pytoshop.user import nested_layers
from pytoshop import enums
from pytoshop.image_data import ImageData

URL = "http://localhost:8127/index.html"
SCALE = 2; VW = 480
OUTDIR = "/tmp/psd_modern"; os.makedirs(OUTDIR, exist_ok=True)
PSD_OUT = os.path.expanduser("~/wedding-modern/Midnight-Blush-Wedding.psd")
BG = (0xf7, 0xf2, 0xea)

SECTIONS = [
    ("Hero", ".hero"), ("Statement", "#welcome"), ("Countdown", "#countdown"),
    ("The Couple", "#couple"), ("Our Story", "#story"), ("Our Families", "#families"),
    ("The Day (Events)", "#events"), ("Scratch to Reveal", "#scratch"),
    ("Our Film", "#film"), ("Moments (Gallery)", "#gallery"), ("The Venue", "#venue"),
    ("RSVP", "#rsvp"), ("Leave a Wish", "#wishes"), ("Footer", ".footer"),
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

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--no-sandbox"])
    ctx = browser.new_context(viewport={"width": VW, "height": 900}, device_scale_factor=SCALE)
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle"); page.wait_for_timeout(1200)

    intro_meta = cap(page, ".intro", "Opening Screen")
    if intro_meta: intro_meta["visible"] = False; intro_meta["y"] = 0

    page.evaluate("() => document.getElementById('openBtn').click()")
    page.wait_for_timeout(1400)
    page.evaluate("""() => {
        document.querySelectorAll('.reveal').forEach(e => e.classList.add('in'));
        var i = document.getElementById('intro'); if (i) i.style.display = 'none';
        document.getElementById('topbar').classList.add('show');
        document.body.style.overflow = 'auto'; window.scrollTo(0,0);
    }""")
    page.wait_for_timeout(900)

    tb_h = page.evaluate("""() => {
        document.documentElement.style.scrollBehavior='auto';
        document.documentElement.style.overflow='hidden';
        var t=document.querySelector('.topbar');
        t.style.left='0'; t.style.right='auto'; t.style.transform='none'; t.style.width='480px';
        window.scrollTo(0,0); return Math.ceil(t.getBoundingClientRect().height);
    }""")
    page.wait_for_timeout(250)
    tb_path = os.path.join(OUTDIR, "Top_Bar.png")
    page.screenshot(path=tb_path, clip={"x":0,"y":0,"width":VW,"height":tb_h})
    topbar_meta = {"name": "Top Bar", "path": tb_path, "x": 0, "y": 0}
    page.evaluate("""() => { document.documentElement.style.overflow='';
        document.querySelector('.topbar').style.display='none'; }""")
    page.wait_for_timeout(150)

    sec_metas = []
    for name, sel in SECTIONS:
        m = cap(page, sel, name)
        if m: sec_metas.append(m)
    ctx.close(); browser.close()

full_w = CANVAS_W; full_h = 0
for m in sec_metas:
    full_h = max(full_h, m["y"] + Image.open(m["path"]).size[1])
full_h += 8 * SCALE

with open(os.path.join(OUTDIR, "manifest.json"), "w") as f:
    json.dump({"full_w": full_w, "full_h": full_h, "sections": sec_metas}, f, indent=2)
print("canvas", full_w, "x", full_h)

bg = np.zeros((full_h, full_w), dtype=np.uint8)
bg_layer = nested_layers.Image(name="Background (oat)", visible=True, top=0, left=0,
    bottom=full_h, right=full_w,
    channels={0: np.ascontiguousarray(bg+BG[0]), 1: np.ascontiguousarray(bg+BG[1]),
              2: np.ascontiguousarray(bg+BG[2]), -1: np.ascontiguousarray(bg+255)})

groups = [nested_layers.Group(name="Overlay (Top Bar)", visible=True, layers=[to_layer(topbar_meta)]),
          nested_layers.Group(name="Invitation — Sections", visible=True, layers=[to_layer(m) for m in sec_metas])]
if intro_meta:
    groups.append(nested_layers.Group(name="Opening (Intro)", visible=False, layers=[to_layer(intro_meta)]))
groups.append(bg_layer)

psd = nested_layers.nested_layers_to_psd(groups, color_mode=enums.ColorMode.rgb,
        compression=enums.Compression.raw, size=(full_w, full_h))

flat = Image.new("RGBA", (full_w, full_h), BG + (255,))
for m in sec_metas + [topbar_meta]:
    im = Image.open(m["path"]).convert("RGBA")
    flat.alpha_composite(im, (max(0, (full_w-im.width)//2), m["y"]))
flat_arr = np.array(flat); nc = psd.num_channels
chans = [np.ascontiguousarray(flat_arr[:,:,i]) for i in range(min(nc,3))]
if nc >= 4: chans.append(np.ascontiguousarray(flat_arr[:,:,3]))
psd.image_data = ImageData(channels=np.ascontiguousarray(np.stack(chans, axis=0)),
                           compression=enums.Compression.raw)
with open(PSD_OUT, "wb") as f: psd.write(f)
flat.convert("RGB").save(os.path.expanduser("~/wedding-modern/Midnight-Blush-Preview.jpg"), quality=88)
print("WROTE", PSD_OUT, os.path.getsize(PSD_OUT), "bytes")
