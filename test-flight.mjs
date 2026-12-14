import assert from 'node:assert/strict';
import {advance,spawn,gates,tower,distance,score,targetHeight,floor} from './dist/pilot.js';
const step=(p,k,n=1)=>{for(let i=0;i<n;i++)advance(p,{turn:0,...k},1/120);};
const launch=spawn();
assert.equal(floor(launch.x,launch.z),launch.y);
for(const side of [-1,1])assert.equal(floor(launch.x+side*2,launch.z),0);
step(launch,{forward:true},80);
assert(launch.ground);
step(launch,{forward:true},20);
assert(!launch.ground&&launch.z<76);
for(const turn of [-1,1]){
  const p=spawn();
  step(p,{},120);
  assert.equal(p.time,0);
  step(p,{turn},50);
  assert((p.x-48)*turn>0&&p.yaw*turn>0);
  step(p,{up:true},120);
  assert(p.y>25);
  step(p,{down:true},400);
  assert(p.ground);
}
const fast=Object.assign(spawn(),{...tower,y:30.01,ground:false,v:12,vy:-6,started:true,hits:new Set([0,1,2])});
step(fast,{},5);
assert(!fast.done&&fast.vy>0);
const locked=Object.assign(spawn(),{...tower,y:30.01,ground:false,started:true});
step(locked,{},60);
assert(!locked.done&&locked.ground);
function run(route){
  const p=spawn();
  for(const index of [...route,-1]){
    const g=gates[index]||tower;
    for(let frame=0;frame<120*24;frame++){
      const d=distance(p,g),angle=Math.atan2(g.x-p.x,p.z-g.z)-p.yaw;
      const a=Math.atan2(Math.sin(angle),Math.cos(angle));
      const stop=d<Math.max(2,p.v*p.v/76+.9);
      const dy=(index===-1?32:targetHeight(p,g))-p.y;
      const inPlace=index===-1&&d<4&&p.y>=tower.y;
      const turn=Math.abs(a)<.02||d<2?0:Math.sign(a);
      step(p,{turn,brake:stop||Math.abs(a)>.65,forward:true,up:!inPlace&&dy>1.1,down:!inPlace&&dy< -4});
      if(p.done||p.hits.has(index))break;
    }
    assert(index===-1?p.done:p.hits.has(index),'missed '+g.name+' '+JSON.stringify(p));
  }
  console.log('Route',route.join(' → '),p.hits.size,'rings',score(p).toFixed(2),'s');
}
run([0,2,3]);
run([1,10,9,8,7,6,5,4]);
