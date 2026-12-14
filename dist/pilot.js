export const gates=[
  {x:48,y:16,z:43,name:'CFA 草坪'},
  {x:88,y:27,z:32,name:'艺术学院'},
  {x:54,y:6,z:8,name:'围栏'},
  {x:-10,y:10,z:-13,name:'中央大道'},
  {x:-53,y:30,z:-38,name:'Doherty Hall'},
  {x:-69,y:36,z:-80,name:'Gates & Hillman'},
  {x:-16,y:17,z:-80,name:'Pausch Bridge'},
  {x:19,y:28,z:-80,name:'Purnell Center'},
  {x:53,y:17,z:-64,name:'Walking to the Sky'},
  {x:155,y:9,z:-56,name:'Gesling Stadium'},
  {x:89,y:24,z:-56,name:'Cohon Center'}
];
export const tower={x:-109,y:29.9,z:-13,name:'塔顶'};
export const blocks=[
  [-90,-58,-98,-67,26],[-58,-43,-95,-68,20],
  [5,33,-94,-67,16],[11,25,-90,-76,21],
  [26.5,69.5,81.5,108.5,16.4],[46.45,49.55,76,81.5,16.4],
  [75,105,12,66,15.6],[72,106,-86,-26,16.6],...[1,-1].flatMap(side=>Array.from({length:7},(_,j)=>{const z=-56+side*(26+j*.72);return [132,178,z-.39,z+.39,.32*j+.24];})),[2,26,73,107,14.6],
  [-85,25,13,39,12.6],[-78,30,-50,-28,15.6],[-117,-87,-29,3,13.6],
  [-103,-86,-21,-5,14.2],[-88,-86,-17,-9,16.4],[52,54,2,14,2]
];
export const distance=(p,g)=>Math.hypot(p.x-g.x,p.z-g.z);
export function floor(x,z,y=Infinity){
  if(y>=8.95&&x>=-43&&x<=5&&z>=-83&&z<=-77)return 10;
  if(Math.hypot(x+109,z+13)<5.9)return tower.y;
  let h=0;
  for(const [l,r,n,s,y] of blocks)if(x>=l&&x<=r&&z>=n&&z<=s)h=Math.max(y,h);
  return h;
}
// Recommend clearance over the UC while crossing between the stadium and The Cut.
export function targetHeight(p,g){
  const y=g.y-(g===tower?0:1);
  if(g.x===p.x)return y;
  const a=(72-p.x)/(g.x-p.x),b=(106-p.x)/(g.x-p.x);
  const near=Math.max(0,Math.min(a,b)),far=Math.min(1,Math.max(a,b));
  if(near>far||near*distance(p,g)>42)return y;
  const z1=p.z+near*(g.z-p.z),z2=p.z+far*(g.z-p.z);
  return Math.min(z1,z2)<=-26&&Math.max(z1,z2)>=-86?Math.max(21,y):y;
}
export function spawn(){
  return {x:48,z:80,y:16.4,yaw:0,v:0,vy:0,bank:0,time:0,hits:new Set(),ground:true,
    done:false,landed:-1,warning:'',until:0,started:false};
}
export const score=p=>p.time-Math.max(0,p.hits.size-3)*3;
const approach=(a,b,d)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),d);
export function advance(p,k,dt,emit=()=>{}){
  if(p.done)return;
  if(k.forward||k.up||k.down||k.turn)p.started=true;
  if(!p.started)return;
  p.time+=dt;
  const warn=msg=>{
    if(p.warning!==msg||p.time>p.until)emit(msg);
    p.warning=msg;p.until=p.time+1;
  };
  p.bank=approach(p.bank,k.turn,dt*8);
  p.yaw+=k.turn*dt*(2.2-.035*p.v);
  if(k.up&&p.ground){p.vy=7;p.ground=false;}
  const dive=k.down&&!p.ground;
  const target=k.brake?0:k.forward?(p.ground?10:dive?29:21):k.turn?6:0;
  p.v=approach(p.v,target,dt*(k.brake?38:k.forward||k.turn?14:p.ground?12:4));
  if(!p.ground){
    p.vy=approach(p.vy,k.up?10:dive?-13:k.brake?-3:-1.55,dt*36);
    p.y+=p.vy*dt;
    if(p.y>46){p.y=46;p.vy=0;warn('已到最高处');}
  }
  const x=p.x+Math.sin(p.yaw)*dt*p.v,z=p.z-Math.cos(p.yaw)*dt*p.v;
  if(p.y>7.2&&p.y<9&&p.vy>0&&floor(x,z)===10){p.y=7.2;p.vy=0;warn("先飞出桥底再上升");}
  if(x<-131||x>208||z<-113||z>114){
    p.v=0;warn('校园边界 · 转身飞回');
  }else if(floor(x,z,p.y)>Math.max(p.y,floor(p.x,p.z,p.y))+.06){
    p.v=0;warn('前方有墙 · 按住上升越过');
  }else{p.x=x;p.z=z;}
  const h=floor(p.x,p.z,p.y);
  if(p.y>h+.001)p.ground=false;
  else{
    p.y=h;
    if(!p.ground){
      p.landed=p.time;
      if(h===tower.y&&p.hits.size>=3){
        if(p.v>6||p.vy < -5){
          p.vy=9;p.v*=.35;warn('速度太快 · 松开俯冲，按住刹车');
          return;
        }
        if(distance(p,tower)<=5){
          p.done=true;p.v=0;emit('win');
        }else warn('偏离平台 · 重新起飞再落入金圈');
      }else if(h===tower.y)warn('先穿过三个光环');
    }
    p.ground=true;p.vy=0;
  }
  gates.forEach((g,i)=>{
    if(!p.hits.has(i)&&Math.hypot(distance(p,g),p.y+1-g.y)<5){
      p.hits.add(i);p.until=0;emit('gate',g);
    }
  });
}
