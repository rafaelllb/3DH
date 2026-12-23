const css=document.createElement('style');css.textContent=`canvas{width:100%;max-height:64vh;object-fit:contain;display:block;border-radius:16px;touch-action:none}
.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.pad button{font-size:28px;padding:10px;touch-action:none}
.map{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:8px 0}.map button{aspect-ratio:1;padding:0;font-size:30px;background:var(--line);border-radius:10px}.map .near{outline:3px solid var(--acc)}
.runes{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.runes button{font-size:30px;background:var(--line);padding:12px 0}.runes .on{background:var(--sun)}`;document.head.append(css);

function loop(f){const me=run;let last=performance.now();(function step(t){if(me!==run)return;const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;if(f(dt)!==false)requestAnimationFrame(step)})(last)}
function emoji(c,e,x,y,s=34){c.font=s+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(e,x,y)}
function done(title,fn,praise,text){save(title,text);stop();screen(`<div class="card"><h2>Fim da rodada! 🎉</h2><p>${praise}</p><button id="again">Jogar de novo</button></div><button class="alt" onclick="breathe()">🎈 Fazer uma pausa</button> ${back}`);$('again').onclick=fn}
function start(title,how,fn){stop();screen(`<div class="card"><h2>${title}</h2><p>${how}</p><button id="go">Começar</button></div>${back}`);$('go').onclick=fn}

/* Travessia */
function capy(){stop();screen(`<p id="hud"></p><canvas id="cv" width="360" height="432"></canvas><div class="pad"><button id="l" aria-label="esquerda">◀</button><button id="u" aria-label="avançar">▲</button><button id="r" aria-label="direita">▶</button></div>${back}`);
const c=$('cv').getContext('2d');let x=180,row=8,trips=0,early=0,bumps=0,sig=0,green=false,msg='',time=0,flashT=0;
const lanes=[1,2,3,5,6,7].map((r,i)=>({r,v:(i%2?-1:1)*(r<4?55+i*9:80),cars:[0,1].map(k=>({x:k*210+rnd(90),e:['🚗','🚕','🚌','🚚'][rnd(4)]}))}));
function move(dr,dx){const nr=Math.max(0,Math.min(8,row+dr));
if(row===8&&nr===7&&!green){early++;msg='✋ Sinal vermelho. Espere!';flashT=1.5;return}
row=nr;x=Math.max(20,Math.min(340,x+dx));if(row===8||row===4)msg='';
if(row===0){trips++;if(trips===3)return done('🦫 Travessia da capivara',()=>capy(),'A capivara atravessou 3 vezes!',`3 travessias em ${Math.round(time)} s; saídas no vermelho ${early}; esbarrões ${bumps}`);row=8;x=180;green=false;sig=0;msg='Chegou! Mais uma.';flashT=1.5}}
$('u').onpointerdown=()=>move(-1,0);$('l').onpointerdown=()=>move(0,-45);$('r').onpointerdown=()=>move(0,45);
loop(dt=>{time+=dt;sig+=dt;flashT-=dt;if(sig>(green?4:3+trips*.5)){green=!green;sig=0}
for(const L of lanes){const low=L.r>4;for(const k of L.cars){let nx=k.x+L.v*(1+trips*.15)*dt;
if(low&&green){const stopAt=L.v>0?125:235;if(L.v>0?(k.x<=stopAt&&nx>stopAt):(k.x>=stopAt&&nx<stopAt))nx=stopAt}
if(low&&row===L.r&&Math.abs(nx-x)<36&&green)nx=k.x;
if(nx>390)nx=-30;if(nx<-30)nx=390;k.x=nx;
if(row===L.r&&!(low&&green)&&Math.abs(k.x-x)<30){bumps++;row=low?8:4;x=180;msg='Ops! Olhe os dois lados.';flashT=1.5}}}
for(let r=0;r<9;r++){c.fillStyle=r===0?'#8fd694':r===4||r===8?'#b9d8a8':'#4a5560';c.fillRect(0,r*48,360,48)}
c.fillStyle='#fff';for(let r of[5,6,7])for(let s=0;s<4;s++)c.fillRect(150+s*17,r*48+4,9,40);
for(const L of lanes)for(const k of L.cars)emoji(c,k.e,k.x,L.r*48+24);
c.fillStyle='#111';c.fillRect(270,384,80,44);c.fillStyle=green?'#3ddc6b':'#ff4d4d';c.beginPath();c.arc(292,406,13,0,7);c.fill();c.fillStyle='#fff';c.font='bold 15px system-ui';c.textAlign='center';c.fillText(green?'VÁ':'PARE',327,406);
emoji(c,'🌿',180,24);emoji(c,'🦫',x,row*48+24);
$('hud').textContent=(flashT>0&&msg)||`Travessias: ${trips} de 3`})}

/* Nave */
function ship(){stop();screen(`<p id="hud"></p><canvas id="cv" width="360" height="460"></canvas><p>Arraste o dedo para mover a nave.</p>${back}`);
const cv=$('cv'),c=cv.getContext('2d'),K=['🔵','🔴','🟡','🟢'];let x=180,t=60,target=0,change=12,spawn=0,items=[],good=0,bad=0,miss=0,warn=2;
const aim=e=>{const b=cv.getBoundingClientRect(),s=Math.min(b.width/360,b.height/460),ox=(b.width-360*s)/2;x=Math.max(20,Math.min(340,(e.clientX-b.left-ox)/s))};cv.onpointerdown=cv.onpointermove=aim;
loop(dt=>{t-=dt;change-=dt;spawn-=dt;warn-=dt;
if(t<=0){done('🚀 Coletor estelar',()=>ship(),`Você coletou ${good} cristais certos!`,`certos ${good}; errados ${bad}; perdidos ${miss}`);return false}
if(change<=0){target=(target+1+rnd(3))%4;change=12;warn=2;items=items.filter(i=>i.y<200)}
if(spawn<=0){spawn=.75;items.push({x:30+rnd(300),y:-20,k:Math.random()<.4?target:rnd(4)})}
for(const i of items){i.y+=(110+(60-t)*1.3)*dt;if(!i.gone&&i.y>395&&i.y<440&&Math.abs(i.x-x)<32){i.gone=true;i.k===target?good++:bad++}else if(!i.gone&&i.y>=440){i.gone=true;if(i.k===target)miss++}}
items=items.filter(i=>!i.gone);
c.fillStyle='#0c1030';c.fillRect(0,0,360,460);c.fillStyle='#fff';for(let s=0;s<30;s++)c.fillRect((s*97)%360,(s*53+(60-t)*20)%460,2,2);
for(const i of items)emoji(c,K[i.k],i.x,i.y,28);emoji(c,'🛸',x,420,44);
if(warn>0){c.fillStyle='#ffd166';c.font='bold 26px system-ui';c.textAlign='center';c.fillText('Agora pegue '+K[target],180,200)}
$('hud').textContent=`Pegue só: ${K[target]} · Pontos: ${good} · ${Math.ceil(t)} s`})}

/* RPG */
const RK='clareira-rpg-v1';
function rpg(){stop();let s={p:12,hp:5,xp:0,cr:0,gone:[],early:0,seqErr:0,wins:0};try{s=Object.assign(s,JSON.parse(localStorage.getItem(RK)))}catch(e){}
const things={2:'🐉',4:'👾',10:'🦂',20:'🍎',24:'🕷️',7:'🌲',17:'🌲'};
const keep=()=>{try{localStorage.setItem(RK,JSON.stringify(s))}catch(e){}};
const reset=()=>{try{localStorage.removeItem(RK)}catch(e){}rpg()};
const lvl=()=>1+Math.floor(s.xp/20);
const near=k=>Math.abs(k%5-s.p%5)+Math.abs((k/5|0)-(s.p/5|0))===1;
function map(msg){stop();keep();screen(`<p>${'❤️'.repeat(s.hp)} · Nível ${lvl()} · 💎 ${s.cr}/3</p><div class="map">${Array.from({length:25},(_,k)=>`<button data-k="${k}" class="${near(k)?'near':''}">${k===s.p?'🧙':s.gone.includes(k)?'':things[k]||''}</button>`).join('')}</div><p id="msg">${msg}</p><button class="alt" id="new">Recomeçar aventura</button> ${back}`);
let sure=false;$('new').onclick=()=>{if(sure)return reset();sure=true;$('new').textContent='Toque de novo para confirmar'};
document.querySelectorAll('.map button').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(!near(k))return;const th=s.gone.includes(k)?null:things[k];
if(th==='🌲')return map('A árvore bloqueia o caminho. Planeje outro.');
if(th==='🍎'){s.p=k;s.gone.push(k);s.hp=5;return map('Fruta mágica! Vida cheia.')}
if(th==='🐉'&&s.cr<3)return map('O dragão só acorda com 3 cristais.');
if(th)return battle(k,th);s.p=k;map('')})}
function battle(k,mon){const boss=mon==='🐉';let foe=boss?5:2,open=false,seq=[],pos=0,armed=0;
function frame(body){stop();screen(`<div class="card"><div style="font-size:72px">${mon}</div><p>${'🟣'.repeat(foe)}<br>${'❤️'.repeat(s.hp)}</p><p id="msg"></p>${body}</div>${back}`)}
function attack(){frame(`<div class="runes">${['🔥','💧','🌿','⚡'].map((r,i)=>`<button data-i="${i}">${r}</button>`).join('')}</div>`);
const b=[...document.querySelectorAll('.runes button')],len=boss?4:Math.min(4,1+lvl());seq=Array.from({length:len},()=>rnd(4));pos=0;open=false;$('msg').textContent='Seu ataque: memorize o feitiço 👀';
const flash=i=>{b[i].classList.add('on');later(()=>b[i].classList.remove('on'),450)};
seq.forEach((i,n)=>later(()=>flash(i),900+n*750));later(()=>{open=true;$('msg').textContent='Sua vez!'},900+len*750);
b.forEach(x=>x.onpointerdown=()=>{if(!open)return;const i=+x.dataset.i;flash(i);if(i!==seq[pos]){open=false;s.seqErr++;$('msg').textContent='O feitiço falhou.';return later(defend,1100)}
if(++pos===seq.length){open=false;foe--;$('msg').textContent='Acertou! 💥';later(foe?defend:win,1100)}})}
function defend(){frame(`<button id="sh" style="width:100%;font-size:26px">🛡️ Escudo</button>`);const sh=$('sh');let over=false;armed=0;$('msg').textContent='O monstro prepara o golpe. Espere o AMARELO…';
const hurt=m=>{over=true;s.hp--;keep();frame(`<p>${m}</p>`);later(()=>{if(s.hp>0)return attack();s.hp=5;s.p=12;map('Você voltou à vila para descansar. Seu nível continua.')},1500)};
later(()=>{armed=1;sh.style.background='var(--sun)';sh.style.color='#222';$('msg').textContent='AGORA!';later(()=>{if(!over)hurt('Demorou um pouquinho.')},1400)},1500+rnd(2500));
sh.onpointerdown=()=>{if(over)return;if(!armed){s.early++;return hurt('Cedo demais! Espere o amarelo.')}over=true;$('msg').textContent='Defendeu! 🛡️';later(attack,900)}}
function win(){s.gone.push(k);s.p=k;s.wins++;s.xp+=20;if(!boss)s.cr++;keep();
if(boss){const t=`dragão vencido; escudos antes da hora ${s.early}; feitiços errados ${s.seqErr}`;try{localStorage.removeItem(RK)}catch(e){}return done('🧙 Vale dos cristais',()=>rpg(),'Você salvou o vale! 🏆',t)}
save('🧙 Vale dos cristais',`batalhas vencidas ${s.wins}; escudos antes da hora ${s.early}; feitiços errados ${s.seqErr}`);map('Você ganhou um cristal e subiu de nível! 💎')}
attack()}
map('Toque num quadrado marcado para andar. Junte 3 cristais e enfrente o dragão.')}

home=function(){stop();screen(`<h1>🌳 Clareira do Foco</h1><div class="menu">
<button id="g1">🦫 Travessia da capivara<small>Espere o sinal e desvie dos carros</small></button>
<button id="g2">🚀 Coletor estelar<small>Pegue só a cor da vez</small></button>
<button id="g3">🧙 Vale dos cristais<small>RPG: feitiços de memória e escudo na hora certa</small></button></div>
<p>Treinos rápidos</p><div class="menu">
<button onclick="intro(0)">⭐ Caça-estrelas</button><button onclick="intro(1)">🪨 Trilha das pedras</button><button onclick="intro(2)">🔀 Regra maluca</button><button onclick="breathe()">🎈 Balão calmo</button></div>
<button class="alt" onclick="report()">Para o adulto: resultados</button>`);
$('g1').onclick=()=>start('🦫 Travessia da capivara','Na primeira rua, só saia com o sinal verde. Na segunda, olhe os carros.',capy);
$('g2').onclick=()=>start('🚀 Coletor estelar','Arraste a nave e pegue só a cor indicada. A cor muda!',ship);
$('g3').onclick=()=>start('🧙 Vale dos cristais','Repita o feitiço para atacar. Só use o escudo quando ficar amarelo.',rpg)};
home();
