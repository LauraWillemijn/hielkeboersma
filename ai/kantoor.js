/* Live kantoor: het AI-team aan het werk. Tekent de ruimte als SVG en volgt de statusfeed. */
(()=>{
const root=document.querySelector('.kantoor');if(!root||!window.avatar)return;
const T=window.TEAM;
T.hielke={name:'Hielke',role:'founder',bg:'#dce8fa',skin:'#f1c8a8',hair:'#3b2a20',hs:'short',shirt:'#3563a8',acc:[]};
const KEYS=['sam','ada','otto','max','coco','zoe','wes','gijs','vera','abel','rosa','pim'];
const ROLE={sam:'sales',ada:'assistent',otto:'offertes',max:'marketing',coco:'copy',wes:'websites',zoe:'SEO',gijs:'design',vera:'video',abel:'audio',rosa:'radio',pim:'presentaties',hielke:'founder'};
const LABEL={
 sam:{leads:'Leads zoeken',followup:'Follow-ups klaarzetten',dag:'Dagafsluiting maken',week:'Weekreview maken',mail:'Mails klaarzetten',onderzoek:'Onderzoek doen'},
 ada:{inbox:'Inbox bijwerken',agenda:'Agenda bijwerken',meeting:'Gesprek voorbereiden',mailklaar:'Mail klaarzetten',taak:'Opdracht uitvoeren'},
 otto:{offerte:'Offerte uitrekenen'},max:{social:'Social post maken',idee:'Idee uitwerken'},coco:{mail:'Mail schrijven',copy:'Tekst schrijven'},
 wes:{web:'Website aanpassen'},zoe:{seo:'Vindbaarheid verbeteren'},gijs:{design:'Beeld ontwerpen'},vera:{video:'Video maken'},
 abel:{audio:'Stem en geluid maken'},rosa:{radio:'Draaiboek maken'},pim:{deck:'Presentatie bouwen'}};
Object.values(LABEL).forEach(o=>o.vraag='Vraag voor Hielke');
const ICON={sales:'M4 17l5-5 4 3 7-8M15 7h5v5',assistent:'M4 6h16v13H4zM4 10h16M8 4v4M16 4v4',offertes:'M15 6a6 6 0 100 12M5 10h8M5 14h8',marketing:'M4 10v4l3 1 9 4V5L7 9zM19 9a4 4 0 010 6',copy:'M5 6h14M5 10h14M5 14h9M5 18h6',websites:'M9 8l-4 4 4 4M15 8l4 4-4 4',SEO:'M11 5a6 6 0 100 12 6 6 0 000-12M16 16l4 4',design:'M12 4l8 14H4zM12 13a2 2 0 100 .1',video:'M5 5h14v14H5zM10 9l5 3-5 3z',audio:'M5 10v4M9 7v10M13 4v16M17 8v8M21 11v2',radio:'M12 4a3 3 0 00-3 3v4a3 3 0 006 0V7a3 3 0 00-3-3M6 11a6 6 0 0012 0M12 17v3',presentaties:'M4 5h16v10H4zM12 15v4M8 20h8'};

/* ---------- projectie ---------- */
const A=56,B=28,OX=752,OY=214,W=1560,H=1000,WALL=190;
const P=(x,y,z=0)=>[OX+(x-y)*A,OY+(x+y)*B-z];
const pt=p=>{const q=P(...p);return q[0].toFixed(1)+','+q[1].toFixed(1)};
const poly=(pts,fill,extra='')=>`<polygon points="${pts.map(pt).join(' ')}" fill="${fill}" ${extra}/>`;
function box(x,y,w,d,h,c,z=0){
 return poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],c.l)
  +poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],c.r)
  +poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c.t);
}
const shade=(h,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
const WOOD={t:'#f1e9dc',l:'#cfc4b1',r:'#b5a994'},DARK={t:'#33466a',l:'#22314d',r:'#1a2740'};
const disc=(x,y,z,r,top,side,th=7)=>{const[cx,cy]=P(x,y,z),rx=r*A*1.414,ry=r*B*1.414;
 return `<path d="M${cx-rx} ${cy}v${th}a${rx} ${ry} 0 00${2*rx} 0v${-th}z" fill="${side}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${top}"/>`};

/* ---------- indeling ---------- */
const HALL=5.0,COLS=[5.2,7.9,10.6],ROWS=[6.0,7.9,9.8,11.7];
const DESK={};KEYS.forEach((k,i)=>{const x0=COLS[i%3],y0=ROWS[Math.floor(i/3)];
 DESK[k]={x0,y0,seat:[x0+1,y0-.55],gap:i%3===0?x0-.4:x0-.35}});
DESK.hielke={x0:1.2,y0:8.55,seat:[2.2,8.0]};
const RADIO={x0:1.2,y0:11.6,seat:[2.2,11.05]};
const MEET=[[1.25,2.4],[3.15,2.4],[2.2,3.3],[2.2,1.5]];
const IDLE={ /* [x,y,houding] */
 rosa:[10.55,2.3,'sit'],vera:[12.65,2.3,'sit'],max:[11.0,1.15,'stand'],abel:[12.9,1.15,'stand'],
 otto:[10.25,4.0,'pp'],wes:[13.55,4.0,'pp'],sam:[5.6,2.0,'stand'],ada:[6.9,2.3,'stand'],
 coco:[1.55,4.95,'sit'],zoe:[1.55,6.05,'sit'],gijs:[7.85,3.5,'stand'],pim:[9.2,3.5,'stand']};

/* ---------- ruimte ---------- */
let room='',objs=[];
const add=(d,html,cls='')=>objs.push({d,html:`<g class="${cls}">${html}</g>`});
/* sokkel: het kantoor staat als maquette op een lichtgevende plaat */
room+=`<ellipse cx="${OX+30}" cy="${OY+13.5*B+70}" rx="900" ry="360" fill="url(#k-halo)"/>`;
room+=poly([[0,13,0],[14,13,0],[14,13,-26],[0,13,-26]],'#101a2c')+poly([[14,0,0],[14,13,0],[14,13,-26],[14,0,-26]],'#0a1220');
room+=`<path class="k-neon k-under" d="M${pt([0,13,-26])}L${pt([14,13,-26])}L${pt([14,0,-26])}" fill="none" stroke="#7c5cff" stroke-width="3"/>`;
room+=poly([[0,0],[14,0],[14,13],[0,13]],'#1c2a42');
for(let i=1;i<14;i++)room+=`<path d="M${pt([i,0])}L${pt([i,13])}" stroke="rgba(255,255,255,.03)"/>`;
for(let j=1;j<13;j++)room+=`<path d="M${pt([0,j])}L${pt([14,j])}" stroke="rgba(255,255,255,.03)"/>`;
/* vloer: hout in de kantine, een kleed per zone */
room+=poly([[9.55,0],[14,0],[14,4.85],[9.55,4.85]],'#6a4636');
for(let i=1;i<9;i++)room+=`<path d="M${pt([9.55,i*.54])}L${pt([14,i*.54])}" stroke="rgba(0,0,0,.2)" stroke-width="1.3"/>`;
for(let i=0;i<24;i++){const x=9.7+(i*1.37%4.1),y=Math.floor(i*.37%1*9)*.54;room+=`<path d="M${pt([x,y])}L${pt([x,Math.min(4.85,y+.54)])}" stroke="rgba(0,0,0,.16)"/>`}
room+=poly([[4.75,5.3],[13.3,5.3],[13.3,12.95],[4.75,12.95]],'#1f3358','stroke="#33558f" stroke-width="2"');
room+=poly([[.5,4.15],[3.15,4.15],[3.15,6.9],[.5,6.9]],'#c58f35')+poly([[.72,4.37],[2.93,4.37],[2.93,6.68],[.72,6.68]],'none','stroke="#f0c874" stroke-width="2"');
room+=poly([[.35,7],[4,7],[4,9.7],[.35,9.7]],'#1d4b55')+poly([[.9,7.5],[3.5,7.5],[3.5,9.3],[.9,9.3]],'#27646c');
room+=poly([[.35,10],[4,10],[4,12.8],[.35,12.8]],'#3a2036','class="k-studiofloor"');
{const[cx,cy]=P(2.2,2.4);room+=`<ellipse cx="${cx}" cy="${cy}" rx="158" ry="79" fill="#c93f76"/><ellipse cx="${cx}" cy="${cy}" rx="128" ry="64" fill="#26375e"/><ellipse cx="${cx}" cy="${cy}" rx="96" ry="48" fill="none" stroke="#f08db2" stroke-width="2"/>`}
{const[cx,cy]=P(8.6,8.9);room+=`<ellipse cx="${cx}" cy="${cy}" rx="520" ry="250" fill="url(#k-pool)"/>`}
[[11.6,2.4,190],[1.7,5.5,150],[2.2,2.4,150],[2.2,8.4,130]].forEach(([x,y,r])=>{const[cx,cy]=P(x,y);room+=`<ellipse class="k-lampglow" cx="${cx}" cy="${cy}" rx="${r}" ry="${r/2}" fill="url(#k-warm)"/>`});
/* discolicht voor de borrel en de stofzuigrobot */
[[10.6,1.6,'#ff4d9d'],[12.6,2.9,'#5cc8ff'],[11.2,3.9,'#ffd75e'],[13.2,1.3,'#7c5cff']].forEach(([x,y,c],i)=>{const[cx,cy]=P(x,y);room+=`<ellipse class="k-disco" style="--i:${i}" cx="${cx}" cy="${cy}" rx="74" ry="37" fill="${c}"/>`});
{const a=P(5,5.28),b=P(13.3,5.28);room+=`<g class="k-robo" style="--bx:${(b[0]-a[0]).toFixed(0)}px;--by:${(b[1]-a[1]).toFixed(0)}px"><ellipse cx="${a[0]}" cy="${a[1]+3}" rx="21" ry="10.5" fill="rgba(0,0,0,.35)"/><ellipse cx="${a[0]}" cy="${a[1]}" rx="20" ry="10" fill="#dfe6f1"/><ellipse cx="${a[0]}" cy="${a[1]-1}" rx="11" ry="5.5" fill="#2a3a56"/><circle class="k-led" cx="${a[0]+12}" cy="${a[1]+3}" r="2.2" fill="#35d07f"/></g>`}
/* muren: paars bij de overlegtafel, terracotta in de kantine */
room+=poly([[0,0,0],[14,0,0],[14,0,WALL],[0,0,WALL]],'url(#k-wr)')+poly([[0,0,0],[0,13,0],[0,13,WALL],[0,0,WALL]],'url(#k-wl)');
room+=poly([[0,0,0],[4.05,0,0],[4.05,0,WALL],[0,0,WALL]],'#3b2c6b')+poly([[9.55,0,0],[14,0,0],[14,0,WALL],[9.55,0,WALL]],'#8a4b36');
room+=poly([[0,0,0],[14,0,0],[14,0,WALL],[0,0,WALL]],'url(#k-shade)');
room+=`<path d="M${pt([0,13,WALL])}L${pt([0,0,WALL])}L${pt([14,0,WALL])}" fill="none" stroke="#4a66a0" stroke-width="2.5"/>`;
room+=`<path class="k-neon" d="M${pt([0,13,3])}L${pt([0,0,3])}L${pt([14,0,3])}" fill="none" stroke="#2563ff" stroke-width="3"/>`;
/* lichtslinger langs de muren */
{const col=['#ff5a7a','#ffb86b','#5cc8ff','#b79cff','#58e39b'];let n=0;
 const bulb=(x,y)=>{const sag=Math.sin(((x+y)*2%1)*Math.PI)*9,[cx,cy]=P(x,y,WALL-16-sag);room+=`<circle class="k-bulb" style="--i:${n%7}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.2" fill="${col[n++%5]}"/>`};
 for(let y=12.75;y>0;y-=.5)bulb(0,y);for(let x=.25;x<14;x+=.5)bulb(x,0)}
/* rechtermuur: scherm en kantine */
room+=`<g transform="matrix(1 .5 0 1 ${OX} ${OY})">
 <rect x="236" y="-176" width="292" height="118" rx="8" fill="#0b1220" stroke="#2f4a7a" stroke-width="2"/>
 <text x="254" y="-150" class="k-w1">MIJN AI-TEAM</text><text x="510" y="-150" class="k-w1" text-anchor="end" id="k-clock"></text>
 <text x="254" y="-116" class="k-w2" id="k-count">12 collega's</text>
 <text x="254" y="-92" class="k-w3" id="k-f0"></text><text x="254" y="-74" class="k-w3" id="k-f1"></text>
 <g class="k-sign"><text x="590" y="-128" class="k-neont k-nk">Kantine</text><text x="590" y="-128" class="k-neont k-nb">Borrel!</text>
 <path d="M700 -150h30v14a12 12 0 01-12 12h-6a12 12 0 01-12-12zM730 -146h6a6 6 0 010 12h-6M708 -158v-8M716 -158v-8M724 -158v-8" fill="none" stroke="#ffb86b" stroke-width="3" stroke-linecap="round"/></g>
 <g class="k-sign"><circle cx="124" cy="-118" r="34" fill="none" stroke="#5cc8ff" stroke-width="2.5"/><circle cx="124" cy="-118" r="13" fill="#5cc8ff"/>
 <circle cx="124" cy="-152" r="5" fill="#5cc8ff"/><circle cx="158" cy="-118" r="4" fill="#fff"/><circle cx="100" cy="-94" r="6" fill="#2563ff"/><circle cx="92" cy="-130" r="3.5" fill="#fff"/></g>
 <path d="M556 -84h214" stroke="#3a2118" stroke-width="5" stroke-linecap="round"/>
 ${[['#58e39b',14],['#ffd75e',20],['#5cc8ff',16],['#ff8fb1',22],['#f1e9dc',15],['#b79cff',19],['#ffb86b',13],['#58e39b',21],['#5cc8ff',15],['#ffd75e',18]].map(([c,h],i)=>`<rect x="${566+i*20}" y="${-87-h}" width="11" height="${h}" rx="3" fill="${c}"/>`).join('')}
</g>`;
/* linkermuur: ramen met uitzicht op de stad, klok en on air */
const win=(x,w)=>{let s=`<rect class="k-sky" x="${x}" y="-168" width="${w}" height="112" rx="6"/><circle class="k-sun" cx="${x+w*.7}" cy="-140" r="10"/>`;
 for(let i=0;i<6;i++)s+=`<circle class="k-star" style="--i:${i}" cx="${x+10+(i*37%(w-20))}" cy="${-160+(i*23%40)}" r="1.4"/>`;
 let bx=x+3;[30,44,26,52,34,40,28].forEach((h,i)=>{const bw=[18,24,16,22,20,26,18][i];if(bx+bw>x+w-3)return;
  s+=`<rect class="k-bld" x="${bx}" y="${-56-h}" width="${bw}" height="${h}"/>`;
  for(let r=0;r<Math.floor(h/11);r++)for(let c=0;c<2;c++)if((i+r+c)%3)s+=`<rect class="k-lit" x="${bx+4+c*8}" y="${-56-h+5+r*11}" width="4" height="5"/>`;bx+=bw+1});
 return s+`<rect x="${x}" y="-168" width="${w}" height="112" rx="6" fill="none" stroke="#141f33" stroke-width="5"/><path d="M${x+w/2} -168v112M${x} -112h${w}" stroke="#141f33" stroke-width="3"/>`};
room+=`<g transform="matrix(1 -.5 0 1 ${OX} ${OY})">
 ${win(-240,170)}${win(-530,130)}
 <g transform="translate(-36 -128)"><circle r="21" fill="#f5f7fb" stroke="#101926" stroke-width="4"/><path id="k-uur" d="M0 0V-10" stroke="#101926" stroke-width="3.4" stroke-linecap="round"/><path id="k-min" d="M0 0V-15" stroke="#101926" stroke-width="2.2" stroke-linecap="round"/><circle r="2.4" fill="#ff5a5a"/></g>
 ${[0,1,2,3,4,5].map(i=>`<rect x="${-698+(i%3)*44}" y="${-124+Math.floor(i/3)*34}" width="40" height="30" rx="4" fill="${i%2?'#4a2d52':'#352040'}"/>`).join('')}
 <g id="k-onair"><rect x="-700" y="-172" width="130" height="38" rx="8" fill="#12090c" stroke="#5a2630" stroke-width="2"/><text x="-635" y="-146" text-anchor="middle" class="k-onairt">ON AIR</text></g>
</g>`;
/* planten in gekleurde potten */
const plant=(x,y,s=1,pot='#e9e2d6')=>{const[cx,cy]=P(x,y,26);return box(x-.17,y-.17,.34,.34,26,{t:pot,l:shade(pot,.78),r:shade(pot,.6)})+
 `<g class="k-plant"><ellipse cx="${cx-13*s}" cy="${cy-30*s}" rx="${13*s}" ry="${25*s}" fill="#2a7a57" transform="rotate(-26 ${cx} ${cy})"/><ellipse cx="${cx+14*s}" cy="${cy-28*s}" rx="${12*s}" ry="${23*s}" fill="#37966d" transform="rotate(24 ${cx} ${cy})"/><ellipse cx="${cx}" cy="${cy-41*s}" rx="${11*s}" ry="${29*s}" fill="#43b07d"/><path d="M${cx} ${cy-14*s}V${cy-64*s}" stroke="#2a7a57" stroke-width="1.6"/></g>`};
[[3.85,.5,1.25,'#e07a4d'],[13.5,5.4,1,'#f2c14e'],[3.5,6.2,1.1,'#2fb3a8'],[13.4,12.4,1.25,'#e07a4d'],[4.45,12.75,1,'#b79cff'],[9.28,.42,.9,'#f2c14e']].forEach(([x,y,s,c])=>add(x+y,plant(x,y,s,c)));
/* het brein: de server waar alle agents op draaien */
{const x=.38,y=.32,w=.62,d=.58,h=120;let s=box(x,y,w,d,h,{t:'#2a3654',l:'#151e31',r:'#0f1727'});
 for(let r=0;r<6;r++)for(let c=0;c<4;c++){const q=P(x+.09+c*.13,y+d,14+r*17);s+=`<rect class="k-srv" style="--i:${(r*3+c*5)%8}" x="${(q[0]-3).toFixed(1)}" y="${(q[1]-5).toFixed(1)}" width="6.5" height="3.4" rx="1.2" fill="${['#58e39b','#5cc8ff','#ffd75e','#58e39b'][c]}"/>`}
 const t=P(x+w/2,y+d/2,h);s+=`<ellipse class="k-ring" cx="${t[0]}" cy="${t[1]}" rx="24" ry="12" fill="none" stroke="#5cc8ff" stroke-width="2.5"/><ellipse cx="${t[0]}" cy="${t[1]}" rx="9" ry="4.5" fill="#5cc8ff"/>`;
 add(x+w/2+y+d/2,s,'k-brain')}
/* dressoir onder het scherm */
[0,1,2,3].forEach(i=>{const x=4.6+i*1.1;let s=box(x,.06,1.1,.5,40,{t:'#eadfce',l:'#c9b99e',r:'#a8987f'});
 const a=P(x+.08,.56,6),b=P(x+1.02,.56,6);s+=`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}V${b[1]-28}L${a[0]} ${a[1]-28}Z" fill="${['#e0457a','#2563ff','#f2c14e','#2fb3a8'][i]}" opacity=".92"/>`;
 if(i===0)s+=box(x+.2,.15,.5,.3,7,{t:'#ff8fb1',l:'#d96c90',r:'#b85677'},40)+box(x+.25,.17,.42,.27,6,{t:'#8fc7ff',l:'#6aa3dc',r:'#4f87be'},47);
 if(i===1){const q=P(x+.55,.3,40);s+=`<path d="M${q[0]-7} ${q[1]-22}h14v6a7 7 0 01-14 0zM${q[0]} ${q[1]-9}v7M${q[0]-6} ${q[1]-1}h12" fill="#ffd75e" stroke="#ffd75e" stroke-width="2.5" stroke-linecap="round"/>`}
 if(i===3){const q=P(x+.5,.44,53);s+=box(x+.3,.14,.4,.3,26,{t:'#2a3654',l:'#151e31',r:'#0f1727'},40)+`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#0c1422" stroke="#5cc8ff" stroke-width="1.5"/>`}
 add(x+.55+.31,s)});
/* flip-over naast de overlegtafel */
{const o=P(3.3,1.05,0);add(4.5,`<path d="M${pt([3.36,1.05,0])}L${pt([3.5,1.05,118])}M${pt([4.14,1.05,0])}L${pt([4.0,1.05,118])}" stroke="#8793a8" stroke-width="3" stroke-linecap="round"/>
 <g transform="matrix(1 .5 0 1 ${o[0]} ${o[1]})"><rect x="3" y="-122" width="42" height="72" rx="3" fill="#fbfcfe" stroke="#c9d2e0" stroke-width="2"/>
 <rect x="8" y="-116" width="13" height="13" fill="#ffd75e"/><rect x="25" y="-114" width="13" height="13" fill="#ff8fb1"/><rect x="9" y="-98" width="13" height="13" fill="#8fe3b0"/><rect x="26" y="-96" width="13" height="13" fill="#8fc7ff"/>
 <path d="M9 -76h28M9 -69h20M9 -62h25" stroke="#2563ff" stroke-width="2.2" stroke-linecap="round"/></g>`)}
/* koelkast met blikjes en stoom uit de koffiemachine */
{const x=13.36,y=.08;let s=box(x,y,.56,.6,114,{t:'#e6edf6',l:'#c6d2e2',r:'#a3b3c8'});
 const a=P(x+.06,y+.6,10),b=P(x+.5,y+.6,10);s+=`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}V${b[1]-94}L${a[0]} ${a[1]-94}Z" fill="#c9efff"/>`;
 for(let r=0;r<4;r++)for(let c=0;c<3;c++){const q=P(x+.14+c*.14,y+.6,20+r*22);s+=`<rect x="${(q[0]-3.5).toFixed(1)}" y="${(q[1]-9).toFixed(1)}" width="7" height="10" rx="2" fill="${['#ff5a7a','#58e39b','#ffb86b','#5cc8ff','#b79cff'][(r+c*2)%5]}"/>`}
 add(14.3,s)}
{const q=P(10.75,.38,78);add(11.3,`<path class="k-steam" d="M${q[0]-4} ${q[1]}q-4 -7 0 -13t0 -13"/><path class="k-steam s2" d="M${q[0]+5} ${q[1]}q4 -7 0 -13t0 -13"/>`)}
/* kussens, bijzettafel en lamp in de lounge */
add(6.61,box(.7,4.55,.42,.5,12,{t:'#2fb3a8',l:'#238c83',r:'#1c7069'},22)+box(.7,6.0,.42,.5,12,{t:'#e0457a',l:'#b83362',r:'#952750'},22));
{const q=P(.72,3.85,0);add(4.4,box(.5,3.65,.45,.4,30,{t:'#eadfce',l:'#c9b99e',r:'#a8987f'})+`<path d="M${q[0]} ${q[1]-30}V${q[1]-96}" stroke="#8793a8" stroke-width="3"/><ellipse class="k-lampglow" cx="${q[0]}" cy="${q[1]-92}" rx="44" ry="24" fill="url(#k-warm)"/><path d="M${q[0]-17} ${q[1]-92}l7 -22h20l7 22z" fill="#ffcf8a"/>`)}
/* boekenkast in het kantoor van de founder */
{const x=.4,y=7.12,w=.34,d=1.5;let s=box(x,y,w,d,100,{t:'#d9c7a8',l:'#b9a583',r:'#9a8868'});
 for(let r=0;r<3;r++)for(let j=0;j<8;j++){const yy=y+.1+j*.165,z=8+r*31,hh=18+((j*7+r*5)%3)*4;
  s+=poly([[x+w,yy,z],[x+w,yy+.12,z],[x+w,yy+.12,z+hh],[x+w,yy,z+hh]],['#e0457a','#2563ff','#f2c14e','#2fb3a8','#b79cff','#ff8f4d','#f5f7fb'][(j+r*3)%7])}
 add(8.79,s)}
/* bovenlaag: schemer, hanglampen en de discobal */
let over=poly([[0,13,-26],[0,13,WALL],[0,0,WALL],[14,0,WALL],[14,0,-26],[14,13,-26]],'#040814','class="k-dim"');
const pendant=(x,y,z,c)=>{const[a,b]=P(x,y,z);return `<path d="M${a} ${b-150}V${b-16}" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/><ellipse class="k-lampglow" cx="${a}" cy="${b+6}" rx="46" ry="26" fill="url(#k-warm)"/><path d="M${a-20} ${b}q20 -34 40 0z" fill="${c}"/><ellipse cx="${a}" cy="${b}" rx="20" ry="5" fill="#fff3d6"/>`};
over+=pendant(11.6,2.3,208,'#ffb86b')+pendant(2.2,2.4,206,'#ff8fb1')+pendant(1.5,5.6,204,'#f2c14e');
{const[a,b]=P(12.2,1.6,232);over+=`<g class="k-party"><path d="M${a} ${b-130}V${b-18}" stroke="rgba(255,255,255,.3)" stroke-width="1.5"/><circle cx="${a}" cy="${b}" r="18" fill="#dfe7f5"/><path class="k-ballspin" d="M${a-18} ${b}h36M${a-15} ${b-9}h30M${a-15} ${b+9}h30M${a} ${b-18}v36M${a-9} ${b-15}v30M${a+9} ${b-15}v30" stroke="#8fa3c4" stroke-width="1.4"/><circle cx="${a-6}" cy="${b-6}" r="4" fill="#fff"/>
 ${['♪','♫','♪'].map((n,i)=>`<text class="k-mnote" style="--i:${i}" x="${a-150+i*70}" y="${b+150}" fill="${['#ff8fb1','#ffd75e','#5cc8ff'][i]}">${n}</text>`).join('')}</g>`}
/* overlegtafel */
add(4.6,disc(2.2,2.4,34,.72,'#f1e9dc','#b5a994')+`<rect x="${P(2.2,2.4)[0]-6}" y="${P(2.2,2.4,30)[1]}" width="12" height="30" fill="#1a2740"/>`);
/* kantine */
[0,1,2].forEach(i=>add(10.8+i+.38,box(10.3+i,.06,1,.64,44,DARK)+(i===0?box(10.5,.15,.5,.4,30,{t:'#0f1826',l:'#131d2e',r:'#0c1422'},44)+`<circle cx="${P(10.75,.55,62)[0]}" cy="${P(10.75,.55,62)[1]}" r="3" fill="#5cc8ff" class="k-led"/>`:'')
 +(i===2?`<circle cx="${P(12.7,.4,47)[0]}" cy="${P(12.7,.4,47)[1]}" r="6" fill="#f1e9dc"/><circle cx="${P(13,.35,47)[0]}" cy="${P(13,.35,47)[1]}" r="6" fill="#ffb86b"/>`:'')));
add(12.0,disc(8.52,3.5,46,.36,'#f1e9dc','#b5a994',5)+`<rect x="${P(8.52,3.5)[0]-4}" y="${P(8.52,3.5,42)[1]}" width="8" height="42" fill="#1a2740"/><circle cx="${P(8.42,3.45,49)[0]}" cy="${P(8.42,3.45,49)[1]}" r="4.5" fill="#fff"/><circle cx="${P(8.66,3.56,49)[0]}" cy="${P(8.66,3.56,49)[1]}" r="4.5" fill="#ffb86b"/>`);
add(13.92,disc(11.6,2.3,30,.58,'#f1e9dc','#b5a994')+`<circle cx="${P(11.45,2.25,33)[0]}" cy="${P(11.45,2.25,33)[1]}" r="5" fill="#fff"/><circle cx="${P(11.8,2.4,33)[0]}" cy="${P(11.8,2.4,33)[1]}" r="5" fill="#ffb86b"/>`);
{const a=P(10.9,4,58),b=P(12.9,4,58);
 add(15.9,box(10.8,3.45,2.2,1.1,5,{t:'#2b54a8',l:'#1f3f80',r:'#1a356c'},30)+box(11.0,3.6,.1,.1,30,DARK)+box(12.7,4.3,.1,.1,30,DARK)
 +`<path d="M${pt([10.8,4,35.5])}L${pt([13,4,35.5])}" stroke="rgba(255,255,255,.7)" stroke-width="1.5"/>`
 +poly([[11.9,3.45,35],[11.9,4.55,35],[11.9,4.55,47],[11.9,3.45,47]],'rgba(255,255,255,.35)','stroke="rgba(255,255,255,.7)"')
 +`<g class="k-ball" style="--bx:${(b[0]-a[0]).toFixed(1)}px;--by:${(b[1]-a[1]).toFixed(1)}px"><circle cx="${a[0]}" cy="${a[1]}" r="5" fill="#ffb86b"/></g>`,'k-pp');}
/* bank */
add(6.6,box(.35,4.4,.3,2.2,46,{t:'#a5644b',l:'#7d4937',r:'#6c3f30'})+box(.65,4.4,.75,2.2,22,{t:'#b7735a',l:'#8a513d',r:'#774535'}));
/* glazen kantoor van de founder */
const GL='stroke="rgba(126,196,255,.42)" stroke-width="1.5"',glass=(pts,d,f='rgba(126,196,255,.07)')=>add(d,poly(pts,f,GL));
glass([[.35,7,0],[4,7,0],[4,7,150],[.35,7,150]],8.0);
glass([[.35,10,0],[4,10,0],[4,10,150],[.35,10,150]],12.9);
add(13.0,poly([[4,7,0],[4,7.55,0],[4,7.55,150],[4,7,150]],'rgba(126,196,255,.07)',GL)+poly([[4,8.6,0],[4,10,0],[4,10,150],[4,8.6,150]],'rgba(126,196,255,.07)',GL));
add(15.6,poly([[4,10,0],[4,10.6,0],[4,10.6,150],[4,10,150]],'rgba(126,196,255,.07)',GL)+poly([[4,11.6,0],[4,12.8,0],[4,12.8,150],[4,11.6,150]],'rgba(126,196,255,.07)',GL));
/* radiostudio: tafel met mengpaneel en microfoon */
{const{x0,y0}=RADIO,z=38,sk='#f2cdae',m1=P(x0+.35,y0+.2,z),m2=P(x0+.5,y0-.05,z+50),m3=P(x0+.74,y0-.22,z+34),h1=P(x0+.86,y0+.14,z+9),h2=P(x0+1.2,y0+.14,z+9);
 add(x0+.5+y0+.47,box(x0+.06,y0+.1,.1,.75,32,DARK)+box(x0,y0,1,.95,6,WOOD,32),'kd kd-radio');
 add(x0+1.5+y0+.47,box(x0+1.42,y0+.06,.5,.83,32,DARK)+box(x0+1,y0,1,.95,6,WOOD,32)
  +box(x0+.55,y0+.3,1.0,.5,6,{t:'#1b2638',l:'#111a29',r:'#0c1422'},z)
  +[0,1,2,3,4].map(i=>{const q=P(x0+.68+i*.18,y0+.42+(i%2)*.16,z+7);return`<circle class="k-fader" style="--i:${i}" cx="${q[0]}" cy="${q[1]}" r="3.2"/>`}).join('')
  +`<circle class="k-hand" cx="${h1[0]}" cy="${h1[1]}" r="6" fill="${sk}"/><circle class="k-hand h2" cx="${h2[0]}" cy="${h2[1]}" r="6" fill="${sk}"/>`
  +`<path d="M${m1[0]} ${m1[1]}L${m2[0]} ${m2[1]}L${m3[0]} ${m3[1]}" fill="none" stroke="#0f1826" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><rect x="${m3[0]-6}" y="${m3[1]-8}" width="12" height="20" rx="6" fill="#0f1826" stroke="#5a6b88" stroke-width="1.5"/>`,'kd kd-radio');}
/* bureaus: laptop, een scherm met bewegend beeld per vak, mok en papieren */
const SCR={sam:'chart',ada:'lines',otto:'chart',max:'canvas',coco:'lines',zoe:'chart',wes:'code',gijs:'canvas',vera:'time',abel:'wave',rosa:'wave',pim:'slides',hielke:'lines'};
const POP={sam:'@',ada:'✓',otto:'€',max:'#',coco:'Aa',zoe:'%',wes:'</>',gijs:'◆',vera:'►',abel:'♪',rosa:'♫',pim:'■'};
function screen(type){const c=['#5cc8ff','#ff8fb1','#8fe3b0','#ffd75e','#b79cff'];
 if(type==='chart')return [14,25,19,34].map((h,i)=>`<rect class="k-bar" style="--i:${i}" x="${5+i*9.5}" y="${-6-h}" width="6.5" height="${h}" rx="1.5" fill="${c[i]}"/>`).join('')+'<path d="M4 -47h36" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/>';
 if(type==='lines')return [30,22,33,17,26].map((w,i)=>`<rect class="k-ln" style="--i:${i}" x="5" y="${-47+i*8.5}" width="${w}" height="3.6" rx="1.8" fill="${i?'#dbe7ff':c[0]}"/>`).join('');
 if(type==='code')return [[4,18,0],[9,24,1],[9,15,2],[14,20,3],[9,12,4],[4,10,0]].map(([x,w,k],i)=>`<rect class="k-ln" style="--i:${i}" x="${x}" y="${-48+i*7.5}" width="${w}" height="3.2" rx="1.6" fill="${c[k]}"/>`).join('');
 if(type==='time')return [0,1,2].map(i=>`<rect x="4" y="${-44+i*12}" width="36" height="8" rx="2" fill="rgba(255,255,255,.12)"/><rect x="${6+i*7}" y="${-44+i*12}" width="${16+i*4}" height="8" rx="2" fill="${c[i]}"/>`).join('')+'<rect class="k-head" x="5" y="-49" width="2" height="42" fill="#fff"/>';
 if(type==='wave')return [0,1,2,3,4,5,6].map(i=>`<rect class="k-wv" style="--i:${i}" x="${4.5+i*5.2}" y="-42" width="3.2" height="30" rx="1.6" fill="${c[i%2?0:2]}"/>`).join('');
 if(type==='canvas')return `<circle class="k-shp" cx="14" cy="-36" r="8" fill="${c[1]}"/><rect class="k-shp s2" x="24" y="-28" width="13" height="13" rx="2" fill="${c[3]}"/><path class="k-shp s3" d="M8 -9l8 -13 8 13z" fill="${c[0]}"/>`;
 return `<g class="k-sl"><rect x="5" y="-47" width="34" height="5" rx="2" fill="${c[3]}"/><rect x="5" y="-37" width="16" height="24" rx="2" fill="${c[0]}"/><path d="M25 -34h14M25 -27h10M25 -20h13" stroke="#dbe7ff" stroke-width="2.4" stroke-linecap="round"/></g><g class="k-sl s2"><rect x="5" y="-47" width="24" height="5" rx="2" fill="${c[1]}"/><circle cx="22" cy="-25" r="11" fill="${c[2]}"/></g>`}
function desk(k){const{x0,y0}=DESK[k],t=T[k],z=38,big=k==='hielke',xm=x0+.15,sk=big?'#f2cdae':t.skin;
 const lid=[[x0+.68,y0+.58,z],[x0+1.32,y0+.58,z],[x0+1.32,y0+.67,z+31],[x0+.68,y0+.67,z+31]],lc=P(x0+1,y0+.625,z+16),hp=P(xm,y0+.48,z+74);
 const h1=P(x0+.84,y0+.17,z+3),h2=P(x0+1.16,y0+.17,z+3),so=P(xm,y0+.1,z+8),mug=P(x0+1.64,y0+.22,z+6);
 const mon=box(xm-.05,y0+.38,.12,.22,8,DARK,z)+poly([[xm,y0+.06,z+5],[xm,y0+.9,z+5],[xm,y0+.9,z+65],[xm,y0+.06,z+65]],'#0b1220','stroke="#41598a" stroke-width="1.5"')
  +`<g transform="matrix(-1 .5 0 1 ${so[0].toFixed(1)} ${so[1].toFixed(1)})"><rect class="k-scr" x="1" y="-54" width="42" height="54" rx="2"/><g class="k-sc">${screen(SCR[k])}</g></g>`;
 const left=poly([[x0-.05,y0+.25],[x0+2.05,y0+.25],[x0+2.05,y0+1.2],[x0-.05,y0+1.2]],'rgba(5,10,20,.3)')+box(x0+.06,y0+.1,.1,.75,32,DARK)+box(x0,y0,1,.95,6,WOOD,32)
  +poly([[x0+.4,y0+.2,z],[x0+.66,y0+.2,z],[x0+.66,y0+.54,z],[x0+.4,y0+.54,z]],'#dbe7ff')+poly([[x0+.36,y0+.16,z+1],[x0+.62,y0+.16,z+1],[x0+.62,y0+.5,z+1],[x0+.36,y0+.5,z+1]],'#fff')+mon
  +(big?'':[0,1,2].map(i=>`<text class="k-pop" style="--i:${i}" x="${(hp[0]-10+i*10).toFixed(1)}" y="${hp[1].toFixed(1)}">${POP[k]}</text>`).join(''));
 const right=box(x0+1.42,y0+.06,.5,.83,32,DARK)+box(x0+1,y0,1,.95,6,WOOD,32)
  +poly([[x0+.68,y0+.2,z],[x0+1.32,y0+.2,z],[x0+1.32,y0+.58,z],[x0+.68,y0+.58,z]],'#c9d2e0')
  +`<circle class="k-hand" cx="${h1[0]}" cy="${h1[1]}" r="6" fill="${sk}"/><circle class="k-hand h2" cx="${h2[0]}" cy="${h2[1]}" r="6" fill="${sk}"/>`
  +poly(lid,'#2a3a56','stroke="#3d5380" stroke-width="1.2" class="k-lid"')+`<circle class="k-dot" cx="${lc[0]}" cy="${lc[1]}" r="4"/>`
  +`<rect x="${(mug[0]-5).toFixed(1)}" y="${(mug[1]-11).toFixed(1)}" width="10" height="11" rx="2.5" fill="${big?'#dce8fa':t.bg}"/><ellipse cx="${mug[0].toFixed(1)}" cy="${(mug[1]-11).toFixed(1)}" rx="5" ry="2.4" fill="#7a4b2e"/>`;
 add(x0+.5+y0+.47,left,'kd kd-'+k);add(x0+1.5+y0+.47,right,'kd kd-'+k);
}
[...KEYS,'hielke'].forEach(desk);

/* ---------- poppetjes ---------- */
/* Hielke zelf: donkere kuif, stoppelbaard, blauwe ogen, brede lach, donker overhemd */
const HIELKE=`<path d="M16 104 C16 76 32 66 50 66 C68 66 84 76 84 104 Z" fill="#1b2536"/>
<path d="M43 60 H57 V69 C57 74 43 74 43 69 Z" fill="#eec3a2"/><path d="M40 67 L50 77 L60 67" fill="none" stroke="#2b3954" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="29.5" cy="47" rx="3.5" ry="5" fill="#eec3a2"/><ellipse cx="70.5" cy="47" rx="3.5" ry="5" fill="#eec3a2"/>
<circle cx="50" cy="45" r="21" fill="#f2cdae"/>
<path d="M29.5 46 C30 70 70 70 70.5 46 C67 56 60 60 50 60 C40 60 33 56 29.5 46 Z" fill="#3a2a1f" opacity=".34"/>
<path d="M40 52.5 Q50 47.5 60 52.5 Q50 51 40 52.5 Z" fill="#3a2a1f" opacity=".3"/>
<circle cx="38" cy="51" r="3.2" fill="#e8768a" opacity=".2"/><circle cx="62" cy="51" r="3.2" fill="#e8768a" opacity=".2"/>
<path d="M38 40.6 Q42.5 38 47 40.4" fill="none" stroke="#33241a" stroke-width="2.4" stroke-linecap="round"/><path d="M53 40.4 Q57.5 38 62 40.6" fill="none" stroke="#33241a" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="43" cy="46" r="2.7" fill="#3f74b8"/><circle cx="57" cy="46" r="2.7" fill="#3f74b8"/><circle cx="43" cy="46" r="1.3" fill="#172232"/><circle cx="57" cy="46" r="1.3" fill="#172232"/><circle cx="43.9" cy="45.1" r=".7" fill="#fff"/><circle cx="57.9" cy="45.1" r=".7" fill="#fff"/>
<g class="lid" fill="#f2cdae"><circle cx="43" cy="46" r="3.5"/><circle cx="57" cy="46" r="3.5"/></g>
<path d="M42.5 53.2 Q50 61.5 57.5 53.2 Z" fill="#fff" stroke="#172232" stroke-width="1.7" stroke-linejoin="round"/>
<path d="M28 45 C24 25 36 12 52 12.5 C68 13 77 26 72 45 C70.5 37 66 31.5 59 29.5 C50 27 41 28.5 35 33 C31.5 36 29.5 40 28 45 Z" fill="#3a2a1f"/>
<path d="M33 25 C37 9 59 5 68 17 C60 12.5 46 14 33 25 Z" fill="#4a3628"/>`;
function figure(k){const t=T[k],me=k==='hielke',sk=me?'#f2cdae':t.skin,sh=me?'#1b2536':t.shirt;
 return `<g transform="scale(.76)"><ellipse class="kc-sh" cx="0" cy="0" rx="30" ry="11"/>
 <g class="kc-chair"><rect x="-37" y="-104" width="74" height="92" rx="20" fill="${shade(sh,.5)}"/><rect x="-30" y="-98" width="60" height="70" rx="15" fill="${shade(sh,.78)}"/></g>
 <g class="kc-legs"><rect x="-19" y="-30" width="15" height="27" rx="6"/><rect x="4" y="-30" width="15" height="27" rx="6"/><ellipse class="kc-shoe" cx="-12" cy="-3" rx="10" ry="5"/><ellipse class="kc-shoe" cx="12" cy="-3" rx="10" ry="5"/></g>
 <g class="kc-up">
 <g class="kc-arm al"><rect x="-42" y="-63" width="13" height="31" rx="6.5" fill="${shade(sh,.84)}"/><circle cx="-35.5" cy="-31" r="6.2" fill="${sk}"/></g>
 <g class="kc-arm ar"><rect x="29" y="-63" width="13" height="31" rx="6.5" fill="${shade(sh,.84)}"/><circle cx="35.5" cy="-31" r="6.2" fill="${sk}"/></g>
 <rect x="-31" y="-64" width="62" height="38" rx="13" fill="${sh}"/>
 <g class="kc-head"><svg x="-55" y="-166" width="110" height="110" viewBox="0 0 100 100" overflow="visible">${me?HIELKE:avatar(k,1)}</svg></g>
 ${k==='otto'||k==='wes'?`<g class="kc-bat"><rect x="${k==='otto'?30:-36}" y="-66" width="6" height="16" rx="3" fill="#cfc4b1"/><circle cx="${k==='otto'?33:-33}" cy="-76" r="12" fill="#e0453a"/></g>`:''}
 ${me?'':`<g class="kc-food"><rect x="17" y="-60" width="24" height="14" rx="6" fill="#e2b56f"/><rect x="17" y="-55" width="24" height="3.5" fill="#5aa35a"/><rect x="17" y="-52" width="24" height="2" fill="#e0453a"/><circle cx="30" cy="-45" r="6" fill="${sk}"/></g><g class="kc-beer"><rect x="21" y="-68" width="15" height="24" rx="3" fill="#f2a93b"/><rect x="20" y="-72" width="17" height="8" rx="4" fill="#fff"/><path d="M36 -62h5v12h-5" fill="none" stroke="#f6d39a" stroke-width="2.5"/><circle cx="29" cy="-43" r="6" fill="${sk}"/></g>`}
 ${me?`<g class="kc-hp"><path d="M-25 -112a25 25 0 0150 0" fill="none" stroke="#101926" stroke-width="5"/><rect x="-31" y="-118" width="10" height="17" rx="5" fill="#2563ff"/><rect x="21" y="-118" width="10" height="17" rx="5" fill="#2563ff"/></g>`:''}
 <g class="kc-bub b-q"><rect x="-64" y="-176" width="36" height="32" rx="13" fill="#ffb86b"/><path d="M-42 -146l9 11 2-13z" fill="#ffb86b"/><text x="-46" y="-152" text-anchor="middle" class="kc-bt">?</text></g>
 <g class="kc-bub b-t"><rect x="-74" y="-174" width="48" height="27" rx="13.5" fill="#fff"/><path d="M-40 -149l9 10 1-12z" fill="#fff"/><circle class="kc-d" cx="-62" cy="-160.5" r="3.4"/><circle class="kc-d d2" cx="-50" cy="-160.5" r="3.4"/><circle class="kc-d d3" cx="-38" cy="-160.5" r="3.4"/></g>
 <g class="kc-bub b-i"><circle cx="-46" cy="-162" r="16" fill="#ffd75e"/><text x="-46" y="-154" text-anchor="middle" class="kc-bt">!</text></g>
 </g></g>`}
const C={};
[...KEYS,'hielke'].forEach(k=>{C[k]={k,pos:[0,0],q:[],mode:null,task:'',pose:'stand',grp:null}});

/* ---------- opbouw DOM ---------- */
const stage=root.querySelector('.k-stage');
stage.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Het kantoor van het AI-team, met elke collega aan een eigen bureau">
<defs><radialGradient id="k-halo"><stop offset="0" stop-color="#5b4bff" stop-opacity=".42"/><stop offset=".55" stop-color="#2563ff" stop-opacity=".16"/><stop offset="1" stop-color="#2563ff" stop-opacity="0"/></radialGradient><radialGradient id="k-warm"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient><linearGradient id="k-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a16" stop-opacity=".5"/><stop offset="1" stop-color="#060a16" stop-opacity="0"/></linearGradient><linearGradient id="k-skyd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f9bff"/><stop offset="1" stop-color="#bfe3ff"/></linearGradient><linearGradient id="k-skyk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3f9e"/><stop offset=".6" stop-color="#ff8f6b"/><stop offset="1" stop-color="#ffd08a"/></linearGradient><linearGradient id="k-skyn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d22"/><stop offset="1" stop-color="#1b2a55"/></linearGradient><radialGradient id="k-pool"><stop offset="0" stop-color="#3d5f9e" stop-opacity=".34"/><stop offset="1" stop-color="#3d5f9e" stop-opacity="0"/></radialGradient><linearGradient id="k-wr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141f33"/><stop offset="1" stop-color="#1e2d49"/></linearGradient><linearGradient id="k-wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2740"/><stop offset="1" stop-color="#263857"/></linearGradient><filter id="k-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<g>${room}</g><g id="k-links"></g><g id="k-objs"></g><g id="k-fx"></g><g id="k-top">${over}</g></svg><div class="k-labels" aria-hidden="true"></div>`;
const svg=stage.querySelector('svg'),gObjs=svg.querySelector('#k-objs'),gLinks=svg.querySelector('#k-links'),gFx=svg.querySelector('#k-fx'),labels=stage.querySelector('.k-labels');
const NS='http://www.w3.org/2000/svg';
objs.forEach(o=>{const g=document.createElementNS(NS,'g');g.innerHTML=o.html;g.dataset.d=o.d;gObjs.appendChild(g)});
Object.values(C).forEach((c,i)=>{const g=document.createElementNS(NS,'g');g.setAttribute('class','kc kc-'+c.k);g.style.setProperty('--r',(i*.37%1).toFixed(2));g.innerHTML=figure(c.k);gObjs.appendChild(g);c.el=g;
 const l=document.createElement('div');l.className='kl';l.innerHTML=`<span class="n"><b>${T[c.k].name}</b><span class="rl"> · ${ROLE[c.k]}</span></span><span class="s"><u></u><i></i></span>`;labels.appendChild(l);c.lab=l});
{const q=P(.69,.9,132),l=document.createElement('div');l.className='kl kl-fix';l.innerHTML='<span class="n"><b>Het brein</b> · Claude</span>';l.style.left=q[0]/W*100+'%';l.style.top=q[1]/H*100+'%';labels.appendChild(l)}
const deskEls=k=>gObjs.querySelectorAll('.kd-'+k);
function sort(){const ch=[...gObjs.children];const s=ch.slice().sort((a,b)=>a.dataset.d-b.dataset.d);for(let i=0;i<s.length;i++)if(s[i]!==ch[i]){s.forEach(n=>gObjs.appendChild(n));break}}
function place(c){const[sx,sy]=P(c.pos[0],c.pos[1]);c.el.setAttribute('transform',`translate(${sx.toFixed(1)} ${(sy-(c.hop||0)).toFixed(1)})`);c.el.dataset.d=c.pos[0]+c.pos[1]+.01;
 const side=c.lab.dataset.kind&&c.lab.dataset.kind!=='idle'&&c.lab.dataset.kind!=='break',flip=side&&(sx>1250||c.mode==='ask');
 const top=side?(c.pose==='stand'?88:c.pose==='desk'?60:68):(c.pose==='stand'?120:c.pose==='desk'?97:104);
 c.lab.style.left=(sx+(side?(flip?-24:24):0))/W*100+'%';c.lab.style.top=(sy-top)/H*100+'%';
 c.lab.classList.toggle('side',side);c.lab.classList.toggle('flip',flip)}
function pose(c,p){c.pose=p;c.el.classList.remove('p-stand','p-desk','p-sit','p-pp');c.el.classList.add('p-'+(p==='pp'?'stand':p));c.el.classList.toggle('p-pp',p==='pp');place(c);ppCheck()}
function ppCheck(){const on=!brk&&C.otto.pose==='pp'&&C.wes.pose==='pp'&&!C.otto.q.length&&!C.wes.q.length;svg.classList.toggle('pp-on',on)}
let brk='';
function setLabel(c,text,kind){c.lab.querySelector('i').textContent=text;c.lab.dataset.kind=kind;if(c.placed)place(c)}

/* ---------- lopen ---------- */
const spotVia=(c,spot)=>{ /* tussenpunten van een plek naar de gang */
 const[x,y]=spot;const d=DESK[c.k];
 if(c.k!=='hielke'&&d.seat[0]===x&&d.seat[1]===y)return[[d.gap,y],[d.gap,HALL]];
 if(x<4.1&&y>=7)return[[4.5,y],[4.5,HALL]];
 if(x>9.5){if(y>3.4)return[[x,HALL]];return[[9.75,y],[9.75,HALL]]}
 if(y>4.4)return[[2.4,y],[2.4,HALL]];
 if(y<2)return[[3.4,y],[3.4,HALL]];
 return[[x,HALL]]};
function route(c,to){const a=spotVia(c,c.pos),b=spotVia(c,to).reverse();const pts=[...a,...b,to];
 return pts.filter((p,i)=>i===0||Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>.05).map(p=>({go:p}))}
let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,running=false,visible=false,last=0,frame=0;
function tick(now){const dt=Math.min(.3,(now-last)/1000||0);last=now;let busy=false;
 Object.values(C).forEach(c=>{const s=c.q[0];if(!s)return;busy=true;
  if(s.fn){c.q.shift();try{s.fn()}catch(e){c.q=[]}return} /* eerst van de lijst, dan uitvoeren: de stap mag zelf nieuwe stappen plannen */
  if(s.wait!=null){s.wait-=dt*1000;if(s.wait<=0)c.q.shift();return}
  const dx=s.go[0]-c.pos[0],dy=s.go[1]-c.pos[1],dist=Math.hypot(dx,dy),step=3.1*dt;
  if(dist<=step){c.pos=s.go.slice();c.q.shift();c.hop=0}else{c.pos[0]+=dx/dist*step;c.pos[1]+=dy/dist*step;c.hop=Math.abs(Math.sin(now/95+c.pos[0]))*5}
  c.el.classList.toggle('walk',!!(c.q[0]&&c.q[0].go));place(c)});
 if(busy&&++frame%5===0)sort();
 if(busy&&visible)requestAnimationFrame(tick);else{running=false;sort();ppCheck()}}
function kick(){if(!running&&visible){running=true;last=performance.now();requestAnimationFrame(tick)}}
function walk(c,to,then,keep){
 if(!keep)c.q=c.q.filter((s,i)=>i===0&&s.go); /* nieuwe opdracht: oude plannen vervallen */
 if(reduce||!visible||!c.placed){c.pos=to.slice();c.q=[];c.placed=true;c.el.classList.remove('walk','bq','bt','bi');then&&then();place(c);sort();return}
 /* route pas uitrekenen als de stap aan de beurt is: het poppetje kan dan al ergens anders staan */
 c.q.push({fn:()=>{pose(c,'stand');c.el.classList.remove('bq','bt','bi');c.q.splice(0,0,...route(c,to),{fn:()=>{then&&then()}})}});kick()}

/* ---------- toestanden ---------- */
function goWork(c,task,meetAt){const d=DESK[c.k];c.mode='work';c.task=task;c.el.classList.remove('idle');
 setLabel(c,meetAt?'Even overleggen':'Onderweg naar bureau','go');
 const sit=()=>{if(c.mode!=='work')return;pose(c,'desk');c.el.classList.add('work');deskEls(c.k).forEach(e=>e.classList.add('on'));setLabel(c,task,'work');links();c.el.classList.add('bi');setTimeout(()=>c.el.classList.remove('bi'),2600)};
 if(meetAt){walk(c,meetAt,()=>c.el.classList.add('bt'));if(c.q.length)c.q.push({wait:3400});walk(c,d.seat,sit,true)}else walk(c,d.seat,sit)}
function idleLabel(c){const b=c.k!=='hielke'?brk:'';c.lab.querySelector('.n').dataset.t=b==='lunch'?'lunch':b?'borrel':'';setLabel(c,'Stand-by',b?'break':'idle')}
function leave(c){c.el.classList.remove('work','idle','bq','bt','bi');deskEls(c.k).forEach(e=>e.classList.remove('on'))}
/* tijdens de borrel staat iedereen bij elkaar in de kantine */
const BORREL={sam:[9.9,3.0,'stand'],ada:[9.2,2.2,'stand'],coco:[11.6,3.3,'stand'],zoe:[13.5,2.9,'stand'],otto:[10.25,4.0,'stand'],wes:[13.55,4.0,'stand']};
const idleSpot=k=>(brk==='borrel'&&BORREL[k])||IDLE[k];
function goIdle(c){const[x,y,p]=idleSpot(c.k);c.mode='idle';c.task='';leave(c);
 idleLabel(c);links();walk(c,[x,y],()=>{if(c.mode==='idle'){pose(c,p);c.el.classList.add('idle')}})}
/* met een vraag naar Hielke lopen: naar zijn kantoor, of naar de studio als hij uitzendt */
const ASKSPOT={office:[[3.35,8.1],[3.25,7.4],[1.1,7.9]],studio:[[3.35,11.1],[3.25,10.45],[1.1,10.9]]};
function goAsk(c){c.mode='ask';c.task='Vraag voor Hielke';leave(c);links();
 const n=KEYS.filter(k=>C[k].mode==='ask').indexOf(c.k),spot=ASKSPOT[founder==='onair'?'studio':'office'][n%3];
 setLabel(c,'Loopt naar Hielke','go');walk(c,spot,()=>{if(c.mode==='ask'){pose(c,'stand');c.el.classList.add('bq');setLabel(c,'Vraagt iets aan Hielke','ask')}})}
/* antwoord gekregen en verder niets te doen: eerst terug naar de werkplek, dan pas pauze */
function backThenIdle(c){const d=DESK[c.k];c.mode='idle';c.task='';
 walk(c,d.seat,()=>{pose(c,'desk');c.el.classList.add('work');deskEls(c.k).forEach(e=>e.classList.add('on'));setLabel(c,'Verwerkt het antwoord','work')});
 c.q.push({wait:7000},{fn:()=>{if(c.mode==='idle')goIdle(c)}});kick()}
function links(){const groups={};Object.values(C).forEach(c=>{if(c.mode==='work'&&c.grp&&c.pose==='desk')(groups[c.grp]=groups[c.grp]||[]).push(c)});
 let h='';Object.values(groups).forEach(g=>{for(let i=1;i<g.length;i++){const a=DESK[g[i-1].k],b=DESK[g[i].k],p=P(a.x0+1,a.y0+1.15),q=P(b.x0+1,b.y0+1.15);
  h+=`<path class="k-link" d="M${p[0]} ${p[1]}Q${(p[0]+q[0])/2} ${(p[1]+q[1])/2+46} ${q[0]} ${q[1]}"/>`}});gLinks.innerHTML=h}
let base={},baseSrc='sim',demo=null,founder=null;
function apply(target,opts={}){ /* target: {key:{k,grp,src}} */
 const starters=KEYS.filter(k=>target[k]&&target[k].k!=='vraag'&&C[k].mode==='idle');
 const meet=opts.meet&&starters.length>1;
 KEYS.forEach(k=>{const c=C[k],t=target[k];
  if(t&&t.k==='vraag'){if(c.mode!=='ask')goAsk(c);return}
  if(t){const task=(LABEL[k]||{})[t.k];if(!task)return;c.grp=t.grp||null;
   if(c.mode!=='work'){const go=()=>goWork(c,task,meet&&starters.includes(k)?MEET[starters.indexOf(k)%4]:null);
    if(opts.fly&&c.placed&&!reduce&&visible)fly(c,go,starters.indexOf(k)*350);else go()}
   else if(c.task!==task){c.task=task;setLabel(c,task,'work')}}
  else if(c.mode==='ask')backThenIdle(c);
  else if(c.mode!=='idle')goIdle(c)});
 links();summary()}
function fly(c,done,delay){const from=P(...C.hielke.pos),g=document.createElementNS(NS,'g');g.setAttribute('class','k-msg');
 g.innerHTML='<circle r="15"/><path d="M-7 1l15-7-5 14-3-5z"/>';gFx.appendChild(g);const t0=performance.now()+delay;
 (function f(now){const p=Math.min(1,Math.max(0,(now-t0)/1100)),to=P(c.pos[0],c.pos[1]),e=p*p*(3-2*p);
  g.setAttribute('transform',`translate(${from[0]+(to[0]-from[0])*e} ${from[1]-80+(to[1]-from[1])*e-Math.sin(p*Math.PI)*150})`);g.style.opacity=p<=0?0:1;
  if(p<1)requestAnimationFrame(f);else{g.remove();done()}})(performance.now())}
function setFounder(s){const c=C.hielke,was=founder;founder=s;svg.classList.remove('f-online','f-onair','f-away');svg.classList.add('f-'+s);
 const seat=s==='onair'?RADIO.seat:DESK.hielke.seat,off=()=>{c.el.classList.remove('work');deskEls('hielke').forEach(e=>e.classList.remove('on'));deskEls('radio').forEach(e=>e.classList.remove('on'))};
 const sit=()=>{pose(c,'desk');c.el.classList.toggle('work',founder!=='away');deskEls('hielke').forEach(e=>e.classList.toggle('on',founder==='online'));deskEls('radio').forEach(e=>e.classList.toggle('on',founder==='onair'))};
 c.el.classList.toggle('gone',s==='away');
 setLabel(c,s==='online'?'Geeft opdrachten':s==='onair'?'Live op SLAM!':'Even niet online',s==='online'?'work':s==='onair'?'air':'off');
 if(Math.hypot(c.pos[0]-seat[0],c.pos[1]-seat[1])<.05){off();sit();return}
 off();
 if(reduce||!visible||was===null){c.pos=seat.slice();c.q=[];sit();place(c);sort();return}
 /* via de deur van het ene glazen hok naar het andere */
 c.q=[{fn:()=>pose(c,'stand')},{go:[4.5,c.pos[1]]},{go:[4.5,seat[1]]},{go:seat.slice()},{fn:sit}];kick()}

/* ---------- tijd en rooster ---------- */
function nl(){const p=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());
 const g=t=>p.find(x=>x.type===t).value;return{d:['zo','ma','di','wo','do','vr','za'].indexOf(g('weekday').slice(0,2)),m:+g('hour')*60+ +g('minute')}}
const hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function rooster(){const{d,m}=nl(),t={};if(d>=1&&d<=5){
 [[465,478,'leads'],[720,733,'leads'],[900,913,'leads'],[840,846,'followup']].forEach(([a,b,k])=>{if(m>=a&&m<b)t.sam={k}});
 if(d<=4&&m>=990&&m<996)t.sam={k:'dag'};if(d===5&&m>=960&&m<966)t.sam={k:'week'}}return t}
const FQ=new URLSearchParams(location.search).get('founder');
function founderNow(f){if(['online','onair','away'].includes(FQ))return FQ;const{d,m}=nl();if(f===1)return'online';if(d>=1&&d<=4&&m>=720&&m<960)return'onair';if(f===0)return'away';return d>=1&&d<=5&&m>=510&&m<1050?'online':'away'}

/* lunch op werkdagen van 12 tot 13 uur, vrijdagmiddagborrel van 17 uur tot middernacht */
const QS=new URLSearchParams(location.search),BQ=QS.get('pauze'),SQ=QS.get('lucht');
function breakNow(){if(BQ==='lunch'||BQ==='borrel')return BQ;const{d,m}=nl();if(d===5&&m>=1020)return'borrel';if(d>=1&&d<=5&&m>=720&&m<780)return'lunch';return''}
function setBreak(){const b=breakNow();if(b===brk)return;brk=b;svg.classList.toggle('t-lunch',b==='lunch');svg.classList.toggle('t-borrel',b==='borrel');
 KEYS.forEach(k=>{const c=C[k];if(c.mode==='idle'){idleLabel(c);if(!c.q.length&&c.placed)goIdle(c)}});ppCheck()}
/* het licht buiten volgt de klok */
function setSky(){const{m}=nl(),s=['day','dusk','night'].includes(SQ)?SQ:m>=450&&m<1020?'day':(m>=390&&m<450)||(m>=1020&&m<1140)?'dusk':'night';['day','dusk','night'].forEach(x=>svg.classList.toggle('sky-'+x,x===s))}

/* ---------- samenvatting, lijst en muurscherm ---------- */
const badge=root.querySelector('.k-badge'),list=root.querySelector('.k-list'),feedEl=root.querySelector('.k-feed');
let events=[];
list.innerHTML=KEYS.map(k=>`<li data-k="${k}"><span class="tw">${avatar(k)}</span><span><b>${T[k].name}</b> <em>${ROLE[k]}</em><small></small></span></li>`).join('');
function summary(){const n=KEYS.filter(k=>C[k].mode==='work').length,{m}=nl();
 svg.querySelector('#k-clock').textContent=hhmm(m);
 svg.querySelector('#k-uur').setAttribute('transform',`rotate(${(m%720)/2})`);svg.querySelector('#k-min').setAttribute('transform',`rotate(${(m%60)*6})`);svg.style.setProperty('--spd',(1.8-n*.13).toFixed(2)+'s');
 svg.querySelector('#k-count').textContent=n?`${n} van 12 aan het werk`:'Iedereen stand-by';
 const ev=events.slice(-2).reverse();['#k-f0','#k-f1'].forEach((id,i)=>{svg.querySelector(id).textContent=ev[i]||''});
 KEYS.forEach(k=>{const li=list.querySelector(`[data-k="${k}"]`),c=C[k];li.classList.toggle('on',c.mode==='work');li.classList.toggle('ask',c.mode==='ask');li.querySelector('small').textContent=c.mode==='work'?c.task:c.mode==='ask'?'Vraag voor Hielke':brk==='lunch'?'Lunchpauze':brk?'Vrijdagmiddagborrel':'Stand-by'});
 feedEl.innerHTML=events.slice(-4).reverse().map(e=>`<li>${e}</li>`).join('');
 const rows=KEYS.filter(k=>C[k].mode==='work').slice(0,3).map(k=>`<li><span class="tw">${avatar(k)}</span><span><b>${T[k].name}</b> is nu bezig: ${C[k].task.toLowerCase()}.</span></li>`).join('');
 window.KLIVE_ROWS=demo||baseSrc!=='live'?'':rows;window.dispatchEvent(new Event('klive'))}
function setBadge(){badge.dataset.s=demo?'demo':baseSrc;const{m}=nl();
 badge.querySelector('span').textContent=demo?'Voorbeeld':baseSrc==='live'?'Live · '+hhmm(m):'Simulatie · '+hhmm(m)}

/* ---------- simulatie: als het kantoor niet live staat, gebeurt er elke minuut iets ---------- */
const SOLO={sam:['leads','followup','onderzoek'],ada:['inbox','agenda','meeting'],otto:['offerte'],max:['social'],coco:['copy'],wes:['web'],zoe:['seo'],gijs:['design'],vera:['video'],abel:['audio'],rosa:['radio'],pim:['deck']};
const TEAMS=[{coco:'mail',ada:'mailklaar'},{vera:'video',abel:'audio',gijs:'design'},{wes:'web',zoe:'seo'},{max:'social',coco:'copy'},{sam:'leads',otto:'offerte'},{pim:'deck',gijs:'design'}];
const WANDER=[[11.9,1.2],[12.2,3.2],[6.2,2.3],[3.4,3.7],[9.3,2.2],[8.5,4.4]];
let sim=null;const rnd=a=>a[Math.floor(Math.random()*a.length)];
function simTarget(){const t={};if(sim)Object.keys(sim.t).forEach(k=>t[k]={k:sim.t[k].k,grp:sim.t[k].grp});return t}
function simPush(o){base={target:simTarget()};if(!demo)apply(base.target,o||{})}
function simWander(idle){const pool=idle.filter(k=>k!=='otto'&&k!=='wes');if(!pool.length)return;const c=C[rnd(pool)];
 walk(c,rnd(WANDER),()=>pose(c,'stand'));c.q.push({wait:8000},{fn:()=>{if(c.mode==='idle')goIdle(c)}});kick()}
function simEvent(){const t=Date.now(),idle=KEYS.filter(k=>!sim.t[k]&&C[k].mode==='idle'&&!C[k].q.length),busy=Object.keys(sim.t).filter(k=>sim.t[k].k!=='vraag'&&C[k].pose==='desk');
 const r=Math.random(),fly=founder!=='away';
 if(brk==='borrel'||(brk==='lunch'&&Math.random()<.6))return simWander(idle); /* pauze: geen nieuw werk */
 if(r<.36&&idle.length&&busy.length<6){const k=rnd(idle);sim.t[k]={k:rnd(SOLO[k]),end:t+7e4+Math.random()*9e4};return simPush({fly})}
 if(r<.6&&busy.length<5){const ok=TEAMS.filter(m=>Object.keys(m).every(k=>idle.includes(k)));if(ok.length){const m=rnd(ok),g='s'+t;
  Object.keys(m).forEach(k=>sim.t[k]={k:m[k],grp:g,end:t+9e4+Math.random()*8e4});return simPush({fly,meet:true})}}
 if(r<.8&&busy.length&&founder!=='away'){const k=rnd(busy);sim.t[k]={k:'vraag',back:sim.t[k],end:t+24000};return simPush()}
 simWander(idle)}
function simTick(){if(!sim||demo||document.hidden||!visible)return;const t=Date.now();let ch=false;
 Object.keys(sim.t).forEach(k=>{const o=sim.t[k];if(t<o.end)return;ch=true;if(o.k==='vraag')sim.t[k]={...o.back,end:t+4e4+Math.random()*5e4};else{(done[k]=done[k]||[]).unshift([Math.floor(t/1000),o.k]);delete sim.t[k]}});
 if(ch)simPush();
 if(t>sim.next){sim.next=t+38000+Math.random()*20000;simEvent()}}
function simStart(){if(sim)return;const t=Date.now();sim={t:{},next:t+12000};
 KEYS.slice().sort(()=>Math.random()-.5).slice(0,brk==='borrel'?0:brk==='lunch'?1:3).forEach(k=>sim.t[k]={k:rnd(SOLO[k]),end:t+4e4+Math.random()*1e5});sim.timer=setInterval(simTick,4000)}
function simStop(){if(!sim)return;clearInterval(sim.timer);sim=null}

/* ---------- live feed ---------- */
const FEEDS=['https://api.github.com/repos/LauraWillemijn/hielkeboersma/contents/status.json?ref=status','https://raw.githubusercontent.com/LauraWillemijn/hielkeboersma/status/status.json'];
async function load(){for(const u of FEEDS){try{const r=await fetch(u,{headers:u.includes('api.')?{Accept:'application/vnd.github.raw+json'}:{},cache:'no-store'});if(!r.ok)continue;const j=await r.json();if(j&&j.t)return j}catch(e){}}return null}
let first=true,pushed=null;
/* seintje van de laptop: er is een nieuwe status. Het seintje bevat alleen het versienummer. */
try{const es=new EventSource('https://ntfy.sh/hb-kantoor-3a5815bd6ed10ab7/sse');
 es.onmessage=async e=>{try{const sha=(JSON.parse(e.data).message||'').trim();if(!/^[0-9a-f]{40}$/.test(sha))return;
  const r=await fetch(`https://raw.githubusercontent.com/LauraWillemijn/hielkeboersma/${sha}/status.json`);if(!r.ok)return;const j=await r.json();
  if(j&&j.t&&(!pushed||j.t>=pushed.t)){pushed=j;refresh(j)}}catch(x){}}}catch(x){}
/* /ai/?toon=vera:video,abel:audio laat een vaste situatie zien (handig om iets voor te doen) */
const TOON=(new URLSearchParams(location.search).get('toon')||'').split(',').map(x=>x.split(':')).filter(x=>LABEL[x[0]]&&LABEL[x[0]][x[1]]);
async function refresh(given){
 if(TOON.length){const t={};TOON.forEach(([k,v])=>t[k]={k:v,grp:'toon'});base={target:t,f:1};demo=demo||'toon';setFounder(founderNow(1));apply(t);setBadge();return}
 let j=given||await load();const now=Date.now()/1000;let target,f;
 if(pushed&&(!j||pushed.t>j.t))j=pushed;
 hist=(j&&j.h)||{};if(cardKey)showCard(cardKey);
 if(j&&j.until&&now<j.until+20&&now-j.t<200){simStop();baseSrc='live';target={};Object.keys(j.a||{}).forEach(k=>{if(LABEL[k]&&LABEL[k][j.a[k].k])target[k]={k:j.a[k].k,src:j.a[k].src,grp:j.a[k].src}});f=j.f;
  events=(j.ev||[]).filter(e=>LABEL[e[1]]&&LABEL[e[1]][e[2]]).map(e=>{const d=new Date(e[0]*1000),t=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'}).format(d);
   return e[2]==='vraag'?(e[3]?`${t} ${T[e[1]].name} loopt met een vraag naar Hielke`:`${t} ${T[e[1]].name} heeft antwoord en gaat verder`):`${t} ${T[e[1]].name} ${e[3]?'begint':'is klaar'}: ${LABEL[e[1]][e[2]].toLowerCase()}`})}
 else{ /* niet live: simulatie van een werkdag */
  baseSrc='sim';events=[];simStart();base={target:simTarget()};if(demo)return;
  setFounder(founderNow());apply(base.target,{meet:!first});first=false;setBadge();return}
 base={target,f};if(demo)return;
 const tele=Object.values(target).some(t=>t.src==='telegram');
 setFounder(founderNow(tele?1:f));apply(target,{fly:!first&&tele,meet:!first});first=false;setBadge()}

/* ---------- voorbeeldopdrachten ---------- */
const DEMOS={mail:{ask:'ada',say:'Stel een mail op',t:{coco:{k:'mail'},ada:{k:'mailklaar'}},end:'Coco schrijft de mail in mijn toon. Ada zet de mail klaar als concept. Versturen gebeurt pas na mijn ja.'},
 video:{ask:'vera',say:'Maak een video',t:{vera:{k:'video'},abel:{k:'audio'},gijs:{k:'design'}},end:'Gijs maakt het beeld, Abel de stem en muziek, Vera monteert. Drie specialisten, één opdracht.'},
 web:{ask:'wes',say:'Pas de website aan',t:{wes:{k:'web'},zoe:{k:'seo'}},end:'Wes past de pagina aan. Zoë controleert of Google en AI-zoekmachines de pagina goed kunnen lezen.'},
 idee:{ask:'max',say:'Werk een idee uit',t:{max:{k:'idee'},coco:{k:'copy'},pim:{k:'deck'}},end:'Max werkt het idee uit, Coco schrijft de tekst en Pim zet het in een presentatie.'}};
const say=root.querySelector('.k-say'),btns=[...root.querySelectorAll('.k-try button')];let timers=[];
function runDemo(id){const d=DEMOS[id];if(!d||demo)return;demo=id;btns.forEach(b=>{b.disabled=true;b.classList.toggle('act',b.dataset.demo===id)});setBadge();
 const names=Object.keys(d.t).map(k=>T[k].name),who=names.slice(0,-1).join(', ')+' en '+names.slice(-1);
 say.textContent=`Ik stuur via Telegram: "${d.say}."`;if(founder==='away')setFounder('online');
 const t={};Object.keys(d.t).forEach(k=>t[k]={...d.t[k],grp:'demo'});
 KEYS.forEach(k=>{if(!t[k]&&C[k].mode==='work')t[k]={k:Object.keys(LABEL[k]).find(x=>LABEL[k][x]===C[k].task),grp:C[k].grp}});
 apply(t,{fly:true,meet:true});
 timers=[setTimeout(()=>say.textContent=`${who} pakken de opdracht op en stemmen kort af.`,1700),
  setTimeout(()=>say.textContent=d.end,reduce?400:9000),
  setTimeout(()=>{say.textContent=`${T[d.ask].name} loopt naar mijn kantoor en vraagt of het zo goed is.`;goAsk(C[d.ask])},reduce?3000:14000),
  setTimeout(()=>{say.textContent=`Ik zeg ja. ${T[d.ask].name} gaat terug naar het bureau en rondt het werk af.`;const c=C[d.ask];goWork(c,LABEL[d.ask][d.t[d.ask].k])},reduce?6000:21000),
  setTimeout(()=>{demo=null;btns.forEach(b=>{b.disabled=false;b.classList.remove('act')});say.textContent='Dit was een voorbeeld. Hierboven zie je weer wat er nu echt gebeurt.';
   setFounder(founderNow(base.f));apply(base.target||{});setBadge()},reduce?9000:30000)]}
btns.forEach(b=>b.addEventListener('click',()=>runDemo(b.dataset.demo)));

/* ---------- kaartje bij een klik ---------- */
const DESC={sam:'Zoekt drie keer per dag nieuwe leads en schrijft de eerste mail.',ada:'Houdt inbox en agenda bij en maakt een briefing voor elk gesprek.',otto:'Rekent prijzen uit binnen de grenzen die ik heb vastgelegd.',
 max:'Maakt social posts. Plaatsen gebeurt pas na mijn akkoord.',coco:'Schrijft in mijn stem, getraind op mijn eigen mails.',wes:'Bouwt en onderhoudt de websites, ook deze pagina.',zoe:'Zorgt dat we gevonden worden, ook in AI-zoekmachines.',
 gijs:'Maakt banners en beelden en bewaakt de huisstijl.',vera:'Monteert video, titels en animatie.',abel:'Maakt voice-over, muziek en geluidseffecten.',rosa:'Maakt het draaiboek voor mijn radioshow.',pim:'Bouwt mijn presentaties.',
 hielke:'Dat ben ik. Ik geef de opdrachten en keur alles goed voordat het de deur uit gaat.'};
let hist={},cardKey=null;const card=document.createElement('div');card.className='k-card';card.hidden=true;card.setAttribute('role','dialog');stage.appendChild(card);
const dayFmt=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}),
 timeFmt=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'}),
 dateFmt=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',day:'numeric',month:'short'});
function when(t){const d=new Date(t*1000),today=dayFmt.format(new Date()),yest=dayFmt.format(new Date(Date.now()-864e5)),x=dayFmt.format(d);
 return(x===today?'vandaag':x===yest?'gisteren':dateFmt.format(d))+' '+timeFmt.format(d)}
/* laatste taken: elke dag een nieuwe, vaste reeks per collega (voor elke bezoeker gelijk), aangevuld met wat er echt of in de simulatie is afgerond */
const done={};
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
 <div class="k-ch"><span class="tw">${me?'<svg viewBox="0 6 100 100">'+HIELKE.replace('class="lid"','class="lid" opacity="0"')+'</svg>':avatar(k)}</span><span><b>${T[k].name}</b><em>${ROLE[k]}</em></span></div>
 <p>${DESC[k]}</p>
 <p class="k-now" data-on="${c.mode==='work'||(me&&founder!=='away')?1:0}"><u></u>${me?c.lab.querySelector('i').textContent:c.mode==='work'?'Nu bezig: '+c.task.toLowerCase():c.mode==='ask'?'Wacht op mijn antwoord':brk==='lunch'?'Nu aan de lunch':brk?'Nu op de vrijdagmiddagborrel':'Nu stand-by'}</p>
 ${me?'':`<h3>Laatste taken</h3>${h.length?'<ol>'+h.map(e=>`<li><span>${LABEL[k][e[1]]}</span><time>${when(e[0])}</time></li>`).join('')+'</ol>':'<p class="k-none">Nog niets afgerond sinds dit kantoor live staat.</p>'}`}`;
 const[sx,sy]=P(c.pos[0],c.pos[1]);card.hidden=false;
 card.style.left=Math.min(78,Math.max(1,sx/W*100+2.5))+'%';card.style.top=Math.min(58,Math.max(2,(sy-190)/H*100))+'%';
 Object.values(C).forEach(o=>o.el.classList.toggle('sel',o===c));
 if(scroll)stage.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});
 card.querySelector('.k-x').focus({preventScroll:true})}
function hideCard(){card.hidden=true;cardKey=null;Object.values(C).forEach(o=>o.el.classList.remove('sel'))}
Object.values(C).forEach(c=>{c.el.addEventListener('click',e=>{e.stopPropagation();cardKey===c.k?hideCard():showCard(c.k)});
 c.lab.addEventListener('click',e=>{e.stopPropagation();cardKey===c.k?hideCard():showCard(c.k)})});
list.addEventListener('click',e=>{const li=e.target.closest('li');if(li){e.stopPropagation();showCard(li.dataset.k,true)}});
list.addEventListener('keydown',e=>{const li=e.target.closest('li');if(li&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showCard(li.dataset.k,true)}});
list.querySelectorAll('li').forEach(li=>{li.tabIndex=0;li.setAttribute('role','button')});
card.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('.k-x'))hideCard()});
document.addEventListener('click',()=>{if(cardKey)hideCard()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cardKey)hideCard()});

/* ---------- start ---------- */
Object.values(C).forEach(c=>{if(c.k==='hielke'){c.pos=DESK.hielke.seat.slice();c.placed=true;pose(c,'desk')}else{const[x,y,p]=IDLE[c.k];c.pos=[x,y];c.placed=true;c.mode='idle';c.el.classList.add('idle');setLabel(c,'Stand-by','idle');pose(c,p)}});
sort();setFounder(founderNow());setBreak();summary();setBadge();
setSky();
new IntersectionObserver(es=>{visible=es[0].isIntersecting;svg.classList.toggle('paused',!visible);if(visible)kick()},{rootMargin:'100px'}).observe(stage);
refresh();setInterval(()=>{if(!document.hidden)refresh()},120000);setInterval(()=>{setBreak();setSky();if(!demo){summary();setBadge()}},30000);
/* vangnet: niemand blijft hangen. Wie 20 seconden niet vooruitkomt, of op de verkeerde plek stilstaat, wordt opnieuw op weg gestuurd */
setInterval(()=>{if(!visible||document.hidden)return;if(running&&performance.now()-last>4000)running=false;
 KEYS.forEach(k=>{const c=C[k],sig=c.pos[0].toFixed(2)+c.pos[1].toFixed(2)+c.q.length;
  if(c.q.length){if(c._s===sig&&!(c.q[0].wait>0)){if(++c._n>=3){c.q=[];c.el.classList.remove('walk')}}else{c._s=sig;c._n=0}}
  if(c.q.length)return;c._n=0;
  if(c.mode==='work'&&c.pose!=='desk')goWork(c,c.task);
  else if(c.mode==='ask'&&c.lab.dataset.kind==='go'){pose(c,'stand');c.el.classList.add('bq');setLabel(c,'Vraagt iets aan Hielke','ask')}
  else if(c.mode==='idle'){const[x,y,p]=idleSpot(c.k);if(Math.hypot(c.pos[0]-x,c.pos[1]-y)>.1||c.el.classList.contains('work'))goIdle(c);else if(c.pose!==p){pose(c,p);c.el.classList.add('idle')}}});
 kick()},7000);
})();
