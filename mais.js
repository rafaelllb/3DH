/* Cobrinha */
function snake(){stop();screen(`<p id="hud"></p><canvas id="cv" width="360" height="360"></canvas><div class="pad"><span></span><button data-d="0,-1">▲</button><span></span><button data-d="-1,0">◀</button><button data-d="0,1">▼</button><button data-d="1,0">▶</button></div>${back}`);
const c=$('cv').getContext('2d'),N=10;let body=[{x:5,y:5},{x:4,y:5}],dir=[1,0],nextDir=[1,0],n=1,wrong=0,acc=0,time=0,food=[];
const free=()=>{let p;do p={x:rnd(N),y:rnd(N)};while(body.some(b=>b.x===p.x&&b.y===p.y)||food.some(f=>f.x===p.x&&f.y===p.y)||Math.abs(p.x-body[0].x)+Math.abs(p.y-body[0].y)<3);return p};
const fill=()=>{food=[];for(const v of[n,n+1,n+2])if(v<=10)food.push({...free(),v})};fill();
document.querySelectorAll('.pad button').forEach(b=>b.onpointerdown=()=>{const d=b.dataset.d.split(',').map(Number);if(d[0]!==-dir[0]||d[1]!==-dir[1])nextDir=d});
loop(dt=>{time+=dt;acc+=dt;if(acc>.42){acc=0;dir=nextDir;const h={x:(body[0].x+dir[0]+N)%N,y:(body[0].y+dir[1]+N)%N};body.unshift(h);
const i=food.findIndex(f=>f.x===h.x&&f.y===h.y);
if(i>=0&&food[i].v===n){n++;if(n>10){done('🐍 Cobrinha dos números',()=>snake(),'Você contou até 10 na ordem!',`1 a 10 em ${Math.round(time)} s; números fora de ordem ${wrong}`);return false}fill()}
else{body.pop();if(i>=0){wrong++;food[i]={...free(),v:food[i].v};if(body.length>2)body.pop()}}}
c.fillStyle='#14321f';c.fillRect(0,0,360,360);body.forEach((b,i)=>{c.fillStyle=i?'#5fce7a':'#ffd166';c.fillRect(b.x*36+2,b.y*36+2,32,32)});
for(const f of food){c.fillStyle='#fff';c.beginPath();c.arc(f.x*36+18,f.y*36+18,15,0,7);c.fill();c.fillStyle='#14321f';c.font='bold 18px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(f.v,f.x*36+18,f.y*36+19)}
$('hud').textContent=`Agora procure o número ${n}`})}

/* Paredão */
function wall(){stop();screen(`<p id="hud"></p><canvas id="cv" width="360" height="460"></canvas><p>Arraste o dedo para mover a barra.</p>${back}`);
const cv=$('cv'),c=cv.getContext('2d');let px=180,x=180,y=300,vx=130,vy=-190,lost=0,time=0,wait=1;
let br=[];for(let r=0;r<4;r++)for(let k=0;k<6;k++)br.push({x:6+k*58,y:30+r*28,c:['#ff6b6b','#ffd166','#5fce7a','#6bb8ff'][r]});
cv.onpointerdown=cv.onpointermove=e=>{const b=cv.getBoundingClientRect(),s=Math.min(b.width/360,b.height/460);px=Math.max(45,Math.min(315,(e.clientX-b.left-(b.width-360*s)/2)/s))};
loop(dt=>{time+=dt;wait-=dt;if(wait<0){x+=vx*dt;y+=vy*dt}else x=px;
if(x<8){x=8;vx=Math.abs(vx)}if(x>352){x=352;vx=-Math.abs(vx)}if(y<8){y=8;vy=Math.abs(vy)}
if(vy>0&&y>412&&y<430&&Math.abs(x-px)<52){vy=-Math.abs(vy);vx=(x-px)*4.5}
if(y>470){lost++;x=px;y=300;vy=-190;vx=rnd(2)?110:-110;wait=1.5}
const i=br.findIndex(b=>x>b.x-6&&x<b.x+58&&y>b.y-7&&y<b.y+29);if(i>=0){br.splice(i,1);vy=-vy}
if(!br.length||time>90){done('🧱 Paredão',()=>wall(),`Você quebrou ${24-br.length} blocos!`,`blocos ${24-br.length}/24 em ${Math.round(time)} s; bolas perdidas ${lost}`);return false}
c.fillStyle='#0c1030';c.fillRect(0,0,360,460);for(const b of br){c.fillStyle=b.c;c.fillRect(b.x,b.y,52,22)}
c.fillStyle='#fff';c.fillRect(px-45,420,90,12);c.beginPath();c.arc(x,y,8,0,7);c.fill();
$('hud').textContent=`Blocos: ${br.length} · ${Math.max(0,Math.ceil(90-time))} s`})}

/* RPG da rotina */
function hero(){stop();const K='clareira-heroi-v1',today=new Date().toLocaleDateString('pt-BR');
let h={xp:0,day:today,m:[{t:'Arrumar a mochila',ok:0},{t:'Escovar os dentes',ok:0},{t:'Guardar os brinquedos',ok:0}]};
try{h=JSON.parse(localStorage.getItem(K))||h}catch(e){}
if(h.day!==today){h.day=today;h.m.forEach(m=>m.ok=0)}
const keep=()=>{try{localStorage.setItem(K,JSON.stringify(h))}catch(e){}};
function draw(){stop();keep();const lv=Math.floor(h.xp/50);
screen(`<div class="card"><div style="font-size:80px">${['🥚','🐣','🦎','🐊','🐉'][Math.min(4,lv)]}</div><h2>Nível ${lv+1}</h2><p>${h.xp%50} de 50 pontos para evoluir</p></div><p>Missões de hoje. O adulto confirma cada uma.</p><div class="menu">${h.m.map((m,i)=>`<button data-i="${i}">${m.ok?'✅':'⬜'} <span></span></button>`).join('')}</div>
<input id="nm" maxlength="40" placeholder="Nova missão" style="width:100%;font:inherit;padding:12px;border-radius:12px;border:2px solid var(--line)"><p><button id="add">Adicionar</button> <button class="alt" id="clr">Limpar feitas</button></p>${back}`);
document.querySelectorAll('[data-i]').forEach(b=>{const m=h.m[b.dataset.i];b.querySelector('span').textContent=m.t;let ask=false;b.onclick=()=>{if(m.ok)return;if(!ask){ask=true;b.append(' · Adulto, toque para confirmar');return}m.ok=1;h.xp+=10;draw()}});
$('add').onclick=()=>{const t=$('nm').value.trim();if(t){h.m.push({t,ok:0});draw()}};$('clr').onclick=()=>{h.m=h.m.filter(m=>!m.ok);draw()}}
draw()}

const oldHome=home;home=function(){oldHome();const d=document.createElement('div');d.className='menu';
d.innerHTML=`<button id="g4">🐍 Cobrinha dos números<small>Pegue de 1 a 10 na ordem</small></button><button id="g5">🧱 Paredão<small>Acompanhe a bola e quebre os blocos</small></button><button id="g6">🥚 Herói do dia<small>RPG com missões da vida real</small></button>`;
app.querySelector('.menu').after(d);
$('g4').onclick=()=>start('🐍 Cobrinha dos números','Use as setas e pegue os números na ordem.',snake);
$('g5').onclick=()=>start('🧱 Paredão','Não deixe a bola cair.',wall);$('g6').onclick=hero};
home();
