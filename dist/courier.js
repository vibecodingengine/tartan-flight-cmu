import * as T from 'three';

const tau = Math.PI * 2;
function cloth(color, strength = .09) {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  const base = new T.Color(color).convertLinearToSRGB();
  for (let i=0; i<size*size; i++) {
    const weave = ((i + Math.floor(i/size)) % 2 - .5) * strength;
    const grain = (1 + weave + (Math.random()-.5)*strength) * 255;
    pixels.set([base.r*grain, base.g*grain, base.b*grain, 255],i*4);
  }
  const map = new T.DataTexture(pixels,size,size);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(4,2);
  map.needsUpdate = true;
  return new T.MeshStandardMaterial({map,roughness:.83,side:T.DoubleSide});
}

function joint(parent,x,y,z) {
  const node = new T.Group();
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}
function add(parent,geometry,mat,x=0,y=0,z=0) {
  const mesh = new T.Mesh(geometry,mat);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}
const sphere = new T.SphereGeometry(1,16,12);
function oval(parent,mat,x,y,z,w,h,d) {
  const obj=add(parent,sphere,mat,x,y,z);
  obj.scale.set(w,h,d);
  return obj;
}
function seam(parent,mat,r,...coords) {
  const path=new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p)));
  return add(parent,new T.TubeGeometry(path,Math.max(8,coords.length*3),r,6,false),mat);
}

// Cross-sections follow the tailored silhouette. Offset the fabric at each ring
// to break up regular folds around the elbows, cuffs and waistband.
function tailor(parent,mat,sections,creases=0) {
  const verts=[],uv=[],indices=[], n=28;
  sections.forEach(([y,w,d,z=0],i)=>{
    for(let j=0;j<=n;j++) {
      const a=tau*j/n;
      const wrinkle=creases*(Math.sin(7*a+i*.81)+.45*Math.cos(11*a-i));
      verts.push((w+wrinkle)*Math.cos(a), y+wrinkle*Math.cos(a*2+i),z+(d+wrinkle)*Math.sin(a));
      uv.push(j/n,i/(sections.length-1));
      if(i && j){
        const k=i*(n+1)+j;
        indices.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
      }
    }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return add(parent,geo,mat);
}

export function buildCourier(scene) {
  const root=joint(scene,0,0,0), hips=joint(root,0,1.02,0), chest=joint(hips,0,.03,0);
  const red=cloth(0xa4272e), burgundy=cloth(0x76172b), pants=cloth(0x303039);
  const boot=cloth(0x9e653a),sole=cloth(0x412d23),olive=cloth(0x64613a),binding=cloth(0x383722);
  const hair=cloth(0x261d1a), skin=cloth(0xc18258), tan=cloth(0xe8c995), black=cloth(0x181925);
  const brass=new T.MeshStandardMaterial({color:0xb68a49,metalness:.5,roughness:.46});
  const arms=[],legs=[];
  oval(hips,pants,0,.015,0,.215,.142,.149);
  tailor(chest,red,[[-.07,.18,.134],[-.04,.221,.154],[.005,.225,.149],[.048,.239,.157],[.1,.214,.139],[.18,.208,.151],[.32,.237,.163],[.46,.27,.158],[.515,.277,.143],[.57,.191,.127],[.6,.116,.109]],.007);
  tailor(chest,burgundy,[[-.067,.219,.147],[-.027,.223,.152]],.003);
  const head=joint(chest,0,.6,0);
  oval(head,skin,0,.146,.018,.133,.176,.138);
  oval(head,skin,0,.03,0,.087,.122,.092);
  oval(head,hair,0,.2,-.019,.149,.154,.151);
  oval(head,skin,0,.122,.151,.023,.038,.026);
  for(let i=0;i<96;i++) {
    const a=i*2.39996, h=(i+.5)/96;
    const y=-.73+h*1.68;
    const radial=Math.sqrt(1-y*y);
    if(y<.12 && Math.sin(a)>.38)continue;
    const radius=.029+.019*(Math.sin(i*574)+1)*.5;
    const curl=oval(head,hair,.133*Math.cos(a)*radial,.208+y*.146,-.022+.14*Math.sin(a)*radial,radius,.046,radius*.92);
    curl.rotation.z=a;
  }
  for(const s of [-1,1]){
    oval(head,skin,s*.132,.131,.008,.022,.039,.024);
    oval(head,black,s*.055,.16,.144,.011,.008,.006);
    const shoulder=joint(chest,s*.251,.48,0);
    const elbow=joint(shoulder,0,-.328,0);
    arms.push({shoulder,elbow,s});
    tailor(shoulder,red,[[-.37,.057,.067],[-.324,.083,.084],[-.29,.073,.074],[-.235,.086,.085],[-.185,.079,.084],[-.105,.091,.091],[0,.087,.089],[.054,.067,.065],[.077,.021,.026]],.005);
    tailor(elbow,red,[[-.319,.047,.05],[-.28,.064,.065],[-.248,.058,.065],[-.225,.069,.075],[-.18,.063,.067],[-.084,.079,.076],[0,.081,.083],[.038,.062,.065]],.005);
    tailor(elbow,burgundy,[[-.336,.047,.049],[-.294,.053,.056]]);
    oval(elbow,skin,0,-.383,0,.035,.066,.05);
    for(let f=0;f<4;f++) oval(elbow,skin,0,-.447+Math.abs(f-1.3)*.009,(f-1.5)*.022,.013,.045,.012);
    oval(elbow,skin,-s*.022,-.385,.049,.017,.042,.02).rotation.x=-.43;
    const thigh=joint(hips,s*.113,0,0);
    const knee=joint(thigh,0,-.47,0);
    legs.push({thigh,knee,s});
    tailor(thigh,pants,[[-.51,.077,.085],[-.46,.089,.102],[-.397,.081,.096],[-.31,.099,.114],[-.14,.11,.13],[0,.111,.134],[.073,.08,.103]],.005);
    const pocket=oval(thigh,pants,s*.093,-.245,-.007,.029,.104,.095);
    pocket.rotation.z=s*.06;
    seam(thigh,black,.004,[s*.117,-.2,-.089],[s*.124,-.21,0],[s*.117,-.2,.081]);
    tailor(knee,pants,[[-.423,.066,.077],[-.386,.079,.084],[-.341,.071,.077],[-.306,.083,.081],[-.227,.084,.091],[-.125,.09,.097],[-.069,.081,.084],[0,.092,.1],[.043,.073,.09]],.005);
    tailor(knee,boot,[[-.503,.083,.143,.053],[-.464,.085,.154,.058],[-.426,.078,.13,.033],[-.384,.077,.087],[-.332,.079,.085]]);
    oval(knee,boot,0,-.463,.113,.085,.057,.115);
    oval(knee,sole,0,-.514,.066,.09,.036,.171);
    for(let i=0;i<6;i++) oval(knee,sole,0,-.537,-.05+i*.045,.077,.013,.014);
    for(let i=0;i<3;i++)seam(knee,tan,.006,[-.061,-.411-i*.017,.083+i*.023],[0,-.396-i*.017,.099+i*.023],[.061,-.411-i*.017,.083+i*.023]);
    seam(chest,binding,.029,[s*.155,.22,-.16],[s*.2,.46,-.119],[s*.179,.555,.006],[s*.17,.45,.122],[s*.17,.207,.1]);
  }
  oval(chest,burgundy,0,.505,-.12,.232,.107,.118);
  const bag=joint(chest,0,.27,-.186);
  tailor(bag,olive,[[-.218,.11,.061],[-.205,.157,.09],[-.164,.172,.098],[.112,.166,.094],[.176,.14,.077],[.215,.078,.049],[.22,.012,.01]],.002);
  seam(bag,binding,.008,[-.165,-.13,-.026],[-.16,.12,-.025],[-.111,.19,-.04],[0,.213,-.04],[.111,.19,-.04],[.16,.12,-.025],[.165,-.13,-.026]);
  oval(bag,olive,0,-.103,-.087,.147,.094,.056);
  seam(bag,binding,.006,[-.14,-.08,-.097],[0,-.061,-.143],[.14,-.08,-.097]);
  oval(bag,brass,.1,-.086,-.13,.009,.023,.006);
  oval(bag,tan,0,.079,-.097,.046,.046,.007);
  const scarf=joint(chest,.09,.59,-.17), links=[];
  for(let i=0;i<5;i++)oval(chest,i%2?black:burgundy,0,.574+i*.018,0,.173,.023,.164);
  let pivot=scarf;
  for(let i=0;i<15;i++){
    const segment=joint(pivot,0,0,i?-.061:0);
    add(segment,new T.BoxGeometry(.112,.009,.064),i%4===2?black:red,0,0,-.032);
    add(segment,new T.BoxGeometry(.017,.011,.064),burgundy,.023,0,-.032);
    if(i%4===3)add(segment,new T.BoxGeometry(.112,.012,.006),tan,0,0,-.04);
    links.push(segment);
    pivot=segment;
  }
  return {root,animate(dt,phase,time,heading,bank,stage){
    const running=phase==='run', flying=phase==='glide',jump=phase==='takeoff'||phase==='vault';
    const yaw=Math.atan2(heading.x,heading.z);
    const turn=yaw-root.rotation.y;
    root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*10));
    const gait=Math.sin(time*13);
    function ease(obj,axis,v){obj.rotation[axis]=T.MathUtils.damp(obj.rotation[axis],v,11,dt);}
    const crouch=phase==='roof'?Math.exp(-stage*3):0;
    hips.position.y=1.02+(running?.045*Math.abs(gait):.006*Math.sin(time*3))-.32*crouch;
    ease(hips,'x',flying?1.28:running?.19:jump?.32:0);
    ease(hips,'z',flying?bank*.046:0);
    ease(chest,'x',.55*crouch);
    ease(chest,'y',running?.16*gait:0);
    ease(head,'x',flying?-.82:jump?-.42:-.04);
    for(const {shoulder,elbow,s} of arms){
      ease(shoulder,'z',s*(flying?1.43:jump?.95:.15));
      ease(shoulder,'x',running?s*gait*.9+.42:jump?-.7:.06);
      ease(elbow,'x',running?-1.26:flying?-.1:-.27);
    }
    for(const {thigh,knee,s} of legs){
      ease(thigh,'x',running?-.46-s*gait*.91:flying?.08+s*.07:jump?-.67+s*.72:-1.07*crouch);
      ease(knee,'x',running?.12+1.45*Math.max(0,Math.cos(time*13)*s):flying?.27:jump?.78:1.87*crouch);
    }
    links.forEach((segment,i)=>{
      segment.rotation.x=(i===0?(flying?-1.48:running?-.49:-.97):0)+.09*Math.sin(time*8-i*.71);
      segment.rotation.z=.5*Math.sin(time*6-i*.43)*.13;
      segment.rotation.y=(i===0?-.48:0)+.081*Math.sin(time*5-i*.6);
    });
  }};
}
