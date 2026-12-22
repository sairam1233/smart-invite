/* Draws the velvet curtain, the palace walk and the flower stage.
   Each photograph has a depth picture beside it (-d.webp): every point gets a real distance, so walking forward gives true parallax.
   Distances are in metres; picture positions (x, y) are in pixels of the original photograph. */
import * as THREE from 'three';
import { words, wordsScene, wordsCam } from './words.js';

const $ = s => document.querySelector(s), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const CANDLES = [[507,798,3.37],[1047,668,1.39],[1079,641,1.35],[624,875,3.27],[1294,641,0.96],[511,742,2.74],[1062,633,1.3],[1240,841,3.08],[599,898,3.49],[955,562,0.47],[1332,667,1.19],[1213,841,2.94],[474,805,3.26],[466,658,1.75],[803,626,1.04],[1332,562,0.4],[470,622,1.28],[578,799,3.17],[534,633,1.4],[421,676,1.8],[537,779,3.18],[1002,595,0.92],[505,639,1.43],[345,697,1.92],[936,580,0.52],[427,653,1.44],[506,684,2.03],[1065,596,0.99],[556,641,1.4],[825,562,0.52],[614,781,3.18],[1120,667,1.58],[592,804,3.42],[553,750,2.59],[848,579,0.56],[406,660,1.73],[777,588,0.83],[950,584,0.54],[1084,618,1.16],[793,582,0.7],[741,562,1.13]];
const BULBS = [[1046,427,1.3],[1063,427,1.09],[769,400,1.49],[875,377,1.41],[770,445,1.4],[780,432,1.39],[693,447,1.39],[832,375,1.2],[681,432,1.26],[990,402,0.97],[932,367,0.99],[1082,411,0.84],[774,384,1.28],[710,398,1.63],[700,381,1.17],[839,361,1.04],[663,395,1.1],[979,430,1.37],[1028,423,1.55],[999,424,1.26],[893,386,1.42],[884,372,1.39],[762,415,1.46],[1008,418,1.21],[696,396,1.51],[1026,406,1.65],[1004,437,1.39],[881,354,1.12],[709,455,1.49],[668,412,1.15],[1018,422,1.46],[728,385,1.77],[930,396,1.14],[897,360,1.1]];

const canvas = $('#view');
const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
gl.autoClear = false;
gl.outputColorSpace = THREE.LinearSRGBColorSpace;          // the pictures are shown exactly as they are
gl.setClearColor(0x0d0713);

const loader = new THREE.TextureLoader();
/* a phone on a weak connection can lose a file: ask again before giving up the 3D */
const again = (get, left = 4) => get().catch(e => { if (!left) throw e; return new Promise(r => setTimeout(r, (5 - left) * 700)).then(() => again(get, left - 1)); });
const picture = n => again(() => loader.loadAsync(`palace/${n}.webp`)).then(t => {
  t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
});
const depthOf = n => again(() => new Promise((ok, no) => {
  const i = new Image(); i.onerror = no; i.src = `palace/${n}.webp`;
  i.onload = () => {
    const c = document.createElement('canvas'), w = c.width = i.width, h = c.height = i.height, x = c.getContext('2d');
    x.drawImage(i, 0, 0); const p = x.getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
    for (let k = 0; k < a.length; k++) a[k] = (p[k * 4] / 255) ** 2 * 6.4;
    ok({ w, h, at: (u, v) => { // smooth reading, so far walls stay flat
      let s = 0; const X = u * (w - 1), Y = v * (h - 1);
      for (let j = -1; j < 2; j++) for (let q = -1; q < 2; q++) s += a[clamp(Math.round(Y) + j, 0, h - 1) * w + clamp(Math.round(X) + q, 0, w - 1)];
      return s / 9;
    } });
  };
}));

const plain = (map, extra = {}) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, tint: { value: 1 } }, transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D map;uniform float tint;varying vec2 u;void main(){vec4 c=texture2D(map,u);if(c.a<.01)discard;c.rgb=pow(c.rgb,vec3(.80,.83,.85))*vec3(1.20,1.12,1.12);gl_FragColor=vec4(c.rgb*tint,c.a);}',
  ...extra,
});

/* A photograph as a scene: W x H pixels seen by a lens of f pixels. */
class Photo {
  constructor(W, H, f) {
    Object.assign(this, { W, H, f, scene: new THREE.Scene() });
    this.cam = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / f) * 180 / Math.PI, W / H, .12, 400);
  }
  at(x, y, z) { return [(x - this.W / 2) * z / this.f, (this.H / 2 - y) * z / this.f, -z]; }
  relief(map, d, dist, nx) {
    const ny = Math.round(nx * this.H / this.W), g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = 1 - uv.getY(i); p.setXYZ(i, ...this.at(u * this.W, v * this.H, dist(d.at(u, v), v))); }
    const m = new THREE.Mesh(g, plain(map, { depthWrite: true })); m.frustumCulled = false; this.scene.add(m); return m;
  }
  /* flat cut-out: box = place in the photograph, part = which piece of the picture (0..1) */
  card(map, [x0, y0, x1, y1], z, order, part = [0, 0, 1, 1]) {
    const g = new THREE.BufferGeometry(), P = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].flatMap(([x, y]) => this.at(x, y, z));
    const [a, b, c, d] = part;
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([a, 1 - b, c, 1 - b, a, 1 - d, c, 1 - d], 2));
    g.setIndex([0, 2, 1, 1, 2, 3]);
    const m = new THREE.Mesh(g, plain(map, { side: THREE.DoubleSide })); m.renderOrder = order; m.frustumCulled = false; this.scene.add(m); return m;
  }
  frame(cx, bottom, w, h) { this.cam.setViewOffset(this.W, this.H, cx - w / 2, bottom - h, w, h); }
}

/* ---- velvet: two real cloth sheets; folds tighten as they are drawn aside, the hem follows a moment later ---- */
const velvet = new THREE.Scene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, -5, 5), cloth = [];
const curtain = { open: 0, seen: true };
for (const side of [-1, 1]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 420, 40), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true,
    uniforms: { open: { value: 0 }, side: { value: side }, time: { value: 0 }, aspect: { value: 1 }, folds: { value: 7 }, rest: { value: 1.32 } },
    vertexShader: `
      uniform float open,side,time,aspect,folds,rest;varying vec3 n;varying vec2 q;varying float f,o;
      float fold(float s,float y){float p=s*folds*6.2832;float b=sin(p+.7*sin(p*.37+1.7)+.22*sin(y*2.1+p*.2));return b*.68+.24*sin(p*2.07+1.1+y*.5)+.08*sin(p*4.3+y*1.2);}
      vec3 place(vec2 a){
        float y=a.y,late=.24*(1.-y)*(1.-y);
        o=clamp(open*1.26-late,0.,1.);o=o*o*(3.-2.*o);
        float wide=mix(aspect*1.045,aspect*max(.27,1.08-rest),o);
        float edge=mix(-.028*aspect,aspect*rest,o);           // inner edge, from the middle outwards
        edge+=step(rest,1.)*o*aspect*(.035*exp(-pow((y-.36)*7.,2.))-.03*exp(-pow((y-.72)*3.,2.)));   // gathered by a tie
        float sway=sin(time*.7+y*2.+a.x*5.)*.006*(1.-y)+sin(open*3.1416)*.10*(1.-y)*sin(y*2.4);
        float x=edge+a.x*wide+sway;
        float d=fold(a.x,y)*mix(.034,.075,o)*(1.+.25*(1.-y));
        x+=cos(a.x*folds*6.2832)*mix(.006,.012,o);
        return vec3(side*x,y*2.-1.,d);
      }
      void main(){vec2 a=vec2(uv.x,uv.y);vec3 p=place(a),px=place(a+vec2(.0012,0.)),py=place(a+vec2(0.,.01));
        n=normalize(cross(px-p,py-p))*side;f=fold(a.x,a.y);q=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(p.xy*vec2(1.,1.06),p.z*.5+side*.01,1.);}`,
    fragmentShader: `
      varying vec3 n;varying vec2 q;varying float f,o;uniform float aspect;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float ns(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+1.),k.x),k.y);}
      void main(){
        vec3 N=normalize(n);if(N.z<0.)N=-N;
        vec3 L=normalize(vec3(-.35,.55,.75));float lit=max(dot(N,L),0.);
        float rim=pow(1.-N.z,1.6);                              // velvet shines at the turned edge of each fold
        float deep=smoothstep(-1.,.55,f);
        float nap=ns(vec2(q.x*90.*aspect,q.y*26.))*.6+ns(vec2(q.x*420.*aspect,q.y*330.))*.4;
        vec3 base=mix(vec3(.12,.018,.07),vec3(.46,.085,.255),lit*lit);
        vec3 c=base*(.22+.95*deep)*(.8+.4*nap)+vec3(.62,.26,.42)*rim*deep*.34*(.7+.6*nap);
        c*=mix(.42,1.08,smoothstep(1.02,.62,q.y))*mix(.5,1.,smoothstep(-.02,.3,q.y));
        float px=q.x*aspect*mix(1.045,.2,o)/mix(1.,.3,o);
        float band=smoothstep(.052,.049,px)*smoothstep(.012,.015,px),cord=.5+.5*sin((q.y*150.+px*170.)*1.6);
        vec3 gold=mix(vec3(.34,.20,.07),vec3(.93,.74,.42),cord*(.35+.65*lit))*(.35+.8*deep);
        c=mix(c,gold,band);
        gl_FragColor=vec4(c,1.);}`,
  }));
  m.frustumCulled = false; velvet.add(m); cloth.push(m);
}

/* above the curtains: draped velvet with a gold fringe, and a border of real flowers */
const top = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.ShaderMaterial({
  transparent: true, depthTest: false,
  uniforms: { map: { value: null }, aspect: { value: 1 }, swags: { value: 5 }, up: { value: 0 }, time: { value: 0 }, big: { value: 1 } },
  vertexShader: 'uniform float aspect,up;varying vec2 p;void main(){p=vec2(position.x*aspect,.5-position.y);gl_Position=vec4(position.x,1.-p.y+up,0.,1.);}',
  fragmentShader: `
    uniform sampler2D map;uniform float aspect,swags,time,big;varying vec2 p;
    float h(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
    void main(){
      float d=p.y/big,x=(p.x/aspect*.5+.5)*swags,s=fract(x)*2.-1.,a=abs(s);
      float drop=.225+.125*(1.-s*s)+.004*sin(time*.8+floor(x)*2.),t=d/drop;
      float w=t*20.+1.8*a*a+.9*sin(a*2.4+floor(x)),f=sin(w)*.72+.28*sin(w*2.3+a*4.);
      float lit=smoothstep(-1.,1.,sin(w+1.1));
      vec3 c=mix(vec3(.13,.02,.075),vec3(.52,.095,.285),lit*lit)*(.35+.75*smoothstep(-1.,.4,f))+vec3(.62,.28,.42)*pow(max(sin(w+1.7),0.),6.)*.22;
      c*=mix(1.,.34,smoothstep(.80,1.,a))*mix(.62,1.12,smoothstep(.2,.95,t));c*=.93+.14*h(floor(p*620.));
      float alpha=1.;
      float fr=(d-drop)/.052,strand=h(vec2(floor(p.x/big*230.),3.));
      if(t>.965){float cord=.5+.5*sin(p.x/big*260.);c=mix(vec3(.45,.27,.08),vec3(1.,.82,.48),cord);}
      if(fr>.0){float line=.35+.65*abs(sin(p.x/big*361.));c=mix(vec3(1.,.80,.42),vec3(.52,.31,.10),clamp(fr,0.,1.))*line;alpha=step(fr,.72+.28*strand);
        if(alpha<.5){c=vec3(.05,.01,.04);alpha=.5*smoothstep(2.6,.9,fr);}}
      float k=.185,u=p.x/big/(k*4.94)+.5,m=mod(u,2.);m=m>1.?2.-m:m;
      vec4 g=texture2D(map,vec2(m,1.-clamp((d+.012)/k,0.,1.)));if(d>k-.013)g.a=0.;
      float sh=smoothstep(k+.05,k-.01,d);c*=1.-.6*sh;
      g.rgb=pow(g.rgb,vec3(.78));float gy=dot(g.rgb,vec3(.33));g.rgb=max(mix(vec3(gy),g.rgb,1.55),0.)*vec3(1.42,1.08,1.18);c=mix(c,g.rgb,g.a);alpha=max(alpha,g.a);
      gl_FragColor=vec4(c,alpha);}`,
}));
top.frustumCulled = false; top.renderOrder = 9; velvet.add(top);

/* ---- the two places ---- */
const palace = new Photo(1536, 1024, 1100), stage = new Photo(1700, 1133, 1300);
const far = d => 14.87 / Math.max(d, .37), hall = (d, v) => 18.7 / (Math.min(d, 1.25 + 5 * ease(clamp((v - .78) / .2))) + .9);
const small = Math.min(screen.width, screen.height) < 700;
const tall = { value: 0 };
let flowers = {}, pillars = [], glow, fairy, bulbs, stageReady = false;

/* small lights that flicker: candles in the garden, bulbs in the chandeliers */
function lights(photo, list, dist, colour, slow, fade) {
  const g = new THREE.BufferGeometry(), P = [], r = [];
  list.forEach(([x, y, k], i) => { P.push(...photo.at(x, y, dist(k, y / photo.H) * .985)); r.push(i * 1.7 % 6.28); });
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('r', new THREE.Float32BufferAttribute(r, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, size: { value: 1 }, colour: { value: new THREE.Color(...colour) } },
    vertexShader: `attribute float r;uniform float time,size;varying float k;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float t=time*${slow.toFixed(2)};k=.62+.22*sin(t*7.+r*9.)*sin(t*3.1+r*5.)+.16*sin(t*1.3+r);k*=smoothstep(.6,1.6,-p.z);gl_PointSize=size/max(-p.z,.5);gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform vec3 colour;varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-d,0.),2.6);gl_FragColor=vec4(colour*a*k*${fade},1.);}`,
  }));
  m.renderOrder = 1; m.frustumCulled = false; photo.scene.add(m); return m;
}

/* white petals drifting through the air in front of the camera */
const air = new THREE.Scene(), airCam = new THREE.PerspectiveCamera(50, 1, .1, 30), petal = { n: small ? 26 : 46 };
async function loadPetals() {
  const map = await picture('petal'), q = new THREE.PlaneGeometry(.075, .1, 4, 5), g = new THREE.InstancedBufferGeometry(), s = [];
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  let x = 7; const rnd = () => (x = x * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < petal.n; i++) s.push(rnd(), rnd(), rnd(), rnd());
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(s), 4)); g.instanceCount = petal.n;
  petal.u = { map: { value: map }, time: { value: 0 }, fall: { value: 0 }, aspect: { value: 1 }, show: { value: 0 }, light: { value: new THREE.Color(.8, .84, 1) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: petal.u, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 seed;uniform float time,fall,aspect;varying vec2 u;varying float l,a,pink;
      mat3 turn(vec3 k,float t){float c=cos(t),s=sin(t),i=1.-c;return mat3(c+k.x*k.x*i,k.y*k.x*i+k.z*s,k.z*k.x*i-k.y*s,k.x*k.y*i-k.z*s,c+k.y*k.y*i,k.z*k.y*i+k.x*s,k.x*k.z*i+k.y*s,k.y*k.z*i-k.x*s,c+k.z*k.z*i);}
      void main(){u=uv;pink=step(.5,fract(seed.w*7.3));float z=1.5+seed.z*4.5,high=z*1.15,t=time*(.075+seed.w*.06)+fall*(.5+.7*seed.w)+seed.y;
        float y=(.5-fract(t))*high,x=(seed.x-.5)*high*max(aspect,.6)+sin(time*.55+seed.w*20.)*.16+sin(t*9.+seed.x*9.)*.12;
        vec3 p=position;p.z+=(p.x*p.x*9.+p.y*p.y*3.);
        vec3 k=normalize(vec3(seed.x-.5,seed.y-.4,seed.w-.5));mat3 r=turn(k,time*(.5+seed.w)+seed.x*20.+fall*6.);
        p=r*p;vec3 n=r*normalize(vec3(-position.x*18.,-position.y*6.,1.));l=.42+.58*abs(dot(n,normalize(vec3(-.3,.7,.6))));
        a=smoothstep(.5,.4,abs(.5-fract(t)))*smoothstep(1.4,2.,z);gl_Position=projectionMatrix*vec4(vec3(x,y,-z)+p,1.);}`,
    fragmentShader: 'uniform sampler2D map;uniform vec3 light;uniform float show;varying vec2 u;varying float l,a,pink;void main(){vec4 c=texture2D(map,u);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb*light*l*mix(vec3(1.),vec3(.98,.50,.60),pink),c.a*a*show);}',
  }));
  m.frustumCulled = false; air.add(m);
}

async function loadPalace() {
  const [sky, back, d, branch, leftb, urn, right] = await Promise.all([picture('sky'), picture('back'), depthOf('back-d'), picture('branch'), picture('leftb'), picture('urn'), picture('right')]);
  palace.card(sky, [0, -360, 1536, 540], 200, -2);
  const near = palace.relief(back, d, far, small ? 220 : 340); near.renderOrder = -1;
  // upright phones: the corner of the side building would hang in the air, so it is left out there
  near.material.uniforms.tall = tall; near.material.fragmentShader = near.material.fragmentShader.replace('uniform float tint;', 'uniform float tint,tall;').replace('if(c.a<.01)', 'if(c.a<.01||tall>.5&&u.x>.7&&u.y>.742)');
  flowers = {
    urn: palace.card(urn, [557, 575, 798, 889], 4.4, 2),
    right: palace.card(right, [1145, 0, 1536, 1024], 3, 3),
    branch: palace.card(branch, [0, 0, 637, 317], 3.6, 4),
    left: palace.card(leftb, [0, 715, 517, 1024], 2.67, 5),
    leftTall: palace.card(leftb, [508, 838, 818, 1023], 2.5, 5),      // for upright phones the bouquets stand on both sides of the path
    rightTall: palace.card(leftb, [1240, 822, 920, 1014], 2.4, 5),
    branchTall: palace.card(branch, [440, -212, 960, 47], 3.2, 4),
  };
  // strings of fairy lights over the path
  const bulb = [], wire = new THREE.LineBasicMaterial({ color: 0x1a1420, transparent: true, opacity: .75 });
  [[-4.6, 3.05, 3.4, 3.2, 6.5, .75], [-6.4, 3.5, 4.4, 3.9, 9.5, 1.05], [-8.4, 4.6, 5.4, 4.8, 14, 1.3], [-9.5, 5.9, 6.6, 6.2, 20, 1.5]].forEach(([x0, y0, x1, y1, z, sag]) => {
    const pts = []; for (let i = 0; i <= 44; i++) { const t = i / 44, x = mix(x0, x1, t), y = mix(y0, y1, t) - sag * 4 * t * (1 - t); pts.push(new THREE.Vector3(x, y, -z)); if (i % 2) bulb.push([x * 1100 / z + 768, 512 - y * 1100 / z, 14.87 / z]); }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wire); l.frustumCulled = false; palace.scene.add(l);
  });
  fairy = lights(palace, bulb, k => 14.87 / k, [1, .76, .42], .35, '1.1');
  glow = lights(palace, CANDLES, far, [1, .64, .3], 1, '.8');
}
async function loadStage() {
  const [back, d, fr] = await Promise.all([picture('stage'), depthOf('stage-d'), picture('frame')]);
  stage.relief(back, d, hall, small ? 200 : 300).renderOrder = -1;
  const y = [41, 1016];
  const cut = (a, b, to, z, o) => { const k = v => (v - 306) / 1160; const m = stage.card(fr, [to, y[0], to + b - a, y[1]], z, o, [k(a), 0, k(b), 1]); m.userData.z = z; pillars.push(m); return m; };
  pillars.wide = cut(306, 1466, 306, 3.6, 2);
  pillars.tall = [cut(560, 1220, 556, 3.62, 2), cut(306, 480, 606, 3.6, 3), cut(1300, 1466, 1000, 3.6, 3)];   // same flower gate, narrower, for phones
  bulbs = lights(stage, BULBS, hall, [1, .86, .62], .55, '.5');
  Object.values(pillars).flat().concat(stage.scene.children).forEach(m => m.material && m.material.uniforms.map && gl.initTexture(m.material.uniforms.map.value));
  stageReady = true; gl.compile(stage.scene, stage.cam); size();
}

/* ---- the solid gold words ---- */
const say = window.inviteCard, gold = {};
async function loadWords() {
  const fonts = ['600 20px "Bodoni Moda"', '600 20px "Cormorant Garamond"', 'italic 500 20px "Cormorant Garamond"'];
  await Promise.race([Promise.all(fonts.map(f => document.fonts.load(f, 'Dr. Sushma 2027'))).catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
  const add = (name, lines, wide, upright) => { gold[name] = words(lines, wide, upright, small, 8); };
  const halves = t => { const a = (t || '').split(' '), n = Math.ceil(a.length / 2); return a.length < 2 ? [{ t }] : [{ t: a.slice(0, n).join(' ') }, { t: a.slice(n).join(' ') }]; };
  // wide screens: one line low over the path, so the palace stays in full view
  add('names', up => up ? [{ t: say.bride }, { t: say.with, size: .46, face: 'soft' }, { t: say.groom }] : [{ t: `${say.bride} & ${say.groom}` }], [.83, .70, .2], [.70, .80, .34]);
  add('request', up => [...(up ? halves(say.request) : [{ t: say.request }]), { t: say.requestNote, size: .55, face: 'soft' }], [.80, .48, .27], [.68, .74, .3]);
  add('day', () => [{ t: say.dayHead, size: .6, face: 'soft' }, { t: say.day }, { t: say.year }, { t: say.time, size: .46, face: 'plain' }], [.58, .46, .54], [.48, .82, .44]);
  add('venue', up => up ? halves(say.venue) : [{ t: say.venue }], [.62, .50, .2], [.34, .82, .26]);
}

/* on wide screens the curtains stay at both sides, like a stage */
const framed = () => aspect > 1.2;

/* ---- sizes ---- */
let W = 0, H = 0, aspect = 1, scale = 0;
function size() {
  const w = innerWidth, h = canvas.clientHeight || innerHeight, want = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
  if (w !== W || h !== H || want !== scale) { W = w; H = h; scale = want; gl.setPixelRatio(want); gl.setSize(w, h, false); }
  aspect = W / H;
  const up = aspect < 1; 
  look = '';
  if (glow) glow.material.uniforms.size.value = H * scale / 1024 * 1100 * .46;
  if (fairy) fairy.material.uniforms.size.value = H * scale / 1024 * 1100 * .30;
  if (bulbs) bulbs.material.uniforms.size.value = H * scale / 1110 * 1300 * .26;
  airCam.aspect = aspect; airCam.updateProjectionMatrix(); if (petal.u) petal.u.aspect.value = aspect;
  if (stageReady) { pillars.wide.visible = !up; pillars.tall.forEach(m => m.visible = up); }
  wordsCam.aspect = aspect; wordsCam.updateProjectionMatrix(); Object.values(gold).forEach(g => g.size(W, H, up));
  flat.left = -aspect; flat.right = aspect; flat.updateProjectionMatrix();
  cloth.forEach(m => { m.material.uniforms.aspect.value = aspect; m.material.uniforms.folds.value = Math.max(4.5, aspect * 5.6); m.material.uniforms.rest.value = framed() ? .80 : 1.34; });
  Object.assign(top.material.uniforms.aspect, { value: aspect }); top.material.uniforms.swags.value = aspect > 1.2 ? 5 : aspect > .7 ? 3 : 2;
}

/* the palace is seen from two places: the garden path, and (for the venue) the lake side */
let look = '';
function view(evening, e) {
  const up = aspect < 1, t = clamp((1.35 - aspect) / .6), name = evening + '' + up;
  if (evening) {
    let vh = up ? 985 : 860, vw = vh * aspect; if (vw > 1480) { vw = 1480; vh = vw / aspect; }
    palace.frame(up ? mix(262, 640, e) : mix(680, 740, e), up ? 1016 : Math.min(1000, 104 + vh), vw, vh);
  } else {      // a short walk, and the lens zooms softly towards the door: walking far into a photograph would stretch it
    let vh = mix(1062, 1226, t), vw = vh * aspect; if (framed() && vw > 1680) { vw = 1680; vh = vw / aspect; }
    const q = ease(walk), f = 1 - q * (framed() ? .13 : .24); vw *= f; vh *= f;
    palace.frame(mix(776, 874, t) + q * (framed() ? 34 : 12), framed() ? Math.min(1004, 78 + q * 14 + vh) : 1018 - q * 90, vw, vh);
  }
  if (look !== name) { look = name; const T = up && !evening; tall.value = +T; for (const [k, m] of Object.entries(flowers)) m.visible = k === 'urn' || /Tall/.test(k) === T; }
}

/* ---- movement ---- */
const parts = { hero: $('#hero'), walk: $('#walk'), letter: $('#letter'), stage: $('#stage'), evening: $('#evening'), rsvp: $('#rsvp'), end: $('#end') };
const through = (e, a = 1, b = 0) => { const r = e.getBoundingClientRect(); return clamp((a * H - r.top) / Math.max(1, r.height + (a - b) * H)); };
let px = 0, py = 0, sx = 0, sy = 0, walk = 0, pass = 0, shut = 0, late = 0, drift = 0, wasY = 0, glide = 0, last = 0, openedAt = 0, hidden = false;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; } }, { passive: true });
// phones that allow it: the scene follows the tilt of the hand
if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) { let b0 = null; addEventListener('deviceorientation', e => { if (e.beta == null) return; b0 = b0 == null ? e.beta : b0 + (e.beta - b0) * .01; px = clamp(e.gamma / 22, -1, 1); py = clamp((e.beta - b0) / 22, -1, 1); }); }

/* Words play their whole arrival once their place is reached and then rest, so stopping anywhere never shows half a motion.
   Afterwards the page carries them up like any other text. */
const acts = {};
function gilded(t, dt) {
  const X = still ? 0 : sx, Y = still ? 0 : sy, T = still ? 0 : t, box = e => e.getBoundingClientRect(); let any = false;
  const show = (name, scene, here, lift = 0) => {
    const g = gold[name]; if (!g) return; const a = acts[name] = acts[name] || { come: 0, see: 0 };
    if (!scene) a.come = a.see = 0;
    else if (!here) { a.see = still ? 0 : Math.max(0, a.see - dt / .35); if (!a.see) a.come = 0; }
    else if (a.see > 0 || !Object.values(acts).some(b => b !== a && b.see > .12)) { a.see = still ? 1 : Math.min(1, a.see + dt / .3); a.come = still ? 1 : Math.min(1, a.come + dt / 1.7); }
    if (g.pose(a.come, a.see * clamp(1 - (lift / H - .34) / .22), T, X, Y, lift)) any = true;
  };
  const walk = box(parts.walk), near = parts.evening.querySelector('.near-far');
  show('names', !onStageNow, root.classList.contains('shown') && scrollY < H * .46, scrollY * .7);
  show('request', !onStageNow, walk.top < H * .5 && walk.bottom > H * .4, Math.max(0, H - walk.bottom));
  show('day', onStageNow && !eveningNow, dated > 0);
  show('venue', eveningNow, near.classList.contains('here'), Math.max(0, -box(near).top));
  if (any) { gl.clearDepth(); gl.render(wordsScene, wordsCam); }
}
let dated = 0; addEventListener('date-open', () => { dated = 1; });
let onStageNow = false, eveningNow = false;

function draw(now) {
  requestAnimationFrame(draw);
  const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now;
  const paper = parts.letter.getBoundingClientRect(), reply = parts.rsvp && parts.rsvp.getBoundingClientRect(), covered = paper.top <= 0 && paper.bottom >= H || !!reply && reply.top <= 0 && reply.bottom >= H;
  const onStage = paper.top + paper.height / 2 < H / 2;
  if (document.hidden || covered && hidden) return;
  hidden = covered;
  const cut = parts.evening.getBoundingClientRect(), evening = cut.top < H * .5;
  const k = 1 - Math.exp(-dt * (still ? 60 : 6));
  const y = scrollY, w1 = clamp(y / Math.max(1, parts.letter.offsetTop)), s1 = clamp((-parts.stage.getBoundingClientRect().top + H * .25) / Math.max(1, parts.stage.offsetHeight - H * .6));
  walk += (w1 - walk) * k; pass += (s1 - pass) * k; shut += (through(parts.end, 1, 1) - shut) * k;
  late += (clamp((H * .5 - cut.top) / Math.max(1, cut.height)) - late) * k;
  drift += (y - wasY) / H * .16; wasY = y;
  sx += (px - sx) * dt * 2.4; sy += (py - sy) * dt * 2.4;
  if (openedAt) {
    const a = clamp((now - openedAt) / (still ? 400 : 3600)); glide = 1 - (1 - a) ** 3;
    curtain.open = Math.min(1, a < .5 ? 2 * a * a : 1 - (-2 * a + 2) ** 2 / 2);
    if (a > .42) root.classList.add('shown');
  }
  const sway = still ? 0 : 1, c = onStage && stageReady && !evening ? stage : palace;
  gl.clear(); onStageNow = onStage; eveningNow = evening;
  if (curtain.open > 0) {
    if (c === palace) {
      view(evening, late);
      const z = evening ? late * (framed() ? .22 : .3) : mix(0, framed() ? .12 : .75, glide) + ease(walk) * (framed() ? .28 : 2.6), side = (sx * .10 + Math.sin(t * .33) * .035 * sway) * (1 + z * .25);
      palace.cam.position.set(z * (890 - 768) / 1100 + side, -z * 8 / 1100 - sy * .04 + Math.sin(t * .41) * .012 * sway, -z);
      if (glow) glow.material.uniforms.time.value = still ? 0 : t;
    } else {
      const near = ease(clamp(pass * 1.5)), z = near * 1.5 + pass * .3, f = 1 - near * (framed() ? .06 : .16), up = aspect < 1;
      let sh = 1110, sw = sh * aspect; const most = framed() ? 2060 : 1640; if (sw > most) { sw = most; sh = sw / aspect; }
      stage.frame(884, (up ? 1122 : Math.min(1122, 590 + sh * .5)) - sh * (1 - f) * .45, sw * f, sh * f);
      stage.cam.position.set(z * (884 - 850) / 1300 + sx * .09 + Math.sin(t * .3) * .04 * sway, sy * -.03, -z);
      pillars.forEach(m => { m.material.uniforms.tint.value = clamp((m.userData.z - z - .15) / .8); m.material.opacity = 1; });
    }
    if (bulbs) bulbs.material.uniforms.time.value = still ? 0 : t;
    gl.render(c.scene, c.cam); gilded(t, dt);
    if (petal.u && !still) {
      petal.u.time.value = t; petal.u.fall.value = drift; petal.u.show.value = mix(0, onStage && !evening ? .8 : .95, ease(clamp(curtain.open * 2 - 1)));
      petal.u.light.value.setRGB(...(c === stage ? [1.05, .95, .93] : [.98, .98, 1.08]));
      airCam.position.set(sx * .12, sy * -.08, 0); gl.clearDepth(); gl.render(air, airCam);
    }
  }
  // the curtain closes for a moment while the flower stage changes to the lake side, and closes again at the end
  const o = onStage ? Math.min(1 - ease(clamp(shut * 1.15)), ease(clamp((Math.abs(cut.top - H * .5) / H - .06) / .5))) : curtain.open;
  if (framed()) { const rest = c === stage ? mix(.82, .52, ease(clamp(pass * 1.5))) : .87; cloth.forEach(m => { m.material.uniforms.rest.value = rest; }); }
  if (o < 1 || framed()) {
    top.material.uniforms.big.value = framed() ? mix(1.1, .56, ease(o)) : .92;      // open: the border draws up and leaves the view free
    top.material.uniforms.up.value = framed() ? 0 : .62 * ease(clamp(o * 1.4)); top.material.uniforms.time.value = still ? 0 : t;
    gl.clearDepth();
    cloth.forEach(m => { m.material.uniforms.open.value = o; m.material.uniforms.time.value = still ? 0 : t; });
    gl.render(velvet, flat);
  }
}

new ResizeObserver(size).observe(canvas); size();
picture('pelmet').then(m => { top.material.uniforms.map.value = m; }).catch(() => {}).then(() => {
requestAnimationFrame(draw); requestAnimationFrame(() => root.classList.add('cloth'));
});
await Promise.all([loadPalace(), loadWords()]); size(); gl.compile(palace.scene, palace.cam);
Object.values(flowers).forEach(m => gl.initTexture(m.material.uniforms.map.value));
palace.scene.children.forEach(m => m.material.uniforms && m.material.uniforms.map && gl.initTexture(m.material.uniforms.map.value));
root.classList.add('ready'); loadPetals().then(size).catch(e => console.warn(e));
addEventListener('open-curtain', () => { openedAt = performance.now(); });
if (root.classList.contains('asked')) openedAt = performance.now();
loadStage().catch(e => console.warn(e));
