import * as THREE from 'three';
const {GLTFLoader,MeshoptDecoder,mergeGeometries,RoomEnvironment}=THREE;

history.scrollRestoration='manual';scrollTo(0,0); // every visit starts at the beginning
const {invite}=window,$=id=>document.getElementById(id), calm=matchMedia('(prefers-reduced-motion: reduce)').matches, small=innerWidth<700, lite=small||innerHeight<500; // lite: phones, also when held sideways, get lighter models
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

let renderer;
renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); // if this fails, index.html shows the page without 3D
renderer.debug.checkShaderErrors=false; // asking after every shader makes the phone wait
let ratio=Math.min(devicePixelRatio,2);
renderer.setPixelRatio(ratio);
renderer.toneMapping=THREE.NeutralToneMapping; // keeps the photo colours true
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
$('stage').append(renderer.domElement);
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(45,1,.1,700);
scene.fog=new THREE.Fog('#d9a183',62,230);

/* ---------- loading ---------- */
MeshoptDecoder.useWorkers(2);
const TL=new THREE.ImageBitmapLoader().setOptions({imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}), GL=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const LIGHT=/^(palm|banyan|pillar|shrub|flower|lamp|nandi)\.glb$|^(door-n|soil|soil-n|rock|rock-n|blocks-n|path-n|kolam|tower)\.webp$/, own=f=>'assets/'+(lite&&LIGHT.test(f)?'phone/':'')+f;
const tex=(f,rx=1,ry=rx,color=true)=>TL.loadAsync(/^(\/|https?:)/.test(f)?f:own(f)).then(b=>{const t=new THREE.Texture(b);t.flipY=false;t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(color)t.colorSpace=THREE.SRGBColorSpace;return t});
const pair=async(n,rx,ry)=>({map:await tex(n+'.webp',rx,ry),normalMap:await tex(n+'-n.webp',rx,ry,false)});
const pixels=async f=>{const b=await createImageBitmap(await(await fetch('assets/'+f)).blob()),c=document.createElement('canvas'),k=lite?.6:1,w=c.width=Math.round(b.width*k),h=c.height=Math.round(b.height*k),g=c.getContext('2d');g.drawImage(b,0,0,w,h);return{w,h,d:g.getImageData(0,0,w,h).data}};
const glb=f=>GL.loadAsync(own(f)).then(g=>{g.scene.updateMatrixWorld(true);return g.scene});

/* ---------- small helpers ---------- */
function canvasTex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return t}
const std=o=>new THREE.MeshStandardMaterial({roughness:.9,...o}), matte=o=>new THREE.MeshLambertMaterial(o);
const box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed();
const lathe=(pts,n=20)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n).toNonIndexed();
const add=(geo,mat,parent=scene,cast=true)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m};
/** lay a tiling texture on any shape without stretching: size = metres per tile */
function boxUV(g,size){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));const[u,v]=b>a&&b>c?[p.getX(i),p.getZ(i)]:a>c?[p.getZ(i),p.getY(i)]:[p.getX(i),p.getY(i)];uv[i*2]=u/size;uv[i*2+1]=v/size}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g}
const matrixOf=p=>new THREE.Matrix4().compose(new THREE.Vector3(p.x,p.y||0,p.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,p.r||0,0)),new THREE.Vector3(p.fx?-(p.s||1):p.s||1,p.s||1,p.s||1));
function instanced(geo,mat,list,parent=scene,cast=true,pre){const m=new THREE.InstancedMesh(geo,mat,list.length),c=new THREE.Color();
  list.forEach((p,i)=>{const M=matrixOf(p);if(pre)M.multiply(pre);m.setMatrixAt(i,M);if(p.c)m.setColorAt(i,c.set(p.c))});
  m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;parent.add(m);return m}
/** place many copies of a downloaded model, scaled to a real height in metres */
function plant(model,height,list,parent,cast=true,tweak){const b=new THREE.Box3().setFromObject(model),s=height/(b.max.y-b.min.y),c=b.getCenter(new THREE.Vector3());
  const pre=new THREE.Matrix4().makeScale(s,s,s).multiply(new THREE.Matrix4().makeTranslation(-c.x,-b.min.y,-c.z));
  model.traverse(o=>{if(!o.isMesh)return;const m=tweak(o.material);instanced(o.geometry,m,list,parent,cast,pre.clone().multiply(o.matrixWorld))})}
/** plain float geometry from a compressed model mesh */
function bake(o){const g=new THREE.BufferGeometry(),src=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
  for(const k of['position','normal']){const a=src.attributes[k],f=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){f[i*3]=a.getX(i);f[i*3+1]=a.getY(i);f[i*3+2]=a.getZ(i)}g.setAttribute(k,new THREE.BufferAttribute(f,3))}
  return g.applyMatrix4(o.matrixWorld)}
const meshes=m=>{const l=[];m.traverse(o=>o.isMesh&&l.push(o));return l};
/** turn a photo + its depth picture into a real 3D surface */
function relief(H,place,mirror){const{w,h,d}=H,pos=[],uv=[],idx=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/(w-1),v=1-j/(h-1);pos.push(...place(u,v,(d[(j*w+i)*4]-128)/127));uv.push(u,v)}
  for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i,b=a+1,c=a+w,e=c+1;mirror?idx.push(a,b,c,b,e,c):idx.push(a,c,b,b,c,e)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}

/* ---------- sky and lanterns: the page itself shows a picture of them until all of this is ready ---------- */
const LZ=-42, horN=new THREE.Color('#7f9fd2');
const files=Promise.all([
  pair('rock'),pair('blocks'),pair('path'),pair('door'),pair('frame',1,1),pair('soil',90),pixels('tower-h.png'),pixels('base-h.png'),pixels('lintel-h.png'),
  glb('palm.glb'),glb('banyan.glb'),glb('pillar.glb'),glb('lamp.glb'),glb('nandi.glb'),glb('shrub.glb'),glb('flower.glb'),tex('kolam.webp'),new THREE.TextureLoader().loadAsync('assets/sky-env.webp')]);
const [skyT,lanternM]=await Promise.all([tex('sky.webp'),glb('lanterns.glb')]);
const glowTex=canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,205,120,.9)');r.addColorStop(.25,'rgba(255,160,70,.35)');r.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
/* sky photograph, graded from before-dawn to morning */
const skyU={map:{value:skyT},hor:{value:new THREE.Color()},dawn:{value:0},time:{value:0}};
skyT.wrapS=THREE.MirroredRepeatWrapping;skyT.wrapT=THREE.ClampToEdgeWrapping;skyT.generateMipmaps=false;skyT.minFilter=THREE.LinearFilter;
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(500,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:skyU,
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform sampler2D map;uniform vec3 hor;uniform float dawn,time;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec3 v=normalize(d);float el=asin(clamp(v.y,0.,1.))/3.14159265;float u=atan(v.x,-v.z)/6.2831853;
   vec3 s=texture2D(map,vec2((u+time*.0002)/.41667+.5,1.-(.5-el)*1.91402)).rgb;float l=dot(s,vec3(.3,.6,.1));
   s=max(mix(vec3(l),s,1.18),0.);
   float cloud=smoothstep(.34,.62,l);
   vec3 day=s*vec3(1.02,1.1,1.16);
   vec3 early=mix(s*vec3(.46,.62,.88),vec3(l*.92,l*.93,l),cloud*.8);
   vec3 c=mix(early,day,dawn);c=mix(hor,c,smoothstep(.0,.035,el));
   c+=(h(gl_FragCoord.xy)-.5)/170.;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}));
/* ---------- sky lanterns (three scanned paper shapes) ---------- */
let layoutLanterns;const lanternGeo=[];const openPitch=()=>(camera.fov/2+1.5)*Math.PI/180; // look far enough up that only sky is behind the names
const U={time:{value:0},show:{value:1},px:{value:1}},lanterns=new THREE.Group();
/** the same places as the drawn lanterns (skyPlaces, in index.html), turned into 3D; the size on screen decides how far away each one is */
let drift=[],atEnd=false;
const lanternPlaces=()=>{const a=camera.aspect,th=Math.tan(camera.fov*Math.PI/360),pitch=openPitch(),c=Math.cos(pitch),s=Math.sin(pitch);
 return skyPlaces(W,H,atEnd).map(([x,y,h],i)=>{if(!h)return[0,-500,0];const[mx,my]=!atEnd&&drift[i]||[0,0],tall=2*(.95+(i*.618)%1*.5),d=tall*.45/(th*h),vy=(1-y*2+my)*th*d;
  return[(x*2-1+mx)*th*a*d,56+vy*c+d*s-tall/2,96+vy*s-d*c]})};
{const extra=[[-19,31,12],[21,34,8],[-31,38,-6],[33,30,2],[-27,47,-18],[29,49,-14],[-40,27,6],[42,40,-8]],n=18+extra.length;
 const place='attribute vec3 off;attribute float ph;uniform float time;vec3 at(){vec3 o=off;o.y+=(sin(time*.42+ph*30.)-sin(ph*30.))*.3;o.x+=(sin(time*.29+ph*47.)-sin(ph*47.))*.24;return o;}',mine=[],all=meshes(lanternM);let k0=0;
 const attrs=[];
 all.forEach((o,kind)=>{const b=bake(o);b.computeBoundingBox();const bb=b.boundingBox,c=bb.getCenter(new THREE.Vector3()),s=2/(bb.max.y-bb.min.y);b.translate(-c.x,-bb.min.y,-c.z).scale(s,s,s);lanternGeo.push(b);
  const ids=[];for(let i=kind;i<n;i+=all.length)ids.push(i);const g=new THREE.InstancedBufferGeometry().copy(b);
  const off=new THREE.InstancedBufferAttribute(new Float32Array(ids.length*3),3);g.setAttribute('off',off);g.setAttribute('ph',new THREE.InstancedBufferAttribute(Float32Array.from(ids,i=>(i*.618)%1),1));g.instanceCount=ids.length;attrs.push([ids,off]);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,side:THREE.DoubleSide,
   vertexShader:place+`varying float h,f,ed;varying vec3 q;void main(){h=position.y/2.;q=position;float a=ph*6.283,s=.95+ph*.5,w=sin(time*.5+ph*30.)*.03;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec3 p=position*s;p.xz=r*p.xz;p.x+=p.y*w;vec3 nn=normal;nn.xz=r*nn.xz;f=.95+.05*sin(time*5.+ph*60.)*sin(time*3.1+ph*20.);vec4 mv=modelViewMatrix*vec4(p+at(),1.);ed=abs(dot(normalize(normalMatrix*nn),normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform float show;varying float h,f,ed;varying vec3 q;
   void main(){float g=1.-smoothstep(.05,1.,h);vec3 c=mix(vec3(.5,.17,.03),vec3(1.,.55,.16),smoothstep(0.,.45,g));c=mix(c,vec3(1.,.9,.66),smoothstep(.42,.95,g));if(!gl_FrontFacing)c=mix(vec3(1.,.6,.22),vec3(1.,.93,.72),g);
    c*=.72+.28*ed;c*=.95+.05*sin(atan(q.z,q.x)*8.);c*=f;gl_FragColor=vec4(c,show);
   #include <colorspace_fragment>
   }`}));m.frustumCulled=false;lanterns.add(m)});
 const pg=new THREE.BufferGeometry(),pa=new THREE.Float32BufferAttribute(n*3,3);pg.setAttribute('position',pa);pg.setAttribute('off',pa);pg.setAttribute('ph',new THREE.Float32BufferAttribute(Array.from({length:n},(_,i)=>(i*.618)%1),1));
 const hs=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:{...U,map:{value:glowTex}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'uniform float px;'+place+'void main(){vec4 v=modelViewMatrix*vec4(at()+vec3(0.,.7,0.),1.);gl_PointSize=min(px*4.4/-v.z,300.);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform sampler2D map;uniform float show;void main(){vec4 c=texture2D(map,gl_PointCoord);gl_FragColor=vec4(c.rgb*c.a*.34*show,1.);}'}));hs.frustumCulled=false;hs.renderOrder=-1;lanterns.add(hs);
 layoutLanterns=()=>{const keep=seed,w=[...lanternPlaces()];while(w.length<n-extra.length)w.push([0,-500,0]);w.push(...extra);attrs.forEach(([ids,off])=>{ids.forEach((i,k)=>off.setXYZ(k,...w[i]));off.needsUpdate=true});w.forEach((q,i)=>pa.setXYZ(i,...q));pa.needsUpdate=true;seed=keep}}
/* ---------- the film: scroll -> camera ---------- */
const KEYS_A=[ // progress, camera x y z, look-at x y z
 [0,   0,56,96,  0,96,0],   // look-up height is set in size()
 [.1,  0,55,94,  0,90,0],
 [.3,  0,8,60,   0,16.5,0],
 [.4,  0,5,45,   0,15,0],
 [.5,  0,7.4,25.6, 0,0,15.4],  // stop and look down at the muggu
 [.58, 0,7,25,   0,0,15.2],
 [.65, 0,2.9,20, 0,4.6,0],
 [.72, 0,2.5,12.5,0,3.4,-6],
 [.81, 0,2.4,-9, 0,2.9,-30],
 [.92, 0,2.4,-31,0,2.7,LZ],
 [1,   0,2.4,-34.6,0,3.2,LZ]];
function pose(p,KEYS=KEYS_A){let i=0;while(i<KEYS.length-2&&p>KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],z=KEYS[Math.max(0,i-1)],c=KEYS[Math.min(KEYS.length-1,i+2)],h=b[0]-a[0],t=clamp((p-a[0])/h),out=[];
 for(let k=1;k<7;k++){const ma=i?(b[k]-z[k])/(b[0]-z[0])*h*.75:0,mb=(c[k]-a[k])/(c[0]-a[0])*h*.75,t2=t*t,t3=t2*t;out.push((2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*ma+(-2*t3+3*t2)*b[k]+(t3-t2)*mb)}return out}
let W=0,H=0,court=null;
function aimSky(){if(!court)return;for(const k of court.keys.slice(-2)){k[4]=0;k[5]=k[2]+60*Math.tan(openPitch());k[6]=court.zE-60}court.sky.rotation.x=openPitch()}
const glowSize=()=>{U.px.value=H*ratio/2/Math.tan(camera.fov*Math.PI/360)};
let screenful=1; // one screen of scrolling, measured only when the window changes
function size(){const s=$('stage');screenful=$('journey').offsetHeight/(9+(court?court.length:0))||1;if(s.clientWidth===W&&s.clientHeight===H)return;W=s.clientWidth;H=s.clientHeight;renderer.setSize(W,H,false);camera.aspect=W/H;camera.fov=lerp(64,45,clamp((W/H-.5)/.9));glowSize();camera.updateProjectionMatrix();KEYS_A[0][5]=56+96*Math.tan(openPitch());KEYS_A[1][5]=55+94*Math.tan(openPitch()*.9);layoutLanterns();aimSky()}
addEventListener('resize',size);size();

scene.add(skyDome,lanterns);skyU.hor.value.copy(horN);
let clock=0,ready=false;const jobs=[];
/** a clock that never jumps: if the phone is busy for a moment the lanterns pause, they do not leap */
function tickClock(dt){clock+=Math.min(dt,.034);if(!calm)U.time.value=clock;skyU.time.value=U.time.value}
{const[x,y,z,lx,ly,lz]=pose(0);camera.position.set(x,y,z);camera.lookAt(lx,ly,lz);
 const pump=()=>{if(ready)return;const t0=performance.now();while(jobs.length&&performance.now()-t0<8)jobs.shift()();requestAnimationFrame(pump)};requestAnimationFrame(pump)} // a little work per picture, so the page stays smooth
const breathe=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0))); // let the opening draw between two pieces of work
await breathe();

const flameTex=canvasTex(64,128,g=>{const r=g.createRadialGradient(32,88,2,32,78,40);r.addColorStop(0,'#fffbe6');r.addColorStop(.35,'#ffd26a');r.addColorStop(.75,'#ff7a1e');r.addColorStop(1,'#ff5a0000');
  g.fillStyle=r;g.filter='blur(1.5px)';g.beginPath();g.moveTo(32,6);g.bezierCurveTo(42,48,52,70,49,94);g.bezierCurveTo(46,120,18,120,15,94);g.bezierCurveTo(12,70,22,48,32,6);g.fill()});
seed=1737600934;const stripes=canvasTex(512,256,(g,w,h)=>{for(let i=0;i<4;i++){g.fillStyle=i%2?'#e6dccb':'#a4392c';g.fillRect(i*128,0,128,h)}
  for(let i=0;i<9000;i++){const v=rnd()<.5?40:235;g.fillStyle=`rgba(${v},${v*.9|0},${v*.8|0},${rnd()*.1})`;const q=1+rnd()*7;g.fillRect(rnd()*w,rnd()*h,q,q*(.5+rnd()*2))}
  const r=g.createLinearGradient(0,h*.5,0,h);r.addColorStop(0,'rgba(80,50,30,0)');r.addColorStop(1,'rgba(80,48,28,.6)');g.fillStyle=r;g.fillRect(0,0,w,h)});

await breathe();
/* ---------- light ---------- */
const hemi=new THREE.HemisphereLight('#cfe0ff','#b08a68',1);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe3bd',3);sun.position.set(44,50,62);sun.target.position.set(0,10,0);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-46,right:46,top:44,bottom:-40,near:5,far:200});sun.shadow.bias=-.0008;sun.shadow.normalBias=.08;
scene.add(sun,sun.target);
const gold=std({color:'#c8913a',metalness:1,roughness:.3});
await breathe();
{const pm=new THREE.PMREMGenerator(renderer);gold.envMap=pm.fromScene(new RoomEnvironment(),.04).texture;gold.envMapIntensity=.7}

/* ---------- everything that needs files ---------- */
const [rock,blocks,path,leafT,frameT,soil,Htow,Hbas,Hlin,palm,banyan,pillarM,lampM,nandi,shrub,flower,kolam,skyEnv]=await files;
const photo=async(n,cutout)=>matte({map:await tex(n+'.webp').then(t=>{t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t}),...(cutout&&{alphaTest:.5,alphaToCoverage:true})});
const [towerMat,baseMat,lintelMat]=await Promise.all([photo('tower',true),photo('base'),photo('lintel')]);

await breathe();
{ // soft light from that same sky on every surface
  const c=canvasTex(512,256,g=>{g.fillStyle='#8a6a50';g.fillRect(0,0,512,256);g.drawImage(skyEnv.image,0,0,512,128,0,0,512,132)});c.mapping=THREE.EquirectangularReflectionMapping;scene.environment=new THREE.PMREMGenerator(renderer).fromEquirectangular(c).texture}

const rockMat=std({...rock,color:'#c9c4ba'}),pillarMat=matte({map:rock.map,color:'#cfcac4',side:THREE.DoubleSide}),blockMat=std({...blocks,color:'#d8c6ae'});

await breathe();
/* ---------- gopuram ---------- */
const temple=new THREE.Group();scene.add(temple);
const BASE=8.6,TOP=20.4;
{ // the photo's clean left half, and the same half mirrored: cornices, statues and doors line up exactly
  const calmPhoto=(g,m)=>{const o=add(g,m,temple);o.receiveShadow=false;return o}, up=v=>BASE-.04+TOP*(v*.84+v*v*.16);
  for(const s of[-1,1]){
    calmPhoto(relief(Htow,(u,v,h)=>[s*(1-u)*9.35,up(v),lerp(6.5,2.5,v)+clamp(h,-.6,.6)*.6],s>0),towerMat);
    for(const[y,z]of[[BASE-4.3,6.72],[BASE-8.55,6.95]])calmPhoto(relief(Hbas,(u,v,h)=>[s*(9.4-u*6.3),y+v*4.3,z+clamp(h,-.6,.6)*.55],s>0),baseMat);
    calmPhoto(relief(Hlin,(u,v,h)=>[s*(1-u)*3.12,BASE-1.62+v*1.6,7.02+clamp(h,-.6,.6)*.25],s>0),lintelMat)}
  // seven gold kalasams along the ridge
  const k=lathe([[0,0],[.2,0],[.13,.08],[.1,.14],[.27,.26],[.34,.42],[.3,.58],[.12,.7],[.17,.76],[.17,.8],[.08,.86],[.1,.96],[.05,1.12],[0,1.42]],24);k.computeVertexNormals();
  instanced(k,gold,[-3,-2,-1,0,1,2,3].map(i=>({x:i*.8,y:up(.921)-(i?0:-.28),z:2.75,s:1})),temple)}
{const g=[];for(const s of[-1,1]){const x=s*6.2;g.push(box(6.5,BASE,12.8,x,BASE/2,0));let y=0;for(const[h,o]of[[.55,.75],[.35,.5],[.5,.28],[.22,.48],[.75,.1],[.3,.42],[.5,.16],[.24,.5],[.75,.02],[.32,.38]]){g.push(box(6.5+o,h,12.8+o*2,x+s*o/2-(s*.0),y+h/2,0));y+=h}
  for(let i=0;i<4;i++)g.push(box(.5,3.6,.36,s*(3.6+i*1.72),2.1,6.55));g.push(box(.62,7,1,s*2.72,3.5,6.75))}
 g.push(box(6,BASE-6.6,12.8,0,6.6+(BASE-6.6)/2,0),box(6.4,.5,.9,0,6.95,6.75));add(boxUV(mergeGeometries(g),3.2),matte({map:rock.map,color:'#b9b0a2'}),temple)}

await breathe();
/* doors: carved teak leaves in a deep frame, brass bosses, bells and rings, and the gadapa (threshold) */
const brass=std({color:'#c08a3c',metalness:1,roughness:.36,envMap:gold.envMap,envMapIntensity:1.05}),hinges=[];
{const leafMat=std({...leafT,roughness:.6}),frameMat=std({...frameT,roughness:.62}),plain=std({map:frameT.map,color:'#8d7566',roughness:.7});
 leafMat.normalScale.set(1.15,1.15);
 const boss=lathe([[0,.085],[.012,.07],[.03,.062],[.05,.045],[.058,.026],[.072,.028],[.078,.014],[.092,.012],[.096,0]].reverse(),20).rotateX(Math.PI/2);boss.computeVertexNormals();
 const bell=lathe([[0,.118],[.012,.116],[.014,.1],[.03,.092],[.04,.07],[.045,.035],[.06,.008],[.062,0],[.05,.004]].reverse(),16);bell.computeVertexNormals();
 const drop=mergeGeometries([bell,new THREE.SphereGeometry(.014,8,6).toNonIndexed().translate(0,-.008,0),new THREE.CylinderGeometry(.004,.004,.05,5).toNonIndexed().translate(0,.14,0)]);
 for(const s of[-1,1]){const h=new THREE.Group();h.position.set(s*2.4,0,5.7);temple.add(h);hinges.push([h,s]);
  // the carving is one picture across the whole leaf; frame members stand proud of the panels
  const pn=[box(2.38,6.6,.1,-s*1.19,3.3,0)];for(const x of[.12,1.19,2.26])pn.push(box(.2,6.6,.13,-s*x,3.3,.055));for(let i=0;i<=5;i++)pn.push(box(2.38,.2,.125,-s*1.19,.12+i*1.27,.055));
  const g=mergeGeometries(pn),p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=Math.abs(p.getX(i))/2.38;uv[i*2+1]=clamp(p.getY(i)/6.6,.002,.998)}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));add(g,leafMat,h);
  const st=[],pin=(q,x,y,z)=>st.push(q.clone().translate(-s*x,y,z));
  for(let i=0;i<=5;i++)for(const x of[.12,1.19,2.2])pin(boss.clone().scale(1.05,1.05,1.05),x,.12+i*1.27,.12);
  const nail=new THREE.SphereGeometry(.018,8,6).scale(1,1,.6).toNonIndexed();for(let i=0;i<=5;i++)for(const c of[.655,1.725])for(const o of[-.3,-.15,0,.15,.3])pin(nail,c+o,.12+i*1.27,.12);
  for(let i=2;i<=4;i++)for(const c of[.655,1.725])for(const o of[-.3,-.1,.1,.3])pin(drop.clone().scale(1.2,1.2,1.2),c+o,.12+i*1.27-.25,.105);
  // ring pull on a lotus plate
  const plate=lathe([[0,.05],[.03,.046],[.05,.03],[.075,.026],[.085,.03],[.12,.016],[.135,.016],[.14,0]].reverse(),28).rotateX(Math.PI/2);plate.computeVertexNormals();pin(plate,2.2,3.28,.12);
  pin(new THREE.TorusGeometry(.125,.017,12,36).toNonIndexed(),2.2,3.17,.175);
  add(mergeGeometries(st),brass,h);
  if(s>0){const a=add(boxUV(box(.13,6.6,.07,-2.4,3.3,.13),.34),frameMat,h);const u=a.geometry.attributes.uv,q=a.geometry.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+(q.getX(i)+2.4)/.36,q.getY(i)/.6)} // centre bead covers the join
 }
 // frame: carved face, plain stepped sides
 const face=(w,len,x,y,z,turn)=>{const g=new THREE.PlaneGeometry(w,len),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,u.getY(i)*len/(w*3.53));if(turn)g.rotateZ(Math.PI/2);add(g.translate(x,y,z),frameMat,temple)};
 const f=[box(5.1,.5,.5,0,6.5,6.2)];for(const s of[-1,1]){f.push(box(.36,6.7,.5,s*2.27,3.35,6.2),box(.1,6.5,.14,s*2.07,3.25,6.1));face(.34,6.24,s*2.27,3.13,6.453)}face(.4,4.86,0,6.45,6.453,true);
 const fg=mergeGeometries(f),fu=fg.attributes.uv,fp=fg.attributes.position;for(let i=0;i<fu.count;i++)fu.setXY(i,.06,fp.getY(i)/1.2+fp.getX(i)*.3);add(fg,plain,temple);
 // gadapa: turmeric with kumkum dots and white rice-flour lines
 const gad=canvasTex(1024,96,(g,w,ht)=>{g.fillStyle='#c98a12';g.fillRect(0,0,w,ht);for(let i=0;i<5000;i++){g.fillStyle=rnd()<.5?`rgba(120,66,8,${rnd()*.16})`:`rgba(255,214,96,${rnd()*.16})`;const q=2+rnd()*8;g.fillRect(rnd()*w,rnd()*ht,q*2,q)}
  g.strokeStyle='#f6eddc';g.lineWidth=3;for(const y of[9,87]){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
  for(let i=0;i<9;i++){const x=(i+.5)*w/9;g.fillStyle='#a3131f';g.beginPath();g.arc(x,48,13+rnd()*1.5,0,7);g.fill();g.lineWidth=2.6;for(let k=0;k<8;k++){const a=k*Math.PI/4;g.beginPath();g.ellipse(x+Math.cos(a)*25,48+Math.sin(a)*25,7,3.6,a,0,7);g.stroke()}}});
 const sill=box(4.3,.3,.52,0,.15,6.2);const su=sill.attributes.uv,sp=sill.attributes.position;for(let i=0;i<su.count;i++)su.setXY(i,sp.getX(i)/4.3+.5,su.getY(i));add(sill,matte({map:gad}),temple)}

await breathe();
/* marigolds: a ruffled flower, strung hundreds of times */
const flowerBall=detail=>{const marigold=new THREE.IcosahedronGeometry(1,detail),p=marigold.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const a=Math.atan2(v.z,v.x),t=Math.acos(v.y),k=1+.2*Math.sin(a*9+Math.floor(t*4.5)*1.9)*Math.sin(t)+.13*Math.cos(t*19);p.setXYZ(i,v.x*k,v.y*.78*k,v.z*k)}marigold.computeVertexNormals();return marigold};
const marigold=flowerBall(2),marigoldFar=lite?flowerBall(1):marigold; // far: only for strings high above the street
const marigoldFront=(()=>{const g=new THREE.IcosahedronGeometry(1,lite?4:5),p=g.attributes.position,v=new THREE.Vector3(),keep=[];for(let i=0;i<p.count;i+=3){let z=0;for(let k=0;k<3;k++)z+=p.getZ(i+k);if(z<.15)continue;for(let k=0;k<3;k++){v.fromBufferAttribute(p,i+k).normalize();const t=Math.acos(v.z),a=Math.atan2(v.y,v.x),ring=t*3.1,k2=1+.13*Math.cos(ring*6.283)+.1*Math.sin(a*11+Math.floor(ring)*2.3)*Math.min(1,t*1.6);keep.push(v.x*k2,v.y*k2,v.z*.75*k2)}}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));o.computeVertexNormals();return o})();
const petalMat=matte({}),F1=['#f08a12','#f59f1e','#e67a0c'],F2=['#ffc62e','#f8b81c','#ffd24a'],pick=a=>a[rnd()*a.length|0];
{const f=[];for(let i=0;i<=24;i++){const x=-2.75+i*5.5/24,n=5+Math.round(6*Math.pow(Math.abs(i/12-1),1.4));for(let j=0;j<n;j++)f.push({x:x+(rnd()-.5)*.04,y:6.95-j*.185,z:7.55+(rnd()-.5)*.06,s:.112+rnd()*.018,r:(rnd()-.5)*.7,c:j===n-1?'#8e1626':pick(i%2?F1:F2)})}
 for(let i=0;i<130;i++){const q=i/129*3%1;f.push({x:-3.2+i/129*6.4,y:7.55-Math.sin(q*Math.PI)*.42,z:7.62+(rnd()-.5)*.05,s:.12+rnd()*.02,r:(rnd()-.5)*.7,c:i%8<4?pick(F1):pick(['#f6ead6','#efe0c4'])})}
 instanced(marigoldFront,petalMat,f,temple)}

await breathe();
/* ---------- temple yard ---------- */
const leafy=o=>m=>matte({map:m.map,color:m.map?o.color:m.color,side:THREE.DoubleSide,...((m.alphaTest||m.transparent||/leaf|leaves|branch|vine|tree_2|shrub|periwinkle/i.test(m.name))&&{alphaTest:o.alphaTest})});
const yard=new THREE.Group();scene.add(yard);
add(new THREE.PlaneGeometry(700,700).rotateX(-Math.PI/2).translate(0,-.03,0),matte({map:soil.map,color:'#cfc0aa'}),yard,false);
add(boxUV(box(8,.16,88,0,.02,50.5),3.4),matte({map:path.map,normalMap:path.normalMap,color:'#d8c0a6'}),yard,false);
/* the muggu: one-line pulli kolam. The thread runs diagonally between the dots and turns back at the edge,
   so the curve is traced by a rule, and the scroll draws it in that same order. */
const mugguU={draw:{value:0}};
{const R=3,C=.76,has=(i,j)=>Math.abs(i)+Math.abs(j)<=R,D=[[0,-1],[1,0],[0,1],[-1,0]],seen=new Set(),loops=[]; // sides: N E S W
 for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(has(i,j))for(let a0=0;a0<4;a0++)for(const t0 of[1,3]){let c=[i,j],a=a0,t=t0;const id=()=>c+'|'+a+'|'+t;if(seen.has(id()))continue;const L=[];
  while(!seen.has(id())){const b=(a+t)%4;seen.add(id());seen.add(c+'|'+b+'|'+((4-t)%4)); // same arc walked backwards
   const edge=!has(c[0]+D[a][0],c[1]+D[a][1]),q=edge?.6:.5;L.push([(c[0]+D[a][0]*q)*C,(c[1]+D[a][1]*q)*C]);
   const n=[c[0]+D[b][0],c[1]+D[b][1]];if(has(...n)){c=n;a=(b+2)%4;t=(4-t)%4}else a=b}
  if(L.length>2)loops.push(L)}
 const pos=[],at=[],idx=[],total=loops.reduce((n,l)=>n+l.length,0);let done=0;
 for(const L of loops){const cv=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal'),n=L.length*10,b0=pos.length/3;
  for(let i=0;i<=n;i++){const u=i/n,p=cv.getPoint(u),g=cv.getTangent(u);for(const e of[-1,1]){pos.push(p.x-g.z*e*.1,0,p.z+g.x*e*.1);at.push((done+u*L.length)/total,e)}if(i<n){const k=b0+i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}done+=L.length}
 const line=new THREE.BufferGeometry();line.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));line.setAttribute('at',new THREE.Float32BufferAttribute(at,2));line.setIndex(idx);
 const flour=`float n(vec2 p){return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453);}`;
 const mk=(w,col,al)=>new THREE.ShaderMaterial({uniforms:mugguU,transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:'attribute vec2 at;varying vec2 a;varying vec3 q;void main(){a=at;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:flour+`uniform float draw;varying vec2 a;varying vec3 q;void main(){if(a.x>draw)discard;float e=abs(a.y)+(n(q.xz*70.)-.5)*.16;float k=(1.-smoothstep(${w-.1},${w+.06},e))*(.86+.14*n(q.xz*110.));if(k<.02)discard;gl_FragColor=vec4(${col},k*${al});
  #include <colorspace_fragment>
  }`});
 const g=new THREE.Group();g.position.set(0,0,15.6);yard.add(g);
 const kaavi=new THREE.Mesh(line,mk(.93,'vec3(.42,.07,.03)','.8')),white=new THREE.Mesh(line,mk(.5,'vec3(.98,.95,.88)','1.'));kaavi.position.y=.118;white.position.y=.126;white.renderOrder=2;kaavi.renderOrder=1;g.add(kaavi,white);
 const dots=[];for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(has(i,j))dots.push({x:i*C,y:.125,z:j*C});
 instanced(new THREE.CylinderGeometry(.062,.07,.012,14),matte({color:'#fffaf0'}),dots,g,false);
 const buds=[];for(const[x,z]of[[0,-1],[1,0],[0,1],[-1,0]])for(let k=0;k<6;k++){const a=k/6*6.283;buds.push({x:x*3.15+Math.cos(a)*(k?.13:0),y:.16,z:z*3.15+Math.sin(a)*(k?.13:0),s:.085,r:a,c:k?pick(F1):'#8e1626'})}instanced(marigold,petalMat,buds,g,false)}
{const g=[],k=[];for(const s of[-1,1]){const w=box(90,4.2,1.1,s*55,2.1,-1);g.push(boxUV(w,3.5));k.push(box(90,.3,1.5,s*55,4.35,-1),box(90,.22,1.9,s*55,4.6,-1),box(90,.4,1.4,s*55,.2,-1))}
 add(mergeGeometries(g),matte({map:stripes}),yard);add(boxUV(mergeGeometries(k),3),rockMat,yard)}
{const at=[];for(const[x,z,s,r]of[[-13,10,1.15,.4],[13.5,8,1.05,2.6],[-18,22,1,1.7],[18.5,20,1.2,4.2],[-25,9,1.2,3.1],[26,11,1.1,5.4],[-24,30,1.1,.9],[25,33,1.05,2.2],[-16,-9,1.25,5],[17,-10,1.3,1.1],[-33,20,1.1,2.4],[34,22,1.2,3.6]])at.push({x,z,s,r});
 plant(palm,13,at,yard,true,leafy({color:'#e9e6d2',alphaTest:.3}))}
plant(banyan,14,[{x:-27,z:-15,r:.4,s:1.1},{x:29,z:-17,r:2.2,s:1.2},{x:-48,z:-14,r:4,s:1.25},{x:50,z:-12,r:1,s:1.15}],yard,true,leafy({color:'#e6e8cc',alphaTest:.4}));
{const a=[],b=[];const n=small?12:16;for(const s of[-1,1])for(let i=0;i<n;i++){const z=11+i*42/n;a.push({x:s*(5.9+rnd()*.7),z,r:Math.PI/2+(rnd()-.5)*.9,s:1+rnd()*.35});b.push({x:s*(4.95+rnd()*.35),z:z+1.2,r:Math.PI/2+(rnd()<.5?Math.PI:0)+(rnd()-.5)*.6,s:.85+rnd()*.4})}
 plant(shrub,1.7,a,yard,true,leafy({color:'#d6e0b6',alphaTest:.35}));plant(flower,1.3,b,yard,true,leafy({color:'#ffffff',alphaTest:.35}))}
{ // two scanned Nandi statues on plinths by the door
 // the second one is a true mirror image, so both face the path and both catch the sun
 for(const s of[-1,1]){const g=new THREE.Group(),b=new THREE.Box3().setFromObject(nandi),c=b.getCenter(new THREE.Vector3()),k=1.75/(b.max.y-b.min.y);g.position.set(s*6.6,1.02,11);g.scale.set(s*k,k,k);
  for(const o of meshes(nandi)){const m=new THREE.Mesh(o.geometry,matte({vertexColors:!!o.geometry.attributes.color,color:'#ffffff',emissive:'#3a3630',side:THREE.DoubleSide}));m.applyMatrix4(new THREE.Matrix4().makeTranslation(-c.x,-b.min.y,-c.z).multiply(o.matrixWorld));m.castShadow=true;g.add(m)}yard.add(g)}
 add(boxUV(mergeGeometries([-1,1].flatMap(s=>[box(2.5,.3,2.6,s*6.6,.15,11),box(2.1,.5,2.2,s*6.6,.55,11),box(2.4,.24,2.5,s*6.6,.91,11)])),2.2),rockMat,yard)}

await breathe();
/* ---------- pillared hall ---------- */
let pillarGeo;
const hall=new THREE.Group();scene.add(hall);
const Z0=-6.4,Z1=-50;
function archWall(){const s=new THREE.Shape([[-11.5,0],[-3.3,0]].map(p=>new THREE.Vector2(...p)));s.lineTo(-3.3,3.25);s.absarc(0,3.25,3.3,Math.PI,0,true);s.lineTo(3.3,0);s.lineTo(11.5,0);s.lineTo(11.5,8.4);s.lineTo(-11.5,8.4);return new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:40}).translate(0,0,Z1-.5)}
add(boxUV(box(23,.2,Z0-Z1+13,0,-.03,(Z0+Z1+13)/2),2.6),std({...path,color:'#a48e78',roughness:.38}),hall,false);
add(boxUV(mergeGeometries([box(1,8,Z0-Z1,11.3,4,(Z0+Z1)/2),box(1,8,Z0-Z1,-11.3,4,(Z0+Z1)/2),archWall()]),2.8),blockMat,hall);
add(boxUV(mergeGeometries([box(23,.6,Z0-Z1,0,8.35,(Z0+Z1)/2),...Array.from({length:8},(_,i)=>box(22,.55,.95,0,7.8,-10-i*5.2)),...[-1,1].map(s=>box(.95,.5,Z0-Z1,s*3.9,7.85,(Z0+Z1)/2))]),3),rockMat,hall);
{const parts=meshes(pillarM).map(bake),g=pillarGeo=mergeGeometries(parts);g.rotateY(-Math.atan2(.4,1.1));g.computeBoundingBox();
 const big=parts.slice().sort((a,b)=>b.attributes.position.count-a.attributes.position.count)[0].clone().rotateY(-Math.atan2(.4,1.1));big.computeBoundingBox();const c=big.boundingBox.getCenter(new THREE.Vector3()),k=7.65/(g.boundingBox.max.y-g.boundingBox.min.y);
 g.translate(-c.x,-g.boundingBox.min.y,-c.z).scale(k,k,k);g.computeVertexNormals();boxUV(g,2.4); // the download's own normals point the wrong way, which made the fronts black
 const at=[];for(let z=-10;z>=-46.5;z-=5.2)for(const s of[-1,1])at.push({x:s*3.9,z,r:s>0?Math.PI:0},{x:s*8.7,z,r:s>0?Math.PI:0});instanced(g,pillarMat,at,hall)}
/* light shafts */
{const sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float a=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x)*pow(u.y,1.2)*.3;gl_FragColor=vec4(vec3(1.,.74,.45)*a,1.);}'});
 for(let i=0;i<7;i++){const z=-12.6-i*5.2;add(new THREE.PlaneGeometry(1.3,1.7).rotateY(-Math.PI/2).translate(10.75,5.8,z),new THREE.MeshBasicMaterial({color:'#ffd9a0'}),hall,false);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([10.7,6.6,z-.65,10.7,6.6,z+.65,2.4,.1,z-1.7,2.4,.1,z+1.1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setIndex([0,2,1,1,2,3]);hall.add(new THREE.Mesh(g,sm))}}
await breathe();
/* silk backdrop with folds, marigold arch */
const curtain=[];
{const silkMat=new THREE.MeshPhysicalMaterial({color:'#7d1220',roughness:.55,sheen:1,sheenColor:new THREE.Color('#ff8a70'),sheenRoughness:.4,side:THREE.DoubleSide});
 for(const s of[-1,1]){const g=new THREE.PlaneGeometry(3.34,6.6,80,30).translate(s*1.65,0,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),t=(3.3-y)/6.6;p.setZ(i,Math.sin(x*7.5+Math.sin(x*2.1)*1.4)*(.07+t*.09)+Math.sin(x*17+y*.6)*.018)}
 g.translate(-s*3.3,3.35,0);g.computeVertexNormals();const m=add(g,silkMat,hall,false);m.position.set(s*3.3,0,-49.1);curtain.push(m)}
 const f=[];const arc=(r,n,cs)=>{for(let i=0;i<n;i++){const a=i/(n-1)*Math.PI;f.push({x:Math.cos(a)*r+(rnd()-.5)*.07,y:3.25+Math.sin(a)*r+(rnd()-.5)*.07,z:-48.72+(rnd()-.5)*.16,s:.135+rnd()*.03,r:rnd()*6,c:pick(cs)})}};arc(3.3,74,F1);arc(3.52,80,F2);arc(3.08,68,F2);
 for(const s of[-1,1])for(const[r,cs]of[[3.3,F1],[3.52,F2],[3.08,F2]])for(let y=.1;y<3.25;y+=.15)f.push({x:s*r+(rnd()-.5)*.07,y,z:-48.72+(rnd()-.5)*.16,s:.135+rnd()*.03,r:rnd()*6,c:pick(cs)});
 for(let k=-4;k<=4;k++){const x=k*.62,top=3.25+Math.sqrt(Math.max(0,9.2-x*x)),n=5+(4-Math.abs(k))*1+(k%2?0:3);for(let j=0;j<n;j++)f.push({x:x+(rnd()-.5)*.03,y:top-j*.17,z:-48.78,s:.082,r:rnd()*6,c:j===n-1?'#8e1626':pick(k%2?['#f6ead6']:F1)})}
 instanced(marigold,petalMat,f,hall,false)}
add(new THREE.PlaneGeometry(5,5).rotateX(-Math.PI/2).translate(0,.085,LZ),std({map:kolam,transparent:true}),hall,false);

await breathe();
/* the brass lamp */
const lamp=new THREE.Group();lamp.position.set(0,.07,LZ);hall.add(lamp);
const LH=3.5;plant(lampM,LH,[{x:0,z:0}],lamp,true,()=>gold);lamp.traverse(o=>{if(o.isMesh)o.material=gold});
const flames=[];for(let i=0;i<5;i++){const a=Math.PI/2+i/5*Math.PI*2,f=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));f.center.set(.5,.1);f.position.set(Math.cos(a)*.42,LH*.755,Math.sin(a)*.42);lamp.add(f);flames.push(f)}
{const f=[];for(let i=0;i<34;i++){const a=i/34*6.283;f.push({x:Math.cos(a)*.86,y:.1,z:Math.sin(a)*.86,s:.1+rnd()*.03,r:rnd()*6,c:pick(i%3?F1:F2)})}for(let i=0;i<90;i++){const a=rnd()*6.283,r=1+rnd()*1.7;f.push({x:Math.cos(a)*r,y:.035,z:Math.sin(a)*r,s:.035+rnd()*.03,r:rnd()*6,c:pick([...F1,...F2,'#9c1b2c'])})}instanced(marigold,matte({color:'#a2a2a2'}),f,lamp,false)}
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false}));halo.position.y=LH*.8;lamp.add(halo);
const lampLight=new THREE.PointLight('#ff9d45',0,34,1.5);lampLight.position.set(0,3.5,LZ+1);scene.add(lampLight);
const hallLight=new THREE.PointLight('#ffb870',0,34,1.35);hallLight.position.set(0,5,-19);scene.add(hallLight);
const walkLight=new THREE.PointLight('#ffc48a',0,26,1.2);scene.add(walkLight); // travels with the guest so the near pillars are never black
await breathe();
/* silk banners: maroon with a woven gold temple border, hung from the beams */
const FONT='px Marcellus,"Noto Serif Telugu"';
await Promise.all([document.fonts.load('80px Marcellus'),document.fonts.load('80px "Great Vibes"'),invite.lang==='te'&&document.fonts.load('80px "Noto Serif Telugu"','తె')]);
function silkTex(w,h,lines,px){const W=px||1500,S=W/w,H=Math.round((h+.16)*S),k=lite&&!px?.7:1,c=canvasTex(Math.round(W*k),Math.round(H*k),g=>{g.scale(k,k);const b=h*S;
  const s=g.createLinearGradient(0,0,0,b);s.addColorStop(0,'#5c0c1b');s.addColorStop(.5,'#74121f');s.addColorStop(1,'#5a0b19');g.fillStyle=s;g.fillRect(0,0,W,b);
  for(let y=0;y<b;y+=3){g.fillStyle=`rgba(255,170,150,${.02+rnd()*.035})`;g.fillRect(0,y,W,1)}
  const gold=g.createLinearGradient(0,0,W,b);['#c99a45','#f6dc98','#b98432','#f2d48a','#c08d3a'].forEach((k,i)=>gold.addColorStop(i/4,k));g.fillStyle=g.strokeStyle=gold;
  const m=26,t=30;for(const[a,q]of[[m,7],[m+t+12,3]]){g.lineWidth=q;g.strokeRect(a,a,W-a*2,b-a*2)}
  const row=(n,f)=>{for(let i=0;i<n;i++)f(i)},tri=(x,y,dx,dy,k)=>{g.beginPath();g.moveTo(x-dy*k,y-dx*k);g.lineTo(x+dy*k,y+dx*k);g.lineTo(x+dx*24,y+dy*24);g.fill()};
  const nx=Math.round((W-2*m-20)/30),ny=Math.round((b-2*m-20)/30),gx=(W-2*m-14)/nx,gy=(b-2*m-14)/ny;
  row(nx,i=>{const x=m+7+gx*(i+.5);tri(x,m+8,0,1,gx*.42);tri(x,b-m-8,0,-1,gx*.42)});row(ny,i=>{const y=m+7+gy*(i+.5);tri(m+8,y,1,0,gy*.42);tri(W-m-8,y,-1,0,gy*.42)});
  // fringe
  for(let x=2;x<W;x+=5){g.fillRect(x,b,3,(H-b)*(.8+rnd()*.2))}
  g.textAlign='center';g.textBaseline='alphabetic';const sum=lines.reduce((a,l)=>a+l[1]*S*1.22,0),fit=px?Math.min(1.3,(b-176)/sum):1,total=sum*fit;let y=(b-total)/2;
  for(const[t,size0,col,name]of lines){const size=size0*fit,face=name?'px "Great Vibes","Noto Serif Telugu"':FONT;let px=size*S;g.font=px+face;const max=W-190,wd=g.measureText(t).width;if(wd>max){px*=max/wd;g.font=px+face}y+=size*S*1.22;g.fillStyle='rgba(30,0,6,.7)';g.fillText(t,W/2+2,y-size*S*.28+4);g.fillStyle=col?'#ffdf98':'#fff6e2';g.fillText(t,W/2,y-size*S*.28)}
  // soft folds from hanging
  g.globalCompositeOperation='source-atop';for(let i=0;i<9;i++){const x=W*(i+.5)/9+(rnd()-.5)*40,q=g.createLinearGradient(x-60,0,x+60,0);q.addColorStop(0,'rgba(20,0,4,0)');q.addColorStop(.35,'rgba(20,0,4,.2)');q.addColorStop(.6,'rgba(255,190,160,.09)');q.addColorStop(1,'rgba(20,0,4,0)');g.fillStyle=q;g.fillRect(x-60,0,120,H)}});return c}
function silk(w,h,lines,px){const G=new THREE.PlaneGeometry(w,h+.16,48,6),p=G.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w*2;p.setY(i,p.getY(i)-(1-u*u)*.13);p.setZ(i,Math.cos(u*14)*.025*(1-p.getY(i)/h))}
 const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:silkTex(w,h,lines(),px),transparent:true,alphaTest:.4,fog:false}));m.redraw=()=>{m.material.map.dispose();m.material.map=silkTex(w,h,lines(),px)};return m}
function hang(w,h,y,z,faces){const b=new THREE.Group(),f=[];b.position.set(0,y,z);faces.forEach((l,i)=>{const m=silk(w,h,l);m.position.z=i*.012;m.renderOrder=i;b.add(m)});
 for(let i=0;i<=Math.round(w/.13);i++){const u=i/Math.round(w/.13)*2-1;f.push({x:u*w/2,y:h/2+.1-(1-u*u)*.13,z:.05,s:.085+rnd()*.015,r:(rnd()-.5)*.7,c:i%6<3?pick(F1):pick(F2)})}
 for(const s of[-1,1]){for(let j=0;j<9;j++)f.push({x:s*(w/2+.02),y:h/2+.1-j*.155,z:.08,s:.092,r:(rnd()-.5)*.7,c:j===8?'#8e1626':pick(j%2?F1:F2)});for(let j=1;j<16;j++)f.push({x:s*(w/2+.02),y:h/2+.1+j*.15,z:.05,s:.07,r:0,c:pick(F1)})}
 instanced(marigoldFront,matte({color:'#a8a8a8'}),f,b,false);hall.add(b);return b}
const word=invite.word,when=()=>[invite.data.ceremony.day,invite.data.ceremony.time].filter(Boolean).join(', ');
small?hang(4.5,2.3,5.55,-20.1,[()=>word('comeInSmall').map((t,i)=>[t,.5,!i])]):hang(5.7,1.75,5.3,-20.1,[()=>word('comeIn').map(t=>[t,.5])]);
const BY=small?6.15:5.92,dateFlag=small?hang(4.3,1.95,BY,-43,[()=>[[word('light'),.52,1],[word('toSee'),.36]],()=>[[word('ourDay'),.27,1],[invite.data.ceremony.date,.5],[when(),.27,1]]]):hang(5.6,1.75,BY,-43,[()=>[[word('light'),.5,1],[word('toSee'),.4]],()=>[[word('ourDay'),.24,1],[invite.data.ceremony.date,.52],[when(),.25,1]]]);
const dateFace=dateFlag.children[1].material;dateFace.alphaTest=0;
await breathe();
/* clay lamps */
const clay=new THREE.Group();scene.add(clay);
{const p=[];for(const s of[-1,1]){for(let i=0;i<14;i++)p.push([s*3.75,.2,12+i*3.1]);for(let i=0;i<17;i++)p.push([s*2.5,.18,-9-i*2.1])}
 instanced(lathe([[0,0],[.09,0],[.15,.05],[.19,.12],[.165,.125],[.12,.07],[0,.06]],18),std({...rock,color:'#c06a3e'}),p.map(q=>({x:q[0],y:q[1]-.1,z:q[2]})),clay,false);
 for(const q of p){const f=new THREE.Sprite(flames[0].material);f.center.set(.5,.1);f.position.set(...q);f.scale.set(.12,.25,1);clay.add(f)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flatMap(q=>[q[0],q[1]+.1,q[2]]),3));clay.add(new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,size:1.5,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})))}

await breathe();
/* drifting petals */
const petU={time:U.time,cam:{value:new THREE.Vector3()},show:{value:1}};
{const n=calm?0:60,g=new THREE.InstancedBufferGeometry().copy(new THREE.SphereGeometry(.06,8,5,0,6.283,0,1.1).scale(1,.35,.6));const o=[];for(let i=0;i<n*3;i++)o.push(rnd());g.setAttribute('off',new THREE.InstancedBufferAttribute(new Float32Array(o),3));g.instanceCount=n;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:petU,side:THREE.DoubleSide,transparent:true,vertexShader:'attribute vec3 off;uniform float time;uniform vec3 cam;varying vec3 c;void main(){vec3 b=vec3(24.,14.,24.);vec3 w=off*b+vec3(sin(time*.5+off.y*20.)*.8,-time*(.55+off.x*.5),time*.2);w=mod(w-cam,b)-b*.5+cam;float a=time*(1.+off.z*2.)+off.x*30.,k=cos(a),s=sin(a);vec3 p=position,nn=normal;p.yz=mat2(k,s,-s,k)*p.yz;p.xz=mat2(k,-s,s,k)*p.xz;nn.yz=mat2(k,s,-s,k)*nn.yz;c=off.z<.6?vec3(.95,.42,.04):(off.z<.85?vec3(.62,.05,.13):vec3(.9,.8,.62));c*=.6+.4*abs(nn.y);if(distance(w,cam)<5.)p*=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p+w,1.);}',fragmentShader:'uniform float show;varying vec3 c;void main(){gl_FragColor=vec4(c,show);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;scene.add(m)}

let lit=false,litAmt=0;const btn=$('light');btn.addEventListener('click',()=>{lit=true});
const show=(el,o)=>{o=Math.round(o*250)/250;if(el.now===o)return;el.now=o;el.style.opacity=o;el.style.visibility=o>.01?'visible':'hidden'};
const horD=new THREE.Color('#c2d3ea');
/* scroll position in screens: the first 8 are the temple, the rest is the courtyard (added to the page once it is built) */
const A=8;let len=0,sunZ=0,s=0;const target=()=>clamp(scrollY/screenful,0,A+len);
let p=0,q=0,prev=performance.now(),slow=0,frames=0,dateOn=false;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
/* get the temple ready without freezing the opening: shaders in the background, then one picture or a few objects per frame */
const indoor=v=>{hallLight.visible=walkLight.visible=lampLight.visible=v};
const shaders=[renderer.compileAsync(scene,camera)];await breathe();indoor(false);shaders.push(renderer.compileAsync(scene,camera));
{const maps=new Set(),things=[];
 scene.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isSprite)return;things.push(o);const m=o.material;for(const v of[...Object.values(m),...Object.values(m.uniforms||{}).map(u=>u.value)])if(v&&v.isTexture&&!v.isRenderTargetTexture)maps.add(v)});
 for(const t of maps)jobs.push(()=>renderer.initTexture(t));
 await Promise.all(shaders);
 const eye=camera.clone();eye.layers.set(2);[hemi,sun,hallLight,walkLight,lampLight].forEach(l=>l.layers.enable(2));
 const warm=(list,v)=>jobs.push(()=>{const f=list.map(o=>o.frustumCulled);list.forEach(o=>{o.layers.set(2);o.frustumCulled=false});indoor(v);renderer.shadowMap.needsUpdate=!v;
  renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);renderer.render(scene,eye);renderer.setScissorTest(false);list.forEach((o,i)=>{o.layers.set(0);o.frustumCulled=f[i]})});
 for(const v of[false,true])for(let i=0;i<things.length;i+=3)warm(things.slice(i,i+3),v);
 await new Promise(done=>jobs.push(()=>{indoor(false);renderer.shadowMap.needsUpdate=true;ready=true;done()}))}

function frame(now){
  const dt=Math.min(.05,(now-prev)/1000),raw=now-prev;prev=now;
  {const t0=performance.now();while(jobs.length&&performance.now()-t0<5)jobs.shift()()}
  s=calm?target():lerp(s,target(),1-Math.exp(-dt*5));p=clamp(s/A);q=len?clamp((s-A)/len):0;
  tickClock(dt);
  const [x,yy,z,lx,ly,lz]=q>0?pose(q,court.keys):pose(p);camera.position.set(x,yy,z);camera.lookAt(lx,ly,lz);petU.cam.value.copy(camera.position);
  const dawn=ss(.08,.28,p),out=q>0?ss(-43,-53,z):0,up=q>.5?ss(14,48,yy):0,inside=ss(.67,.79,p)*(1-out);
  skyU.dawn.value=dawn;skyU.hor.value.lerpColors(horN,horD,dawn);scene.fog.color.copy(skyU.hor.value);
  sun.intensity=lerp(1.6,2.5,dawn);hemi.intensity=lerp(1.5,1,inside);scene.environmentIntensity=lerp(.8,.16,inside);
  const sky=q>.6?ss(court.stops.sky-.2,court.stops.sky-.15,q):0;U.show.value=Math.max(1-ss(.38,.47,p),sky);lanterns.visible=U.show.value>.01;if(q>.5!==atEnd){atEnd=q>.5;layoutLanterns()}lanterns.position.z=q>.5?court.zE-96:0;skyDome.position.z=q>0?z+34.6:0;
  const near=z>-60||q===0,far=q>0&&z<-48;hall.visible=p>.56&&near;clay.visible=near;temple.visible=!far||up<.98;temple.position.z=far?court.zE-58:0; // the same gopuram also closes the far end of the street
  yard.visible=p<.78;petU.show.value=Math.max(1-ss(.62,.74,p),out*(1-up));
  mugguU.draw.value=ss(.42,.56,p)*1.001;indoor(p>.6&&near&&q<.5);
  const hush=ss(.86,.93,p)*lerp(.45,.72,litAmt)*(1-out);hallLight.intensity=inside*30*(1-hush);walkLight.intensity=inside*34*(1-hush);hemi.intensity*=1-hush*.75;scene.environmentIntensity*=1-hush*.5;walkLight.position.set(0,4.4,z+5);
  const open=far?0:ss(.62,.72,p);for(const[h,s]of hinges)h.rotation.y=-s*open*1.5;
  if(p>.985||q>0)lit=true;if(p<.82)lit=false;
  litAmt=lerp(litAmt,lit?1:0,1-Math.exp(-dt*3));
  flames.forEach((f,i)=>{const k=clamp(litAmt*5.2-i)*(1+(calm?0:Math.sin(now*.011+i*2)*.08));f.scale.set(.2*k+.001,.46*k+.001,1)});
  halo.scale.setScalar(.01+litAmt*4.4);halo.material.opacity=litAmt*.6;lampLight.intensity=litAmt*(42+(calm?0:Math.sin(now*.013)*4));
  show($('a'),1-ss(.09,.17,p));show($('hint'),1-ss(.015,.05,p));show($('b'),ss(.26,.3,p)*(1-ss(.355,.385,p)));
  dateFlag.position.y=BY+(1-ss(.85,.915,p))*3.6;dateFace.opacity=ss(.25,.8,litAmt);dateFace.visible=litAmt>.02;show(btn,p>.89&&!lit?1:0);show($('more'),court&&p>.985?1-ss(.004,.02,q):0);
  if(lit!==dateOn){dateOn=lit;$('date').textContent=lit?`${word('ourDay')}: ${invite.data.ceremony.date}, ${when()}`:''}
  if(court){const o=ss(0,court.keys[2][0],q);curtain.forEach(m=>{m.scale.set(lerp(1,.15,o),1,lerp(1,2.2,o))});court.group.visible=(q>0||p>.99)&&up<.98;court.sky.visible=up>.02;court.update(clock,dt,camera,q);
   show($('map3'),$('map3').href?court.venue(q):0);const end=ss(court.stops.sky-.012,court.stops.sky,q);show($('asks'),end)}
  { // the sun's shadow picture follows the guest in steps
   const want=far?Math.round((z-20)/30)*30:0;if(want!==sunZ){sunZ=want;sun.position.z=62+want;sun.target.position.z=want;renderer.shadowMap.needsUpdate=true;if(!want)temple.visible=yard.visible=hall.visible=true}}
  renderer.render(scene,camera);
  if(++frames>40&&document.visibilityState==='visible'){slow=slow*.95+(raw>30?1:0)*.05;if(slow>.7&&ratio>1){ratio=Math.max(1,ratio-.25);renderer.setPixelRatio(ratio);renderer.setSize(W,H,false);glowSize();slow=0;frames=0}}
  requestAnimationFrame(frame)}
await shown; // the names and lanterns have finished arriving
/* the 3D lanterns take over exactly where the drawn ones are at this moment */
drift=[...$('still').children].map(e=>{e.getAnimations().forEach(a=>a.pause());const m=new DOMMatrix(getComputedStyle(e).transform);return[m.e/W*2,-m.f/H*2]});layoutLanterns();
scrollTo(0,0);document.documentElement.classList.add('open');prev=performance.now();frame(prev);
requestAnimationFrame(()=>requestAnimationFrame(()=>{$('stage').classList.add('on');setTimeout(()=>$('still').remove(),1200)}));
/* ---------- behind the curtain: built while the guest is still walking through the temple ---------- */
let footAt=-1,footIs=.2;const foot=()=>{if(clock-footAt>.5){footAt=clock;footIs=1-$('asks').offsetTop/innerHeight}return footIs}; // share of the screen used by the last two buttons
const built=(async()=>{
 const {default:make}=await import('./court.js'),paperU={time:U.time,show:{value:1}};
 const paper=new THREE.ShaderMaterial({uniforms:paperU,side:THREE.DoubleSide,vertexShader:'varying float h,ed;varying vec3 q;void main(){h=position.y/2.;q=position;vec4 mv=modelViewMatrix*vec4(position,1.);ed=abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
  fragmentShader:`uniform float time;varying float h,ed;varying vec3 q;void main(){float g=1.-smoothstep(.05,1.,h);vec3 c=mix(vec3(.5,.17,.03),vec3(1.,.55,.16),smoothstep(0.,.45,g));c=mix(c,vec3(1.,.9,.66),smoothstep(.42,.95,g));c*=.72+.28*ed;c*=.95+.05*sin(atan(q.z,q.x)*8.);c*=.95+.05*sin(time*5.)*sin(time*3.1);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`});
 const c=await make({THREE,scene,invite,word,tex,silk,add,box,boxUV,lathe,instanced,merge:mergeGeometries,plant,leafy,pick,F1,F2,marigold,marigoldFar,marigoldFront,petalMat,pillarGeo,palm,flameTex,glowTex,lanternMesh:i=>new THREE.Mesh(lanternGeo[i%lanternGeo.length],paper),small,calm,foot,rnd,ss,clamp,lerp,breathe,
  mats:{gold,rock:rockMat,pillar:pillarMat,brick:blockMat,wood:std({map:frameT.map,color:'#8d7566',roughness:.7}),soil:matte({map:soil.map,color:'#cfc0aa'}),floor:matte({map:path.map,normalMap:path.normalMap,color:'#d8c0a6'}),stripes:matte({map:stripes})}});
 // ready the graphics card a little at a time, so the walk stays smooth
 const maps=new Set(),things=[],eye=camera.clone();eye.layers.set(2);
 for(const g of[c.group,c.sky])g.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isSprite)return;things.push(o);for(const v of[...Object.values(o.material),...Object.values(o.material.uniforms||{}).map(u=>u.value)])if(v&&v.isTexture)maps.add(v)});
 await renderer.compileAsync(scene,camera);for(const t of maps)jobs.push(()=>renderer.initTexture(t));
 for(let i=0;i<things.length;i+=2)jobs.push(()=>{const l=things.slice(i,i+2),f=l.map(o=>o.frustumCulled),v=[c.group.visible,c.sky.visible];c.group.visible=c.sky.visible=true;l.forEach(o=>{o.layers.set(2);o.frustumCulled=false});renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);renderer.render(scene,eye);renderer.setScissorTest(false);l.forEach((o,k)=>{o.layers.set(0);o.frustumCulled=f[k]});[c.group.visible,c.sky.visible]=v});
 c.group.visible=c.sky.visible=false;await new Promise(done=>jobs.push(done));
 court=c;aimSky();len=c.length;$('journey').style.height=(A+1+len)*100+'vh';document.documentElement.classList.add('whole');return c})();
built.catch(e=>console.error('courtyard',e));
/** fade out, then open at another place of the journey */
window.travel=async name=>{const c=await built,st=$('stage');st.classList.add('cut');await new Promise(r=>setTimeout(r,280));
 scrollTo({top:(A+c.stops[name]*len)*$('journey').offsetHeight/(A+1+len),behavior:'instant'});s=target();await new Promise(r=>setTimeout(r,90));st.classList.remove('cut')};
window.sample={info:()=>({...renderer.info.render,ratio,p,q,len}),stops:()=>court&&court.stops,keys:()=>court&&court.keys};
