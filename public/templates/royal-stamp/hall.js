/* After the envelope: a red hall with three golden arches. Scrolling walks the guest through them, out to the lit palace. */
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };

/* red wall cloth with a woven gold net pattern: colour, and where it is metal */
function weave() {
  const N = 512, net = (x, line, bud, gap) => {
    x.lineWidth = 5; x.strokeStyle = line;
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { x.save(); x.translate(dx, dy); for (const [ox, oy] of [[0, 0], [N / 2, N / 2]]) for (const k of [-1, 1]) { x.beginPath(); x.moveTo(ox + N / 2, oy); x.bezierCurveTo(ox + N / 2 + k * 40, oy + 120, ox + N / 2 + k * 256, oy + 130, ox + N / 2 + k * 256, oy + 256); x.stroke(); } x.restore(); }
    for (const [cx, cy] of [[N / 2, N / 2], [0, 0], [N, 0], [0, N], [N, N]]) { x.save(); x.translate(cx, cy + 6); x.fillStyle = bud; x.lineWidth = 4; x.strokeStyle = gap; for (const i of [-3, 3, -2, 2, -1, 1, 0]) { const q = Math.abs(i), l = 78 - q * 5; x.save(); x.translate(0, 30); x.rotate(i * .40); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-34, -l * .35, -24, -l * .8, 0, -l); x.bezierCurveTo(24, -l * .8, 34, -l * .35, 0, 0); x.fill(); x.stroke(); x.restore(); } x.beginPath(); x.ellipse(0, 40, 26, 5, 0, 0, 7); x.fill(); x.restore(); }
  };
  const colour = canvas(N, N, x => { x.fillStyle = '#470816'; x.fillRect(0, 0, N, N); net(x, '#7d4a1c', '#74431a', '#470816'); for (let i = 0; i < 9000; i++) { const q = (i * 7919) % (N * N), l = 4 + i % 9; x.fillStyle = i % 2 ? '#ffb07a0c' : '#0000001f'; i % 4 < 2 ? x.fillRect(q % N, (q / N) | 0, l, 1) : x.fillRect(q % N, (q / N) | 0, 1, l); } });
  const metal = canvas(N, N, x => { x.fillStyle = '#00d000'; x.fillRect(0, 0, N, N); net(x, '#0078c8', '#0070d0', '#00d000'); });      // green = rough, blue = metal
  return [colour, metal].map((c, i) => { const t = new THREE.CanvasTexture(c); if (!i) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(1.15, 1.15); return t; });
}

export async function hall({ env, small }) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .1, 120); scene.environment = env; scene.environmentIntensity = .62; scene.background = new THREE.Color('#2a060f'); scene.fog = new THREE.Fog('#2e0711', 9, 46);
  const load = (n, srgb = true) => new THREE.TextureLoader().loadAsync(`art/${n}.webp`).then(t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; });
  const [palaceT, chandT, lampT, m1, m2] = await Promise.all(['palace', 'chandelier', 'lamp', 'mala1', 'mala2'].map(n => load(n)));
  const [wc, wm] = weave(), wall = new THREE.MeshStandardMaterial({ map: wc, metalnessMap: wm, roughnessMap: wm, metalness: 1, roughness: 1, envMapIntensity: .95 });
  const gold = new THREE.MeshStandardMaterial({ color: '#e4a848', metalness: 1, roughness: .27, envMapIntensity: 1.35 }), oldGold = new THREE.MeshStandardMaterial({ color: '#b97a2a', metalness: 1, roughness: .42, envMapIntensity: 1.1 });
  const pic = (t, w, extra) => { const h = w * t.image.height / t.image.width; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, ...extra })); };

  /* a carved pillar: turned base and lotus head, fluted middle */
  const pillarShape = tall => {
    const r = [[.0, 0], [.36, 0], [.36, .12], [.33, .14], [.33, .2], [.36, .23], [.35, .29], [.27, .36], [.21, .44], [.27, .52], [.29, .6], [.25, .69], [.17, .76], [.185, .8], [.17, .84]], t = tall - .78;
    for (let i = 0; i <= 26; i++) r.push([.155 - .02 * i / 26, .88 + (t - .92) * i / 26]);
    r.push([.17, t], [.185, t + .04], [.16, t + .08], [.2, t + .16], [.29, t + .3], [.32, t + .38], [.25, t + .43], [.25, t + .5], [.34, t + .56], [.37, t + .64], [.37, t + .78], [0, t + .78]);
    const g = new THREE.LatheGeometry(r.map(p => new THREE.Vector2(p[0], p[1])), small ? 48 : 72), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), q = Math.hypot(x, z); let k = 1; if (y > .9 && y < t - .03) k = 1 - .10 * Math.abs(Math.cos(a * 6)); else if ((y > .44 && y < .7) || (y > t + .1 && y < t + .4)) k = 1 + .07 * Math.abs(Math.cos(a * 5)); if (q) { P.setX(i, x * k); P.setZ(i, z * k); } }
    g.computeVertexNormals(); return g;
  };

  /* the opening of a gate: straight sides and a cusped arch (nine small curves) with a pointed top */
  const archLine = (a, spring, high) => {
    const p = [[-a, 0], [-a, spring]], n = 9, on = t => { const u = 1 - t * 2, s = Math.sqrt(Math.max(0, 1 - u * u)); return [-a * u, spring + high * (s * .86 + .14 * (1 - Math.abs(u)) ** 1.6)]; };
    for (let i = 0; i < n; i++) { const f = t => .5 - .5 * Math.cos(Math.PI * t), A = on(f(i / n)), B = on(f((i + 1) / n)), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); for (let j = 1; j <= 12; j++) { const t = j / 12, b = Math.sin(t * Math.PI) * l * (i === 4 ? .30 : .24), tip = i === 4 ? Math.max(0, 1 - Math.abs(t - .5) * 5) * l * .13 : 0; p.push([A[0] + dx * t - dy / l * b, A[1] + dy * t + dx / l * b + tip]); } }
    p.push([a, 0]); return p.map(q => new THREE.Vector2(q[0], q[1]));
  };

  let world = null, cfg = null; const wide = 34, high = 17;
  function build(up) {
    if (world) { scene.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    const a = up ? 1.62 : 3.5, spring = up ? 3.0 : 2.6, top = up ? 1.95 : 2.2, D = up ? 11.4 : 8.6, S = D * 1.16; cfg = { a, spring, top, D, S, up }; world = new THREE.Group(); scene.add(world);
    const pts = archLine(a, spring, top), s = new THREE.Shape(); s.moveTo(-wide / 2, -.01); pts.forEach(p => s.lineTo(p.x, p.y)); s.lineTo(wide / 2, -.01); s.lineTo(wide / 2, high); s.lineTo(-wide / 2, high); s.lineTo(-wide / 2, -.01);
    const wallG = new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false }), curve = off => { const c = pts.map((p, i) => { const q = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)], nx = -(r.y - q.y), ny = r.x - q.x, l = Math.hypot(nx, ny) || 1; return new THREE.Vector3(p.x + nx / l * off, Math.max(-.02, p.y + ny / l * off), 0); }); return new THREE.CatmullRomCurve3(c, false, 'catmullrom', .1); };
    const trim = [[0, .052, .5], [.15, .024, .51], [.3, .045, .5]].map(([off, r, z]) => { const g = new THREE.TubeGeometry(curve(off), 260, r, 8); g.translate(0, 0, z); return g; });
    const beads = new THREE.SphereGeometry(.034, 10, 8), row = curve(.225).getSpacedPoints(up ? 120 : 150), pil = pillarShape(spring + .2), x1 = a + .72, x2 = up ? a + 2.2 : a + 2.75, x3 = up ? a + 4 : a + 5.2, inner = [x1, x2, x3];
    const lintel = new THREE.BoxGeometry(wide, .16, .34), lintel2 = new THREE.BoxGeometry(wide, .06, .44);
    const panel = (() => { const w = (x2 - x1) - .95, h = spring - .9, g = new THREE.Shape(), r = .22; const path = (q, k) => { q.moveTo(-w / 2 + k + r, k); q.lineTo(w / 2 - k - r, k); q.quadraticCurveTo(w / 2 - k - r, k + r, w / 2 - k, k + r); q.lineTo(w / 2 - k, h - k - r); q.quadraticCurveTo(w / 2 - k - r, h - k - r, w / 2 - k - r, h - k); q.lineTo(-w / 2 + k + r, h - k); q.quadraticCurveTo(-w / 2 + k + r, h - k - r, -w / 2 + k, h - k - r); q.lineTo(-w / 2 + k, k + r); q.quadraticCurveTo(-w / 2 + k + r, k + r, -w / 2 + k + r, k); }; path(g, 0); const hole = new THREE.Path(); path(hole, .05); g.holes.push(hole); return w > .5 ? new THREE.ExtrudeGeometry(g, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }) : null; })();
    const hallG = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Group(); g.position.z = -i * S; g.add(new THREE.Mesh(wallG, wall)); trim.forEach((t, k) => g.add(new THREE.Mesh(t, k === 1 ? oldGold : gold)));
      const B = new THREE.InstancedMesh(beads, gold, row.length), M = new THREE.Matrix4(); row.forEach((p, k) => B.setMatrixAt(k, M.makeTranslation(p.x, p.y, .515))); g.add(B);
      const L = new THREE.InstancedMesh(pil, gold, 6); inner.forEach((x, k) => { [-1, 1].forEach((d, j) => { L.setMatrixAt(k * 2 + j, M.makeTranslation(d * x, 0, .86)); }); }); L.frustumCulled = false; g.add(L);
      const ly = spring + top + .62; for (const [geo, y, z, mat] of [[lintel, ly, .6, gold], [lintel2, ly + .16, .62, oldGold], [lintel2, ly - .15, .6, oldGold], [lintel, ly + 1.5, .6, gold]]) { const m = new THREE.Mesh(geo, mat); m.position.set(0, y, z); g.add(m); }
      if (panel) for (const d of [-1, 1]) { const m = new THREE.Mesh(panel, oldGold); m.position.set(d * (x1 + x2) / 2, .5, .5); g.add(m); }
      hallG.add(g);
    }
    world.add(hallG);
    /* the polished floor: the hall once more, upside down, under dark glass */
    const under = hallG.clone(); under.scale.y = -1; world.add(under);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(wide * 2, 90), new THREE.MeshStandardMaterial({ color: '#2b0610', roughness: .22, metalness: .1, transparent: true, opacity: .84, envMapIntensity: .5 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, .001, -S - 18); floor.renderOrder = 1; world.add(floor);

    const both = (m, x, y, z) => { m.position.set(x, y, z); m.renderOrder = 3; world.add(m); const r = m.clone(); r.scale.y *= -1; r.position.y = -y; r.renderOrder = 0; world.add(r); return m; };
    /* real brass lamps, flower strings and a chandelier in every room */
    world.userData.swing = [];
    for (let i = 0; i < 3; i++) {
      const z = -i * S + 1.35, lh = up ? 1.75 : 2.0, lw = lh * lampT.image.width / lampT.image.height, lx = up ? a + .12 : (x1 + x2) / 2;
      if (i < 2 || !up) for (const d of [-1, 1]) { const m = pic(lampT, lw, { color: '#ffd9b0' }); if (d > 0) m.scale.x = -1; both(m, d * lx, lh / 2 - .02, z); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), glow); f.position.set(d * lx, lh * .98, z + .05); f.renderOrder = 4; world.add(f); }
      const C = pic(chandT, up ? 1.75 : 2.6, { color: '#ffe3bd' }); C.position.set(0, spring + top + (up ? .75 : .35), -i * S - S * .42); C.renderOrder = 3; if (i < 2) { world.add(C); world.userData.swing.push([C, .012, i]); }
      const n = up ? 3 : 5; for (const d of [-1, 1]) for (let k = 0; k < n; k++) { const t = k % 2 ? m1 : m2, w = up ? .13 : .15, m = pic(t, w, { color: '#ffd0a0' }), h = w * t.image.height / t.image.width, rep = 1.5 + ((k * 7 + i) % 3) * .32; m.geometry.translate(0, -h / 2, 0); m.scale.y = rep; m.position.set(d * (a - .12 - k * (up ? .20 : .24)), archY(pts, a - .12 - k * (up ? .20 : .24)) + .03, -i * S + .42 - k * .01); m.renderOrder = 2; world.add(m); world.userData.swing.push([m, .022, k + i * 2 + d]); }
    }
    /* velvet curtains in the first gate: closed at first, then drawn aside and held by a gold band */
    const cloth = new THREE.MeshPhysicalMaterial({ map: velvetT, color: '#b5a6a6', roughness: .78, sheen: .8, sheenColor: new THREE.Color('#b01c34'), sheenRoughness: .45, side: THREE.DoubleSide, envMapIntensity: .55 }), tall = spring + top + .15, U = small ? 90 : 130, V = 40;
    world.userData.curtain = [-1, 1].map(d => { const g = new THREE.PlaneGeometry(1, 1, U, V), m = new THREE.Mesh(g, cloth), r = new THREE.Mesh(g, cloth), band = new THREE.Mesh(new THREE.TorusGeometry(1, .16, 10, 40), gold); r.scale.y = -1; m.frustumCulled = r.frustumCulled = false; band.rotation.x = Math.PI / 2; world.add(m, r, band); return { d, g, band }; });
    world.userData.drape = o => { const at = .60; world.userData.curtain.forEach(({ d, g, band }) => { const P = g.attributes.position, full = a + .22, tie = mix(full, a * (up ? .15 : .13), o), over = mix(full, a * (up ? .60 : .56), o), hem = mix(full, a * (up ? .23 : .19), o);
      for (let j = 0; j <= V; j++) { const v = j / V, k = v < at ? 1 - (1 - v / at) ** 1.9 : 0, w = v < at ? mix(over, tie, v < .001 ? 0 : mix(v / at, k, .8)) : mix(tie, hem, Math.sin((v - at) / (1 - at) * Math.PI / 2)), deep = mix(.075, .13, o) * Math.min(1, .45 + v * 1.4);
        for (let i = 0; i <= U; i++) { const u = i / U, f = u * 2 * Math.PI * (up ? 7 : 10), wave = Math.sin(f + .5 * Math.sin(v * 5 + u * 3)) + .32 * Math.sin(f * 2.1 + 1); P.setXYZ(j * (U + 1) + i, d * (full - u * w), (1 - v) * tall + .015 - o * .20 * u * Math.sin(Math.min(1, v / at) * Math.PI) , -.22 + deep * wave); } }
      P.needsUpdate = true; g.computeVertexNormals(); const y = (1 - at) * tall; band.visible = o > .55; band.position.set(d * (full - tie / 2), y, -.2); band.scale.set(tie * .56, .19, .42); band.rotation.y = d * .22; }); };
    world.userData.drape(drawn);
    /* the palace with all its lamps, far outside the last gate */
    const pw = up ? 26 : 38, pz = -2 * S - 30, P = pic(palaceT, pw, { fog: false, color: '#fff' }), ph = pw * palaceT.image.height / palaceT.image.width; both(P, 0, ph / 2 - .1, pz); for (const d of [-1, 1]) { const m = pic(palaceT, pw, { fog: false, color: '#b98a78' }); both(m, d * pw * .86, ph / 2 - .1, pz - 2); }
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(150, 60), skyM); sky.position.set(0, 20, pz - 6); sky.renderOrder = -2; world.add(sky); const halo = new THREE.Mesh(new THREE.PlaneGeometry(pw * 1.25, ph * 3), glow.clone()); halo.material.fog = false; halo.material.opacity = .55; halo.position.set(0, ph * .5, pz - 1); halo.renderOrder = -1; world.add(halo);
  }
  const archY = (pts, x) => { let y = 0; for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i]; if ((p.x - x) * (q.x - x) <= 0 && q.x !== p.x) y = Math.max(y, mix(p.y, q.y, (x - p.x) / (q.x - p.x))); } return y; };
  let drawn = 0; const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const glowT = tex(canvas(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#ffcf80'); g.addColorStop(.18, '#ff9a3c88'); g.addColorStop(.5, '#ff7a2222'); g.addColorStop(1, '#ff7a2200'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }));
  const velvetT = tex(canvas(1024, 256, (x, w, h) => { x.fillStyle = '#6b0a1d'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { x.fillStyle = i % 2 ? '#ff6a7a0d' : '#0000001c'; x.fillRect((i * 7919) % w, (i * 104729) % h, 1, 6 + i % 14); } const g = x.createLinearGradient(w * .962, 0, w, 0); [['#8a5416', 0], ['#ffdf92', .3], ['#c9882f', .55], ['#ffe9ae', .8], ['#8a5416', 1]].forEach(([c, s]) => g.addColorStop(s, c)); x.fillStyle = g; x.fillRect(w * .962, 0, w * .038, h); x.fillStyle = '#d59a40'; x.fillRect(w * .947, 0, 4, h); }));
  const glow = new THREE.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 });
  const skyM = new THREE.MeshBasicMaterial({ fog: false, depthWrite: false, map: tex(canvas(8, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#14020a'); g.addColorStop(.45, '#3a0715'); g.addColorStop(.72, '#7a1c22'); g.addColorStop(.84, '#c0562c'); g.addColorStop(1, '#5a1420'); x.fillStyle = g; x.fillRect(0, 0, w, h); })) });

  /* light that walks along with the guest */
  const lamps = [-1, 1].map(k => { const l = new THREE.PointLight('#ff9d4a', 26, 14, 1.6); l.userData.k = k; scene.add(l); return l; }), front = new THREE.PointLight('#ffd9b0', 34, 30, 1.7); scene.add(front, new THREE.HemisphereLight('#ffb48a', '#30060f', .55));

  /* rose petals and gold dust in the air */
  const N = small ? 26 : 44, pg = new THREE.PlaneGeometry(.17, .2, 5, 5), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { let x = pp.getX(i) / .085, y = pp.getY(i) / .1; const r = Math.hypot(x, y), m = Math.max(Math.abs(x), Math.abs(y)); if (r) { x *= m / r; y *= m / r; } x *= .82 + .18 * y; pp.setXYZ(i, x * .085, y * .1, .04 * x * x + .025 * y * y); } pg.computeVertexNormals();
  const fall = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: '#c4183a', roughness: .5, side: THREE.DoubleSide, emissive: '#4a0510' }), N), dummy = new THREE.Object3D(); fall.frustumCulled = false; fall.renderOrder = 5; scene.add(fall);
  const seeds = [...Array(N)].map(() => [Math.random(), Math.random(), Math.random(), .5 + Math.random(), Math.random() * 6.28]);
  const DN = small ? 90 : 170, dg = new THREE.BufferGeometry(), dp = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() - .5) * 16; dp[i * 3 + 1] = Math.random() * 7; dp[i * 3 + 2] = -Math.random() * 16; } dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: glowT, size: .09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 })); dust.frustumCulled = false; dust.renderOrder = 6; scene.add(dust);

  let keys = [[0, 0], [1, 0]], z = null;
  return {
    scene, cam,
    size(w, h, box) {      // box: where every part of the page starts and how tall it is
      const up = w / h < 1.05; if (!cfg || cfg.up !== up) build(up); cam.aspect = w / h; const { D, S } = cfg; cam.updateProjectionMatrix();
      const hold = (b, a, c) => [[b.top, a], [b.top + Math.max(1, b.height - h), c]];
      keys = [[box.hero.top, D * (up ? .77 : .78)], [box.hero.top + (box.hero.height - h) * .9, D * .52], ...hold(box.family, -S + D * 1.0, -S + D * .74), ...hold(box.date, -2 * S + D * 1.0, -2 * S + D * .72), ...hold(box.venue, -2 * S - 1.2, -2 * S - 7)];
      if (box.rsvp) keys.push([box.rsvp.top + box.rsvp.height * .5, -2 * S - 10]); keys.push([box.end.top + box.end.height - h, -2 * S - 13.5]); z = null;
    },
    /* o 0..1: how far the curtains are drawn */
    curtain(o) { if (o !== drawn) { drawn = o; world.userData.drape(o); } },
    frame(t, dt, y, sx, sy, back = 0) {
      let i = 1; while (i < keys.length - 1 && y > keys[i][0]) i++; const [a, b] = [keys[i - 1], keys[i]], f = clamp((y - a[0]) / Math.max(1, b[0] - a[0])), want = mix(a[1], b[1], f * f * (3 - 2 * f)); z = z === null ? want : mix(z, want, 1 - Math.exp(-dt * 6));
      const { up, D, spring } = cfg, eye = up ? 3.05 : 2.75; const zz = z + back * D; cam.position.set(sx * (up ? .35 : .75), eye + sy * .22 + Math.sin(t * .5) * .03, zz); cam.lookAt(sx * .1, eye + (up ? .0 : .1), zz - D);
      lamps.forEach(l => { const gate = Math.min(2, Math.max(0, Math.ceil((-z - .5) / cfg.S))); l.position.set(l.userData.k * (cfg.a + .4), 1.9, -gate * cfg.S + 1.9); l.intensity = 24 + Math.sin(t * 9 + l.userData.k) * 1.2 + Math.sin(t * 23) * .8; }); front.position.set(-2, spring + 1.8, z - D * .35);
      world.userData.swing.forEach(([m, k, s]) => { m.rotation.z = Math.sin(t * .9 + s * 1.7) * k; });
      const vh = 2 * Math.tan(cam.fov * Math.PI / 360); seeds.forEach((s, k) => { const d = 2.6 + s[2] * 6, hh = vh * d, ww = hh * cam.aspect, q = (s[1] + t * .05 * s[3]) % 1; dummy.position.set((s[0] - .5) * ww * 1.15 + Math.sin(t * .7 + s[4]) * .3, eye + hh * (.6 - q * 1.2), z - d); dummy.rotation.set(t * .6 * s[3] + s[4], t * .5 + s[4] * 2, t * .3 * s[3]); dummy.updateMatrix(); fall.setMatrixAt(k, dummy.matrix); }); fall.instanceMatrix.needsUpdate = true;
      dust.position.set(0, Math.sin(t * .2) * .3, z - 2);
    },
  };
}
