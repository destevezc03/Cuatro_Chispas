"use strict";
/* APAGÓN: enciende todas las farolas del barrio antes de que te pillen las sombras. */
const Apagon=(()=>{
const VW=160,VH=206,CO=5,RO=6,DX=32,DY=34,X=c=>16+c*DX,Y=r=>18+r*DY,FLARE=4;
const DIR={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]},OP={u:"d",d:"u",l:"r",r:"l"};
// calles cortadas de cada barrio: h = hacia la derecha, v = hacia abajo, con columna y fila
const MAPS=["v20 v21","v12 v14 v22 v32 v34","h01 h02 h14 h24 h31 h32","v13 v14 v21 v22 v33 v34","h01 h04 h31 h34 v20 v22","h01 h31 v10 v13 v21 v24 v30 v33","h01 h03 h04 h31 h33 h34 v12 v23 v32","h03 h04 h33 h34 v10 v14 v22 v30 v34"].map(s=>new Set(s.split(" ")));
// las dos farolas azules de cada barrio
const BLUE=[[10,19],[7,22],[5,24],[12,16],[11,18],[6,23],[15,14],[2+5,17]];
let g=null,on=false,last=0;
const R=(a,b)=>a+Math.random()*(b-a),id=(c,r)=>r*CO+c;
function road(n,k,m=g.map){let c=n%CO,r=n/CO|0;const [x,y]=DIR[k],C=c+x,Q=r+y;if(C<0||Q<0||C>=CO||Q>=RO)return -1;
  return m.has(x?"h"+Math.min(c,C)+r:"v"+c+Math.min(r,Q))?-1:id(C,Q)}
const exits=n=>Object.keys(DIR).filter(k=>road(n,k)>=0);
// a: esquina de salida, b: de llegada (o -1 si está parado), p: píxeles recorridos
const len=o=>o.dir==="l"||o.dir==="r"?DX:DY;
const pos=o=>{const f=o.b<0?0:o.p/len(o),c=o.a%CO,r=o.a/CO|0,C=o.b<0?c:o.b%CO,Q=o.b<0?r:o.b/CO|0;return[X(c)+(X(C)-X(c))*f,Y(r)+(Y(Q)-Y(r))*f]};
function turn(o){[o.a,o.b]=[o.b,o.a];o.p=len(o)-o.p;o.dir=OP[o.dir]}
function fresh(){g={score:0,lvl:0,lives:3,n:0,ms:0,extra:10000,fx:[],pop:[],state:"play"};next()}
function next(){g.lvl++;g.map=MAPS[(g.lvl-1)%MAPS.length];g.lit=Array(CO*RO).fill(false);g.fl=Array(CO*RO).fill(0);g.secs=0;g.blue=BLUE[(g.lvl-1)%BLUE.length];place("BARRIO "+g.lvl)}
function place(msg){g.p={a:id(2,5),b:-1,p:0,dir:"u",want:null};g.wait=1.5;g.msg=msg;g.ray=null;g.fl.fill(0);light(g.p.a);
  const k=Math.min(5,2+((g.lvl-1)/2|0));g.sh=[id(0,0),id(4,0),id(2,0),id(0,1),id(4,1)].slice(0,k).map((a,i)=>({a,b:-1,p:0,dir:"d",smart:[.85,.55,.7,.4,.75][i],t:i}))}
function light(n){if(g.lit[n])return;g.lit[n]=true;g.fl[n]=FLARE;g.n++;g.score+=20;const x=X(n%CO),y=Y(n/CO|0);for(let i=0;i<8;i++)g.fx.push({x,y,vx:R(-35,35),vy:R(-35,35),l:R(.2,.45)});snd("lamp");if(g.blue.includes(n))flash(n)}
// farola azul: un solo rayo por sus calles rectas, hasta donde se cortan
function flash(n){const e={};for(const k in DIR){let m=n;while(road(m,k)>=0)m=road(m,k);e[k]=m}
  g.ray={x:X(n%CO),y:Y(n/CO|0),x1:X(e.l%CO),x2:X(e.r%CO),y1:Y(e.u/CO|0),y2:Y(e.d/CO|0),l:.5,k:0};snd("ray")}
function burn(d){const a=g.ray;if(!a)return;
  for(const o of g.sh){if(o.gone>0)continue;const [x,y]=pos(o);
    if(Math.abs(y-a.y)<5&&x>a.x1-6&&x<a.x2+6||Math.abs(x-a.x)<5&&y>a.y1-6&&y<a.y2+6){
      const v=200*2**Math.min(3,a.k++);g.score+=v;o.gone=5;g.pop.push({x,y,v,l:1});snd("burn");for(let i=0;i<14;i++)g.fx.push({x,y,vx:R(-45,45),vy:R(-45,45),l:R(.3,.6)})}}
  if((a.l-=d)<=0)g.ray=null}
function back(o){const [px,py]=pos(g.p);const n=[0,2,4,25,29].reduce((a,b)=>{const f=n=>Math.hypot(X(n%CO)-px,Y(n/CO|0)-py);return f(b)>f(a)?b:a});o.a=n;o.b=-1;o.p=0}
function walk(d){const o=g.p;let m=48*d;
  if(o.b>=0&&o.want===OP[o.dir])turn(o);
  while(m>0){
    if(o.b<0){const k=o.want&&road(o.a,o.want)>=0?o.want:o.moving&&road(o.a,o.dir)>=0?o.dir:null;if(!k){o.moving=false;return}o.dir=k;o.b=road(o.a,k);o.p=0;o.moving=true}
    const q=Math.min(m,len(o)-o.p);o.p+=q;m-=q;if(o.p>=len(o)-1e-6){o.a=o.b;o.b=-1;o.p=0;light(o.a)}}
}
function stalk(o,d){let m=Math.min(44,30+1.6*(g.lvl-1))*d;o.t+=d;
  if(o.b>=0&&g.fl[o.b]>0)turn(o); // la luz recién encendida le corta el paso
  while(m>0){
    if(o.b<0){let ks=exits(o.a).filter(k=>g.fl[road(o.a,k)]<=0);const fw=ks.filter(k=>k!==OP[o.dir]);if(fw.length)ks=fw;if(!ks.length)return;
      const [px,py]=pos(g.p),dist=k=>{const n=road(o.a,k);return Math.abs(X(n%CO)-px)+Math.abs(Y(n/CO|0)-py)};
      o.dir=Math.random()<o.smart?ks.reduce((a,b)=>dist(b)<dist(a)?b:a):ks[Math.random()*ks.length|0];o.b=road(o.a,o.dir);o.p=0}
    const q=Math.min(m,len(o)-o.p);o.p+=q;m-=q;if(o.p>=len(o)-1e-6){o.a=o.b;o.b=-1;o.p=0}}
}
function update(d){
  if(g.state!=="play")return;g.ms+=d*1000;for(const p of g.fx){p.l-=d;p.x+=p.vx*d;p.y+=p.vy*d}g.fx=g.fx.filter(p=>p.l>0);
  if(g.wait>0){g.wait-=d;return}g.secs+=d;for(let i=0;i<g.fl.length;i++)g.fl[i]-=d;
  walk(d);if(g.score>=g.extra){g.extra+=10000;g.lives=Math.min(5,g.lives+1);snd("extra")}
  if(g.lit.every(Boolean)){g.score+=500+Math.max(0,60-Math.floor(g.secs))*10;snd("clear");next();return}
  burn(d);for(const p of g.pop)p.l-=d;g.pop=g.pop.filter(p=>p.l>0);
  const [px,py]=pos(g.p);
  for(const o of g.sh){if(o.gone>0){if((o.gone-=d)<=0)back(o);continue}stalk(o,d);const [x,y]=pos(o);if(Math.hypot(x-px,y-py)<9){g.lives--;snd("hurt");if(g.lives<=0){over();return}place("OTRA VEZ");return}}
}
/* ---------- Dibujo ---------- */
const cv=$("cv4"),c=cv.getContext("2d"),q=(f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h)};
// fondo, calle, línea, parque y tejados de cada ambiente
const TH=[
 {b:"#161a2c",s:"#2b3048",l:"#454c6b",k:"#24452f",r:[["#7a3f4e","#93566a","#5a2c39"],["#4f5a7d","#68759c","#39425e"],["#7d6242","#9c7f59","#5b452c"]]},
 {b:"#0f2430",s:"#1f4252",l:"#38687c",k:"#17607a",r:[["#b5653f","#d28a5f","#84452a"],["#c9b58a","#e6d8b4","#938059"],["#4d8a86","#6fb0aa","#33625f"]]},
 {b:"#2a1a2e",s:"#463049",l:"#6d4c70",k:"#5b6a2c",r:[["#a34a3c","#c96f5a","#742f25"],["#c08a3a","#e0ae5e","#8a6024"],["#6b4a7d","#8d68a2","#4b325a"]]},
 {b:"#2a3340",s:"#465364",l:"#6f7f93",k:"#dfe8ee",r:[["#c4d2dc","#f2f7fa","#8a9aa8"],["#8a5a52","#eef4f7","#633e38"],["#5c6f8a","#eef4f7","#414f64"]]}];
function wolf(o){const [a,b]=pos(o),x=Math.round(a),y=Math.round(b),s=o.dir==="l"?-1:1,w=(o.t*8|0)%2; // lobo de humo
  q("#0b0a14",x-6,y-3,11,6);q("#0b0a14",x+(s>0?3:-7),y-6,5,6);q("#0b0a14",x+(s>0?3:-7),y-8,1,2);q("#0b0a14",x+(s>0?7:-3),y-8,1,2);
  for(const i of[-5,-1,3])q("#0b0a14",x+i,y+3,2,w?3:2);q("#0b0a14",x-s*8-(s<0?0:1),y-5+w,3,2);q("#c77bff",x+(s>0?5:-6),y-4,2,1);q("#3a2f58",x-4,y-3,7,1)}
function man(){const [a,b]=pos(g.p),x=Math.round(a),y=Math.round(b),w=g.p.b>=0&&(g.ms/110|0)%2;
  q("#20242e",x-3,y+4-w,2,3);q("#20242e",x+1,y+3+w,2,3);q("#d9a441",x-4,y-2,8,6);q("#f0c49a",x-2,y-6,5,4);q("#3b6ea8",x-3,y-8,7,2);q("#3b6ea8",x+(g.p.dir==="l"?-5:3),y-7,3,1);
  q("#8d99a0",x+5,y-9,1,13);q((g.ms/120|0)%2?"#ffd94a":"#ff9a3a",x+4,y-12,3,3)}
function draw(now){
  const th=TH[(g.lvl-1)%TH.length];q(th.b,0,0,VW,VH);
  const st=(x,y,w,h)=>q(th.s,x,y,w,h);
  for(let n=0;n<CO*RO;n++){const x=X(n%CO),y=Y(n/CO|0);st(x-7,y-7,14,14);if(road(n,"r")>=0)st(x,y-7,DX,14);if(road(n,"d")>=0)st(x-7,y,14,DY)}
  for(let n=0;n<CO*RO;n++){const x=X(n%CO),y=Y(n/CO|0);for(const [k,h] of[["r",1],["d",0]])if(road(n,k)>=0){const lit=g.lit[n]&&g.lit[road(n,k)];for(let i=10;i<(h?DX:DY)-8;i+=5)q(lit?"#b9934a":th.l,h?x+i:x,h?y:y+i,h?2:1,h?1:2)}}
  for(let r=0;r<RO-1;r++)for(let i=0;i<CO-1;i++){const x=X(i)+7,y=Y(r)+7,[m,l,k]=th.r[(i*3+r*5+g.lvl)%3];
    q(k,x+1,y+1,DX-16,DY-16);q(m,x+1,y+1,DX-16,DY-18);q(l,x+1,y+1,DX-16,2);q(k,x+1,y+9,DX-16,1);q(k,x+4+(i+r)%3*3,y+4,4,4);q("#161a2c",x+5+(i+r)%3*3,y+5,2,2)}
  for(const m of g.map){const h=m[0]==="h",x=X(+m[1]),y=Y(+m[2]); // calle cortada: jardín
    if(h){q(th.k,x+8,y-6,DX-16,12);for(let i=0;i<3;i++)q(th.b,x+10+i*5,y-3+i%2*4,2,2)}else{q(th.k,x-6,y+8,12,DY-16);for(let i=0;i<3;i++)q(th.b,x-3+i%2*4,y+10+i*5,2,2)}}
  if(g.ray){const a=g.ray,w=(now/50|0)%2?5:3;c.globalAlpha=.55;q("#4fb8ff",a.x1-6,a.y-w,a.x2-a.x1+12,2*w);q("#4fb8ff",a.x-w,a.y1-6,2*w,a.y2-a.y1+12);c.globalAlpha=1;q("#e8f7ff",a.x1-6,a.y-1,a.x2-a.x1+12,2);q("#e8f7ff",a.x-1,a.y1-6,2,a.y2-a.y1+12)}
  for(let n=0;n<CO*RO;n++){const x=X(n%CO),y=Y(n/CO|0),f=g.fl[n]>0;
    if(f){const k=11+((now/90|0)%2);c.globalAlpha=g.fl[n]<1?.3:.5;q("#ffd94a",x-k,y-k,2*k,2*k);c.globalAlpha=1}
    if(g.lit[n]){q("#8a6420",x-5,y-5,10,10);q("#ffd94a",x-3,y-3,6,6);q("#fff6c0",x-1,y-1,2,2)}else if(g.blue.includes(n)){const p=(now/250|0)%2;q("#123a66",x-6,y-6,12,12);q(p?"#4fb8ff":"#2f86d6",x-4,y-4,8,8);q("#e8f7ff",x-1,y-1,2,2)}else{q("#0f1220",x-3,y-3,6,6);q("#5f678c",x-2,y-2,4,4)}}
  for(const o of g.sh)if(!(o.gone>0))wolf(o);man();for(const p of g.fx)q("#fff2c0",p.x,p.y,2,2);
  for(const p of g.pop){c.fillStyle="#e8f7ff";text(c,String(p.v),Math.max(2,Math.min(VW-32,p.x-15)),p.y-14+p.l*6,2)}
  if(g.wait>0){const w=g.msg.length*10;q("#161a2c",80-w/2-6,94,w+10,18);c.fillStyle="#ffb238";text(c,g.msg,80-w/2,98,2)}
}
function hud(){$("cSc").textContent=g.score;$("cFa").textContent=g.lit.filter(Boolean).length+"/"+CO*RO;$("cLi").textContent="♥".repeat(Math.max(0,g.lives))||"0"}
function fit(){const w=$("wrap4"),d=devicePixelRatio||1,k=Math.min(w.clientWidth/VW,w.clientHeight/VH),f=Math.max(1,Math.floor(k*d))/d,s=f<k*.88?k:f;cv.style.width=VW*s+"px";cv.style.height=VH*s+"px"}
/* ---------- Sonido propio ---------- */
function snd(n){if(!ac||!on)return;const t=ac.currentTime;
  if(n==="lamp"){note(660,t,.06,"square",.05,990);note(1320,t+.06,.1,"triangle",.09)}
  if(n==="ray"){note(1500,t,.4,"sawtooth",.08,120);note(300,t,.3,"square",.05,1200)}if(n==="burn")[79,74,67].forEach((m,i)=>note(hz(m),t+i*.05,.1,"square",.07));
  if(n==="hurt")[58,52,46,40].forEach((m,i)=>note(hz(m),t+i*.1,.16,"sawtooth",.1));
  if(n==="extra")[72,76,79,84].forEach((m,i)=>note(hz(m),t+i*.05,.1,"square",.06));
  if(n==="clear")[62,66,69,74,78,81].forEach((m,i)=>note(hz(m),t+i*.07,.15,"square",.08))}
// si menor, sigilosa, corcheas; 0 = silencio
const L=[59,0,62,0,0,61,59,0, 54,0,0,57,0,0,0,0, 59,0,62,0,0,64,66,0, 65,0,0,61,0,0,0,0,
         67,0,66,0,64,0,0,62, 64,0,61,0,57,0,0,0, 62,61,59,0,58,0,61,0, 59,0,0,54,0,0,59,0];
const B=[35,42,42,37,35,38,41,37,43,40,45,42,40,42,35,35];
const song={play(b,t){const i=b%64,n=B[i/4|0],d=.165;if(L[i])note(hz(L[i]),t,d*1.4,"square",.045);if(i%2===0)note(hz(n+(i%4?7:0)),t,d*.7,"triangle",.2);return d}};
/* ---------- Partida ---------- */
const HELP="Enciende todas las farolas sin que te pillen; las azules lanzan un rayo que deshace las sombras en línea.";
function start(){audio();fresh();$("menu").classList.remove("v");$("apag").classList.add("v");fit();closeOv("ov4");on=true;setSong(song);music(true);draw(0);hud();
  if(store.get("apagon.seen2","")!=="1"){store.set("apagon.seen2","1");pause(true)}}
function pause(first){if(!on)return;on=false;music(false);overlay(first?"Cómo se juega":"Pausa",HELP,[[first?"Empezar":"Seguir",resume],["Menú",leave]],"ov4")}
function resume(){audio();on=true;closeOv("ov4");music(true)}
const res=()=>({p:g.score,l:g.lvl,s:g.n,ms:g.ms});
function over(){g.state="over";on=false;music(false);draw(0);hud();
  finish("apagon",g,res(),rec=>overlay(rec?"¡Nuevo récord!":"Fin de la partida",`${g.score} puntos · barrio ${g.lvl}`,[["Otra vez",start],["Menú",leave]],"ov4"))}
function leave(){on=false;music(false);const go=()=>{closeOv("ov4");$("apag").classList.remove("v");menu()};g&&g.score&&!g.saved?finish("apagon",g,res(),go):go()}
const go=k=>{if(on)g.p.want=k};
for(const [b,k] of[["dU","u"],["dD","d"],["dL","l"],["dR","r"]])$(b).addEventListener("pointerdown",e=>{e.preventDefault();go(k)});
$("goC").onclick=start;$("cPau").onclick=()=>pause();$("cMus").onclick=()=>toggleMusic(on);
addEventListener("keydown",e=>{const k={ArrowUp:"u",ArrowDown:"d",ArrowLeft:"l",ArrowRight:"r"}[e.key];if(on&&k){e.preventDefault();go(k)}if(on&&e.key==="p")pause()});
addEventListener("resize",fit);document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
requestAnimationFrame(function f(now){const d=Math.min(.05,(now-last)/1000);last=now;if(on){update(d);if(on){draw(now);hud()}}requestAnimationFrame(f)});
return{get g(){return g},update,fresh,over,road,MAPS,set on(v){on=v}};
})();
