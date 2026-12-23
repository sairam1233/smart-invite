/* Lotus Lake: a wedding invitation as a boat trip. One real scene, measured in metres; scrolling moves the guest.
   This file: the lake at sunrise, the temple with its elephants, bells and doors, and the loop that draws every picture. evening.js: everything after the wedding date.
   Order of work: sky, mountains, water and boat first, so the page moves about a second after it opens; the temple is made ready in the background while the mountains rise. */
import * as THREE from 'three';
const {mergeGeometries}=THREE;

history.scrollRestoration='manual';scrollTo(0,0);
const $=id=>document.getElementById(id), root=document.documentElement, calm=matchMedia('(prefers-reduced-motion: reduce)').matches, lite=Math.min(innerWidth,innerHeight)<600;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647, pick=a=>a[rnd()*a.length|0];
const breathe=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
/** during background work: hand over to the next picture whenever a few milliseconds are used up, so the movement stays smooth */
let spent=0;const pause=async()=>{if(performance.now()-spent>7){await breathe();spent=performance.now()}};

THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure;float p=max(color.r,max(color.g,color.b));if(p<.76)return color;float q=1.-.0576/(p-.52);color*=q/p;return mix(vec3(q),color,1./(.15*(p-q)+1.)); }'); // colours stay true; only the very bright ones are softened
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio,2);renderer.setPixelRatio(ratio);renderer.toneMapping=THREE.CustomToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
renderer.debug.checkShaderErrors=false; // asking for errors makes the browser wait for every single program
$('stage').append(renderer.domElement);
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(45,1,.1,900);
camera.layers.enable(1); // layer 1 = seen by the guest, left out of the mirror picture on the water
const HAZE=new THREE.Color('#d9b3a8');scene.fog=new THREE.Fog(HAZE,16,250);scene.fog.color=HAZE; // one colour for the haze everywhere

/* ---------- loading ---------- */
const again=async f=>{for(let i=0;;i++)try{return await f()}catch(e){if(i>2)throw e;await new Promise(r=>setTimeout(r,700*(i+1)))}}; // a lost file is asked for again
const TL=new THREE.ImageBitmapLoader().setOptions({imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});
const tex=(f,wrap=true)=>again(()=>TL.loadAsync('assets/'+f)).then(b=>{const t=new THREE.Texture(b);t.flipY=false;t.needsUpdate=true;t.wrapS=t.wrapT=wrap?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t});
/** a height picture: two colour channels hold one exact number between lo and hi (metres) */
const heights=(f,lo,hi)=>again(async()=>{const r=await fetch('assets/'+f);if(!r.ok)throw Error(f);const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas'),w=c.width=b.width,h=c.height=b.height,g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0);const d=g.getImageData(0,0,w,h).data,z=new Float32Array(w*h),empty=new Uint8Array(w*h);for(let i=0;i<w*h;i++){z[i]=lo+(hi-lo)*(d[i*4]*256+d[i*4+1])/65535;empty[i]=d[i*4+2]>127}return{w,h,z,empty}}); // blue marks points with nothing visible around them

/* ---------- small helpers ---------- */
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t};
const std=o=>new THREE.MeshStandardMaterial({roughness:.9,...o}), matte=o=>new THREE.MeshLambertMaterial(o);
const box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed();
const lathe=(pts,n=24)=>{const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n).toNonIndexed();return g};
const add=(geo,mat,parent=scene,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m};
/** lay a repeating surface on any shape without stretching: size = metres for one picture */
function boxUV(g,size){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));const[u,v]=b>a&&b>c?[p.getX(i),p.getZ(i)]:a>c?[p.getZ(i),p.getY(i)]:[p.getX(i),p.getY(i)];uv[i*2]=u/size;uv[i*2+1]=v/size}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g}
const E=new THREE.Euler(),Q=new THREE.Quaternion();
function instanced(geo,mat,list,parent=scene,cast=false){const m=new THREE.InstancedMesh(geo,mat,list.length),c=new THREE.Color(),M=new THREE.Matrix4();
  list.forEach((p,i)=>{M.compose(new THREE.Vector3(p.x,p.y||0,p.z),Q.setFromEuler(E.set(p.rx||0,p.r||0,p.rz||0,'YXZ')),new THREE.Vector3(p.s||1,p.sy||p.s||1,p.s||1));m.setMatrixAt(i,M);if(p.c)m.setColorAt(i,c.set(p.c))});
  m.castShadow=cast;m.receiveShadow=cast;m.frustumCulled=false;parent.add(m);return m}
/** clean outlines on carved pictures; where the surface turns away from the photograph, real stone in the same colour takes over */
function carve(m,wide,side){const first=m.onBeforeCompile;m.onBeforeCompile=(s,g)=>{first?.(s,g);Object.assign(s.uniforms,{pix:U.pix,sideMap:{value:side}});
  if(side)s.vertexShader='attribute float side;varying float vS;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=side;vP=position;');
  s.fragmentShader='uniform float pix;'+(side?'uniform sampler2D sideMap;varying float vS;varying vec3 vP;':'')+'\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 gx=dFdx(vMapUv),gy=dFdy(vMapUv);float lim=max(vViewPosition.z,.1)*pix*${(1.4/wide).toFixed(5)};gx*=min(1.,lim/max(length(gx),1e-8));gy*=min(1.,lim/max(length(gy),1e-8));vec4 tx=textureGrad(map,vMapUv,gx,gy);
  ${side?'vec3 around=textureLod(map,vMapUv,5.).rgb,st=texture2D(sideMap,vP.zy/1.7).rgb/vec3(.67,.385,.195);tx.rgb=mix(tx.rgb,around*st*.82,vS);':''}diffuseColor*=tx;`)};return m}
/** photo + height picture -> a real carved surface, in full detail and in a quarter of it for when it is far away */
const carved=[];
function relief(H,place,back,[from,to]=[-1,2]){const{w,h,z,empty}=H,pos=new Float32Array(w*h*3),uv=new Float32Array(w*h*2);
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){const u=i/(w-1),v=1-j/(h-1);pos.set(place(u,v,z[k]),k*3);uv[k*2]=u;uv[k*2+1]=v}
  const weave=n=>{const idx=[],rows=[];for(let j=0;j<h-1;j+=n){rows.push([pos[j*w*3+1],idx.length]);for(let i=0;i<w-1;i+=n){const i2=Math.min(i+n,w-1),j2=Math.min(j+n,h-1)*w,a=j*w+i,b=j*w+i2,c=j2+i,e=j2+i2;if(empty&&empty[a]&&empty[b]&&empty[c]&&empty[e])continue;back?idx.push(a,b,c,b,e,c):idx.push(a,c,b,b,c,e)}}return{index:new THREE.BufferAttribute(new Uint32Array(idx),1),rows}},fine=weave(1),coarse=weave(2);
  const side=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*w+i;let q=0;for(const[b,ok]of[[a-1,i>0],[a+1,i<w-1],[a-w,j>0],[a+w,j<h-1]])if(ok)q=Math.max(q,Math.abs(pos[a*3+2]-pos[b*3+2])/Math.hypot(pos[a*3]-pos[b*3],pos[a*3+1]-pos[b*3+1]));side[a]=ss(1.3,2.8,q)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('side',new THREE.BufferAttribute(side,1));g.setIndex(fine.index);g.computeVertexNormals();carved.push({g,fine,coarse,from,to});return g}
/** full detail only where the guest is near, and nothing above the top of the screen */
function detail(p,top){for(const{g,fine,coarse,from,to}of carved){const f=p>=from&&p<=to?fine:coarse;let k=0;while(k<f.rows.length-1&&f.rows[k+1][0]>top)k++;if(g.index!==f.index)g.setIndex(f.index);g.setDrawRange(f.rows[k][1],Infinity)}}

/** the shortest time between two pictures on this screen; battery savers allow only 30 a second, and that is not a reason to lose sharpness */
let beat=99;{let a=0;const look=t=>{if(t>a&&a)beat=Math.min(beat,t-a);a=t;if(!root.classList.contains('open'))requestAnimationFrame(look)};requestAnimationFrame(look)}

const SEED=lite?[946568927,690177333,645047323,1281840243,2013033965,1730131417]:[1853756701,1052291308,224021898,1858566774,373618906,845545751]; // where the dice stand before each group of flowers, so everything always grows in the same place
/* ---------- where things are ---------- */
const ZT=-50, G=.9, F=2.9, EAVE=F+(1425-975)/73*1.1; // temple front; ground of the island; floor of the porch; under the porch roof
const LAKE=ZT+52; // the boat starts here
const first=Promise.all(['sky.webp','planks.webp','velvet.webp','metal.webp'].map(f=>tex(f)).concat(['range-far.webp','range.webp','hills.webp'].map(f=>tex(f,false)))); // all that the opening needs
const later=()=>Promise.all([tex('temple.webp',false),heights('temple-h.png',-10,2),tex('porch.webp',false),heights('porch-h.png',-2.5,.5),tex('elephant.webp',false),heights('elephant-h.png',0,1.4),tex('elephant-far.webp',false),heights('elephant-far-h.png',0,1.4),tex('blocks.webp'),tex('stone.webp'),tex('paving.webp'),tex('../../temple-3d/assets/door.webp',false),tex('ledge.webp')]);
const U={time:{value:0},grow:{value:1},pix:{value:.001},boat:{value:new THREE.Vector3(0,0,25)},warm:{value:0},eve:{value:0},night:{value:0},moon:{value:new THREE.Vector3(.2,.28,-.94)},glint:{value:new THREE.Color(1,.62,.32)},glare:{value:1},spots:{value:[0,1,2,3].map(()=>new THREE.Vector3(0,1e4,1))}}; // warm: how far the morning has come; eve: from golden evening to red sunset; night: 0..1; glint: light that sparkles on the water; glare: strength of the sun

/* ---------- sky: one sunrise picture around the guest ---------- */
const SUN_AZ=-11*Math.PI/180, SUN_EL=5.7*Math.PI/180, sunDir=new THREE.Vector3(Math.sin(SUN_AZ)*Math.cos(SUN_EL),Math.sin(SUN_EL),-Math.cos(SUN_AZ)*Math.cos(SUN_EL));
const [skyT,planks,velvet,metalT,...ranges]=await first;skyT.wrapS=THREE.MirroredRepeatWrapping;skyT.wrapT=THREE.ClampToEdgeWrapping;
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{map:{value:skyT},time:U.time,warm:U.warm,eve:U.eve,night:U.night,glare:U.glare,moon:U.moon,haze:{value:HAZE},sun:{value:sunDir}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform sampler2D map;uniform float time,warm,eve,night,glare;uniform vec3 haze,sun,moon;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 v=normalize(d);float az=degrees(atan(v.x,-v.z)),el=degrees(asin(clamp(v.y,-1.,1.)));
   vec2 q=vec2((az+11.)/118.+.353,max(el,.1)/47.);vec3 s=texture2D(map,vec2(q.x,min(q.y,.985))).rgb;
   s=mix(s,vec3(.30,.31,.52),smoothstep(.8,1.7,q.y)*.6);
   s*=mix(vec3(.94,.93,1.02),vec3(1.12,1.06,.99),warm);
   float L=dot(s,vec3(.3,.59,.11));
   if(eve>0.){vec3 a=mix(vec3(L),s,1.2)*vec3(1.07,.88,.70),b=mix(vec3(L),s,1.3)*mix(vec3(1.06,.58,.40),vec3(.46,.36,.60),smoothstep(3.,27.,el));s=mix(s,mix(a,b,smoothstep(.35,1.,eve)),smoothstep(0.,.3,eve));}
   float g=max(dot(v,sun),0.);s+=glare*vec3(1.,.55-.17*eve,.22-.12*eve)*(pow(g,900.)*1.5+pow(g,60.)*.16+pow(g,9.)*.07);
   if(night>0.){vec3 n=mix(vec3(.115,.120,.225),vec3(.016,.026,.085),smoothstep(0.,30.,el))+L*L*vec3(.10,.09,.15)*(1.-smoothstep(14.,34.,el)*.6);
    vec2 c=vec2(az,el)*1.15,i=floor(c),f=fract(c)-.5;float r=h(i);vec2 o=vec2(h(i+3.1),h(i+7.7))*.7-.35;f.x*=cos(radians(el));n+=smoothstep(.45,1.,night)*step(.80,r)*smoothstep(mix(.035,.10,pow(fract(r*37.),3.)),.0,length(f-o))*(.6+.4*sin(time*(1.+r*2.)+r*40.))*smoothstep(3.,15.,el)*vec3(.95,.96,1.);
    float m=acos(clamp(dot(v,moon),-1.,1.))*57.2958;vec3 mx=normalize(cross(vec3(0.,1.,0.),moon)),my=cross(moon,mx);vec2 q2=vec2(dot(v,mx),dot(v,my))*57.2958/1.5;
    float sea=smoothstep(.55,.2,length(q2-vec2(-.25,.3)))*.5+smoothstep(.4,.12,length(q2-vec2(.3,.05)))*.4+smoothstep(.3,.1,length(q2-vec2(-.1,-.35)))*.3;
    s=mix(s,n,night);float up=smoothstep(.45,.9,night);s+=up*vec3(.62,.66,.85)*(exp(-m*.55)*.30+exp(-m*.12)*.10);s=mix(s,vec3(1.,.965,.88)*(1.-sea*.2),smoothstep(1.56,1.46,m)*up);}
   s=mix(s,haze,(1.-smoothstep(0.,3.2,el))*.42);
   s+=(h(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(s,1.);
   #include <colorspace_fragment>
  }`}));scene.add(sky);
/* mountains: three layers at real distances, so they rise one after the other and slide past each other as the boat moves */
const LAND=[];
ranges.forEach((map,i)=>{const[R,a0,a1,top]=[[560,-70,70,15],[430,-70,70,15],[300,-52.7,65.3,5.4]][i],high=R*Math.tan(top*Math.PI/180),g=new THREE.PlaneGeometry(1,1,90,1),p=g.attributes.position,uv=g.attributes.uv;map.wrapS=THREE.MirroredRepeatWrapping;
 for(let k=0;k<p.count;k++){const d=p.getX(k)*180,a=d*Math.PI/180,y=p.getY(k)+.5;p.setXYZ(k,Math.sin(a)*R,y*high,-Math.cos(a)*R);uv.setXY(k,(d-a0)/(a1-a0),y)}
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false}));m.position.z=ZT/2;m.frustumCulled=false;m.renderOrder=i-9;scene.add(m);LAND.push({m,high})});

/* ---------- light ---------- */
const hemi=new THREE.HemisphereLight('#f4e6ea','#75666a',1.95);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffd9b4',1.9);sun.position.set(-28,27,ZT+40);sun.target.position.set(0,2,ZT+4);scene.add(sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-22,right:22,top:26,bottom:-18,near:5,far:110});sun.shadow.bias=-.0008;sun.shadow.normalBias=.06;
const fill=new THREE.DirectionalLight('#ffd6cc',.4);fill.position.set(20,12,30);scene.add(fill);
const dawn=new THREE.DirectionalLight('#ffb27a',1.5);dawn.position.set(-20,26,-100);scene.add(dawn);
/* brass and gold: how polished metal looks on a ball in this light, painted once and put on every metal thing. It costs almost nothing, also on a phone */
const metals=[],metal=color=>{const m=new THREE.MeshMatcapMaterial({matcap:metalT,color});metals.push([m,m.color.clone()]);return m},brass=metal('#d9984a'),gold=metal('#f2b64f');

/* ---------- shared small pictures ---------- */
const glowTex=canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,210,130,.95)');r.addColorStop(.22,'rgba(255,165,75,.38)');r.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const flameTex=canvasTex(64,128,g=>{const r=g.createRadialGradient(32,88,2,32,78,40);r.addColorStop(0,'#fffbe6');r.addColorStop(.35,'#ffd26a');r.addColorStop(.75,'#ff7a1e');r.addColorStop(1,'#ff5a0000');g.fillStyle=r;g.filter='blur(1.5px)';g.beginPath();g.moveTo(32,6);g.bezierCurveTo(42,48,52,70,49,94);g.bezierCurveTo(46,120,18,120,15,94);g.bezierCurveTo(12,70,22,48,32,6);g.fill()});
const flameMat=new THREE.SpriteMaterial({map:flameTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}),glowMat=new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.75});
const flames=[];function flame(x,y,z,s,parent=scene,halo=5){const f=new THREE.Sprite(flameMat);f.center.set(.5,.1);f.position.set(x,y,z);f.userData.s=s;f.scale.set(s*.45,s,1);const g=new THREE.Sprite(glowMat);g.position.set(x,y+s*.4,z);g.scale.setScalar(s*halo);parent.add(f,g);flames.push(f)}
{const g=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.5,fog:false}));g.position.copy(sunDir).multiplyScalar(280);g.position.z+=ZT/2;g.scale.setScalar(120);g.renderOrder=-5;scene.add(g);LAND.sun=g} // the glare spills over the ridges
const F1=['#f08a12','#f59f1e','#e67a0c'],F2=['#ffc62e','#f8b81c','#ffd24a'],WHITE=['#fff4e4','#f6ead6','#fffaf0'];
/** a marigold: rings of small ruffled petals that bend over each other into a ball, darker towards their roots */
seed=11;const [marigold,flower]=[lite?1:2,1].map(A=>{const pos=[],nor=[],col=[],core=new THREE.IcosahedronGeometry(.74,1).attributes.position;for(let i=0;i<core.count;i++){const x=core.getX(i),y=core.getY(i),z=core.getZ(i);pos.push(x,y*.82,z);nor.push(x,y,z);col.push(.62,.4,.5)}
 [[5,.12,.93],[9,.5,.98],[13,.95,1.02],[14,1.42,1],[11,1.88,.92]].forEach(([n,t,len],q)=>{for(let k=0;k<n;k++){const a=(k+q*.5+(rnd()-.5)*.4)/n*6.283,l=len-.1+rnd()*.24,W=.26+rnd()*.12,ph=rnd()*6,u=new THREE.Vector3(-Math.sin(a),0,Math.cos(a)),tilt=(rnd()-.5)*.62,at=(i,j)=>{const x=i/A*2-1,v=j/2,T=t+tilt+.52*v*v,d=new THREE.Vector3(Math.sin(T)*Math.cos(a),Math.cos(T),Math.sin(T)*Math.sin(a)),r=lerp(.5,l,Math.sin(v*1.45))+.1*v*Math.sin(x*4+ph);return{p:d.multiplyScalar(r).addScaledVector(u,x*W*(.45+.6*v)),v,x}};
  for(let j=0;j<2;j++)for(let i=0;i<A;i++)for(const[o,e]of[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){const c=at(i+o,j+e);pos.push(c.p.x,c.p.y*.88,c.p.z);const N=c.p.clone().normalize().addScaledVector(u,c.x*.35);N.y+=.2;N.normalize();nor.push(N.x,N.y,N.z);const s=(.6+.5*c.v*c.v)*(1-.1*c.x*c.x)*(.93+rnd()*.07);col.push(s,s*(.72+.28*c.v),s*(.8+.2*c.v))}}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return g}); // the second one, with fewer folds, is for the temple
const flowerMat=matte({vertexColors:true,side:THREE.DoubleSide});
/** flowers threaded along points; colours change every few flowers, as on a real garland */
function garland(pts,step,size,out,sets=[F1,WHITE],run=4){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n=Math.max(2,Math.round(c.getLength()/step));for(let i=0;i<=n;i++){const p=c.getPointAt(i/n);out.push({x:p.x+(rnd()-.5)*size*.3,y:p.y+(rnd()-.5)*size*.3,z:p.z+(rnd()-.5)*size*.3,s:size*(.9+rnd()*.25),r:rnd()*6,rx:rnd()*2,c:pick(sets[Math.floor(i/run)%sets.length])})}return out}

/* ---------- the water: a small mirrored picture of the scene, broken up by moving ripples ---------- */
const mirror=new THREE.WebGLRenderTarget(4,4,{colorSpace:THREE.SRGBColorSpace,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),eye=new THREE.PerspectiveCamera(),TM=new THREE.Matrix4(),BIAS=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),sheet=new THREE.Plane(),cutV=new THREE.Vector4(),cutQ=new THREE.Vector4();
mirror.isXRRenderTarget=true; // three.js then draws the mirror picture with the same programs as the screen, instead of making every program twice
const ripples=(()=>{seed=SEED[0];const n=256,d=new Uint8Array(n*n*4),W=[];for(let i=0;i<34;i++){const a=rnd()*6.283,k=2+rnd()*13,x=Math.round(Math.cos(a)*k),y=Math.round(Math.sin(a)*k);if(x||y){const p=rnd()*6.283,a=1/Math.hypot(x,y),t=[0,1,2,3].map(()=>new Float32Array(n));for(let q=0;q<n;q++){const u=x*q/n*6.283185+p,v=y*q/n*6.283185;t[0][q]=Math.cos(u)*a;t[1][q]=Math.sin(u)*a;t[2][q]=Math.cos(v);t[3][q]=Math.sin(v)}W.push([x,y,...t])}}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){let gx=0,gy=0;for(const[x,y,cu,su,cv,sv]of W){const c=cu[i]*cv[j]-su[i]*sv[j];gx+=c*x;gy+=c*y}const o=(j*n+i)*4;d[o]=clamp(128+gx*15,0,255);d[o+1]=clamp(128+gy*15,0,255);d[o+2]=255;d[o+3]=255}
 const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();
const water=new THREE.Mesh(new THREE.PlaneGeometry(1300,1300).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{refl:{value:mirror.texture},tm:{value:TM},rip:{value:ripples},time:U.time,boat:U.boat,sun:{value:sunDir},haze:{value:HAZE},warm:U.warm,night:U.night,glint:U.glint},
 vertexShader:'uniform mat4 tm;varying vec4 t;varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;t=tm*vec4(w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:`uniform sampler2D refl,rip;vec3 at(vec2 u,float s){vec3 c=texture2D(refl,u,s).rgb;return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
	 uniform float time,warm,night;uniform vec3 boat,sun,haze,glint;varying vec4 t;varying vec3 w;
 void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 p=w.xz;
  float bt=(3.05-(w.z-boat.z))/6.7,bw=.93*(bt<.35?.86+.14*bt/.35:pow(max(0.,1.-pow((bt-.35)/.65,2.6)),.72));if(bt>0.&&bt<1.&&abs(w.x-boat.x)<bw-.05)discard; // no lake inside the boat
  vec2 n=(texture2D(rip,p*.045+vec2(time*.006,time*.011)).xy+texture2D(rip,p*.13+vec2(-time*.013,time*.009)).xy+mix(vec2(.502),texture2D(rip,p*.41+vec2(time*.02,-time*.016)).xy,1.-smoothstep(6.,34.,D))*.7)-1.355;
  n*=.105*mix(1.,.12,smoothstep(12.,150.,D));
  vec2 b=p-boat.xy*vec2(1.,0.)-vec2(0.,boat.z);float back=b.y+3.4,side=abs(b.x)-.3*max(back,0.)-.12;n+=vec2(sign(b.x),.5)*sin(side*8.)*exp(-side*side*2.2)*exp(-max(back,0.)*.16)*smoothstep(-.4,.5,back)*.12*boat.y; // the boat's wake
  vec3 N=normalize(vec3(n.x,1.,n.y));float c=max(dot(N,V),0.),fr=.02+.98*pow(1.-c,5.);
  vec2 uv=t.xy/t.w+n*vec2(.32,.6)*min(1.,6./D+.12);uv=clamp(uv,.002,.998);float soft=1.2+.7*smoothstep(2.,20.,D);vec3 R=(at(uv,soft)*2.+at(uv+vec2(.0015,.007),soft)+at(uv-vec2(.0015,.007),soft))*.25;
  vec3 deep=mix(vec3(.012,.052,.060),vec3(.020,.075,.078),warm)*(1.-night*.8);vec3 col=mix(deep,R,clamp(fr*1.05+.20,0.,1.));
  vec3 H=normalize(V+sun);col+=glint*pow(max(dot(N,H),0.),420.)*1.7*smoothstep(3.,14.,D);
  col=mix(col,R,smoothstep(60.,240.,D));gl_FragColor=vec4(min(col,vec3(1.)),1.);
  #include <colorspace_fragment>
 }`}));water.layers.set(1);scene.add(water);
function drawMirror(){const c=camera;eye.fov=c.fov;eye.aspect=c.aspect;eye.near=c.near;eye.far=c.far;eye.projectionMatrix.copy(c.projectionMatrix);eye.projectionMatrixInverse.copy(c.projectionMatrixInverse);
 const d=c.getWorldDirection(new THREE.Vector3());eye.position.set(c.position.x,-c.position.y,c.position.z);eye.up.set(0,-1,0);eye.lookAt(c.position.x+d.x,-c.position.y-d.y,c.position.z+d.z);eye.updateMatrixWorld();
 TM.copy(BIAS).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
 // the near edge of the mirror picture lies exactly on the water, so nothing under it is drawn (E. Lengyel's oblique near plane)
 sheet.normal.set(0,1,0);sheet.constant=.03;sheet.applyMatrix4(eye.matrixWorldInverse);cutV.set(...sheet.normal,sheet.constant);const e=eye.projectionMatrix.elements;cutQ.set((Math.sign(cutV.x)+e[8])/e[0],(Math.sign(cutV.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cutV.multiplyScalar(2/cutV.dot(cutQ));e[2]=cutV.x;e[6]=cutV.y;e[10]=cutV.z+1;e[14]=cutV.w;
 detail(-9,1e3);renderer.setRenderTarget(mirror);renderer.render(scene,eye);renderer.setRenderTarget(null)}

/* what is built later in the background, but already known to the loop */
const temple=new THREE.Group();temple.position.set(0,-25,ZT);const lilies=new THREE.Group(),hinges=[],bells=[],shrine=[],herd=[];let pavilion=null,flag=null,flagRest=null,ready=false,stand=0,evening=null; // stand: seconds since the temple began to rise
const petU={time:U.time,cen:{value:new THREE.Vector3(0,3,0)},show:{value:0}};

/* ---------- the boat: built plank by plank, as a boatman would ---------- */
seed=SEED[1];const boat=new THREE.Group();scene.add(boat);
{const L=6.7,Z=t=>3.05-L*t,B=t=>(t<.35?.93*(.86+.14*t/.35):.93*Math.pow(Math.max(0,1-Math.pow((t-.35)/.65,2.6)),.72))+.02,S=t=>.52+.07*(1-t)**2+.64*Math.pow(Math.max(0,(t-.4)/.6),2.4),K=t=>-.15+.92*Math.pow(Math.max(0,(t-.6)/.4),2.5),BOARD=[[.142,.300],[.334,.482],[.514,.668],[.690,.852]],wood=()=>[pick(BOARD),rnd()*2];
 const teak=o=>new THREE.MeshPhongMaterial({map:planks,bumpMap:planks,bumpScale:1.1,vertexColors:true,...o}),old=teak({color:'#a8835f',specular:'#2c211b',shininess:16}),worn=teak({color:'#c79a6c',specular:'#453527',shininess:28}),parts=[],bright=[];
 /** a place on the inside of the hull: t from back to front, r from floor to edge, d = how far inside */
 const wall=(s,t,r,d)=>{const b=Math.max(.02,B(t)-.02),f=b*.6,k=K(t),h=S(t);return[s*Math.max(.004,f+(b-f)*Math.pow(r,.72)-d),k+(h-k)*Math.pow(r,1.2),Z(t)]};
 for(const s of[-1,1])for(let q=0;q<5;q++)for(let e=0;e<2;e++){const[[u0,u1],v0]=wood(),t0=e?.46+(q%2)*.12:0,t1=e?.992:.46+(q%2)*.12;parts.push(grid(e?26:9,4,(j,i)=>{const t=lerp(t0,t1,j/(e?25:8)),w=(s<0?i/3:1-i/3)*1.06,r=Math.min(1,(q+w)/5);return[wall(s,t,r,.02+.018*(1-w)),[lerp(u0,u1,w*.95),t*L/1.5+v0],(w>.88?.42:w<.06?.7:.94)*(.5+.5*Math.min(1,r*1.25))*(1-.45*ss(.76,.84,t)*(1-ss(.8,1,r)))]}))}
 // floor boards with dark gaps
 for(let q=0;q<7;q++){const[[u0,u1],v0]=wood();parts.push(grid(16,4,(j,i)=>{const t=lerp(.02,.8,j/15),f=B(t)*.585,x=lerp(1,-1,(q+[.02,.08,.92,.98][i])/7)*f;return[[x,K(t)+.05+(i%3?.004:0),Z(t)],[lerp(u0,u1,i/3),t*L/1.5+v0],(i%3?.92:.42)*(.62+.3*(1-Math.abs(x/f)**3))*(1-.6*ss(.7,.78,t))]}))}
 parts.push(grid(12,2,(j,i)=>{const t=lerp(0,.9,j/11);return[[(1-i*2)*B(t)*.62,K(t)+.02,Z(t)],[.13,j],.12]}));
 /** a timber with softened edges along a line of points; up = which way is its top */
 const timber=(pts,up,w,h,list,shade=1,thin=()=>1)=>{const[[u0,u1],v0]=wood(),V=pts.map(p=>new THREE.Vector3(...p)),c=.22,sec=[[-.5,.5-c],[-.5+c,.5],[.5-c,.5],[.5,.5-c],[.5,-.5+c],[.5-c,-.5],[-.5+c,-.5],[-.5,-.5+c]],lit=[.95,1.1,1.1,.95,.6,.5,.5,.6];let d=0;const at=V.map((p,j)=>{const T=V[Math.min(j+1,V.length-1)].clone().sub(V[Math.max(j-1,0)]).normalize(),U1=new THREE.Vector3(...(typeof up==='function'?up(j):up)),R=new THREE.Vector3().crossVectors(T,U1).normalize(),N=new THREE.Vector3().crossVectors(R,T).normalize();if(j)d+=p.distanceTo(V[j-1]);return{p,R,N,d}});
  for(let q=0;q<8;q++){const a=sec[q],b=sec[(q+1)%8],l=(lit[q]+lit[(q+1)%8])/2;list.push(grid(V.length,2,(j,i)=>{const{p,R,N,d}=at[j],[x,y]=i?a:b,k=thin(j/(V.length-1)),o=p.clone().addScaledVector(R,x*w*k).addScaledVector(N,y*h*k);return[o.toArray(),[lerp(u0,u1,(q+1-i)/8),d/1.5+v0],l*shade]}))}};
 const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 for(const s of[-1,1]){for(let i=0;i<9;i++){const t=.07+i*.087;timber(line(8,r=>wall(s,t,r*.95,.055)),()=>[-s,.35,0],.05,.045,parts,.8)} // ribs
  timber(line(40,t=>[s*(B(t)-.085),S(t)-.075,Z(t*.985)]),[0,1,0],.035,.075,parts,.85);
  timber(line(48,t=>[s*Math.max(.012,B(t)-.03),S(t)+.018,Z(t)]),[0,1,0],.125,.062,bright)} // the worn top edge
 for(const t of[.33,.55]){for(const o of[-.075,.075])timber(line(6,q=>[lerp(-1,1,q)*(B(t)-.06),S(t)-.13,Z(t)+o]),[0,1,0],.142,.05,bright,.95)} // seats
 // the closed deck at the bow, slightly arched
 const T0=.765,arch=(x,t)=>S(t)-.012+.055*(1-(x/B(t))**2);
 for(let q=0;q<9;q++){const[[u0,u1],v0]=wood();parts.push(grid(18,4,(j,i)=>{const t=lerp(T0,.99,j/17),b=B(t)-.05,x=clamp(lerp(1,-1,(q+[.015,.07,.93,.985][i])/9)*(B(T0)-.05),-b,b);return[[x,arch(x,t)+(i%3?.004:-.002),Z(t)],[lerp(u0,u1,i/3),t*L/1.5+v0],(i%3?1:.45)*(1-.25*ss(.93,.99,t))]}))}
 timber(line(12,q=>{const x=lerp(-1,1,q)*(B(T0)-.05);return[x,arch(x,T0)-.04,Z(T0)+.02]}),[0,1,0],.07,.12,bright);
 timber([[0,K(.95)-.02,Z(.97)],[0,.9,Z(1)+.03],[0,1.16,Z(1)-.03],[0,1.34,Z(1)-.09],[0,1.5,Z(1)-.19]],[0,0,1],.12,.15,bright,1,k=>1-.35*k); // stem
 // outside of the hull, seen when the guest steps over it
 for(const s of[-1,1])parts.push(grid(40,6,(j,i)=>{const t=j/39,q=s<0?i/5:1-i/5,w=wall(s,t,1-q,-.035);return[[w[0],Math.max(w[1],-.4),w[2]],[.334+q*.14,t*L/1.5],.7]}));
 add(mergeGeometries(parts),old,boat);add(mergeGeometries(bright),worn,boat);
 const shine=metal('#e9a94c');
 add(lathe([[0,0],[.055,0],[.06,.02],[.035,.04],[.05,.06],[.072,.1],[.066,.14],[.035,.18],[.018,.2],[.026,.22],[.016,.245],[0,.29]],20),shine,boat).position.set(0,1.46,Z(1)-.18);
 // velvet with a gold border, folded over the edge of the deck
 {const w=.46,far=.92,drop=.33,g=new THREE.PlaneGeometry(1,1,60,48),p=g.attributes.position,uv=g.attributes.uv,deck=(T0-far)*-L;for(let i=0;i<p.count;i++){const x=p.getX(i)*2*w,d=(.5-p.getY(i))*(deck+drop),t=Math.max(T0,far-d/L),h=Math.max(0,d-deck),r=ss(0,.07,h),wx=x*(d<deck?lerp(.62,1,ss(0,deck,d)):1),f=Math.sin(x*21+.6)*.5+Math.sin(x*37)*.3;p.setXYZ(i,wx,arch(wx,t)+.012-h+.012*f*(1-r)*ss(0,.2,d),Z(t)+.065*r+f*.032*r*ss(0,.25,h)+.02);{const q=(deck+drop-d)/.46,o=Math.max(0,q-.34)%1.24;uv.setXY(i,.5+x/.46,q<.34?q:.34+(o<.62?o:1.24-o))}}
  g.computeVertexNormals();const m=matte({map:velvet,side:THREE.DoubleSide,alphaTest:.4});velvet.wrapS=velvet.wrapT=THREE.MirroredRepeatWrapping;velvet.repeat.y=1;add(g,m,boat)}
 // brass lamp on the deck
 const t=.875,y=arch(0,t)+.02,l=lathe([[0,0],[.12,0],[.125,.015],[.1,.03],[.035,.05],[.024,.1],[.044,.125],[.05,.14],[.03,.16],[.022,.2],[.04,.225],[.03,.245],[.105,.285],[.128,.32],[.112,.316],[0,.29]],28);add(l,shine,boat).position.set(0,y,Z(t));flame(0,y+.31,Z(t),.17,boat);
 // flowers: hanging loops along both edges, a wreath and two long strings at the bow
 const f=[],edge=(s,t,d=0)=>[s*Math.max(.03,B(t)-.1-d),S(t)+.055,Z(t)];
 for(const s of[-1,1]){for(let i=0;i<9;i++){const a=.2+i*.0635,b=a+.0635,m=(a+b)/2,A=edge(s,a),C=edge(s,b),M=edge(s,m,.035);M[1]-=.15;garland([A,[lerp(A[0],M[0],.55),lerp(A[1],M[1],.72),lerp(A[2],M[2],.5)],M,[lerp(C[0],M[0],.55),lerp(C[1],M[1],.72),lerp(C[2],M[2],.5)],C],.047,.036,f,[F1,F2],6);garland([C,[C[0]-s*.01,C[1]-.17,C[2]]],.05,.034,f,[WHITE,F1],2);f.push({x:C[0],y:C[1]+.01,z:C[2],s:.055,c:F1[0],r:i})}
  garland([[s*.05,1.33,Z(1)-.02],[s*.13,1.17,Z(.985)],[s*.24,1.13,Z(.955)],[s*(B(.92)-.06),S(.92)+.07,Z(.92)],[s*(B(.86)-.06),S(.86)+.06,Z(.86)],[s*(B(.775)-.08),S(.775)+.055,Z(.775)]],.052,.04,f,[F1,WHITE,F2],5)}
 for(let i=0;i<12;i++){const a=i/12*6.283;f.push({x:Math.cos(a)*.085,y:1.33+Math.sin(i*2)*.008,z:Z(1)-.09+Math.sin(a)*.095,s:.044,c:pick(i%3?F1:WHITE),r:i,rx:i})}
 for(let i=0;i<10;i++){const q=.8+rnd()*.14,x=(rnd()-.5)*B(q)*1.3;if(Math.abs(x)>.16)f.push({x,y:arch(x,q)+.03,z:Z(q),s:.034,c:pick(pick([F1,F2])),r:rnd()*6})}
 instanced(marigold,flowerMat,f,boat);boat.traverse(o=>{o.layers.set(1);o.castShadow=o.receiveShadow=false})} // its reflection is hidden from the guest who sits in it

/* ---------- mist, birds ---------- */
seed=SEED[2];const mistTex=canvasTex(256,128,(g,w,h)=>{for(let i=0;i<70;i++){const x=40+rnd()*(w-80),y=h*.62+(rnd()-.5)*h*.42,r=14+rnd()*30,k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,'rgba(255,255,255,.12)');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(x-r,y-r,r*2,r*2)}});
const airy=m=>{m.onBeforeCompile=s=>{s.vertexShader='varying float wy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwy=(modelMatrix*vec4(position,1.)).y;');s.fragmentShader='varying float wy;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=smoothstep(.02,1.1,wy);')};return m}; // mist thins out before it touches the water
const mists=[];for(let i=0;i<(lite?14:24);i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),airy(new THREE.MeshBasicMaterial({map:mistTex,color:'#f3d3c4',transparent:true,depthWrite:false,fog:false,opacity:0}))),far=i%4===0;m.position.set((rnd()-.5)*(far?90:44),1.1+rnd()*.8,far?ZT-16-rnd()*40:LAKE-9-i*1.45);m.scale.set(20+rnd()*18,3.6+rnd()*2.6,1);if(far)m.scale.multiplyScalar(1.9);m.userData={x:m.position.x,z:m.position.z,v:.12+rnd()*.25,o:far?.75:.36+rnd()*.18};m.layers.set(1);scene.add(m);mists.push(m)}
const birds=new THREE.Group();{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.34,-.06,0,.34,.06,0,.34, 0,.02,-.16,0,.02,.12, -.36,0,-.2,-.34,0,.03,-.88,0,.08, .36,0,-.2,.34,0,.03,.88,0,.08],3));g.setIndex([0,1,2,3,5,4,4,5,6,5,7,6,3,4,8,4,9,8,8,9,10]);const m=new THREE.MeshBasicMaterial({color:'#4b4458',side:THREE.DoubleSide,fog:false});for(let i=0;i<9;i++){const b=new THREE.Mesh(g.clone(),m);b.userData={x:i%2?i*1.5:-i*1.5,z:i*1.4,ph:rnd()*6};birds.add(b)}}birds.visible=!calm;scene.add(birds);

/* ---------- the journey: scroll -> camera ---------- */
const BACK=2.9; // the guest sits this far behind the middle of the boat
const KEYS=[ // progress, camera x y z, look-at x y z, width of view (degrees, laptop)
 [0,   0,1.74,LAKE,    0,9,ZT, 40],
 [.08, 0,1.74,LAKE-.8, 0,8.8,ZT, 40],
 [.22, 0,1.74,-6,      0,6.2,ZT, 42],
 [.35, 0,1.76,-13.2,   -3.1,4.3,ZT+9, 43],
 [.45, 0,1.76,-18.8,   3.1,4.3,ZT+9, 43],
 [.55, 0,1.78,-24.6,   0,5,ZT+4, 44],
 [.66, 0,1.9,ZT+19.6,  0,6.4,ZT, 45],
 [.74, 0,3.1,ZT+13,    0,6.4,ZT, 45],
 [.82, 0,4.5,ZT+8,     0,6.1,ZT, 45],
 [.88, 0,4.75,ZT+7.3,  0,6,ZT, 43],
 [.96, 0,5.2,ZT+6.8,   0,5.34,ZT, 30.5],
 [1,   0,5.2,ZT+6.7,   0,5.34,ZT, 30]];
function pose(p){let i=0;while(i<KEYS.length-2&&p>KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],z=KEYS[Math.max(0,i-1)],c=KEYS[Math.min(KEYS.length-1,i+2)],h=b[0]-a[0],t=clamp((p-a[0])/h),out=[];
 for(let k=1;k<8;k++){const ma=i?(b[k]-z[k])/(b[0]-z[0])*h*.8:0,mb=i<KEYS.length-2?(c[k]-a[k])/(c[0]-a[0])*h*.8:0,t2=t*t,t3=t2*t;out.push((2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*ma+(-2*t3+3*t2)*b[k]+(t3-t2)*mb)}return out}
let W=0,H=0,tall=0;
function size(){const s=$('stage'),w=s.clientWidth,h=s.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;renderer.setSize(W,H,false);camera.aspect=W/H;tall=1-clamp((W/H-.5)/.9);root.style.setProperty('--u',.002556*H/(Math.tan(KEYS.at(-1)[7]*Math.PI/360)*(1+.45*tall))+'px'); // --u: one step of the open doorway, as wide as the last camera view shows it
 for(const h of herd)h.g.position.x=h.s*lerp(8.5,7.1,tall);if(root.classList.contains('open')&&temple.position.y>-.001)renderer.shadowMap.needsUpdate=true; // on upright screens the elephants stand closer in
 const k=(lite?.5:.6)*Math.min(ratio,1.5);mirror.setSize(Math.round(W*k),Math.round(H*k))}
new ResizeObserver(size).observe($('stage'));size();

/* ---------- the sound of a ghanta: struck brass, worked out once, then played at any strength and size ---------- */
const RATE=44100;let sound=null,ringing=null;
async function forge(){const n=RATE*9,out=[new Float32Array(n),new Float32Array(n)],mix=new Float64Array(n);
 // [pitch, loudness, seconds until it is gone]: a low hum, the clear strike note, and uneven overtones that fade first
 for(const[f,a,d]of[[.5,.22,13],[1,.62,12],[1.19,.18,7.5],[1.51,.22,6.5],[2,1,8.5],[2.52,.32,4.4],[2.67,.24,3.8],[3.01,.48,3.6],[4.17,.38,2.3],[5.43,.3,1.05],[6.8,.22,.7],[8.22,.15,.5],[9.7,.1,.34],[12.1,.07,.2]])for(const c of[0,1]){
  for(const side of[-1,1]){const w=(560*f*(1+c*.0006)+side*(.35+f*.22))*6.28318/RATE,k=Math.exp(-6.9/(d*RATE)),A=2*k*Math.cos(w),B=k*k;let y1=0,y2=-Math.sin(w+c)*a*.5;const o=out[c];for(let i=0;i<n;i++){const y=A*y1-B*y2;y2=y1;y1=y;o[i]+=y}}await breathe()}
 for(const o of out){let hi=0;for(let i=0;i<900;i++)o[i]+=(Math.random()*2-1)*Math.exp(-i/110)*.9;for(let i=0;i<40;i++)o[i]*=i/40;for(let i=0;i<n;i++){o[i]*=Math.min(1,(n-i)/30000);hi=Math.max(hi,Math.abs(o[i]))}for(let i=0;i<n;i++)o[i]*=.85/hi}
 ringing=out}
/** browsers allow sound only after the guest has touched the page once */
function wake(){try{if(!sound){const a=sound=new AudioContext(),dry=a.createGain(),wet=a.createGain(),hall=a.createConvolver(),press=a.createDynamicsCompressor(),n=a.sampleRate*2.4|0,h=a.createBuffer(2,n,a.sampleRate);
  for(let c=0;c<2;c++){const d=h.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l=lerp(Math.random()*2-1,l,.35+.5*t);d[i]=l*Math.pow(1-t,3.2)*(i<a.sampleRate*.012?0:1)}}
  hall.buffer=h;a.inn=a.createGain();dry.gain.value=.8;wet.gain.value=.34;a.inn.connect(dry).connect(press);a.inn.connect(hall).connect(wet).connect(press);press.threshold.value=-10;press.ratio.value=4;press.connect(a.destination)}
 if(sound.state!=='running')sound.resume()}catch{}}
for(const e of['pointerdown','pointerup','touchend','keydown'])addEventListener(e,wake,{passive:true});
/** one stroke: strength 0..1 makes it louder and brighter; small bells ring higher */
let strokes=0;function stroke(strength,size,x=0){strokes++;if(!sound||!ringing||sound.state!=='running')return;const a=sound,t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),p=a.createStereoPanner();if(!a.bell){a.bell=a.createBuffer(2,ringing[0].length,RATE);ringing.forEach((d,c)=>a.bell.copyToChannel(d,c))}
 s.buffer=a.bell;s.playbackRate.value=size>.8?1:size>.45?1.5*(1+x*.006):2.01*(1+x*.005);f.type='lowpass';f.frequency.value=1400+11000*strength*strength;g.gain.value=(size>.8?.9:.42)*Math.pow(strength,1.25);p.pan.value=clamp(x*.3,-.6,.6);s.connect(f).connect(g).connect(p).connect(a.inn);s.start(t)}

/* ---------- bells: every bell and its clapper is a pendulum; when they meet, it sounds ---------- */
let rung=false,doors=0,ringAt=-9,clock=0,held=null,byHand=false;
function swing(dt){const N=Math.max(1,Math.ceil(dt/.008)),h=dt/N;for(const b of bells){const touch=(b.s*.35)/b.l+.2;for(let n=0;n<N;n++){for(const i of[0,1]){
   let f=-b.w*b.w*Math.sin(b.a[i])-b.v[i]*.3;if(held?.b===b)f+=(held.to[i]-b.a[i])*150-b.v[i]*16;b.v[i]+=f*h;b.a[i]=clamp(b.a[i]+b.v[i]*h,-.8,.8);
   b.u[i]+=(-46*Math.sin(b.q[i])-b.u[i]*.7)*h;b.q[i]+=b.u[i]*h}
  const x=b.q[0]-b.a[0],y=b.q[1]-b.a[1],d=Math.hypot(x,y);if(d>touch){const nx=x/d,ny=y/d,hit=(b.u[0]-b.v[0])*nx+(b.u[1]-b.v[1])*ny;b.q[0]=b.a[0]+nx*touch;b.q[1]=b.a[1]+ny*touch;if(hit>0){b.u[0]-=hit*1.55*nx;b.u[1]-=hit*1.55*ny;b.v[0]+=hit*.04*nx;b.v[1]+=hit*.04*ny;if(hit>.28&&clock-b.last>.09){b.last=clock;stroke(clamp(hit/2.6,.12,1),b.s,b.b.position.x);if(byHand)open()}}}}
  const wind=calm?0:Math.sin(clock*.8*b.w+b.w)*.01;b.b.rotation.set(b.a[0]+wind,0,b.a[1]);b.c.rotation.set(b.q[0]-b.a[0],0,b.q[1]-b.a[1])}}
/** push a bell; the first stroke sounds at once, so the guest hears it the moment they touch it */
function push(b,power=1,side=0){b.v[0]+=1.55*power;b.v[1]+=side*1.2*power;b.u[0]-=.6*power;b.last=clock;stroke(clamp(.35+.6*power,0,1),b.s,b.b.position.x);for(const o of bells)if(o!==b)o.v[1]+=(rnd()-.5)*.5*power}
/** the doors open after the first stroke that comes from the guest, or when they scroll on without ringing */
function open(){if(rung)return;rung=true;ringAt=clock;root.classList.add('rung')}
function ringAll(power){if(!bells.length)return;push(bells[0],power);bells.slice(1).forEach((b,i)=>setTimeout(()=>{b.v[0]+=1.3*power;b.v[1]+=(i%2?-.5:.5)*power},90+i*70))}
$('ring').addEventListener('click',()=>{wake();byHand=true;ringAll(1);open();setTimeout(glide,900)});
/** after ringing the guest is carried to the doorway; touching or scrolling takes over at once */
let gliding=false;
function glide(){if(gliding||held||p>.93)return;gliding=true;const from=scrollY,to=dot(),t0=performance.now(),off=new AbortController(),stop=()=>{gliding=false;off.abort()};for(const e of['wheel','touchstart','pointerdown','keydown'])addEventListener(e,stop,{passive:true,signal:off.signal});const go=n=>{if(!gliding)return;const k=clamp((n-t0)/3800);scrollTo({top:lerp(from,to,k*k*(3-2*k)),behavior:'instant'});if(k<1)requestAnimationFrame(go);else stop()};requestAnimationFrame(go)}
/* touch, mouse and pen: tap a bell to ring it, or take hold, pull and let go */
const ray=new THREE.Raycaster(),spot=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,0,1)),place=new THREE.Vector3(),grip=new THREE.Vector3();
const aim=(x,y)=>{spot.set(x/W*2-1,1-y/H*2);ray.setFromCamera(spot,camera)};
/** which bell is under the finger; a little room around it makes small bells easy to touch */
function under(x,y,room){if(p<.7||q>.25)return null;let best=null,near=1e9;for(const b of bells){const o=b.m.getWorldPosition(place),r=.46*b.s;o.y+=.45*b.s;const e=o.clone().project(camera);if(e.z>1)continue;const X=(e.x+1)/2*W,Y=(1-e.y)/2*H,R=r/(2*o.distanceTo(camera.position)*Math.tan(camera.fov*Math.PI/360))*H,d=Math.max(Math.abs(x-X)/(R+room),Math.abs(y-Y)/(R*1.15+room));if(d<1&&d<near){near=d;best=b}}return best}
const pull=(x,y)=>{const b=held.b;aim(x,y);plane.constant=-b.b.getWorldPosition(place).z;const q=ray.ray.intersectPlane(plane,grip);if(!q)return;held.to[1]=clamp((q.x-held.x)/b.l,-.7,.7);held.to[0]=-clamp(Math.abs(q.y-held.y)/b.l,0,.7)};
function grab(e){if(e.button>0||e.target.closest?.('button'))return;const b=under(e.clientX,e.clientY,e.pointerType==='mouse'?3:16);if(!b)return;wake();byHand=true;aim(e.clientX,e.clientY);plane.constant=-b.b.getWorldPosition(place).z;const q=ray.ray.intersectPlane(plane,grip);if(!q)return;held={b,id:e.pointerId,x:q.x-Math.sin(b.a[1])*b.l,y:q.y,to:[...b.a],sx:e.clientX,sy:e.clientY,t:performance.now(),moved:0,side:clamp((q.x-b.b.position.x)/(.4*b.s),-1,1)};if(e.pointerType==='mouse'){e.preventDefault();root.style.cursor='grabbing'}}
function let_go(e){if(!held||e.pointerId!==held.id)return;const h=held;held=null;root.style.cursor='';if(e.type==='pointercancel')return;if(h.moved<9)push(h.b,.95,-h.side*.6);open();setTimeout(glide,h.moved<9?1100:1900)}
addEventListener('pointerdown',grab);addEventListener('pointerup',let_go);addEventListener('pointercancel',let_go);
let over=null;addEventListener('pointermove',e=>{if(held&&e.pointerId===held.id){held.moved=Math.max(held.moved,Math.hypot(e.clientX-held.sx,e.clientY-held.sy));if(held.moved>8)pull(e.clientX,e.clientY);return}
 if(e.pointerType!=='mouse')return;const b=under(e.clientX,e.clientY,0);if(b!==over){over=b;root.style.cursor=b?'grab':'';if(b)b.v[1]+=clamp(e.movementX*.02,-.35,.35)}},{passive:true}); // a mouse that brushes a bell sets it moving a little
/* a finger that starts on a bell and moves sideways pulls the bell; moving up or down still scrolls the page */
addEventListener('touchmove',e=>{if(!held)return;const t=e.touches[0],dx=Math.abs(t.clientX-held.sx),dy=Math.abs(t.clientY-held.sy);if(held.mine===undefined&&dx+dy>6)held.mine=dx>dy*.8;if(held.mine&&e.cancelable)e.preventDefault()},{passive:false});

/* ---------- every picture ---------- */
let p=0,s=0,prev=0,slow=0,late=30,frames=0,half=false,lastZ=LAKE;
const STOPS=window.invite.stops.length,STOP=86/600,dot=()=>root.scrollHeight/(700+86*STOPS)*600; // dot: how many dots of scrolling lead to the wedding date (the page's height is set in style.css)
let q=0,away=false,washed=-1; // q: which stop of the evening; away: back on the lake
const words=[['a',-1,.075],['hint',-1,.03],['b',.13,.25],['c',.33,.48],['ask',.79,.9],['date',.945,1+.2*STOP]];
const gaze=new THREE.Vector3();
/* the opening: the far mountains rise first, then the near ones and the hills, and the temple with everything on its island comes up out of the lake */
let opening=calm?99:0;const shade=new THREE.Matrix4(),lower=new THREE.Matrix4(),up=(x,a,b)=>{const t=clamp((x-a)/(b-a));return 1-Math.pow(1-t,4)*(1+4*t)};
function rise(){LAND.forEach(({m,high},i)=>m.position.y=-high*1.03*(1-up(opening,i*.22,2.1+i*.3)));LAND.sun.material.opacity=.5*up(opening,0,2)*U.glare.value;
 const e=up(stand,0,2.5);temple.position.y=-25*(1-e);sun.shadow.matrix.copy(shade).multiply(lower.makeTranslation(0,-temple.position.y,0));U.grow.value=up(stand,0,2.8);root.classList.toggle('lit',stand>1.7);return e}
/** the last view of the shrine (or of the lake, on the way back) melts away in a breath of golden light */
function melt(){renderer.render(scene,camera);const c=$('before'),v=renderer.domElement,o={duration:1300,easing:'ease-in-out'};c.width=v.width;c.height=v.height;c.getContext('2d').drawImage(v,0,0);c.animate({opacity:[1,0]},o);$('wash').animate({opacity:[0,.42,0]},o)}
function step(dt,t){clock+=dt;if(!calm)U.time.value=clock;
 const want=clamp(scrollY/dot(),0,1+STOPS*STOP);s=calm?want:lerp(s,want,1-Math.exp(-dt*4.2));p=Math.min(1,s);q=Math.max(0,(s-1)/STOP);{const lake=q>(away?.42:.5)&&!!evening;if(lake!==away){melt();away=lake}}if(evening)evening.update(dt,q,away);
 {const w=evening?0:ss(.24,.47,q);if(w!==washed)$('wash').style.opacity=washed=w} // golden light, only if the evening is not built yet
 {const k=dt*(p>.012?3:1);if(!calm&&root.classList.contains('open')){opening+=k;if(ready&&opening>.45)stand+=k}}const e=rise();let[x,y,z,lx,ly,lz,view]=away?evening.pose(q):pose(p);view+=3.2*(1-e);if(q>0&&!away){const k=ss(0,.5,q);z-=k*2.6;view-=k*9}const fov=2*Math.atan(Math.tan(view*Math.PI/360)*(1+.45*tall))*180/Math.PI;if(Math.abs(fov-camera.fov)>.001||camera.aspect!==camera.userData.a){camera.fov=fov;camera.userData.a=camera.aspect;camera.updateProjectionMatrix()}U.pix.value=2*Math.tan(camera.fov*Math.PI/360)/(H*ratio);const sea=away?1:1-ss(.655,.7,p);ly+=tall*2.2*(1-ss(.05,.2,p));lx*=1+tall*.9;
 const sway=calm?0:sea,rock=Math.sin(clock*.9)*.018*sway,nod=Math.sin(clock*.7+1)*.012*sway,heave=Math.sin(clock*1.1)*.022*sway;
 camera.position.set(x+rock*.6,y+heave,z);camera.up.set(rock*.45,1,0);camera.lookAt(lx,ly+nod*20,lz);
 const bz=away?z-BACK:Math.max(z-BACK,ZT+17.6),v=clamp(Math.abs(z-lastZ)/Math.max(dt,.001)/4);lastZ=z;boat.position.set(x*(away||p<.68?1:0),heave,bz);boat.rotation.set(nod,0,-rock);const w=U.boat.value;w.set(x,lerp(w.y,.3+v,1-Math.exp(-dt*2)),bz);
 U.warm.value=ss(.05,.62,p);sky.position.set(camera.position.x,0,camera.position.z);
 greet(dt,p);for(const h of herd)h.g.visible=away?z<70:p<.86;
 if(away){petU.cen.value.set(0,3.2,z-6.5);petU.show.value=evening.petals}else petU.cen.value.set(0,p>.7?F+2.6:3.4,p>.7?ZT+1.2:z-8.5);if(!away)petU.show.value=p<.7?ss(.2,.3,p)*(1-ss(.46,.53,p)):ss(.3,1.2,clock-ringAt)*(rung?1:0)*.95;
 for(const m of mists){const q=m.userData;if(away||m.away){const span=46,back=((q.z-z+6)%span+span)%span;m.position.z=away?z-6-span+back:q.z;m.away=away}m.position.x=q.x+Math.sin(clock*q.v*.3+q.x)*5;const d=z-m.position.z;m.material.opacity=Math.min(.95,q.o*lerp(1.9,.62,e))*ss(5,16,d)*(away?ss(52,38,d):1)*(1-U.warm.value*.72);m.visible=m.material.opacity>.01}
 birds.position.set(-26+((clock*1.5)%80),25,away?z-88:ZT-35);birds.children.forEach(b=>{const q=b.userData,f=Math.sin(clock*5+q.ph)*.4+.12,a=b.geometry.attributes.position;b.position.set(-q.z*1.1+ (q.x>0?.6:0),Math.sin(clock*.6+q.ph)*.3-q.z*.12,q.x);b.rotation.y=-Math.PI/2+.5;const f2=f*.4+Math.sin(clock*5+q.ph-.9)*.42;for(const k of[5,6,8,9])a.setY(k,f*.42);a.setY(7,f2);a.setY(10,f2);a.needsUpdate=true});
 if(flag){const a=flag.geometry.attributes.position;for(let i=0;i<a.count;i++){const q=flagRest[i*3];a.setZ(i,Math.sin(q*4.2-clock*5)*.13*q);a.setY(i,flagRest[i*3+1]-q*.1+Math.sin(q*3-clock*4)*.05*q)}a.needsUpdate=true}
 if(p>.925&&!rung&&ready){open();if(q<.4)ringAll(.8)}if(p<.6&&rung){rung=byHand=false;root.classList.remove('rung')}
 swing(dt);
 doors=lerp(doors,rung&&clock-ringAt>.5?1:0,1-Math.exp(-dt*1.5));for(const[h,q]of hinges)h.rotation.y=q*doors*1.62;
 for(const f of flames){const q=f.userData.s;f.scale.y=q*(1+(calm?0:Math.sin(clock*11+f.position.x*9+f.position.z*3)*.09))}
 for(const[id,a,b]of words){const on=s>=a&&s<b&&!(id==='ask'&&rung)&&!(id==='date'&&doors<.45),e=$(id);if(e.on!==on){e.on=on;e.classList.toggle('on',on)}}
 half=!half;if(away||p<.72?half||ready&&slow<.35:p<.86&&frames%4===0)drawMirror(); // less often once the lake is behind the guest
 water.visible=away||p<.97||W>H*2.1;if(ready)lilies.visible=away||p<.74;for(const m of shrine)m.visible=doors>.004;
 detail(away?-9:dt?p:1,!away&&p>.6?camera.position.y+(z-ZT+12)*Math.tan(Math.asin(camera.getWorldDirection(gaze).y)+camera.fov*Math.PI/360)+.5:1e3);renderer.render(scene,camera)}
let mean=17,before=0,full=1,settled=false;const sharp=r=>{ratio=r;renderer.setPixelRatio(r);W=0;size();frames=0};
function frame(now){const raw=now-prev;prev=now;step(Math.min(.05,raw/1000),now);
 if(ready&&++frames>40&&document.visibilityState==='visible'){slow=slow*.95+(raw>late?1:0)*.05;mean=mean*.97+raw*.03;
  // too slow: draw fewer dots; if that does not make it faster, the dots were not the reason, so back to full sharpness
  if(!before&&slow>.7&&ratio>1){before=mean;full=ratio;sharp(Math.max(1,ratio*.65))}else if(before&&!settled&&frames>150){settled=true;if(mean>before*.9)sharp(full)}}
 requestAnimationFrame(frame)}

/* ---------- 1: the lake. A few programs only, so it is soon ready ---------- */
size();{const[x,y,z,lx,ly,lz]=pose(0);camera.fov=45;camera.updateProjectionMatrix();camera.position.set(x,y,z);camera.lookAt(lx,ly,lz)}
scene.add(temple,lilies);temple.visible=lilies.visible=false;
const textures=o=>{const l=new Set();o.traverse(o=>{for(const m of[o.material].flat())if(m)for(const v of[...Object.values(m),...Object.values(m.uniforms||{}).map(u=>u.value)])if(v?.isTexture&&!v.isRenderTargetTexture)l.add(v)});return[...l]};
const pictures=later();pictures.catch(()=>{}); // the temple's pictures come in while the lake is being made ready
await renderer.compileAsync(scene,camera);textures(scene).forEach(t=>renderer.initTexture(t));step(0,0);await breathe();
root.classList.add('open');prev=performance.now();requestAnimationFrame(frame);

/* ---------- 2: the temple, made ready in small pieces while the mountains rise ---------- */
spent=performance.now();const [templeT,templeH,porchT,porchH,eleT,eleH,farT,farH,blocks,stone,paving,doorT,ledge]=await pictures;
/* ---------- the temple ---------- */
const cut=o=>({alphaTest:.35,transparent:true,...o});
{const yOf=py=>py<975?EAVE+(975-py)/73:F+(1425-py)/73*1.1;
 add(relief(templeH,(u,v,h)=>{const x=(u*1262-631)/73,y=yOf(100+(1-v)*1544);return[x,y,Math.abs(x)<3.5&&y<EAVE-.03&&y>F+.03?Math.min(h,-2.6):h]},false,[.42,2]),carve(matte(cut({map:templeT})),17.3,stone),temple).receiveShadow=false;await pause();
 add(relief(porchH,(u,v,h)=>[(u-.5)*7.22,F+v*(EAVE-F+.16),.12+h],false,[.42,2]),carve(matte(cut({map:porchT,color:'#fff6ec'})),7.2,stone),temple).receiveShadow=false;await pause()}
const plain=matte({map:stone,vertexColors:true}),block=matte({map:blocks,vertexColors:true}),pave=matte({map:paving,vertexColors:true});
/** join stone pieces; tops are worn lighter, fronts darker towards their foot, undersides dark */
function masonry(list,size,mat,parent,cast=true){const g=mergeGeometries(list.map(k=>{for(const a in k.attributes)if(!/position|normal|uv/.test(a))k.deleteAttribute(a);if(k.userData.flat)k.computeVertexNormals();k.computeBoundingBox();const n=k.attributes.normal,p=k.attributes.position,{min,max}=k.boundingBox,c=new Float32Array(n.count*3);
  for(let i=0;i<n.count;i++){const y=n.getY(i),v=y>.7?1.09:y<-.5?.5:lerp(.72,.97,(p.getY(i)-min.y)/(max.y-min.y||1));c.set([v,v*.985,v*.965],i*3)}k.setAttribute('color',new THREE.BufferAttribute(c,3));return k}));return add(boxUV(g,size),mat,parent,cast)}
/* stonework cut from our own photographs. Places in a photo are given in its dots, y counting downwards */
const onTemple=(x,y)=>[(x+.5)/1262,1-(y-100)/1544],onPorch=(x,y)=>[(x-19.5)/1198,1-(y-258)/1254],onLedge=(x,y)=>[x/1050,1-y/242];
const fromTemple=matte({map:templeT,vertexColors:true}),fromPorch=matte({map:porchT,vertexColors:true,color:'#fff3e6'}),fromLedge=matte({map:ledge,vertexColors:true});
function grid(rows,cols,f){const pos=[],uv=[],col=[],idx=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const[p,t,c=1]=f(j,i);pos.push(...p);uv.push(...t);col.push(c,c*.985,c*.965);if(j<rows-1&&i<cols-1){const a=j*cols+i;idx.push(a,a+cols,a+1,a+1,a+cols,a+cols+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g.toNonIndexed()}
/* rows = [y in the photo, half width in dots, height in metres if it is not to follow the photo]; k = metres for one dot */
const tall_=(rows,k,base)=>rows.map(([y,w,h])=>[y,w,h??base+(rows.at(-1)[0]-y)*k]);
/** a round piece: the front of the photo goes round it four times, every second time mirrored, so there is no seam */
function round(photo,cx,rows,k,base=0,seg=32,kr=k){const q=tall_(rows,k,base);return grid(q.length,seg+1,(j,i)=>{const[y,w,h]=q[j],a=i/seg*6.28318,n=Math.round(a/1.5708),d=(a-n*1.5708)*(n%2?-1:1);return[[Math.sin(a)*w*kr,h,Math.cos(a)*w*kr],photo(cx+w*Math.sin(d),y)]})}
/** a square piece: the same front on all four sides */
function square(photo,cx,rows,k,base=0,kr=k){const q=tall_(rows,k,base);return mergeGeometries([0,1,2,3].map(n=>grid(q.length,2,(j,i)=>{const[y,w,h]=q[j],s=i*2-1;return[[s*w*kr,h,w*kr],photo(cx+s*w,y)]}).rotateY(n*Math.PI/2)))}
/** a carved band that runs along a path [x,z]; the outside is on the left when walking towards +x ... it repeats mirrored */
function band(photo,x0,x1,rows,k,base,path,closed=false,kr=k){const q=tall_(rows,k,base),N=path.length,dir=i=>{const a=path[i%N],b=path[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l,l]},out=d=>[-d[1],d[0]],mitre=i=>{const a=closed||i>0?out(dir((i-1+N)%N)):null,b=closed||i<N-1?out(dir(i)):null;if(!a||!b)return a||b;const f=1+a[0]*b[0]+a[1]*b[1];return[(a[0]+b[0])/f,(a[1]+b[1])/f]},parts=[];
 for(let e=0;e<(closed?N:N-1);e++){const A=path[e],B=path[(e+1)%N],mA=mitre(e),mB=mitre((e+1)%N),l=dir(e)[2],w=(x1-x0)*k,n=Math.max(1,Math.ceil(l/w-.05));parts.push(grid(q.length,n+1,(j,i)=>{const s=Math.min(1,i*w/l)*(i===n?0:1)+(i===n?1:0),[y,o,h]=q[j];return[[lerp(A[0],B[0],s)+lerp(mA[0],mB[0],s)*o*kr,h,lerp(A[1],B[1],s)+lerp(mA[1],mB[1],s)*o*kr],photo(i%2?x1:x0,y)]}))}return mergeGeometries(parts)}
const PLINTH=[[1446,0],[1450,19],[1467,18],[1478,12],[1490,4],[1500,0],[1555,1],[1560,30],[1580,31],[1585,33],[1612,34],[1616,40],[1636,40]],PILLAR=[[488,80],[542,80],[556,63],[602,66],[625,66],[680,58],[780,58],[872,60],[880,72],[960,74],[1000,68],[1040,66],[1295,66],[1302,82],[1354,82],[1364,62]],BUD=[[793,1],[800,4],[808,12],[815,18],[822,20],[828,17]];
const HALF=[[619,521],[604,533],[592,545],[583,562],[570,559],[556,560],[542,567],[533,579],[526,593],[512,588],[496,589],[480,598],[467,612],[460,630],[456,663],[440,660],[424,666],[410,682],[403,704],[405,725],[413,743],[400,747],[391,758],[388,773],[393,788],[401,803],[402,820],[396,836],[384,848],[372,857]];
/** a scalloped arch from the photo of the doorway: top = where it ends in the photo, K = metres for one dot, Y = height of a line of the photo */
function scallop(top,K,Y){const line=[[262,top],[262,857],...HALF.slice().reverse(),...HALF.slice(1).map(([x,y])=>[1238-x,y]),[976,857],[976,top]],g=new THREE.ExtrudeGeometry(new THREE.Shape(line.map(([x,y])=>new THREE.Vector2((x-619)*K,Y(y)))),{depth:.17,bevelEnabled:false}).translate(0,0,-.085),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,c=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const z=n.getZ(i),x=619+p.getX(i)/K,y=(Y(0)-p.getY(i))/K,v=Math.abs(z)>.5?(z>0?1:.62):.74;uv.setXY(i,...(Math.abs(z)>.5?onPorch(x,y):onPorch(175+(p.getZ(i)+.085)*350,1090+(y%190))));c.set([v,v*.96,v*.92],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g}
{ // floor of the porch, steps with sloping side walls, the island with its wide steps into the lake
 const g=[],n=11,run=.36,rise=(F-G)/n;for(let i=0;i<n;i++){const h=rise*(n-i);g.push(box(4.3,rise,run+.05,0,G+h-rise/2,1.75+run*(i+.5)),box(4.3,.045,.06,0,G+h-.022,1.75+run*(i+1)+.03))}
 const len=n*run;for(const s of[-1,1]){const w=new THREE.Shape([[1.3,G],[1.3,F+.42],[1.9,F+.42],[1.9+len,G+.55],[1.9+len+.5,G+.55],[1.9+len+.5,G]].map(p=>new THREE.Vector2(-p[0],p[1])));g.push(new THREE.ExtrudeGeometry(w,{depth:.5,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1}).rotateY(Math.PI/2).translate(s*2.42-.25,0,0))}
 masonry(g,1.6,plain,temple);masonry([box(7.6,.3,3.4,0,F-.15,.05)],1.9,pave,temple);
 {const C0=20,C1=44,w=C1-C0+3,pw=porchH.w,z=new Float32Array(w*porchH.h);for(let j=0;j<porchH.h;j++)for(let i=0;i<w;i++)z[j*w+i]=i&&i<w-1?porchH.z[j*pw+C0+i-1]:-3;
  const col=u=>clamp(C0+Math.round(u*(w-1))-1,C0,C1)/(pw-1),q=[];for(const s of[-1,1]){const g=relief({w,h:porchH.h,z},(u,v,h)=>[s*(-(col(u)-.5)*7.22+1.05),F+v*(EAVE-F+.1),h],s>0,[.42,2]),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,col(uv.getX(i)));add(g,carve(matte(cut({map:porchT,color:'#fbeee2'})),7.2,stone),temple).receiveShadow=false;
   const b=(a,t,y,o=0)=>q.push(box(a,t,2.9+o,s*3.66,y,-1.32));b(1.02,F-G,(F+G)/2);b(1.12,.14,F-.07,.1);b(1.08,.08,F-.24,.06);b(1.1,.1,F-1.05,.08);b(1.16,.16,G+.3,.14);b(1.26,.22,G+.11,.24)}masonry(q,1.6,plain,temple);await pause()}
 const trim=[],pieces=[],stems=[];
 for(let i=0;i<8;i++)trim.push(box(10,.18,.47,0,G-.27-.18*i,11.2+.42*i+.19),box(10,.05,.06,0,G-.2-.18*i,11.2+.42*(i+1)+.02));
 // the terrace stands on a carved base; low walls beside the steps
 const pT=[],k=1.1/190;for(const s of[-1,1])pT.push(band(onTemple,140,330,PLINTH,k,G-1.1,s<0?[[-15.2,-19],[-15.2,10.7],[-5.8,10.7]]:[[5.8,10.7],[15.2,10.7],[15.2,-19]]),band(onTemple,140,330,PLINTH,1.26/190,-.24,[[s*5.4-.3,10.6],[s*5.4-.3,14],[s*5.4+.3,14],[s*5.4+.3,10.6]],true,.0036));
 for(const s of[-1,1]){trim.push(box(.96,.12,3.7,s*5.4,1.07,12.3));
  // posts with stone buds; railing along the two sides
  const post=(x,z)=>{pieces.push(square(onPorch,206,[[1364,62,.88],[1385,80,.85],[1428,84,.78],[1436,64,.75],[1070,60,.72],[1290,60,.24],[1364,66,.2],[1400,84,.16],[1512,86,0]],1,0,.0024).translate(x,G,z));trim.push(box(.36,.05,.36,x,G+.9,z));pT.push(round(onTemple,453,BUD,.0085,.92,16).translate(x,G,z))};
  post(s*6.1,10.35);post(s*15,10.35);
  for(let z=10.35;z>-18;z-=2.2){if(z<10)post(s*15,z);for(let i=1;i<6;i++)stems.push({x:s*15,y:G,z:z-i*2.2/6});trim.push(box(.22,.1,2,s*15,G+.7,z-1.1),box(.22,.1,2,s*15,G+.07,z-1.1))}}
 const slim=round(onPorch,206,PILLAR.filter((_,i)=>i%2===0||i>12),.6/876,.1,10,.0009);
 instanced(slim,fromPorch,stems,temple,true);add(mergeGeometries(pieces),fromPorch,temple);add(mergeGeometries(pT),fromTemple,temple);await pause();
 masonry([box(30.3,1.7,29.6,0,G-.9,-4.15),box(.6,1.4,3.4,-5.4,.3,12.3),box(.6,1.4,3.4,5.4,.3,12.3)],2.3,block,temple);masonry(trim,1.7,plain,temple);masonry([box(31,.1,30.1,0,G-.05,-3.95)],2.2,pave,temple)}
await pause();
seed=SEED[3];{ /* two pavilions: pillars and scalloped arches from the photo of the doorway, dome, railing and carved base from the photo of the temple */
 const K=1/285,a=413*K,up=.95,Y=y=>up+(1512-y)*K,T=[],P=[],St=[],E=[];
 T.push(band(onTemple,140,330,PLINTH,up/190,0,[[-a-.42,-a-.42],[-a-.42,a+.42],[a+.42,a+.42],[a+.42,-a-.42]],true));St.push(box(2*a+.9,.08,2*a+.9,0,up-.03,0),box(2*a+.3,.1,2*a+.3,0,Y(262)+.02,0));
 for(const i of[-1,1])for(const j of[-1,1]){const g=[round(onPorch,206,PILLAR,K,Y(1364),lite?20:32),square(onPorch,206,[[1364,64],[1385,92],[1400,118],[1428,124],[1434,98],[1460,98],[1466,112],[1480,122],[1512,127]],K,up),square(onPorch,206,[[262,60],[380,60],[440,56],[488,60]],K,Y(488))];for(const q of g)P.push(q.translate(i*a,0,j*a))}
 {const g=scallop(262,K,Y);for(let i=0;i<4;i++)P.push(g.clone().translate(0,0,a).rotateY(i*Math.PI/2))}
 await pause();const R=a+1,top=Y(262),slab=[[a+.1,top+.44,168,1.08],[R,top+.03,198,1.12],[R,top+.03,198,.95],[R,top-.12,217,.8],[R,top-.12,217,.5],[a,top+.02,236,.42]];
 for(let i=0;i<6;i+=2)for(let n=0;n<4;n++)E.push(grid(2,2,(j,q)=>{const[w,y,v,c]=slab[i+j],s=q*2-1;return[[s*w,y,w],onLedge(525+s*w*205,v),c]}).rotateY(n*Math.PI/2));
 const k2=(a+.12)/209,b2=top+.4,b3=b2+94*k2-.04,k3=.0077;T.push(square(onTemple,631,[[820,206],[824,210],[866,208],[872,214],[878,222],[884,223],[889,212],[915,209]],k2,b2),round(onTemple,631,[[690,84],[695,90],[700,98],[710,113],[720,126],[740,148],[760,163],[780,175],[800,182],[818,184]],k3,b3,lite?40:64),round(onTemple,631,[[645,18],[650,28],[660,44],[664,54],[668,64],[676,86],[686,90],[690,84]],k3,b3+128*k3,lite?40:64));
 for(const i of[-1,1])for(const j of[-1,1])T.push(round(onTemple,453,BUD,.0085,b2+94*k2-.02,16).translate(i*(a-.05),0,j*(a-.05)));St.push(box(2*a+.1,.06,2*a+.1,0,b2+92*k2,0));
 await pause();const tip=lathe([[.17,0],[.21,.05],[.23,.12],[.16,.2],[.07,.25],[.12,.31],[.145,.37],[.08,.43],[.05,.47],[.09,.52],[.06,.58],[.03,.64],[0,.82]],20).translate(0,b3+171*k3,0),lamp=lathe([[0,0],[.26,0],[.26,.05],[.08,.12],[.055,.3],[.1,.36],[.055,.42],[.07,.52],[.24,.6],[.27,.66],[.23,.65],[0,.6]],20);
 const gT=mergeGeometries(T),gP=mergeGeometries(P),gE=mergeGeometries(E),f=[];
 for(let i=0;i<7;i++){const x=lerp(-R+.25,R-.25,i/6),l=i%2?.42:.62;garland([[x,top-.1,R-.06],[x,top-.1-l,R-.06]],.075,.058,f,[F1,WHITE],3)}
 pavilion=(p,cast=true)=>{add(gT,fromTemple,p,cast);add(gP,fromPorch,p,cast);add(gE,fromLedge,p,cast);masonry(St.map(g=>g.clone()),1.5,plain,p,cast);add(tip,gold,p,cast);return{a,top,up,tip,lamp}};
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*13,G,7.2);p.scale.setScalar(.78);pavilion(p);add(lamp,brass,p).position.set(0,up,0);flame(0,up+.7,0,.42,p,7);instanced(flower,flowerMat,f,p).layers.set(1);temple.add(p);await pause()}}
/* saffron flag on the highest tip */
flag=add(new THREE.PlaneGeometry(1.7,.95,14,4).translate(.85,0,0),new THREE.MeshBasicMaterial({color:'#e8641a',side:THREE.DoubleSide}),temple,false);
{const p=flag.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*(1-p.getX(i)/1.7*.92))}flag.position.set(.02,EAVE+(975-106)/73+1.05,-8.8);flagRest=flag.geometry.attributes.position.array.slice();
add(new THREE.CylinderGeometry(.025,.03,1.9,6),gold,temple,false).position.set(0,EAVE+(975-106)/73+.6,-8.8);
await pause();

/* doors, the glowing room behind them, garlands, bells */
{const y0=F+.5,hd=3.82,zD=.12-1.5,leaf=new THREE.MeshPhongMaterial({map:doorT,bumpMap:doorT,bumpScale:2.2,specular:'#3d2a1c',shininess:22,color:'#e8c8ae'});
 const boss=lathe([[0,.05],[.012,.045],[.03,.03],[.045,.022],[.05,0]].map(([r,y])=>[r,y]).reverse(),12).rotateX(Math.PI/2);
 for(const s of[-1,1]){const h=new THREE.Group();h.position.set(s*.985,y0,zD);temple.add(h);hinges.push([h,s]);
  const g=box(.985,hd,.09,-s*.4925,hd/2,0),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,clamp(Math.abs(p.getX(i))/.985,.004,.996),clamp(p.getY(i)/hd,.003,.997));add(g,leaf,h);
  const l=[];for(let i=0;i<=5;i++)for(const x of[.06,.49,.92])l.push(boss.clone().translate(-s*x,.09+i*(hd-.18)/5,.045));const ring=new THREE.TorusGeometry(.085,.013,8,24).toNonIndexed().translate(-s*.86,1.7,.075);l.push(ring);add(mergeGeometries(l),brass,h)}
 // the shrine room: real walls, a niche, rows of small lamps leading in
 const inside=(g,k)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i)-F-1.35,d=Math.hypot(p.getX(i)*.85,y*(y>0?.95:.7),(p.getZ(i)+4.1)*.7),v=k*(.1+.95*Math.exp(-d*d*.5));c.set([v*1.12,v*.74,v*.42],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g},wall=(w,h,x,y,z,ry,rx=0)=>new THREE.PlaneGeometry(w,h,24,24).rotateX(rx).rotateY(ry).translate(x,y,z).toNonIndexed(),lit=map=>new THREE.MeshBasicMaterial({map,vertexColors:true,fog:false,side:THREE.DoubleSide}),far=-5.6,Wd=1.72,rooms=[];
 rooms.push(add(inside(boxUV(wall(3.6,5,0,F+2.7,far,0),1.7),1),lit(blocks),temple,false),add(inside(boxUV(mergeGeometries([wall(4.4,5,-Wd,F+2.7,far+2.1,Math.PI/2),wall(4.4,5,Wd,F+2.7,far+2.1,-Math.PI/2)]),1.7),.9),lit(blocks),temple,false),add(inside(boxUV(wall(3.6,4.4,0,F+.49,far+2.1,0,-Math.PI/2),1.5),1.1),lit(paving),temple,false),add(inside(boxUV(wall(3.6,4.4,0,F+4.9,far+2.1,0,Math.PI/2),1.7),.6),lit(stone),temple,false));
 {const a=new THREE.Shape();a.moveTo(-.98,0);a.lineTo(-.98,2.5);a.quadraticCurveTo(-.95,3.3,0,3.75);a.quadraticCurveTo(.95,3.3,.98,2.5);a.lineTo(.98,0);a.closePath();const h=new THREE.Path();h.moveTo(-.76,0);h.lineTo(-.76,2.45);for(let i=0;i<5;i++){const q=t=>[-Math.cos(t*Math.PI)*.76,2.45+Math.sin(t*Math.PI)*.86],[x0,y0]=q(i/5),[x1,y1]=q((i+1)/5),mx=(x0+x1)/2,my=(y0+y1)/2,l=Math.hypot(mx,my-2.45);h.quadraticCurveTo(mx+mx/l*.16,my+(my-2.45)/l*.16,x1,y1)}h.lineTo(.76,0);h.closePath();a.holes.push(h);
  const g=new THREE.ExtrudeGeometry(a,{depth:.16,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:1,curveSegments:8}).translate(0,F+.5,far+.05);rooms.push(add(inside(boxUV(g,1.2),1.5),lit(stone),temple,false))}
 for(const m of rooms)m.layers.set(1);shrine.push(...rooms);
 // tall brass lamp inside
 const lamp=lathe([[0,0],[.34,0],[.34,.05],[.12,.12],[.06,.2],[.09,.28],[.045,.36],[.045,.62],[.1,.68],[.045,.74],[.04,.98],[.12,1.04],[.24,1.1],[.27,1.16],[.24,1.16],[.05,1.12],[.04,1.3],[.07,1.36],[.03,1.42],[0,1.55]],28);const L=add(lamp,gold,temple,false);L.position.set(0,F+.5,-4.1);L.scale.setScalar(.92);L.layers.set(1);for(let i=0;i<5;i++){const a=i/5*6.283+.3;flame(Math.cos(a)*.23,F+1.57,-4.1+Math.sin(a)*.23,.19,temple,2.6)}
 await pause();
 // garland around the doorway
 const f=[],z=.12-1.05,yT=y0+hd+.42;
 garland([[0,yT+1.02,z],[-.42,yT+.42,z+.05],[-.95,yT+.12,z],[-1.24,yT+.3,z]],.085,.07,f);garland([[0,yT+1.02,z],[.42,yT+.42,z+.05],[.95,yT+.12,z],[1.24,yT+.3,z]],.085,.07,f);
 for(const s of[-1,1])garland([[s*1.24,yT+.3,z],[s*1.25,yT-1.6,z],[s*1.24,y0+.75,z]],.085,.07,f,[F1,WHITE,F2],5);
 // string of flowers under the porch roof
 for(let k=0;k<6;k++){const a=-3.3+k*1.1,b=a+1.1;garland([[a,EAVE-.25,.5],[(a+b)/2,EAVE-.62,.55],[b,EAVE-.25,.5]],.1,.075,f,[F1,F2],3);garland([[b,EAVE-.25,.52],[b,EAVE-.95,.52]],.1,.07,f,[WHITE,F1],3)}
 instanced(flower,flowerMat,f,temple).layers.set(1);
 {const q=[];for(const s of[-1,1])for(const[x,l]of[[1.34,3.3]])garland([[s*x,F+4.8,-4.9],[s*x,F+4.8-l,-4.9]],.1,.085,q,[F1,F2,WHITE],4);instanced(flower,matte({color:'#c88a62',vertexColors:true,side:THREE.DoubleSide}),q,temple).layers.set(1)}
 await pause();
 // bells
 const shape=lathe([[0,.98],[.05,.98],[.07,.9],[.16,.86],[.235,.76],[.255,.6],[.275,.4],[.32,.2],[.4,.07],[.43,.03],[.43,0],[.39,.0],[.3,.2],[.24,.5],[.2,.72],[0,.8]],36);const clap=mergeGeometries([new THREE.CylinderGeometry(.018,.018,.62,6).toNonIndexed().translate(0,.32,0),new THREE.SphereGeometry(.075,14,10).toNonIndexed().translate(0,.0,0)]);
 const link=new THREE.TorusGeometry(.036,.011,6,14).scale(1,1.45,1);
 const hang=(x,y,z,s,big)=>{const b=new THREE.Group(),top=EAVE-.1;b.position.set(x,top,z);const down=top-y-s*.98,m=add(shape,brass,b,false);m.scale.setScalar(s);m.position.y=-down-s*.98;const c=add(clap,brass,b,false);c.scale.setScalar(s);c.position.copy(m.position);const n=Math.floor(down/.075),l=[];for(let i=0;i<n;i++)l.push({x:0,y:-i*.075-.03,z:0,r:i%2?Math.PI/2:0});instanced(link,brass,l,b);temple.add(b);bells.push({b,c,m,big,s,l:down+s*.55,w:big?2.7:lerp(4.3,3.3,s),a:[0,0],v:[0,0],q:[0,0],u:[0,0],last:-9})}; // a: how far the bell leans (towards the guest, sideways), v: how fast; q and u the same for the clapper
 hang(0,F+3.98,1.05,.9,true);hang(-1.62,F+3.55,.85,.52);hang(1.62,F+3.55,.85,.52);hang(2.05,F+4.35,.95,.38);hang(-2.05,F+4.35,.95,.38);
 // clay lamps down both sides of the steps
 const cup=lathe([[0,0],[.07,0],[.12,.04],[.15,.1],[.13,.1],[.095,.055],[0,.045]],16);const at=[];for(const s of[-1,1])for(let i=0;i<5;i++){const t=i/4;at.push({x:s*2.42,y:lerp(F+.45,G+.6,t)+.01,z:lerp(1.72,1.9+3.96+.2,t)})}
 for(const s of[-1,1]){for(const x of[1.7,3.2,4.6])at.push({x:s*x,y:G+.02,z:10.5});for(let i=0;i<3;i++)at.push({x:s*5.4,y:1.13,z:11.2+i*1.2})}
 for(const s of[-1,1])for(let i=0;i<5;i++)at.push({x:s*(1.15-i*.05),y:F+.5,z:-1.9-i*.62});
 instanced(cup,matte({color:'#b0633c'}),at,temple);at.forEach(p=>flame(p.x,p.y+.09,p.z,.19,temple))}
await pause();

/* ---------- lotuses ---------- */
const gentle=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:U.time,boat:U.boat,grow:U.grow,spots:U.spots});s.vertexShader='uniform float time,grow;uniform vec3 boat,spots[4];\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
 mvPosition=instanceMatrix*mvPosition;vec3 o=instanceMatrix[3].xyz;float ph=o.x*1.7+o.z*2.3,up=clamp(o.y*1.2,0.,1.),dx=o.x-boat.x,dz=o.z+modelMatrix[3].z-boat.z,near=exp(-dz*dz*.11)*exp(-abs(dx)*.75);
 mvPosition.x+=sign(dx)*near*.62*(1.-up*.4)+sin(time*.8+ph)*.05*up;mvPosition.z+=cos(time*.63+ph)*.04*up;mvPosition.y+=sin(time*1.1+ph)*.011+sin(time*3.2+ph)*near*.05;float gw=clamp(grow*2.-clamp((${(LAKE-3).toFixed(1)}-o.z)/38.,0.,1.),0.,1.);mvPosition.y-=(1.-gw)*(1.-gw)*1.5;for(int i=0;i<4;i++)mvPosition.y-=1.4*(1.-smoothstep(spots[i].z,spots[i].z+.7,distance(o.xz+modelMatrix[3].xz,spots[i].xy)));
#endif
 mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)};return m}; // everything on the water moves a little, and makes way for the boat
seed=SEED[4];const petalTex=canvasTex(128,256,(g,w,h)=>{const r=g.createLinearGradient(0,h,0,0);r.addColorStop(0,'#fff4dc');r.addColorStop(.25,'#ffe9e8');r.addColorStop(.62,'#f3b1c6');r.addColorStop(1,'#d4608f');g.fillStyle=r;g.fillRect(0,0,w,h);g.lineWidth=1.3;for(let i=-9;i<=9;i++){g.strokeStyle=`rgba(190,40,105,${.16+Math.abs(i)%2*.09})`;g.beginPath();g.moveTo(w/2+i*2,h);g.bezierCurveTo(w/2+i*9,h*.6,w/2+i*8,h*.3,w/2+i*1.5,0);g.stroke()}});
function lotus(rings){const l=[];for(const[n,len,wid,tilt,curl,turn]of rings)for(let k=0;k<n;k++){const U0=lite?3:4,V0=lite?5:7,pos=[],uv=[],idx=[];let r=.02,y=0,px=[[r,y]];for(let j=1;j<=V0;j++){const v=(j-.5)/V0,a=tilt-curl*v+Math.max(0,v-.72)*curl*1.5;r+=Math.sin(a)*len/V0;y+=Math.cos(a)*len/V0;px.push([r,y,a])}
  for(let j=0;j<=V0;j++){const v=j/V0,w=wid*Math.pow(Math.sin(Math.PI*Math.min(.999,Math.pow(v*.94+.06,.72))),.85),[R,Y,a=tilt]=px[j];for(let i=0;i<=U0;i++){const u=i/U0*2-1,c=u*u*w*.55;pos.push(R-Math.cos(a)*c,Y+Math.sin(a)*c,u*w);uv.push(i/U0,v)}}
  for(let j=0;j<V0;j++)for(let i=0;i<U0;i++){const a=j*(U0+1)+i,b=a+1,c=a+U0+1,d=c+1;idx.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();l.push(g.rotateY((k+turn+(rnd()-.5)*.16)/n*6.283))}return mergeGeometries(l)}
const openG=lotus([[9,.36,.105,1.42,.5,0],[8,.35,.108,1.08,.62,.5],[8,.31,.095,.72,.62,.2],[6,.25,.078,.36,.5,.6]]),halfG=lotus([[7,.33,.1,.98,.75,0],[7,.33,.1,.62,.68,.5],[6,.3,.085,.34,.52,.2]]),budG=lotus([[5,.3,.09,.42,.92,0],[5,.29,.08,.26,.7,.5]]);
await pause();const heart=(()=>{const g=mergeGeometries([lathe([[0,0],[.03,0],[.062,.085],[.055,.1],[0,.1]],14),...Array.from({length:lite?14:26},(_,i)=>{const a=i*2.4,r=.06+(i%3)*.012;return new THREE.CylinderGeometry(.0035,.003,.085,4).toNonIndexed().rotateZ(-.35).translate(r,.06,0).rotateY(a)})]);g.computeVertexNormals();return g})();
await pause();const leafTex=canvasTex(512,512,(g,w)=>{const c=w/2,r=g.createRadialGradient(c,c,4,c,c,c);r.addColorStop(0,'#c3d3a0');r.addColorStop(.07,'#7ea384');r.addColorStop(.4,'#5b8b76');r.addColorStop(.8,'#4b7a69');r.addColorStop(.965,'#456f5e');r.addColorStop(1,'#8d8f62');g.fillStyle=r;g.fillRect(0,0,w,w);
 for(let i=0;i<60;i++){const a=rnd()*6.283,d=rnd()*c*.8,x=c+Math.cos(a)*d,y=c+Math.sin(a)*d,q=30+rnd()*70,k=g.createRadialGradient(x,y,0,x,y,q);k.addColorStop(0,rnd()<.5?'rgba(150,185,165,.10)':'rgba(34,70,58,.12)');k.addColorStop(1,'rgba(60,100,80,0)');g.fillStyle=k;g.fillRect(0,0,w,w)}
 for(let i=0;i<20;i++){const a=(i+(rnd()-.5)*.35)/20*6.283,line=(r0,a0,r1,a1,l,o)=>{g.strokeStyle=`rgba(188,212,180,${o})`;g.lineWidth=l;g.beginPath();g.moveTo(c+Math.cos(a0)*c*r0,c+Math.sin(a0)*c*r0);g.quadraticCurveTo(c+Math.cos(a0)*c*(r0+r1)/2,c+Math.sin(a0)*c*(r0+r1)/2,c+Math.cos(a1)*c*r1,c+Math.sin(a1)*c*r1);g.stroke()};line(0,a,.62,a,2.6,.34);for(const q of[-1,1]){line(.6,a,.95,a+q*.085,1.4,.26);line(.36,a,.7,a+q*.1,1,.14)}}
 for(let i=0;i<16;i++){const a=rnd()*6.283,d=c*(.7+rnd()*.3),q=3+rnd()*9;g.fillStyle=`rgba(120,96,52,${.1+rnd()*.2})`;g.beginPath();g.ellipse(c+Math.cos(a)*d,c+Math.sin(a)*d,q,q*.6,a,0,7);g.fill()}
 for(let i=0;i<34;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*c*.8,x=c+Math.cos(a)*d,y=c+Math.sin(a)*d,q=1.4+rnd()*3.4;const k=g.createRadialGradient(x-q*.3,y-q*.3,0,x,y,q);k.addColorStop(0,'rgba(255,250,240,.9)');k.addColorStop(.4,'rgba(226,236,230,.32)');k.addColorStop(1,'rgba(20,56,46,.3)');g.fillStyle=k;g.beginPath();g.arc(x,y,q,0,7);g.fill()}});
await pause();
/** a round leaf: flat ones float, cupped ones stand on stems */
function leaf(cup,wave,notch,A=lite?20:30,B=lite?3:4){const pos=[],uv=[],idx=[];for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const r=j/B,a=notch+(6.283-2*notch)*i/A,y=cup*r*r+Math.sin(a*5+1)*wave*r*r*r+Math.sin(a*3)*wave*.7*r*r,R=r*(1+.025*Math.sin(a*7)*r);pos.push(Math.cos(a)*R,y,Math.sin(a)*R);uv.push(.5+Math.cos(a)*r*.497,.5+Math.sin(a)*r*.497)}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+1,c=a+A+1,d=c+1;idx.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
{const pads=[],tall=[],open=[],half=[],bud=[],stems=[],GREEN=['#ffffff','#e9efdf','#dbe8e2','#f1ead0','#cfdcd8','#e3e6d2'],PINK=['#ffffff','#fff2f4','#ffe6ec','#fff4ea'];
 const clear=(x,z,gap)=>Math.abs(x)>gap&&!(z<ZT+17.5&&Math.abs(x)<7)&&z>ZT+13.5,stem=(x,y,z)=>stems.push({x,y:0,z,sy:y+.02});
 const bloom=(x,z,h,s)=>{const k=rnd(),l=k<.5?open:k<.78?half:bud;l.push({x,y:h,z,s:s*(.9+rnd()*.3),r:rnd()*6,rx:(rnd()-.5)*.35,rz:(rnd()-.5)*.35,c:pick(PINK)});stem(x,h,z)};
 const patch=(cx,cz,size,n)=>{for(let i=0;i<n;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*size,x=cx+Math.cos(a)*d*.8,z=cz+Math.sin(a)*d*1.25,r=.26+rnd()*rnd()*.62;if(!clear(x,z,1.45+r))continue;if(pads.some(p=>Math.hypot(p.x-x,p.z-z)<(p.s+r)*.82))continue;pads.push({x,y:.018+rnd()*.012,z,s:r,r:rnd()*6,c:pick(GREEN)})}
  for(let i=0;i<n*.3;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*size*.8,x=cx+Math.cos(a)*d*.8,z=cz+Math.sin(a)*d*1.2,h=.2+rnd()*.5;if(!clear(x,z,1.95))continue;tall.push({x,y:h,z,s:.32+rnd()*.32,r:rnd()*6,rx:(rnd()-.5)*.6,rz:(rnd()-.5)*.6,c:pick(GREEN)});stem(x,h,z)}
  for(let i=0;i<n*.24;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*size*.85,x=cx+Math.cos(a)*d*.8,z=cz+Math.sin(a)*d*1.2;if(clear(x,z,1.75))bloom(x,z,.1+rnd()*.5,1)}};
 for(const s of[-1,1])for(let i=0;i<11;i++)patch(s*(3.1+rnd()*1.5+i*.12),LAKE-4.5-i*2.9-(s>0?1.4:0),1.8+rnd()*.7,lite?8:12);
 for(let i=0;i<16;i++)patch((i%2?1:-1)*(7+rnd()*9),LAKE-6-i*2.1+rnd()*3,2.4+rnd(),lite?6:10);
 await pause();const leafMat=o=>gentle(matte({map:leafTex,side:THREE.DoubleSide,...o})),flat=instanced(leaf(.02,.018,.09),leafMat({}),pads,lilies);flat.layers.set(1);
 instanced(leaf(.34,.085,0,lite?24:40,lite?4:6),leafMat({emissive:'#3b4a26',emissiveIntensity:.3}),tall,lilies);const petal=gentle(matte({map:petalTex,side:THREE.DoubleSide,emissive:'#8a4a58',emissiveIntensity:.3}));
 instanced(openG,petal,open,lilies);instanced(halfG,petal,half,lilies);instanced(budG,petal,bud,lilies);instanced(heart,gentle(matte({color:'#e9b93a'})),open,lilies);
 instanced(new THREE.CylinderGeometry(.008,.012,1,5,1,true).translate(0,.5,0),gentle(matte({color:'#5d7358'})),stems.map(p=>({...p,s:1})),lilies)}
await pause();

/* ---------- two elephants beside the steps: a picture of ours, filled out into round bodies. The trunk is a chain of seven joints, the lower lip a hinge ---------- */
{const PX=228,ox=440,W_=885,H_=740,toM=([x,y])=>[(x-ox)/PX,(H_-y)/PX],LINE=[[207,262],[150,268],[100,262],[55,228],[38,190],[50,145],[78,105],[100,65],[88,20]],len=[0];for(let i=1;i<LINE.length;i++)len.push(len[i-1]+Math.hypot(LINE[i][0]-LINE[i-1][0],LINE[i][1]-LINE[i-1][1]));const all=len.at(-1),JOINT=LINE.slice(0,7).map((q,i)=>new THREE.Vector3(...toM(q),len[i]/all));
 const tusk=[[40,372],[40,345],[120,326],[175,304],[200,298],[204,322],[150,356],[90,374]],inside=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
 /** x: how far along the trunk this point is (0 = not trunk), y: how much it belongs to the lower lip */
 const mark=g=>{const uv=g.attributes.uv,o=new Float32Array(uv.count*2);for(let i=0;i<uv.count;i++){const x=uv.getX(i)*W_,y=(1-uv.getY(i))*H_;if(x>232||y>380)continue;
   if(!inside(x,y,tusk)){let best=1e9,t=0;for(let k=0;k<8;k++){const[a,b]=LINE[k],[c,d]=LINE[k+1],l=(c-a)**2+(d-b)**2,q=clamp(((x-a)*(c-a)+(y-b)*(d-b))/l),e=Math.hypot(x-a-(c-a)*q,y-b-(d-b)*q);if(e<best){best=e;t=(len[k]+q*(len[k+1]-len[k]))/all}}if(best<lerp(92,42,ss(0,.35,t))&&y<332)o[i*2]=t}
   if(x>176&&y>292&&y<372&&!inside(x,y,tusk))o[i*2+1]=clamp((234-x)/34)}g.setAttribute('part',new THREE.BufferAttribute(o,2));return g};
 const front=v=>.26*(1-ss(.18,.42,v)),body=b=>[b,mark(relief(eleH,(u,v,h)=>[(u*W_-ox)/PX,(v*H_)/PX,b*h*.95+front(v)],b<0,b>0?[.2,.64]:[3,3]))],bodies=[body(1)];await pause();bodies.push(body(-1));await pause();const legs=[1,-1].map(b=>relief(farH,(u,v,h)=>[(320+u*440-ox)/PX+(u<.5?.2:.03),(v*288)/PX+ss(...(u<.5?[.66,.8]:[.78,.9]),v)*.32,b*h-.24],b<0,[3,3]));
 const shadow=canvasTex(256,128,(g,w,h)=>{for(const[X,Z,R,o]of[[.75,0,.95,.5],[.1,0,.8,.4],[1.5,0,.8,.4],[.1,.26,.42,.75],[-.2,-.3,.4,.7],[1.7,.26,.42,.75],[.95,-.3,.42,.7]]){const x=(X+1.75)/5*w,y=(Z+1.1)/2.2*h,r=R/5*w,k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,`rgba(40,16,10,${o})`);k.addColorStop(1,'rgba(40,16,10,0)');g.fillStyle=k;g.fillRect(0,0,w,h)}});
 for(const s of[1,-1]){const E={bend:{value:new Array(7).fill(0)},life:{value:new THREE.Vector4()},JOINT:{value:JOINT}}; // life: trunk to the side, lip, ear, breath
  const alive=m=>{m.onBeforeCompile=q=>{Object.assign(q.uniforms,E,{time:U.time});q.vertexShader='attribute vec2 part;uniform float time,bend[7];uniform vec3 JOINT[7];uniform vec4 life;\n'+q.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
   if(part.x>0.){for(int k=6;k>=0;k--){float w=bend[k]*smoothstep(-.09,.09,part.x-JOINT[k].z-.03);vec2 d=transformed.xy-JOINT[k].xy;float c=cos(w),n=sin(w);transformed.xy=JOINT[k].xy+vec2(c*d.x-n*d.y,n*d.x+c*d.y);}transformed.z+=part.x*part.x*life.x;}
   {float w=part.y*life.y;vec2 h=vec2(${toM([236,296]).map(v=>v.toFixed(3))}),d=transformed.xy-h;transformed.xy=h+vec2(cos(w)*d.x-sin(w)*d.y,sin(w)*d.x+cos(w)*d.y);}
   float ear=smoothstep(.085,.0,distance(uv,vec2(.44,.74))),tail=smoothstep(.955,.985,uv.x)*smoothstep(.62,.2,uv.y);
   transformed.x-=tail*sin(time*1.3+life.w)*.09;transformed.z+=ear*life.z*.16;transformed.y+=smoothstep(.1,.6,uv.y)*sin(time*1.05+life.w)*.014;`)};m.customProgramCacheKey=()=>'elephant'+m.map.id;return m},plainLeg=m=>{m.onBeforeCompile=()=>{};return m};
  const skin=()=>carve(alive(matte(cut({map:eleT,color:'#f4f0f2',emissive:'#ffffff',emissiveMap:eleT,emissiveIntensity:.12}))),3.9),g=new THREE.Group();g.position.set(s*8.5,G,8.9);g.rotation.y=-s*.1;g.scale.set(s*1.2,1.2,1.2);
  for(const[b,q]of bodies){const m=add(q,skin(),g);m.receiveShadow=false;if(b<0)m.position.z=-.001}for(const q of legs)add(q,carve(plainLeg(matte(cut({map:farT,color:'#bdb8c2'}))),1.93),g).receiveShadow=false;
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(5,2.2).rotateX(-Math.PI/2).translate(.75,.015,0),new THREE.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}));g.add(sh);temple.add(g);herd.push({g,E,s,hail:0})}}
/** each elephant in turn lowers its trunk and lifts it again; when the boat comes near, both lift theirs high and open their mouths */
function greet(dt,p){const near=ss(.3,.38,p)*(1-ss(.62,.68,p));for(const{E,s}of herd){const t=clock*.92+(s>0?0:2.6),q=.5-.5*Math.cos(t),low=q*q*(1-near*.35),wave=.5+.5*near;
  E.bend.value.forEach((_,k)=>E.bend.value[k]=low*[.05,.1,.17,.22,.24,.2,.12][k]-near*[.02,.05,.05,.03,0,-.05,-.08][k]+Math.sin(clock*1.7-k*.62+s)*.055*wave*(k/6));
  E.life.value.set(Math.sin(clock*.7+s*1.3)*.22,(.08+.3*(1-q)*(.4+.6*near))+Math.sin(clock*1.3+s)*.03,Math.sin(clock*1.5+s)*.5+.5,s*1.7)}}
/* rose petals falling around the elephant, later around the doors */
seed=SEED[5];{const n=lite?60:110,g=new THREE.InstancedBufferGeometry().copy(new THREE.SphereGeometry(.045,7,4,0,6.283,0,1.1).scale(1,.3,.62)),o=[];for(let i=0;i<n*3;i++)o.push(rnd());g.setAttribute('off',new THREE.InstancedBufferAttribute(new Float32Array(o),3));g.instanceCount=calm?0:n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:petU,side:THREE.DoubleSide,transparent:true,vertexShader:'attribute vec3 off;uniform float time;uniform vec3 cen;varying vec3 c;void main(){vec3 b=vec3(6.5,5.5,5.);vec3 w=off*b+vec3(sin(time*.7+off.y*20.)*.6,-time*(.5+off.x*.35),sin(time*.5+off.z*30.)*.4);w=mod(w,b)-b*.5+cen;float a=time*(1.2+off.z*2.)+off.x*30.,k=cos(a),s=sin(a);vec3 p=position,nn=normal;p.yz=mat2(k,s,-s,k)*p.yz;p.xz=mat2(k,-s,s,k)*p.xz;nn.yz=mat2(k,s,-s,k)*nn.yz;c=off.z<.6?vec3(.86,.18,.38):(off.z<.82?vec3(.98,.72,.78):vec3(.95,.5,.06));c*=.62+.38*abs(nn.y);p*=smoothstep(1.2,3.2,distance(w,cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(p+w,1.);}',fragmentShader:'uniform float show;varying vec3 c;void main(){if(show<.01)discard;gl_FragColor=vec4(c,show);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.layers.set(1);scene.add(m)}

/** programs, pictures and shapes go to the graphics chip a little at a time; until its turn comes, a thing stays unseen */
async function prepare(...groups){const all=[];for(const g of groups)g.traverse(o=>{if(o.isMesh||o.isSprite){all.push(o);o.userData.seen=o.visible}});
 for(const g of groups){await renderer.compileAsync(g,camera,scene);for(const t of textures(g)){renderer.initTexture(t);await pause()}}
 for(const o of all)o.visible=false;for(const g of groups)g.visible=true;let n=0;for(const o of all){o.visible=o.userData.seen;n+=o.isMesh?o.geometry.attributes.position.count:200;if(n>24000){n=0;await breathe()}}await breathe()}
await prepare(temple,lilies);
/* the shadows are worked out once, for the temple standing in its place */
{const y=temple.position.y,away=new THREE.PerspectiveCamera(1,1,.1,1),spot=new THREE.WebGLRenderTarget(4,4,{colorSpace:THREE.SRGBColorSpace}),dark=o=>new THREE.MeshDepthMaterial({side:THREE.BackSide,map:templeT,...o}),g=new THREE.BoxGeometry(),kinds=new THREE.Group();spot.isXRRenderTarget=true;away.layers.enable(1);
 kinds.add(new THREE.Mesh(g,dark({alphaTest:.35})),new THREE.Mesh(g,dark({})),new THREE.InstancedMesh(g,dark({}),1));{const flat=new THREE.WebGLRenderTarget(4,4);const haze=scene.fog;renderer.setRenderTarget(flat);scene.fog=null;const done=renderer.compileAsync(kinds,camera,scene);scene.fog=haze;renderer.setRenderTarget(null);await done;flat.dispose()} // the programs that draw shadows, also made ready without waiting
 away.position.set(0,-500,900);away.lookAt(0,-500,2000);temple.position.y=0;scene.updateMatrixWorld();shade.identity();renderer.shadowMap.needsUpdate=true;renderer.setRenderTarget(spot);renderer.render(scene,away);renderer.setRenderTarget(null);shade.copy(sun.shadow.matrix);temple.position.y=y;spot.dispose()}
ready=true;if(calm)stand=99;frames=0;late=Math.max(30,beat*1.6);root.classList.add('ready');forge();
/* ---------- 3: the evening, made ready while the guest looks at the morning ---------- */
await breathe();
{const{default:build}=await import('./evening.js');evening=await build({THREE,scene,camera,lite,calm,clamp,lerp,ss,pick,rnd,reseed:n=>{seed=n},pause,again,U,HAZE,LAND,LAKE,ZT,G,hemi,sun,fill,dawn,sunDir,metals,metal,brass,gold,matte,add,instanced,garland,flower,flowerMat,F1,F2,WHITE,lathe,grid,round,square,band,masonry,scallop,pavilion,onTemple,onPorch,onLedge,fromTemple,fromPorch,fromLedge,plain,PLINTH,PILLAR,BUD,gentle,lilies,temple,shrine,flag,mists,birds,glowTex,flameTex,prepare,up,shape:()=>({tall,aspect:W/H})})}
window.sample={info:()=>({...renderer.info.render,programs:renderer.info.programs.length,ratio,p,q,slow}),go:v=>{scrollTo({top:v*dot(),behavior:'instant'});s=v},stop:v=>window.sample.go(1+v*STOP),ringAll,bells,skip:(t=99,u=99)=>{opening=t;stand=u},herd,camera,scene,boat,temple,THREE,strokes:()=>strokes};
