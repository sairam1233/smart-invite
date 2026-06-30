#!/usr/bin/env python3
import os
from playwright.sync_api import sync_playwright
URL="http://localhost:8128/index.html"
OUT=os.path.join(os.path.dirname(__file__),"qa"); os.makedirs(OUT,exist_ok=True)
W=430
def run():
    with sync_playwright() as p:
        b=p.chromium.launch(args=["--no-sandbox"])
        pg=b.new_page(viewport={"width":W,"height":920},device_scale_factor=2)
        pg.goto(URL,wait_until="networkidle"); pg.wait_for_timeout(1000)
        pg.screenshot(path=os.path.join(OUT,"00_intro.png"))
        pg.eval_on_selector("#openBtn","el=>el.click()"); pg.wait_for_timeout(1400)
        pg.evaluate("""()=>{document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'));}""")
        pg.wait_for_timeout(400)
        # full open state with frame visible
        pg.screenshot(path=os.path.join(OUT,"01_opened_top.png"))
        secs=["hero","invite","countdown","story","couple","families","events",
              "scratch","film","gallery","venue","rsvp","blessing"]
        for i,sid in enumerate(secs):
            el=pg.query_selector("#"+sid)
            if not el: print("missing",sid); continue
            el.scroll_into_view_if_needed(); pg.wait_for_timeout(420)
            el.screenshot(path=os.path.join(OUT,f"s{i:02d}_{sid}.png"))
        f=pg.query_selector(".footer")
        if f: f.scroll_into_view_if_needed(); pg.wait_for_timeout(300); f.screenshot(path=os.path.join(OUT,"s99_footer.png"))
        b.close()
    print("done")
run()
