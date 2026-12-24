"use strict";
/* ALTO AHÍ: un tanque defiende la base de un convoy de vehículos. Cada color, una función. */
const Alto=(()=>{
const VW=160,VH=264,TY=222,BY=240,CD=.22,LOAD=.8,WALL=38,PIERCE=4; // PIERCE: vehículos que atraviesa el cañonazo
// WALL: lo que cierra cada barrera
// dm: daño a la casa (1 = media casa, 2 = casa entera, 4 = dos casas vecinas)
const T={
 rojo:{dm:1,v:34,hp:1,p:10,w:6,h:12,from:1,k:4,t:"Rojo: moto muy rápida",c:["#e0453a","#ff9a8a","#8c1f1c"]},
 amarillo:{dm:1,v:22,hp:1,p:20,w:10,h:12,from:2,k:4,t:"Amarillo: todoterreno en zigzag",c:["#f2c230","#fff0a0","#9a7410"]},
 azul:{dm:2,v:13,hp:3,p:30,w:14,h:16,from:3,k:3,t:"Azul: blindado, aguanta 3 tiros",c:["#3f74d1","#9cc0ff","#1f3d80"]},
 verde:{dm:1,v:15,hp:2,p:40,w:12,h:14,from:4,k:3,t:"Verde: dispara a ráfagas mientras avanza",c:["#3fa35a","#a8ecb4","#1c5c30"]},
 morado:{dm:1,v:22,hp:2,p:40,w:12,h:14,from:6,k:2,t:"Morado: lanzador, dispara y te paraliza",c:["#8a55c7","#d3b2ff","#4a2680"]},
 naranja:{dm:4,v:18,hp:2,p:30,w:10,h:16,from:7,k:2,t:"Naranja: cisterna, arrasa dos casas",c:["#f08428","#ffd09a","#94460c"]},
 rosa:{dm:1,v:14,hp:2,p:50,w:12,h:14,from:8,k:2,t:"Rosa: su rayo te estrecha la pantalla",c:["#e85aa8","#ffc0e2","#8c2460"]},
 cazador:{dm:1,v:20,hp:2,p:60,w:12,h:14,from:9,k:3,t:"Verde y naranja: va a por ti, ¡no dejes que te toque!",c:["#3fa35a","#f08428","#1c5c30"]}};
const BOSS=["Coloso: ráfagas en abanico","Coloso: suelta motos","Coloso: su escudo solo cede al cañonazo"];
let g=null,on=false,last=0;const held={l:false,r:false,f:false};
const R=(a,b)=>a+Math.random()*(b-a);
function fresh(){g={x:80,base:[2,2,2,2,2],en:[],sh:[],bul:[],fx:[],score:0,wave:0,kills:0,hits:0,cd:0,load:0,stun:0,imm:0,wall:0,wcd:0,dents:0,ms:0,left:0,gap:0,nt:0,banner:null,state:"play",shake:0};nextWave()}
function repair(){const m=Math.min(...g.base);if(m>1)return false;g.base[g.base.indexOf(m)]=2;return true} // la más dañada
const mult=()=>Math.min(5,1+(g.hits/5|0));
function nextWave(){
  const w=++g.wave,b=w%5===0;g.left=b?4+w/5*2:Math.min(45,7+3*w);g.gap=b?2.6:Math.max(.34,1.5-.085*w);g.nt=1.8;
  const nu=Object.values(T).find(t=>t.from===w);
  const fix=w>1&&(w-1)%3===0&&repair(); // cada 3 oleadas superadas se regenera una casa
  g.banner={a:"OLEADA "+w,b:[b?BOSS[(w/5-1)%3]:nu?nu.t:"",fix?"Casa regenerada":""].filter(Boolean).join(" · "),t:3};
  if(b){const n=w/5;g.en.push({k:"coloso",x:80,y:-20,hp:18+8*n,max:18+8*n,w:44,h:24,n:(n-1)%3,t:0,a:2.5,sd:(n-1)%3===2?1:0})}
}
function pick(){const o=Object.entries(T).filter(([,t])=>t.from<=g.wave);let r=Math.random()*o.reduce((a,[,t])=>a+t.k,0);for(const [n,t] of o)if((r-=t.k)<0)return n;return "rojo"}
function add(k,x=R(12,VW-12),y=-12){const t=T[k];g.en.push({k,x,y,x0:x,hp:t.hp,w:t.w,h:t.h,t:R(0,6),a:2,stop:R(45,110),shots:3})}
function boom(x,y,c,n=10){for(let i=0;i<n;i++)g.fx.push({x,y,vx:R(-50,50),vy:R(-50,50),l:R(.25,.55),c:i%3?c:"#fff2c0"})}
function hurt(e,d,big){
  if(e.sd){if(big){e.sd=0;e.back=7;boom(e.x,e.y+12,"#bfe8ff",16);snd("break")}else snd("tink");return}
  e.hp-=d;e.fl=.08;if(e.hp>0){snd("tink");return}
  e.dead=true;g.kills++;const t=T[e.k];g.score+=(t?t.p:500)*mult();boom(e.x,e.y,t?t.c[0]:"#c9b48a",t?10:50);snd("boom");
  if(e.k==="naranja"){g.fx.push({ring:1,x:e.x,y:e.y,l:.3});for(const o of g.en)if(!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<34)hurt(o,3,false)}
  if(e.k==="coloso"){if(repair())g.banner={a:"COLOSO DESTRUIDO",b:"Recuperas una casa",t:2.2}}
}
function crash(e){
  e.dead=true;boom(e.x,BY,"#e8622c",18);g.shake=.3;g.hits=0;snd("base");
  let b=-1,bd=1e9;g.base.forEach((v,i)=>{const d=Math.abs(20+i*30-e.x);if(v&&d<bd){bd=d;b=i}});
  const dm=T[e.k]?.dm||2;if(b>=0)g.base[b]=Math.max(0,g.base[b]-dm);
  if(dm===4){let o=-1;g.base.forEach((v,i)=>{if(v&&i!==b&&(o<0||Math.abs(i-b)<Math.abs(o-b)))o=i});if(o>=0){g.base[o]=0;boom(20+o*30,BY,"#e8622c",18)}} // y la más cercana
  if(!g.base.some(Boolean))over();
}
function fire(big){if(g.cd>0||g.stun>0||g.state!=="play")return;g.cd=CD;g.sh.push({x:g.x,y:TY-9,big,r:big?13:1.5,got:new Set()});snd(big?"cannon":"shot")}
function press(){held.f=true;g.load=0;fire(false)}
function release(){if(held.f&&g&&g.load>=LOAD){g.cd=0;fire(true)}held.f=false;if(g)g.load=0}
function update(d){
  if(g.state!=="play")return;g.ms+=d*1000;g.cd-=d;g.stun-=d;g.imm-=d;g.wall-=d;g.wcd-=d;g.shake-=d;if(g.banner&&(g.banner.t-=d)<=0)g.banner=null;
  if(g.stun<=0){g.x=Math.max(9,Math.min(VW-9,g.x+((held.r?1:0)-(held.l?1:0))*95*d));if(held.f){const o=g.load;g.load+=d;if(o<LOAD&&g.load>=LOAD)snd("ready")}}else g.load=0;
  if(g.wall>0)g.x=Math.max(WALL+9,Math.min(VW-WALL-9,g.x)); // barreras: menos sitio para moverse
  g.nt-=d;if(g.left&&g.nt<=0){g.left--;g.nt=g.gap*R(.7,1.3);add(pick())}
  const sp=Math.min(2,1+.045*(g.wave-1));
  for(const e of g.en){if(e.dead)continue;e.t+=d;e.fl=(e.fl||0)-d;
    if(e.k==="coloso"){
      e.y+=(e.y<36?22:1.6)*d;e.x=80+Math.sin(e.t*.6)*46;if(e.n===2&&!e.sd&&(e.back-=d)<=0)e.sd=1;
      if((e.a-=d)<=0&&e.y>10){if(e.n===1&&g.en.length<9){add("rojo",e.x-14,e.y+10);add("rojo",e.x+14,e.y+10);e.a=3.4}else{for(const q of e.n===2?[0]:[-22,0,22])g.bul.push({x:e.x,y:e.y+14,vx:(g.x-e.x)*.35+q,vy:62});e.a=2.4;snd("enemy")}}
    }else{
      const t=T[e.k];let v=t.v*sp;
      if(e.k==="amarillo")e.x=Math.max(8,Math.min(VW-8,e.x0+Math.sin(e.t*2.4)*24));
      if(e.k==="morado"&&e.y>=e.stop&&e.shots>0){v=0;if((e.a-=d)<=0){e.a=2;e.shots--;g.bul.push({x:e.x,y:e.y+8,vx:(g.x-e.x)*.5,vy:66});snd("enemy")}}
      if(e.k==="verde"&&e.y>0&&e.y<TY-34&&(e.a-=d)<=0){e.b=(e.b||0)+1;e.a=e.b%3?.22:2.2;g.bul.push({x:e.x,y:e.y+9,vx:0,vy:84,s:1});snd("tick")}
      if(e.k==="cazador"){ // zigzag que te persigue
        e.x0+=Math.max(-28*d,Math.min(28*d,g.x-e.x0));e.x=Math.max(8,Math.min(VW-8,e.x0+Math.sin(e.t*3)*18));
        if(e.y>4&&e.y<TY-34&&(e.a-=d)<=0){e.a=.9;g.bul.push({x:e.x,y:e.y+9,vx:(g.x-e.x)*.4,vy:88,m:1});snd("tick")}
        if(Math.abs(e.x-g.x)<13&&Math.abs(e.y-TY)<14){e.dead=true;g.stun=2;g.imm=2.9;g.hits=0;g.dents=0;g.shake=.25;boom(g.x,TY-6,"#f08428",22);snd("ram");continue} // melé
      }
      if(e.k==="rosa"&&e.y>8&&(e.a-=d)<=0){ // avisa medio segundo y lanza el rayo
        if(!e.ch){if(g.wcd<=0){e.ch=1;e.a=.5;g.wcd=3;snd("charge")}else e.a=.3}else{e.ch=0;e.a=4.5;g.wall=1;snd("wall")}}
      e.y+=v*d;
    }
    if(e.y+e.h/2>=BY)crash(e);if(g.state!=="play")return;
  }
  for(const s of g.sh){s.y-=(s.big?215:290)*d;
    for(const e of g.en){if(e.dead||s.gone||s.got.has(e))continue;
      if(Math.abs(e.x-s.x)<e.w/2+s.r+1&&Math.abs(e.y-s.y)<e.h/2+4){s.got.add(e);const hadShield=e.sd;hurt(e,s.big?3:1,s.big);if(!s.big||hadShield||s.got.size>=PIERCE)s.gone=true}}
    if(s.y<-8&&!s.gone){s.gone=true;if(!s.got.size)g.hits=0}
    if(s.gone||s.got.size&&!s.c){if(s.got.size&&!s.c){s.c=1;g.hits++}}}
  for(const b of g.bul){b.x+=b.vx*d;b.y+=b.vy*d;if(Math.abs(b.x-g.x)<9&&Math.abs(b.y-TY)<9){b.gone=true;if(b.m){if(g.imm<=0){if(++g.dents>=4){g.dents=0;g.stun=1.1;g.imm=2;g.hits=0;boom(g.x,TY,"#f08428",12);snd("stun")}else{boom(b.x,b.y,"#f08428",4);snd("tink")}}}else if(g.imm<=0){g.stun=b.s?.5:1.1;g.imm=g.stun+.9;g.hits=0;boom(g.x,TY,b.s?"#a8ecb4":"#d3b2ff",8);snd("stun")}}if(b.y>BY)b.gone=true}
  for(const p of g.fx){p.l-=d;if(p.vx!==undefined){p.x+=p.vx*d;p.y+=p.vy*d}}
  g.en=g.en.filter(e=>!e.dead);g.sh=g.sh.filter(s=>!s.gone);g.bul=g.bul.filter(b=>!b.gone);g.fx=g.fx.filter(p=>p.l>0);
  if(!g.left&&!g.en.length&&g.nt<=0&&g.state==="play")nextWave();
}
/* ---------- Dibujo ---------- */
const cv=$("cv2"),c=cv.getContext("2d");
const q=(f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h)};
function car(k,x,y,fl){
  const [m,l,d]=fl?["#fff","#fff","#ddd"]:T[k].c,o="#1c1a16";x=Math.round(x);y=Math.round(y);
  if(k==="rojo"){q(o,x-1,y-6,2,12);q(m,x-2,y-3,4,6);q(l,x-1,y-1,2,2);q(d,x-3,y+3,6,1)}
  if(k==="amarillo"){for(const a of[-6,4])for(const b of[-5,2])q(o,x+a,y+b,2,4);q(m,x-4,y-6,8,12);q(d,x-3,y-3,6,4);q(l,x-4,y+4,2,2);q(l,x+2,y+4,2,2)}
  if(k==="azul"){q(o,x-8,y-8,3,16);q(o,x+5,y-8,3,16);q(m,x-5,y-8,10,16);q(d,x-5,y+3,10,2);q(d,x-5,y-3,10,1);q(l,x-3,y-7,6,2);q(l,x-2,y,4,2)}
  if(k==="verde"){for(const a of[-7,5])for(const b of[-6,2])q(o,x+a,y+b,2,4);q(m,x-5,y-7,10,14);q(d,x-5,y+3,10,1);q(d,x-3,y-5,6,6);q(l,x-2,y-4,2,2);q(o,x-3,y+1,2,8);q(o,x+1,y+1,2,8)}
  if(k==="cazador"){for(const a of[-7,5])for(const b of[-6,2])q(o,x+a,y+b,2,4);q(m,x-5,y-7,10,14);q(l,x-5,y-3,10,3);q(l,x-5,y+3,10,2);q(d,x-2,y-6,4,3);q(o,x-1,y+1,2,8);q(l,x-6,y+6,3,2);q(l,x+3,y+6,3,2)}
  if(k==="rosa"){for(const a of[-7,5])for(const b of[-6,2])q(o,x+a,y+b,2,4);q(m,x-5,y-7,10,14);q(d,x-4,y-3,8,7);q(l,x-3,y-2,6,5);q("#fff",x-1,y-1,2,3);q(o,x-1,y-10,2,3);q(l,x-2,y-11,4,2)}
  if(k==="morado"){for(const a of[-7,5])for(const b of[-6,2])q(o,x+a,y+b,2,4);q(m,x-5,y-7,10,14);for(const a of[-4,-1,2]){q(d,x+a,y-4,2,12);q(l,x+a,y+7,2,1)}}
  if(k==="naranja"){for(const b of[-7,-1,4]){q(o,x-6,y+b,2,3);q(o,x+4,y+b,2,3)}q(m,x-4,y-8,8,11);q(l,x-3,y-8,2,11);q(d,x-4,y-3,8,1);q(d,x-4,y+4,8,4);q(l,x-3,y+6,6,1)}
}
function boss(e){const x=Math.round(e.x),y=Math.round(e.y),f=e.fl>0;
  q("#1c1a16",x-22,y-12,6,24);q("#1c1a16",x+16,y-12,6,24);for(let i=0;i<6;i++){q("#5b5442",x-22,y-11+i*4+(e.t*6|0)%4-1,6,1);q("#5b5442",x+16,y-11+i*4+(e.t*6|0)%4-1,6,1)}
  q(f?"#fff":"#8f8468",x-16,y-12,32,24);q("#5b5442",x-16,y+6,32,2);q("#c9bd98",x-13,y-10,26,2);q(["#d1495b","#e0453a","#4aa3c7"][e.n],x-7,y-5,14,10);q("#1c1a16",x-2,y,4,16);
  if(e.sd){q("#bfe8ff",x-24,y+18,48,2);q("#6db9dc",x-24,y+20,48,1)}
  q("#1c1a16",x-20,y-18,40,3);q("#ffb238",x-20,y-18,Math.max(1,Math.round(40*e.hp/e.max)),3)}
function draw(now){
  c.save();if(g.shake>0)c.translate(R(-2,2)|0,R(-2,2)|0);
  q("#b98d57",0,0,VW,VH);for(let i=0;i<46;i++){const X=i*53%VW,Y=(i*89+(i*i*7))%VH;q(i%3?"#a87c48":"#cda36c",X,Y,i%4+2,1)}
  for(let i=0;i<5;i++)for(let y=0;y<BY-8;y+=6){q("#a87c48",16+i*30,y,2,3);q("#a87c48",23+i*30,y,2,3)}
  q("#6f7a4c",0,BY-6,VW,30);q("#565f39",0,BY-6,VW,2);
  g.base.forEach((v,i)=>{const x=6+i*30;
    if(v){q("#2d3324",x,BY,28,18);q("#cbbf94",x+1,BY,26,16);q("#8a9462",x+1,BY,26,6);q("#a5b07a",x+1,BY,26,1);q("#2d3324",x+11,BY+9,6,7);q("#ffd76a",x+4,BY+9,4,3);q("#ffd76a",x+20,BY+9,4,3);
      if(v===1){q("#6f7a4c",x+15,BY-1,13,9);q("#2d3324",x+15,BY+6,3,3);q("#2d3324",x+18,BY+8,4,2);q("#3b3a30",x+17,BY+12,11,6);q("#55503f",x+20,BY+10,5,3);if((now/220+i|0)%3)q("#8b8674",x+21,BY+3-(now/110|0)%4,3,3)}}
    else{q("#3b3a30",x+2,BY+10,24,7);q("#55503f",x+5,BY+7,6,4);q("#55503f",x+17,BY+8,5,3);if((now/150+i|0)%2)q("#e8622c",x+12,BY+5,3,4)}});
  for(const e of g.en)e.k==="coloso"?boss(e):car(e.k,e.x,e.y,e.fl>0||e.ch&&(now/60|0)%2);
  if(g.wall>0){const w=Math.round(WALL*Math.min(1,g.wall/.12,(1-g.wall)/.12+.2)),f=(now/60|0)%2;c.globalAlpha=.6;q("#3a1230",0,0,w,VH);q("#3a1230",VW-w,0,w,VH);c.globalAlpha=1;
    for(const X of[w-3,VW-w]){q("#e85aa8",X,0,3,VH);q("#fff",X+1,0,1,VH);for(let y=f*6;y<VH;y+=12)q("#ffc0e2",X-1,y,5,3)}}
  const x=Math.round(g.x),st=g.stun>0&&(now/80|0)%2;
  q("#1c1a16",x-8,TY-7,4,15);q("#1c1a16",x+4,TY-7,4,15);q(st?"#d3b2ff":"#e9e0c4",x-5,TY-6,10,13);q("#a39a78",x-5,TY+4,10,2);q("#2f8f83",x-3,TY-3,6,6);q("#1c1a16",x-1,TY-12,2,10);
  if(held.f&&g.load>.15){const f=Math.min(1,g.load/LOAD);q("#1c1a16",x-10,TY+10,20,3);q(f<1?"#ffb238":"#fff",x-10,TY+10,Math.round(20*f),3)}
  for(let i=0;i<g.dents;i++)q("#f08428",x-5+i*4,TY+14,3,2); // impactos acumulados: al cuarto, parálisis
  for(const s of g.sh)if(s.big){q("#fff2c0",s.x-13,s.y,26,3);q("#ffb238",s.x-11,s.y+3,22,2);q("#e8622c",s.x-7,s.y+5,14,2)}else{q("#fff2c0",s.x-1,s.y-3,2,6)}
  for(const b of g.bul)if(b.m){q("#94460c",b.x-2,b.y-2,5,5);q("#ffd09a",b.x-1,b.y-1,3,3)}else if(b.s){q("#1c5c30",b.x-2,b.y-3,4,6);q("#d8ffe0",b.x-1,b.y-2,2,4)}else{q("#4a2680",b.x-3,b.y-3,6,6);q("#f4e6ff",b.x-1,b.y-1,2,2)}
  for(const p of g.fx){if(p.ring){c.strokeStyle="#ffd09a";c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,34*(1-p.l/.3),0,7);c.stroke()}else q(p.c,p.x,p.y,2,2)}
  c.restore();
}
function hud(){$("aSc").textContent=g.score;$("aWv").textContent=g.wave;$("aMu").textContent="x"+mult();
  const b=$("aBan");b.hidden=!g.banner;if(g.banner&&b.dataset.k!==g.banner.a+g.banner.b){b.dataset.k=g.banner.a+g.banner.b;b.firstElementChild.textContent=g.banner.a;b.lastElementChild.textContent=g.banner.b}}
function fit(){const w=$("wrap2"),d=devicePixelRatio||1,k=Math.min(w.clientWidth/VW,w.clientHeight/VH),f=Math.max(1,Math.floor(k*d))/d,s=f<k*.88?k:f; // escala entera salvo que desperdicie mucho
  cv.style.width=VW*s+"px";cv.style.height=VH*s+"px"}
/* ---------- Sonido propio ---------- */
function snd(n){if(!ac||!on)return;const t=ac.currentTime;
  if(n==="shot")note(700,t,.07,"square",.05,180);if(n==="cannon"){note(220,t,.35,"sawtooth",.14,40);note(900,t,.12,"square",.05,120)}
  if(n==="ready")note(980,t,.08,"square",.05);if(n==="tink")note(1400,t,.04,"square",.04);
  if(n==="boom")note(170,t,.2,"sawtooth",.11,45);if(n==="base"){note(110,t,.6,"sawtooth",.2,28);note(70,t,.5,"triangle",.3,30)}
  if(n==="ram"){note(90,t,.7,"sawtooth",.18,30);note(260,t,.3,"square",.07,60)}
  if(n==="tick")note(620,t,.05,"triangle",.06,340);if(n==="charge")note(300,t,.5,"square",.04,1200);if(n==="wall"){note(1000,t,.5,"sawtooth",.07,90);note(140,t,.9,"triangle",.14,110)}
  if(n==="enemy")note(380,t,.12,"triangle",.12,200);if(n==="stun")note(520,t,.4,"square",.06,90);if(n==="break")[84,79,72].forEach((m,i)=>note(hz(m),t+i*.05,.12,"square",.07))}
// marcha en mi menor, 4/4, corcheas; 0 = silencio
const ML=[64,0,64,67,0,66,64,0, 59,0,62,64,0,0,0,0, 64,0,64,71,0,69,67,0, 66,0,63,66,0,0,0,0,
          67,0,69,71,0,74,71,0, 72,0,67,64,0,0,67,0, 66,64,63,0,59,0,63,66, 64,0,0,0,59,0,0,0];
const MB=[40,40,43,38,40,45,35,40, 43,43,36,36,47,35,40,40];
const song={play(b,t){const i=b%64,n=MB[i/4|0],d=.17;if(ML[i])note(hz(ML[i]),t,d*1.3,"square",.045);
  if(i%2===0)note(hz(i%4?n+12:n),t,d*.9,"triangle",.2);if(i%4===2)note(190,t,.05,"sawtooth",.05,90);return d}};
/* ---------- Partida ---------- */
const HELP="Dispara a todo lo que baja antes de que llegue a tus casas; mantén FUEGO y suelta para un cañonazo.";
function start(){audio();fresh();$("menu").classList.remove("v");$("alto").classList.add("v");fit();closeOv("ov2");on=true;setSong(song);music(true);draw(0);hud();
  if(store.get("alto.seen2","")!=="1"){store.set("alto.seen2","1");pause(true)}}
function letGo(){held.l=held.r=held.f=false;for(const b of["aL","aR","aF"])$(b).classList.remove("on")}
function pause(first){if(!on)return;on=false;music(false);letGo();g.load=0;overlay(first?"Cómo se juega":"Pausa",HELP,[[first?"Empezar":"Seguir",resume],["Menú",leave]],"ov2")}
function resume(){audio();on=true;closeOv("ov2");music(true)}
const res=()=>({p:g.score,l:g.wave,s:g.kills,ms:g.ms});
function over(){g.state="over";on=false;music(false);letGo();draw(0);hud();if(ac)[52,50,47,40].forEach((m,i)=>note(hz(m),ac.currentTime+i*.2,.35,"triangle",.25));
  finish("alto",g,res(),rec=>overlay(rec?"¡Nuevo récord!":"La base ha caído",`${g.score} puntos · oleada ${g.wave} · ${g.kills} bajas`,[["Otra vez",start],["Menú",leave]],"ov2"))}
function leave(){on=false;music(false);letGo();const go=()=>{closeOv("ov2");$("alto").classList.remove("v");menu()};g&&g.score&&!g.saved?finish("alto",g,res(),go):go()}
function hold(id,k,f,u){const b=$(id);b.addEventListener("pointerdown",e=>{e.preventDefault();if(!on)return;try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add("on");held[k]=true;f&&f()});
  for(const v of["pointerup","pointercancel","lostpointercapture"])b.addEventListener(v,()=>{b.classList.remove("on");if(u)u();held[k]=false})}
hold("aL","l");hold("aR","r");hold("aF","f",press,()=>on?release():0);
$("goA").onclick=start;$("aPau").onclick=()=>pause();$("aMus").onclick=()=>toggleMusic(on);
const K={ArrowLeft:"l",ArrowRight:"r"};
addEventListener("keydown",e=>{if(!on||e.target.tagName==="INPUT")return;if(K[e.key]){held[K[e.key]]=true;e.preventDefault()}if(e.key===" "){e.preventDefault();if(!e.repeat)press()}if(e.key==="p")pause()});
addEventListener("keyup",e=>{if(K[e.key])held[K[e.key]]=false;if(e.key===" "&&on)release()});
addEventListener("resize",fit);document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
requestAnimationFrame(function f(now){const d=Math.min(.05,(now-last)/1000);last=now;if(on){update(d);if(on){draw(now);hud()}}requestAnimationFrame(f)});
return{get g(){return g},held,update,fresh,press,release,add,start,over,draw,hud,set on(v){on=v}};
})();
