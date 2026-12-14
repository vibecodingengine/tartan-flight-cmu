import * as T from 'three';
import {buildCampus, texture, texturesReady} from './campus.js';
import {buildCourier} from './courier.js';

const ui = Object.fromEntries(
  [...document.querySelectorAll('[id]')].map(element => [element.id, element])
);
const scene = new T.Scene();
scene.fog = new T.FogExp2(0xe9bc9b,.0046);
const renderer = new T.WebGLRenderer({canvas:ui.world, antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.35));
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const camera = new T.PerspectiveCamera(58,1,.16,700);
const sun = new T.DirectionalLight(0xffcb87,3.1);
sun.position.set(-98,54,44);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-105,right:105,top:83,bottom:-83,near:.5,far:280});
sun.shadow.normalBias = .14;
sun.shadow.bias = -.00015;
scene.add(sun,new T.HemisphereLight(0xe5edff,0x8c6e57,2.05));
const rim=new T.DirectionalLight(0xffc68a,.92);
rim.position.set(4,4,7);
rim.layers.set(1);
scene.add(rim);
camera.layers.enable(1);
const sky = new T.Mesh(new T.SphereGeometry(475,64,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{skyMap:{value:texture('sky')}},
  vertexShader:'varying vec3 skyDir; void main(){skyDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D skyMap; varying vec3 skyDir;
    void main(){
      vec3 d=normalize(skyDir);
      vec2 st=vec2(atan(d.z,d.x)/6.283185+.63,clamp(asin(d.y)*.83+.12,.01,.99));
      vec3 clouds=texture2D(skyMap,st).rgb;
      gl_FragColor=vec4(mix(vec3(.93,.59,.4),clouds,smoothstep(-.07,.13,d.y)),1.);
      #include <colorspace_fragment>
    }`
}));
scene.add(sky);
buildCampus(scene);
const courier=buildCourier(scene);
courier.root.traverse(node=>node.layers.enable(1));
await Promise.all(texturesReady);
const contactShadow = new T.Mesh(new T.CircleGeometry(.58,20),new T.MeshBasicMaterial({
  color:0x211e20,transparent:true,opacity:.19,depthWrite:false
}));
contactShadow.rotation.x=-Math.PI/2;
contactShadow.scale.set(.68,1.45,1);
scene.add(contactShadow);

let audio=null, ambient=null, sound=true;
const music=new Audio('./flight.mp3');
music.loop=true;
music.preload='auto';
function audioCue(notes) {
  if(!sound||!audio) return;
  const startTime=audio.currentTime;
  notes.forEach((frequency,i)=>{
    const osc=audio.createOscillator(), gain=audio.createGain();
    const t=startTime+i*.095;
    osc.type='sine';
    osc.frequency.value=frequency;
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.12,t+.022);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.42);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t+.43);
  });
}
function syncSound() {
  if(!sound||mode!=='play'||ui.book.open){
    music.pause();
    if(ambient)ambient.gain.value=0;
    if(!sound&&audio)audio.suspend().catch(()=>{});
    return;
  }
  // Start both audio paths inside the player's click, tap or key event.
  music.play().catch(()=>{});
  if (!audio) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if(!Audio) return;
    audio=new Audio();
    const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    const wind=audio.createBufferSource(), filter=audio.createBiquadFilter();
    ambient=audio.createGain();
    ambient.gain.value=0;
    wind.buffer=buffer;
    wind.loop=true;
    filter.type='lowpass';
    filter.frequency.value=290;
    wind.connect(filter).connect(ambient).connect(audio.destination);
    wind.start();
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
}
function toggleSound() {
  sound=!sound;
  soundLabel();
  syncSound();
}

import {targetHeight,gates,tower,blocks,spawn,advance,score,distance,floor} from './pilot.js';
const rings=gates.map(g=>{
  const group=new T.Group();
  for(const [radius,width,color,opacity] of [[5,.13,0xffdf79,1],[5,.33,0xffae31,.27],[4.55,.035,0xffffff,.9]]){
    group.add(new T.Mesh(new T.TorusGeometry(radius,width,8,80),
      new T.MeshBasicMaterial({color,transparent:true,opacity,toneMapped:false,depthWrite:false})));
  }
  group.position.set(g.x,g.y,g.z);
  scene.add(group);
  return group;
});
const pad=new T.Mesh(new T.RingGeometry(4.5,5,80),new T.MeshBasicMaterial({color:0xffcf57,side:T.DoubleSide}));
pad.rotation.x=-Math.PI/2;
pad.position.set(tower.x,tower.y+.05,tower.z);
scene.add(pad);
const beam=new T.Mesh(new T.CylinderGeometry(5,5,10,48,1,true),new T.MeshBasicMaterial({
  color:0xffdc66,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide}));
beam.position.set(tower.x,tower.y+5,tower.z);
scene.add(beam);

let p=spawn(),mode='menu',elapsed=0,best=Infinity,toastEnd=0;
try{best=Number(localStorage.getItem('tartanSprint1'))||Infinity;}catch{}
let english=!navigator.language.toLowerCase().startsWith('zh');
try{
  const choice=localStorage.getItem('tartanLang');
  if(choice)english=choice==='en';
}catch{}
const pick=(zh,en)=>english?en:zh;
const names={'CFA 草坪':'CFA Lawn','艺术学院':'Fine Arts','围栏':'The Fence','中央大道':'The Mall','塔顶':'Tower'};
const label=g=>english?(names[g.name]||g.name):g.name;
const alerts={
  '已到最高处':'Maximum altitude',
  '先飞出桥底再上升':'Clear the bridge before climbing',
  '校园边界 · 转身飞回':'Campus edge · Turn back',
  '前方有墙 · 按住上升越过':'Wall ahead · Hold climb',
  '速度太快 · 松开俯冲，按住刹车':'Too fast · Stop diving and brake',
  '偏离平台 · 重新起飞再落入金圈':'Off target · Lift off and land in the ring',
  '先穿过三个光环':'Fly through three rings first'
};
const seconds=t=>t.toFixed(2)+pick(' 秒','s');
const record=()=>pick('金牌 ≤ 25 秒　','Gold ≤ 25s　')+(isFinite(best)?pick('个人最佳 ','Best ')+seconds(best):pick('银牌 ≤ 40 秒','Silver ≤ 40s'));
const staticText=[...document.querySelectorAll('[data-en]')].map(el=>[el,el.innerHTML]);
function soundLabel(){
  ui.sound.textContent=sound?pick('声音开','Sound on'):pick('声音关','Sound off');
  ui.sound.setAttribute('aria-pressed',String(sound));
}
function renderPanel(){
  ui.record.textContent=record();
  if(mode==='paused'){
    ui.title.textContent=pick('已暂停','Paused');
    ui.brief.textContent=pick('任穿三个光环，再飞到金色塔顶。进入平台上方后按住刹车，松开上升和俯冲，缓慢降落。','Fly through any three rings, then head to the gold tower pad. Above the pad, hold brake and release climb and dive to descend gently.');
    ui.primary.textContent=pick('继续飞行','Resume');
  }else if(mode==='won'){
    const t=score(p),bonus=(p.hits.size-3)*3;
    ui.title.textContent=(t<=25?pick('金牌','Gold'):t<=40?pick('银牌','Silver'):pick('铜牌','Bronze'))+' · '+t.toFixed(2)+'s';
    ui.brief.textContent=pick('塔顶着陆成功！穿过 '+p.hits.size+' 环，用时 '+seconds(p.time)+'，奖励减免 '+bonus+' 秒。','Tower landing! '+p.hits.size+' rings in '+seconds(p.time)+'. Time bonus '+bonus+'s.')+(p.pb?pick('刷新个人纪录！',' New personal best!'):'');
    ui.primary.textContent=pick('再飞一次 ↗','Fly again ↗');
  }
}
function language(){
  document.documentElement.lang=pick('zh-CN','en');
  ui.language.textContent=pick('EN','中文');
  ui.language.lang=pick('en','zh-CN');
  for(const [el,zh] of staticText)el.innerHTML=pick(zh,el.dataset.en);
  ui.toast.textContent='';
  soundLabel();renderPanel();
  if(mode==='play')hud();
}
ui.language.onclick=()=>{
  english=!english;
  try{localStorage.setItem('tartanLang',pick('zh','en'));}catch{}
  language();
};
language();

const keys=new Set(),pointers=new Map();
let selected=-1;
const taps=new Map();
let seen=new Set();
try{seen=new Set(JSON.parse(localStorage.getItem('tartanLandmarks')||'[]'));}catch{}
function collect(g){
  seen.add(g.name);
  try{localStorage.setItem('tartanLandmarks',JSON.stringify([...seen]));}catch{}
}
const tipsEN=['Fly straight down the lawn','Climb above the arches','Skim the painted fence','Head west between the trees','Clear the long roof','Find the dark twin buildings','Follow the bridge lights','Above the theater tower','Look for figures in the sky','Dive toward midfield','Above the student center'];
const tips=['沿草坪直飞','飞过拱门上方','低飞掠过彩绘围栏','沿林荫道向西','越过长廊屋脊','寻找黑色双楼','贴近彩灯桥面','剧场塔楼上方','寻找斜向天际的人群','俯冲到球场中线','学生活动中心上方'];
function guide(){
  ui.list.replaceChildren();
  document.querySelectorAll(".pressed").forEach(b=>b.classList.remove("pressed"));
  ui.bookTitle.textContent=pick('校园图鉴　','Landmarks　')+seen.size+' / '+gates.length;
  gates.forEach((g,i)=>{
    const b=document.createElement('button');
    b.innerHTML='<div>'+(seen.has(g.name)?'✓ ':'')+label(g)+'<br><small>'+pick(tips[i],tipsEN[i])+'</small></div><span>'+(p.hits.has(i)&&mode==='play'?pick('本局已穿','Cleared'):g.y+' m')+'</span>';
    b.onclick=()=>{
      if(mode==='menu'||mode==='won')start();
      if(mode==='paused')pause();
      selected=p.hits.has(i)?-1:i;
      ui.book.close();
    };
    ui.list.append(b);
  });
  keys.clear();pointers.clear();taps.clear();
  ui.book.showModal();
  syncSound();
}
ui.book.onclose=syncSound;
ui.guide.onclick=guide;
ui.closeBook.onclick=()=>ui.book.close();
ui.auto.onclick=()=>{selected=-1;ui.book.close();};
const canonical=e=>e.code||({a:'KeyA',d:'KeyD',w:'KeyW',s:'KeyS',' ':'Space',shift:'ShiftLeft'})[e.key.toLowerCase()]||e.key;
const controls=['KeyA','KeyD','KeyW','KeyS','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];

function change(next){
  mode=next;taps.clear();
  keys.clear();pointers.clear();
  document.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));
  ui.hud.hidden=ui.pause.hidden=mode!=='play';
  ui.panel.hidden=mode==='play';
  if(mode==='play')document.activeElement?.blur();
  ui.restart.hidden=mode!=='paused';
  ui.record.textContent=record();
  if(ambient)ambient.gain.value=0;
  syncSound();
}
function start(){
  music.currentTime=0;
  p=spawn();selected=-1;toastEnd=0;
  ui.toast.textContent='';
  change('play');
}
function pause(){
  if(mode==='paused')change('play');
  else if(mode==='play'){
    change('paused');renderPanel();
  }
}
function feedback(type,g){
  if(type==='win'){
    const t=score(p),pb=t<best;
    if(pb){
      best=t;
      try{localStorage.setItem('tartanSprint1',String(best));}catch{}
    }
    p.pb=pb;
    change('won');renderPanel();
    audioCue([392,523,659,784,1047]);
    return;
  }
  if(type==='gate'){
    collect(g);
    if(gates[selected]===g)selected=-1;
    const n=p.hits.size;
    ui.toast.textContent=label(g)+' ✓　'+(n===3?pick('塔顶已解锁','Tower unlocked'):n>3?pick('额外 −3 秒','Bonus −3s'):n+' / 3');
    audioCue([523,659,784+n*55]);
  }else{
    ui.toast.textContent=pick(type,alerts[type]||type);
    audioCue([196,147]);
  }
  toastEnd=p.time+1.4;
}
ui.sound.onclick=toggleSound;
ui.pause.onclick=pause;
ui.primary.onclick=()=>mode==='paused'?pause():start();
ui.restart.onclick=start;
addEventListener('keydown',e=>{
  if(ui.book.open)return;
  const code=canonical(e);
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(code==='KeyM'&&!e.repeat){guide();return;}
  if(mode==='menu'&&controls.includes(code)&&!(code==='Space'&&e.target.tagName==='BUTTON'))start();
  if(e.code==='Escape'&&!e.repeat)pause();
  if(code==='KeyR'&&!e.repeat)start();
  if(mode!=='play')return;
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  if(!e.repeat&&controls.includes(code))taps.set(code,.065);
  keys.add(code);
});
addEventListener('keyup',e=>keys.delete(canonical(e)));
addEventListener('blur',()=>{if(mode==='play')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();});
for(const b of document.querySelectorAll('[data-k]')){
  b.onpointerdown=e=>{
    taps.set(b.dataset.k,.105);
    b.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,b.dataset.k);
    b.classList.add('pressed');
  };
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
    pointers.delete(e.pointerId);b.classList.remove('pressed');
  };
  b.oncontextmenu=e=>e.preventDefault();
}
const ctx=ui.map.getContext('2d');
function radar(){
  ctx.setTransform(1.32,0,0,1.32,184,155);
  ctx.clearRect(-142,-120,360,242);
  ctx.fillStyle='#ffffff30';
  ctx.beginPath();ctx.roundRect(106,-81,98,50,25);ctx.fill();
  ctx.fillRect(-43,-83,48,6);
  for(const [l,r,n,s] of blocks)ctx.fillRect(l,n,r-l,s-n);
  function dot(g,c,r){
    ctx.beginPath();ctx.arc(g.x,g.z,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
  }
  gates.forEach((g,i)=>dot(g,i===selected?'#75fffa':p.hits.has(i)?'#ffffff44':'#ffdb73',5));
  dot(tower,p.hits.size>=3?'#ffcd44':'#888',8);
  dot(tower,'#181d23',4);
  ctx.translate(p.x,p.z);ctx.rotate(p.yaw);
  ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(7,7);ctx.lineTo(0,4);ctx.lineTo(-7,7);ctx.closePath();
  ctx.fillStyle='#79fff6';ctx.fill();ctx.strokeStyle='#182123';ctx.stroke();
}
function hud(){
  radar();
  const n=p.hits.size,final=n>=3;
  ui.timer.textContent=score(p).toFixed(1)+'s';
  ui.count.textContent=pick('穿环 ','Rings ')+n+' / '+gates.length;
  ui.goal.textContent=final?pick('塔顶着陆 · 速度 ≤ 6 m/s','Land at ≤ 6 m/s'):pick('再穿 '+(3-n)+' 环解锁塔顶',(3-n)+' more to unlock tower');
  const g=gates[selected]||(final?tower:gates.filter((g,i)=>!p.hits.has(i)).sort((a,b)=>distance(p,a)-distance(p,b))[0]);
  const angle=Math.atan2(g.x-p.x,p.z-g.z)-p.yaw;
  const deg=Math.atan2(Math.sin(angle),Math.cos(angle))*180/Math.PI;
  const d=distance(p,g),dy=targetHeight(p,g)-p.y;
  const turn=Math.abs(deg)<6?'↑':(deg<0?pick('↶ 左','↶ L'):pick('↷ 右','↷ R'))+Math.round(Math.abs(deg))+'°';
  ui.direction.textContent=!p.started?pick('按住加速，冲出屋顶',matchMedia('(pointer:coarse),(max-width:740px)').matches?'Hold Go to launch':'Hold W to launch'):g===tower&&d<5&&dy<=0?pick('对准平台 · 按住刹车，松开俯冲','Hold brake · Release dive'):
    (d<4?'':turn+'　')+(targetHeight(p,g)>g.y?pick('越过 Cohon','Clear Cohon'):label(g))+' '+Math.round(d)+'m　'+(Math.abs(dy)<2?pick('高度合适','Level'):(dy>0?pick('升 ','↑ '):pick('降 ','↓ '))+Math.round(Math.abs(dy))+'m');
  ui.flight.textContent=(p.ground?pick('地面','Ground'):p.vy>1?pick('爬升','Climb'):p.vy<-5?pick('俯冲','Dive'):pick('滑翔','Glide'))+'　'+p.v.toFixed(1)+pick(' m/s　高度 ',' m/s　Alt ')+Math.round(p.y)+' m';
  if(p.time>=toastEnd)ui.toast.textContent='';
}
function update(dt){
  if(mode==='paused'||ui.book.open){if(ambient)ambient.gain.value=0;return;}
  elapsed+=dt;
  if(mode==='play'){
    const held=(...codes)=>codes.some(c=>keys.has(c)||taps.has(c)||[...pointers.values()].includes(c));
    const input={forward:held('KeyW','ArrowUp'),brake:held('KeyS','ArrowDown'),up:held('Space'),
      down:held('ShiftLeft','ShiftRight'),turn:Number(held('KeyD','ArrowRight'))-Number(held('KeyA','ArrowLeft'))};
    const steps=Math.ceil(dt*120);
    for(let i=0;i<steps;i++)advance(p,input,dt/steps,feedback);
    for(const [key,left] of taps)if(left<=dt)taps.delete(key);else taps.set(key,left-dt);
    hud();
  }
  if(ambient)ambient.gain.value=sound&&mode==='play'?p.v*.002:0;
  const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw);
  courier.root.position.set(p.x,p.y,p.z);
  if(p.done)p.after=(p.after||0)+dt;
  const stage=p.done?p.after:p.time-p.landed;
  const phase=!p.ground?'glide':stage<.65?'roof':p.v>.5?'run':'finished';
  courier.animate(dt,phase,elapsed,{x:dx,z:dz},p.bank*9,stage);
  contactShadow.visible=p.ground;
  contactShadow.position.set(p.x,p.y+.04,p.z);
  rings.forEach((ring,i)=>{
    ring.visible=!p.hits.has(i);
    ring.children[0].material.color.set(i===selected?0x6fffff:0xffdf79);
    ring.rotation.y=Math.atan2(p.x-ring.position.x,p.z-ring.position.z);
  });
  pad.visible=beam.visible=p.hits.size>=3&&!p.done;
  const menu=mode==='menu'||mode==='won';
  let zoom=menu?4.6:6.8;
  const landing=p.hits.size>=3?T.MathUtils.smoothstep(21-distance(p,tower),0,14)*T.MathUtils.smoothstep(p.y,26,31):0;
  let rise=menu?2.35:3.45+landing*5;
  for(let i=1;i<=12;i++){
    const f=i/12;
    const h=floor(p.x-dx*zoom*f,p.z-dz*zoom*f,p.y+rise*f);
    if(h>p.y+1+rise*f){zoom*=Math.max(.08,f-.09);rise=Math.max(2.4,rise*f);break;}
  }
  if(p.y<8&&floor(p.x-dx*zoom,p.z-dz*zoom)===10)rise=Math.min(rise,8.8-p.y);
  camera.position.set(p.x-dx*zoom,p.y+rise,p.z-dz*zoom);
  const lead=zoom<4?zoom*.25:3;
  camera.lookAt(p.x+dx*lead+(menu&&camera.aspect>1.2?-2:0),p.y+(zoom<4?.9:1.55),p.z+dz*lead);
  // Swing from a three-quarter view of the ledge into the chase camera.
  const launch=(1-T.MathUtils.smoothstep(p.time,0,1.28))*(1-T.MathUtils.smoothstep(Math.abs(p.yaw),0,.6));
  if(launch>0){
    camera.position.lerp(new T.Vector3(46.94,p.y+3.05,84.43),launch);
    camera.lookAt(T.MathUtils.lerp(p.x+dx*lead,p.x+(menu&&camera.aspect>1.2?-1.6:.04),launch),
      p.y+1.55+.17*launch,T.MathUtils.lerp(p.z+dz*lead,p.z-1.1,launch));
  }
  if(p.done){
    const arc=1.35+Math.min(1,p.after*.08)*.6;
    camera.position.set(p.x-6*Math.sin(arc),p.y+3.35,p.z+6*Math.cos(arc));
    camera.lookAt(p.x+3,p.y+.4,p.z-(camera.aspect>1.2?3:0));
  }
  sky.position.copy(camera.position);
}
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
}
resize();addEventListener('resize',resize);
courier.root.rotation.y=Math.PI;
let last=performance.now();
renderer.setAnimationLoop(now=>{
  update(Math.min(.1,(now-last)/1000));
  last=now;
  renderer.render(scene,camera);
});
