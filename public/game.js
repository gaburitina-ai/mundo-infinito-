const $=id=>document.getElementById(id);
const V=THREE, scene=new V.Scene(), cam=new V.PerspectiveCamera(60,innerWidth/innerHeight,.1,400);
const ren=new V.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.setSize(innerWidth,innerHeight);
ren.shadowMap.enabled=true;document.body.prepend(ren.domElement);
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight);};
scene.fog=new V.Fog(0x87ceeb,40,140);scene.background=new V.Color(0x87ceeb);
const amb=new V.HemisphereLight(0xffffff,0x446644,.6),sun=new V.DirectionalLight(0xfff2cc,.8);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30});
scene.add(amb,sun,sun.target);
const mat=c=>new V.MeshLambertMaterial({color:c});
function mesh(g,c,x=0,y=0,z=0,parent=scene){const m=new V.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
const box=(w,h,d)=>new V.BoxGeometry(w,h,d),cone=(r,h,s=8)=>new V.ConeGeometry(r,h,s),ball=r=>new V.SphereGeometry(r,10,8);
// Terreno: ilha com morros, lago e praia
function height(x,z){const r=Math.hypot(x,z);if(r>75)return -2;
  if(Math.hypot(x+40,z-35)<12)return -1.5;
  const flat=Math.min(1,Math.max(0,(r-14)/20));return Math.max(0,Math.sin(x*.09)*Math.cos(z*.11)*4)*flat;}
const tg=new V.PlaneGeometry(200,200,100,100);tg.rotateX(-Math.PI/2);const P=tg.attributes.position,cols=[];
for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),h=height(x,z);P.setY(i,h);
  const c=new V.Color(h<0||Math.hypot(x,z)>65?0xe8d28a:z<-40?0x8a8f7a:0x5cae4c);cols.push(c.r,c.g,c.b);}
tg.setAttribute('color',new V.Float32BufferAttribute(cols,3));tg.computeVertexNormals();
const ground=new V.Mesh(tg,new V.MeshLambertMaterial({vertexColors:true}));ground.receiveShadow=true;scene.add(ground);
const water=new V.Mesh(new V.PlaneGeometry(500,500),new V.MeshPhongMaterial({color:0x2a8fd0,transparent:true,opacity:.75,shininess:90}));
water.rotation.x=-Math.PI/2;scene.add(water);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
for(let i=0;i<130;i++){const x=rnd()*130-65,z=rnd()*130-65,h=height(x,z);if(h<0||Math.hypot(x,z)<15)continue;
  if(i%5){mesh(box(.5,2,.5),0x7a5230,x,h+1,z);mesh(cone(1.6,3.5),0x2f7d3a,x,h+3.5,z);}else mesh(new V.DodecahedronGeometry(.9),0x999999,x,h+.4,z);}
for(const [x,z] of [[-9,-6],[9,-7],[-11,8],[11,9]]){mesh(box(5,3,5),0xf1dfb8,x,1.5,z);mesh(cone(4.3,2.5,4),0xb5473a,x,4.2,z).rotation.y=Math.PI/4;}
for(let i=0;i<10;i++){const a=i/10*6.28;mesh(box(1.2,i%3+2,1.2),0xb8b4a2,45+Math.cos(a)*7,height(45,30)+1.5,30+Math.sin(a)*7);} // ruínas
for(const x of [-12,12]){mesh(new V.CylinderGeometry(3,3,10,10),0x8d8d99,x,5,-64);mesh(cone(3.8,4),0x3b4a80,x,12,-64);} // castelo
mesh(box(20,6,2),0x8d8d99,0,3,-66);
for(const [x,z,r] of [[-60,-45,14],[55,-50,18],[-20,-75,16]])mesh(cone(r,r*1.6,7),0x6f7568,x,r*.6,z);
const elder=hero(0xf5f5f5,1);elder.position.set(5,0,0);scene.add(elder);
function hero(color,hat){const g=new V.Group();
  mesh(box(.9,1,.5),color,0,1.2,0,g);mesh(ball(.42),0xf2c29b,0,2.1,0,g);
  if(hat==1)mesh(cone(.55,.9),0x3b2a80,0,2.8,0,g);else if(hat==2)mesh(new V.CylinderGeometry(.35,.3,.3,6),0xffd23f,0,2.55,0,g);else mesh(ball(.44),0x4a2c17,0,2.25,-.08,g);
  g.legs=[-.23,.23].map(x=>mesh(box(.3,.7,.3),0x34495e,x,.35,0,g));
  mesh(box(.12,1.2,.12),0xd8dde6,.65,1.4,.2,g);return g;}
const chests=[[45,30],[-52,10],[20,-45],[-40,48],[62,-5]].map(([x,z],i)=>({i,x,z,m:mesh(box(1.4,1,1),0xb8792b,x,height(x,z)+.5,z)}));
// Progresso salvo no aparelho
let save={xp:0,coins:0,q:0,n:0,sword:0,chests:[]};try{Object.assign(save,JSON.parse(localStorage.mi||'{}'));}catch{}
const store=()=>{try{localStorage.mi=JSON.stringify(save)}catch{}};
const lvl=()=>Math.min(50,1+Math.floor(save.xp/100));
const QUESTS=[['slime',3,'O Ancião pede: derrote 3 slimes a leste'],['chest',1,'Encontre um baú escondido'],['lobo',4,'Proteja a vila: derrote 4 lobos'],['chest',3,'Junte mais 3 tesouros'],['golem',1,'Final: vença o Golem no castelo ao norte, com seus amigos']];
function progress(kind){const q=QUESTS[save.q];if(q&&q[0]===kind&&++save.n>=q[1]){save.q++;save.n=0;save.xp+=100;save.coins+=50;
  say(save.q<QUESTS.length?'Missão cumprida! +100 XP':'Você salvou Mundo Infinito! Fim da história.');}store();}
let logs=[];function say(t){logs.push(t);logs=logs.slice(-5);$('log').textContent=logs.join('\n');$('log').style.whiteSpace='pre-wrap';setTimeout(()=>{logs.shift();$('log').textContent=logs.join('\n')},8000);}
// Som gerado pelo próprio jogo
let ac,sound=true,boss=false,note=0;
function tone(f,d=.12,type='triangle',v=.05){if(!ac||!sound)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d);}
setInterval(()=>{const s=boss?[110,116,110,147]:[262,330,392,330,294,349,440,349];tone(s[note++%s.length],.3,boss?'sawtooth':'triangle',.02);},350);
// Rede
let ws,id,room,playing=false,state;const others=new Map(),mobs=new Map();
const me={x:0,y:0,z:4,ry:0,vy:0,dodge:0,emote:0,stamina:100};const body=new V.Group();scene.add(body);
const send=m=>ws&&ws.readyState===1&&ws.send(JSON.stringify(m));
function connect(code,rejoin){
  ws=new WebSocket(location.origin.replace(/^http/,'ws'));$('msg').textContent='Conectando…';
  ws.onopen=()=>send({t:'join',room:code,rejoin,name:$('name').value,color:+$('color').value,hat:+$('hat').value});
  ws.onclose=()=>{if(playing){say('Conexão caiu. Reconectando…');setTimeout(()=>connect(room,true),2000);}else if($('msg').textContent==='Conectando…')$('msg').textContent='Sem conexão com o servidor. Tente de novo.';};
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='err')$('msg').textContent=m.msg;
    if(m.t==='joined'){id=m.id;room=m.room;playing=true;$('menu').style.display='none';$('hud').style.display='block';say('Sala '+room+'. Envie este código aos amigos.');}
    if(m.t==='s'){state=m;sync();}
    if(m.t==='chat')say(m.name+': '+m.text);
    if(m.t==='died'){me.x=0;me.z=4;say('Você caiu e voltou à vila.');}
    if(m.t==='reward'){save.xp+=m.xp;save.coins+=m.coins;progress(m.kind);tone(660,.2);}
    if(m.t==='fx'){tone({espada:180,arco:500,magia:800}[m.kind],.15,'square');
      if(m.x!=null){const s=mesh(ball(m.kind==='magia'?1.8:.5),m.kind==='magia'?0xc77dff:0xffffff,m.x,height(m.x,m.z)+1,m.z);setTimeout(()=>scene.remove(s),150);}}
  };
}
function sync(){
  const seen=new Set();
  for(const p of state.players){if(p.id===id)continue;seen.add(p.id);let o=others.get(p.id);
    if(!o){o=hero(p.color,p.hat);const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 34px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=5;x.strokeText(p.name,128,44);x.fillText(p.name,128,44);
      const s=new V.Sprite(new V.SpriteMaterial({map:new V.CanvasTexture(c)}));s.scale.set(4,1,1);s.position.y=3.6;o.add(s);o.position.set(p.x,p.y,p.z);scene.add(o);others.set(p.id,o);}
    o.t=p;}
  others.forEach((o,k)=>{if(!seen.has(k)){scene.remove(o);others.delete(k);}});
  boss=false;
  for(const b of state.mobs){let o=mobs.get(b.id);
    if(!o){o=new V.Group();const s={slime:1,lobo:1.3,golem:4}[b.kind];mesh(b.kind==='slime'?ball(.8):box(1,1,1.4),{slime:0x55e0a0,lobo:0x555a66,golem:0x7d5a4a}[b.kind],0,.7,0,o);
      mesh(box(.15,.15,.15),0xff2222,-.2,1,.75,o);mesh(box(.15,.15,.15),0xff2222,.2,1,.75,o);o.scale.setScalar(s);o.position.set(b.x,0,b.z);scene.add(o);mobs.set(b.id,o);
      o.bar=mesh(box(1.2,.12,.12),0xff3355,0,1.7,0,o);}
    o.t=b;o.visible=!b.dead;o.bar.scale.x=Math.max(.01,b.hp);
    if(b.kind==='golem'&&!b.dead&&Math.hypot(b.x-me.x,b.z-me.z)<22)boss=true;}
}
// Controles
let jx=0,jy=0,pid=null;const joy=$('joy'),knob=$('knob');
function move(e){const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-60)/50,y=(e.clientY-r.top-60)/50;const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}jx=x;jy=y;knob.style.transform=`translate(${x*35}px,${y*35}px)`;}
joy.onpointerdown=e=>{pid=e.pointerId;joy.setPointerCapture(pid);move(e);};joy.onpointermove=e=>e.pointerId===pid&&move(e);
joy.onpointerup=joy.onpointercancel=()=>{pid=null;jx=jy=0;knob.style.transform='';};
document.querySelectorAll('[data-a]').forEach(b=>b.onpointerdown=()=>{const a=b.dataset.a;
  if(a==='jump'){if(me.y<=Math.max(-.8,height(me.x,me.z))+.05){me.vy=8;tone(400);}}
  else if(a==='dodge'){if(me.stamina>=25){me.stamina-=25;me.dodge=.25;send({t:'dodge'});}}
  else if(a==='dance')me.emote=me.emote?0:1;
  else{const cost={espada:5,arco:10,magia:35}[a];if(me.stamina>=cost){me.stamina-=cost;send({t:'atk',kind:a});}else say('Sem energia.');}});
$('bchat').onclick=()=>{const t=prompt('Mensagem para a sala:');if(t)send({t:'chat',text:t});};
$('bsom').onclick=()=>sound=!sound;
$('bshop').onclick=()=>{const c=100*(save.sword+1);if(save.coins<c)return say(`A melhoria custa ${c} moedas.`);save.coins-=c;save.sword++;store();say('Espada melhorada!');};
function start(code){try{ac=ac||new AudioContext();}catch{}connect(code,false);}
$('create').onclick=()=>start('');$('enter').onclick=()=>{const c=$('code').value.trim().toUpperCase();c?start(c):$('msg').textContent='Digite o código do amigo.';};
try{$('name').value=localStorage.mn||'';}catch{}$('name').oninput=()=>{try{localStorage.mn=$('name').value}catch{}};
// Chuva
const rg=new V.BufferGeometry(),rp=new Float32Array(1500);for(let i=0;i<1500;i+=3){rp[i]=Math.random()*40-20;rp[i+1]=Math.random()*20;rp[i+2]=Math.random()*40-20;}
rg.setAttribute('position',new V.BufferAttribute(rp,3));const rain=new V.Points(rg,new V.PointsMaterial({color:0xcfe8ff,size:.12}));scene.add(rain);
let prev,preview,last=performance.now(),netT=0;
function loop(now){
  requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
  const t=state?state.time:40,day=Math.max(.12,Math.sin(t/240*6.283)*.5+.6),wet=Math.floor(t/60)%3===2;
  sun.intensity=day*.8;amb.intensity=.25+day*.4;scene.background.setHex(wet?0x8899a6:0x87ceeb).multiplyScalar(day);scene.fog.color.copy(scene.background);scene.fog.near=wet?15:40;scene.fog.far=wet?70:140;
  water.position.y=-.4+Math.sin(now/700)*.08;
  rain.visible=wet;rain.position.set(me.x,0,me.z);if(wet){for(let i=1;i<1500;i+=3){rp[i]-=18*dt;if(rp[i]<0)rp[i]=20;}rg.attributes.position.needsUpdate=true;}
  if(!playing){const k=`${$('color').value}-${$('hat').value}`;if(k!==prev){prev=k;scene.remove(preview);preview=hero(+$('color').value,+$('hat').value);scene.add(preview);}
    preview.rotation.y=now/1500;cam.position.set(0,3,7);cam.lookAt(0,1,0);return ren.render(scene,cam);}
  if(preview){scene.remove(preview);preview=null;}
  const swim=height(me.x,me.z)<-.5,speed=(swim?4:8)*(me.dodge>0?3:1);me.dodge-=dt;me.stamina=Math.min(100,me.stamina+12*dt);
  const mv=Math.hypot(jx,jy);if(mv>.1){me.x=Math.max(-90,Math.min(90,me.x+jx*speed*dt));me.z=Math.max(-90,Math.min(90,me.z+jy*speed*dt));me.ry=Math.atan2(jx,jy);me.emote=0;}
  const floor=Math.max(-.8,height(me.x,me.z));me.vy-=22*dt;me.y+=me.vy*dt;if(me.y<floor){me.y=floor;me.vy=0;}
  const mine=state&&state.players.find(p=>p.id===id);
  if(mine){const k=`${mine.color}-${mine.hat}`;if(body.k!==k){body.k=k;body.clear();body.add(hero(mine.color,mine.hat));}}
  const anim=(o,walk,dance)=>{const h=o.legs;if(h){h[0].rotation.x=walk?Math.sin(now/90):0;h[1].rotation.x=-h[0].rotation.x;}o.rotation.z=dance?Math.sin(now/150)*.25:0;};
  body.position.set(me.x,me.y,me.z);body.rotation.y=me.ry;if(body.children[0])anim(body.children[0],mv>.1,me.emote);
  others.forEach(o=>{const p=o.t,m=Math.hypot(p.x-o.position.x,p.z-o.position.z)>.1;o.position.lerp(new V.Vector3(p.x,p.y,p.z),.25);o.rotation.y=p.ry;anim(o,m,p.emote);});
  mobs.forEach(o=>{const b=o.t;o.position.lerp(new V.Vector3(b.x,height(b.x,b.z),b.z),.25);o.rotation.y=Math.atan2(me.x-b.x,me.z-b.z);});
  for(const c of chests){const got=save.chests.includes(c.i);c.m.visible=!got;if(!got&&Math.hypot(c.x-me.x,c.z-me.z)<2){save.chests.push(c.i);save.coins+=80;save.xp+=40;say('Baú encontrado! +80 moedas');progress('chest');}}
  if((netT+=dt)>.08){netT=0;send({t:'p',x:me.x,y:me.y,z:me.z,ry:me.ry,lvl:lvl()+save.sword,emote:me.emote});
    const q=QUESTS[save.q];const bar=(v,c)=>`<div class="bar"><i style="width:${v}%;background:${c}"></i></div>`;
    $('info').innerHTML=`Sala <b>${room}</b> (${state?state.players.length:1}/8)${bar(mine?mine.hp:100,'#ff4d6d')}${bar(me.stamina,'#4dd2ff')}Nível ${lvl()}, ${save.coins} moedas<br>${q?q[2]+` (${save.n}/${q[1]})`:'História concluída'}`;}
  sun.position.set(me.x+20,35,me.z+15);sun.target.position.set(me.x,0,me.z);
  cam.position.set(me.x,me.y+10,me.z+13);cam.lookAt(me.x,me.y+1,me.z);ren.render(scene,cam);
}
$('load').remove();requestAnimationFrame(loop);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
