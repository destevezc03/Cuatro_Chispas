"use strict";
/* BOMBERO: apaga todas las brasas que botan sin que te toquen. */
const Bombero=(()=>{
const VW=160,VH=224,FL=206,GR=170,RAD=7,HITS=9; // HITS: gotas para bajar un color
let g=null,on=false,last=0;const held={l:false,r:false,f:false};
const R=(a,b)=>a+Math.random()*(b-a);
// repisas [x,y,ancho] de cada pantalla; se repiten en bucle
const ROOMS=[[],[[60,120,40]],[[0,130,34],[126,130,34]],[[20,96,30],[110,140,30]],[[0,100,28],[66,146,28],[132,100,28]],[[40,84,80]]];
function fresh(){g={x:80,dir:1,em:[],dr:[],fx:[],ledge:[],score:0,lvl:0,lives:3,extra:10000,out:0,tank:1,emit:0,safe:0,wait:0,ms:0,cube:null,ct:12,state:"play",msg:""};next()}
function next(){const n=++g.lvl;g.ledge=ROOMS[(n-1)%ROOMS.length];g.em=[];g.dr=[];g.cube=null;g.tank=1;g.x=80;g.wait=1.5;g.msg="PANTALLA "+n;
  const k=Math.min(8,1+Math.floor(n*.4)),sp=Math.min(1.8,1+.035*(n-1));
  for(let i=0;i<k;i++){const s=i%2?1:-1;g.em.push({x:80+s*R(34,66),y:24+i*5,vx:s*R(16,30)*sp,vy:0,h:R(95,140),st:3,c:0,t:R(0,6)})}}
function boom(x,y,c,n){for(let i=0;i<n;i++)g.fx.push({x,y,vx:R(-40,40),vy:R(-60,10),l:R(.25,.6),c})}
function update(d){
  if(g.state!=="play")return;g.ms+=d*1000;
  for(const p of g.fx){p.l-=d;p.x+=p.vx*d;p.y+=p.vy*d}g.fx=g.fx.filter(p=>p.l>0);
  if(g.wait>0){g.wait-=d;return}g.safe-=d;
  const mv=(held.r?1:0)-(held.l?1:0);if(mv)g.dir=mv;g.x=Math.max(7,Math.min(VW-7,g.x+mv*(held.f?80:104)*d));
  if(held.f&&g.tank>0){g.tank=Math.max(0,g.tank-.36*d);g.emit-=d;while(g.emit<=0){g.emit+=.055;g.dr.push({x:g.x+g.dir*4+R(-1,1),y:FL-18});snd("water")}}
  else if(!held.f)g.tank=Math.min(1,g.tank+.42*d);
  for(const q of g.dr){const y0=q.y;q.y-=250*d;if(g.ledge.some(([x,y,w])=>q.x>x&&q.x<x+w&&y0>=y+6&&q.y<y+6))q.gone=true;
    for(const e of g.em)if(!q.gone&&!e.out&&Math.abs(q.x-e.x)<RAD+1&&Math.abs(q.y-e.y)<RAD+2){q.gone=true;boom(q.x,q.y,"#bfe8ff",2);
      if(++e.c>=HITS){e.c=0;e.st--;g.score+=10;if(e.st<=0){e.out=true;g.out++;g.score+=100;boom(e.x,e.y,"#c9c4b8",16);snd("out")}else snd("cool")}}
    if(q.y<-4)q.gone=true}
  g.dr=g.dr.filter(q=>!q.gone);
  for(const e of g.em){if(e.out)continue;e.t+=d;const y0=e.y;e.vy+=GR*d;e.x+=e.vx*d;e.y+=e.vy*d;
    if(e.x<RAD){e.x=RAD;e.vx=Math.abs(e.vx)}if(e.x>VW-RAD){e.x=VW-RAD;e.vx=-Math.abs(e.vx)}
    if(e.y<RAD){e.y=RAD;e.vy=Math.abs(e.vy)}
    if(e.y>FL-RAD){e.y=FL-RAD;e.vy=-Math.sqrt(2*GR*e.h);snd("hop")}
    for(const [x,y,w] of g.ledge)if(e.x>x-3&&e.x<x+w+3){
      if(e.vy>0&&y0+RAD<=y+1&&e.y+RAD>y){e.y=y-RAD;e.vy=-Math.sqrt(2*GR*Math.min(48,y-14))}
      else if(e.vy<0&&y0-RAD>=y+5&&e.y-RAD<y+6){e.y=y+6+RAD;e.vy=Math.abs(e.vy)*.6}}
    if(g.safe<=0&&Math.abs(e.x-g.x)<RAD+1&&e.y+RAD>FL-13){hit();if(g.state!=="play")return}
  }
  g.em=g.em.filter(e=>!e.out);
  if((g.ct-=d)<=0&&!g.cube){g.ct=R(16,26);g.cube={x:R(14,VW-14),y:-8,l:6}}
  if(g.cube){const c=g.cube;c.y=Math.min(FL-5,c.y+60*d);if(c.y>=FL-5)c.l-=d;if(Math.abs(c.x-g.x)<11&&c.y>FL-20){g.score+=300;g.tank=1;boom(c.x,c.y,"#bfe8ff",12);snd("cube");g.cube=null}else if(c.l<=0)g.cube=null}
  if(g.score>=g.extra){g.extra+=10000;g.lives=Math.min(5,g.lives+1);snd("cube")} // vida extra cada 10000
  if(!g.em.length){g.score+=500;snd("clear");next()}
}
function hit(){g.lives--;g.safe=3;boom(g.x,FL-8,"#ffb238",20);snd("hurt");if(g.lives<=0)over()}
/* ---------- Dibujo ---------- */
const cv=$("cv3"),c=cv.getContext("2d"),q=(f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h)};
const EC={3:["#ffd94a","#fff6c0","#f08428"],2:["#f08428","#ffc070","#b8401c"],1:["#c43a2a","#f07858","#6e1c18"]};
function ember(e){const [m,l,d]=EC[e.st],x=Math.round(e.x),y=Math.round(e.y);
  q(d,x-4,y-7,8,14);q(d,x-7,y-4,14,8);q(d,x-6,y-6,12,12);q(m,x-5,y-4,10,8);q(m,x-3,y-6,6,12);q(l,x-3,y-4,3,3);
  q("#2a1210",x-3,y,2,2);q("#2a1210",x+2,y,2,2); // carita
  const f=(e.t*9|0)%3;q(m,x-3+f*2,y-10,2,3);q(l,x-1+f,y-8,1,2)}
function man(x){x=Math.round(x);const w=(held.l||held.r)&&(g.ms/110|0)%2,s=g.dir;
  q("#20303a",x-4,FL-3-(w?1:0),3,3+(w?1:0));q("#20303a",x+1,FL-3,3,w?2:3);
  q("#2f8f83",x-4,FL-11,8,8);q("#ffe08a",x-4,FL-7,8,1);q("#f0c49a",x-3,FL-15,6,4);
  q("#e86a3a",x-4,FL-18,8,3);q("#e86a3a",x-5,FL-16,10,1);q("#20303a",x+(s>0?1:-2),FL-14,1,1);
  q("#8d99a0",x+s*4-1,FL-17,2,9)}
function draw(now){
  q("#1a2140",0,0,VW,VH);for(let i=0;i<22;i++)q("#5a6494",i*37%VW,(i*i*13)%70,1,1);
  for(let b=0;b<4;b++){const h=[96,130,84,116][b],x=b*40;q(b%2?"#252d52":"#2b3560",x,FL-h,40,h);
    for(let j=0;j<h/18-1;j++)for(let i=0;i<3;i++)q((b*7+j*3+i*5)%4?"#1c2344":"#7c7548",x+6+i*11,FL-h+8+j*18,6,8)}
  q("#4b4f5c",0,FL,VW,VH-FL);q("#6d7280",0,FL,VW,2);
  for(const [x,y,w] of g.ledge){q("#8a4630",x,y,w,6);q("#b8694a",x,y,w,1);for(let i=6;i<w;i+=8)q("#5c2c1e",x+i,y+1,1,5)}
  for(const d of g.dr){q("#6db9dc",d.x-1,d.y,2,6);q("#dff4ff",d.x-1,d.y,1,3)}
  if(g.cube){const x=g.cube.x,y=g.cube.y;if(g.cube.l>2||(now/90|0)%2){q("#c9d2d8",x-5,y-5,10,2);q("#3f9fd0",x-4,y-4,8,2);q("#8d99a0",x-4,y-2,8,7);q("#5f6a72",x+2,y-2,2,7)}}
  g.em.forEach(ember);if(g.safe<=0||(now/70|0)%2)man(g.x);
  for(const p of g.fx)q(p.c,p.x,p.y,2,2);
  q("#1a2140",8,FL+7,VW-16,6);q(g.tank<.25?"#e0453a":"#6db9dc",9,FL+8,Math.round((VW-18)*g.tank),4);
  if(g.wait>0){const w=g.msg.length*10;q("#1a2140",80-w/2-6,84,w+10,18);c.fillStyle="#ffb238";text(c,g.msg,80-w/2,88,2)}
}
function hud(){$("bSc").textContent=g.score;$("bLv").textContent=g.lvl;$("bLi").textContent="♥".repeat(Math.max(0,g.lives))||"0"}
function fit(){const w=$("wrap3"),d=devicePixelRatio||1,k=Math.min(w.clientWidth/VW,w.clientHeight/VH),f=Math.max(1,Math.floor(k*d))/d,s=f<k*.88?k:f;cv.style.width=VW*s+"px";cv.style.height=VH*s+"px"}
/* ---------- Sonido propio ---------- */
let wt=0;
function snd(n){if(!ac||!on)return;const t=ac.currentTime;
  if(n==="water"&&t>wt){wt=t+.09;note(R(900,1300),t,.05,"triangle",.05,500)}if(n==="hop")note(110,t,.05,"triangle",.08,70);
  if(n==="cool")note(500,t,.1,"square",.05,300);if(n==="out")[60,55,48].forEach((m,i)=>note(hz(m+12),t+i*.05,.1,"square",.07));
  if(n==="cube")[72,76,79,84].forEach((m,i)=>note(hz(m),t+i*.05,.1,"square",.06));if(n==="hurt")note(400,t,.45,"sawtooth",.12,60);
  if(n==="clear")[65,69,72,77,81].forEach((m,i)=>note(hz(m),t+i*.08,.16,"square",.08))}
// fa mayor, saltarina, corcheas; 0 = silencio
const L=[65,0,69,0,72,69,0,67, 0,70,0,67,64,0,60,0, 62,0,65,0,69,65,0,70, 0,69,67,0,65,0,0,0,
         77,0,0,74,72,0,69,0, 70,0,0,67,64,0,67,0, 69,65,0,62,58,0,62,64, 65,0,72,0,65,0,0,0];
const B=[41,48,36,43,38,45,36,41, 41,45,43,36,38,34,36,41];
const song={play(b,t){const i=b%64,n=B[i/4|0],d=.145;if(L[i])note(hz(L[i]),t,d*1.1,"square",.045);if(i%4===0)note(hz(n),t,d*1.4,"triangle",.22);if(i%4===2)note(hz(n+12),t,d*.8,"triangle",.12);return d}};
/* ---------- Partida ---------- */
const HELP="Apaga todas las brasas sin que te toquen.";
function start(){audio();fresh();$("menu").classList.remove("v");$("bomb").classList.add("v");fit();closeOv("ov3");on=true;setSong(song);music(true);draw(0);hud();
  if(store.get("bomb.seen","")!=="1"){store.set("bomb.seen","1");pause(true)}}
function letGo(){held.l=held.r=held.f=false;for(const b of["fL","fR","fA"])$(b).classList.remove("on")}
function pause(first){if(!on)return;on=false;music(false);letGo();overlay(first?"Cómo se juega":"Pausa",HELP,[[first?"Empezar":"Seguir",resume],["Menú",leave]],"ov3")}
function resume(){audio();on=true;closeOv("ov3");music(true)}
const res=()=>({p:g.score,l:g.lvl,s:g.out,ms:g.ms});
function over(){g.state="over";on=false;music(false);letGo();draw(0);hud();if(ac)[60,57,53,48].forEach((m,i)=>note(hz(m),ac.currentTime+.3+i*.2,.35,"triangle",.25));
  finish("bombero",g,res(),rec=>overlay(rec?"¡Nuevo récord!":"Fin de la partida",`${g.score} puntos · pantalla ${g.lvl}`,[["Otra vez",start],["Menú",leave]],"ov3"))}
function leave(){on=false;music(false);letGo();const go=()=>{closeOv("ov3");$("bomb").classList.remove("v");menu()};g&&g.score&&!g.saved?finish("bombero",g,res(),go):go()}
function hold(id,k){const b=$(id);b.addEventListener("pointerdown",e=>{e.preventDefault();if(!on)return;try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add("on");held[k]=true;if(k==="f")g.emit=0});
  for(const v of["pointerup","pointercancel","lostpointercapture"])b.addEventListener(v,()=>{b.classList.remove("on");held[k]=false})}
hold("fL","l");hold("fR","r");hold("fA","f");
$("goB").onclick=start;$("fPau").onclick=()=>pause();$("fMus").onclick=()=>toggleMusic(on);
const K={ArrowLeft:"l",ArrowRight:"r"," ":"f"};
addEventListener("keydown",e=>{if(!on)return;if(K[e.key]){held[K[e.key]]=true;e.preventDefault()}if(e.key==="p")pause()});
addEventListener("keyup",e=>{if(K[e.key])held[K[e.key]]=false});
addEventListener("resize",fit);document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
requestAnimationFrame(function f(now){const d=Math.min(.05,(now-last)/1000);last=now;if(on){update(d);if(on){draw(now);hud()}}requestAnimationFrame(f)});
return{get g(){return g},held,update,fresh,over,set on(v){on=v}};
})();
