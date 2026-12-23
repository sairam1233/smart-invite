// Royal Pink Haveli: one painted world made of layers. Scrolling moves a camera through it, every layer at its own depth.
const $=q=>document.querySelector(q),stage=$('#stage'),root=document.documentElement;
const el=(h,p=stage)=>{const d=document.createElement('div');d.innerHTML=h.trim();return p.appendChild(d.firstChild)};
const img=(n,c='l')=>el(`<img class="${c}" ${/night|gold|rose|bed/.test(n)?'data-':''}src="art/${n}.webp" alt="" draggable="false">`); // data-src: fetched once the first screen is on
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),br=a=>a.filter(Boolean).map(esc).join('<br>');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),out=t=>1-Math.pow(1-t,3.2);
const D=window.INVITE,N=D.cards.length,C0=3.35,STEP=1.55,CE=C0+N*STEP;   // the hanging cards begin at C0, one every STEP screens
const story=p=>p<C0?p:p<CE?C0+(p-C0)*(8-C0)/(N*STEP):8+p-CE,real=q=>q-8+CE;  // the sky, mountains and palace keep their own clock: it stretches with the number of cards
let LEN=12;                                       // how many screens long the scroll is

// ---------- the layers, far to near
const sky=['sky','sky-gold','sky-rose','sky-night'].map(n=>img(n,'sky'));
const glow=el('<div id="glow"></div>');
// mountains: [scroll place, top (share of the screen height), size, seen]
const M=[
 {n:'mist',  k:[[0,.10,1,.75],[2.4,.06,1.15,.75],[4,.0,1.25,.5],[7,-.05,1.4,.5],[8,-.1,1.5,0]],d:.05,m:1,c:'b'},
 {n:'range', k:[[0,.35,1,1],[1.2,.33,1.04,1],[2.4,.44,1.12,1],[4,.42,1.18,1],[5.6,.40,1.26,1],[7,.43,1.36,1],[8.2,.46,1.42,1],[9.1,.46,1.44,0]],d:.12,i:[.1,2.6,.55],flip:1},
 {n:'range-night',k:[[7.9,.46,1.42,0],[8.8,.42,1.44,1],[10,.40,1.46,1]],d:.12,flip:1},
 {n:'peak',  k:[[0,.42,1,1],[1.2,.39,1.06,1],[2.4,.50,1.2,1],[4,.49,1.34,1],[5.6,.50,1.56,1],[6.7,.86,2.1,1],[7.3,1.15,2.5,0]],d:.22,i:[.35,2.7,.62]},
 {n:'mist',  k:[[0,.62,1.1,.9],[1.4,.60,1.2,1],[2.5,.76,1.4,1],[4,.74,1.5,.9],[7,.72,1.7,.9],[8.6,.8,1.8,0]],d:.3,i:[0,3,.1],m:1},
 {n:'hill1', k:[[0,.60,1,1],[1.2,.58,1.06,1],[2.4,.70,1.25,1],[4,.72,1.5,1],[5.3,.98,1.9,1],[5.8,1.2,2.1,0]],d:.36,i:[.6,2.7,.5]},
 {n:'hill2', k:[[1.3,1.15,1.1,0],[1.4,1.12,1.1,1],[2.4,.80,1.25,1],[3.6,.86,1.6,1],[4.5,1.2,2,0]],d:.5,flip:1},
 {n:'mist',  k:[[1.2,1.0,1.3,0],[2.4,.84,1.5,1],[3.6,.9,1.8,.8],[4.6,1.1,2,0]],d:.55,m:1,c:'b'},
 {n:'hill3', k:[[1.3,1.3,1.2,0],[1.4,1.28,1.2,1],[2.4,.90,1.3,1],[3.1,1.05,1.7,1],[3.6,1.3,2,0]],d:.7}
];
for(const m of M){m.e=m.m?el(`<div class="l mist ${m.c||''}"><img src="art/mist.webp" alt=""></div>`):img(m.n);m.w=m.n.startsWith('hill')?1900:2000}
// the palace grounds, morning and evening. Numbers are pixels of the painting; the camera looks at the palace door (581,1010)
const DOOR=[581,1010],E={};
const grounds=n=>({garden:[img('garden'+n),-1160,640,3482],palace:[img('palace'+n),85,420,955],lawn:[img('lawn'+n),-1160,1190,3482]});
E.day=grounds('');E.night=grounds('-night');for(const g of[E.day,E.night])stage.append(g.garden[0],g.palace[0],g.lawn[0]);
E.day.couple=img('couple');E.night.couple=img('couple-night');stage.insertBefore(E.day.couple,E.night.garden[0]);
const mistE=el('<div class="l mist b"><img src="art/mist.webp" alt=""></div>');
const urn=[['urn-l2',0,-.02,.46,1.5],['urn-l2',1,-.02,.46,1.5],['urn-l1',0,-.03,.6,2.1],['urn-l1',1,-.03,.6,2.1]].map(([n,right,x,h,z])=>({e:img(n),right,x,h,z,r:n=='urn-l1'?213/453:201/338}));

// ---------- flowers above and below, lamps, and the real items of every function
const strands=D.cards.map(c=>c.kind?el(`<div class="l strands">${[.02,.17,.31,.45,.6,.74,.9].map((x,i)=>`<i style="left:${x*100}%;width:9.5%;margin-top:${-[4,15,0,19,6,12,2][i]}%;--d:${2.6+i%3*.5}s;animation-delay:-${i*.7}s"><img data-src="art/${({haldi:['mari1','mari2'],music:['bell','jas'],wedding:['jas','mari2']})[c.kind][i%2]}.webp" alt=""></i>`).join('')}</div>`):null);
const flowers=el('<div id="flowers"></div>'),petals=el('<div id="petals"></div>');
for(let i=0;i<13;i++)petals.insertAdjacentHTML('beforeend',`<img src="art/petal.webp" alt="" style="left:${(i*37+11)%100}%;--s:${9+(i*7)%9}px;--d:${11+(i*5)%9}s;--w:${-(i*3.7)%19}s">`);
const bedB=img('bed'),lamps=[0,1].map(()=>el(`<div class="l lamp"><img data-src="art/lamp.webp" alt="">${[[17,33.6],[50,37],[84,33.6]].map(([x,y],i)=>`<i style="--x:${x}%;--y:${y}%;--w:-${i*.6}s"></i>`).join('')}</div>`));
const prop=(n,right)=>({e:el(`<div class="l prop"><img data-src="art/${n}.webp" alt=""></div>`),right,r:{urli:569/900,dhol:674/900,kalash:793/760}[n],n});
const props=D.cards.map(c=>c.kind=='haldi'?[prop('urli')]:c.kind=='music'?[prop('dhol')]:c.kind?[prop('kalash'),prop('kalash',1)]:[]),bedF=img('bed');

// ---------- words
const names=el(`<div class="t" id="names"><h1 aria-label="${esc(D.bride)} weds ${esc(D.groom)}"></h1></div>`),h1=names.firstChild;let li=0;
const word=w=>`<b aria-hidden="true">${[...w].map(c=>`<s style="--i:${li++}">${c==' '?'&nbsp;':esc(c)}</s>`).join('')}</b>`;
const invite=el(`<div class="t" id="invite"><img data-src="art/ganesha.webp" alt="Lord Ganesha"><p>With our families,<br>we invite you to our wedding</p></div>`);
const card=(inside,id='')=>el(`<div class="card"${id}><div class="rope"></div><div class="rope"></div><div class="shade"><div class="foil"></div><div class="paper"></div><div class="line"></div><div class="in"></div></div><img class="posy" data-src="art/posy.webp" alt="">${inside}</div>`);
const long=(t,n,k=.235)=>t.length>n?` style="font-size:calc(var(--cw)*${(k*n/t.length).toFixed(3)})"`:'';
const cards=[];                                   // {e, i: which stop, one: only on wide / only on tall screens}
D.cards.forEach((c,i)=>{
 if(c.kind)cards.push({i,e:card(`<div class="w${c.lines.filter(Boolean).length>3?' more':''}"><h2${long(c.title,8)}>${esc(c.title)}</h2><p>${br(c.lines)}</p></div>`)});
 else{const f=c.people.map(p=>`<h2${long(p.name,10,.18)}>${esc(p.name)}</h2><p>${br([p.of,...p.parents.split(/ (?=& )/)])}</p>`);if(f.length>1)cards.push({i,on:'tall',e:card(`<div class="w both">${f.join('')}</div>`,' style="--ch:calc(var(--cw)*1.52)"')});f.forEach((t,k)=>cards.push({i,k:f.length>1?k:-1,on:f.length>1?'wide':'',e:card(`<div class="w fam">${t}</div>`)}))}});
const end=el(`<div class="t" id="end"><h2>Come and bless us</h2><div><p>${esc(D.when)}</p>${D.count?`<div id="count">${['days','hours','minutes','seconds'].map(x=>`<span><b>0</b>${x}</span>`).join('')}</div>`:''}</div></div>`);
const venue=D.venue&&card(`<div class="w more"><h2>Venue</h2><p>${br([D.venue.name,D.venue.address])}</p>${D.venue.map?`<a href="${esc(D.venue.map)}" target="_blank" rel="noopener">Open map</a>`:''}</div>`);
const reply=D.rsvp&&card('',' id="rsvp"');if(reply)reply.querySelector('.in').innerHTML=`<form novalidate><h2>Will you come?</h2><label class="n">Your name<input class="name" name="guestName" autocomplete="name" maxlength="60"></label><fieldset class="pick" aria-label="Will you come?"><label><input type="radio" name="attending" value="yes"><span>Yes</span></label><label><input type="radio" name="attending" value="no"><span>Sorry, no</span></label></fieldset><div class="many"><span>How many people?</span><div><button type="button" data-step="-1" aria-label="One less">−</button><b aria-live="polite">1</b><button type="button" data-step="1" aria-label="One more">+</button></div></div><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="send">Send</button><p class="say" role="alert"></p></form>`;
el('<div id="veil"></div>');

// ---------- fitting the screen
let W,H,S,GY,tall,PW,short,pair,cw,BW;const last2=[venue,reply].filter(Boolean);
function hang(){                                  // flowers along the top; every string swings by itself
 const five=W/H>1.15,n=five?380+434*5+380:1194,k=(five?Math.max(W*1.02,H*1.75):Math.max(W*1.06,Math.min(W*1.3,H*.5)))/n,x0=(W-n*k)/2,y0=-H*(five?.05:.018);let h='';
 for(const[name,x,y,w]of[['bell',34,262,66],['mari1',103,252,59],['jas',188,182,54],['mari2',284,226,54]])for(const r of[0,1]){
  const L=r?n-x-w:x,s=W<600?.86:1;h+=`<i style="left:${x0+L*k}px;top:${y0+y*k}px;width:${w*k}px;--a:${(1.5+(x%7)*.22).toFixed(2)}deg;--d:${(2.7+(x%5)*.33+r*.25).toFixed(2)}s;--w:-${(x%9)*.4+r}s"><img src="art/${name}.webp" alt=""${r?' style="transform:scaleX(-1)"':''}></i>`}
 flowers.innerHTML=h+`<img src="art/${five?'canopy5':'canopy1'}.webp" alt="" style="left:${x0}px;top:${y0}px;width:${n*k}px">`}
function fit(){
 const w=innerWidth,h=innerHeight;if(w===W&&document.activeElement?.matches('input.name'))return;if( // the keyboard of a phone is open
 w===W&&Math.abs(h-H)<130&&matchMedia('(pointer:coarse)').matches&&H>=h)return;
 W=w;H=h;tall=W/H<.85;short=!tall&&H<560;pair=!tall&&!short;GY=H*(tall?(H/W<1.9?.785:.75):.80);S=Math.min(W/965,H/(tall?1500:1480));PW=Math.max(W*1.12,H*(tall?1.2:1.5));
 const v=(k,x)=>root.style.setProperty(k,x);root.classList.toggle('wide',!tall);root.classList.toggle('short',short);v('--h',H+'px');
 let nf=tall?Math.min(W*.225,H*.104):Math.min(W*.085,H*.138);if(tall)S=Math.min(S,(GY-H*.15-nf*2.2)/770);v('--nf',nf+'px');v('--ny',(tall?H*.15:H*.138)+'px');v('--ey',(tall?H*.185:H*.2)+'px');v('--iy',(tall?H*.17:H*.155)+'px');
 v('--f2',(tall?Math.min(W*.068,H*.036):clamp(H*.05,19,40))+'px');v('--gw',Math.min(tall?W*.42:H*.27,230)+'px');v('--ef',(tall?Math.min(W*.118,H*.066):H*.135)+'px');v('--cf',(tall?Math.min(W*.1,44):clamp(H*.062,28,54))+'px');
 cw=tall?Math.min(W*.76,H*.42):Math.min(W*.27,H*.52);v('--cw',cw+'px');v('--ch',cw*1.36+'px');
 if(reply){const rw=tall?Math.min(W*.88,H*.5):short?Math.min(W*.68,600):Math.min(W*.31,H*.57),rh=tall?Math.min(rw*1.6,H*.76):short?H*.84:Math.min(H*.84,rw*1.5);reply.w=rw;reply.h=rh;reply.style.setProperty('--cw',rw+'px');reply.style.setProperty('--ch',rh+'px')}
 LEN=real(!last2.length?11:pair?12.2:11.95+(last2.length-1)*1.5);BW=Math.max(W*1.3,H*1.96);for(const b of[bedB,bedF])b.style.width='2000px';
 h1.innerHTML=(li=0,tall?`<div>${word(D.bride)}</div><div class="wd"><span id="weds" aria-hidden="true">weds</span></div><div>${word(D.groom)}</div>`:`${word(D.bride)} <span id="weds" aria-hidden="true">weds</span> ${word(D.groom)}`);
 {const b=[...h1.querySelectorAll('b')],wide=tall?Math.max(...b.map(x=>x.offsetWidth)):b[1].offsetLeft+b[1].offsetWidth-b[0].offsetLeft;const room=W*(tall?.72:.62);if(wide>room){const s=nf*room/wide;v('--nf',s+'px');v('--ny',(tall?H*.15:H*.138)+(nf-s)*(tall?1.1:.5)+'px')}} // long names get smaller letters
 $('#run').style.height=(LEN+1)*H+'px';
 for(const m of M)m.e.style.width=m.w+'px';for(const g of[E.day,E.night])for(const k of['garden','palace','lawn'])g[k][0].style.width=g[k][3]+'px';
 mistE.style.width='2000px';hang()}

// ---------- motion
const at=(k,p)=>{if(p<=k[0][0])return k[0];for(let i=1;i<k.length;i++)if(p<=k[i][0]){const a=k[i-1],b=k[i],t=ease((p-a[0])/(b[0]-a[0]));return a.map((v,j)=>mix(v,b[j],t))}return k[k.length-1]};
const show=(e,o)=>{const v=o>.004;if(e._v!==v){e.style.visibility=v?'visible':'hidden';e._v=v}if(v&&Math.abs((e._o??-1)-o)>.003){e.style.opacity=o;e._o=o}return v};
const put=(e,x,y,s,r='')=>{e.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(5)})${r}`};
const seen=(p,a,b,c,d)=>ease(clamp((p-a)/(b-a)))*(1-ease(clamp((p-c)/(d-c))));
let P=0,mx=0,my=0,tx=0,ty=0,t0=0,last=0,intro=1;
const ground=(g,zoom,dy,o,feet,t,ci)=>{            // the whole palace garden as one piece, with small depth between palace, trees and lawn
 const cx=W/2,cy=GY+(DOOR[1]-1190)*S;for(const[k,d]of[['garden',.72],['palace',.86],['lawn',1]]){const[e,x,y,w]=g[k];if(!show(e,o))continue;const s=S*zoom*(w/parseFloat(e.style.width));put(e,cx+(x-DOOR[0])*S*zoom-mx*9*d,cy+(y-DOOR[1])*S*zoom+dy-my*4*d,s)}
 if(show(g.couple,o*ci[1])){feet=Math.min(feet,DOOR[1]+(H*.968-cy)/(S*zoom));const r=(feet-1165*1.033)/900,hh=mix(200,650,r)*S*zoom,w=hh*779/1010,fx=cx-w*.47-mx*13,fy=cy+(feet-DOOR[1])*S*zoom+dy-my*6+ci[0],b=Math.sin(t*2.1)*hh*.0035,q=Math.sin(t*1.05)*.35;
  g.couple.style.width='600px';put(g.couple,fx,fy-hh+b,w/600,` rotate(${q.toFixed(3)}deg)`)}};
function frame(now){
 requestAnimationFrame(frame);if(!t0)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;const t=(now-t0)/1000;
 const goal=clamp(scrollY/H,0,LEN);P+=(goal-P)*(1-Math.exp(-dt*5.2));if(Math.abs(goal-P)<.0004)P=goal;const Q=story(P);mx+=(tx-mx)*(1-Math.exp(-dt*3));my+=(ty-my)*(1-Math.exp(-dt*3));
 const I=(a,d)=>intro?out(clamp((t-a)/d)):1;
 // sky: morning, gold, rose, night
 show(sky[0],1);show(glow,(1-ease(clamp((Q-2.2)/1.2)))*I(.2,3));show(sky[1],ease(clamp((Q-2.7)/1.3)));show(sky[2],ease(clamp((Q-4.6)/1.3)));show(sky[3],ease(clamp((Q-7.3)/1.4)));
 for(const m of M){const[,y,s,o]=at(m.k,Q);if(!show(m.e,Q<m.k[0][0]?0:o))continue;const i=m.i?(1-I(m.i[0],m.i[1]))*m.i[2]*H:0,z=PW*s/m.w,wd=PW*s;put(m.e,(W-wd)/2+(m.flip?wd:0)-mx*W*.03*m.d,y*H+i-my*H*.02*m.d,z,m.flip?' scaleX(-1)':'')}
 // morning grounds: a slow walk forward, then the camera lifts away over the mountains
 const z=1+.16*ease(clamp(Q/1.7))+.12*ease(clamp((Q-1.1)/1.5)),lift=ease(clamp((Q-1.0)/1.35))*H*1.25,rise=(1-I(1.15,2.5))*H*.62;
 ground(E.day,z,lift+rise,Q<2.5?1:0,mix(1640,tall?1395:1300,ease(clamp(Q/1.6))),t,[(1-I(2.3,2.4))*H*.34,1]);
 for(const u of urn){const q=ease(clamp(Q/1.35)),zz=1+q*(u.z-1),h=(tall?H*.40:H*.66)*u.h*zz,w=h*u.r,side=(1-I(2+.2*u.z,1.9))*w*1.3,x=u.right?W-w-u.x*W+q*w*.9*u.z*.6+side:u.x*W-q*w*.9*u.z*.6-side,y=(u.h>.5?H*1.015:H*(tall?.905:.93))-h+q*H*.16*u.z+lift*.6;
  if(show(u.e,Q<1.7?1:0)){u.e.style.width='240px';put(u.e,x-mx*22*u.z+(u.right?w:0),y-my*9*u.z,w/240,u.right?' scaleX(-1)':'')}}
 // evening grounds rise at the end
 const n=ease(clamp((Q-7.75)/1.65));ground(E.night,mix(1.14,1,n),(1-n)*H*.95,Q>7.7?1:0,1440,t,[0,1]);
 {const o=intro?.95*(1-I(1.4,3.4)):0,o2=seen(Q,.9,1.5,1.9,2.6),o3=seen(Q,7.7,8.2,8.7,9.5)*.7,oo=Math.max(o,o2,o3);if(show(mistE,oo)){const w=Math.max(W*1.7,H*1.3);put(mistE,(W-w)/2,(o3>0?GY-H*.18+(1-n)*H*.5:GY-w*.15+lift*.45),w/2000)}}
 // flowers and words
 const f=seen(Q,-1,-.5,1.0,1.7)+ease(clamp((Q-1.9)/.8));put(flowers,-mx*16,((1-I(1.9,2.3))+(1-f))*-H*.78-my*5,1);show(flowers,f>.01?1:0);
 {const q=ease(clamp((Q-.35)/.75));show(names,1-ease(clamp((Q-.5)/.5)));put(names,-mx*7,-q*H*.24,1)}
 {const a=ease(clamp((Q-1.95)/.6)),b=ease(clamp((Q-2.95)/.45));show(invite,a*(1-b));put(invite,-mx*6,(1-a)*H*.12-b*H*.2,1)}
 // the bed of roses, the lamps and the items
 {const a=out(clamp((Q-1.85)/.85))*(1-ease(clamp((Q-7.35)/.75))),go=clamp((Q-1.9)/6),bh=BW*.215,k=BW/2000;for(const[b,v,d]of[[bedB,.25,.55],[bedF,tall?.155:.17,1]]){if(!show(b,a>.002?1:0))continue;const x=-(BW-W)*(d<1?1-go*.7:go)-mx*14*d,y=H-bh*.36-v*H+(1-a)*H*.42;put(b,d<1?x+BW:x,y-my*5*d,k,d<1?' scaleX(-1)':'')}
 const lh=tall?H*.37:H*.66,lw=lh*400/1073,on=out(clamp((P-1.95)/.9)),off=ease(clamp((P-(D.cards[0].kind?2.95:4.5))/.5));lamps.forEach((l,i)=>{if(!show(l,on>.002&&off<1?1:0))return;const x=W*(tall?.145:.105),s=i?1:-1;l.style.width='300px';put(l,(i?W-x:x)-lw/2+s*((1-on)*W*.2+off*W*.25)-mx*12,H*.955-lh+(1-on)*H*.3-my*5,lw/300)})}
 D.cards.forEach((c,i)=>{if(!c.kind)return;const s=C0+i*STEP,a=out(clamp((P-s-.08)/.85)),b=ease(clamp((P-s-1.2)/.55)),on=P>s&&P<s+1.8?1:0,mid=c.kind=='wedding',cx=mid?.19:c.right?.29:.715;
  props[i].forEach((p,j)=>{if(!show(p.e,tall&&j?0:on))return;const h=tall?H*(mid?.285:.265):mid?H*.58:Math.min(H*.53,W*.35*p.r),w=h/p.r,x=tall?W/2:W*(j?1-cx:cx),side=(tall?0:x<W/2?-1:1)*((1-a)*W*.22+b*W*.12);
   p.e.style.width='600px';put(p.e,x-w/2+side-mx*20+(p.right?w:0),H*(tall&&mid?.91:.94)-h+((1-a)+b)*H*.55-my*8,w/600,`${p.right?' scaleX(-1)':''} rotate(${(c.kind=='music'?Math.sin(t*3.1)*.7:Math.sin(t*.9)*.25).toFixed(3)}deg)`)});
  const g=strands[i];if(show(g,!tall&&!mid?on:0)){const w=W*.3;g.style.width='400px';put(g,W*cx-w/2-mx*14,H*.03-((1-out(clamp((P-s)/.8)))+b)*H*.6-my*5,w/400)}});
 // hanging cards
 const hangs=(e,x,y,w,h,a,b,i)=>put(e,x-w/2-mx*18,y-((1-a)+b)*(h+H*.3)-my*8,1,` rotate(${(Math.sin(t*1.15+i)*(e===reply?.25:.8)+(1-a)*(i%2?-7:7)+(P-goal)*2.5).toFixed(3)}deg)`);
 for(const c of cards){const s=C0+c.i*STEP+(c.k>0?.14:0),d=D.cards[c.i];if(!show(c.e,P>s&&P<s+1.8&&(!c.on||(c.on=='tall')===tall)?1:0))continue;
  const h=cw*(c.on=='tall'?1.52:1.36),x=tall?.5:c.k>=0?[.335,.665][c.k]:!d.kind||d.kind=='wedding'?.5:d.right?.71:.29;hangs(c.e,W*x,tall?H*.085:Math.max(H*.09,(H-h)*.36),cw,h,out(clamp((P-s)/.75)),ease(clamp((P-s-1.2)/.6)),c.i+(c.k||0))}
 last2.forEach((e,i)=>{const s=real(pair?11.15+i*.12:11.15+i*1.5),w=e.w||cw,h=e.h||cw*1.36,stay=pair||i==last2.length-1;if(!show(e,P>s&&(stay||P<s+1.8)?1:0))return;
  hangs(e,pair?W*(e===venue?.2:.785):W/2,short?H*.1:tall?H*(e===reply?.09:.12):Math.max(H*.08,(H-h)*.42),w,h,out(clamp((P-s)/.75)),stay?0:ease(clamp((P-s-1.15)/.55)),i)});
 {const a=ease(clamp((Q-9.35)/.8)),b=last2.length?ease(clamp((Q-10.9)/.45)):0;show(end,a*(1-b));put(end,-mx*7,(1-a)*H*.09-b*H*.2,1)}
}
addEventListener('resize',fit);addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/W*2-1;ty=e.clientY/H*2-1}},{passive:true});
if(D.count)setInterval(()=>{let s=Math.max(0,(D.count-Date.now())/1000|0);const v=[s/86400|0,(s/3600|0)%24,(s/60|0)%60,s%60];document.querySelectorAll('#count b').forEach((b,i)=>{if(b.textContent!=v[i])b.textContent=v[i]})},1000);
let au,was=0;const music=$('#music');if(!D.music)music.remove();
music.onclick=()=>{au??=Object.assign(new Audio(D.music),{loop:true,volume:.55,onplay:tell,onpause:tell});au.paused?au.play().catch(()=>{}):au.pause()};
function tell(){music.classList.toggle('on',!au.paused);music.ariaLabel=au.paused?'Play music':'Stop music'}
document.addEventListener('visibilitychange',()=>{if(!au)return;if(document.hidden){was=!au.paused;au.pause()}else if(was)au.play().catch(()=>{})});
fit();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
Promise.all([document.fonts.ready,...[...stage.querySelectorAll('img')].filter(i=>i.src).map(i=>i.decode().catch(()=>{}))]).then(()=>{intro=scrollY<H*.3&&!calm;P=clamp(scrollY/H,0,LEN);root.style.setProperty('--t0',intro?'3s':'0s');t0=last=performance.now();root.classList.add('go');
 setTimeout(()=>root.classList.add('ready'),50);
 for(const i of stage.querySelectorAll('[data-src]')){i.src=i.dataset.src;i.decode().catch(()=>{})}});
requestAnimationFrame(frame);

// ---------- reply: saved for the family's dashboard. The sample in the gallery only shows how it feels.
if(reply){const f=reply.querySelector('form'),say=f.querySelector('.say'),many=f.querySelector('.many b');let people=1;
 f.onclick=e=>{const n=+e.target.dataset.step;if(n)many.textContent=people=clamp(people+n,1,20)};
 f.onchange=()=>{say.textContent='';f.querySelector('.many').style.visibility=f.attending.value=='no'?'hidden':''};
 f.onsubmit=async e=>{e.preventDefault();const name=f.guestName.value.trim(),a=f.attending.value;f.guestName.setAttribute('aria-invalid',!name);
  if(!name){say.textContent='Please write your name.';return f.guestName.focus()}if(!a){say.textContent='Please choose Yes or Sorry, no.';return f.attending[0].focus()}
  const b=f.querySelector('.send');b.disabled=true;b.textContent='Sending…';say.textContent='';
  try{if(D.slug){const r=await fetch('/api/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:D.slug,guestName:name,attending:a=='yes',guestCount:a=='yes'?people:0,honeypot:f.website.value})});if(!r.ok)throw r.status}
   const d=document.createElement('div');d.className='done';d.tabIndex=-1;d.innerHTML=`<h2>Thank you</h2><p>${esc(name)}, ${a=='yes'?'we look forward to seeing you.':'thank you for telling us.'}</p>`;f.replaceWith(d);d.focus({preventScroll:true})}
  catch{say.textContent='It was not sent. Please check your internet and try again.';b.disabled=false;b.textContent='Send'}}}
