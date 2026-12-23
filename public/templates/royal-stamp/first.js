/* The opening: a red envelope lies on red velvet, a brass stamp presses hot gold wax into a seal with the couple's letters.
   When the guest touches it the wax breaks, the flap folds up and the card comes out towards the guest. */
import * as THREE from 'three';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const part = (t, a, b) => clamp((t - a) / (b - a)), soft = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3, inn = t => t * t * t;
const W = 3.2, H = 2.14, FLAP = 1.27;      // the envelope, and how far its flap hangs down

const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texture = (c, colour) => { const t = new THREE.CanvasTexture(c); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/* fine laid paper, used as bumps */
function paperGrain() {
  return canvas(512, 512, (x, w, h) => {
    const d = x.createImageData(w, h); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < d.data.length; i += 4) { const y = (i / 4 / w) | 0, v = 128 + (r() - .5) * 70 + Math.sin(y * .8) * 10; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); x.globalAlpha = .5; x.filter = 'blur(1px)'; x.drawImage(x.canvas, 0, 0);
  });
}

/* the pressed letters as a height picture, then as a normal map */
function letters(text) {
  const N = 1024, h = canvas(N, N, x => {
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.strokeStyle = x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.lineWidth = 11; x.beginPath(); x.arc(N / 2, N / 2, 478, 0, 7); x.stroke();
    for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2; x.beginPath(); x.arc(N / 2 + Math.cos(a) * 448, N / 2 + Math.sin(a) * 448, 9, 0, 7); x.fill(); }
    const [a, b] = text; x.lineJoin = 'round';
    const put = (t, size, px, py, heavy) => { x.font = `${size}px "Great Vibes",cursive`; x.lineWidth = heavy; x.fillText(t, px, py); x.strokeText(t, px, py); };
    put(a, 430, 318, 632, 16); put(b, 430, 712, 632, 16); put('&', 190, 535, 628, 9);
  });
  const read = b => { const c = canvas(N, N, x => { x.filter = `blur(${b}px)`; x.drawImage(h, 0, 0); }); return c.getContext('2d').getImageData(0, 0, N, N).data; };
  const p = read(3), q = read(8), at = (x, y) => { const i = (clamp(y, 0, N - 1) * N + clamp(x, 0, N - 1)) * 4; return p[i] * .55 + q[i] * .45; };
  const normal = canvas(N, N, x => {
    const d = x.createImageData(N, N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const gx = (at(i - 2, j) - at(i + 2, j)) / 60, gy = (at(i, j + 2) - at(i, j - 2)) / 60, l = Math.hypot(gx, gy, 1), k = (j * N + i) * 4;
      d.data[k] = 128 + 127 * gx / l; d.data[k + 1] = 128 + 127 * gy / l; d.data[k + 2] = 128 + 127 / l; d.data[k + 3] = 255;
    }
    x.putImageData(d, 0, 0);
  });
  const shade = canvas(N, N, x => { const d = x.createImageData(N, N); for (let k = 0; k < d.data.length; k += 4) { const v = 185 + .27 * (p[k] * .8 + q[k] * .2) - Math.max(0, q[k] - p[k]) * .9; d.data[k] = v; d.data[k + 1] = v * .97; d.data[k + 2] = v * .92; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); });
  return { normal, shade };
}

/* wax: a round heap (hot) that becomes a flat pressed disc with a thick uneven rim. side = only one half, for breaking */
const PRESS = .355, SIZE = 1.1;
const rim = a => .475 * (1 + .055 * Math.sin(3 * a + .6) + .035 * Math.sin(5 * a + 1.9) + .018 * Math.sin(9 * a)), crackAt = y => .035 * Math.sin(y * 17) + .03 * Math.sin(y * 41 + 1) + .05 * y;
function wax(side) {
  const R = 64, A = 160, pos = [], hot = [], uv = [], idx = [];
  for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) {
    const a = j / A * Math.PI * 2, e = rim(a), t = i / R, r = e * t, x = Math.cos(a), y = Math.sin(a);
    let z; if (r < PRESS) z = .062; else { const k = (r - PRESS) / (e - PRESS); z = k < .16 ? mix(.062, .125, soft(k / .16)) : .125 * Math.sqrt(Math.max(0, 1 - ((k - .16) / .84) ** 2.4)); }
    pos.push(x * r, y * r, z); const m = mix(.37, e, .25); hot.push(x * m * t, y * m * t, .15 * Math.sqrt(1 - t * t) + .012 * Math.sin(a * 2 + t * 5) * t * (1 - t) * 4);
    uv.push(.5 + x * r / PRESS / 2, .5 + y * r / PRESS / 2);
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) {
    const a = i * (A + 1) + j, b = a + A + 1;
    for (const f of [[a, b, a + 1], [b, b + 1, a + 1]]) { if (side) { const cx = (pos[f[0] * 3] + pos[f[1] * 3] + pos[f[2] * 3]) / 3, cy = (pos[f[0] * 3 + 1] + pos[f[1] * 3 + 1] + pos[f[2] * 3 + 1]) / 3; if ((cx - crackAt(cy)) * side < 0) continue; } idx.push(...f); }
  }
  const smooth = p => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const all = []; for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; all.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(all); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i <= R; i++) { const a = i * (A + 1), b = a + A; for (const k of ['X', 'Y', 'Z']) { const v = (n['get' + k](a) + n['get' + k](b)) / 2; n['set' + k](a, v); n['set' + k](b, v); } } return n; };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', smooth(pos)); g.setIndex(idx);
  if (!side) { g.morphAttributes.position = [new THREE.Float32BufferAttribute(hot, 3)]; g.morphAttributes.normal = [smooth(hot)]; }
  return g;
}

/* one flap that can bend like paper: x = half width at v, y/z follow the bend */
const half = v => (W / 2) * (1 - v) + .15 * Math.sqrt(Math.max(0, 1 - v)) * v;
function flapPath(open, curl) { const N = 28, p = [[H / 2, .0]]; for (let i = 0; i < N; i++) { const a = open + curl * ((i + .5) / N - .15), l = FLAP / N, [y, z] = p[i]; p.push([y - Math.cos(a) * l, z + Math.sin(a) * l]); } return p; }
function strip(cols, side) {      // cols: fraction pairs across the flap
  const N = 28, g = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * cols * 3), uv = [], idx = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j < cols; j++) { uv.push(side ? j : .5 + (j / (cols - 1) - .5) * 2 * half(i / N) / W, 1 - i / N * FLAP / H); if (i < N && j < cols - 1) { const a = i * cols + j, b = a + cols; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

export async function first({ env, initials, card, small, still, foil }) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 40); scene.environment = env; scene.background = new THREE.Color('#2a060f'); scene.environmentIntensity = .75;
  await Promise.race([Promise.all(['40px "Great Vibes"', '600 40px "Cormorant Garamond"', 'italic 500 40px "Cormorant Garamond"'].map(f => document.fonts.load(f, 'A&S'))).catch(() => {}), new Promise(r => setTimeout(r, 3000))]);

  const key = new THREE.SpotLight('#ffe2b8', 95, 20, .62, .9, 1.7); key.position.set(-3.1, 4.4, 5.6); key.target.position.set(0, 0, 0); key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); key.shadow.camera.near = 3; key.shadow.camera.far = 14; key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .012;
  const rimLight = new THREE.DirectionalLight('#ff9a7a', .7); rimLight.position.set(4, -1, 3); scene.add(key, key.target, rimLight);

  /* velvet under everything */
  const cloth = new THREE.PlaneGeometry(16, 19, small ? 110 : 170, small ? 90 : 140), cp = cloth.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i), far = clamp((Math.hypot(x / 2.3, y / 1.6) - .75) / 1.3), u = x * .8 + y * .55 + Math.sin(y * .7) * .9, v = x * -.35 + y * .9 + Math.sin(x * .6 + 1) * .8;
    cp.setZ(i, -.03 + far * (.20 * Math.sin(u * 2.1) + .13 * Math.sin(v * 2.7 + 2) + .06 * Math.sin(u * 5.3 + v) - .05));
  }
  cloth.computeVertexNormals();
  const grain = texture(paperGrain()); grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  const nap = grain.clone(); nap.repeat.set(14, 16);
  const velvet = new THREE.Mesh(cloth, new THREE.MeshPhysicalMaterial({ color: '#4a0716', roughness: .82, bumpMap: nap, bumpScale: .6, sheen: 1, sheenColor: new THREE.Color('#c8243f'), sheenRoughness: .42, envMapIntensity: .25 }));
  velvet.receiveShadow = true; scene.add(velvet);

  /* envelope */
  const body = new THREE.Group(), all = new THREE.Group(); all.add(body); scene.add(all);
  const laid = grain.clone(); laid.repeat.set(1.1, .8);
  const paper = new THREE.MeshStandardMaterial({ color: '#8c1530', roughness: .62, bumpMap: laid, bumpScale: .55, envMapIntensity: .5 });
  const paperDark = paper.clone(); paperDark.color.set('#76102a'); const paperTip = paper.clone(); paperTip.color.set('#961935');
  const goldEdge = new THREE.MeshStandardMaterial({ color: '#f0c064', metalness: 1, roughness: .24, envMapIntensity: 1.35 });
  const foilTex = await new THREE.TextureLoader().loadAsync(foil).catch(() => null); if (foilTex) { foilTex.colorSpace = THREE.SRGBColorSpace; foilTex.wrapS = foilTex.wrapT = THREE.RepeatWrapping; }
  const lining = new THREE.MeshStandardMaterial({ color: '#f3cd86', map: foilTex, metalness: .75, roughness: .38, envMapIntensity: .9, side: THREE.BackSide });
  const shadowy = m => { m.castShadow = m.receiveShadow = true; return m; };
  const slab = (draw, depth, mat, z) => { const s = new THREE.Shape(); draw(s); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, curveSegments: 20 }), m = shadowy(new THREE.Mesh(g, mat)); m.position.z = z; return m; };
  const X = W / 2, Y = H / 2, rr = .05;
  const back = slab(s => { s.moveTo(-X + rr, -Y); s.lineTo(X - rr, -Y); s.quadraticCurveTo(X, -Y, X, -Y + rr); s.lineTo(X, Y); s.lineTo(-X, Y); s.lineTo(-X, -Y + rr); s.quadraticCurveTo(-X, -Y, -X + rr, -Y); }, .012, paperDark, .01);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(W - .07, H - .05), lining.clone()); inside.material.side = THREE.FrontSide; inside.position.z = .032; inside.receiveShadow = true;
  const sideFlap = k => slab(s => { s.moveTo(k * X, -Y + rr); s.lineTo(k * X, Y); s.lineTo(k * .20, .05); s.quadraticCurveTo(k * .05, -.05, k * .20, -.16); s.lineTo(k * (X - .06), -Y); s.quadraticCurveTo(k * X, -Y, k * X, -Y + rr); }, .008, paperDark, .078);
  const left = sideFlap(-1), right = sideFlap(1);
  const low = slab(s => { s.moveTo(-X + .03, -Y); s.lineTo(-.17, -.02); s.quadraticCurveTo(0, .13, .17, -.02); s.lineTo(X - .03, -Y); s.lineTo(-X + .03, -Y); }, .01, paperTip, .098);
  const tubePts = [[-X + .06, -Y + .01], [-.6, -.42], [-.17, -.035], [0, .045], [.17, -.035], [.6, -.42], [X - .06, -Y + .01]];
  const line = (pts, z, r) => { const c = new THREE.CurvePath(); const v = pts.map(p => new THREE.Vector3(p[0], p[1], z)); c.add(new THREE.LineCurve3(v[0], v[2])); c.add(new THREE.QuadraticBezierCurve3(v[2], new THREE.Vector3(0, .105, z), v[4])); c.add(new THREE.LineCurve3(v[4], v[6])); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 120, r, 6), goldEdge); m.castShadow = true; return m; };
  body.add(back, inside, left, right, low, line(tubePts, .114, .0075));

  const flap = new THREE.Group(); body.add(flap); const fg = strip(33), back2 = lining, faceMesh = shadowy(new THREE.Mesh(fg, paper)), liningMesh = shadowy(new THREE.Mesh(fg, back2)); flap.add(faceMesh, liningMesh);
  const edges = [[0, .022], [.075, .086]].flatMap(([a, b]) => [-1, 1].map(k => { const g = strip(2, true), m = new THREE.Mesh(g, goldEdge.clone()); m.material.side = THREE.DoubleSide; flap.add(m); return { g, a, b, k }; }));
  const bend = (open, curl, base = .118) => {
    const p = flapPath(open, curl), N = 28, P = fg.attributes.position;
    for (let i = 0; i <= N; i++) { const h = half(i / N), z = base + p[i][1] * 1; for (let j = 0; j < 33; j++) P.setXYZ(i * 33 + j, (j / 32 - .5) * 2 * h, p[i][0], z); }
    P.needsUpdate = true; fg.computeVertexNormals(); fg.computeBoundingSphere(); const n = fg.attributes.normal;
    edges.forEach(e => { const E = e.g.attributes.position; for (let i = 0; i <= N; i++) { const v = Math.min(i / N, 1), lim = 1 - (e.b * 1.05), vv = Math.min(v, lim), f = vv * N, a = Math.floor(f), t = f - a, y = mix(p[a][0], p[Math.min(N, a + 1)][0], t), z = mix(p[a][1], p[Math.min(N, a + 1)][1], t), h = half(vv), nn = i * 33 + 16; const ny = n.getY(nn) * .004, nz = n.getZ(nn) * .004; E.setXYZ(i * 2, e.k * Math.max(0, h - e.a), y + ny, base + z + nz); E.setXYZ(i * 2 + 1, e.k * Math.max(0, h - e.b), y + ny, base + z + nz); } E.needsUpdate = true; e.g.computeVertexNormals(); });
  };
  bend(0, .06);

  /* the card inside */
  const CW = W * .93, CH = H * .9, sheetTex = texture(card, true); const sheet = new THREE.Group();
  const cardMesh = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({ map: sheetTex, roughness: .7, bumpMap: laid, bumpScale: .25, envMapIntensity: .45 })));
  const cardBack = shadowy(new THREE.Mesh(new THREE.BoxGeometry(CW, CH, .012), new THREE.MeshStandardMaterial({ color: '#d9a94e', metalness: .9, roughness: .35 }))); cardBack.position.z = -.0075; sheet.add(cardMesh, cardBack); sheet.position.set(0, -.04, .056); all.add(sheet);

  /* gold wax */
  const L = letters(initials), nrm = texture(L.normal), shd = texture(L.shade, true), SEAL = new THREE.Vector3(0, H / 2 - FLAP + .13, .128);
  const gold = new THREE.MeshPhysicalMaterial({ color: '#ffc766', metalness: .72, roughness: .34, normalMap: nrm, normalScale: new THREE.Vector2(1.1, 1.1), map: shd, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: 1.9, emissive: '#ff6a1a', emissiveIntensity: 0, side: THREE.DoubleSide });
  const seal = shadowy(new THREE.Mesh(wax(0), gold)); seal.position.copy(SEAL); seal.scale.setScalar(SIZE); body.add(seal); seal.morphTargetInfluences = [1]; seal.updateMorphTargets(); seal.morphTargetInfluences[0] = 1;
  const halves = [-1, 1].map(k => { const m = shadowy(new THREE.Mesh(wax(k), gold)); m.position.copy(SEAL); m.scale.setScalar(SIZE); m.visible = false; m.userData.k = k; body.add(m); return m; });

  /* the brass stamp with a rosewood handle (its axis points at the guest) */
  const stamp = new THREE.Group(), lathe = (pts, mat) => { const m = shadowy(new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 72), mat)); m.rotation.x = Math.PI / 2; stamp.add(m); return m; };
  const brass = new THREE.MeshStandardMaterial({ color: '#d79a3a', metalness: 1, roughness: .22, envMapIntensity: 1.4 });
  lathe([[0, 0], [.30, 0], [.318, .012], [.32, .03], [.32, .13], [.312, .145], [.29, .15], [.285, .17], [.30, .18], [.302, .2], [.285, .22], [.2, .26], [.13, .32], [.105, .4], [.105, .46], [.135, .48], [.145, .5], [.135, .52], [.11, .54], [.11, .58]], brass);
  const wood = canvas(256, 512, (x, w, h) => { x.fillStyle = '#4a1a10'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${i % 3 ? '20,5,3' : '150,70,40'},${.05 + (i * 7 % 10) / 60})`; x.lineWidth = 1 + i % 3; x.beginPath(); const q = (i * 53) % w; x.moveTo(q, 0); x.bezierCurveTo(q + 14 * Math.sin(i), h * .3, q - 16 * Math.cos(i), h * .6, q + 6, h); x.stroke(); } });
  lathe([[.11, .57], [.15, .6], [.185, .68], [.2, .8], [.19, .95], [.15, 1.1], [.125, 1.2], [.135, 1.29], [.175, 1.37], [.19, 1.46], [.165, 1.55], [.1, 1.61], [0, 1.63]], new THREE.MeshPhysicalMaterial({ map: texture(wood, true), roughness: .35, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.1 }));
  stamp.visible = false; body.add(stamp);

  /* gold dust */
  const DN = small ? 130 : 240, dp = new Float32Array(DN * 3), dv = [], dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  for (let i = 0; i < DN; i++) { const a = Math.random() * 6.28, s = .4 + Math.random() * 2.4; dv.push([Math.cos(a) * s, Math.sin(a) * s + .5, .5 + Math.random() * 2.2, .12 + Math.random() * .3]); }
  const spark = texture(canvas(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff6d8'); g.addColorStop(.25, '#ffd27a'); g.addColorStop(1, '#ffb04000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), true);
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: spark, size: .06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); dust.visible = false; dust.frustumCulled = false; dust.position.copy(SEAL); body.add(dust);

  /* rose petals lying on the velvet */
  const pg = new THREE.PlaneGeometry(.26, .3, 8, 8), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { let x = pp.getX(i) / .13, y = pp.getY(i) / .15; const r = Math.hypot(x, y), m = Math.max(Math.abs(x), Math.abs(y)); if (r) { x *= m / r; y *= m / r; } x *= .82 + .18 * y; pp.setXYZ(i, x * .13, y * .15, .05 * (x * x) + .035 * (y * y) + .01 * Math.sin(x * 4)); } pg.computeVertexNormals();
  const petals = new THREE.InstancedMesh(pg, new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .55, sheen: .6, sheenColor: new THREE.Color('#ff8090'), side: THREE.DoubleSide, envMapIntensity: .5 }), 26), dummy = new THREE.Object3D(), tint = new THREE.Color(); petals.castShadow = petals.receiveShadow = true; scene.add(petals);

  let up = false, shift = 0, base = 9, asked = -1, start = -1, done = false, cardZ = 5; const NARROW = { x: 1 };
  function place(w, h, box) {      // box: the free space between the words above and the button below, in pixels
    up = w < h; cam.aspect = w / h; const vh = 2 * Math.tan(cam.fov * Math.PI / 360), midY = (box.top + box.bottom) / 2, needH = H * 1.06 / ((box.bottom - box.top) / h), needW = W * 1.06 / Math.min(.9, up ? .9 : .52);
    base = Math.max(needH / vh, needW / (vh * cam.aspect)); shift = (midY / h - .5) * vh; cam.setViewOffset(w, h, 0, Math.round(h / 2 - midY), w, h); cam.updateProjectionMatrix(); NARROW.x = vh * base * cam.aspect; cardZ = Math.max(CW / (up ? .92 : .56) / (vh * cam.aspect), CH / .8 / vh);
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, hx = NARROW.x / 2, hy = vh * base / 2;
    for (let i = 0; i < 26; i++) { let x, y, n = 0; do { x = (r() * 2 - 1) * hx * 1.05; y = (r() * 2 - 1) * hy * 1.25; } while ((Math.abs(x) < W / 2 + (up ? .12 : 1.1) && y > -H / 2 - .12) && n++ < 60); dummy.position.set(x, y, .1 + r() * .05); dummy.rotation.set((r() - .5) * .9, (r() - .5) * .9, r() * 6.28); dummy.scale.setScalar(.75 + r() * .6); dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix); petals.setColorAt(i, tint.set(['#b80f2c', '#9c0a24', '#cf1f3c', '#7d0a1d'][i % 4])); }
    petals.instanceMatrix.needsUpdate = true; if (petals.instanceColor) petals.instanceColor.needsUpdate = true;
  }

  const S = 3.3;      // seconds of the stamping
  return {
    /* a picture of the finished seal for the reply card: taken on black and on white, the difference is what is see-through */
    portrait(gl, w, h) {
      const N = 300, s = N / gl.getPixelRatio(), eye = new THREE.PerspectiveCamera(20, 1, .1, 20), kept = [all, ...all.children, ...body.children, velvet, petals].map(o => [o, o.visible]), take = c => { scene.background = new THREE.Color(c); gl.clear(); gl.render(scene, eye); const k = canvas(N, N, x => x.drawImage(gl.domElement, 0, gl.domElement.height - N, N, N, 0, 0, N, N)).getContext('2d'); return k.getImageData(0, 0, N, N); };
      kept.forEach(([o]) => { o.visible = o === all || o === body || o === seal; }); const m = seal.morphTargetInfluences[0], em = gold.emissiveIntensity, sc = seal.scale.x; seal.morphTargetInfluences[0] = 0; seal.scale.setScalar(SIZE); gold.emissiveIntensity = 0; gold.map = shd; gold.normalScale.setScalar(1.15); gold.needsUpdate = true; gold.userData.m = true;
      eye.position.set(SEAL.x - .25, SEAL.y + .35, 3.35); eye.lookAt(SEAL); gl.setViewport(0, 0, s, s); const b = take('#000'), a = take('#fff'); gl.setViewport(0, 0, w, h);
      kept.forEach(([o, v]) => { o.visible = v; }); seal.morphTargetInfluences[0] = m; gold.emissiveIntensity = em; seal.scale.setScalar(sc); scene.background = new THREE.Color('#2a060f');
      for (let i = 0; i < b.data.length; i += 4) { const o = 255 - clamp((a.data[i] - b.data[i] + a.data[i + 1] - b.data[i + 1] + a.data[i + 2] - b.data[i + 2]) / 3, 0, 255); for (let k = 0; k < 3; k++) b.data[i + k] = o ? Math.min(255, b.data[i + k] * 255 / o) : 0; b.data[i + 3] = o; }
      return new Promise(r => canvas(N, N, x => x.putImageData(b, 0, 0)).toBlob(p => r(URL.createObjectURL(p))));
    },
    scene, cam, place, ready: t => start >= 0 && t - start > S - .35, begin: t => { start = still ? t - S : t; }, ask: t => { if (asked < 0) asked = t; }, get asked() { return asked; }, get done() { return done; }, LENGTH: 5.2,
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { for (const k of ['map', 'normalMap', 'bumpMap']) if (o.material[k]) o.material[k].dispose(); o.material.dispose(); } }); key.shadow.map && key.shadow.map.dispose(); },
    frame(t, sx, sy) {
      const a = start < 0 ? 0 : t - start, tap = asked < 0 ? 0 : t - asked, fast = asked >= 0 ? 1 : 0;
      /* wax is poured, the stamp presses it, the guest sees the letters */
      const pour = soft(part(a, .15, .95)), downT = part(a, .95, 1.5), press = part(a, 1.46, 1.72), lift = part(a, 2.05, 3.0), cool = part(a, 1.6, 3.4);
      seal.visible = !tap || tap < .16; seal.scale.setScalar(SIZE * (fast ? 1 : Math.max(.001, pour)) * (tap ? 1 - .05 * Math.sin(part(tap, 0, .16) * Math.PI) : 1)); seal.morphTargetInfluences[0] = fast ? 0 : 1 - soft(press); gold.normalScale.setScalar(1.15 * (fast ? 1 : soft(press))); gold.emissiveIntensity = fast ? 0 : .30 * (1 - cool); gold.roughness = mix(.2, .34, fast || cool);
      gold.map = press > .5 || fast ? shd : null; if (gold.userData.m !== !!gold.map) { gold.userData.m = !!gold.map; gold.needsUpdate = true; }
      stamp.visible = !fast && a > .7 && a < 3.0; const away = inn(lift), z = SEAL.z + .06 + mix(2.6, 0, inn(downT)) + (1 - soft(press)) * .07 * (downT >= 1 ? 1 : 1) + away * 3.2;
      stamp.position.set(SEAL.x + away * 1.7 + (1 - out(downT)) * .9, SEAL.y - (1 - out(downT)) * .5 + away * .4, z); stamp.rotation.set(-.12 * (1 - downT) - away * .4, .35 * (1 - out(downT)) + away * .5, 0);
      const jolt = Math.sin(part(a, 1.48, 1.8) * Math.PI) * .03;

      /* the wax breaks, the flap opens, the card rises */
      halves.forEach(m => { const k = m.userData.k, f = part(tap, .16, 1.25); m.visible = tap >= .16 && f < 1; m.position.set(SEAL.x + k * (.05 + f * 1.5), SEAL.y + .55 * f - 3.1 * f * f, SEAL.z + 1.5 * Math.sin(f * Math.PI * .8)); m.rotation.set(-f * 2.4, k * f * 3.1, -k * f * 1.3); });
      const d = tap - .14; dust.visible = d > 0 && d < 1.9; if (dust.visible) { for (let i = 0; i < DN; i++) { const v = dv[i], e = (1 - Math.exp(-d * 2.2)) / 2.2; dp[i * 3] = v[0] * e; dp[i * 3 + 1] = v[1] * e - .35 * d * d; dp[i * 3 + 2] = v[2] * e * .8; } dg.attributes.position.needsUpdate = true; dust.material.opacity = 1 - part(d, .5, 1.9); }
      const f = soft(part(tap, .42, 1.42)); if (tap > .3 && tap < 1.7) bend(f * (Math.PI + .02), .06 + Math.sin(f * Math.PI) * 1.05, mix(.118, .03, soft(part(f, .5, 1))));
      const rise = soft(part(tap, 1.15, 2.05)), fly = soft(part(tap, 1.85, 2.95)), go = inn(part(tap, 4.0, 4.95));
      const drop = inn(part(tap, 1.95, 3.0)); body.position.set(0, -drop * 5.2, -drop * .6); body.rotation.x = -drop * .5;
      const cz = base - cardZ, sz = mix(.056, cz, fly) + go * (cardZ - .35); sheet.position.set(0, mix(mix(-.04, H * .82, rise), shift * (base - sz), fly), sz); sheet.rotation.set(-.35 * Math.sin(fly * Math.PI) + sy * .05 * fly, Math.sin(fly * Math.PI) * .5 + sx * .10 * fly + Math.sin(t * .9) * .025 * fly, 0);
      cardMesh.castShadow = cardBack.castShadow = fly < .5;
      /* the guest's hand or pointer tilts the table a little */
      const calm = 1 - fly, enter = out(part(a, 0, 1.1)); all.rotation.set((-.34 * (1 - soft(part(a, 2.0, 3.2))) * (fast ? 0 : 1) - .06 - sy * .10) * calm, (sx * .15 + Math.sin(t * .6) * .03) * calm, 0); all.position.set(0, 0, .12 + jolt * -1); velvet.rotation.copy(all.rotation); petals.rotation.copy(all.rotation);
      key.position.x = -3.1 + sx * 1.3 + Math.sin(t * .5) * .5; cam.position.set(0, 0, base + (1 - enter) * 1.1); cam.lookAt(0, 0, 0);
      done = tap > 4.95; return { a, tap };
    },
  };
}
