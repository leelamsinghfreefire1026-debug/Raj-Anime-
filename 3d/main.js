import * as THREE from 'three';

const canvas=document.querySelector('#scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x111b31);
scene.fog=new THREE.Fog(0x111b31,13,30);
const camera=new THREE.PerspectiveCamera(38,9/16,.1,80);
camera.position.set(0,3.25,10.7); camera.lookAt(0,1.72,0);
scene.add(new THREE.HemisphereLight(0x9bb8ef,0x261b28,2.0));
const key=new THREE.DirectionalLight(0xffd3a1,3.0);key.position.set(-5,9,6);key.castShadow=true;scene.add(key);
const rim=new THREE.DirectionalLight(0x5a8dff,2.4);rim.position.set(5,5,-5);scene.add(rim);
const floor=new THREE.Mesh(new THREE.CircleGeometry(13,64),new THREE.MeshStandardMaterial({color:0x222b3b,roughness:.94}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.04;floor.receiveShadow=true;scene.add(floor);
const moon=new THREE.Mesh(new THREE.CircleGeometry(2.15,48),new THREE.MeshBasicMaterial({color:0x8ba9d9,transparent:true,opacity:.12,depthWrite:false}));moon.position.set(0,4.4,-7);scene.add(moon);
const horizonGlow=new THREE.PointLight(0x557acb,22,13);horizonGlow.position.set(0,2.5,-4);scene.add(horizonGlow);
 // Phase 14: cinematic spotlights and soft atmospheric light shafts.
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.12;
 const warmSpot=new THREE.SpotLight(0xff9b62,34,22,Math.PI/5,.62,1.25);
 warmSpot.position.set(-4.5,7,4);warmSpot.target.position.set(-.8,1.2,0);scene.add(warmSpot,warmSpot.target);
 const coolSpot=new THREE.SpotLight(0x6da8ff,38,24,Math.PI/4,.68,1.1);
 coolSpot.position.set(4.2,6.5,-1);coolSpot.target.position.set(.9,1.5,0);scene.add(coolSpot,coolSpot.target);
 const impactLight=new THREE.PointLight(0xffd9a0,0,9,2);
 impactLight.position.set(0,2,.6);scene.add(impactLight);
 function lightShaft(color,x,z,rot){
   const shaft=new THREE.Mesh(new THREE.ConeGeometry(.72,5.6,24,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.045,depthWrite:false,side:THREE.DoubleSide}));
   shaft.position.set(x,3.1,z);shaft.rotation.z=rot;scene.add(shaft);return shaft;
 }
 const warmShaft=lightShaft(0xffa16c,-2.5,-1,-.22);
 const coolShaft=lightShaft(0x6b9dff,2.5,-2,.2);

const grid=new THREE.GridHelper(24,24,0x4c5b78,0x303c55);grid.position.y=-.025;scene.add(grid);
function mat(color,rough=.72,metal=0){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});}
 // Broken stone gate ruins give the duel a layered battlefield backdrop.
 const ruinStone=mat(0x30394a,.98), ruinEdge=mat(0x475268,.92);
 for(const side of [-1,1]){
   const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.24,.39,3.55,7,3),ruinStone);
   pillar.position.set(side*2.85,1.72,-2.9);
   pillar.rotation.z=side*-.085;
   pillar.castShadow=true;pillar.receiveShadow=true;scene.add(pillar);
   const brokenCap=new THREE.Mesh(new THREE.ConeGeometry(.34,.52,7),ruinEdge);
   brokenCap.position.set(side*2.82,3.47,-2.9);
   brokenCap.rotation.z=side*.19;brokenCap.castShadow=true;scene.add(brokenCap);
   const seam=new THREE.Mesh(new THREE.TorusGeometry(.29,.025,5,7),ruinEdge);
   seam.position.set(side*2.85,1.15,-2.9);seam.rotation.x=Math.PI/2;seam.scale.set(1,.88,1);scene.add(seam);
   for(let i=0;i<4;i++){
     const debris=new THREE.Mesh(new THREE.DodecahedronGeometry(.12+((i+1)%2)*.07,0),i%2?ruinStone:ruinEdge);
     debris.position.set(side*(2.2+i*.18),.06,-2.25+(i%2)*.35);
     debris.rotation.set(i*.6,i*.8,i*.3);debris.scale.set(1.4,.7,1);debris.castShadow=true;scene.add(debris);
   }
 }
const skin=mat(0xf0c29c), dark=mat(0x151723), orange=mat(0xf06a22), black=mat(0x171a25), gold=mat(0xd7b36c,.4,.55), red=mat(0x9e1831), white=mat(0xf1eee8), hairGold=mat(0xffd33d,.8), hairInk=mat(0x10121b), eyeRed=mat(0xc51e35,.35), eyeBlue=mat(0x397ec9,.3), inkLine=mat(0x392b2a);
function box(parent,name,size,material,pos){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.name=name;m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function sphere(parent,r,material,pos,scale=[1,1,1]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;parent.add(m);return m;}
function limb(parent,material,len,r){const pivot=new THREE.Group();parent.add(pivot);const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.82,r,len,12),material);m.position.y=-len/2;m.castShadow=true;pivot.add(m);return pivot;}
function hairLock(parent,points,radius,material){
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,18,radius,8,false),material);
 mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function makeCharacter(kind){
 const nar=kind==='naruto', root=new THREE.Group();scene.add(root);
 const body=new THREE.Group();root.add(body);
 const torsoMat=nar?orange:black, legMat=nar?dark:black, sleeveMat=nar?dark:black;
 // Phase 12: sculpted, tapered torso silhouettes replace the plain box blockout.
 const torsoShape=new THREE.Shape();
 if(nar){torsoShape.moveTo(-.42,.58);torsoShape.lineTo(.42,.58);torsoShape.lineTo(.48,-.43);torsoShape.lineTo(.34,-.61);torsoShape.lineTo(-.34,-.61);torsoShape.lineTo(-.48,-.43);}
 else{torsoShape.moveTo(-.48,.68);torsoShape.lineTo(.48,.68);torsoShape.lineTo(.58,-.35);torsoShape.lineTo(.43,-.72);torsoShape.lineTo(-.43,-.72);torsoShape.lineTo(-.58,-.35);}
 torsoShape.closePath();
 const torsoGeo=new THREE.ExtrudeGeometry(torsoShape,{depth:.42,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.045,bevelThickness:.035});
 torsoGeo.translate(0,1.62,-.21);
 const torsoMesh=new THREE.Mesh(torsoGeo,torsoMat);torsoMesh.name=kind+' sculpted torso';torsoMesh.castShadow=true;torsoMesh.receiveShadow=true;body.add(torsoMesh);
 if(nar){box(body,'jacket black panel',[.18,.92,.035],dark,[0,1.62,.253]);box(body,'collar',[.62,.17,.53],dark,[0,2.23,0]);box(body,'jacket zipper',[.035,.82,.025],gold,[0,1.67,.28]);box(body,'waist belt',[.94,.13,.51],dark,[0,1.08,0]);box(body,'belt buckle',[.19,.16,.04],gold,[0,1.08,.28]);box(body,'shoulder trim left',[.28,.07,.5],gold,[-.34,2.15,0]);box(body,'shoulder trim right',[.28,.07,.5],gold,[.34,2.15,0]);}
 else {
   const cloak=box(body,'Akatsuki cloak underlayer',[1.08,1.42,.46],black,[0,1.58,0]);cloak.scale.x=1.04;
   // red cloud emblems, simplified raised cloud motifs
   for(const x of [-.29,.29]){const cloud=new THREE.Group();cloud.position.set(x,1.75,.306);body.add(cloud);const cmat=mat(0xc52642,.55);
     sphere(cloud,.105,cmat,[0,0,0],[1.3,.72,.25]);sphere(cloud,.07,cmat,[-.08,.055,.01],[.8,.8,.25]);sphere(cloud,.07,cmat,[.08,.055,.01],[.8,.8,.25]);
   }
 }
 if(!nar){
   const capeShape=new THREE.Shape();
   capeShape.moveTo(-.43,2.24);capeShape.lineTo(.43,2.24);
   capeShape.lineTo(.72,.68);capeShape.quadraticCurveTo(0,.52,-.72,.68);
   capeShape.closePath();
   const capeGeo=new THREE.ExtrudeGeometry(capeShape,{depth:.075,bevelEnabled:true,bevelSegments:2,bevelSize:.025,bevelThickness:.025});
   capeGeo.translate(0,0,-.31);
   const cape=new THREE.Mesh(capeGeo,black);cape.name='Akatsuki flowing back cloak';
   cape.castShadow=true;cape.receiveShadow=true;body.add(cape);
   for(const side of [-1,1]){
     const fold=box(body,'cloak back fold',[.045,1.12,.025],dark,[side*.39,1.47,-.225]);
     fold.rotation.z=side*.08;
   }
 }
 const head=sphere(body,.39,skin,[0,2.55,0],[.84,1.08,.78]);
 // face / eyes toward camera
 for(const x of [-.14,.14]){
   sphere(body,.052,white,[x,2.59,.294],[1,.72,.38]);
   sphere(body,.027,nar?eyeBlue:eyeRed,[x,2.59,.326],[1,.92,.55]);
   sphere(body,.012,dark,[x,2.59,.342],[1,1,.55]);
   sphere(body,.008,white,[x-.008,2.601,.35],[1,1,.45]);
   const brow=box(body,'eyebrow',[.14,.032,.028],nar?hairGold:dark,[x,2.69,.31]);brow.rotation.z=x<0?-.06:.06;
   const lid=box(body,'upper eyelid',[.13,.018,.02],dark,[x,2.635,.315]);lid.rotation.z=x<0?-.08:.08;
   if(!nar){for(let k=0;k<3;k++){const tomoe=sphere(body,.008,dark,[x+.022*Math.cos(k*2.1),2.59+.022*Math.sin(k*2.1),.352],[1,1,.6]);}}
 }
 if(!nar){for(const x of [-.14,.14]){const line=box(body,'under-eye detail',[.12,.018,.018],red,[x,2.49,.302]);line.rotation.z=x<0?-.12:.12;}}
 box(body,'nose',[.07,.12,.09],skin,[0,2.48,.34]);
 box(body,'headband',[.77,.16,.69],nar?dark:dark,[0,2.82,0]);
 const plate=box(body,'forehead metal plate',[.32,.19,.035],gold,[0,2.82,.355]);
 // Leaf swirl mark or slash etched impression
 const mark=box(body,'headband mark',[.16,.025,.012],dark,[0,2.82,.378]);mark.rotation.z=-.16;
 const plateLine=box(body,'plate engraving',[.19,.012,.014],white,[0,2.77,.38]);
 if(nar){
   // swept blond spikes
   sphere(body,.36,hairGold,[0,2.84,-.02],[1.08,.62,.95]);
   for(let i=0;i<9;i++){const a=(i/9)*Math.PI*2;const spike=new THREE.Mesh(new THREE.ConeGeometry(.115,.48,7),hairGold);spike.position.set(Math.cos(a)*.25,3.02+Math.sin(i*2)*.06,Math.sin(a)*.22);spike.rotation.z=-Math.cos(a)*.65;spike.rotation.x=Math.sin(a)*.55;body.add(spike);}
   for(const x of [-1,1]){for(let j=0;j<3;j++){const whisk=box(body,'whisker mark',[.13,.018,.018],dark,[x*.22,2.49-j*.075,.304]);whisk.rotation.z=x<0?-.12:.12;}}
 }else{
   sphere(body,.38,hairInk,[0,2.85,-.09],[1.1,.85,1.05]);
   for(const x of [-.29,.29]){const strand=box(body,'long hair strand',[.13,.88,.14],hairInk,[x,2.3,-.02]);strand.rotation.z=x<0?-.08:.08;}
   for(const x of [-.2,0,.2]){const bang=new THREE.Mesh(new THREE.ConeGeometry(.105,.48,8),hairInk);bang.position.set(x,2.62,.19);bang.rotation.x=-.22;bang.rotation.z=x*.55;body.add(bang);}
   box(body,'Akatsuki high collar',[.92,.24,.2],black,[0,2.28,-.05]);
   for(const side of [-1,1]){const tail=box(body,'headband cloth tail',[.12,.48,.08],dark,[side*.4,2.62,-.22]);tail.rotation.z=side*.2;}
 }
 // Secondary hair silhouette pieces are grouped so they can sway with head motion.
 const hairSway=new THREE.Group();hairSway.position.set(0,2.76,-.12);body.add(hairSway);
 if(nar){
   for(const side of [-1,1]){
     const lock=new THREE.Mesh(new THREE.ConeGeometry(.105,.42,7),hairGold);
     lock.position.set(side*.29,-.12,.03);lock.rotation.z=side*.72;hairSway.add(lock);
   }
 }else{
   for(const side of [-1,1]){
     const lock=new THREE.Mesh(new THREE.ConeGeometry(.09,.66,8),hairInk);
     lock.position.set(side*.34,-.38,-.015);lock.rotation.z=side*.12;hairSway.add(lock);
   }
 }
 // Layered curved locks add depth and motion to the hair silhouettes.
 if(nar){
   hairLock(hairSway,[[-.24,-.02,.13],[-.32,-.18,.22],[-.39,-.34,.27]],.052,hairGold);
   hairLock(hairSway,[[.02,.02,.16],[.10,-.14,.25],[.16,-.32,.28]],.058,hairGold);
   hairLock(hairSway,[[.24,-.01,.10],[.34,-.17,.17],[.40,-.29,.20]],.048,hairGold);
 }else{
   for(const side of [-1,1]){
     hairLock(hairSway,[[side*.13,.03,.17],[side*.18,-.20,.22],[side*.22,-.42,.24],[side*.25,-.67,.20]],.055,hairInk);
     hairLock(hairSway,[[side*.34,-.12,-.02],[side*.39,-.35,.02],[side*.42,-.61,.05],[side*.39,-.82,.02]],.045,hairInk);
   }
   hairLock(hairSway,[[0,.08,.17],[.015,-.12,.25],[.06,-.34,.26]],.05,hairInk);
 }
 // Rounded shoulder forms soften the blockout silhouette.
 for(const side of [-1,1]){
   sphere(body,.22,nar?orange:black,[side*.48,2.04,0],[1,.82,1]);
 }
 const arms=[];
 for(const side of [-1,1]){
   const shoulder=new THREE.Group();shoulder.position.set(side*.55,2.08,0);body.add(shoulder);
   const upper=limb(shoulder,sleeveMat,.58,.17);upper.rotation.z=side*.28;
   const elbow=new THREE.Group();elbow.position.y=-.58;shoulder.add(elbow);
   const fore=limb(elbow,sleeveMat,.55,.145);fore.rotation.z=-side*.12;
   sphere(elbow,.14,skin,[0,-.58,0],[1,.9,1]);
   arms.push({shoulder,elbow,side,fore});
 }
 const legs=[];
 for(const side of [-1,1]){
   const hip=new THREE.Group();hip.position.set(side*.25,1.05,0);body.add(hip);
   const upper=limb(hip,legMat,.58,.19);
   const knee=new THREE.Group();knee.position.y=-.58;hip.add(knee);
   limb(knee,legMat,.55,.16);
   box(knee,'shinobi sandal',[.32,.17,.48],dark,[0,-.61,.1]);
   const toe=sphere(knee,.16,dark,[0,-.62,.28],[1,.55,1.35]);
   const strap=box(knee,'sandal ankle strap',[.29,.055,.24],nar?orange:red,[0,-.52,.06]);
   strap.rotation.z=side*.025;
   legs.push({hip,knee,side});
 }
 // Extra silhouette details: gloves, wrist wraps, ear pieces and costume seams.
 for(const {shoulder,elbow,side} of arms){
   const cuff=box(elbow,'wrist cuff',[.29,.12,.3],nar?dark:red,[0,-.91,0]);
   cuff.rotation.z=side*.08;
   sphere(elbow,.145,nar?skin:dark,[0,-1.08,.035],[1,.78,.9]);
   if(nar){
     box(shoulder,'orange sleeve stripe',[.055,.42,.025],gold,[side*.02,-.25,.158]);
   }else{
     box(shoulder,'cloak sleeve trim',[.28,.055,.3],red,[side*.015,-.48,.015]);
   }
 }
 for(const side of [-1,1]){
   sphere(body,.085,skin,[side*.32,2.53,-.015],[.55,1,.45]);
   if(nar){
     box(body,'jacket side seam',[.025,.72,.025],gold,[side*.43,1.62,.245]);
     box(body,'leg pouch',[.24,.3,.12],dark,[side*.34,.78,.22]);
   }else{
     box(body,'cloak front trim',[.035,.95,.025],red,[side*.48,1.55,.29]);
   }
 }
 // Neck, cheek and layered collar forms give the head-to-body connection more volume.
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.25,12),skin);neck.position.set(0,2.25,0);neck.castShadow=true;body.add(neck);
 for(const side of [-1,1]){
   sphere(body,.105,skin,[side*.285,2.48,.12],[.72,.9,.55]);
   if(nar){const cheek=sphere(body,.095,skin,[side*.205,2.43,.255],[1,.62,.35]);}
 }
 // Small facial features and layered costume accents improve the front-facing read.
 const mouth=box(body,'mouth',[.105,.018,.018],dark,[0,2.36,.325]);
 mouth.rotation.z=.02;
 if(nar){
   box(body,'jacket chest panel',[.28,.3,.035],orange,[.22,1.82,.258]);
   box(body,'sleeve patch',[.16,.16,.035],gold,[-.48,1.92,.03]);
 }else{
   box(body,'cloak inner collar',[.52,.09,.12],red,[0,2.19,.19]);
 }
 // Phase 13: layered costume accents improve silhouette readability in vertical close-ups.
 if(nar){
   const patch=sphere(body,.105,gold,[-.43,1.93,.19],[1,.92,.24]);
   const spiral=new THREE.Mesh(new THREE.TorusGeometry(.052,.012,6,24),dark);
   spiral.position.set(-.43,1.93,.222);spiral.rotation.z=.35;body.add(spiral);
   for(const side of [-1,1]){
     const lapel=box(body,'layered jacket lapel',[.16,.48,.055],orange,[side*.22,1.88,.29]);
     lapel.rotation.z=side*-.22;
     const seam=box(body,'lapel piping',[.018,.42,.018],gold,[side*.28,1.88,.326]);
     seam.rotation.z=side*-.22;
   }
   for(let i=0;i<3;i++){
     const stitch=box(body,'jacket stitch',[.07,.014,.012],gold,[.35,1.48+i*.11,.267]);
     stitch.rotation.z=.08;
   }
 }else{
   for(const side of [-1,1]){
     const panel=box(body,'layered cloak front panel',[.27,.94,.055],black,[side*.22,1.55,.315]);
     panel.rotation.z=side*.035;
     const piping=box(body,'cloak panel piping',[.018,.91,.018],red,[side*.36,1.55,.35]);
     piping.rotation.z=side*.035;
     const hem=box(body,'cloak hem accent',[.48,.035,.025],red,[side*.23,1.08,.34]);
     hem.rotation.z=side*.035;
   }
   for(const x of [-.29,.29]){
     const ring=new THREE.Mesh(new THREE.TorusGeometry(.082,.012,6,24),red);
     ring.position.set(x,1.75,.335);body.add(ring);
   }
 }
 return {root,body,arms,legs,nar,hairSway};
}
const naruto=makeCharacter('naruto'),itachi=makeCharacter('itachi');
naruto.root.position.set(-1.08,0,0);itachi.root.position.set(1.08,0,0);itachi.root.rotation.y=-.12;
// Chakra clash props: glowing Rasengan-like sphere versus a stylized fireball.
function energyBall(color, emissive, radius){
 const group=new THREE.Group();
 const core=new THREE.Mesh(new THREE.SphereGeometry(radius,32,24),new THREE.MeshStandardMaterial({color,emissive,emissiveIntensity:2.4,roughness:.22,metalness:.05}));
 group.add(core);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(radius*1.32,.025,8,64),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.82}));
 halo.rotation.x=Math.PI/2;group.add(halo);
 const halo2=new THREE.Mesh(new THREE.TorusGeometry(radius*1.55,.014,8,64),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.55}));
 halo2.rotation.y=Math.PI/2;group.add(halo2);
 const light=new THREE.PointLight(color,0,5);group.add(light);
 group.userData={core,halo,halo2,light};scene.add(group);return group;
}
const rasengan=energyBall(0x53baff,0x147dff,.28);
const fireball=energyBall(0xff7a28,0xff3b08,.31);
const clashFlash=new THREE.Mesh(new THREE.SphereGeometry(.62,24,20),new THREE.MeshBasicMaterial({color:0xffe5a3,transparent:true,opacity:0,depthWrite:false}));
scene.add(clashFlash);
const shockwave=new THREE.Mesh(new THREE.TorusGeometry(.55,.035,8,64),new THREE.MeshBasicMaterial({color:0xffd18a,transparent:true,opacity:0}));
shockwave.rotation.x=Math.PI/2;scene.add(shockwave);
// Impact fractures: thin luminous cracks spread across the stone floor at the energy collision.
const impactCracks=new THREE.Group();scene.add(impactCracks);
const crackMaterial=new THREE.LineBasicMaterial({color:0xffbd78,transparent:true,opacity:0,depthWrite:false});
for(let i=0;i<10;i++){
 const angle=(i/10)*Math.PI*2;
 const length=.55+(i%3)*.22;
 const points=[new THREE.Vector3(0,.012,0)];
 for(let j=1;j<=4;j++){
   const bend=(j%2===0?-.075:.075)*(i%2?1:-1);
   const a=angle+bend;
   const r=length*j/4;
   points.push(new THREE.Vector3(Math.cos(a)*r,.012,Math.sin(a)*r));
 }
 const geometry=new THREE.BufferGeometry().setFromPoints(points);
 impactCracks.add(new THREE.Line(geometry,crackMaterial));
}
impactCracks.position.set(0,0,.15);
const particles=new THREE.Group();scene.add(particles);
// Phase 7: stylized motion streaks and drifting ember lights add depth to the action.
const streaks=[];
for(let i=0;i<3;i++){
 const material=new THREE.MeshBasicMaterial({color:i===1?0x69baff:0xffa45d,transparent:true,opacity:0,depthWrite:false});
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.012,.035,1,8),material);
 mesh.visible=false;scene.add(mesh);streaks.push(mesh);
}
const embers=[];
for(let i=0;i<34;i++){
 const material=new THREE.MeshBasicMaterial({color:i%3===0?0x72baff:0xffa45d,transparent:true,opacity:.3+Math.random()*.35});
 const ember=new THREE.Mesh(new THREE.SphereGeometry(.018+Math.random()*.022,6,6),material);
 ember.userData={x:(Math.random()-.5)*6,y:Math.random()*4.6,z:-1.5-Math.random()*4,phase:Math.random()*Math.PI*2,speed:.35+Math.random()*.65};
 scene.add(ember);embers.push(ember);
}
const auraMats=[new THREE.MeshBasicMaterial({color:0xff8a35,transparent:true,opacity:.22,side:THREE.DoubleSide}),new THREE.MeshBasicMaterial({color:0x4f9dff,transparent:true,opacity:.2,side:THREE.DoubleSide})];
function makeAura(colorMat){const ring=new THREE.Mesh(new THREE.TorusGeometry(.88,.035,8,48),colorMat);ring.rotation.x=Math.PI/2;ring.position.y=.08;scene.add(ring);return ring;}
const narAura=makeAura(auraMats[0]),itaAura=makeAura(auraMats[1]);
function burst(color,count=24){for(let i=0;i<count;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.045,8,8),new THREE.MeshBasicMaterial({color,transparent:true}));p.position.set((Math.random()-.5)*1.8,1.4+Math.random()*1.6,(Math.random()-.5)*.8);p.userData.v=new THREE.Vector3((Math.random()-.5)*.13,Math.random()*.12,(Math.random()-.5)*.1);p.userData.life=1;particles.add(p);}}
let start=performance.now(),playing=false,elapsed=0,recording=false,recorder=null,chunks=[],lastBurst=-10;
const duration=18;
const $=id=>document.getElementById(id);
function smoothstep(a,b,x){const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);}
function mix(a,b,w){return a+(b-a)*w;}
function pose(char,t,phase){
 const {body,arms,legs,nar,hairSway}=char;
 const facing=nar?1:-1;
 const rush=smoothstep(3,3.65,t)*(1-smoothstep(6.15,6.95,t));
 const dodge=smoothstep(6.85,7.55,t)*(1-smoothstep(8,8.55,t));
 const counter=smoothstep(7.85,8.55,t)*(1-smoothstep(10.15,10.95,t));
 const windup=smoothstep(2.35,2.95,t)*(1-smoothstep(3.15,3.55,t));
 const duck=smoothstep(6.65,7.15,t)*(1-smoothstep(7.65,8.2,t));
 const recoil=smoothstep(12.65,12.82,t)*(1-smoothstep(13.12,13.55,t));
 const charge=smoothstep(10.85,11.75,t)*(1-smoothstep(12.2,12.75,t));
 const impact=smoothstep(12.25,12.8,t)*(1-smoothstep(13.35,14.05,t));
 const recover=smoothstep(13.65,15.2,t);
 const beat=Math.sin(t*8.5+(nar?0:Math.PI));
 // Reset the complete local transform every frame so procedural offsets never accumulate.
 body.position.set(0,0,0);
 hairSway.rotation.z=Math.sin(t*2.4+(nar?0:1.1))*.025+Math.sin(t*3.4+(nar?0:1.1))*.018+(rush+counter)*Math.sin(t*10)*.025;
 body.rotation.set(0,0,0);body.position.y=0;
 arms.forEach(({shoulder,elbow,side,fore})=>{shoulder.rotation.set(0,0,side*.12);elbow.rotation.z=0;fore.rotation.z=0;});
 legs.forEach(({hip,knee,side})=>{hip.rotation.z=side*.025;knee.rotation.z=0;});
 const runCycle=Math.sin((t-3.15)*11);
 // Anticipation, low evasive footwork and a brief recoil make each beat read clearly.
 body.rotation.z+=facing*(-.10*rush+.08*counter)+beat*.018*(rush+counter);
 body.rotation.y+=facing*.16*windup-facing*.22*duck+facing*.12*recoil;
 body.rotation.x+=-.08*windup+.13*duck-.1*recoil;
 body.position.y+=.025*Math.sin(t*3+(nar?0:1))+.07*rush+.045*counter-.035*dodge-.105*duck-.055*recoil;
 body.position.x+=facing*.045*windup-facing*.065*duck-facing*.035*recoil;
 arms.forEach(({shoulder,elbow,fore,side},i)=>{const swing=(i===0?1:-1)*runCycle*rush*.28;shoulder.rotation.z+=-side*.08+swing;elbow.rotation.z+=(-.25+Math.max(0,runCycle)*.3)*rush;fore.rotation.z+=swing*.45;});
 legs.forEach(({hip,knee},i)=>{
   const phase=(t-3.15)*11+(i===0?0:Math.PI);
   const stride=Math.sin(phase);
   hip.rotation.z+=(i===0?1:-1)*stride*rush*.32;
   knee.rotation.z+=(.08+.2*Math.max(0,stride))*rush;
   // Small planted-step compression adds weight to the rush.
   knee.rotation.z+=.06*(.5+.5*Math.cos(phase*2))*rush;
 });
 body.rotation.z+=facing*.36*dodge;arms[0].shoulder.rotation.z+=-.82*dodge;arms[1].shoulder.rotation.z+=.54*dodge;arms[0].elbow.rotation.z+=-.52*dodge;arms[1].elbow.rotation.z+=.28*dodge;legs[0].hip.rotation.z+=.48*dodge;legs[0].knee.rotation.z+=.42*dodge;legs[1].hip.rotation.z-=.28*dodge;
 // Duck under the incoming line, then drive back up into the counter.
 arms[0].shoulder.rotation.z+=-.42*duck;arms[1].shoulder.rotation.z+=.72*duck;
 arms[0].elbow.rotation.z+=-.38*duck;arms[1].elbow.rotation.z+=-.3*duck;
 legs[0].hip.rotation.z+=.34*duck;legs[1].hip.rotation.z-=.3*duck;
 legs[0].knee.rotation.z+=.48*duck;legs[1].knee.rotation.z+=.38*duck;
 body.rotation.z-=facing*.24*counter;body.position.y+=.045*counter*Math.sin(t*7);arms[0].shoulder.rotation.z+=-.96*counter;arms[1].shoulder.rotation.z+=.7*counter;arms[0].elbow.rotation.z+=-.62*counter;arms[1].elbow.rotation.z+=.4*counter;arms[0].fore.rotation.z+=.34*counter;arms[1].fore.rotation.z-=.24*counter;legs[0].hip.rotation.z+=-.42*counter;legs[1].hip.rotation.z+=.38*counter;legs[0].knee.rotation.z+=.3*counter;
 body.rotation.z+=facing*.2*charge;body.position.y+=.13*charge+.025*Math.sin(t*12)*charge;arms[0].shoulder.rotation.z+=-.95*charge;arms[1].shoulder.rotation.z+=-.88*charge;arms[0].elbow.rotation.z+=-.36*charge;arms[1].elbow.rotation.z+=.36*charge;legs[0].hip.rotation.z+=-.32*charge;legs[1].hip.rotation.z+=.34*charge;
 body.rotation.z+=facing*.14*impact;body.position.y-=.11*impact;arms.forEach(({shoulder,elbow,fore,side},i)=>{shoulder.rotation.z+=(-side*.34+(i===0?-.12:.12))*impact;elbow.rotation.z+=-.18*impact;fore.rotation.z+=.12*impact;});legs[0].hip.rotation.z+=.16*impact;legs[1].hip.rotation.z-=.14*impact;
 // Tiny hit-stop-style recoil sells the energy collision without graphic contact.
 arms[0].shoulder.rotation.z+=-.22*recoil;arms[1].shoulder.rotation.z+=.18*recoil;
 arms[0].elbow.rotation.z+=.2*recoil;arms[1].elbow.rotation.z+=.16*recoil;
 legs[0].hip.rotation.z-=.12*recoil;legs[1].hip.rotation.z+=.1*recoil;
 body.rotation.z*=1-.72*recover;body.position.y*=1-.82*recover;
 arms.forEach(({shoulder,elbow,fore,side})=>{shoulder.rotation.z=mix(shoulder.rotation.z,side*.12,recover);elbow.rotation.z=mix(elbow.rotation.z,0,recover);fore.rotation.z=mix(fore.rotation.z,0,recover);});
 legs.forEach(({hip,knee,side})=>{hip.rotation.z=mix(hip.rotation.z,side*.025,recover);knee.rotation.z=mix(knee.rotation.z,0,recover);});
}
function update(t){
 // Animated light intensity adds a restrained flare at the chakra collision.
 const clashGlow=Math.max(0,Math.sin((t-12.45)*Math.PI*1.6))*Math.max(0,1-Math.abs(t-13.1)/1.1);
 warmSpot.intensity=30+Math.sin(t*1.15)*1.8;
 coolSpot.intensity=34+Math.sin(t*.92+1.4)*2.2;
 impactLight.intensity=clashGlow*42;
 warmShaft.material.opacity=.03+.012*(.5+.5*Math.sin(t*.7));
 coolShaft.material.opacity=.03+.012*(.5+.5*Math.sin(t*.8+1));
 elapsed=t;
 const phase=t<3?0:t<7?1:t<11?2:t<15?3:0;
 const names=['SHOT 01 · FACE OFF','SHOT 02 · RUSH & CLASH','SHOT 03 · DODGE & COUNTER','SHOT 04 · CHAKRA IMPACT','SHOT 05 · FINAL STAND'];
 const idx=t<3?0:t<7?1:t<11?2:t<15?3:4;
 $('shot').textContent=names[idx];$('clock').textContent='00:'+String(Math.floor(t)).padStart(2,'0');$('timeline').value=String(t);$('timeline-time').textContent='00:'+String(Math.floor(t)).padStart(2,'0')+' / 00:18';
 $('hint').textContent=['Two shinobi face each other…','Naruto rushes in and the clash begins!','A sharp side-step opens the counter!','Blue chakra and blazing fire collide in a burst!','The battlefield falls silent.'][idx];
 $('shot-title').textContent=['THE STANDOFF','SHADOWS COLLIDE','A SHINOBI’S COUNTER','CHAKRA OVERLOAD','SILENCE AFTER THE STORM'][idx];
 $('shot-subtitle').textContent=['Two shinobi. One inevitable clash.','Speed meets precision.','One opening changes everything.','Two forces collide in a flash of light.','Only the wind remains.'][idx];
 const titleIn= t<3? t/0.35 : t<7?(t-3)/0.35 : t<11?(t-7)/0.35 : t<15?(t-11)/0.35 : (t-15)/0.35;
 const titleOut= t<3? (3-t)/0.35 : t<7?(7-t)/0.35 : t<11?(11-t)/0.35 : t<15?(15-t)/0.35 : 1;
 $('shot-title').parentElement.style.opacity=String(Math.max(0,Math.min(1,titleIn,titleOut)));
 const impactPulse=Math.max(0,Math.sin((t-12.62)*Math.PI*2.35))*Math.max(0,1-Math.abs(t-13.08)/.72);
 $('impact-flash').style.opacity=String(impactPulse*.58);
 crackMaterial.opacity=impactPulse*.9;
 impactCracks.scale.setScalar(.65+impactPulse*1.15);
 pose(naruto,t,phase);pose(itachi,t,phase);
 // Choreographed movement beats: a forward rush, a clean side-step, then a counter lunge.
 const rush=Math.max(0,Math.sin(Math.max(0,Math.min(1,(t-3.15)/1.2))*Math.PI));
 const counter=Math.max(0,Math.sin(Math.max(0,Math.min(1,(t-8.05)/1.15))*Math.PI));
 const retreat=t>=7&&t<11?Math.sin((t-7)*Math.PI/2):0;
 const approach=t<3?0:t<7?Math.sin((t-3)/4*Math.PI)*.48:t<11?.12+counter*.22:t<15?.1:0;
 naruto.root.position.x=-1.08+approach+rush*.16-retreat*.12;
 itachi.root.position.x=1.08-approach-counter*.13+retreat*.12;
 naruto.root.position.z=t>=7&&t<11?retreat*.5:0;
 itachi.root.position.z=t>=7&&t<11?-retreat*.38:0;
 const faceTurn=smoothstep(2.8,3.8,t)*(1-smoothstep(10.2,11.3,t));
 const dodgeLean=smoothstep(6.7,7.5,t)*(1-smoothstep(10.2,11.1,t));
 naruto.root.rotation.y=faceTurn*.18;itachi.root.rotation.y=-.12-faceTurn*.06;
 naruto.root.rotation.z=dodgeLean*Math.sin(t*5)*.045;itachi.root.rotation.z=-dodgeLean*Math.sin(t*5)*.045;
 // Phase 11: continuous camera transitions instead of abrupt shot changes.
 const impactShake=t>12.55&&t<13.65?Math.sin(t*48)*.065:0;
 const push=smoothstep(2.7,3.5,t)*(1-smoothstep(6.45,7.2,t));
 const dodgeShot=smoothstep(6.7,7.45,t)*(1-smoothstep(10.55,11.35,t));
 const close=smoothstep(10.7,11.5,t)*(1-smoothstep(14.25,15.35,t));
 const finalPull=smoothstep(14.1,15.35,t);
 const cameraTargetX=Math.sin((t-3)*.8)*.24*push+Math.sin((t-7)*1.5)*.3*dodgeShot;
 const shotZoom=10.7-.8*push-.65*dodgeShot-2.05*close+.9*finalPull;
 const shotHeight=2.95+.05*close+.025*push;
 const orbitDrift=Math.sin(t*1.35)*.12*(push+dodgeShot*.7);
 camera.position.x=cameraTargetX+orbitDrift+Math.sin(t*.42)*.035+impactShake;
 camera.position.y=shotHeight+Math.sin(t*.7)*.035+impactShake*.35;
 camera.position.z=shotZoom;
 camera.fov=38-push*1-dodgeShot*.5-close*3+finalPull*.2;
 camera.updateProjectionMatrix();
 camera.lookAt(cameraTargetX*.28,1.72+close*.2,0);
 camera.rotation.z=dodgeShot*Math.sin((t-7)*1.3)*.018+impactShake*.12;
 // Stylized speed streaks sweep across the frame during movement beats.
 const streakActive=(t>=3.35&&t<6.9)||(t>=8.05&&t<10.75);
 streaks.forEach((mesh,i)=>{
   const active=streakActive;
   mesh.visible=active;
   mesh.material.opacity=active?(i===1?.36:.24)*(0.55+0.45*Math.sin(t*17+i)):0;
   if(active){
     const direction=(i-1)*.24;
     const x=(i-1)*.28+Math.sin(t*8+i)*.35;
     const y=1.2+i*.55+Math.cos(t*9+i)*.18;
     const length=1.15+(i===1?.5:0);
     mesh.position.set(x,y,.7+i*.08);
     mesh.rotation.set(0,0,-.65+direction+Math.sin(t*5+i)*.16);
     mesh.scale.set(1,length,1);
   }
 });
 embers.forEach(ember=>{
   const d=ember.userData;
   ember.position.set(d.x+Math.sin(t*.55+d.phase)*.16,d.y+((t*d.speed+d.phase)%4.8),d.z);
   ember.material.opacity=.18+.22*(.5+.5*Math.sin(t*3+d.phase));
 });
 // The two energies build, meet, and burst without showing graphic impact.
 const charge=Math.max(0,Math.min(1,(t-11)/1.1));
 const fade=Math.max(0,1-(t-14.35)/.65);
 const active= t>=11&&t<=15;
 rasengan.visible=active;fireball.visible=active;clashFlash.visible=active;shockwave.visible=active;
 if(active){
   const pulse=1+Math.sin(t*18)*.09;
   const meet=Math.min(1,Math.max(0,(t-12.2)/1.1));
   rasengan.position.set(-.56+meet*.48,1.92+Math.sin(t*8)*.055,.48);
   fireball.position.set(.56-meet*.48,1.92+Math.cos(t*7)*.055,.48);
   rasengan.scale.setScalar((.45+charge*.72)*pulse);
   fireball.scale.setScalar((.42+charge*.76)*pulse);
   rasengan.userData.light.intensity=2+charge*8;
   fireball.userData.light.intensity=2+charge*8;
   rasengan.userData.halo.rotation.z=t*2.7;
   fireball.userData.halo.rotation.z=-t*2.2;
   rasengan.userData.halo2.rotation.x=t*2.1;
   fireball.userData.halo2.rotation.y=t*2.4;
   const impact=Math.max(0,Math.sin((t-12.8)*Math.PI*1.35));
   clashFlash.position.set(0,1.92,.52);
   clashFlash.scale.setScalar(.3+impact*1.35);
   clashFlash.material.opacity=impact*.48*fade;
   shockwave.position.set(0,1.92,.45);
   shockwave.scale.setScalar(.5+impact*2.3);
   shockwave.material.opacity=impact*.68*fade;
 }else{
   rasengan.userData.light.intensity=0;fireball.userData.light.intensity=0;
   clashFlash.material.opacity=0;shockwave.material.opacity=0;
 }
 narAura.position.x=naruto.root.position.x;itaAura.position.x=itachi.root.position.x;narAura.material.opacity=.12+Math.sin(t*5)*.07;itaAura.material.opacity=.1+Math.sin(t*4.4+1)*.07;narAura.scale.setScalar(1+Math.sin(t*4)*.06);itaAura.scale.setScalar(1+Math.sin(t*4+1)*.06);
 if((t>6.8&&t<7.1||t>10.8&&t<11.1||t>14.7&&t<15)&&t-lastBurst>2){burst(t>10?0x65a8ff:0xffa34d,44);lastBurst=t;}
 if(t>=11&&t<15){narAura.scale.setScalar(1.1+Math.sin(t*8)*.16);itaAura.scale.setScalar(1.1+Math.sin(t*8+1)*.16);}
 particles.children.forEach(p=>{p.position.add(p.userData.v);p.userData.life-=.018;p.scale.multiplyScalar(.985);p.material.opacity=Math.max(0,p.userData.life);if(p.userData.life<=0)particles.remove(p);});
}
function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
$('timeline').addEventListener('input',e=>{playing=false;elapsed=Number(e.target.value);update(elapsed);$('play').textContent='▶ Play cinematic';});
window.addEventListener('resize',resize);resize();
function loop(now){requestAnimationFrame(loop);if(playing){elapsed=(now-start)/1000;if(elapsed>=duration){elapsed=duration;playing=false;$('play').textContent='▶ Play cinematic';if(recording&&recorder?.state==='recording'){recorder.stop();recording=false;$('record').textContent='● Record video';}}update(elapsed);}renderer.render(scene,camera);}
requestAnimationFrame(loop);
$('play').onclick=()=>{if(!playing){if(elapsed>=duration)elapsed=0;start=performance.now()-elapsed*1000;playing=true;$('play').textContent='Ⅱ Pause';}else{playing=false;$('play').textContent='▶ Play cinematic';}};
$('restart').onclick=()=>{playing=false;elapsed=0;particles.clear();lastBurst=-10;update(0);$('play').textContent='▶ Play cinematic';};
$('record').onclick=()=>{if(!recording){const stream=renderer.domElement.captureStream(30);chunks=[];const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>{const blob=new Blob(chunks,{type:'video/webm'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='naruto-vs-itachi-3d-preview.webm';a.click();$('download').disabled=false;};recorder.start();recording=true;$('record').textContent='■ Stop recording';if(!playing)$('play').click();}else{recorder.stop();recording=false;$('record').textContent='● Record video';}};
$('download').onclick=()=>{if(chunks.length){const blob=new Blob(chunks,{type:'video/webm'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='naruto-vs-itachi-3d-preview.webm';a.click();}};
update(0);
