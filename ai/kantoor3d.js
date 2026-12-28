/* Kantoor in 3D: het AI-team aan het werk. Three.js tekent de ruimte, de poppetjes en de schermen.
   Zonder WebGL valt de pagina terug op de getekende versie in kantoor.js. */
import * as THREE from './vendor/three.module.min.js';
const root=document.querySelector('.kantoor'),QS=new URLSearchParams(location.search);
function fallback(){const s=document.createElement('script');s.src=new URL('./kantoor.js?v=10',import.meta.url).href;document.body.appendChild(s)}
if(root&&window.avatar){let ok=false;try{if(!QS.get('2d')){const c=document.createElement('canvas');ok=!!(c.getContext('webgl2')||c.getContext('webgl'))}}catch(e){}
 if(!ok)fallback();else try{start()}catch(e){console.error('kantoor 3D',e);root.querySelector('.k-stage').innerHTML='';fallback()}}

function start(){
const T=window.TEAM,avatar=window.avatar;
T.hielke={name:'Hielke',role:'founder',bg:'#dce8fa',skin:'#f0c9a8',hair:'#3a2a1f',hs:'quiff',shirt:'#1b2536',acc:[]};
const KEYS=['sam','ada','otto','max','coco','zoe','wes','gijs','vera','abel','rosa','pim'],ALL=[...KEYS,'hielke'];
const ROLE={sam:'sales',ada:'assistent',otto:'offertes',max:'marketing',coco:'copy',wes:'websites',zoe:'SEO',gijs:'design',vera:'video',abel:'audio',rosa:'radio',pim:'presentaties',hielke:'founder'};
const LABEL={
 sam:{leads:'Leads zoeken',followup:'Follow-ups klaarzetten',dag:'Dagafsluiting maken',week:'Weekreview maken',mail:'Mails klaarzetten',onderzoek:'Onderzoek doen'},
 ada:{inbox:'Inbox bijwerken',agenda:'Agenda bijwerken',meeting:'Gesprek voorbereiden',mailklaar:'Mail klaarzetten',taak:'Opdracht uitvoeren'},
 otto:{offerte:'Offerte uitrekenen'},max:{social:'Social post maken',idee:'Idee uitwerken'},coco:{mail:'Mail schrijven',copy:'Tekst schrijven'},
 wes:{web:'Website aanpassen'},zoe:{seo:'Vindbaarheid verbeteren'},gijs:{design:'Beeld ontwerpen'},vera:{video:'Video maken'},
 abel:{audio:'Stem en geluid maken'},rosa:{radio:'Draaiboek maken'},pim:{deck:'Presentatie bouwen'}};
Object.values(LABEL).forEach(o=>o.vraag='Vraag voor Hielke');

/* ---------- indeling (x naar rechtsvoor, y naar linksvoor, in meters) ---------- */
const HALL=3.75,COLS=[5.2,8.3,11.4],ROWS=[4.9,7.1,9.3,11.5];
const DESK={};KEYS.forEach((k,i)=>{const x0=COLS[i%3],y0=ROWS[Math.floor(i/3)];DESK[k]={x0,y0,seat:[x0+1,y0-.3],gap:x0-(i%3?.55:.45)}});
DESK.hielke={x0:1.2,y0:8.55,seat:[2.2,8.25]};
const RADIO={x0:1.2,y0:11.6,seat:[2.2,11.3]};
const MEET=[[1.2,2.2],[3.2,2.2],[2.2,3.15],[2.2,1.3]];
/* [x,y,houding,kijkt naar x,y] */
const IDLE={rosa:[8.85,2.2,'stand',9.4,2.2],vera:[9.95,2.2,'stand',9.4,2.2],max:[11.2,1.1,'stand',12.6,1.5],abel:[12.6,1.1,'stand',11.2,1.5],
 otto:[10.55,2.3,'pp',12,2.3],wes:[13.45,2.3,'pp',12,2.3],sam:[5.6,2.1,'stand',6.9,2.5],ada:[6.9,2.3,'stand',5.6,2.4],
 coco:[1.15,4.95,'sit',6,5.4],zoe:[1.15,6.05,'sit',6,6.4],gijs:[2.6,4.6,'stand',3.3,5.4],pim:[3.3,5.4,'stand',2.6,4.6]};
const BORREL={sam:[10.5,3.2,'stand',12,1.5],ada:[9.6,3.2,'stand',11,1.5],coco:[11.5,3.2,'stand',12,1.5],zoe:[12.6,3.25,'stand',12,1.5],otto:[10.55,2.3,'stand',12,1],wes:[13.45,2.3,'stand',12,1],gijs:[8.9,3.1,'stand',10,2],pim:[8.2,2.6,'stand',9.4,2.2]};
const ASKSPOT={office:[[3.35,8.25],[3.25,7.5],[1.1,7.9]],studio:[[3.35,11.25],[3.25,10.55],[1.1,10.9]]};

/* ---------- scène ---------- */
const W=1560,H=1000,stage=root.querySelector('.k-stage');let ASP=W/H;
stage.classList.add('k3d');stage.innerHTML='<canvas class="k-gl" role="img" aria-label="Het kantoor van het AI-team in 3D, met elke agent aan een eigen bureau"></canvas><div class="k-labels" aria-hidden="true"></div>';
const cv=stage.querySelector('canvas'),labels=stage.querySelector('.k-labels');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(),VW=10.25,VH=VW*H/W;
const cam=new THREE.OrthographicCamera(-VW,VW,VH,-VH,-60,120);const v3f=new THREE.Vector3(),CZ=+QS.get('zoom')||1,[KX,KY]=(QS.get('kijk')||'7,6.5').split(',').map(Number),TG=new THREE.Vector3(KX,CZ>1?.9:.75,KY);let mx=0,my=0,cmx=0,cmy=0;
function aim(az,el){const R=32.66;cam.position.set(TG.x+R*Math.cos(el)*Math.sin(az),TG.y+R*Math.sin(el),TG.z+R*Math.cos(el)*Math.cos(az));cam.lookAt(TG);cam.updateMatrixWorld(true)}
aim(Math.PI/4,.5236);
{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const x of[-.2,14.2])for(const y of[-.45,3.75])for(const z of[-.2,13.2]){v3f.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);a=Math.min(a,v3f.x);b=Math.max(b,v3f.x);c=Math.min(c,v3f.y);d=Math.max(d,v3f.y)}
 const cx=(a+b)/2,cy=(c+d)/2,hw=(b-a)/2*1.03,hh=(d-c)/2*1.05;ASP=hw/hh;cam.left=cx-hw;cam.right=cx+hw;cam.top=cy+hh;cam.bottom=cy-hh;cv.style.aspectRatio=ASP.toFixed(4);fit()} /* de hele maquette past in beeld, met een rand eromheen */
cam.zoom=CZ;if(QS.get('kijk')){const p=new THREE.Vector3(KX,.9,KY).applyMatrix4(cam.matrixWorldInverse),hw=(cam.right-cam.left)/2,hh=(cam.top-cam.bottom)/2;cam.left=p.x-hw;cam.right=p.x+hw;cam.top=p.y+hh;cam.bottom=p.y-hh}cam.updateProjectionMatrix();
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=stage.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5});
stage.addEventListener('pointerleave',()=>{mx=my=0});
function fit(){const w=stage.clientWidth||1200;renderer.setSize(w,Math.round(w/ASP),false)}
new ResizeObserver(fit).observe(stage);fit();
{const es=new THREE.Scene(),bm=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide});
 es.add(new THREE.Mesh(new THREE.SphereGeometry(30,16,12),new THREE.MeshBasicMaterial({color:'#2a3a60',side:THREE.BackSide})));
 [[0,14,0,16,.5,16,'#ffffff',3.2],[-16,4,0,.5,10,18,'#ffd9a8',2.6],[0,4,-16,18,10,.5,'#a9c8ff',2.2],[16,3,6,.5,6,10,'#ffffff',1.2]].forEach(([x,y,z,w,h,d,c,k])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),bm(c,k));m.position.set(x,y,z);es.add(m)});
 scene.environment=new THREE.PMREMGenerator(renderer).fromScene(es,.03).texture}
const hemi=new THREE.HemisphereLight('#dbe7ff','#6b5a4a',.75);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe9c4',3.1);sun.position.set(-9,13,10.5);sun.target.position.set(7,0,6.5);sun.castShadow=true;
{const big=innerWidth>900?4096:2048;sun.shadow.mapSize.set(big,big)}Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:50});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=6;
scene.add(sun,sun.target);
const fill=new THREE.DirectionalLight('#8fb6ff',.55);fill.position.set(20,10,-4);scene.add(fill);
/* zacht licht vanaf de kijker, zodat gezichten nooit in het donker staan */
const front=new THREE.DirectionalLight('#fff3e4',1.2);front.position.set(24,15,24);front.target.position.set(7,0,6.5);scene.add(front);scene.add(front.target);

const mats=new Map();
const M=(c,o)=>{const key=c+(o?JSON.stringify(o):'');if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.78,metalness:0},o)));return mats.get(key)};
const geo={},GK=(k,f)=>geo[k]||(geo[k]=f());
function rgeo(w,h,d,r){const b=Math.min(r*.6,h*.3),W2=w-2*b,D2=d-2*b,x=-W2/2,z=-D2/2,q=Math.max(.001,r-b),sh=new THREE.Shape();
 sh.moveTo(x+q,z);sh.lineTo(x+W2-q,z);sh.quadraticCurveTo(x+W2,z,x+W2,z+q);sh.lineTo(x+W2,z+D2-q);sh.quadraticCurveTo(x+W2,z+D2,x+W2-q,z+D2);sh.lineTo(x+q,z+D2);sh.quadraticCurveTo(x,z+D2,x,z+D2-q);sh.lineTo(x,z+q);sh.quadraticCurveTo(x,z,x+q,z);
 const g=new THREE.ExtrudeGeometry(sh,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:5});g.rotateX(-Math.PI/2);g.translate(0,-h/2+b,0);return g}
const box=(w,h,d)=>GK('b'+w+'_'+h+'_'+d,()=>{const m=Math.min(w,h,d);return m>=.1&&Math.max(w,h,d)<9?rgeo(w,h,d,Math.min(.05,m*.28)):new THREE.BoxGeometry(w,h,d)});
const cyl=(a,b,h,s=20,hs=1,open=false)=>GK('c'+a+'_'+b+'_'+h+'_'+s+open,()=>new THREE.CylinderGeometry(a,b,h,s,hs,open));
const sph=(r,a=20,b=14)=>GK('s'+r+'_'+a+'_'+b,()=>new THREE.SphereGeometry(r,a,b));
const cap=(r,l)=>GK('k'+r+'_'+l,()=>new THREE.CapsuleGeometry(r,l,6,14));
const mesh=(g,m,x,y,z,p=scene,sh=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;p.add(o);return o};
const B=(w,h,d,c,x,y,z,p,o)=>mesh(box(w,h,d),M(c,o),x,y,z,p);
const shade=(h,f)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
const glow=(c,i=1)=>({emissive:c,emissiveIntensity:i,roughness:.4});
const canvasTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{c,x:c.getContext('2d'),t}};
const rr=(x,a,b,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};
/* vaste reeks 'toevallige' getallen, zodat het hout er elke keer hetzelfde uitziet */
let sd=7;const rndS=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
function woodTex(base,w,h,rows,grain=.5){const o=canvasTex(1024,Math.round(1024*h/w)),x=o.x,H2=o.c.height,rh=H2/rows,c=new THREE.Color(base),hsl={};c.getHSL(hsl);
 for(let r=0;r<rows;r++){let px=-rndS()*200;while(px<1024){const len=120+rndS()*190,l=hsl.l+(rndS()-.5)*.075;x.fillStyle=new THREE.Color().setHSL(hsl.h+(rndS()-.5)*.012,hsl.s*(.9+rndS()*.2),l).getStyle();x.fillRect(px,r*rh,len,rh);
   x.fillStyle='rgba(60,35,15,.22)';x.fillRect(px+len-1.5,r*rh,1.5,rh);for(let g=0;g<5;g++){x.fillStyle=`rgba(70,40,15,${.03+rndS()*.05*grain})`;x.fillRect(px+rndS()*len*.2,r*rh+rndS()*rh,len*(.5+rndS()*.5),1)}px+=len}
  x.fillStyle='rgba(60,35,15,.28)';x.fillRect(0,r*rh,1024,1.2)}
 o.t.needsUpdate=true;return o.t}
function wallTex(a,b){const o=canvasTex(64,256),g=o.x.createLinearGradient(0,0,0,256);g.addColorStop(0,b);g.addColorStop(.72,a);g.addColorStop(1,shade(a,.82));o.x.fillStyle=g;o.x.fillRect(0,0,64,256);o.t.needsUpdate=true;return o.t}
const glowT=(()=>{const o=canvasTex(128,128),g=o.x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');o.x.fillStyle=g;o.x.fillRect(0,0,128,128);o.t.needsUpdate=true;return o.t})();
const halo=(c,sz,x,y,z,op=.5,p=scene)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.scale.set(sz,sz,1);m.position.set(x,y,z);p.add(m);return m};
const FONT="'DM Sans',system-ui,sans-serif";

/* ----- ruimte ----- */
B(14.3,.4,13.3,'#141d30',6.95,-.21,6.45).castShadow=false;
{const m=mesh(new THREE.BoxGeometry(14,.02,13),new THREE.MeshStandardMaterial({map:woodTex('#cfae86',14,13,46),roughness:.5}),7,0,6.5);m.castShadow=false}
B(13.9,.1,.04,'#f1ede6',7,.06,.03).castShadow=false;B(.04,.1,12.9,'#f1ede6',.03,.06,6.5).castShadow=false;
B(8.85,.03,8.7,'#2f4470',9.3,.016,8.5,scene,{roughness:.95}).castShadow=false;                 /* vloerkleed onder de bureaus */
{const m=mesh(new THREE.BoxGeometry(4,.02,3.4),new THREE.MeshStandardMaterial({map:woodTex('#8d6145',4,3.4,14,1),roughness:.45}),12,.013,1.7);m.castShadow=false} /* donker hout in de kantine */
B(2.65,.03,2.75,'#3a4f7c',1.82,.016,5.52,scene,{roughness:.95}).castShadow=false;
mesh(cyl(1.75,1.75,.03,48),M('#3a4f7c',{roughness:.95}),2.2,.016,2.2).castShadow=false;
B(3.4,.03,2.3,'#3a4f7c',2.17,.016,8.35,scene,{roughness:.95}).castShadow=false;
const studioFloor=B(3.65,.03,2.8,'#3a3352',2.17,.016,11.4);studioFloor.castShadow=false;studioFloor.material=studioFloor.material.clone();
{const wm=(a,b)=>new THREE.MeshStandardMaterial({map:wallTex(a,b),roughness:.92});
 mesh(new THREE.BoxGeometry(14.2,3.3,.2),wm('#3a4f85','#4c66a6'),7,1.65,-.1).castShadow=false;mesh(new THREE.BoxGeometry(.2,3.3,13.2),wm('#455c96','#5873b3'),-.1,1.65,6.5).castShadow=false}
/* schaduwrand waar de vloer de muur raakt */
{const o=canvasTex(8,64),g=o.x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(10,14,30,.42)');g.addColorStop(1,'rgba(10,14,30,0)');o.x.fillStyle=g;o.x.fillRect(0,0,8,64);o.t.needsUpdate=true;
 const am=new THREE.MeshBasicMaterial({map:o.t,transparent:true,depthWrite:false});const a=new THREE.Mesh(new THREE.PlaneGeometry(14,.9),am);a.rotation.x=-Math.PI/2;a.position.set(7,.024,.45);scene.add(a);
 const b=new THREE.Mesh(new THREE.PlaneGeometry(13,.9),am);b.rotation.x=-Math.PI/2;b.rotation.z=-Math.PI/2;b.position.set(.45,.024,6.5);scene.add(b)}
/* zonlicht dat door de ramen op de vloer valt */
const sunSpots=[];{const dir=new THREE.Vector3(7,0,6.5).sub(sun.position).normalize(),pr=(y,z)=>{const k=-y/dir.y;return[.02+dir.x*k,.03,z+dir.z*k]};
 [[2.75,3.05],[8.35,2.3]].forEach(([zc,w])=>{[[-w/2+.06,-.06],[.06,w/2-.06]].forEach(([z0,z1])=>[[1.1,1.9],[2.0,2.8]].forEach(([y0,y1])=>{const g=new THREE.BufferGeometry(),P=[pr(y0,zc+z0),pr(y0,zc+z1),pr(y1,zc+z1),pr(y1,zc+z0)];
  g.setAttribute('position',new THREE.Float32BufferAttribute([...P[0],...P[1],...P[2],...P[0],...P[2],...P[3]],3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#ffe2a8',transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));m.renderOrder=3;scene.add(m);sunSpots.push(m)}))})}
/* lattenwand in de kantine, lijsten aan de muur, vensterbanken */
for(let i=0;i<32;i++)B(.07,2.7,.05,i%2?'#b98a62':'#a97c56',10.12+i*.122,1.55,.03,scene,{roughness:.6}).castShadow=false;
[[1.25,.95,.7,['#e9dfcf','#3563a8','#f2c14e']],[2.75,.7,.95,['#f3ead9','#b5483a','#22314d']]].forEach(([x,w,h,c])=>{B(w+.08,h+.08,.05,'#1a2233',x,2.1,.03);B(w,h,.02,c[0],x,2.1,.062).castShadow=false;B(w*.45,h*.5,.01,c[1],x-w*.14,2.1+h*.1,.075).castShadow=false;mesh(cyl(h*.2,h*.2,.01,24),M(c[2]),x+w*.2,2.1-h*.12,.078,scene,false).rotation.x=Math.PI/2});
{B(.05,.78,1.1,'#1a2233',.03,2.05,5.55);B(.02,.7,1.02,'#f3ead9',.062,2.05,5.55).castShadow=false;B(.01,.36,.5,'#2f8f63',.075,2.1,5.4).castShadow=false;mesh(cyl(.16,.16,.01,24),M('#f2c14e'),.078,1.95,5.8,scene,false).rotation.z=Math.PI/2}
[[2.75,3.05],[8.35,2.3]].forEach(([z,w])=>B(.16,.05,w+.2,'#f1ede6',.1,1.05,z));

B(14.2,.08,.26,'#41598a',7,3.34,-.1,scene,glow('#2f4a86',.35));B(.26,.08,13.2,'#41598a',-.1,3.34,6.5,scene,glow('#2f4a86',.35));
B(14,.03,.03,'#2563ff',7,.03,.03,scene,glow('#2563ff',1.6)).castShadow=false;B(.03,.03,13,'#2563ff',.03,.03,6.5,scene,glow('#2563ff',1.6)).castShadow=false;

/* ramen met uitzicht (linkermuur) */
const sky=canvasTex(512,256);
const basic=t=>new THREE.MeshBasicMaterial({map:t,toneMapped:false});
function drawSky(mode){const x=sky.x,g=x.createLinearGradient(0,0,0,256);
 const col={day:['#4f9bff','#cfe9ff'],dusk:['#5b3f9e','#ffb07a'],night:['#070d22','#1b2a55']}[mode];g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);x.fillStyle=g;x.fillRect(0,0,512,256);
 x.fillStyle=mode==='day'?'#fff5c2':mode==='dusk'?'#ffc08a':'#eef3ff';x.beginPath();x.arc(380,60,22,0,7);x.fill();
 if(mode==='night')for(let i=0;i<40;i++){x.fillStyle='rgba(255,255,255,.8)';x.fillRect((i*97)%512,(i*53)%120,2,2)}
 let bx=0;[90,140,70,170,110,130,80,150,100,160,90].forEach((h,i)=>{const bw=36+(i*13)%22;x.fillStyle=mode==='day'?'#3a5e96':mode==='dusk'?'#3a2f5e':'#0b1428';x.fillRect(bx,256-h,bw,h);
  if(mode!=='day')for(let r=0;r<h/18-1;r++)for(let c=0;c<3;c++)if((i+r*2+c)%3){x.fillStyle=mode==='night'?'#ffd98a':'rgba(255,217,138,.7)';x.fillRect(bx+6+c*10,256-h+8+r*18,5,8)}bx+=bw+3});
 sky.t.needsUpdate=true}
[[2.75,3.05],[8.35,2.3]].forEach(([z,w])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,1.75),basic(sky.t));m.rotation.y=Math.PI/2;m.position.set(.012,1.95,z);scene.add(m);
 B(.06,1.75,.07,'#172232',.04,1.95,z);B(.06,.07,w,'#172232',.04,1.95,z);[[-w/2,0],[w/2,0]].forEach(([dz])=>B(.07,1.9,.09,'#172232',.04,1.95,z+dz));[.875,-.875].forEach(dy=>B(.07,.09,w+.09,'#172232',.04,1.95+dy,z))});
/* klok */
const clockG=new THREE.Group();clockG.position.set(.03,2.45,.75);clockG.rotation.y=Math.PI/2;scene.add(clockG);
mesh(cyl(.3,.3,.04,32),M('#f5f7fb'),0,0,0,clockG).rotation.x=Math.PI/2;mesh(cyl(.32,.32,.03,32),M('#172232'),0,0,-.01,clockG).rotation.x=Math.PI/2;
const handH=new THREE.Group(),handM=new THREE.Group();clockG.add(handH,handM);B(.035,.16,.01,'#172232',0,.08,.03,handH);B(.022,.23,.01,'#172232',0,.115,.035,handM);
/* muurscherm */
const wall=canvasTex(768,300);{const m=new THREE.Mesh(new THREE.PlaneGeometry(5.1,2),basic(wall.t));m.position.set(6.85,1.95,.035);scene.add(m);B(5.3,2.2,.06,'#0b1220',6.85,1.95,-.01)}
/* kantinebord en on air */
const sign=canvasTex(512,160);{const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.82),new THREE.MeshBasicMaterial({map:sign.t,transparent:true,toneMapped:false}));m.position.set(12,2.55,.09);scene.add(m)}
function drawSign(t){const x=sign.x;x.clearRect(0,0,512,160);x.font='700 104px '+FONT;x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff9d45';x.shadowBlur=26;x.fillStyle='#ffe6c8';x.fillText(t,256,84);x.fillText(t,256,84);sign.t.needsUpdate=true}
const air=canvasTex(384,128);{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.62),basic(air.t));m.rotation.y=Math.PI/2;m.position.set(.035,2.6,11.4);scene.add(m);B(.05,.72,2,'#12090c',.0,2.6,11.4)}
function drawAir(on){const x=air.x;x.fillStyle='#12090c';x.fillRect(0,0,384,128);x.font='800 84px '+FONT;x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff3b3b';x.shadowBlur=on?28:0;x.fillStyle=on?'#ff5a5a':'#4d222b';x.fillText('ON AIR',192,68);if(on)x.fillText('ON AIR',192,68);air.t.needsUpdate=true}
[0,1,2,3,4,5].forEach(i=>B(.05,.5,.62,i%2?'#4a3560':'#3a2a4c',.03,1.05+Math.floor(i/3)*.58,10.72+(i%3)*.68));

/* glazen wanden */
const glassM=new THREE.MeshStandardMaterial({color:'#a9d6ff',transparent:true,opacity:.13,roughness:.08,metalness:.1,depthWrite:false});
const glass=(w,d,x,z)=>{const m=new THREE.Mesh(box(w,2.5,d),glassM);m.position.set(x,1.25,z);m.renderOrder=5;scene.add(m);B(w+.02,.05,d+.02,'#8fb6e8',x,2.52,z,scene,{roughness:.3}).castShadow=false;B(w+.02,.04,d+.02,'#8fb6e8',x,.03,z,scene,{roughness:.3}).castShadow=false};
glass(3.65,.04,2.17,7);glass(3.65,.04,2.17,10);glass(.04,.6,4,7.3);glass(.04,1.35,4,9.32);glass(.04,.65,4,10.33);glass(.04,1.15,4,12.22);

/* planten */
const plant=(x,z,s=1)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);mesh(cyl(.2*s,.15*s,.36*s,16),M('#cfc7b8'),0,.18*s,0,g);
 [[0,.95,0,0],[-.13,.72,.05,.5],[.14,.76,-.04,-.5],[.03,.7,.14,.25],[-.02,.8,-.13,-.3]].forEach(([a,b,c,r],i)=>{const l=mesh(sph(.16),M(i%2?'#2f8f63':'#3fa877',{roughness:.9}),a*s,b*s,c*s,g);l.scale.set(.62*s,1.5*s,.34*s);l.rotation.z=r})};
plant(.6,.6,1.25);plant(13.65,3.75);plant(3.6,6.3,1.1);plant(9.6,.5,1.1);plant(4.45,12.75);

/* overlegtafel, flip-over, dressoir */
mesh(cyl(.8,.8,.06,40),M('#f3ead9',{roughness:.45}),2.2,.74,2.2);mesh(cyl(.08,.08,.72,14),M('#22304b'),2.2,.36,2.2);mesh(cyl(.38,.42,.04,24),M('#22304b'),2.2,.02,2.2);
/* stoelen rond de vergadertafel, op de schuine hoeken zodat wie komt overleggen ertussen kan staan */
[.785,2.356,3.927,5.498].forEach(a=>{const g=new THREE.Group(),x=2.2+Math.sin(a)*1.08,z=2.2+Math.cos(a)*1.08;g.position.set(x,0,z);g.rotation.y=Math.atan2(2.2-x,2.2-z);scene.add(g);
 B(.46,.07,.44,'#e9dfcf',0,.46,0,g,{roughness:.8});const b=B(.44,.4,.07,'#e9dfcf',0,.8,-.21,g,{roughness:.8});b.rotation.x=-.12;
 [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]].forEach(([lx,lz])=>mesh(cyl(.02,.016,.44,8),M('#a97c56',{roughness:.6}),lx,.22,lz,g));
 [-1,1].forEach(sx=>mesh(cyl(.016,.016,.3,8),M('#a97c56',{roughness:.6}),sx*.19,.6,-.2,g))});
{const g=new THREE.Group();g.position.set(3.75,0,1.0);g.rotation.y=.25;scene.add(g);B(.85,1.15,.03,'#fbfcfe',0,1.45,0,g);[-.38,.38].forEach(x=>B(.03,2.0,.03,'#8793a8',x,1,-.03,g));
 [['#ffd75e',-.2,1.78],['#ff8fb1',.12,1.8],['#8fe3b0',-.18,1.5],['#8fc7ff',.14,1.52]].forEach(([c,x,y])=>B(.24,.22,.01,c,x,y,.02,g).castShadow=false);[1.25,1.15,1.05].forEach((y,i)=>B(.5-i*.1,.03,.01,'#2563ff',-.05-i*.05,y,.02,g).castShadow=false)}
B(4.4,.6,.5,'#e9dfcf',6.8,.3,.31);B(4.42,.04,.52,'#cdbfa6',6.8,.62,.31);[5.15,6.25,7.35,8.45].forEach(x=>B(1.0,.44,.02,'#c9b99e',x,.3,.57));
B(.5,.06,.3,'#b5483a',5.2,.67,.3);B(.44,.05,.27,'#2f5fa8',5.2,.725,.3);B(.4,.26,.3,'#22304b',8.4,.77,.3);

/* kantine */
B(3.0,.9,.64,'#33466a',11.8,.45,.38);B(3.04,.05,.68,'#e9dfcf',11.8,.925,.38);
B(.5,.5,.4,'#141c2c',10.75,1.2,.35);mesh(cyl(.04,.04,.03,10),M('#5cc8ff',glow('#5cc8ff',2)),10.75,1.3,.56).rotation.x=Math.PI/2;
[['#f1e9dc',12.7],['#ffb86b',13.0]].forEach(([c,x])=>mesh(cyl(.06,.05,.12,12),M(c),x,1.01,.4));
B(.6,2.0,.62,'#e6edf6',13.62,1.0,.4);B(.5,1.7,.02,'#c9efff',13.62,1.02,.72,scene,glow('#bfe9ff',.55));
for(let r=0;r<4;r++)for(let c=0;c<3;c++)mesh(cyl(.05,.05,.13,10),M(['#ff5a7a','#58e39b','#ffb86b','#5cc8ff','#b79cff'][(r+c*2)%5]),13.48+c*.14,.45+r*.4,.66,scene,false);
mesh(cyl(.4,.4,.05,28),M('#f3ead9',{roughness:.45}),9.4,1.05,2.2);mesh(cyl(.05,.05,1.04,12),M('#22304b'),9.4,.52,2.2);mesh(cyl(.26,.3,.04,20),M('#22304b'),9.4,.02,2.2);
[['#fff',9.3,2.12],['#ffb86b',9.52,2.28]].forEach(([c,x,z])=>mesh(cyl(.055,.045,.1,12),M(c),x,1.125,z));
B(1.9,.06,1.0,'#2b54a8',12,.76,2.3,scene,{roughness:.5});B(1.9,.005,.03,'#fff',12,.792,2.3).castShadow=false;B(.02,.16,1.04,'#f5f7fb',12,.87,2.3,scene,{transparent:true,opacity:.75});
[[11.2,1.95],[12.8,1.95],[11.2,2.65],[12.8,2.65]].forEach(([x,z])=>B(.07,.74,.07,'#22304b',x,.37,z));
const ball=mesh(sph(.045,12,8),M('#ffb86b',glow('#ffb86b',.4)),12,1,2.3);ball.visible=false;

/* lounge */
B(.32,.9,2.2,'#7d4937',.5,.45,5.5);B(.78,.42,2.2,'#a5644b',1.04,.21,5.5);B(.86,.14,2.1,'#b7735a',1.02,.47,5.5);[4.45,6.55].forEach(z=>B(.9,.62,.14,'#8a513d',.96,.31,z));
B(.16,.4,.44,'#5b6f8f',.72,.72,4.75);B(.16,.4,.44,'#8a93a6',.72,.72,6.25);
B(.45,.5,.4,'#e9dfcf',.72,.25,3.85);mesh(cyl(.025,.025,1.0,8),M('#8793a8'),.72,1.0,3.85);const lampM=M('#ffcf8a',glow('#ffcf8a',1.3));mesh(cyl(.14,.26,.32,20),lampM,.72,1.6,3.85);const lampGlow=halo('#ffcf8a',1.6,.72,1.6,3.85,.2);halo('#ffb86b',2.6,12,2.55,.4,.22);
const lampL=new THREE.PointLight('#ffd9a0',0,6,1.8);lampL.position.set(.9,1.55,4.1);scene.add(lampL);
const roomL=new THREE.PointLight('#ffe3bd',0,14,1.6);roomL.position.set(11.8,2.9,2.2);scene.add(roomL);
const deskL=new THREE.PointLight('#ffe9c9',0,18,1.5);deskL.position.set(9.3,3.2,8.6);scene.add(deskL);


/* boekenkast founder en radiostudio */
B(.34,1.7,1.5,'#d9c7a8',.57,.85,7.87);for(let r=0;r<3;r++)for(let j=0;j<8;j++)B(.05,.3+((j*7+r*5)%3)*.06,.13,['#3563a8','#22314d','#8a93a6','#f1e9dc','#5b6f8f','#b5483a','#f5f7fb'][(j+r*3)%7],.76,.32+r*.52,7.25+j*.165).castShadow=false;

/* ---------- bureaus: elke agent een eigen werkplek ---------- */
function rod(g,a,b,r,c,o){const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),m=mesh(cyl(r,r,1,10),M(c,o),0,0,0,g);m.scale.y=d.length();m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());return m}
const PROPS={
 sam:[[.3,.06,.24,'#1b2538',1.64,.81,.36],[.08,.05,.27,'#0c1320',1.55,.865,.36],[.22,.008,.3,'#fff',.72,.785,.72],[.22,.008,.3,'#dbe7ff',.77,.79,.77]],
 ada:[[.34,.08,.42,'#9aa7bd',1.66,.82,.4],[.3,.01,.38,'#fff',1.66,.865,.4],[.2,.16,.04,'#f5f7fb',.72,.86,.74],[.2,.04,.045,'#e0453a',.72,.94,.74]],
 otto:[[.22,.04,.32,'#2a3448',1.64,.8,.4],[.18,.012,.07,'#8fe3b0',1.64,.826,.29,glow('#8fe3b0',.8)],[.28,.1,.36,'#f5f7fb',.72,.83,.7]],
 max:[[.03,.3,.17,'#141c2c',1.7,.93,.4],[.012,.26,.14,'#ff8fb1',1.72,.93,.4,glow('#ff8fb1',.9)],[.13,.008,.14,'#ffd75e',.66,.785,.68],[.13,.008,.14,'#ff8fb1',.8,.785,.76],[.13,.008,.14,'#8fe3b0',.68,.785,.84]],
 coco:[[.2,.02,.34,'#fff',1.56,.79,.42],[.2,.02,.34,'#f1f4fa',1.77,.79,.42],[.02,.02,.26,'#2563ff',1.9,.795,.42],[.3,.06,.22,'#b5483a',.72,.81,.72],[.26,.05,.2,'#2f5fa8',.72,.865,.72]],
 zoe:[[.36,.008,.4,'#fff',1.66,.785,.42],[.24,.008,.3,'#fff',.72,.785,.72],[.16,.012,.03,'#8fe3b0',.72,.792,.72]],
 wes:[[.44,.02,.3,'#141c2c',1.66,.79,.42],[.3,.006,.03,'#5cc8ff',1.62,.803,.33,glow('#5cc8ff',1)],[.22,.006,.03,'#ff8fb1',1.66,.803,.41,glow('#ff8fb1',1)],[.26,.006,.03,'#8fe3b0',1.64,.803,.49,glow('#8fe3b0',1)]],
 gijs:[[.52,.02,.44,'#1b2538',1.66,.79,.42],[.42,.006,.34,'#3a4a66',1.66,.803,.42],[.13,.008,.28,'#ff8fb1',.64,.785,.72],[.13,.008,.28,'#ffd75e',.74,.79,.74],[.13,.008,.28,'#5cc8ff',.84,.795,.76]],
 vera:[[.28,.2,.18,'#1b2538',1.72,1.06,.3],[.03,.2,.03,'#0f1826',1.72,.88,.3],[.2,.02,.2,'#0f1826',1.72,.79,.3],[.07,.03,.11,'#e6ebf3',1.44,.795,.46],[.28,.02,.3,'#141c2c',.72,.79,.72]],
 abel:[[.46,.07,.5,'#161f30',1.64,.815,.45],[.2,.32,.2,'#1b2538',1.88,.94,.84],[.2,.32,.2,'#1b2538',.62,.94,.84]],
 rosa:[[.36,.008,.44,'#fff',1.66,.785,.42],[.24,.01,.05,'#ffd75e',1.66,.792,.36]],
 pim:[[.34,.12,.28,'#e6ebf3',1.66,.84,.4],[.24,.008,.18,'#fff',.7,.785,.7],[.2,.01,.04,'#ffd75e',.7,.792,.65],[.24,.008,.18,'#f1f4fa',.78,.79,.82]],
 hielke:[[.15,.015,.28,'#0f1826',1.6,.79,.4],[.12,.006,.24,'#5cc8ff',1.6,.8,.4,glow('#5cc8ff',1.2)]]};
const D={};
function buildDesk(k,x0,y0,radio){const g=new THREE.Group();g.position.set(x0,0,y0);scene.add(g);const d={g,k,on:false,fad:[],last:-1};
 B(2,.06,.95,'#f3ead9',1,.75,.475,g,{roughness:.45});B(.5,.72,.83,'#2b3a58',1.67,.36,.475,g);B(.08,.72,.8,'#2b3a58',.1,.36,.475,g);B(1.3,.46,.04,'#33456a',.8,.48,.9,g);
 B(.5,.08,.48,'#1c2740',1,.46,-.33,g);B(.48,.66,.08,'#24324a',1,.9,-.6,g);B(.06,.3,.05,'#0f1826',1,.6,-.6,g);mesh(cyl(.035,.035,.4,8),M('#8793a8',{roughness:.3,metalness:.6}),1,.24,-.33,g);for(let i=0;i<5;i++){const a=i*1.2566,l=B(.27,.03,.05,'#141c2c',1+Math.sin(a)*.135,.045,-.33+Math.cos(a)*.135,g);l.rotation.y=a-Math.PI/2;mesh(sph(.028,8,6),M('#0c1320'),1+Math.sin(a)*.26,.03,-.33+Math.cos(a)*.26,g,false)}[-1,1].forEach(sx=>{B(.045,.03,.3,'#141c2c',1+sx*.27,.66,-.36,g);B(.035,.16,.035,'#141c2c',1+sx*.27,.58,-.46,g)});
 if(radio){B(1.0,.07,.5,'#1b2638',1.05,.815,.55,g);
  for(let i=0;i<5;i++){const f=mesh(box(.06,.03,.06),new THREE.MeshStandardMaterial({color:'#3d5380',emissive:i%2?'#ff5a5a':'#5cc8ff',emissiveIntensity:0}),.72+i*.17,.865,.48+(i%2)*.14,g,false);d.fad.push(f)}
  rod(g,[.42,.78,.3],[.5,1.44,.14],.018,'#0f1826');rod(g,[.5,1.44,.14],[.8,1.34,-.02],.018,'#0f1826');mesh(cap(.05,.1),M('#0f1826',{roughness:.4}),.82,1.32,-.04,g).rotation.z=1.2;return d}
 B(.52,.02,.36,'#c9d2e0',1,.79,.36,g,{roughness:.4});const lid=B(.52,.34,.02,'#2a3a56',1,.955,.56,g);lid.rotation.x=.22;
 d.logo=new THREE.MeshStandardMaterial({color:'#3d5380',emissive:'#5cc8ff',emissiveIntensity:0});const lg=mesh(cyl(.035,.035,.008,16),d.logo,1,.965,.578,g,false);lg.rotation.x=Math.PI/2+.22;
 mesh(cyl(.13,.13,.02,18),M('#141c2c'),.3,.79,.48,g);mesh(cyl(.03,.03,.16,8),M('#141c2c'),.3,.87,.48,g);B(.05,.64,.94,'#0b1220',.3,1.24,.48,g,{roughness:.45});
 d.scr=canvasTex(240,160);const sm=new THREE.Mesh(new THREE.PlaneGeometry(.86,.56),basic(d.scr.t));sm.rotation.y=Math.PI/2;sm.position.set(.328,1.24,.48);g.add(sm);d.glow=halo('#6aa8ff',1.9,.5,1.24,.48,0,g);
 mesh(cyl(.05,.045,.1,12),M('#f5f7fb'),1.34,.83,.84,g);
 (PROPS[k]||[]).forEach(([w,h,dd,c,x,y,z,o])=>B(w,h,dd,c,x,y,z,g,o));
 if(k==='vera'){mesh(cyl(.06,.07,.08,16),M('#0c1320',{roughness:.3}),1.72,1.06,.42,g).rotation.x=Math.PI/2;d.led=new THREE.MeshStandardMaterial({color:'#5a2630',emissive:'#ff3b3b',emissiveIntensity:0});mesh(sph(.018,8,6),d.led,1.82,1.14,.4,g,false)}
 if(k==='abel'){for(let i=0;i<4;i++){B(.012,.004,.34,'#5a6b88',1.48+i*.11,.853,.45,g).castShadow=false;d.fad.push(mesh(box(.05,.03,.06),new THREE.MeshStandardMaterial({color:'#dbe7ff',emissive:i%2?'#ff5a5a':'#5cc8ff',emissiveIntensity:.3}),1.48+i*.11,.87,.45,g,false))}
  [[1.88,.84],[.62,.84]].forEach(([x,z])=>{mesh(cyl(.06,.06,.01,16),M('#3d5380'),x,.98,z+.103,g,false).rotation.x=Math.PI/2;mesh(cyl(.03,.03,.012,12),M('#5cc8ff',glow('#5cc8ff',.6)),x,.87,z+.104,g,false).rotation.x=Math.PI/2})}
 if(k==='rosa'){rod(g,[.5,.78,.28],[.56,1.44,.12],.016,'#0f1826');rod(g,[.56,1.44,.12],[.8,1.34,-.02],.016,'#0f1826');mesh(cap(.045,.09),M('#0f1826',{roughness:.4}),.82,1.32,-.04,g).rotation.z=1.2}
 if(k==='zoe'){const m=mesh(new THREE.TorusGeometry(.085,.013,8,22),M('#172232'),1.7,.8,.46,g);m.rotation.x=Math.PI/2;rod(g,[1.76,.8,.52],[1.86,.8,.62],.014,'#172232')}
 if(k==='pim')mesh(cyl(.05,.05,.03,14),M('#5cc8ff',glow('#5cc8ff',1.2)),1.66,.85,.545,g,false).rotation.x=Math.PI/2;
 if(k==='sam'){d.led=new THREE.MeshStandardMaterial({color:'#1f5a3a',emissive:'#58e39b',emissiveIntensity:0});mesh(sph(.018,8,6),d.led,1.74,.85,.3,g,false)}
 return d}
ALL.forEach(k=>D[k]=buildDesk(k,DESK[k].x0,DESK[k].y0));D.radio=buildDesk('radio',RADIO.x0,RADIO.y0,true);

/* schermen: per vak een eigen bewegend beeld */
const SC=['#5cc8ff','#ff8fb1','#8fe3b0','#ffd75e','#b79cff'],WH='#dbe7ff';
function drawScreen(k,x,t,on){x.fillStyle=on?'#10244f':'#0a1220';x.fillRect(0,0,240,160);if(!on){rr(x,100,68,40,24,8,'rgba(255,255,255,.07)');return}
 const typed=(i,n)=>Math.max(.08,Math.min(1,(t*1.4)%(n+2)-i)),beat=i=>.35+.65*Math.max(0,Math.sin(t*2.2-i*1.1));
 switch(k){
 case'sam':rr(x,14,10,70,9,4,'#fff');for(let i=0;i<5;i++){const y=30+i*25;x.fillStyle=SC[i];x.beginPath();x.arc(26,y+8,8,0,7);x.fill();rr(x,44,y+3,80+i*17%40,9,4,WH);if((t*1.1)%7>i+1){x.fillStyle='#58e39b';x.beginPath();x.arc(212,y+8,8,0,7);x.fill();x.strokeStyle='#0b2a1a';x.lineWidth=2.4;x.beginPath();x.moveTo(208,y+8);x.lineTo(211,y+11);x.lineTo(217,y+5);x.stroke()}}break;
 case'ada':rr(x,14,10,212,14,5,SC[0]);for(let i=0;i<20;i++){const a=i%5,b=Math.floor(i/5),hit=[6,9,13,17].indexOf(i);rr(x,14+a*43,32+b*31,38,26,5,hit>=0?(Math.floor(t)%4===hit?SC[3]:'rgba(255,215,94,.45)'):'rgba(255,255,255,.13)')}break;
 case'otto':rr(x,14,10,110,11,5,'#fff');for(let i=0;i<3;i++){rr(x,14,36+i*24,100*typed(i,3),9,4,WH);rr(x,170,36+i*24,56*typed(i,3),9,4,SC[2])}rr(x,14,112,212,3,1,'rgba(255,255,255,.4)');x.globalAlpha=beat(0);rr(x,140,122,86,24,6,SC[3]);x.globalAlpha=1;break;
 case'max':for(let i=0;i<4;i++){x.globalAlpha=beat(i);rr(x,14+(i%2)*74,10+Math.floor(i/2)*64,66,56,8,SC[i]);x.globalAlpha=1}for(let i=0;i<4;i++){const h=20+60*Math.abs(Math.sin(t*.9+i));rr(x,172+i*15,146-h,10,h,3,'#fff')}break;
 case'coco':rr(x,14,10,110,11,5,SC[0]);[190,212,160,204,178,120].forEach((w,i)=>rr(x,14,34+i*20,w*typed(i,6),8,4,WH));if(Math.floor(t*2)%2)rr(x,140,134,4,14,1,'#fff');break;
 case'zoe':rr(x,14,10,212,20,10,'rgba(255,255,255,.14)');x.strokeStyle='#fff';x.lineWidth=2.4;x.beginPath();x.arc(28,20,5,0,7);x.stroke();x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=2;x.beginPath();x.moveTo(16,44);x.lineTo(16,146);x.lineTo(226,146);x.stroke();
  {const pts=[[20,136],[62,112],[100,122],[146,78],[196,52],[222,40]],p=(t*.45)%1.5;x.strokeStyle=SC[2];x.lineWidth=5;x.lineJoin='round';x.lineCap='round';x.beginPath();pts.forEach(([a,b],i)=>{if(i/5<=p)i?x.lineTo(a,b):x.moveTo(a,b)});x.stroke();if(p>=1){x.fillStyle=SC[3];x.beginPath();x.arc(222,40,8,0,7);x.fill()}}break;
 case'wes':[[14,80,0],[32,108,1],[32,66,2],[52,90,3],[32,54,4]].forEach(([a,w,n],i)=>rr(x,a,10+i*15,w*typed(i,5),8,4,SC[n]));rr(x,14,90,212,60,6,'rgba(255,255,255,.1)');x.globalAlpha=beat(0);rr(x,22,98,196,14,4,SC[0]);x.globalAlpha=beat(1);rr(x,22,118,90,24,4,SC[2]);x.globalAlpha=beat(2);rr(x,120,118,98,24,4,SC[3]);x.globalAlpha=1;break;
 case'gijs':rr(x,14,10,212,112,8,'rgba(255,255,255,.1)');x.save();x.translate(76,62);x.rotate(Math.sin(t*.8)*.4);x.fillStyle=SC[1];x.beginPath();x.arc(0,0,28+Math.sin(t*1.6)*4,0,7);x.fill();x.restore();x.save();x.translate(158,70);x.rotate(t*.6);rr(x,-24,-24,48,48,6,SC[3]);x.restore();x.fillStyle=SC[0];x.beginPath();x.moveTo(96,112);x.lineTo(122,66+Math.sin(t)*6);x.lineTo(148,112);x.fill();SC.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(30+i*30,140,9,0,7);x.fill()});break;
 case'vera':rr(x,14,10,212,78,8,'#2a4a86');x.fillStyle='rgba(255,255,255,.14)';x.fillRect(14+((t*40)%212),10,26,78);x.fillStyle='#fff';x.beginPath();x.moveTo(108,32);x.lineTo(108,66);x.lineTo(138,49);x.fill();for(let i=0;i<3;i++){rr(x,14,98+i*19,212,13,4,'rgba(255,255,255,.12)');rr(x,24+i*30,98+i*19,90+i*24,13,4,SC[i])}rr(x,14+((t*26)%212),94,3,60,1,'#fff');break;
 case'abel':for(let i=0;i<18;i++){const h=18+70*Math.abs(Math.sin(t*4+i*.7)*Math.cos(t*1.3+i*.31));rr(x,14+i*12,70-h/2,7,h,3,SC[i%2?0:2])}[0,1].forEach(i=>{rr(x,14,124+i*16,212,8,4,'rgba(255,255,255,.14)');rr(x,14,124+i*16,212*(.45+.45*Math.abs(Math.sin(t*5+i*1.7))),8,4,i?SC[3]:SC[2])});break;
 case'rosa':rr(x,14,10,110,11,5,'#fff');if(Math.floor(t*2)%2){x.fillStyle='#ff5a5a';x.beginPath();x.arc(218,16,8,0,7);x.fill()}for(let i=0;i<5;i++){const y=32+i*25;if(Math.floor(t*.5)%5===i)rr(x,10,y-3,220,22,5,'rgba(92,200,255,.32)');rr(x,14,y+2,36,11,4,SC[3]);rr(x,60,y+3,100+i*23%60,9,4,WH)}break;
 case'pim':if(Math.floor(t*.4)%2){rr(x,14,10,150,14,5,SC[3]);rr(x,14,34,84,72,6,SC[0]);[0,1,2].forEach(i=>rr(x,112,40+i*22,100-i*24,10,5,WH))}else{rr(x,14,10,110,14,5,SC[1]);x.fillStyle=SC[2];x.beginPath();x.arc(120,70,34,0,7);x.fill()}for(let i=0;i<4;i++)rr(x,14+i*55,118,48,32,5,Math.floor(t*.4)%4===i?'rgba(255,255,255,.55)':'rgba(255,255,255,.22)');break;
 default:{const n=Math.floor(t*.7)%4;if(n>0)rr(x,14,14,130,26,13,SC[0]);if(n>1)rr(x,96,50,130,26,13,'#fff');if(n>2)rr(x,14,86,150,26,13,SC[0]);rr(x,14,126,212,22,11,'rgba(255,255,255,.14)')}}}

/* ---------- poppetjes ---------- */
const PANTS={sam:'#1b2436',ada:'#2b3a55',otto:'#3a3f4b',max:'#27364f',coco:'#3b2f4a',wes:'#2a3d57',zoe:'#1f2a3f',gijs:'#4a3a2e',vera:'#232c3d',abel:'#2d3b52',rosa:'#2a2f45',pim:'#34425c',hielke:'#1a2233'};
/* hoofd: een zachte vorm met volle wangen, en een gezicht dat erop getekend is (grote ogen, wenkbrauwen, lach) */
const HPTS=new THREE.SplineCurve([[0,-.236],[.1,-.228],[.175,-.185],[.222,-.115],[.24,-.03],[.236,.06],[.212,.145],[.16,.2],[.09,.236],[0,.245]].map(p=>new THREE.Vector2(p[0],p[1]))).getSpacedPoints(30);
HPTS[0].x=0;HPTS[30].x=0;
const HEADGEO=(()=>{const g=new THREE.LatheGeometry(HPTS,44);g.rotateY(Math.PI);g.scale(1,1,.95);return g})();
const hAt=y=>{for(let i=1;i<=30;i++)if(HPTS[i].y>=y){const a=HPTS[i-1],b=HPTS[i],f=(y-a.y)/(b.y-a.y||1);return{v:(i-1+f)/30,r:a.x+(b.x-a.x)*f}}return{v:1,r:.01}};
const HARC=(()=>{let l=0;for(let i=1;i<=30;i++)l+=HPTS[i].distanceTo(HPTS[i-1]);return l})();
const FEM=['ada','coco','zoe','vera','rosa'],IRIS={sam:'#5b3a22',ada:'#3a2616',otto:'#5d7a8c',max:'#4a3320',coco:'#3f6b4a',wes:'#2e1f14',zoe:'#3f77b5',gijs:'#6b4a2a',vera:'#3a2616',abel:'#4f86a8',rosa:'#4a2f1c',pim:'#5b3a22',hielke:'#3f74b8'};
const SKIN3={sam:'#e9b490',ada:'#b98058',otto:'#e4ae8a',max:'#d6a078',coco:'#eec0a0',wes:'#8f5f40',zoe:'#ecba96',gijs:'#e1ac86',vera:'#b47b55',abel:'#e7b28e',rosa:'#d29c74',pim:'#eab694',hielke:'#e8b28e'};
Object.keys(SKIN3).forEach(k=>{const c=new THREE.Color(SKIN3[k]),h={};c.getHSL(h);SKIN3[k]='#'+c.setHSL(h.h+.012,h.s*.98,Math.min(.8,h.l+.01)).getHexString()});
const HAIR3={otto:'#8d939c',zoe:'#cf9a3c',abel:'#b07f45',coco:'#a84a26',gijs:'#5a4230'},HS3={otto:'side'};
function faceTex(k){const t=T[k],o=canvasTex(1024,512),x=o.x,sk=SKIN3[k]||t.skin,hc=HAIR3[k]||t.hair,fem=FEM.includes(k),SV=512/HARC;
 const Y=y=>(1-hAt(y).v)*512,SX=y=>1024/(6.2832*hAt(y).r),X=(px,y)=>512+px*SX(y);
 x.fillStyle=sk;x.fillRect(0,0,1024,512);
 {x.fillStyle=shade(hc,.92);x.fillRect(0,0,1024,Y(.168));x.fillRect(0,0,225,Y(-.1));x.fillRect(799,0,225,Y(-.1));x.fillRect(225,0,62,Y(.0));x.fillRect(737,0,62,Y(.0));
  x.fillStyle=sk;x.beginPath();x.ellipse(512,Y(.168),150,16,0,0,7);x.fill()}
 if(k==='otto'){x.fillStyle=shade(hc,1.08);x.beginPath();x.moveTo(X(-.2,-.03),Y(-.03));x.quadraticCurveTo(X(-.17,-.1),Y(-.1),X(-.075,-.085),Y(-.085));x.lineTo(X(.075,-.085),Y(-.085));x.quadraticCurveTo(X(.17,-.1),Y(-.1),X(.2,-.03),Y(-.03));x.lineTo(1024*.8,Y(-.03));x.lineTo(1024*.8,512);x.lineTo(1024*.2,512);x.lineTo(1024*.2,Y(-.03));x.closePath();x.fill()}
 /* zachte schaduw onder de kin en rond de oogkassen */

 const ey=.012,ew=.038*SX(ey),eh=.05*SV,lash=k==='otto'?'#5a5f69':'#241812';
 [-1,1].forEach(s=>{const cx=X(s*.082,ey),cy=Y(ey),ix=cx-s*ew*.06,iy=cy+eh*.1;
  x.fillStyle='rgba(120,70,50,.08)';x.beginPath();x.ellipse(cx,cy-eh*.1,ew*1.22,eh*1.28,0,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.ellipse(cx,cy,ew,eh,0,0,7);x.fill();
  x.save();x.beginPath();x.ellipse(cx,cy,ew,eh,0,0,7);x.clip();
  const g=x.createRadialGradient(ix,iy,2,ix,iy,eh*.74);g.addColorStop(0,shade(IRIS[k],1.5));g.addColorStop(.7,IRIS[k]);g.addColorStop(1,shade(IRIS[k],.55));x.fillStyle=g;x.beginPath();x.ellipse(ix,iy,ew*.84,eh*.8,0,0,7);x.fill();
  x.fillStyle='#120d0b';x.beginPath();x.ellipse(ix,iy,ew*.46,eh*.44,0,0,7);x.fill();
  x.fillStyle='rgba(30,18,14,.12)';x.fillRect(cx-ew,cy-eh,ew*2,eh*.4);
  x.fillStyle='#fff';x.beginPath();x.ellipse(ix-ew*.24,iy-eh*.3,ew*.22,eh*.2,0,0,7);x.fill();x.beginPath();x.ellipse(ix+ew*.26,iy+eh*.3,ew*.1,eh*.09,0,0,7);x.fill();x.restore();
  x.strokeStyle=lash;x.lineCap='round';x.lineWidth=eh*.2;x.beginPath();x.ellipse(cx,cy,ew*1.02,eh*1.02,0,Math.PI*1.06,Math.PI*1.94);x.stroke();
  if(fem){x.lineWidth=eh*.15;x.beginPath();x.moveTo(cx+s*ew*.9,cy-eh*.5);x.lineTo(cx+s*ew*1.4,cy-eh*.95);x.moveTo(cx+s*ew*.6,cy-eh*.82);x.lineTo(cx+s*ew*.95,cy-eh*1.25);x.stroke()}
  x.strokeStyle='rgba(120,70,50,.35)';x.lineWidth=3;x.beginPath();x.ellipse(cx,cy,ew,eh,0,Math.PI*.15,Math.PI*.85);x.stroke();
  x.strokeStyle=shade(hc,.72);x.lineWidth=eh*(fem?.2:.28);x.beginPath();const by=cy-eh*1.72;x.moveTo(cx-s*ew*.85,by-eh*.12);x.quadraticCurveTo(cx+s*ew*.2,by-eh*.42,cx+s*ew*1.12,by+eh*.22);x.stroke()});
 {const nx=X(0,-.052),ny=Y(-.052);x.strokeStyle=shade(sk,.74);x.lineWidth=4.5;x.lineCap='round';x.beginPath();x.moveTo(nx-8,ny-3);x.quadraticCurveTo(nx,ny+9,nx+8,ny-3);x.stroke();x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.ellipse(nx,ny-16,5,9,0,0,7);x.fill()}
 {const my=-.112,mx=X(0,my),yy=Y(my),mw=.07*SX(my);
  x.fillStyle='#7c2c30';x.beginPath();x.moveTo(mx-mw,yy-6);x.quadraticCurveTo(mx,yy+mw*1.05,mx+mw,yy-6);x.quadraticCurveTo(mx,yy+mw*.12,mx-mw,yy-6);x.fill();
  x.save();x.clip();x.fillStyle='#fff';x.fillRect(mx-mw,yy-10,mw*2,mw*.36);x.fillStyle='#e8727d';x.beginPath();x.ellipse(mx,yy+mw*.62,mw*.5,mw*.3,0,0,7);x.fill();x.restore();
  x.strokeStyle='#6a2428';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(mx-mw*1.06,yy-8);x.quadraticCurveTo(mx,yy+mw*.14,mx+mw*1.06,yy-8);x.stroke();
  [-1,1].forEach(s=>{x.beginPath();x.moveTo(mx+s*mw*1.06,yy-8);x.quadraticCurveTo(mx+s*mw*1.2,yy-10,mx+s*mw*1.16,yy-17);x.stroke()})}
 if(k==='zoe'||k==='coco')for(let i=0;i<14;i++){x.fillStyle='rgba(150,80,50,.45)';x.beginPath();x.arc(X(((i*37)%13-6)*.014,-.04),Y(-.035-((i*17)%5)*.009),2.6,0,7);x.fill()}
 if(k==='hielke')for(let i=0;i<420;i++){const px=(rndS()-.5)*.34,py=-.07-rndS()*.15;if(Math.abs(px)<.075&&py>-.13)continue;x.fillStyle='rgba(58,42,31,.5)';x.fillRect(X(px,py),Y(py),2.4,2.4)}
 o.t.needsUpdate=true;return o.t}
const SHORT=['vera','rosa','max'],HOOD=['wes','abel'],COLLAR=['ada','pim','hielke','max','coco','zoe'],DARKSHOE=['sam','otto','hielke','coco'];
const TORSO=new THREE.LatheGeometry([[0,-.03],[.14,-.03],[.168,.04],[.16,.17],[.166,.29],[.188,.39],[.186,.455],[.13,.5],[.066,.53],[0,.535]].map(p=>new THREE.Vector2(p[0],p[1])),24);
/* een poppetje met heupen, knieën, schouders en ellebogen, zodat zitten, typen en lopen er natuurlijk uitzien */
function buildChar(k){const t=T[k],me=k==='hielke',sk=SKIN3[k]||t.skin,sd=shade(sk,.86),sh=t.shirt,hc=HAIR3[k]||t.hair,A=t.acc||[],g=new THREE.Group(),body=new THREE.Group();g.add(body);scene.add(g);
 const mk=(ge,c,x,y,z,p=body,o)=>{const m=mesh(ge,M(c,o),x,y,z,p);m.userData.k=k;return m};
 const cloth={roughness:.9},shoe=DARKSHOE.includes(k)?'#1a2233':'#f3f5f9';
 const leg=s=>{const th=new THREE.Group();th.position.set(s*.092,.62,0);body.add(th);mk(cap(.076,.15),PANTS[k],0,-.14,0,th,cloth);
  const kn=new THREE.Group();kn.position.set(0,-.28,0);th.add(kn);mk(cap(.064,.15),PANTS[k],0,-.13,0,kn,cloth);mk(box(.125,.08,.26),shoe,0,-.3,.045,kn,{roughness:.55});return{th,kn}};
 const lN=leg(-1),lP=leg(1);
 mk(sph(.165,18,12),PANTS[k],0,.61,0,body,cloth).scale.set(1,.55,.72);
 const spine=new THREE.Group();spine.position.set(0,.62,0);body.add(spine);
 mk(TORSO,sh,0,0,0,spine,cloth).scale.z=.7;
 if(A.includes('tie')){mk(box(.1,.2,.02),'#ffffff',0,.4,.122,spine);mk(box(.04,.2,.02),'#3563a8',0,.39,.13,spine);[-1,1].forEach(s=>{mk(box(.062,.24,.02),shade(sh,1.35),s*.062,.39,.127,spine).rotation.z=-s*.32})}
 if(COLLAR.includes(k)){const c=mk(new THREE.TorusGeometry(.074,.021,8,22),me?'#2a3852':k==='ada'||k==='pim'?'#f3f5f9':shade(sh,.78),0,.512,.006,spine,cloth);c.rotation.x=Math.PI/2;c.scale.z=.8}
 if(HOOD.includes(k)){mk(sph(.13,14,10),shade(sh,.88),0,.5,-.1,spine,cloth).scale.set(1.2,.68,.8);[-1,1].forEach(s=>mk(cyl(.007,.007,.12,6),'#f5f7fb',s*.034,.42,.128,spine))}
 if(k==='otto')mk(box(.06,.36,.02),'#dfe5ee',0,.27,.12,spine);
 if(k==='gijs'||k==='coco')mk(new THREE.TorusGeometry(.082,.03,8,22),shade(sh,1.2),0,.5,.004,spine,cloth).rotation.x=Math.PI/2;
 mk(cyl(.052,.06,.1,14),sd,0,.57,0,spine,{roughness:.7});
 const arm=s=>{const up=new THREE.Group();up.position.set(s*.2,.445,0);spine.add(up);mk(sph(.064,14,10),sh,0,0,0,up,cloth);mk(cap(.058,.15),sh,0,-.13,0,up,cloth);
  const el=new THREE.Group();el.position.set(0,-.27,0);up.add(el);mk(sph(.058,12,10),SHORT.includes(k)?sk:sh,0,0,0,el,SHORT.includes(k)?{roughness:.7}:cloth);mk(cap(.052,.15),SHORT.includes(k)?sk:sh,0,-.12,0,el,SHORT.includes(k)?{roughness:.7}:cloth);
  mk(sph(.062,14,10),sk,0,-.275,0,el,{roughness:.65}).scale.set(.85,1.05,.7);mk(sph(.026,10,8),sk,s*-.04,-.26,.03,el,{roughness:.65});return{up,el}};
 const aN=arm(-1),aP=arm(1);
 const head=new THREE.Group();head.position.set(0,.85,0);head.scale.setScalar(1.02);spine.add(head);
 {const hmat=new THREE.MeshStandardMaterial({map:faceTex(k),roughness:.78});mats.set('hoofd-'+k,hmat);const hm=mesh(HEADGEO,hmat,0,0,0,head);hm.userData.k=k}
 [-1,1].forEach(s=>{mk(sph(.052,12,10),sd,s*.236,-.02,-.01,head,{roughness:.7}).scale.set(.55,1,.8)});
 mk(sph(.026,12,10),sk,0,-.047,.224,head).scale.set(1,.85,.9);
 /* oogleden: alleen zichtbaar tijdens het knipperen */
 const eyes=[-1,1].map(s=>{const e=mk(sph(.052,14,10),sk,s*.082,.014,.196,head,{roughness:.62});e.scale.set(1,.001,.5);return e});
 const Hr=(ge,x,y,z,sx=1,sy=1,sz=1,c=hc,o)=>{const m=mk(ge,c,x,y,z,head,Object.assign({roughness:.95},o));m.scale.set(sx,sy,sz);return m};
 const capG=(th,st=0)=>new THREE.SphereGeometry(.262,28,16,0,Math.PI*2,st,th),top=(th,rx=-.45,c=hc)=>{const m=Hr(capG(th),0,.012,-.004,1,1.06,1,c);m.rotation.x=rx;return m};
 const curls=(extra)=>{for(let i=0;i<13;i++){const ph=i*2.4,th=.25+(i%4)*.3,x=.2*Math.sin(th)*Math.cos(ph),y=.21*Math.cos(th),z=.2*Math.sin(th)*Math.sin(ph);if(z>.11&&y<.15)continue;Hr(sph(.085,10,8),x,y+.05,z)}(extra||[]).forEach(p=>Hr(sph(.085,10,8),...p))};
 switch(HS3[k]||t.hs){
  case'side':top(1.34,-.5);Hr(sph(.09,12,8),.07,.17,.15,1.6,.5,.9);break;
  case'quiff':top(1.3,-.52);Hr(sph(.12,14,10),0,.2,.1,1.35,.75,1.1);break;
  case'bun':top(1.3);Hr(sph(.09,12,8),0,.29,-.06);break;
  case'curly':curls();break;
  case'curlylong':curls([[-.21,-.02,-.04],[.21,-.02,-.04],[-.2,-.13,-.06],[.2,-.13,-.06],[-.12,-.1,-.19],[.12,-.1,-.19],[0,-.05,-.23]]);break;
  case'long':top(1.35);Hr(cap(.19,.28),0,-.15,-.13,1.1,1,.5);break;
  case'bob':top(1.35);Hr(cap(.2,.06),0,-.06,-.12,1.1,1,.55);break;
  case'ponytail':top(1.32);Hr(cap(.06,.2),0,-.02,-.27).rotation.x=.5;break;
  case'cap':top(1.25,-.2,'#172232');Hr(box(.25,.025,.18),0,.085,.28,1,1,1,'#172232');break;
  case'bald':Hr(sph(.08,10,8),-.2,.03,-.08,.7,1,1.2);Hr(sph(.08,10,8),.2,.03,-.08,.7,1,1.2);break;
  default:top(1.32);Hr(sph(.1,12,8),-.04,.17,.13,1.5,.55,.9)}
 if(me){const m=Hr(capG(1.3,1.86),0,.005,0,1.005,1.07,1.005,hc,me?{transparent:true,opacity:.3}:undefined);m.rotation.x=-.5;if(me)m.castShadow=false}
 if(A.includes('glasses')){[-1,1].forEach(s=>mk(new THREE.TorusGeometry(.054,.008,6,18),'#172232',s*.085,.02,.228,head));mk(box(.06,.008,.008),'#172232',0,.025,.236,head)}
 const phones=(c,parent)=>{mk(new THREE.TorusGeometry(.258,.02,6,20,Math.PI),'#172232',0,0,0,parent);[-1,1].forEach(s=>mk(cyl(.075,.075,.06,16),c,s*.262,-.02,0,parent).rotation.z=Math.PI/2)};
 if(A.includes('headphones'))phones('#3563a8',head);
 if(A.includes('headset')){mk(new THREE.TorusGeometry(.254,.014,6,20,Math.PI),'#172232',0,0,0,head);mk(cyl(.05,.05,.05,14),'#172232',-.252,-.02,0,head).rotation.z=Math.PI/2;rod(head,[-.24,-.06,.02],[-.09,-.11,.2],.008,'#172232');mk(sph(.022,8,6),'#172232',-.085,-.112,.205,head)}
 if(A.includes('beret')){Hr(sph(.2,16,10),-.03,.225,0,1.12,.36,1.12,'#d9407b').rotation.z=.22;Hr(sph(.025,8,6),-.07,.305,0,1,1,1,'#d9407b')}
 const hp=new THREE.Group();head.add(hp);hp.visible=false;if(me)phones('#2563ff',hp);
 /* wat iemand vasthoudt */
 const hold=(build,a=aP)=>{const h=new THREE.Group();h.position.set(0,-.33,.05);h.visible=false;a.el.add(h);build(h);return h};
 const food=hold(h=>{mk(box(.18,.06,.12),'#e2b56f',0,0,0,h);mk(box(.185,.02,.125),'#5aa35a',0,0,0,h)});
 const beer=hold(h=>{mk(cyl(.05,.045,.16,14),'#f2a93b',0,-.02,0,h,{roughness:.3});mk(cyl(.053,.053,.04,14),'#fff',0,.075,0,h)});
 const bat=hold(h=>{mk(box(.03,.12,.03),'#cfc4b1',0,.02,0,h);mk(cyl(.1,.1,.02,20),'#e0453a',0,-.1,0,h).rotation.x=Math.PI/2},k==='wes'?aN:aP);
 const pen=hold(h=>{mk(cyl(.01,.01,.18,6),'#f5f7fb',0,.02,.02,h).rotation.x=.6});
 /* op de agents zelf valt geen schaduw: geen donkere vlekken op gezicht en kleding */
 g.traverse(o=>{if(o.isMesh)o.receiveShadow=false});
 return{g,body,spine,lN,lP,aN,aP,head,eyes,hp,food,beer,bat,pen}}

/* ---------- staat per poppetje ---------- */
const C={};
ALL.forEach((k,i)=>{const m=buildChar(k),l=document.createElement('div');l.className='kl';
 l.innerHTML=`<em class="qb"></em><span class="n"><b>${T[k].name}</b><span class="rl"> · ${ROLE[k]}</span></span><span class="s"><u></u><i></i></span>`;labels.appendChild(l);
 C[k]={k,m,lab:l,pos:[0,0],q:[],mode:null,task:'',pose:'stand',grp:null,face:.7,ph:i*1.7,walk:false,work:false,idle:false,placed:false}});
const v3=new THREE.Vector3(),lerp=(a,b,k)=>a+(b-a)*k;
let brk='',founder=null,ppOn=false;
function labelAt(c){v3.set(c.pos[0],2.0+c.m.body.position.y,c.pos[1]).project(cam); /* label boven het hoofd, zodat het gezicht vrij blijft */
 c.lab.style.left=((v3.x*.5+.5)*100).toFixed(2)+'%';c.lab.style.top=((-v3.y*.5+.5)*100).toFixed(2)+'%'}
function place(c){c.m.g.position.set(c.pos[0],0,c.pos[1]);labelAt(c)}
function hold(c){const m=c.m,idle=c.idle&&!c.walk&&c.k!=='hielke';m.food.visible=idle&&brk==='lunch';m.beer.visible=idle&&brk==='borrel';m.bat.visible=c.pose==='pp'&&!brk&&!c.walk;m.pen.visible=c.k==='gijs'&&c.pose==='desk'&&c.work}
function pose(c,p,look){c.pose=p;if(p==='desk')c.face=.32;else if(look)c.face=Math.atan2(look[0]-c.pos[0],look[1]-c.pos[1]);hold(c);place(c);ppCheck()}
function ppCheck(){ppOn=!brk&&C.otto.pose==='pp'&&C.wes.pose==='pp'&&!C.otto.q.length&&!C.wes.q.length;ball.visible=ppOn}
function setLabel(c,text,kind){c.lab.querySelector('i').textContent=text;c.lab.dataset.kind=kind;if(c.placed)labelAt(c)}
function bubble(c,b){c.lab.querySelector('.qb').textContent=b==='q'?'?':b==='t'?'…':'';c.lab.dataset.b=b||''}
function deskOn(k,on){const d=D[k];if(!d)return;d.on=on;d.last=-1;if(d.logo)d.logo.emissiveIntensity=on?2.2:0;if(d.glow)d.glow.material.opacity=on?.3:0}

/* ---------- lopen ---------- */
const spotVia=(c,spot)=>{const[x,y]=spot,d=DESK[c.k];
 if(c.k!=='hielke'&&d.seat[0]===x&&d.seat[1]===y)return[[d.gap,y],[d.gap,HALL]];
 if(x<4.1&&y>=7)return[[4.5,y],[4.5,HALL]];                                  /* glazen kantoor en studio */
 if(x>10.1&&y<3.5)return x>13.2?[[x,HALL]]:[[10.3,y],[10.3,HALL]];            /* kantine: om de tafeltennistafel heen */
 if(x<4.6&&y>3.9)return x<1.6?[[2,y],[2,HALL]]:[[x,HALL]];                    /* lounge */
 if(x<4.2&&y<2)return[[3.3,y],[3.3,HALL]];                                    /* achter de overlegtafel */
 if(y>HALL){const col=COLS.map(v=>v-.5).reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);return[[col,y],[col,HALL]]} /* tussen de bureaus */
 return[[x,HALL]]};
function route(c,to){const a=spotVia(c,c.pos),b=spotVia(c,to).reverse(),pts=[...a,...b,to];
 return pts.filter((p,i)=>i===0||Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>.05).map(p=>({go:p}))}
let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,running=false,visible=false,last=0;
function step(dt){ALL.forEach(k=>{const c=C[k],s=c.q[0];if(!s){c.walk=false;
  /* wie stilstaat op zijn vaste plek neemt daar altijd de juiste houding aan (zitten op de bank, niet erin staan) */
  if(c.mode==='idle'&&k!=='hielke'){const[x,y,p,lx,ly]=idleSpot(k);if(c.pose!==p&&Math.hypot(c.pos[0]-x,c.pos[1]-y)<.12){c.idle=true;pose(c,p,[lx,ly])}}
  return}
 if(s.fn){c.q.shift();try{s.fn()}catch(e){c.q=[]}return}
 if(s.wait!=null){c.walk=false;s.wait-=dt*1000;if(s.wait<=0)c.q.shift();return}
 const dx=s.go[0]-c.pos[0],dy=s.go[1]-c.pos[1],dist=Math.hypot(dx,dy),st=2.7*dt;
 if(dist<=st){c.pos=s.go.slice();c.q.shift()}else{c.pos[0]+=dx/dist*st;c.pos[1]+=dy/dist*st;c.face=Math.atan2(dx,dy)}
 c.walk=!!(c.q[0]&&c.q[0].go);place(c)})}
/* bij het openen staat of zit iedereen al op zijn plek: niemand loopt dan */
let snap=true;
function walk(c,to,then,keep){
 if(!keep)c.q=c.q.filter((s,i)=>i===0&&s.go);
 if(snap||reduce||!visible||!c.placed){c.pos=to.slice();c.q=[];c.placed=true;c.walk=false;bubble(c,'');then&&then();place(c);return}
 c.q.push({fn:()=>{c.pose='stand';hold(c);bubble(c,'');c.q.splice(0,0,...route(c,to),{fn:()=>{then&&then()}})}});kick()}

/* ---------- toestanden ---------- */
function goWork(c,task,meetAt){ const d=DESK[c.k];c.mode='work';c.task=task;c.idle=false;hold(c);
 setLabel(c,meetAt?'Even overleggen':'Onderweg naar bureau','go');
 const sit=()=>{if(c.mode!=='work')return;c.work=true;pose(c,'desk');deskOn(c.k,true);setLabel(c,task,'work');links()};
 if(meetAt){walk(c,meetAt,()=>{pose(c,'stand',[2.2,2.2]);bubble(c,'t')});if(c.q.length)c.q.push({wait:3400});walk(c,d.seat,sit,true)}else walk(c,d.seat,sit)}
function idleLabel(c){setLabel(c,'Stand-by',c.k!=='hielke'&&brk?'break':'idle')}
function leave(c){c.work=false;c.idle=false;bubble(c,'');deskOn(c.k,false);hold(c)}
const idleSpot=k=>(brk==='borrel'&&BORREL[k])||IDLE[k];
function goIdle(c){const[x,y,p,lx,ly]=idleSpot(c.k);c.mode='idle';c.task='';leave(c);idleLabel(c);links();
 walk(c,[x,y],()=>{if(c.mode==='idle'){c.idle=true;pose(c,p,[lx,ly])}})}
function goAsk(c){c.mode='ask';c.task='Vraag voor Hielke';leave(c);links();
 const n=KEYS.filter(k=>C[k].mode==='ask').indexOf(c.k),spot=ASKSPOT[founder==='onair'?'studio':'office'][n%3];
 setLabel(c,'Loopt naar Hielke','go');walk(c,spot,()=>{if(c.mode==='ask'){pose(c,'stand',C.hielke.pos);bubble(c,'q');setLabel(c,'Vraagt iets aan Hielke','ask')}})}
function backThenIdle(c){const d=DESK[c.k];c.mode='idle';c.task='';
 walk(c,d.seat,()=>{c.work=true;pose(c,'desk');deskOn(c.k,true);setLabel(c,'Verwerkt het antwoord','work')});
 c.q.push({wait:7000},{fn:()=>{if(c.mode==='idle')goIdle(c)}});kick()}
let LINK=[];const linkDots=[];
function links(){const groups={};KEYS.forEach(k=>{const c=C[k];if(c.mode==='work'&&c.grp&&c.pose==='desk')(groups[c.grp]=groups[c.grp]||[]).push(c)});
 LINK=[];Object.values(groups).forEach(g=>{for(let i=1;i<g.length;i++)LINK.push([g[i-1].k,g[i].k])});
 const need=LINK.length*4;while(linkDots.length<need)linkDots.push(mesh(sph(.035,10,8),M('#5cc8ff',glow('#5cc8ff',2.2)),0,-5,0,scene,false));linkDots.forEach((d,i)=>d.visible=i<need)}
let base={},baseSrc='sim',demo=null;
function apply(target,opts={}){
 const starters=KEYS.filter(k=>target[k]&&target[k].k!=='vraag'&&C[k].mode==='idle'),meet=opts.meet&&starters.length>1;
 KEYS.forEach(k=>{const c=C[k],t=target[k];
  if(t&&t.k==='vraag'){if(c.mode!=='ask')goAsk(c);return}
  if(t){const task=(LABEL[k]||{})[t.k];if(!task)return;c.grp=t.grp||null;
   if(c.mode!=='work'){const go=()=>goWork(c,task,meet&&starters.includes(k)?MEET[starters.indexOf(k)%4]:null);
    const i=Math.max(0,starters.indexOf(k));
    if(snap)go();else if(opts.fly&&c.placed&&!reduce&&visible&&founder!=='away')fly(c,go,i*2400);
    else if(i>0&&visible&&!reduce)setTimeout(()=>{if(base.target&&base.target[k]&&C[k].mode!=='work')go()},i*2400);else go()}
   else if(c.task!==task){c.task=task;setLabel(c,task,'work')}}
  else if(c.mode==='ask')backThenIdle(c);
  else if(c.mode!=='idle')goIdle(c)});
 links();summary()}
const FLY=[];
function fly(c,done,delay){FLY.push({m:mesh(sph(.11,12,8),M('#2563ff',glow('#6c9bff',3)),0,-5,0,scene,false),c,t0:performance.now()+Math.max(0,delay),done,from:[C.hielke.pos[0],1.5,C.hielke.pos[1]]})}
function setFounder(s){const c=C.hielke,was=founder;founder=s;const seat=s==='onair'?RADIO.seat:DESK.hielke.seat;
 const off=()=>{c.work=false;deskOn('hielke',false);D.radio.on=false},sit=()=>{pose(c,'desk');c.work=founder!=='away';deskOn('hielke',founder==='online');D.radio.on=founder==='onair';c.m.hp.visible=founder==='onair'};
 c.m.g.visible=s!=='away';drawAir(s==='onair');studioFloor.material.color.set(s==='onair'?'#7a2f44':'#3a3352');
 setLabel(c,s==='online'?'Geeft opdrachten':s==='onair'?'Live op SLAM!':'Even niet online',s==='online'?'work':s==='onair'?'air':'off');
 if(Math.hypot(c.pos[0]-seat[0],c.pos[1]-seat[1])<.05){off();sit();return}
 off();
 if(snap||reduce||!visible||was===null||was==='away'){c.pos=seat.slice();c.q=[];c.placed=true;sit();place(c);return}
 c.q=[{fn:()=>{c.pose='stand';c.m.hp.visible=false}},{go:[4.5,c.pos[1]]},{go:[4.5,seat[1]]},{go:seat.slice()},{fn:sit}];kick()}

/* ---------- tijd, pauzes en licht ---------- */
function nl(){const p=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
 const g=t=>p.find(x=>x.type===t).value;return{d:['zo','ma','di','wo','do','vr','za'].indexOf(g('weekday').slice(0,2)),m:+g('hour')*60+ +g('minute')}}
const hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const FQ=QS.get('founder'),BQ=QS.get('pauze'),SQ=QS.get('lucht');
function founderNow(f){if(['online','onair','away'].includes(FQ))return FQ;const{d,m}=nl();if(f===1)return'online';if(d>=1&&d<=4&&m>=720&&m<960)return'onair';if(f===0)return'away';return d>=1&&d<=5&&m>=510&&m<1050?'online':'away'}
/* lunch op werkdagen van 12 tot 13 uur, vrijdagmiddagborrel van 17 uur tot middernacht */
function breakNow(){if(BQ==='lunch'||BQ==='borrel')return BQ;const{d,m}=nl();if(d===5&&m>=1020)return'borrel';if(d>=1&&d<=5&&m>=720&&m<780)return'lunch';return''}
function setBreak(){const b=breakNow();if(b===brk)return;brk=b;drawSign(b==='borrel'?'Borrel!':'Kantine');
 KEYS.forEach(k=>{const c=C[k];hold(c);if(c.mode==='idle'){idleLabel(c);if(!c.q.length&&c.placed)goIdle(c)}});ppCheck()}
let skyNow='';
function setSky(){const{m}=nl(),s=['day','dusk','night'].includes(SQ)?SQ:m>=450&&m<1020?'day':(m>=390&&m<450)||(m>=1020&&m<1140)?'dusk':'night';if(s===skyNow)return;skyNow=s;drawSky(s);
 const L={day:[.7,'#dbe7ff',2.6,'#ffe9c4',.5,0,0,0,1.08,1,.2],dusk:[.5,'#ecd6e6',1.9,'#ffa870',.4,10,18,14,1.08,.7,.26],night:[.42,'#a3b6e6',.45,'#b3c8ff',.3,24,34,30,1.1,.38,0]}[s];
 sunSpots.forEach(m=>{m.material.opacity=L[10];m.material.color.set(s==='dusk'?'#ffb070':'#ffe2a8')});lampGlow.material.opacity=s==='day'?.18:.6;front.intensity=s==='day'?1.2:s==='dusk'?.9:.6;hemi.intensity=L[0];hemi.color.set(L[1]);sun.intensity=L[2];sun.color.set(L[3]);fill.intensity=L[4];lampL.intensity=L[5];roomL.intensity=L[6];deskL.intensity=L[7];renderer.toneMappingExposure=L[8];lampM.emissiveIntensity=s==='day'?.5:1.8;scene.environmentIntensity=L[9];mats.forEach(m=>{m.envMapIntensity=L[9]});}

/* ---------- samenvatting, lijst en muurscherm ---------- */
const badge=root.querySelector('.k-badge'),list=root.querySelector('.k-list'),feedEl=root.querySelector('.k-feed');
let events=[];
list.innerHTML=KEYS.map(k=>`<li data-k="${k}"><span class="tw">${avatar(k)}</span><span><b>${T[k].name}</b> <em>${ROLE[k]}</em><small></small></span></li>`).join('');
function summary(){const n=KEYS.filter(k=>C[k].mode==='work').length,{m}=nl(),x=wall.x;
 handH.rotation.z=-(m%720)/720*Math.PI*2;handM.rotation.z=-(m%60)/60*Math.PI*2;
 x.fillStyle='#0b1220';x.fillRect(0,0,768,300);x.textBaseline='alphabetic';x.fillStyle='#7f93b5';x.font='600 26px '+FONT;x.textAlign='left';x.fillText('MIJN AI-TEAM',36,58);x.textAlign='right';x.fillText(hhmm(m),732,58);
 x.textAlign='left';x.fillStyle='#fff';x.font='800 60px '+FONT;x.fillText(n?`${n} van 12 aan het werk`:'Iedereen stand-by',36,148);x.fillStyle='#9fb4d6';x.font='500 26px '+FONT;events.slice(-2).reverse().forEach((e,i)=>x.fillText(e,36,208+i*42));wall.t.needsUpdate=true;
 KEYS.forEach(k=>{const li=list.querySelector(`[data-k="${k}"]`),c=C[k];li.classList.toggle('on',c.mode==='work');li.classList.toggle('ask',c.mode==='ask');li.querySelector('small').textContent=c.mode==='work'?c.task:c.mode==='ask'?'Vraag voor Hielke':brk==='lunch'?'Lunchpauze':brk?'Vrijdagmiddagborrel':'Stand-by'});
 feedEl.innerHTML=events.slice(-4).reverse().map(e=>`<li>${e}</li>`).join('');
 const rows=KEYS.filter(k=>C[k].mode==='work').slice(0,3).map(k=>`<li><span class="tw">${avatar(k)}</span><span><b>${T[k].name}</b> is nu bezig: ${C[k].task.toLowerCase()}.</span></li>`).join('');
 window.KLIVE_ROWS=demo||baseSrc!=='live'?'':rows;window.dispatchEvent(new Event('klive'))}
function setBadge(){badge.dataset.s=demo?'demo':baseSrc;badge.hidden=!demo&&baseSrc!=='live';const{m}=nl();
 badge.querySelector('span').textContent=demo?'Voorbeeld':'Live · '+hhmm(m)}

/* ---------- simulatie: als het kantoor niet live staat, gebeurt er steeds iets ---------- */
const SOLO={sam:['leads','followup','onderzoek'],ada:['inbox','agenda','meeting'],otto:['offerte'],max:['social'],coco:['copy'],wes:['web'],zoe:['seo'],gijs:['design'],vera:['video'],abel:['audio'],rosa:['radio'],pim:['deck']};
const TEAMS=[{coco:'mail',ada:'mailklaar'},{vera:'video',abel:'audio',gijs:'design'},{wes:'web',zoe:'seo'},{max:'social',coco:'copy'},{sam:'leads',otto:'offerte'},{pim:'deck',gijs:'design'}];
const WANDER=[[11.9,1.25],[6.2,2.3],[3.4,3.4],[9.4,3.0],[7.8,3.3],[4.6,3.3]];
let sim=null;const rnd=a=>a[Math.floor(Math.random()*a.length)],done={};
function simTarget(){const t={};if(sim)Object.keys(sim.t).forEach(k=>t[k]={k:sim.t[k].k,grp:sim.t[k].grp});return t}
function simPush(o){base={target:simTarget()};if(!demo)apply(base.target,o||{})}
function simWander(idle){const pool=idle.filter(k=>k!=='otto'&&k!=='wes');if(!pool.length)return;const c=C[rnd(pool)];
 walk(c,rnd(WANDER),()=>{c.pose='stand';hold(c)});c.q.push({wait:8000},{fn:()=>{if(c.mode==='idle')goIdle(c)}});kick()}
function simEvent(){const t=Date.now(),idle=KEYS.filter(k=>!sim.t[k]&&C[k].mode==='idle'&&!C[k].q.length),busy=Object.keys(sim.t).filter(k=>sim.t[k].k!=='vraag'&&C[k].pose==='desk');
 const r=Math.random(),fl=founder!=='away';
 if(brk==='borrel'||(brk==='lunch'&&Math.random()<.3))return simWander(idle);
 /* er wordt vooral gewerkt: wie klaar is, pakt snel weer iets op */
 const cap=brk==='lunch'?7:11;
 if((r<.3||idle.length>12-cap)&&idle.length&&busy.length<cap){const k=rnd(idle);sim.t[k]={k:rnd(SOLO[k]),end:t+1.5e5+Math.random()*2.4e5};return simPush({fly:fl})}
 if(r<.5&&busy.length<cap-1){const ok=TEAMS.filter(m=>Object.keys(m).every(k=>idle.includes(k)));if(ok.length){const m=rnd(ok),g='s'+t;
  Object.keys(m).forEach(k=>sim.t[k]={k:m[k],grp:g,end:t+1.5e5+Math.random()*1.8e5});return simPush({fly:fl,meet:true})}}
 if(r<.8&&busy.length&&founder!=='away'){const k=rnd(busy);sim.t[k]={k:'vraag',back:sim.t[k],end:t+24000};return simPush()}
 simWander(idle)}
function simTick(){if(!sim||demo||document.hidden||!visible)return;const t=Date.now();let ch=false;
 Object.keys(sim.t).forEach(k=>{const o=sim.t[k];if(t<o.end)return;ch=true;if(o.k==='vraag')sim.t[k]={...o.back,end:t+4e4+Math.random()*5e4};else{(done[k]=done[k]||[]).unshift([Math.floor(t/1000),o.k]);delete sim.t[k]}});
 if(ch)simPush();
 if(t>sim.next){sim.next=t+30000+Math.random()*16000;simEvent()}}
function simStart(){if(sim)return;const t=Date.now();sim={t:{},next:t+26000};
 KEYS.slice().sort(()=>Math.random()-.5).slice(0,brk==='borrel'?0:brk==='lunch'?6:10).forEach(k=>sim.t[k]={k:rnd(SOLO[k]),end:t+9e4+Math.random()*2.4e5});sim.timer=setInterval(simTick,4000)}
function simStop(){if(!sim)return;clearInterval(sim.timer);sim=null}

/* ---------- live feed ---------- */
const FEEDS=['https://api.github.com/repos/LauraWillemijn/hielkeboersma/contents/status.json?ref=status','https://raw.githubusercontent.com/LauraWillemijn/hielkeboersma/status/status.json'];
async function load(){for(const u of FEEDS){try{const r=await fetch(u,{headers:u.includes('api.')?{Accept:'application/vnd.github.raw+json'}:{},cache:'no-store'});if(!r.ok)continue;const j=await r.json();if(j&&j.t)return j}catch(e){}}return null}
let first=true,pushed=null,hist={},cardKey=null;
try{const es=new EventSource('https://ntfy.sh/hb-kantoor-3a5815bd6ed10ab7/sse');
 es.onmessage=async e=>{try{const sha=(JSON.parse(e.data).message||'').trim();if(!/^[0-9a-f]{40}$/.test(sha))return;
  const r=await fetch(`https://raw.githubusercontent.com/LauraWillemijn/hielkeboersma/${sha}/status.json`);if(!r.ok)return;const j=await r.json();
  if(j&&j.t&&(!pushed||j.t>=pushed.t)){pushed=j;refresh(j)}}catch(x){}}}catch(x){}
const TOON=(QS.get('toon')||'').split(',').map(x=>x.split(':')).filter(x=>LABEL[x[0]]&&LABEL[x[0]][x[1]]);
async function refresh(given){
 if(TOON.length){const t={};TOON.forEach(([k,v])=>t[k]={k:v,grp:'toon'});base={target:t,f:1};demo=demo||'toon';setFounder(founderNow(1));apply(t);snap=false;setBadge();return}
 let j=given||await load();const now=Date.now()/1000;let target,f;
 if(pushed&&(!j||pushed.t>j.t))j=pushed;
 hist=(j&&j.h)||{};if(cardKey)showCard(cardKey);
 if(j&&j.until&&now<j.until+20&&now-j.t<200){simStop();baseSrc='live';target={};Object.keys(j.a||{}).forEach(k=>{if(LABEL[k]&&LABEL[k][j.a[k].k])target[k]={k:j.a[k].k,src:j.a[k].src,grp:j.a[k].src}});f=j.f;
  events=(j.ev||[]).filter(e=>LABEL[e[1]]&&LABEL[e[1]][e[2]]).map(e=>{const t=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'}).format(new Date(e[0]*1000));
   return e[2]==='vraag'?(e[3]?`${t} ${T[e[1]].name} loopt met een vraag naar Hielke`:`${t} ${T[e[1]].name} heeft antwoord en gaat verder`):`${t} ${T[e[1]].name} ${e[3]?'begint':'is klaar'}: ${LABEL[e[1]][e[2]].toLowerCase()}`})}
 else{baseSrc='sim';events=[];simStart();base={target:simTarget()};if(demo)return;
  setFounder(founderNow());apply(base.target,{meet:!first});snap=false;first=false;setBadge();return}
 base={target,f};if(demo)return;
 const tele=Object.values(target).some(t=>t.src==='telegram');
 setFounder(founderNow(tele?1:f));apply(target,{fly:!first&&tele,meet:!first});snap=false;first=false;setBadge()}

/* ---------- voorbeeldopdrachten ---------- */
const DEMOS={mail:{ask:'ada',say:'Stel een mail op',t:{coco:{k:'mail'},ada:{k:'mailklaar'}},end:'Coco schrijft de mail in mijn toon. Ada zet de mail klaar als concept. Versturen gebeurt pas na mijn ja.'},
 video:{ask:'vera',say:'Maak een video',t:{vera:{k:'video'},abel:{k:'audio'},gijs:{k:'design'}},end:'Gijs maakt het beeld, Abel de stem en muziek, Vera monteert. Drie specialisten, één opdracht.'},
 web:{ask:'wes',say:'Pas de website aan',t:{wes:{k:'web'},zoe:{k:'seo'}},end:'Wes past de pagina aan. Zoë controleert of Google en AI-zoekmachines de pagina goed kunnen lezen.'},
 idee:{ask:'max',say:'Werk een idee uit',t:{max:{k:'idee'},coco:{k:'copy'},pim:{k:'deck'}},end:'Max werkt het idee uit, Coco schrijft de tekst en Pim zet het in een presentatie.'}};
const say=root.querySelector('.k-say'),btns=[...root.querySelectorAll('.k-try button')];
function runDemo(id){const d=DEMOS[id];if(!d||demo)return;demo=id;btns.forEach(b=>{b.disabled=true;b.classList.toggle('act',b.dataset.demo===id)});setBadge();
 const names=Object.keys(d.t).map(k=>T[k].name),who=names.slice(0,-1).join(', ')+' en '+names.slice(-1);
 say.textContent=`Ik stuur via Telegram: "${d.say}."`;if(founder==='away')setFounder('online');
 const t={};Object.keys(d.t).forEach(k=>t[k]={...d.t[k],grp:'demo'});
 KEYS.forEach(k=>{if(!t[k]&&C[k].mode==='work')t[k]={k:Object.keys(LABEL[k]).find(x=>LABEL[k][x]===C[k].task),grp:C[k].grp}});
 apply(t,{fly:true,meet:true});
 setTimeout(()=>say.textContent=`${who} pakken de opdracht op en stemmen kort af.`,1700);
 setTimeout(()=>say.textContent=d.end,reduce?400:9500);
 setTimeout(()=>{say.textContent=`${T[d.ask].name} loopt naar mijn kantoor en vraagt of het zo goed is.`;goAsk(C[d.ask])},reduce?3000:15000);
 setTimeout(()=>{say.textContent=`Ik zeg ja. ${T[d.ask].name} gaat terug naar het bureau en rondt het werk af.`;goWork(C[d.ask],LABEL[d.ask][d.t[d.ask].k])},reduce?6000:23000);
 setTimeout(()=>{demo=null;btns.forEach(b=>{b.disabled=false;b.classList.remove('act')});say.textContent='Dit was een voorbeeld. Kies gerust een andere opdracht.';
  setFounder(founderNow(base.f));apply(base.target||{});setBadge()},reduce?9000:33000)}
btns.forEach(b=>b.addEventListener('click',()=>runDemo(b.dataset.demo)));

/* ---------- kaartje bij een klik ---------- */
const DESC={sam:'Zoekt drie keer per dag nieuwe leads en schrijft de eerste mail.',ada:'Houdt inbox en agenda bij en maakt een briefing voor elk gesprek.',otto:'Rekent prijzen uit binnen de grenzen die ik heb vastgelegd.',
 max:'Maakt social posts. Plaatsen gebeurt pas na mijn akkoord.',coco:'Schrijft in mijn stem, getraind op mijn eigen mails.',wes:'Bouwt en onderhoudt de websites, ook deze pagina.',zoe:'Zorgt dat we gevonden worden, ook in AI-zoekmachines.',
 gijs:'Maakt banners en beelden en bewaakt de huisstijl.',vera:'Monteert video, titels en animatie.',abel:'Maakt voice-over, muziek en geluidseffecten.',rosa:'Maakt het draaiboek voor mijn radioshow.',pim:'Bouwt mijn presentaties.',
 hielke:'Dat ben ik. Ik geef de opdrachten en keur alles goed voordat het de deur uit gaat.'};
const card=document.createElement('div');card.className='k-card';card.hidden=true;card.setAttribute('role','dialog');stage.appendChild(card);
const dayFmt=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}),
 timeFmt=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'}),
 dateFmt=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',day:'numeric',month:'short'});
function when(t){const d=new Date(t*1000),today=dayFmt.format(new Date()),yest=dayFmt.format(new Date(Date.now()-864e5)),x=dayFmt.format(d);
 return(x===today?'vandaag':x===yest?'gisteren':dateFmt.format(d))+' '+timeFmt.format(d)}
function seed(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
 return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,h|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function dayHist(k){if(!SOLO[k])return[];const{d,m}=nl(),now=Math.floor(Date.now()/1000),mid=Math.floor(now/60)*60-m*60,out=[];
 for(let n=0;n<7&&out.length<3;n++){const m0=mid-n*86400,wd=(d-n+7)%7,werk=wd>=1&&wd<=5,r=seed(k+dayFmt.format(new Date((m0+43200)*1000))),day=[];
  if(k==='sam'&&werk)day.push([478,'leads'],[733,'leads'],[846,'followup'],[913,'leads'],wd===5?[966,'week']:[996,'dag']);
  else if(k==='rosa'){if(wd>=1&&wd<=4)day.push([560+Math.floor(r()*70),'radio'])}
  else{const c=werk?1+Math.floor(r()*3):r()<.5?1:0;for(let i=0;i<c;i++)day.push([520+Math.floor(r()*520),SOLO[k][Math.floor(r()*SOLO[k].length)]])}
  day.forEach(([mm,x])=>{const t=m0+mm*60+Math.floor(r()*60);if(t<now-120)out.push([t,x])})}
 return out}
function showCard(k,scroll){const c=C[k];if(!c)return;cardKey=k;const me=k==='hielke';
 const h=[...(done[k]||[]),...(hist[k]||[]),...dayHist(k)].filter(e=>LABEL[k]&&LABEL[k][e[1]]).sort((x,y)=>y[0]-x[0]).slice(0,3);
 card.innerHTML=`<button type="button" class="k-x" aria-label="Sluiten">×</button>
 <div class="k-ch"><span class="tw">${me?'<img src="/ai/img/hielke-contact.webp" alt="" style="width:100%;height:100%;object-fit:cover">':avatar(k)}</span><span><b>${T[k].name}</b><em>${ROLE[k]}</em></span></div>
 <p>${DESC[k]}</p>
 <p class="k-now" data-on="${c.mode==='work'||(me&&founder!=='away')?1:0}"><u></u>${me?c.lab.querySelector('i').textContent:c.mode==='work'?'Nu bezig: '+c.task.toLowerCase():c.mode==='ask'?'Wacht op mijn antwoord':brk==='lunch'?'Nu aan de lunch':brk?'Nu op de vrijdagmiddagborrel':'Nu stand-by'}</p>
 ${me?'':`<h3>Laatste taken</h3>${h.length?'<ol>'+h.map(e=>`<li><span>${LABEL[k][e[1]]}</span><time>${when(e[0])}</time></li>`).join('')+'</ol>':'<p class="k-none">Nog niets afgerond.</p>'}`}`;
 v3.set(c.pos[0],1.5,c.pos[1]).project(cam);card.hidden=false;
 card.style.left=Math.min(78,Math.max(1,(v3.x*.5+.5)*100+2.5))+'%';card.style.top=Math.min(58,Math.max(2,(-v3.y*.5+.5)*100-14))+'%';
 if(scroll)stage.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});
 card.querySelector('.k-x').focus({preventScroll:true})}
function hideCard(){card.hidden=true;cardKey=null}
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2();
function pick(e){const r=cv.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(ptr,cam);
 const hit=ray.intersectObjects(ALL.map(k=>C[k].m.g).filter(g=>g.visible),true).find(h=>h.object.userData.k);return hit?hit.object.userData.k:null}
cv.addEventListener('click',e=>{const k=pick(e);if(k){e.stopPropagation();cardKey===k?hideCard():showCard(k)}});
let mv=0;cv.addEventListener('pointermove',e=>{const n=performance.now();if(n-mv<90)return;mv=n;cv.style.cursor=pick(e)?'pointer':''});
ALL.forEach(k=>C[k].lab.addEventListener('click',e=>{e.stopPropagation();cardKey===k?hideCard():showCard(k)}));
list.addEventListener('click',e=>{const li=e.target.closest('li');if(li){e.stopPropagation();showCard(li.dataset.k,true)}});
list.addEventListener('keydown',e=>{const li=e.target.closest('li');if(li&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showCard(li.dataset.k,true)}});
list.querySelectorAll('li').forEach(li=>{li.tabIndex=0;li.setAttribute('role','button')});
card.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('.k-x'))hideCard()});
document.addEventListener('click',()=>{if(cardKey)hideCard()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cardKey)hideCard()});

/* ---------- beweging per beeldje ---------- */
function anim(c,t,dt){const m=c.m,k=Math.min(1,dt*10),ph=t*8.2+c.ph,sit=c.pose==='desk'||c.pose==='sit';
 let d=c.face-m.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));m.g.rotation.y+=d*Math.min(1,dt*8);
 /* doelhoeken: heup, knie, bovenarm (naar voren, opzij), elleboog, hoofd */
 let by=Math.sin(t*1.5+c.ph)*.004,tN=0,tP=0,kN=0,kP=0,uN=[0,-.07],uP=[0,.07],eN=-.14,eP=-.14,hy=Math.sin(t*.5+c.ph)*.22,hx=0,lean=0;
 if(c.walk){const sn=Math.sin(ph),cs=Math.cos(ph);by=Math.abs(cs)*.022;tN=sn*.55;tP=-sn*.55;kN=Math.max(0,cs)*.95+.06;kP=Math.max(0,-cs)*.95+.06;uN=[-sn*.5,-.08];uP=[sn*.5,.08];eN=eP=-.5;hy=0;lean=.05}
 else if(sit){by=c.pose==='desk'?-.04:-.01;tN=tP=-1.5;kN=kP=1.45;hy=0;
  if(c.pose==='desk'&&c.work){lean=.07;uN=[-.65,-.1];uP=[-.65,.1];eN=-.95+Math.sin(t*16+c.ph)*.05;eP=-.95+Math.sin(t*16+c.ph+2.1)*.05;hy=Math.sin(t*.45+c.ph)>.25?-.75:0;
   switch(c.k){
    case'gijs':uP=[-.62+Math.sin(t*2.3)*.07,.42+Math.cos(t*3.1)*.11];eP=-.9;break;
    case'abel':uP=[-.6,.5+Math.sin(t*1.7)*.12];eP=-.86;hy=Math.sin(t*.45)>.2?-.75:.3;break;
    case'vera':uP=[-.6,.38+Math.sin(t*1.3)*.07];eP=-.9;break;
    case'otto':uP=[-.6,.5];eP=-.88+(Math.sin(t*9)>.2?.07:0);break;
    case'rosa':eN=eP=-.86;hx=Math.sin(t*7)*.035;hy=Math.sin(t*.6)*.22;break;
    case'hielke':if(founder==='onair'){eN=eP=-.86;hx=Math.sin(t*7)*.035;hy=Math.sin(t*.5)*.25}else{uP=[-.6,.4];eP=-.88+(Math.sin(t*6)>.4?.07:0)}break}}
  else{uN=[-.3,-.08];uP=[-.3,.08];eN=eP=-1.05;hy=Math.sin(t*.5+c.ph)*.3}}
 if(m.food.visible||m.beer.visible){const up=Math.sin(t*.9+c.ph)>.55;uP=[up?-.85:-.35,.02];eP=up?-2.05:-1.15}
 if(m.bat.visible&&ppOn){const sw=Math.sin(t*5.97+(c.k==='otto'?0:Math.PI));if(c.k==='wes'){uN=[-.6+sw*.45,-.15];eN=-1.1}else{uP=[-.6+sw*.45,.15];eP=-1.1}}
 m.body.position.y=lerp(m.body.position.y,by,k);m.spine.rotation.x=lerp(m.spine.rotation.x,lean,k);
 m.lN.th.rotation.x=lerp(m.lN.th.rotation.x,tN,k);m.lP.th.rotation.x=lerp(m.lP.th.rotation.x,tP,k);m.lN.kn.rotation.x=lerp(m.lN.kn.rotation.x,kN,k);m.lP.kn.rotation.x=lerp(m.lP.kn.rotation.x,kP,k);
 m.aN.up.rotation.x=lerp(m.aN.up.rotation.x,uN[0],k);m.aN.up.rotation.z=lerp(m.aN.up.rotation.z,uN[1],k);m.aP.up.rotation.x=lerp(m.aP.up.rotation.x,uP[0],k);m.aP.up.rotation.z=lerp(m.aP.up.rotation.z,uP[1],k);
 m.aN.el.rotation.x=lerp(m.aN.el.rotation.x,eN,k);m.aP.el.rotation.x=lerp(m.aP.el.rotation.x,eP,k);
 m.head.rotation.y=lerp(m.head.rotation.y,hy,Math.min(1,dt*4));m.head.rotation.x=lerp(m.head.rotation.x,hx-lean*.8,k);m.head.rotation.z=lerp(m.head.rotation.z,c.walk?0:Math.sin(t*.37+c.ph*2)*.07,Math.min(1,dt*3));m.spine.rotation.z=lerp(m.spine.rotation.z,c.walk?Math.sin(ph)*.05:sit?0:Math.sin(t*.6+c.ph)*.025,k);
 const bl=(t*.23+c.ph*.37)%1>.965;m.eyes.forEach(e=>{e.scale.y=bl?1.25:.001;e.visible=bl});
 labelAt(c)}
let scrT=0;
function loop(now){const dt=Math.min(.1,(now-last)/1000||0),t=now/1000;last=now;
 if(!reduce){cmx=lerp(cmx,mx,Math.min(1,dt*3));cmy=lerp(cmy,my,Math.min(1,dt*3));aim(Math.PI/4+cmx*.2+Math.sin(t*.13)*.018,.5236-cmy*.07)}
 step(dt);ALL.forEach(k=>anim(C[k],t,dt));
 if(now-scrT>110){scrT=now;[...ALL,'radio'].forEach(k=>{const d=D[k];if(!d)return;
  if(d.scr&&(d.on||d.last<0)){drawScreen(k,d.scr.x,t,d.on);d.scr.t.needsUpdate=true;d.last=1}
  if(k==='abel')d.fad.forEach((f,i)=>f.position.z=.45+(d.on?Math.sin(t*1.3+i*1.9)*.11:0));
  if(k==='radio')d.fad.forEach((f,i)=>f.material.emissiveIntensity=d.on?1.2+Math.sin(t*5+i*2)*.9:0);
  if(d.led)d.led.emissiveIntensity=d.on&&Math.floor(t*2)%2?2.5:0})}
 if(ppOn){const p=(t*.95)%2,u=p<1?p:2-p;ball.position.set(11.15+u*1.7,.86+Math.abs(Math.sin(u*Math.PI*2))*.3,2.3)}
 LINK.forEach(([a,b],i)=>{const A=DESK[a],Bd=DESK[b];for(let j=0;j<4;j++){const p=(t*.35+j/4)%1,dd=linkDots[i*4+j];if(dd)dd.position.set(lerp(A.x0+.3,Bd.x0+.3,p),1.62+Math.sin(p*Math.PI)*1.1,lerp(A.y0+.48,Bd.y0+.48,p))}});
 for(let i=FLY.length-1;i>=0;i--){const f=FLY[i],p=(now-f.t0)/1100;if(p<0)continue;
  if(p>=1){scene.remove(f.m);FLY.splice(i,1);f.done();continue}const e=p*p*(3-2*p);f.m.position.set(lerp(f.from[0],f.c.pos[0],e),lerp(f.from[1],1.5,e)+Math.sin(p*Math.PI)*2.2,lerp(f.from[2],f.c.pos[1],e))}
 renderer.render(scene,cam);
 if(visible&&!document.hidden)requestAnimationFrame(loop);else running=false}
/* portretten van de agents, voor de avatars elders op de site (alleen met ?portret=1) */
if(QS.has('portret'))window.KPORTRET=k=>{const c=C[k],m=c.m,pc=new THREE.OrthographicCamera(-.37,.37,.37,-.37,.1,30),keep={p:m.g.position.clone(),r:m.g.rotation.y,by:m.body.position.y,v:m.g.visible};
 m.g.position.set(-60,40,-60);m.g.rotation.y=.5;m.g.visible=true;m.body.position.y=0;m.spine.rotation.set(0,0,0);m.head.rotation.set(0,-.12,0);m.eyes.forEach(e=>e.visible=false);
 [m.aN,m.aP].forEach(a=>{a.up.rotation.set(0,0,0);a.el.rotation.set(0,0,0)});
 pc.position.set(-60+2.6,41.9,-60+4.2);pc.lookAt(-60,41.43,-60);pc.updateMatrixWorld(true);
 renderer.setSize(512,512,false);renderer.render(scene,pc);const u=cv.toDataURL('image/webp',.92);
 m.g.position.copy(keep.p);m.g.rotation.y=keep.r;m.body.position.y=keep.by;m.g.visible=keep.v;fit();return u};
function kick(){if(!running&&visible&&!document.hidden){running=true;last=performance.now();requestAnimationFrame(loop)}}

/* ---------- start ---------- */
ALL.forEach(k=>{const c=C[k];if(k==='hielke'){c.pos=DESK.hielke.seat.slice();c.placed=true;pose(c,'desk')}else{const[x,y,p,lx,ly]=IDLE[k];c.pos=[x,y];c.placed=true;c.mode='idle';c.idle=true;setLabel(c,'Stand-by','idle');pose(c,p,[lx,ly])}c.m.g.rotation.y=c.face});
drawSign('Kantine');drawAir(false);setSky();setFounder(founderNow());setBreak();summary();setBadge();renderer.render(scene,cam);
document.fonts&&document.fonts.ready.then(()=>{drawSign(brk==='borrel'?'Borrel!':'Kantine');drawAir(founder==='onair');summary()});
new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)kick()},{rootMargin:'160px'}).observe(stage);
document.addEventListener('visibilitychange',kick);
refresh();setInterval(()=>{if(!document.hidden)refresh()},120000);setInterval(()=>{setBreak();setSky();if(!demo){summary();setBadge()}},30000);
/* vangnet: niemand blijft hangen */
setInterval(()=>{if(!visible||document.hidden)return;if(running&&performance.now()-last>4000)running=false;
 KEYS.forEach(k=>{const c=C[k],sig=c.pos[0].toFixed(2)+c.pos[1].toFixed(2)+c.q.length;
  if(c.q.length){if(c._s===sig&&!(c.q[0].wait>0)){if(++c._n>=3){c.q=[];c.walk=false}}else{c._s=sig;c._n=0}}
  if(c.q.length)return;c._n=0;
  if(c.mode==='work'&&c.pose!=='desk')goWork(c,c.task);
  else if(c.mode==='ask'&&c.lab.dataset.kind==='go'){pose(c,'stand',C.hielke.pos);bubble(c,'q');setLabel(c,'Vraagt iets aan Hielke','ask')}
  else if(c.mode==='idle'){const[x,y,p,lx,ly]=idleSpot(c.k);if(Math.hypot(c.pos[0]-x,c.pos[1]-y)>.1||c.work)goIdle(c);else if(c.pose!==p){c.idle=true;pose(c,p,[lx,ly])}}});
 kick()},7000);
}
