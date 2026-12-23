/* Everything after the wedding date: the boat crosses the lake once more, from golden evening into the night.
   The stops come from the couple's details (see content.js): carved stone windows for the bride, the groom and each function, a flower mandap for the venue, a gate of marigolds with the photographs, floating lamps for the blessings, and the lit temple at the end.
   Built with the stone, metal and flowers of main.js, which hands them over as "kit". */
export default async function evening(kit){
const{THREE,scene,camera,lite,calm,clamp,lerp,ss,pick,rnd,reseed,pause,again,U,HAZE,LAND,LAKE,ZT,hemi,sun,fill,dawn,sunDir,metals,metal,brass,gold,matte,add,instanced,garland,flower,flowerMat,F1,F2,WHITE,lathe,grid,round,square,band,masonry,scallop,pavilion,onTemple,onPorch,onLedge,fromTemple,fromPorch,fromLedge,plain,PLINTH,PILLAR,BUD,gentle,lilies,temple,shrine,flag,mists,birds,glowTex,flameTex,prepare,up,shape}=kit,{mergeGeometries}=THREE,stops=window.invite.stops,n=stops.length,box=(w,h,d,x=0,y=0,z=0)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed();
reseed(77123);

/* ---------- the way: 11 metres from stop to stop, slower near each of them, ending where the morning began ---------- */
const GAP=11,zAt=q=>{const i=Math.floor(q),f=q-i;return LAKE+GAP*(n-i-lerp(f,f*f*(3-2*f),.6))},portrait=()=>shape().aspect<=1;
/** how far away a thing stands when the guest stops for it */
const FAR={venue:10.6,photos:8},far=s=>portrait()?({venue:12.4,photos:8.4})[s.kind]||7.7:FAR[s.kind]||7.6;
/** how much the guest looks up (degrees) */
const tilt=s=>portrait()?({count:7,venue:-4.5,photos:-1,wishes:-1})[s.kind]??-3.6:({count:7.5,venue:6.5,photos:3.5,wishes:-1})[s.kind]??4;
function pose(q){const z=zAt(q),i=clamp(Math.floor(q),1,n)-1,j=Math.min(i+1,n-1),end=Math.atan((9+shape().tall*2.2-1.74)/(LAKE-ZT))*57.2958,at=k=>stops[k].kind==='end'?end:tilt(stops[k]),a=lerp(at(i),at(j),ss(.1,.9,q-i-1))/57.2958;const y=portrait()?lerp(2.3,1.74,ss(n-1,n-.3,q)):1.74;return[0,y,z,0,y+40*Math.tan(a),z-40,40]} // on upright screens the guest stands up, to look over the bow

/* ---------- photographs ---------- */
const picture=src=>again(async()=>{const r=await fetch(src);if(!r.ok)throw Error(src);const b=await createImageBitmap(await r.blob()),f=Math.min(1,1400/Math.max(b.width,b.height)),c=await createImageBitmap(b,{imageOrientation:'flipY',resizeWidth:Math.round(b.width*f),resizeHeight:Math.round(b.height*f),resizeQuality:'high'}),t=new THREE.Texture(c);b.close();t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t});
/** a photograph w x h metres, a little darker towards its edges; it appears once it has loaded */
function print(photo,w,h,parent,deep=.45){const g=new THREE.PlaneGeometry(w,h,16,20),p=g.attributes.position,uv=g.attributes.uv,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const e=Math.min(w/2-Math.abs(p.getX(i)),h/2-Math.abs(p.getY(i))*(p.getY(i)>0?1:.9)),v=1-deep*(1-ss(0,.42,e));c.set([v,v*.99,v*.97],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));m.visible=false;parent.add(m);
 picture(photo.src).then(t=>{const a=t.image.width/t.image.height,b=w/h,sx=a>b?b/a:1,sy=a>b?1:a/b;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*sx+(1-sx)*photo.x,uv.getY(i)*sy+(1-sy)*(1-photo.y));uv.needsUpdate=true;m.material.map=t;m.material.needsUpdate=true;m.visible=m.userData.seen=true;prints.push(m.material)}).catch(()=>{});return m}
const prints=[];

/* ---------- lamplight: any number of small flames with their glow in one go ---------- */
const lightMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:U.time,boat:U.boat,glow:{value:glowTex},flame:{value:flameTex},on:{value:1}},
 vertexShader:`attribute vec4 at;uniform float time,on;uniform vec3 boat;varying vec2 q;varying float wy,fl,k;void main(){q=position.xy*2.;vec3 o=at.xyz;float ph=o.x*1.7+o.z*2.3;
  #ifdef AFLOAT
  float dx=o.x-boat.x,dz=o.z-boat.z,near=exp(-dz*dz*.11)*exp(-abs(dx)*.75);o.x+=sign(dx)*near*.62;o.z+=cos(time*.63+ph)*.0;o.y+=sin(time*1.1+ph)*.011+sin(time*3.2+ph)*near*.05;
  #endif
  vec4 v=modelViewMatrix*vec4(o,1.);float s=length(modelMatrix[1].xyz);v.xy+=q*vec2(1.,sign(viewMatrix[1][1]))*at.w*s*2.3;fl=1.+.1*sin(time*11.+ph*3.)+.06*sin(time*17.+ph);wy=(modelMatrix*vec4(o,1.)).y+q.y*at.w*s*2.3;k=on*exp(v.z/150.);gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform sampler2D glow,flame;varying vec2 q;varying float wy,fl,k;void main(){vec4 g=texture2D(glow,q*.5+.5);vec3 c=g.rgb*g.a*g.a*.75*fl*smoothstep(-.05,.3,wy);vec2 f=vec2(q.x*5.+.5,(q.y+.07)*2.35/fl);if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){vec4 t=texture2D(flame,f);c+=t.rgb*t.a;}gl_FragColor=vec4(c*k,1.);
 #include <colorspace_fragment>
 }`}),floatMat=lightMat.clone();floatMat.defines={AFLOAT:''};Object.assign(floatMat.uniforms,{time:U.time,boat:U.boat,glow:{value:glowTex},flame:{value:flameTex},on:{value:0}});
function lights(list,parent,mat=lightMat){const g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1));g.setAttribute('at',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.x,p.y,p.z,p.s])),4));g.instanceCount=list.length;const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=3;parent.add(m);return m}
const cup=lathe([[0,0],[.07,0],[.12,.04],[.15,.1],[.13,.1],[.095,.055],[0,.045]],16),clay=matte({color:'#b0633c',emissive:'#c2521a',emissiveIntensity:.25});

/* ---------- a carved stone window that stands on the water. Arch, pillars and dome are cut from our photographs of the temple ---------- */
const K=1/285,Y=y=>1.5+(857-y)*K;
/** undersides lie in shadow */
const dim=(g,r=.95,e=.72,b=.58)=>{const a=g.attributes.normal,c=g.attributes.color;for(let i=0;i<c.count;i++)if(a.getY(i)<-.3)c.setXYZ(i,r,e,b);return g},rect=(x,z0,z1)=>[[-x,z0],[-x,z1],[x,z1],[x,z0]];
const stone={};{const h=y=>.97+((y>=1295?1364:1109)-y)*.00343,R=.0026,P=[scallop(400,K,Y)],T=[],E=[],seg=lite?20:32;
 for(const s of[-1,1])for(const g of[round(onPorch,206,PILLAR.map(([y,w])=>[y,w,h(y)]),R,0,seg),square(onPorch,206,[[1364,64],[1385,92],[1400,118],[1428,124],[1434,98],[1460,98],[1466,112],[1480,122],[1512,127]].map(([y,w])=>[y,w,.55+(1512-y)/148*.42]),R)])P.push(g.translate(s*1.17,0,.25));
 await pause();T.push(band(onTemple,140,330,PLINTH,.6/190,-.05,rect(1.55,-.8,.66),true));
 E.push(dim(band(onLedge,60,1000,[[96,0,3.48],[160,.42,3.29],[161,.44,3.29],[209,.44,3.2],[210,.44,3.2],[236,-.1,3.12]],.0044,0,rect(1.25,-.7,.4),true,1)));
 T.push(band(onTemple,425,837,[[820,0],[824,4],[866,2],[872,8],[878,16],[884,17],[889,6],[915,3]],.0026,3.44,rect(1.02,-.6,.3),true));
 T.push(round(onTemple,631,[[690,84],[695,90],[700,98],[710,113],[720,126],[740,148],[760,163],[780,175],[800,182],[818,184]],.0037,3.67,lite?32:52).scale(1,1,.68).translate(0,0,-.15),round(onTemple,631,[[645,18],[650,28],[660,44],[664,54],[668,64],[676,86],[686,90],[690,84]],.0037,3.67+128*.0037,lite?32:52).scale(1,1,.8).translate(0,0,-.15));
 for(const s of[-1,1])T.push(round(onTemple,453,BUD,.0075,3.68,16).translate(s*.96,0,.24));
 stone.porch=mergeGeometries(P);stone.temple=mergeGeometries(T);stone.ledge=mergeGeometries(E);await pause();
 stone.plain=masonry([box(3.2,.08,1.56,0,.55,-.07),box(2.6,2.7,.1,0,1.85,-.66),box(.14,2.7,.6,-1.2,1.85,-.34),box(.14,2.7,.6,1.2,1.85,-.34),box(2.8,.34,.95,0,3.27,-.15),box(2.1,.05,.86,0,3.69,-.15)],1.5,plain,new THREE.Group(),false).geometry;
 stone.tip=lathe([[.17,0],[.21,.05],[.23,.12],[.16,.2],[.07,.25],[.12,.31],[.145,.37],[.08,.43],[.05,.47],[.09,.52],[.06,.58],[.03,.64],[0,.82]].map(p=>p.map(v=>v*.52)),18).translate(0,3.67+170*.0037,-.15);
 const f=[],w=1.62;for(let i=0;i<4;i++){const a=-w+i*w/2,b=a+w/2;garland([[a,3.2,.86],[(a+b)/2,2.96,.88],[b,3.2,.86]],.075,.062,f,[F1,F2],4)}for(let i=0;i<5;i++)garland([[-w+i*w/2,3.18,.88],[-w+i*w/2,i%4?2.72:1.5,.88]],.078,.062,f,i%4?[WHITE,F1]:[F1,F1,WHITE],3);
 garland([[-1.5,.62,.62],[1.5,.62,.62]],.085,.07,f,[F1,F2,F1,WHITE],4);stone.flowers=f;
 stone.lamps=[-.78,-.39,0,.39,.78].map(x=>({x,y:.59,z:.44,s:.62+rnd()*.06}))}
const bloom=(list,parent,cast=false)=>{const m=instanced(flower,flowerMat,list,parent,cast);m.layers.set(1);return m};
let shared=null;
/** one window; the flowers of all windows share their places, so a new one costs almost nothing */
function windowOf(s){const g=new THREE.Group();add(stone.porch,fromPorch,g,false);add(stone.temple,fromTemple,g,false);add(stone.ledge,fromLedge,g,false);add(stone.plain,plain,g,false);add(stone.tip,gold,g,false);
 if(shared){const m=new THREE.InstancedMesh(flower,flowerMat,0);m.instanceMatrix=shared.instanceMatrix;m.instanceColor=shared.instanceColor;m.count=shared.count;m.frustumCulled=false;m.layers.set(1);g.add(m)}else shared=bloom(stone.flowers,g);
 instanced(cup,clay,stone.lamps,g);lights(stone.lamps.map(p=>({x:p.x,y:p.y+.06,z:p.z,s:.1})),g);
 if(s.photo)print(s.photo,2.1,2.42,g).position.set(0,1.75,-.58);else{const l=[[0,.6,.9],[-.4,.5,.6],[.4,.5,.6]].map(([x,y,s])=>({x,y:y+.7,z:-.2,s:s*.5}));lights(l,g)} // no photograph: a niche full of light
 return g}

/* ---------- the venue: the pavilion as a wedding mandap, with curtains of marigolds and the fire in the middle ---------- */
function mandap(){const g=new THREE.Group(),{a,top,up:fl}=pavilion(g,false),f=[];g.traverse(o=>{if(o.material===fromLedge)o.geometry=dim(o.geometry.clone(),3.4,1.9,1.05)}); // the fire lights the roof from below
 const h=1.9,z0=fl+.02;
 for(let i=0;i<9;i++){const x=lerp(-a+.35,a-.35,i/8);garland([[x,top-1.05-.35*(1-Math.abs(i-4)/4)*-1,-a+.25],[x,fl+.35+(i%2)*.4,-a+.25]],.115,.088,f,i%2?[F1,F1,WHITE]:[F2,F1],4)}
 for(const s of[-1,1])for(let i=0;i<4;i++){const z=lerp(-a+.4,a-.5,i/3);garland([[s*(a-.12),top-1.6,z],[s*(a-.12),top-2.9-(i%2)*.4,z]],.12,.085,f,[F1,WHITE],4)}
 const R=a+.95;for(let i=0;i<4;i++){const p=lerp(-R,R,i/4),q=lerp(-R,R,(i+1)/4);garland([[p,top-.14,R],[(p+q)/2,top-.62,R+.02],[q,top-.14,R]],.095,.08,f,[F1,F2],4);garland([[q,top-.16,R+.02],[q,top-.95,R+.02]],.1,.078,f,[WHITE,F1],3)}
 for(const s of[-1,1])for(let k=0;k<34;k++){const t=k/33,b=t*22;f.push({x:s*a+Math.cos(b)*.27,y:lerp(fl+.9,top-1,t),z:a+Math.sin(b)*.27,s:.085,c:pick(k%7<4?F1:WHITE),r:k,rx:k})} // garlands wound round the front pillars
 bloom(f,g);
 // fire place of three brick steps, two low seats, brass pots
 masonry([box(1.05,.1,1.05,0,z0+.05,.15),box(.84,.1,.84,0,z0+.15,.15),box(.64,.12,.64,0,z0+.26,.15)],1.2,plain,g,false);const seat=matte({color:'#8c1a2c'});for(const s of[-1,1]){add(box(.74,.2,.62,s*.52,z0+.2,-.82),seat,g,false);add(box(.8,.1,.68,s*.52,z0+.07,-.82),brass,g,false)}
 const pot=lathe([[0,0],[.12,0],[.2,.06],[.25,.17],[.22,.29],[.12,.36],[.1,.41],[.17,.46],[.15,.47],[0,.45]],22);for(const s of[-1,1])for(let i=0;i<3;i++){const m=add(pot,i%2?gold:brass,g,false);m.position.set(s*(a+.42),fl+i*.44,a+.42);m.scale.setScalar(1-i*.16)}
 lights([[0,.34,.15,.4],[-.12,.31,.22,.28],[.13,.31,.1,.3],...[-1.2,-.8,-.4,.4,.8,1.2].map(x=>[x,.12,a+.42,.13])].map(([x,y,z,s])=>({x,y:z0+y,z,s})),g);instanced(cup,clay,[-1.2,-.8,-.4,.4,.8,1.2].map(x=>({x,y:z0,z:a+.42,s:.9})),g);
 const all=new THREE.Group();g.scale.setScalar(.8);all.add(g);return all}

/* ---------- the photographs: gold frames on marigold strings, hanging in a gate that stands in the lake ---------- */
const framed=[];
function gate(s){const g=new THREE.Group(),tall=portrait(),X=tall?2.75:4.75,top=5.35,k=1/235,R=.0034,f=[],num=s.gallery.length;
 const P=[];for(const e of[-1,1])for(const q of[round(onPorch,206,PILLAR,k,.55,lite?20:32,R),square(onPorch,206,[[1364,64],[1385,92],[1400,118],[1428,124],[1434,98],[1460,98],[1466,112],[1480,122],[1512,127]],k,-.08,R),square(onPorch,206,[[262,60],[380,60],[440,56],[488,60]],k,.55+876*k,R)])P.push(q.translate(e*X,0,0));add(mergeGeometries(P),fromPorch,g,false);
 for(const e of[-1,1]){const t=add(stone.tip,gold,g,false);t.position.set(e*X,top-4.2,.15)}
 // the thick rope across, its loops, and strings beside the pillars
 const sag=x=>top-.12-.34*(1-(x/X)**2);for(const d of[-.07,.07])garland(Array.from({length:9},(_,i)=>{const x=lerp(-X,X,i/8);return[x,sag(x)+Math.abs(d)*.4,d]}),.1,.1,f,[F1,F2],5);
 const loops=tall?4:7;for(let i=0;i<loops;i++){const a=lerp(-X,X,i/loops),b=lerp(-X,X,(i+1)/loops),m=(a+b)/2;garland([[a,sag(a),.1],[m,sag(m)-.42,.12],[b,sag(b),.1]],.1,.08,f,[WHITE,F1],4)}
 for(const e of[-1,1])for(let i=0;i<4;i++){const x=e*(X-.42-i*.22);garland([[x,sag(x),.05],[x,sag(x)-[3.4,2.6,1.9,1.2][i],.05]],.105,.085,f,i%2?[F2,F1]:[F1,F1,WHITE],4)}bloom(f,g);
 // where each frame hangs: a row on wide screens, a staircase on upright ones
 const rows=tall?Math.ceil(num/(num>3?2:1)):num>3?2:1,per=Math.ceil(num/rows),size=tall?(num>3?1.25:num===1?2.5:num===2?1.75:1.5):num>3?1.26:num===1?2.4:num===2?2.2:1.98;
 s.gallery.forEach((photo,i)=>{const row=Math.floor(i/per),col=i%per,inRow=Math.min(per,num-row*per),x=tall?(num===1?0:num>3?(col-.5)*1.5+(row%2?.1:-.1):(i%2?.84:-.84)):(col-(inRow-1)/2)*(size+.42),y=tall?(num===1?3:num>3?4-row*1.5:num===2?3.95-i*1.5:4.12-i*1.02):num>3?3.6-row*1.64:3.02+(num===3&&i===1?.22:0),h=new THREE.Group(),y0=sag(x),c=y-y0,F=[],B=[],r=size/2;h.position.set(x,y0,tall?.22-i*.16:.05);
  const m=band(()=>[0,0],0,1000,[[0,-.02,.01],[1,0,.035],[2,.02,.03],[3,.035,.075],[4,.07,.085],[5,.085,.055],[6,.12,.055],[7,.13,.085],[8,.165,.075],[9,.18,.02],[10,.18,-.03]],.001,0,rect(r,-r,r),true,1).rotateX(Math.PI/2).translate(0,c,0);add(m,gold,h,false);
  for(const e of[-1,1])for(let t=0,N=Math.round(size/.062);t<=N;t++){const o=r+.102,v=lerp(-o,o,t/N);B.push({x:v,y:c+e*o,z:.066},{x:e*o,y:c+v,z:.066})}instanced(new THREE.SphereGeometry(.021,8,6),brass,B,h);
  print(photo,size,size,h,.16).position.set(0,c,.012);add(box(size+.3,size+.3,.03,0,c,-.03),seatBack,h,false);
  for(const e of[-1,1]){garland([[e*r*.8,0,0],[e*r*.8,c+r+.2,.02]],.09,.066,F,[F1,WHITE],4);for(let t=0;t<7;t++)F.push({x:e*(r+.1)+(rnd()-.5)*.2,y:c+r+.12+(rnd()-.5)*.16,z:.1+rnd()*.06,s:.075,c:pick(t%3?F1:WHITE),r:t})}garland([[-r*.8,c+r+.2,.09],[0,c+r+.05,.13],[r*.8,c+r+.2,.09]],.075,.062,F,[F1,F2],4);bloom(F,h);
  g.add(h);framed.push({h,y0,ph:i*1.7})});
 return g}
const seatBack=matte({color:'#5a2a1a'});

/* ---------- put everything in its place ---------- */
const land=new THREE.Group();land.visible=false;scene.add(land);const things=[];
for(let i=0;i<n;i++){const s=stops[i],g=s.kind==='person'||s.kind==='event'?windowOf(s):s.kind==='venue'?mandap():s.kind==='photos'?gate(s):null;if(g){land.add(g);things.push({g,s,i,t:0})}await pause()}
/* floating lamps on the last part of the way; they make way for the boat like the lotuses */
const lamps=[];{const from=LAKE+GAP*Math.min(n-.5,4.4),free=(x,z)=>things.every(o=>Math.hypot(x-(o.s.side||0)*2.9,z-(zAt(o.i+1)-far(o.s)))>(o.s.kind==='photos'?0:2.3)),N=lite?74:130;for(let k=0;k<N*3&&lamps.length<N;k++){const z=lerp(from,LAKE-33,rnd()),x=(rnd()<.5?-1:1)*(1.45+Math.pow(rnd(),1.6)*(lite?6:10));if(free(x,z)&&lamps.every(p=>Math.hypot(p.x-x,p.z-z)>.55))lamps.push({x,y:.005,z,s:.95+rnd()*.5,r:rnd()*6})}}
const cups=gentle(matte({color:'#b0633c',emissive:'#c2521a',emissiveIntensity:.5})),afloat=new THREE.Group();instanced(cup,cups,lamps,afloat);lights(lamps.map(p=>({x:p.x,y:p.y+.1*p.s,z:p.z,s:.2*p.s})),afloat,floatMat);land.add(afloat);
/* a second field of lotuses with the same flowers: the two overtake each other, so the lake never ends */
const more=new THREE.Group();for(const o of lilies.children){const m=new THREE.InstancedMesh(o.geometry,o.material,0);m.instanceMatrix=o.instanceMatrix;m.instanceColor=o.instanceColor;m.count=o.count;m.layers.mask=o.layers.mask;m.frustumCulled=false;more.add(m)}more.visible=false;scene.add(more);

/* ---------- the light: 0 morning, 1 golden evening, 2 red sunset, 3 night ---------- */
const C=a=>a.map(c=>new THREE.Color(c)),SKY={haze:C(['#d9b3a8','#dba67f','#8a5a66','#1c2342']),hemi:C(['#f4e6ea','#ffe4c8','#cda6b8','#7f90d0']),under:C(['#75666a','#8a6654','#84594e','#7d4e36']),sun:C(['#ffd9b4','#ffc384','#ff8c5c','#a9bcff']),fill:C(['#ffd6cc','#ffcf9e','#ffb074','#ffa35c']),dawn:C(['#ffb27a','#ffa25e','#ff7850','#8399e6']),hill:C(['#ffffff','#ffe0c2','#b57f8a','#2b3360']),mist:C(['#f3d3c4','#f2c9a6','#a87b88','#3b4570']),glint:C(['#ffce9a','#ffb35e','#ff6a34','#aab8e8']),flag:C(['#e8641a','#e8641a','#b9441c','#5a2a26'])},
 POWER={hemi:[1.95,1.75,1.3,.72],sun:[1.9,1.95,.75,.4],fill:[.4,.55,.95,1.45],dawn:[1.5,1.6,1.05,.55],metal:[1,1,.86,.72],own:[1,1,.7,.28],fog:[250,300,300,320]};
const glowing=[];for(const g of[lilies,temple])g.traverse(o=>{const m=o.material;if(m?.emissiveIntensity&&m.emissive&&!glowing.some(q=>q[0]===m))glowing.push([m,m.emissiveIntensity])});
const HOUR=[[0,.9],[.09,1],[.27,1.8],[.4,2.12],[.6,2.85],[.68,3],[9,3]],hour=f=>{let i=0;while(HOUR[i+1][0]<f)i++;return lerp(HOUR[i][1],HOUR[i+1][1],(f-HOUR[i][0])/(HOUR[i+1][0]-HOUR[i][0]))};
let now=-1;function tone(T){if(Math.abs(T-now)<.0005)return;now=T;const i=Math.min(2,Math.floor(T)),f=T-i,mix=(k,out)=>out.lerpColors(SKY[k][i],SKY[k][i+1],f),pow=k=>lerp(POWER[k][i],POWER[k][i+1],f),night=clamp(T-2),land=new THREE.Color();
 U.eve.value=T<1?T*.35:Math.min(1,.35+(T-1)*.65);U.night.value=night;mix('haze',HAZE);scene.fog.far=pow('fog');mix('hemi',hemi.color);mix('under',hemi.groundColor);hemi.intensity=pow('hemi');for(const[k,l]of[['sun',sun],['fill',fill],['dawn',dawn]]){mix(k,l.color);l.intensity=pow(k)}
 mix('hill',land);for(const{m}of LAND)m.material.color.copy(land);mix('mist',land);for(const m of mists)m.material.color.copy(land);mix('flag',flag.material.color);for(const[m,c]of metals)m.color.copy(c).multiplyScalar(pow('metal'));for(const[m,v]of glowing)m.emissiveIntensity=v*pow('own');for(const m of prints)m.color.setScalar(lerp(1,.93,night));
 // the sun sinks behind the hills; later its place in the water is taken by the moon
 const tall=portrait(),el=(T<1?5.7-T*.7:T<2?lerp(5,.9,T-1):lerp(.9,-6,(T-2)*2.5))/57.2958,az=-11/57.2958,moon=T>2.55,me=lerp(tall?9:7,tall?17.5:15.5,ss(2.4,3,T))/57.2958,ma=(tall?6:15)/57.2958;U.glare.value=1-ss(2.05,2.5,T);U.moon.value.set(Math.sin(ma)*Math.cos(me),Math.sin(me),-Math.cos(ma)*Math.cos(me));
 if(moon)sunDir.copy(U.moon.value);else sunDir.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));mix('glint',U.glint.value);if(T===0)U.glint.value.setRGB(1,.62,.32);U.glint.value.multiplyScalar(moon?ss(2.6,2.95,T)*.9:1-ss(2.1,2.5,T));floatMat.uniforms.on.value=ss(2.1,2.75,T);cups.emissiveIntensity=.7*night;birds.visible=!calm&&T<2.35}

/* ---------- a new blessing: one more lamp is set on the water beside the boat and floats ahead ---------- */
const fresh=[];addEventListener('invite-wish',()=>{if(!here)return;const g=new THREE.Group(),side=fresh.length%2?-1:1,m=instanced(cup,clay,[{x:0,y:0,z:0,s:1.7}],g);lights([{x:0,y:.17,z:0,s:.46}],g);g.userData={t:0,side,z:camera.position.z-3.2,n:fresh.length};scene.add(g);fresh.push(g)});

/* ---------- every picture ---------- */
const tiny=[];temple.traverse(o=>{if(o.geometry===flower)tiny.push(o)}); // the temple's own flowers are too small to see from far away
/* the many small flames of the temple, from now on drawn in one go; the few inside, seen from near, stay as they are and are drawn only while the doors are open */
{const single=[],list=[];temple.updateMatrixWorld(true);temple.traverse(o=>{if(!o.isSprite)return;if(o.parent===temple&&o.position.z<0){shrine.push(o);return}single.push(o);if(o.userData.s){const p=temple.worldToLocal(o.getWorldPosition(new THREE.Vector3()));list.push({x:p.x,y:p.y,z:p.z,s:o.userData.s*o.parent.getWorldScale(new THREE.Vector3()).x/temple.scale.x})}});lights(list,temple);for(const o of single)o.removeFromParent()}
let here=false,time=0;const it={petals:0,pose,update(dt,q,away){time+=dt;const fast=calm?99:1;
 if(away!==here){here=away;land.visible=more.visible=away;if(!away){for(const o of tiny)o.visible=true;for(const v of U.spots.value)v.set(0,1e4,1);tone(0);lilies.position.set(0,0,0);for(const{m}of LAND)m.position.z=ZT/2;LAND.sun.position.copy(sunDir).multiplyScalar(280);LAND.sun.position.z+=ZT/2}}
 for(let i=0;i<n;i++){const s=stops[i],on=away&&q>=i+.6&&(i===n-1||q<i+1.33);if(s.on!==on){s.on=on;s.el.classList.toggle('on',on)}}
 for(const g of fresh){const d=g.userData;d.t+=dt;const k=ss(0,7,d.t);g.visible=away;g.position.set(d.side*lerp(1.15,1.7+(d.n%3)*.5,k),.02+Math.sin(time*1.1+d.n)*.012,lerp(d.z,d.z-5.5-(d.n%4)*1.1,k));g.scale.setScalar(ss(0,.8,d.t)||.001)}
 if(!away)return;
 for(const o of tiny)o.visible=zAt(q)<LAKE+24;const z=zAt(q),half=Math.tan(camera.fov*Math.PI/360)*camera.aspect,tall=portrait();tone(hour(q/n));
 for(const{m}of LAND)m.position.z=ZT/2+(z-LAKE)*.93;LAND.sun.position.copy(sunDir).multiplyScalar(280);LAND.sun.position.z+=ZT/2+(z-LAKE);
 {const k=Math.max(0,Math.ceil((z-LAKE)/33-.02)),near=k%2?more:lilies,next=k%2?lilies:more,zn=33*(k-1),d=z-(zn+LAKE-4.5);near.position.set(0,0,33*k);near.visible=true;next.position.set(0,-.95*(1-ss(38,25,d)),zn);next.visible=k>0&&d<39}
 for(const v of U.spots.value)v.set(0,1e4,1);let spot=0;
 for(const o of things){const{g,s,i}=o,D=far(s),gz=zAt(i+1)-D,dz=z-gz,view=dz>-3&&dz<33;o.t=dz<D+8.8?Math.min(3,o.t+dt*(dz<D+3?2.4:1)*fast):Math.max(0,o.t-dt*4);g.visible=view&&o.t>0;if(!g.visible)continue;const rise=s.kind==='venue'?7.5:6;
  let x=0;if(s.side){const w=s.kind==='venue'?3.5:2.75;x=s.side*(tall?dz>D-.9?lerp(0,1.9,ss(D+1,D+9,dz)):lerp(0,w+.1,ss(D-.9,s.kind==='venue'?4.6:3.6,dz)):Math.max(w-.15,Math.min(D*half*.5,w+1.6)))}
  g.position.set(x,-rise*(1-up(o.t,0,2.4)),gz);if(s.side&&spot<4)U.spots.value[spot++].set(x,gz+(s.kind==='venue'?.5:.35),s.kind==='venue'?2.1:1.75);if(s.side)g.rotation.y=-(tall?x*.05:s.side*.2)}
 for(const{h,y0,ph}of framed){const g=h.parent,dz=z-g.position.z;h.position.y=y0+3.6*ss(6.8,3,dz);h.rotation.set(Math.sin(time*.7+ph)*.018,Math.sin(time*.45+ph)*.05,Math.sin(time*.6+ph*1.3)*.012)}
 it.petals=Math.max(0,...things.map(o=>o.s.kind==='venue'?ss(.3,.6,q-o.i)*(1-ss(1.2,1.45,q-o.i))*.9:0))}};
tone(0);land.position.set(0,-9,ZT);await prepare(land,more);land.position.set(0,0,0);it.update(0,0,false); // made ready under the water, where the guest cannot see it
here=false;land.visible=more.visible=false;
return it}
