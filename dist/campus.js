import * as T from 'three';

const boxGeometry = new T.BoxGeometry(1, 1, 1);
const cylinderGeometry = new T.CylinderGeometry(1, 1, 1, 24);
const leafGeometry = new T.IcosahedronGeometry(1, 1);
const materials = new Map();
const material = color => {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .86 }));
  return materials.get(color);
};
const batches = new Map();
const model = new T.Object3D();
function primitive(geometry, color, x, y, z, w, h, d, angle = 0) {
  const key = geometry.uuid + color;
  if (!batches.has(key)) batches.set(key, { geometry, color, matrices: [] });
  model.position.set(x, y, z);
  model.rotation.set(0, angle, 0);
  model.scale.set(w, h, d);
  model.updateMatrix();
  batches.get(key).matrices.push(model.matrix.clone());
}
const box = (c, ...p) => primitive(boxGeometry, c, ...p);
const cylinder = (c, ...p) => primitive(cylinderGeometry, c, ...p);
const limestone = 0xc1aa84;
const trim = 0xe4cca3;
const copper = 0x426566;
const glass = 0x385760;
const path = 0xada086;

function ground(c, x, z, w, d) { box(c, x, -.03, z, w, .12, d); }

function lettering(scene, text, x, y, z, width, height, rotation = 0, foreground = '#fff0d0', background = '#233337') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = foreground;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 96px Georgia';
  ctx.fillText(text, 512, 69, 965);
  const texture = new T.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = T.SRGBColorSpace;
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotation;
  scene.add(mesh);
}

function hunt(scene) {
  // The entrance canopy projects past the north facade, above the main doors.
  box(0x9a9382,48,8,95,42,16,26);
  box('roof',48,16.15,95,43,.46,27);
  box('library',48,8,81.84,41,15.8,.26);
  box('library',69.1,8,95,.25,15.8,25.8);
  for(let i=-8;i<=8;i++)box(0xbfb6a6,48+i*2.55,8,81.52,.22,15.96,.67);
  box('doors',48,2.1,81.18,8.2,4.2,.35);
  for(let i=-2;i<=2;i++)box(0xb5a687,48+i*1.55,2,80.95,.11,3.9,.11);
  box(0xc8bea5,48,4.35,80.65,11,.55,3.5);
  lettering(scene,'HUNT LIBRARY',48,4.36,78.87,6.7,.47,Math.PI);
  for(let i=0;i<4;i++)box(trim,48,.05+i*.14,80+i*.37,11.5,.14,3.5-i*.45);
  ground(path,48,74,8,9);
  box(0x3c4749,48,16.16,78.75,3.1,.36,5.5);
  for(let i=0;i<11;i++)box('ashlar',48,16.35,76.25+i*.5,2.88,.1,.48);
  for(const side of [-1,1]){
    const x=48+side*1.47;
    box(copper,x,16.31,78.75,.16,.2,5.5);
    box(0xd4a466,x,16.416,78.75,.045,.012,5.5);
    box(0x9f2828,x-side*.19,16.407,78.75,.12,.012,5.45);
    box('ashlar',48+side*11.5,16.56,81.68,19.8,.46,.38);
    box(copper,48+side*11.5,16.82,81.68,19.8,.08,.46);
    for(let i=0;i<5;i++)box(0x374349,x,16.81,77.8+i*.9,.06,.88,.06);
    for(const h of [16.75,17.24])box(copper,x,h,79.6,.07,.065,3.7);
  }
  box(trim,48,16.41,76.09,3.1,.04,.18);
  lettering(scene,'HUNT LIBRARY',48,16.18,75.985,2.94,.32,Math.PI);
  plant(35,57,1.45,4);
  plant(60,60,1.53,1);
  plant(32,68,1.4,8);
  plant(65,69,1.22,9);
  for(const x of [32,64]){
    for(let i=0;i<15;i++)primitive(leafGeometry,i%2?0x3c5429:0x445d32,x-5+i*.8,.53,74,.88,.7+.1*Math.sin(i),.86,i);
  }
}

function hall(x, z, width, depth, height, ornate = false, turned = false) {
  box(limestone,x,height/2,z,width,height,depth);
  for(const s of [-1,1]){
    box(width>40?'brick':'end',x,height/2,z+s*(depth/2+.05),width,height,.09);
    box(turned&&ornate?'arts':'end',x+s*(width/2+.05),height/2,z,.09,height,depth);
  }
  for(const [h,lip] of [[.26,.36],[height-.46,.33],[height,.65],[height+.24,.88]]){
    box(trim,x,h,z,width+lip,.2,depth+lip);
  }
  box('roof',x,height+.4,z,width+.4,.24,depth+.4);
  for(let i=0;i<width/1.2;i++)box(0x58716a,x-width/2+i*1.2,height+.54,z,.034,.06,depth);
  for(const s of [-1,1])for(const q of [-1,1]){
    box(trim,x+s*(width/2-.27),height/2,z+q*(depth/2-.25),.76,height,.8);
  }
}

function hamerschlag(scene) {
  hall(-102,-13,29,30,13,true);
  box("sandstone",-92,7,-13,9.6,14,13);
  box("roof",-95,14,-13,15,.26,15);
  for(let i=0;i<28;i++)box(0x948371,-95,14.135,-20+i*.51,15,.022,.032);
  const outline = new T.Shape();
  outline.moveTo(-7,0);
  outline.lineTo(0,3.5);
  outline.lineTo(7,0);
  outline.closePath();
  const gable = new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.68,bevelEnabled:false}),material(trim));
  gable.rotation.y=Math.PI/2;
  gable.position.set(-87.4,12.7,-13);
  scene.add(gable);
  for(const s of [-1,1]){
    const eave=new T.Mesh(new T.BoxGeometry(1.2,.23,8.55),material(copper));
    eave.position.set(-86.97,14.48,-13+3.55*s);
    eave.rotation.x=s*.465;
    scene.add(eave);
  }
  for(const h of [14.7,15.2,19.8,20.15,20.94])cylinder(trim,-109,h,-13,5.55,.19,5.55);
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24;
    box(trim,-109+5.53*Math.cos(a),28.91,-13+5.53*Math.sin(a),.36,.31,.26,-a);
  }
  for(const z of [-19.2,-18.4,-7.6,-6.8])box(trim,-87.4,6.5,z,.55,13,.49);
  for(const y of [1,11.85,12.4,13.65])box(trim,-87.25,y,-13,.58,.31,13.7);
  for (const z of [-18,-8]) box(0x936d49, -87.9, 6.7, z, .46, 8, .9);
  box('doors',-86.98,4.6,-13,.5,7,5.2);
  for(const z of [-15,-14,-13,-12,-11])box(0x463725,-86.69,4.6,z,.16,7,.08);
  for(let i=0;i<=8;i++){
    const angle = Math.PI*i/8;
    box(trim, -86.84, 7.8+2.6*Math.sin(angle), -13+2.6*Math.cos(angle), .32, .78, .88);
  }
  lettering(scene,'HAMERSCHLAG HALL',-86.88,11.1,-13,7.65,.6,Math.PI/2);
  cylinder("sandstone", -109, 17.4, -13, 5.3, 8.1, 5.3);
  cylinder(trim, -109, 21.4, -13, 6.3, .53, 6.3);
  cylinder(0x645748, -109, 22.05, -13, 5.7, .45, 5.7);
  cylinder(0x594e43, -109, 25.35, -13, 2.1, 8.8, 2.1);
  for(let i=0;i<12;i++) {
    const theta = i*Math.PI/6;
    const x=-109+4.6*Math.cos(theta), z=-13+4.6*Math.sin(theta);
    cylinder("ashlar",x,25.3,z,.55,6.5,.55);
    for(const y of [22.5,22.8,27.6,27.9])cylinder(trim,x,y,z,.67,.21,.67);
    for(let j=0;j<8;j++) {
      const a=theta+(j+.5)*Math.PI/48;
      const h=.45+.98*(1-Math.sin(Math.PI*(j+.5)/8));
      box(trim,-109+4.62*Math.cos(a),28.6-h/2,-13+4.62*Math.sin(a),.91,h,.33,-a);
    }
  }
  cylinder("sandstone", -109, 28.55, -13, 5.5, 1.4, 5.5);
  cylinder(trim, -109, 29.24, -13, 6.1, .38, 6.1);
  cylinder("roof", -109, 29.64, -13, 5.6, .48, 5.6);
}

function fence(scene) {
  const x = 53, z = 8;
  const crimson = 0x951e36;
  for (const offset of [-6, 0, 6]) {
    cylinder(0x381e26, x, .97, z+offset, .43, 1.94, .43);
    primitive(leafGeometry, 0x863e44, x, 1.97, z+offset,.43,.44,.43);
  }
  for (const y of [.66,1.42]) box(crimson, x, y, z, .47, .48, 12.7);
  lettering(scene, 'GO TARTANS', x+.245, 1.42, z, 10.7, .32, Math.PI/2, '#fff2cd', '#8c2438');
  lettering(scene, 'GO TARTANS', x-.245, 1.42, z, 10.7, .32, -Math.PI/2, '#fff2cd', '#8c2438');
  ground(path, 55, z, 1.6, 16);
}

const treePlane=new T.PlaneGeometry();
function plant(x,z,scale,seed) {
  const h=scale*13;
  for(let i=0;i<(scale>1.35?3:2);i++) primitive(treePlane,'canopy',x,h*.49,z,h,h,1,seed+i*Math.PI/2.35);
}
const loader=new T.TextureLoader();
export const texturesReady=[];
export function texture(name,repeat=1,vertical=1){
  let map;
  texturesReady.push(new Promise((resolve,reject)=>{
    map=loader.load('./'+name+'.webp',resolve,undefined,reject);
  }));
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(repeat,vertical);
  map.anisotropy=2;
  return map;
}
function surface(name,repeat,vertical=1){
  return new T.MeshStandardMaterial({map:texture(name,repeat,vertical),roughness:.82});
}

function northCampus(scene){
  // Gates and Hillman, dark metal cladding with offset window bays.
  for(const [x,z,w,d,h] of [[-74,-82.5,32,31,26],[-50.5,-81.5,15,27,20]]){
    // Only the roof slab reaches the landing plane. Coplanar wall caps flicker.
    const slab=.32,wall=h-slab;
    box(0x30393c,x,wall/2,z,w,wall,d);
    box('roof',x,h-slab/2,z,w+.32,slab,d+.32);
    for(let face=0;face<4;face++){
      const a=face*Math.PI/2;
      const width=face%2?d:w,depth=face%2?w:d;
      function panel(color,u,y,b,bh,off){
        box(color,x+Math.sin(a)*(depth/2+off)+Math.cos(a)*u,y,z+Math.cos(a)*(depth/2+off)-Math.sin(a)*u,b,bh,.13,a);
      }
      for(let i=0;i<width/1.5-1;i++){
        const u=-width/2+1.25+i*1.5;
        panel(0x485058,u,wall/2,.04,wall,.04);
        for(let j=0;j<h/3-1;j++){
          const r=(i*13+j*7+face)%11;
          if(r<3&&j>1)continue;
          panel(0x171f26,u,1.75+j*3,1.48,2.46,.1);
          panel(r===3?0xffc578:r<6?0x729299:0x3c565e,u,1.8+j*3,1.27,2.1,.18);
        }
      }
    }
  }
  lettering(scene,'GATES   +   HILLMAN',-73,8,-66.63,16,1.3);
  hall(19,-80.5,28,27,15.4);
  box(0x846e57,18,18.5,-83,14,5,14);
  lettering(scene,'PURNELL CENTER',19,9,-66.74,16,1.3);
  box(0x49505b,-19,9.55,-80,49,.84,6);
  for(const side of [-1,1]){
    box(0x202833,-19,11.3,-80+side*2.8,49,.12,.13);
    for(let i=0;i<60;i++){
      const x=-43+i*.81;
      box(0x424852,x,10.5,-80+side*2.8,.1,1.6,.1);
      box([0xff5258,0xffb136,0x55c8ea,0x9376ff][Math.floor(i/6)%4],x,9.6,-80+side*3.1,.73,.62,.2);
    }
  }
  for(const x of [-32,-8])cylinder(0x857c73,x,4.6,-80,.78,9.2,.78);
  lettering(scene,'RANDY PAUSCH MEMORIAL BRIDGE',-19,9.55,-76.71,18,.82);
  // Diagonal campus sculpture.
  const rod=new T.Mesh(new T.CylinderGeometry(.12,.36,27,16),material(0xabb4b7));
  rod.position.set(46,11.7,-69);rod.rotation.z=-Math.PI/6;scene.add(rod);
  for(let i=0;i<7;i++){
    const x=40+i*1.63,y=2.2+i*2.82;
    primitive(leafGeometry,0x322c29,x,y+1.55,-69,.17,.21,.17);
    box([0xdb994e,0x323944,0xb45244][i%3],x,y+1,-69,.47,.78,.36);
    for(const side of [-1,1])box(0x263442,x+.16*side,y+.38,-69,.16,.8,.21);
  }
  lettering(scene,'COHON UNIVERSITY CENTER',89,8,-26.75,23,1.22,0);
  lettering(scene,'DOHERTY HALL',-24,8,-28.22,14,1.1);
  // The Cut lies west of the UC. The stadium is across the UC to the east.
  for(const x of [38,69])ground(path,x,-45,2,97);
  for(const z of [-23,-88])ground(path,55,z,38,2);
  for(let i=0;i<8;i++)plant(71,-30-i*7,.7+i%3*.08,i);
  const field=document.createElement('canvas');
  field.width=2048;field.height=1024;
  const c=field.getContext('2d');
  c.scale(20,20);c.translate(51.2,25.6);
  c.fillStyle='#435c3b';c.fillRect(-52,-26,104,52);
  for(let i=0;i<=8;i++){
    const r=25-i*.73;
    c.beginPath();c.roundRect(-24-r,-r,48+r*2,r*2,r);
    c.fillStyle=i===8?'#336444':'#963f30';c.fill();
    c.strokeStyle='#dfb5a1';c.lineWidth=.055;c.stroke();
  }
  for(let j=-5;j<5;j++){
    c.fillStyle=j%2?'#356d42':'#397646';
    c.fillRect(j*5,-13.33,5,26.66);
  }
  for(const side of [-1,1]){
    c.save();c.rotate(side*Math.PI/2);
    c.fillStyle='#922637';c.fillRect(-13.33,-30,26.66,5);
    c.fillStyle='white';c.textAlign='center';c.font='bold 3px sans-serif';
    c.fillText('CARNEGIE MELLON',0,-26.4,24);c.restore();
    for(const z of [-57.5,-54.5])cylinder(0xffcc33,155+side*30,2.4,z,.06,4.8,.06);
    box(0xffcc33,155+side*30,1.6,-56,.12,.12,3);
    for(let j=0;j<7;j++)box(0xa19889,155,.32*j,-56+side*(26+j*.72),46,.48,.78);
  }
  c.fillStyle='#f3f1de';c.strokeStyle='#fff';c.lineWidth=.16;c.strokeRect(-30,-13.33,60,26.66);
  for(let i=-50;i<=50;i++){
    if(i%5===0)c.fillRect(i*.5,-13.33,.09,26.66);
    else for(const z of [-12.9,-5,5,12.9])c.fillRect(i*.5,z,.06,.32);
  }
  const map=new T.CanvasTexture(field);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const turf=new T.Mesh(new T.PlaneGeometry(102.4,51.2),new T.MeshStandardMaterial({map}));
  turf.rotation.x=-Math.PI/2;turf.position.set(155,.035,-56);turf.receiveShadow=true;scene.add(turf);
}

export function buildCampus(scene) {
  batches.clear();
  materials.set('canopy',new T.MeshBasicMaterial({map:texture('tree'),alphaTest:.42,side:T.DoubleSide,color:0xf1e3c8}));
  materials.set('lawn',surface('grass',78,78));
  materials.set('library',surface('hunt',4));
  materials.set('doors',surface('hunt',1));
  materials.set('sandstone',surface('sandstone',4));
  materials.set('ashlar',surface('sandstone',1));
  materials.set('roof',surface('metal',3,2));
  materials.set('walk',surface('sandstone',10,1));
  materials.set('arts',surface('cfa',1));
  materials.set('brick',surface('hall',3));
  materials.set('end',surface('hall',1));
  box('lawn',0,-.5,0,440,1,440);
  box(0x4a603a,0,-1,0,1400,1,1400);
  for(const z of [-25,0]) ground("walk",-19,z,148,2.8);
  for(const x of [-74,-43,-12,22,49]) ground("ashlar",x,-13,1.9,36);
  ground(0x7c7770, 10, 107, 240, 8);
  ground(0x7c7770, 26,-104, 362, 10);
  ground(path, 72, 35, 3, 64);
  ground(path, 51, 30, 2.3, 46);
  hunt(scene);
  northCampus(scene);
  hall(90, 39, 28, 52, 15, true, true);
  lettering(scene,'COLLEGE OF FINE ARTS',75.69,8.5,39,12,.64,-Math.PI/2);
  hall(-30, 26, 108, 24, 12, true);
  hall(-24, -39, 106, 21, 15, true);
  hamerschlag(scene);
  fence(scene);
  hall(89,-56,32,58,16,false,true);
  hall(14,90,22,33,14,false,true);
  for(let i=0;i<16;i++){
    const x=-85+i*8.5;
    plant(x,-27,.62+(i%3)*.09,i);
    plant(x,3,.66+(i%4)*.075,i+1);
    for(const z of [-24,1]){
      cylinder(0x302f2b,x,1.83,z,.054,3.66,.054);
      cylinder(0x302f2b,x,.38,z,.12,.76,.12);
      primitive(leafGeometry,0xffdf9a,x,3.78,z,.22,.28,.22);
      cylinder(0x302f2b,x,4.05,z,.23,.07,.23);
    }
  }
  for(let i=0;i<8;i++){
    plant(34,11+i*5,.84+i%3*.12,i);
    plant(79+i*3,4,.93+i%4*.07,i);
    const x=-73+i*15;
    for(const z of [-22.7,-2.3]){
      box(0x673f27,x,.45,z,2.2,.09,.55);
      for(const sign of [-1,1])box(0x333134,x+sign*.85,.2,z,.09,.46,.5);
      box(0x673f27,x,.71,z+Math.sign(z+13)*.25,2.2,.34,.075);
    }
  }
  for(let i=0;i<160;i++){
    const a=i*2.39996,r=90+(i%7)*13;
    const x=r*Math.cos(a),z=r*Math.sin(a);
    if(z<-112 || z>110 || (x>115 && z>0) || x<-120) plant(x,z,.7+(i%8)*.09,i);
  }
  for(let i=0;i<72;i++){
    const a=i*2.39996, r=85+(i%9)*8;
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    if((x > 105 && z>0) || x < -119 || z < -112 || z > 111) plant(x,z,.65+(i%6)*.15,i);
  }
  const hills=new T.Mesh(new T.CylinderGeometry(340,340,123,112,1,true),
    new T.MeshBasicMaterial({map:texture('hills',5),transparent:true,side:T.BackSide,fog:false,depthWrite:false}));
  hills.material.map.wrapS=T.MirroredRepeatWrapping;
  hills.material.map.wrapT=T.ClampToEdgeWrapping;
  hills.material.map.repeat.x=4;
  hills.material.map.offset.x=.32;
  hills.material.opacity=.67;
  hills.position.y=10;
  hills.renderOrder=-5;
  scene.add(hills);
  for(let i=0;i<116;i++){
    const a=i*2.39996,r=149+(i%5)*12;
    if(Math.sin(a)*r<-110||(Math.cos(a)*r>116&&Math.sin(a)>0)||Math.cos(a)*r<-129||Math.sin(a)*r>110)plant(Math.cos(a)*r,Math.sin(a)*r,1.06+i%5*.13,i);
  }
  for (const {geometry,color,matrices} of batches.values()) {
    const mesh = new T.InstancedMesh(geometry,material(color),matrices.length);
    for (const [i,matrix] of matrices.entries()) mesh.setMatrixAt(i,matrix);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  batches.clear();
}
