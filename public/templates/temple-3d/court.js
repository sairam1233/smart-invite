/* The second half of the journey, behind the silk curtain: families, celebrations, mandapam, photographs, and the sky of blessings.
   main.js hands over its tools (K) and calls update() every frame. Everything here is laid out from the couple's details. */
export default async function court(K) {
  const { THREE, scene, invite, word, tex, silk, add, box, boxUV, lathe, instanced, merge, plant, leafy, pick, F1, F2, marigold, marigoldFar, marigoldFront, petalMat, pillarGeo, mats, palm, flameTex, glowTex, lanternMesh, small, calm, foot, rnd, ss, clamp, lerp, breathe } = K;
  const G = new THREE.Group(); scene.add(G);
  const first = invite.data, X = small ? 2.25 : 2.9, STEP = 10.5, keys = [], stops = {}, panels = [], swings = [];
  /** one point on the camera path: how long to take getting there, where to stand, what to look at */
  const go = (w, x, y, z, lx, ly, lz) => keys.push([(keys.length ? keys.at(-1)[0] : 0) + w, x, y, z, lx, ly, lz]);
  const wrap = (t, n) => (t || '').split(' ').reduce((a, w) => { const l = a.at(-1); l && (l + ' ' + w).length <= n ? a[a.length - 1] = l + ' ' + w : a.push(w); return a }, []);
  /** break a sentence into as few lines as possible, all about the same length */
  const lines = (t, n = 25) => { const best = wrap(t, n).length; let m = Math.ceil((t || '').length / best); while (m < n && wrap(t, m).length > best) m++; return wrap(t, m) };

  /* ---------- pictures ---------- */
  const FOCUS = { mehndi: [.5, .45], muhurtham: [.42, .5], reception: [.5, .45], mandapam: [.5, .85], stage: [.5, .95] };
  const picture = async name => { const f = FOCUS[name], u = f ? `../photos/${name}-${/muhurtham|reception/.test(name) ? 1700 : 900}.webp` : /^(\/(?!\/)|https?:\/\/)/.test(name) ? name : '../' + name; const t = await tex(u).catch(() => tex('../photos/stage-900.webp')); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return [t, f] };
  const stringMat = new THREE.MeshBasicMaterial({ map: await tex('../photos/string-a.webp'), transparent: true, alphaTest: .3, side: THREE.DoubleSide, fog: false });
  /** a real marigold string (a cut-out photograph), hanging from its top */
  const tassel = (parent, x, y, h, z = .06) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(h * .484, h).translate(0, -h / 2, 0), stringMat); m.position.set(x, y, z); parent.add(m); swings.push([m, .035, rnd() * 6]); return m };

  /** a garlanded picture with a silk caption, hung over the path; it turns to face the guest */
  async function panel(side, z, src, text, stay = 1, top = .1) {
    const w = 3.4, ph = src ? 3.4 : 0, ch = src ? (small ? 2.45 : 1.8) : 2.9, root = new THREE.Group(), swing = new THREE.Group(), f = [];
    root.position.set(side * X, small ? 6.1 : 5.55, z); root.add(swing); G.add(root); let shift;
    if (src) {
      const [t, [fx, fy] = [.5, top]] = await picture(src), r = t.image.width / t.image.height, a = w / ph, rx = Math.min(1, a / r) * .9, ry = Math.min(1, r / a) * .9; t.repeat.set(rx, ry);
      shift = (u, v) => t.offset.set((1 - rx) * clamp(fx + u, 0, 1), (1 - ry) * clamp(1 - fy + v, 0, 1)); shift(0, 0);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, ph), new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false })); pic.position.y = -ph / 2; swing.add(pic);
      add(merge([box(w + .16, .08, .09, 0, .04, 0), box(w + .16, .08, .09, 0, -ph - .04, 0), box(.08, ph, .09, -w / 2 - .04, -ph / 2, 0), box(.08, ph, .09, w / 2 + .04, -ph / 2, 0), box(w + .1, ph + .1, .03, 0, -ph / 2, -.04)]), mats.gold, swing);
      const ring = (x, y, i) => f.push({ x: x + (rnd() - .5) * .03, y: y + (rnd() - .5) * .03, z: .1, s: .125 + rnd() * .02, r: (rnd() - .5) * .7, c: pick(i % 8 < 4 ? F1 : F2) }), nx = 19, ny = 20;
      for (let i = 0; i <= nx; i++) { ring((i / nx - .5) * (w + .2), .04, i); ring((i / nx - .5) * (w + .2), -ph - .03, i) } for (let i = 1; i < ny; i++) for (const s of [-1, 1]) ring(s * (w / 2 + .1), -ph * i / ny + .02, i);
    }
    const cap = silk(w + (src ? 0 : .3), ch, text, small ? 1000 : 1200); cap.position.set(0, -ph - (src ? .22 : .1) - ch / 2, .05); swing.add(cap);
    for (const s of [-1, 1]) { for (let j = 0; j < 17; j++) f.push({ x: s * (w / 2 - .1), y: .22 + j * .15, z: 0, s: .075, r: 0, c: pick(F1) }); tassel(swing, s * (w / 2 + .3), .1, 1.45) }
    instanced(marigoldFront, petalMat, f, swing, false);
    const eye = -side * .95, face = Math.atan2(eye - side * X, 7.4); panels.push({ root, swing, z, side, face, shift, seed: rnd() * 6 });
    go(1, eye, 2.55, z + 8.1, side * X * .93, 2.95, z); go(.85 * stay, eye * 1.05, 2.5, z + 6.7, side * X * .95, 2.9, z); go(.55, -side * 1.35, 2.45, z + .4, 0, 2.7, z - 9);
  }

  /* ---------- 1. round the lamp, through the curtain, to the two families ---------- */
  go(0, 0, 2.4, -34.6, 0, 3.2, -42); go(.7, .4, 2.4, -35.6, 0, 3.1, -46); go(.8, 2.35, 2.35, -40.8, .3, 2.7, -52); go(.5, 1.7, 2.35, -45.6, 0, 2.8, -60); go(.6, 0, 2.4, -51, 0, 2.9, -64);
  let z = -65, side = -1; const next = () => { z -= STEP; side = -side };
  const parents = (who) => () => { const d = invite.data; return [...lines(d.couple[who], 15).map(l => [l, .92, 0, 'name']), ...lines(d.couple[who + 'Parents']).map(l => [l, .27, 1])] };
  await panel(side, z, first.assets?.groomPhoto, parents('groom')); next(); await breathe();
  await panel(side, z, first.assets?.bridePhoto, parents('bride')); next(); await breathe();

  /* ---------- 2. how many days are left ---------- */
  const at = Date.parse(first.ceremony?.timestamp || '');
  if (at) {
    const dayOf = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), n = Math.round((Date.parse(dayOf(at)) - Date.parse(dayOf(Date.now()))) / 864e5);
    const b = new THREE.Group(); b.position.set(0, 6.6, z); G.add(b); const s = silk(5, 2.75, () => n > 0 ? [[String(n), 1.3], [word(n === 1 ? 'day' : 'days'), .5, 1]] : [[word(n ? 'married' : 'today'), .5]], 1200); s.position.y = -1.38; b.add(s); swings.push([b, .012, 0]);
    const f = []; for (let i = 0; i < 40; i++) f.push({ x: (i / 39 - .5) * 5.2, y: .08 - Math.sin(i / 39 * Math.PI) * .1, z: .06, s: .11, r: rnd(), c: pick(i % 6 < 3 ? F1 : F2) }); instanced(marigoldFront, petalMat, f, b, false); for (const e of [-1, 1]) tassel(b, e * 2.75, .1, 2);
    go(.9, 0, 2.4, z + 9.6, 0, 4.3, z); go(.5, 0, 2.4, z + 7.8, 0, 4.5, z); z -= 9.5;
  }

  /* ---------- 3. the celebrations ---------- */
  const ORDER = ['stage', 'mehndi', 'muhurtham', 'reception']; stops.events = keys.length; let i = 0;
  for (const e of first.events || []) { const k = i++; await panel(side, z, e.photo || ORDER[k % 4], () => { const v = invite.data.events[k]; return [...lines(v.name, 20).map(l => [l, .52]), [v.date, .25, 1], [v.time, .25, 1], ...(v.note ? [[v.note, .2]] : [])] }, 1.15); next(); await breathe() }

  /* ---------- 4. the mandapam ---------- */
  const M = new THREE.Group(), zM = z - 7; M.position.z = zM; G.add(M); stops.venue = keys.length;
  const canopy = await tex('../photos/zari.webp', 4, 1), clothMat = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .55, sheen: 1, sheenColor: new THREE.Color('#ffd9a0'), sheenRoughness: .4, side: THREE.DoubleSide }), fires = [];
  {
    add(boxUV(merge([box(10.4, .26, 10, 0, .13, 0), box(9.6, .26, 9.2, 0, .39, 0), box(8.8, .26, 8.4, 0, .65, 0)]), 2.6), mats.rock, M);
    instanced(pillarGeo, mats.pillar, [[-3.5, 3.4], [3.5, 3.4], [-3.5, -3.4], [3.5, -3.4]].map(([x, z]) => ({ x, y: .78, z, s: .62, r: x > 0 ? Math.PI : 0 })), M);
    const roof = [box(9, .4, 8.8, 0, 5.7, 0)]; for (let k = 0; k < 5; k++) roof.push(box(7.6 - k * 1.45, .5, 7.4 - k * 1.42, 0, 6.15 + k * .55, 0), box(8 - k * 1.45, .12, 7.8 - k * 1.42, 0, 6.42 + k * .55, 0)); add(boxUV(merge(roof), 2.4), mats.rock, M);
    const pot = new THREE.LatheGeometry([[0, 0], [.2, 0], [.13, .08], [.1, .14], [.27, .26], [.34, .42], [.3, .58], [.12, .7], [.17, .76], [.17, .8], [.08, .86], [.1, .96], [.05, 1.12], [0, 1.42]].map(p => new THREE.Vector2(...p)), 32);
    instanced(pot, mats.gold, [{ x: 0, y: 8.85, z: 0, s: 1.1 }, ...[-1, 1].flatMap(s => [{ x: s * 3.6, y: 5.9, z: 3.7, s: .62 }, { x: s * 2.6, y: .78, z: 2.5, s: .55 }, { x: s * 2.05, y: .78, z: 2.7, s: .4 }])], M);
    // zari-bordered silk along the roof, turmeric silk behind the couple's seats
    const edge = (w, x, z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, .72), new THREE.MeshBasicMaterial({ map: canopy, side: THREE.DoubleSide })); m.position.set(x, 5.55, z); m.rotation.y = r; M.add(m) }; edge(9.05, 0, 4.43, 0); edge(8.85, 4.53, 0, Math.PI / 2); edge(8.85, -4.53, 0, Math.PI / 2);
    const g = new THREE.PlaneGeometry(6.6, 4.7, 120, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 7 + Math.sin(x * 2) * 1.3) * .1) } g.computeVertexNormals(); add(g.translate(0, 3.15, -3.3), clothMat('#d98a12'), M, false);
    const f = [], round = [], put = (x, y, z, s, c, to = f) => to.push({ x: x + (rnd() - .5) * .05, y: y + (rnd() - .5) * .05, z: z + (rnd() - .5) * .05, s: s + rnd() * .02, r: (rnd() - .5) * .8, c });
    for (let i = 0; i <= 34; i++) { const u = i / 17 - 1, n = 3 + Math.round(9 * Math.pow(Math.abs(u), 1.7)); for (let j = 0; j < n; j++) put(u * 4.1, 5.12 - j * .19, 4.5, .115, j === n - 1 ? '#8e1626' : pick(i % 2 ? F1 : F2)) } // flower curtain, high in the middle
    for (const s of [-1, 1]) for (let i = 0; i < 74; i++) { const a = i * .42; put(s * 3.5 + Math.cos(a) * .43, .95 + i * .058, 3.4 + Math.sin(a) * .43, .115, pick(i % 10 < 5 ? F1 : F2), round) } // garlands wound round the pillars
    for (let i = 0; i < 80; i++) { const a = i / 80 * 6.283; put(Math.cos(a) * 1.25, .84, 1 + Math.sin(a) * 1.05, .085, pick(i % 6 < 3 ? F1 : ['#f6ead6']), round) }
    instanced(marigoldFront, petalMat, f, M, false); instanced(marigold, petalMat, round, M, false); for (const s of [-1, 1]) { tassel(M, s * 4.3, 5.2, 2.05, 4.56); tassel(M, s * 2.45, 4.95, 1.2, 4.56) }
    // two seats with silk cushions, and the homam
    const cushion = (w, h, d, x, y, z) => { const g = new THREE.SphereGeometry(1, 40, 24), p = g.attributes.position, q = v => Math.sign(v) * Math.pow(Math.abs(v), .42); for (let i = 0; i < p.count; i++) { const a = q(p.getX(i)), b = p.getY(i), c = q(p.getZ(i)); p.setXYZ(i, a * w, Math.sign(b) * Math.pow(Math.abs(b), .8) * h * (1 - .35 * Math.pow(Math.max(Math.abs(a), Math.abs(c)), 6)), c * d) } g.computeVertexNormals(); return g.translate(x, y, z) }, silkRed = clothMat('#7d1220'); silkRed.sheen = .35;
    for (const s of [-1, 1]) { add(merge([box(1.35, .16, 1, s * .95, 1.02, -1.5), box(.16, .2, .9, s * .95 - .5, .86, -1.5), box(.16, .2, .9, s * .95 + .5, .86, -1.5), box(1.35, 1.25, .14, s * .95, 1.75, -2.05)]), mats.wood, M); add(cushion(.6, .14, .42, s * .95, 1.2, -1.44), silkRed, M); add(cushion(.56, .1, .46, 0, 0, 0).rotateX(Math.PI / 2).translate(s * .95, 1.84, -1.92), silkRed, M); add(merge([box(1.47, .1, .2, s * .95, 2.42, -2.05), box(.1, 1.3, .2, s * .95 - .69, 1.76, -2.05), box(.1, 1.3, .2, s * .95 + .69, 1.76, -2.05)]), mats.gold, M) }
    add(boxUV(merge([box(1.5, .16, 1.5, 0, .86, 1), box(1.2, .16, 1.2, 0, 1.02, 1), box(.95, .14, .16, 0, 1.17, .58), box(.95, .14, .16, 0, 1.17, 1.42), box(.16, .14, .95, -.42, 1.17, 1), box(.16, .14, .95, .42, 1.17, 1)]), .9), mats.brick, M);
    for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.center.set(.5, .12); s.position.set((rnd() - .5) * .5, 1.12, 1 + (rnd() - .5) * .4); M.add(s); fires.push([s, .7 + rnd() * .6, rnd() * 9]) }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.set(0, 1.6, 1.1); glow.scale.setScalar(4.2); M.add(glow); fires.glow = glow;
  }
  const sparkU = { time: { value: 0 } };
  { const n = calm ? 0 : 46, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, rnd), 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: sparkU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float time;varying float a;void main(){float t=fract(position.x+time*(.22+position.y*.2));a=1.-t;vec3 q=vec3((position.y-.5)*.5+sin(t*9.+position.z*20.)*.22,1.3+t*2.9,1.+(position.z-.5)*.5);vec4 v=modelViewMatrix*vec4(q,1.);gl_PointSize=46./-v.z;gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.55,.16)*smoothstep(.5,.1,d)*a,1.);}' })); m.frustumCulled = false; M.add(m) }
  const board = new THREE.Group(); board.position.set(0, 5.2, 4.75); M.add(board); { const b = silk(small ? 4 : 4.6, small ? 1.9 : 1.75, () => [[word('venueTitle'), .26, 1], ...lines(invite.data.venue.name, 32).map(l => [l, .42]), ...lines(invite.data.venue.address, 34).map(l => [l, .23, 1])], 1300); b.position.y = -.75; board.add(b); swings.push([board, .01, 2]) }
  go(1.2, 0, 2.6, zM + 17, 0, 3.4, zM); go(1.3, 0, 2.5, zM + (small ? 14.2 : 12.4), 0, 3.35, zM); go(.8, 0, 2.5, zM + (small ? 13.7 : 11.8), 0, 3.3, zM); go(.7, 3.2, 2.6, zM + 9.4, 0, 2.6, zM); if (small) go(.7, 6.3, 2.75, zM + 6.6, 0, 2.1, zM); else go(.6, 6.7, 2.75, zM + 3.4, 1, 2.1, zM - 1.5); go(.55, 6.6, 2.7, zM - (small ? 3 : 5.5), 1, 2.9, zM - 20); await breathe();

  /* ---------- 5. photographs of the two of them ---------- */
  z = zM - 21; side = -1; stops.photos = keys.length; for (const p of (first.assets?.gallery || []).slice(0, 8)) { await panel(side, z, p, () => [[`${invite.data.couple.groom}  ${word('and')}  ${invite.data.couple.bride}`, .62, 0, 'name']], .9, .35); next(); await breathe() }

  /* ---------- the courtyard around it all ---------- */
  const parts = [], stretch = (list, make) => { for (let a = 0; a < list.length;) { const z0 = list[a].z, part = list.filter(p => p.z <= z0 && p.z > z0 - 30), n = G.children.length; make(part); parts.push([G.children.slice(n), z0 - 30]); a += part.length } };
  const zE = z + 2, L = -50 - zE + 46, mid = -50.5 - L / 2;
  add(new THREE.PlaneGeometry(500, L + 260).rotateX(-Math.PI / 2).translate(0, -.09, mid - 100), mats.soil, G, false);
  add(boxUV(box(19, .2, L, 0, -.03, mid), 2.6), mats.floor, G, false);
  { const at = [], beams = [], walls = []; for (let q = -54; q > -50 - L; q -= small ? 9.5 : 7.5) for (const s of [-1, 1]) at.push({ x: s * 8.9, z: q, s: .9, r: s > 0 ? Math.PI : 0 }); stretch(at, l => instanced(pillarGeo, mats.pillar, l, G));
    for (const s of [-1, 1]) { beams.push(box(1.1, .5, L, s * 8.9, 7.1, mid), box(1.5, .2, L, s * 8.9, 7.45, mid)); walls.push(boxUV(box(.8, 4.4, L, s * 12.6, 2.2, mid), 3.5)) } add(boxUV(merge(beams), 3), mats.rock, G); add(merge(walls), mats.stripes, G) }
  { const at = []; for (let q = -62, k = 0; q > -40 - L; q -= small ? 21 : 15, k++) for (const s of [-1, 1]) at.push({ x: s * (17 + (k * 7 % 5)), z: q - (s > 0 ? 6 : 0), r: k * 2.1 + s, s: .95 + (k * 3 % 4) * .09 }); for (const [x, d, r] of [[-15, 48, 1], [16, 50, 4], [-24, 58, 2], [25, 61, 5], [-37, 52, 3], [38, 56, .5], [-52, 68, 1.6], [54, 64, 2.7]]) at.push({ x, z: zE - d, r, s: 1.1 }); at.sort((a, b) => b.z - a.z); const leaf = new Map(), once = leafy({ color: '#e9e6d2', alphaTest: .3 }); stretch(at, l => plant(palm, 13, l, G, true, m => leaf.get(m) || leaf.set(m, once(m)).get(m))) }
  { const f = []; for (let q = -58; q > -50 - L + 6; q -= STEP) { if (Math.abs(q - zM) < 6) continue; for (let i = 0; i <= 78; i++) { const u = i / 39 - 1; f.push({ x: u * 8.4, y: 7.05 - Math.sin((u + 1) * 1.5 % 1 * Math.PI) * .75, z: q + (rnd() - .5) * .05, s: .125 + rnd() * .02, r: rnd() * 6, c: pick(i % 12 < 6 ? F1 : F2) }) } } instanced(marigoldFar, petalMat, f, G, false) }
  await breathe();

  /* ---------- 6. up into the sky: every blessing hangs from its own lantern ---------- */
  const sky = new THREE.Group(), slots = [], N = small ? 4 : 6, GAP = small ? 6.4 : 5.6, D = small ? 12 : 11.8; sky.position.set(0, 56, zE); scene.add(sky);
  const wishLines = i => { const w = invite.wishes[i % Math.max(1, invite.wishes.length)]; if (!w) return lines(word('noWishes')).map(l => [l, .32]); let l = lines(w.message, 27); if (l.length > 4) l = [...l.slice(0, 3), l[3].slice(0, 23) + '…']; return [...l.map(t => [t, .3]), [w.name, .25, 1]] };
  for (let i = 0; i < N; i++) { const s = new THREE.Group(), l = lanternMesh(i), t = { g: s, i, side: i % 2 ? 1 : -1, off: small ? 0 : i % 4 < 2 ? .3 : -.3, y: small ? i * GAP : (i >> 1) * GAP + (i % 2) * GAP / 2, size: 1 }; t.tag = silk(3.7, 1.95, () => wishLines(t.i), 900); l.scale.setScalar(.95); l.position.y = 1.05; s.add(l, t.tag); t.tag.material.alphaTest = .02; sky.add(s); slots.push(t); await breathe() }
  const span = small ? N * GAP : (N / 2) * GAP;
  go(1.1, 0, 3.4, zE + 1, 0, 12.5, zE - 50); go(1.2, 0, 27, zE, 0, 44, zE - 60); stops.sky = keys.length; go(1.3, 0, 56, zE, 0, 0, 0); go(1.1, 0, 56.4, zE, 0, 0, 0); // look-up height comes from main.js
  /* only real blessings carry a cloth; the other lanterns simply glow */
  const tags = () => slots.forEach(t => { t.tag.redraw(); t.tag.visible = t.i < Math.max(1, invite.wishes.length) || invite.wishes.length > N }); tags();
  addEventListener('invite-wish', () => { const t = slots.slice().sort((a, b) => Math.abs(a.y - span / 2 + 1) - Math.abs(b.y - span / 2 + 1))[0]; let k = 1; slots.forEach(s => { s.i = s === t ? 0 : k++ }); t.y = span / 2 - 1; t.size = 1.4; if (small) { let j = 0; slots.forEach(s => { if (s !== t) s.y = (t.y + ++j * GAP) % span }) } tags() }); // on phones the others keep an even distance
  addEventListener('invite-wishes', tags);

  const total = keys.at(-1)[0]; keys.forEach(k => { k[0] /= total }); for (const k in stops) stops[k] = keys[Math.min(keys.length - 1, stops[k] + (k === 'sky' ? 0 : 1))][0];
  const mandapQ = stops.venue;
  return {
    group: G, sky, keys, stops, zE, length: total * .62, // screens of scrolling
    /** how close the guest is to reading the venue board */
    venue: q => ss(mandapQ - .04, mandapQ - .012, q) * (1 - ss(mandapQ + .028, mandapQ + .042, q)),
    update(time, dt, cam, q) {
      sparkU.time.value = time;
      for (const [m, a, o] of swings) m.rotation.z = calm ? 0 : Math.sin(time * .9 + o) * a;
      for (const [l, end] of parts) for (const o of l) o.visible = cam.position.z > end - 4 && cam.position.y < 50;
      for (const p of panels) {
        const d = cam.position.z - p.z; p.root.visible = d > -6 && d < 46; if (!p.root.visible) continue;
        const near = ss(23, 10.5, d) * ss(-.5, 4.5, d); // edge-on far away, turns to the guest, turns aside as they pass
        p.root.rotation.y = p.face + (1 - near) * p.side * (d > 5 ? 1.15 : .75) + (calm ? 0 : Math.sin(time * .7 + p.seed) * .035); p.swing.rotation.x = calm ? 0 : Math.sin(time * .8 + p.seed * 2) * .012;
        p.shift?.((cam.position.x - p.root.position.x) * .07 + (calm ? 0 : Math.sin(time * .35 + p.seed) * .18), calm ? 0 : Math.cos(time * .28 + p.seed) * .14);
      }
      for (const [s, h, o] of fires) { const k = calm ? 1 : .8 + .28 * Math.sin(time * 9 * h + o) + .16 * Math.sin(time * 17 + o * 3); s.scale.set(.42 * h * (1.3 - k * .3), 1.15 * h * k, 1) } fires.glow.material.opacity = .5 + (calm ? 0 : Math.sin(time * 11) * .06);
      if (sky.visible) {
       const hh = Math.tan(cam.fov * Math.PI / 360) * D, wide = small ? .5 : clamp(hh * cam.aspect - 2.15, .7, 5.5), floor = -hh + 2 * hh * foot() + 2.4; // stay inside the screen, and clear of the buttons
       for (const t of slots) {
        if (!calm) { t.y += dt * .42; if (t.y > span) { t.y -= span; t.size = 1; if (invite.wishes.length > N) { t.i += N; t.tag.redraw() } } }
        const h = t.y - span / 2; t.g.position.set(t.side * wide + t.off + (calm ? 0 : Math.sin(time * .3 + t.i * 3 + t.y * .2) * .25), h, -D); t.g.rotation.z = calm ? 0 : Math.sin(time * .5 + t.i) * .03; t.size = lerp(t.size, 1, dt * .25); t.g.scale.setScalar(t.size * ss(floor - 1.2, floor, h) + .001); t.tag.material.opacity = ss(span / 2, span / 2 - 1.6, Math.abs(h));
       }
      }
    },
  };
}
