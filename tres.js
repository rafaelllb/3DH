/* Camada 3D. Sem WebGL, os jogos 2D continuam valendo. */
(()=>{if(!window.THREE)return;let R;try{R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}catch(e){return}
R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.shadowMap.enabled=true;
const cv=R.domElement;cv.style.cssText='width:100%;border-radius:18px;display:block;touch-action:none';
const T=THREE,mats={};
const mat=c=>mats[c]||(mats[c]=new T.MeshStandardMaterial({color:c,roughness:.6,flatShading:true}));
function mesh(g,c,x=0,y=0,z=0,p){const m=new T.Mesh(g,typeof c==='object'?c:mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;if(p)p.add(m);return m}
const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
const ball=(r,c,x,y,z,p)=>mesh(new T.SphereGeometry(r,16,12),c,x,y,z,p);
const cone=(r,h,c,x,y,z,p,n=10)=>mesh(new T.ConeGeometry(r,h,n),c,x,y,z,p);
const cyl=(r,h,c,x,y,z,p)=>mesh(new T.CylinderGeometry(r,r,h,12),c,x,y,z,p);
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p&&p.add(g);return g};
let prev;const drop=o=>{if(!o)return;o.traverse(x=>x.geometry&&x.geometry.dispose());o.parent&&o.parent.remove(o)};
function stage(holder,{bg=0xbfe6ff,pos=[0,8,7],look=[0,0,0],ratio=1,fov=45}={}){
if(prev)prev.traverse(x=>x.geometry&&x.geometry.dispose());const scene=prev=new T.Scene();scene.background=new T.Color(bg);
const cam=new T.PerspectiveCamera(fov,1/ratio,.1,100);cam.position.set(...pos);cam.lookAt(...look);
scene.add(new T.HemisphereLight(0xffffff,0x556655,.75));const d=new T.DirectionalLight(0xffffff,.7);d.position.set(4,10,6);d.castShadow=true;
Object.assign(d.shadow.camera,{left:-10,right:10,top:10,bottom:-10});d.shadow.mapSize.set(1024,1024);scene.add(d);
const el=$(holder),w=el.clientWidth||340;R.setSize(w,w*ratio,false);el.append(cv);cv.onpointerdown=cv.onpointermove=null;
const S={scene,cam,draw:()=>R.render(scene,cam),
ray(e,y=0){const b=cv.getBoundingClientRect(),r=new T.Raycaster();r.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);S.rc=r;const p=new T.Vector3();r.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),p);return p},
pick(e,list){S.ray(e);const h=S.rc.intersectObjects(list,true)[0];if(!h)return -1;let o=h.object;while(o&&!list.includes(o))o=o.parent;return list.indexOf(o)}};return S}
function anim(S,f){loop(dt=>{if(f&&f(dt,performance.now()/1000)===false)return false;S.draw()})}

/* modelos */
function capivara(p){const g=group(p),c=0x9a6a3f,d=0x6e4a2a;ball(.34,c,0,.36,.05,g).scale.set(.95,.85,1.25);box(.34,.3,.38,c,0,.62,-.36,g);box(.26,.18,.14,d,0,.56,-.6,g);
for(const s of[-1,1]){box(.09,.11,.07,d,s*.13,.82,-.26,g);ball(.035,0x111111,s*.17,.68,-.48,g);for(const z of[-.18,.3])box(.13,.2,.14,d,s*.2,.1,z,g)}return g}
function car(p,color){const g=group(p);box(1,.3,.56,color,0,.3,0,g);box(.55,.26,.5,0xdff3ff,-.05,.56,0,g);box(.57,.06,.52,color,-.05,.71,0,g);
for(const x of[-.32,.32])for(const z of[-.29,.29])cyl(.14,.1,0x222222,x,.15,z,g).rotation.x=Math.PI/2;return g}
function tree(p,x,z){const g=group(p,x,0,z);cyl(.1,.4,0x7a5230,0,.2,0,g);cone(.45,.7,0x2f8f4e,0,.7,0,g,7);cone(.34,.6,0x3aa85c,0,1.08,0,g,7);return g}
function wizard(p){const g=group(p);cone(.34,.75,0x5b4bd6,0,.38,0,g);ball(.19,0xf2c7a0,0,.85,0,g);cyl(.3,.05,0x3d2f9e,0,.98,0,g);cone(.19,.45,0x3d2f9e,0,1.22,0,g);
cyl(.03,.95,0x7a5230,.38,.48,0,g);ball(.09,0xffd166,.38,1,0,g);for(const s of[-1,1])ball(.03,0x111111,s*.07,.87,.17,g);return g}
function eyes(g,x,y,z,r=.08){for(const s of[-1,1]){ball(r,0xffffff,s*x,y,z,g);ball(r*.5,0x111111,s*x,y,z+r*.75,g)}}
function dragon(p,c=0x3aa85c){const g=group(p);ball(.4,c,0,.45,0,g).scale.set(1,1.1,1);ball(.27,c,0,1.02,.14,g);box(.26,.14,.2,c,0,.95,.4,g);eyes(g,.12,1.12,.34);
for(const s of[-1,1]){cone(.06,.22,0xffe8b0,s*.14,1.3,.08,g);const w=cone(.34,.06,0x2b7a46,s*.55,.75,-.15,g,3);w.rotation.set(Math.PI/2,0,s*.5);box(.16,.14,.24,c,s*.22,.07,.14,g)}
const t=cone(.14,.6,c,0,.22,-.55,g);t.rotation.x=-Math.PI/2;return g}
function monster(p,m){if(m==='🐉')return dragon(p,0xc0392b);const g=group(p);
if(m==='🕷️'){ball(.32,0x333344,0,.45,0,g);ball(.2,0x444455,0,.46,.3,g);eyes(g,.09,.54,.45,.06);for(const s of[-1,1])for(let k=0;k<4;k++){const l=box(.55,.06,.06,0x222233,s*.45,.32,k*.17-.25,g);l.rotation.z=-s*.5}}
else if(m==='🦂'){ball(.3,0xe08a2e,0,.3,0,g).scale.set(1,.7,1.3);eyes(g,.1,.42,.36,.06);for(const s of[-1,1]){ball(.15,0xc9701c,s*.42,.28,.42,g);for(let k=0;k<3;k++)box(.3,.06,.06,0xc9701c,s*.36,.16,k*.2-.3,g)}
for(let k=0;k<5;k++)ball(.12-k*.012,0xe08a2e,0,.4+k*.17,-.4-Math.sin(k*.8)*.16,g);cone(.07,.2,0x8a2e1c,0,1.25,-.35,g).rotation.x=2}
else{ball(.36,0x8e44ad,0,.5,0,g);eyes(g,.14,.6,.3,.1);for(const s of[-1,1]){cone(.08,.3,0x6c3483,s*.22,.9,0,g);box(.15,.18,.2,0x6c3483,s*.2,.09,0,g)}}return g}
function star(p){const s=new T.Shape();for(let k=0;k<10;k++){const a=k*Math.PI/5+Math.PI/2,r=k%2?.55:1.2;k?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
const g=group(p);mesh(new T.ExtrudeGeometry(s,{depth:.35,bevelEnabled:true,bevelSize:.08,bevelThickness:.1}),0xffc933,0,0,-.17,g);return g}
function bee(p){const g=group(p);[0xffc933,0x222222,0xffc933,0x222222].forEach((c,k)=>cyl([.55,.7,.65,.4][k],.36,c,k*.36-.54,0,0,g).rotation.z=Math.PI/2);ball(.45,0x222222,-.95,0,0,g);eyes(g,.2,0,0,.01);ball(.13,0xffffff,-1.15,.15,.35,g);ball(.07,0x111111,-1.18,.15,.46,g);
for(const s of[-1,1])ball(.5,0xdff3ff,.05,.75,s*.35,g).scale.set(.7,1,.18);cone(.1,.35,0x222222,.85,0,0,g).rotation.z=-Math.PI/2;return g}
function label(t){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(32,32,30,0,7);x.fill();x.fillStyle='#14321f';x.font='bold 36px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(t,32,35);
const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.scale.set(.8,.8,1);return s}
const COL=[0x2f7cf6,0xe5484d,0xffc933,0x30a46c];
function gem(p,k){const g=group(p);if(k===0)ball(.28,COL[0],0,0,0,g);else if(k===1)box(.45,.45,.45,COL[1],0,0,0,g);else if(k===2)cone(.3,.55,COL[2],0,0,0,g,4);else mesh(new T.OctahedronGeometry(.34),COL[3],0,0,0,g);return g}
const holder=(extra='')=>`<p id="hud"></p><div id="h3"></div>${extra}${back}`;

/* Travessia */
capy=function(){stop();screen(holder(`<div class="pad"><button id="l">◀</button><button id="u">▲</button><button id="r">▶</button></div>`));
const S=stage('h3',{pos:[0,7.4,7.4],look:[0,0,.3],ratio:1.1}),sc=S.scene;
for(let r=0;r<9;r++)box(14,.2,1,r===0?0x8fd694:r===4||r===8?0xa9cf8f:0x4a5560,0,-.1,r-4,sc);
for(const r of[5,6,7])for(let s=0;s<4;s++)box(.18,.02,.7,0xffffff,s*.34-.51,.01,r-4,sc);
for(const z of[-4,0,4])for(const x of[-3.6,3.6])tree(sc,x,z);
const goal=star(sc);goal.scale.setScalar(.35);
box(.1,1.2,.1,0x333333,1.6,.6,3.8,sc);const lamp=new T.MeshStandardMaterial({color:0xff4d4d,emissive:0x661111});ball(.24,lamp,1.6,1.35,3.8,sc);
let x=180,row=8,trips=0,early=0,bumps=0,sig=0,green=false,msg='',time=0,flashT=0,hop=0;
const me=capivara(sc);me.position.set(0,0,4);
const lanes=[1,2,3,5,6,7].map((r,i)=>({r,v:(i%2?-1:1)*(r<4?55+i*9:80),cars:[0,1].map(k=>{const o=car(sc,[0xe5484d,0xffc933,0x2f7cf6,0x8e44ad][rnd(4)]);if(i%2)o.rotation.y=Math.PI;return{x:k*210+rnd(90),o}})}));
function move(dr,dx){const nr=Math.max(0,Math.min(8,row+dr));if(row===8&&nr===7&&!green){early++;msg='✋ Sinal vermelho. Espere!';flashT=1.5;return}
row=nr;hop=1;x=Math.max(20,Math.min(340,x+dx));if(row===8||row===4)msg='';
if(row===0){trips++;if(trips===3)return done('🦫 Travessia da capivara',()=>capy(),'A capivara atravessou 3 vezes!',`3 travessias em ${Math.round(time)} s; saídas no vermelho ${early}; esbarrões ${bumps}`);row=8;x=180;green=false;sig=0;msg='Chegou! Mais uma.';flashT=1.5}}
$('u').onpointerdown=()=>move(-1,0);$('l').onpointerdown=()=>move(0,-45);$('r').onpointerdown=()=>move(0,45);
anim(S,(dt,t)=>{time+=dt;sig+=dt;flashT-=dt;hop=Math.max(0,hop-dt*5);if(sig>(green?4:3+trips*.5)){green=!green;sig=0}
lamp.color.set(green?0x3ddc6b:0xff4d4d);lamp.emissive.set(green?0x115522:0x661111);
for(const L of lanes){const low=L.r>4;for(const k of L.cars){let nx=k.x+L.v*(1+trips*.15)*dt;
if(low&&green){const st=L.v>0?110:250;if(L.v>0?(k.x<=st&&nx>st):(k.x>=st&&nx<st))nx=st}
if(low&&row===L.r&&Math.abs(nx-x)<40&&green)nx=k.x;if(nx>480)nx=-120;if(nx<-120)nx=480;k.x=nx;k.o.position.set((nx-180)/48,0,L.r-4);
if(row===L.r&&!(low&&green)&&Math.abs(k.x-x)<34){bumps++;row=low?8:4;x=180;msg='Ops! Olhe os dois lados.';flashT=1.5}}}
me.position.x+=((x-180)/48-me.position.x)*Math.min(1,dt*18);me.position.z+=(row-4-me.position.z)*Math.min(1,dt*18);me.position.y=Math.sin(hop*Math.PI)*.45;
goal.position.set(0,.7,-4);goal.rotation.y=t*2;$('hud').textContent=(flashT>0&&msg)||`Travessias: ${trips} de 3 · ${green?'🟢 VÁ':'🔴 PARE'}`})};

/* Nave */
ship=function(){stop();screen(holder('<p>Arraste o dedo para mover a nave.</p>'));
const S=stage('h3',{bg:0x0c1030,pos:[0,6,9.5],look:[0,0,-1.5],ratio:1.25}),sc=S.scene,K=['🔵 bola','🟥 cubo','🔺 pirâmide','💚 cristal'];
const dust=[];for(let k=0;k<90;k++)dust.push(ball(.04,0xffffff,rnd(200)/10-10,-1-rnd(30)/10,rnd(200)/10-12,sc));
const me=group(sc,0,0,3);ball(.6,0xc9d3e6,0,0,0,me).scale.set(1,.35,1);ball(.3,0x6be0ff,0,.2,0,me);for(let k=0;k<8;k++)ball(.07,0xffd166,Math.cos(k*.785)*.55,0,Math.sin(k*.785)*.55,me);
let x=0,t=60,target=0,change=12,spawn=0,items=[],good=0,bad=0,miss=0,warn=2;
cv.onpointerdown=cv.onpointermove=e=>{x=Math.max(-2.6,Math.min(2.6,S.ray(e).x))};
anim(S,(dt,now)=>{t-=dt;change-=dt;spawn-=dt;warn-=dt;
if(t<=0){done('🚀 Coletor estelar',()=>ship(),`Você coletou ${good} cristais certos!`,`certos ${good}; errados ${bad}; perdidos ${miss}`);return false}
if(change<=0){target=(target+1+rnd(3))%4;change=12;warn=2;items=items.filter(i=>i.o.position.z<-2?(drop(i.o),false):true)}
if(spawn<=0){spawn=.8;const k=Math.random()<.4?target:rnd(4),o=gem(sc,k);o.position.set(rnd(50)/10-2.5,0,-9);items.push({o,k})}
for(const i of items){const p=i.o.position;p.z+=(2.6+(60-t)*.03)*dt;i.o.rotation.x+=dt*2;i.o.rotation.y+=dt*2;
if(Math.abs(p.z-3)<.4&&Math.abs(p.x-me.position.x)<.7){i.gone=true;i.k===target?good++:bad++}else if(p.z>4.5){i.gone=true;if(i.k===target)miss++}if(i.gone)drop(i.o)}
items=items.filter(i=>!i.gone);me.position.x+=(x-me.position.x)*Math.min(1,dt*12);me.rotation.z=(me.position.x-x)*.2;me.rotation.y=now;
for(const d of dust){d.position.z+=dt*3;if(d.position.z>8)d.position.z=-12}
$('hud').textContent=`${warn>0?'⚠️ Agora':'Pegue só'}: ${K[target]} · Pontos: ${good} · ${Math.ceil(t)} s`})};

/* Cobrinha */
snake=function(){stop();screen(holder(`<div class="pad"><span></span><button data-d="0,-1">▲</button><span></span><button data-d="-1,0">◀</button><button data-d="0,1">▼</button><button data-d="1,0">▶</button></div>`));
const N=10,S=stage('h3',{pos:[0,11,7.5],look:[0,0,.4]}),sc=S.scene,at=v=>v-4.5;
for(let i=0;i<N;i++)for(let j=0;j<N;j++)box(.98,.2,.98,(i+j)%2?0x3f9457:0x4aa564,at(i),-.1,at(j),sc);
let body=[{x:5,y:5},{x:4,y:5}],dir=[1,0],nd=[1,0],n=1,wrong=0,acc=0,time=0,food=[],parts=[];
const free=()=>{let p;do p={x:rnd(N),y:rnd(N)};while(body.some(b=>b.x===p.x&&b.y===p.y)||food.some(f=>f.x===p.x&&f.y===p.y)||Math.abs(p.x-body[0].x)+Math.abs(p.y-body[0].y)<3);return p};
const place=v=>{const p=free(),o=label(v);o.position.set(at(p.x),.6,at(p.y));sc.add(o);food.push({...p,v,o})};
const fill=()=>{food.forEach(f=>drop(f.o));food=[];for(const v of[n,n+1,n+2])if(v<=10)place(v)};
function sync(){parts.forEach(drop);parts=body.map((b,i)=>{const o=ball(i?.4:.47,i?0x9be15d:0xffd166,at(b.x),.4,at(b.y),sc);if(!i)eyes(o,.18,.2,.34,.11),o.rotation.y=Math.atan2(dir[0],dir[1]);return o})}
fill();sync();document.querySelectorAll('.pad button').forEach(b=>b.onpointerdown=()=>{const d=b.dataset.d.split(',').map(Number);if(d[0]!==-dir[0]||d[1]!==-dir[1])nd=d});
anim(S,(dt,t)=>{time+=dt;acc+=dt;if(acc>.45){acc=0;dir=nd;const h={x:(body[0].x+dir[0]+N)%N,y:(body[0].y+dir[1]+N)%N};body.unshift(h);
const i=food.findIndex(f=>f.x===h.x&&f.y===h.y);
if(i>=0&&food[i].v===n){n++;if(n>10){done('🐍 Cobrinha dos números',()=>snake(),'Você contou até 10 na ordem!',`1 a 10 em ${Math.round(time)} s; números fora de ordem ${wrong}`);return false}fill()}
else{body.pop();if(i>=0){wrong++;const v=food[i].v;sc.remove(food[i].o);food.splice(i,1);place(v);if(body.length>2)body.pop()}}sync()}
food.forEach(f=>f.o.position.y=.65+Math.sin(t*3+f.v)*.12);$('hud').textContent=`Agora procure o número ${n}`})};

/* Paredão */
wall=function(){stop();screen(holder('<p>Arraste o dedo para mover a barra.</p>'));
const S=stage('h3',{bg:0x0c1030,pos:[0,10,8],look:[0,0,.3],ratio:1.25}),sc=S.scene,W=v=>(v-180)/50,D=v=>(v-230)/50;
box(7.4,.1,9.4,0x1b2250,0,-.25,0,sc);for(const s of[-1,1])box(.2,.5,9.4,0x4a58a8,s*3.75,0,0,sc);box(7.7,.5,.2,0x4a58a8,0,0,-4.75,sc);
let px=180,x=180,y=300,vx=130,vy=-190,lost=0,time=0,wait=1,br=[],bits=[];
for(let r=0;r<4;r++)for(let k=0;k<6;k++){const b={x:6+k*58,y:30+r*28,c:[0xff6b6b,0xffd166,0x5fce7a,0x6bb8ff][r]};b.o=box(1,.45,.42,b.c,W(b.x+26),.1,D(b.y+11),sc);br.push(b)}
const pad=box(1.8,.35,.26,0xffffff,0,0,D(426),sc),orb=ball(.18,0xffffff,0,0,0,sc);
cv.onpointerdown=cv.onpointermove=e=>{px=Math.max(45,Math.min(315,S.ray(e).x*50+180))};
anim(S,dt=>{time+=dt;wait-=dt;if(wait<0){x+=vx*dt;y+=vy*dt}else x=px;
if(x<8){x=8;vx=Math.abs(vx)}if(x>352){x=352;vx=-Math.abs(vx)}if(y<8){y=8;vy=Math.abs(vy)}
if(vy>0&&y>412&&y<430&&Math.abs(x-px)<52){vy=-Math.abs(vy);vx=(x-px)*4.5}
if(y>470){lost++;x=px;y=300;vy=-190;vx=rnd(2)?110:-110;wait=1.5}
const i=br.findIndex(b=>x>b.x-6&&x<b.x+58&&y>b.y-7&&y<b.y+29);if(i>=0){const b=br.splice(i,1)[0];drop(b.o);vy=-vy;for(let k=0;k<8;k++)bits.push({o:box(.14,.14,.14,b.c,b.o.position.x,.2,b.o.position.z,sc),v:[rnd(40)/10-2,rnd(30)/10+1,rnd(40)/10-2],l:.7})}
for(const p of bits){p.l-=dt;p.v[1]-=9*dt;p.o.position.x+=p.v[0]*dt;p.o.position.y+=p.v[1]*dt;p.o.position.z+=p.v[2]*dt;if(p.l<0)drop(p.o)}bits=bits.filter(p=>p.l>0);
pad.position.x=W(px);orb.position.set(W(x),.05,D(y));
if(!br.length||time>90){done('🧱 Paredão',()=>wall(),`Você quebrou ${24-br.length} blocos!`,`blocos ${24-br.length}/24 em ${Math.round(time)} s; bolas perdidas ${lost}`);return false}
$('hud').textContent=`Blocos: ${br.length} · ${Math.max(0,Math.ceil(90-time))} s`})};

/* Caça-estrelas */
stars=function(){stop();const N=28,seq=Array.from({length:N},(_,k)=>k<7);for(let k=N-1;k;k--){const j=rnd(k+1);[seq[k],seq[j]]=[seq[j],seq[k]]}
let i=0,win=1500,hit=0,miss=0,fa=0,ok=0,rts=[],t0=0,over=true,streak=0,isBee=false,obj=null,grow=0;
screen(holder('<p id="msg"></p>'));const S=stage('h3',{bg:0x1c2a55,pos:[0,0,6],ratio:.9});
const show=o=>{if(obj)drop(obj);obj=o;grow=0};
function result(good,m){$('msg').textContent=m;streak=good?streak+1:0;if(streak>=3){win=Math.max(800,win-100);streak=0}if(!good)win=Math.min(2000,win+150)}
cv.onpointerdown=()=>{if(over)return;over=true;show(null);if(isBee){fa++;result(false,'Ops, era abelha. Respire e siga!')}else{hit++;rts.push(performance.now()-t0);result(true,'Isso!')}};
function next(){if(i>=N){const n=rts.length,m=n?rts.reduce((a,b)=>a+b,0)/n:0,sd=n?Math.sqrt(rts.reduce((a,b)=>a+(b-m)**2,0)/n):0;return end(0,`Você pegou ${hit} estrelas e deixou ${ok} abelhas passarem.`,`estrelas ${hit}/21 (perdidas ${miss}); toques na abelha ${fa}/7; reação média ${Math.round(m)} ms; variação ${Math.round(sd)} ms`)}
isBee=seq[i++];$('hud').textContent=`${i} de ${N}`;$('msg').textContent='';show(isBee?bee(S.scene):star(S.scene));over=false;t0=performance.now();
later(()=>{if(!over){over=true;if(isBee){ok++;result(true,'Boa espera!')}else{miss++;result(false,'Essa escapou.')}}show(null);later(next,500+rnd(500))},win)}
later(next,700);anim(S,(dt,t)=>{if(obj){grow=Math.min(1,grow+dt*7);obj.scale.setScalar(grow);obj.rotation.y=Math.sin(t*3)*.4}})};

/* Trilha */
trail=function(){stop();let len=2,best=0,fails=0,seq=[],pos=0,open=false;screen(holder('<p id="msg"></p>'));
const S=stage('h3',{pos:[0,6.5,4.8],look:[0,0,.2]}),sc=S.scene;box(14,.2,14,0x4aa8d8,0,-.35,0,sc);
const t=Array.from({length:9},(_,k)=>{const m=new T.MeshStandardMaterial({color:0x9aa5a0,flatShading:true});return mesh(new T.CylinderGeometry(.68,.8,.4,7),m,(k%3-1)*1.65,0,((k/3|0)-1)*1.65,sc)});
const frog=group(sc,0,.25,0);ball(.3,0x5fce7a,0,.2,0,frog).scale.y=.75;eyes(frog,.14,.45,.16,.09);let goal=frog.position.clone();
const flash=(k,ms)=>{t[k].material.color.set(0xffd166);goal.set(t[k].position.x,.25,t[k].position.z);later(()=>t[k].material.color.set(0x9aa5a0),ms)};
function show(){open=false;pos=0;seq=[];while(seq.length<len){const k=rnd(9);if(k!==seq[seq.length-1])seq.push(k)}
$('hud').textContent=`Caminho com ${len} pedras`;$('msg').textContent='Só olhe 👀';seq.forEach((k,n)=>later(()=>flash(k,550),900+n*850));later(()=>{open=true;$('msg').textContent='Sua vez 👆'},900+len*850)}
cv.onpointerdown=e=>{const k=S.pick(e,t);if(!open||k<0)return;flash(k,250);
if(k!==seq[pos]){open=false;fails++;$('msg').textContent='Quase! Vamos tentar outro caminho.'}else if(++pos===len){open=false;best=Math.max(best,len);len++;$('msg').textContent='Conseguiu! ✨'}else return;
later(()=>{(fails>=2||len>8)?end(1,best?`Seu maior caminho teve ${best} pedras.`:'Você tentou, e isso conta. Vamos de novo?',`maior sequência ${best}; erros ${fails}`):show()},1200)};
show();anim(S,dt=>{const d=frog.position.distanceTo(goal);frog.position.lerp(goal,Math.min(1,dt*10));frog.position.y=.25+Math.min(.8,d*.5)})};

/* Regra maluca */
rules=function(){stop();const N=20;let i=0,ok=0,sw=0,swOk=0,same=0,sameOk=0,rule='COR',cur,lock=false,changed=false,obj=null;
screen(holder(`<div class="row"><button id="a"></button><button id="b"></button></div><p>COR: azul ou vermelho · FORMA: bola ou cubo</p><p id="msg"></p>`));
const S=stage('h3',{bg:0xe8e2ff,pos:[0,1.6,5],ratio:.75});cyl(1.6,.3,0x8d7fd6,0,-1.3,0,S.scene);
function next(){if(i>=N)return end(2,`Você acertou ${ok} de ${N}.`,`acertos ${ok}/${N}; após troca de regra ${swOk}/${sw}; sem troca ${sameOk}/${same}`);
changed=i>0&&i%4===0;if(changed)rule=rule==='COR'?'FORMA':'COR';i++;cur=[rnd(2),rnd(2)];if(obj)drop(obj);
const c=cur[0]?0xe5484d:0x2f7cf6;obj=cur[1]?box(1.6,1.6,1.6,c,0,0,0,S.scene):ball(1,c,0,0,0,S.scene);
$('hud').textContent=`${i} de ${N} · ${changed?'🔔 Mudou! ':''}Regra: ${rule}`;$('msg').textContent='';$('a').textContent=rule==='COR'?'🔵':'⚪';$('b').textContent=rule==='COR'?'🔴':'⬜';lock=false}
function pick(v){if(lock)return;lock=true;const good=v===cur[rule==='COR'?0:1];if(good)ok++;if(changed){sw++;if(good)swOk++}else{same++;if(good)sameOk++}$('msg').textContent=good?'Isso! ⭐':'Olhe a regra lá em cima.';later(next,900)}
$('a').onclick=()=>pick(0);$('b').onclick=()=>pick(1);next();anim(S,dt=>{obj.rotation.y+=dt*.8})};
G[0][2]=stars;G[1][2]=trail;G[2][2]=rules;

/* Balão */
breathe=function(){stop();screen(`<div class="card"><h2 id="say">Sente confortável</h2><div id="h3"></div><p>Siga o balão, sem pressa.</p></div>${back}`);
const S=stage('h3',{pos:[0,0,7]}),g=group(S.scene);ball(1,0xff7b72,0,.2,0,g).scale.y=1.15;cone(.18,.25,0xe5484d,0,-1.05,0,g);cyl(.015,1.4,0x555555,0,-1.8,0,g);
for(const [x,y] of[[-2.2,1.4],[2.1,.2],[-1.8,-1.6]])for(const k of[0,.4,.8])ball(.35,0xffffff,x+k,y,-2,S.scene);
let n=0,want=.6,s=.6;function cycle(){if(n++>=5){$('say').textContent='Muito bem 💛';return}$('say').textContent='Puxe o ar…';want=1.35;later(()=>{$('say').textContent='Solte devagar…';want=.6;later(cycle,4500)},4200)}later(cycle,1200);
anim(S,(dt,t)=>{s+=(want-s)*Math.min(1,dt*.7);g.scale.setScalar(s);g.position.y=Math.sin(t)*.1})};

/* RPG */
rpg=function(){stop();const RK='clareira-rpg-v1';let s={p:12,hp:5,xp:0,cr:0,gone:[],early:0,seqErr:0,wins:0};try{s=Object.assign(s,JSON.parse(localStorage.getItem(RK)))}catch(e){}
const things={2:'🐉',4:'👾',10:'🦂',20:'🍎',24:'🕷️',7:'🌲',17:'🌲'};
const keep=()=>{try{localStorage.setItem(RK,JSON.stringify(s))}catch(e){}},lvl=()=>1+Math.floor(s.xp/20);
const pos=k=>[(k%5-2)*1.3,((k/5|0)-2)*1.3],near=k=>Math.abs(k%5-s.p%5)+Math.abs((k/5|0)-(s.p/5|0))===1;
function map(msg){stop();keep();screen(`<p>${'❤️'.repeat(s.hp)} · Nível ${lvl()} · 💎 ${s.cr}/3</p><div id="h3"></div><p id="msg">${msg}</p><button class="alt" id="new">Recomeçar aventura</button> ${back}`);
let sure=false;$('new').onclick=()=>{if(sure){try{localStorage.removeItem(RK)}catch(e){}return rpg()}sure=true;$('new').textContent='Toque de novo para confirmar'};
const S=stage('h3',{pos:[0,8.2,6.2],look:[0,0,.3]}),sc=S.scene,movers=[];
const tiles=Array.from({length:25},(_,k)=>{const[x,z]=pos(k);return box(1.22,.3,1.22,near(k)?0xffe29a:(k%2?0x6fbf73:0x7ccc80),x,-.15,z,sc)});
for(const k in things){if(s.gone.includes(+k))continue;const[x,z]=pos(+k),m=things[k];if(m==='🌲')tree(sc,x,z).scale.setScalar(.65);else if(m==='🍎'){const a=group(sc,x,.4,z);ball(.28,0xe5484d,0,0,0,a);cyl(.03,.2,0x5a3a1a,0,.35,0,a);movers.push(a)}else{const o=monster(sc,m);o.position.set(x,0,z);o.scale.setScalar(m==='🐉'?.85:.7);movers.push(o)}}
const hero3=wizard(sc),[hx,hz]=pos(s.p);hero3.position.set(hx,0,hz);let walk=null;
cv.onpointerdown=e=>{if(walk!==null)return;let k=S.pick(e,tiles);if(k<0){const p=S.ray(e,.5),c=Math.round(p.x/1.3)+2,r=Math.round(p.z/1.3)+2;if(c<0||c>4||r<0||r>4)return;k=r*5+c}if(!near(k))return;const th=s.gone.includes(k)?null:things[k];
if(th==='🌲')return void($('msg').textContent='A árvore bloqueia o caminho. Planeje outro.');if(th==='🐉'&&s.cr<3)return void($('msg').textContent='O dragão só acorda com 3 cristais.');walk=k};
anim(S,(dt,t)=>{movers.forEach((o,i)=>o.position.y=(o.position.y>.3&&o.children.length===2?.4:0)+Math.abs(Math.sin(t*2+i))*.1);
if(walk===null)return;const[x,z]=pos(walk),goal=new T.Vector3(x,0,z),d=hero3.position.distanceTo(goal);
if(d>.06){const v=goal.sub(hero3.position);hero3.rotation.y=Math.atan2(v.x,v.z);hero3.position.addScaledVector(v.normalize(),Math.min(d,dt*4));return}
const k=walk,th=s.gone.includes(k)?null:things[k];walk=null;if(th==='🍎'){s.p=k;s.gone.push(k);s.hp=5;later(()=>map('Fruta mágica! Vida cheia.'),0)}else if(th)later(()=>battle(k,th),0);else{s.p=k;later(()=>map(''),0)}})}
function battle(k,mon){const boss=mon==='🐉';let foe=boss?5:2;
function arena(extra){stop();screen(`<p>Monstro ${'🟣'.repeat(foe)} · Você ${'❤️'.repeat(s.hp)}</p><div id="h3"></div><p id="msg"></p>${extra}${back}`);
const S=stage('h3',{bg:0x2b2350,pos:[0,2.6,5.4],look:[0,.7,0],ratio:.75}),sc=S.scene;cyl(3,.3,0x57509a,0,-.15,0,sc);
const w=wizard(sc);w.position.set(-1.5,0,.4);w.rotation.y=1.1;const m=monster(sc,mon);m.position.set(1.4,0,0);m.rotation.y=-.8;m.scale.setScalar(boss?1.4:1.15);
const fx=ball(.22,0xffd166,0,-5,0,sc),shield=mesh(new T.SphereGeometry(.85,16,12),new T.MeshStandardMaterial({color:0x6be0ff,transparent:true,opacity:.4}),-1.5,.6,.4,sc);shield.visible=false;
const A={shot:null,shield,m,shoot(from,to,c){fx.material=mat(c);A.shot={from,to,p:0}}};
anim(S,(dt,t)=>{m.position.y=Math.abs(Math.sin(t*3))*.15;if(A.shot){A.shot.p+=dt*1.8;const p=Math.min(1,A.shot.p);fx.position.set(A.shot.from+(A.shot.to-A.shot.from)*p,.8+Math.sin(p*3.14)*.7,.2);if(p>=1){A.shot=null;fx.position.y=-5}}});return A}
function attack(){const A=arena(`<div class="runes">${['🔥','💧','🌿','⚡'].map((r,i)=>`<button data-i="${i}">${r}</button>`).join('')}</div>`),b=[...document.querySelectorAll('.runes button')];
const len=boss?4:Math.min(4,1+lvl()),seq=Array.from({length:len},()=>rnd(4));let n=0,open=false;$('msg').textContent='Seu ataque: memorize o feitiço 👀';
const flash=i=>{b[i].classList.add('on');later(()=>b[i].classList.remove('on'),450)};seq.forEach((i,j)=>later(()=>flash(i),900+j*750));later(()=>{open=true;$('msg').textContent='Sua vez!'},900+len*750);
b.forEach(x=>x.onpointerdown=()=>{if(!open)return;const i=+x.dataset.i;flash(i);if(i!==seq[n]){open=false;s.seqErr++;$('msg').textContent='O feitiço falhou.';return later(defend,1100)}
if(++n===len){open=false;foe--;$('msg').textContent='Acertou! 💥';A.shoot(-1.2,1.4,[0xff7733,0x2f7cf6,0x30a46c,0xffd166][i]);later(foe?defend:win,1100)}})}
function defend(){const A=arena(`<button id="sh" style="width:100%;font-size:26px">🛡️ Escudo</button>`),sh=$('sh');let over=false,armed=false;$('msg').textContent='O monstro prepara o golpe. Espere o AMARELO…';
const hurt=t=>{over=true;s.hp--;keep();A.shoot(1.2,-1.5,0xe5484d);$('msg').textContent=t;later(()=>{if(s.hp>0)return attack();s.hp=5;s.p=12;map('Você voltou à vila para descansar. Seu nível continua.')},1600)};
later(()=>{if(over)return;armed=true;sh.style.background='var(--sun)';sh.style.color='#222';$('msg').textContent='AGORA!';later(()=>{if(!over)hurt('Demorou um pouquinho.')},1400)},1500+rnd(2500));
sh.onpointerdown=()=>{if(over)return;if(!armed){s.early++;return hurt('Cedo demais! Espere o amarelo.')}over=true;A.shield.visible=true;A.shoot(1.2,-.9,0xe5484d);$('msg').textContent='Defendeu! 🛡️';later(attack,1000)}}
function win(){s.gone.push(k);s.p=k;s.wins++;s.xp+=20;if(!boss)s.cr++;keep();
if(boss){const t=`dragão vencido; escudos antes da hora ${s.early}; feitiços errados ${s.seqErr}`;try{localStorage.removeItem(RK)}catch(e){}return done('🧙 Vale dos cristais',()=>rpg(),'Você salvou o vale! 🏆',t)}
save('🧙 Vale dos cristais',`batalhas vencidas ${s.wins}; escudos antes da hora ${s.early}; feitiços errados ${s.seqErr}`);map('Você ganhou um cristal e subiu de nível! 💎')}
attack()}
map('Toque num quadrado amarelo para andar. Junte 3 cristais e enfrente o dragão.')};

/* Herói do dia: mascote em 3D no lugar do emoji */
const hero2=hero;hero=function(){hero2();const patch=()=>{const card=app.querySelector('.card'),face=card&&card.firstElementChild;if(!face||face.id==='h3')return;
const lv=Math.min(4,['🥚','🐣','🦎','🐊','🐉'].indexOf(face.textContent));face.id='h3';face.textContent='';face.style.cssText='max-width:220px;margin:auto';
stop();const S=stage('h3',{bg:0xfff1d0,pos:[0,1.6,4],look:[0,.7,0]}),g=group(S.scene);cyl(1.1,.2,0x8fd694,0,-.1,0,S.scene);
if(lv<=0)ball(.55,0xf4a261,0,.7,0,g).scale.y=1.3;else{dragon(g,[0,0xffc933,0x6fd08c,0x3aa85c,0xc0392b][lv]).scale.setScalar(.55+lv*.15)}
anim(S,(dt,t)=>{g.rotation.y=Math.sin(t)*.6;g.position.y=Math.abs(Math.sin(t*2))*.08})};
patch();new MutationObserver((_,o)=>{if(!app.querySelector('#nm'))return o.disconnect();patch()}).observe(app,{childList:true})};

const home2d=home;home=function(){home2d();app.querySelector('h1').textContent='🌳 Clareira do Foco 3D'};
home()})();
