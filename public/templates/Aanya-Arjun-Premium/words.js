/* Solid gold words that float in the scene. Each line is one picture of the text, stacked in many thin layers, so it has a real thickness when it turns.
   They live in their own space in front of the photograph: distance 5 = resting place, where 1 screen pixel is 1 letter pixel. */
import * as THREE from 'three';

const FAR = 5, FOV = 34, EM = 20, PAD = 9;      // letters are drawn at 20px and enlarged: that size has the sturdy strokes of this typeface
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const FACE = { show: '600 20px "Bodoni Moda","Bodoni MT",Didot,serif', soft: 'italic 500 20px "Cormorant Garamond",Georgia,serif', plain: '600 20px "Bodoni Moda","Bodoni MT",Didot,serif' };

export const wordsScene = new THREE.Scene(), wordsCam = new THREE.PerspectiveCamera(FOV, 1, .05, 60);
const plane = new THREE.PlaneGeometry(1, 1);
const VERT = `attribute float k;uniform vec2 box;uniform float thick;varying vec2 u;varying float layer;varying float turn;
  void main(){u=uv;layer=k;turn=modelViewMatrix[0][2];gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy*box,(k-1.)*thick,1.);}`;
const FRAG = `uniform sampler2D map;uniform vec2 px;uniform float show,time,write,soft;varying vec2 u;varying float layer,turn;
  float T(vec2 p,float b){return texture2D(map,p,b).r;}
  void main(){
    float a=smoothstep(.30,.62,T(u,-.5));if(a<.02)discard;
    float edge=write*1.25-.12,on=smoothstep(edge,edge-.12,u.x);a*=on*show;
    vec3 c;
    if(layer>.99){
      vec2 e=px*3.;vec2 g=vec2(T(u-vec2(e.x,0.),1.6)-T(u+vec2(e.x,0.),1.6),T(u-vec2(0.,e.y),1.6)-T(u+vec2(0.,e.y),1.6));
      vec3 n=normalize(vec3(g*1.15,.62));
      float up=dot(n,normalize(vec3(-.35,.8,.5))),v=smoothstep(.22,.80,u.y);
      vec3 gold=mix(vec3(.93,.66,.28),vec3(1.,.93,.74),v*.75+.15);
      c=gold*(.70+.52*smoothstep(-.35,.75,up));
      float sweep=u.x+u.y*.12-fract(time*.11)*2.6+.6-turn*2.2;c+=vec3(1.,.95,.82)*exp(-sweep*sweep*90.)*.42;
      c+=vec3(1.,.96,.86)*pow(max(up,0.),14.)*.35;
      c=mix(c,vec3(1.,.965,.89)*(.86+.16*up),soft);
    }else c=mix(vec3(.17,.065,.05),vec3(.66,.38,.13),layer*layer)*(.75+.5*u.y)*(1.+turn*1.5);
    c+=vec3(1.,.78,.40)*exp(-pow((u.x-edge+.06)*16.,2.))*step(write,.995)*.9;
    gl_FragColor=vec4(c,a);}`;
const SHADE = `uniform sampler2D map;uniform vec2 px;uniform float show,write,soft;varying vec2 u;varying float layer,turn;
  void main(){float a=0.;for(int i=0;i<8;i++){float t=float(i)*.785;a+=texture2D(map,u+vec2(cos(t),sin(t))*px*(i%2==0?26.:58.)+vec2(0.,px.y*14.),4.4).r;}
    vec2 q=smoothstep(vec2(0.),vec2(.10,.24),u)*smoothstep(vec2(0.),vec2(.10,.24),1.-u);
    gl_FragColor=vec4(.055,.02,.06,min(a*mix(.24,.40,soft),.82)*show*q.x*q.y*smoothstep(0.,.7,write));}`;

function line({ t, size = 1, face = 'show' }, small, sharp) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = FACE[face];
  const w = x.measureText(t).width + PAD * 2, h = EM * 1.25 + PAD * 2, k = Math.min((small ? 1400 : 2048) / w, size < .7 ? 6 : 14);
  c.width = Math.round(w * k); c.height = Math.round(h * k); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  x.scale(k, k); x.font = FACE[face]; x.textBaseline = 'alphabetic'; x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = face === 'show' ? .34 : .16; x.lineJoin = 'round';
  x.fillText(t, PAD, PAD + EM * .93); x.strokeText(t, PAD, PAD + EM * .93);
  const map = new THREE.CanvasTexture(c); map.anisotropy = sharp; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter;
  const n = face === 'show' ? (small ? 12 : 20) : 6, g = new THREE.InstancedBufferGeometry(); g.index = plane.index; g.setAttribute('position', plane.attributes.position); g.setAttribute('uv', plane.attributes.uv);
  g.setAttribute('k', new THREE.InstancedBufferAttribute(new Float32Array(n).map((_, i) => (i + 1) / n), 1)); g.instanceCount = n;
  const u = { map: { value: map }, px: { value: new THREE.Vector2(1 / c.width, 1 / c.height) }, box: { value: new THREE.Vector2(w, h) }, thick: { value: face === 'show' ? 4.2 : 1.6 }, show: { value: 1 }, time: { value: 0 }, write: { value: 0 }, soft: { value: face === 'show' ? 0 : 1 } };
  const opt = { uniforms: u, vertexShader: VERT, transparent: true, depthTest: false, depthWrite: false };
  const body = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...opt, fragmentShader: FRAG })), g1 = g.clone(); g1.instanceCount = 1;
  const shade = new THREE.Mesh(g1, new THREE.ShaderMaterial({ ...opt, fragmentShader: SHADE })); shade.position.z = -3;
  body.frustumCulled = shade.frustumCulled = false; body.renderOrder = 2; shade.renderOrder = 1;
  const o = new THREE.Group(); o.add(shade, body); Object.assign(o.userData, { u, w: w - PAD * 2, size, x: 0, y: 0 }); return o;
}

/* lines(up) gives the lines for an upright or a wide screen; place = [middle (0 top..1 bottom), widest, tallest] as parts of the screen */
export function words(lines, wide, upright, small, sharp) {
  const g = new THREE.Group(); wordsScene.add(g); g.visible = false; let was = null, unit = 1, H = 1, y0 = 0;
  return {
    size(W, h, tall) {
      if (was !== tall) { g.children.slice().forEach(o => { g.remove(o); o.userData.u.map.value.dispose(); }); lines(tall).filter(l => l.t).forEach(l => g.add(line(l, small, sharp))); was = tall; }
      const [mid, w, hh] = tall ? upright : wide, step = o => o.userData.size * EM * (o.userData.size < .7 ? 1.5 : 1.16), all = g.children.reduce((a, o) => a + step(o), 0);
      const s = Math.min(...g.children.map(o => W * w / (o.userData.w * o.userData.size)), h * hh / all);      // screen pixels for one letter unit
      H = h; unit = 2 * FAR * Math.tan(FOV * Math.PI / 360) / h; y0 = (.5 - mid) * h * unit; let y = all / 2;
      g.children.forEach(o => { y -= step(o) / 2; o.userData.y = y * s * unit; o.userData.s = o.userData.size * s * unit; y -= step(o) / 2; });
    },
    /* come 0..1: arrives from the distance; go 0..1: passes the viewer, the lines parting on both sides */
    pose(come, go, t, sx, sy) {
      const s = ease(clamp(come)), q = clamp(go) ** 1.7; g.visible = s > .005 && q < .985; if (!g.visible) return false;
      g.position.set(0, y0 * mix(1, .55, q), -mix(17, FAR, s) + q * 4.6); g.rotation.set(mix(-.55, -.03, s) + sy * .10 + Math.sin(t * .5) * .018 + q * .25, mix(.7, 0, s) + sx * .26 + Math.sin(t * .42) * .085, 0);
      g.children.forEach((o, i) => {
        const d = o.userData, side = i % 2 ? 1 : -1; o.scale.setScalar(d.s); o.position.set(side * q * .55, d.y * (1 + q * .9), (i - (g.children.length - 1) / 2) * .07 + Math.sin(t * .6 + i * 1.8) * .03);
        o.rotation.y = side * q * .55; d.u.time.value = t + i * .5; d.u.write.value = clamp((come * 1.5 - .42 - i * .1) / .8); d.u.show.value = clamp((1 - q) * 3.2) * clamp(s * 4);
      });
      return true;
    },
    only(yes) { g.visible = g.visible && yes; },
  };
}
