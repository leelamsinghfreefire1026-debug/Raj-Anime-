(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d'),W=1280,H=720;
const defaults={scene:'rooftop',playing:true,fight:true,impact:true,fx:true,zoom:1,shake:.35,glow:.55,time:0,duration:30,active:'shin'};
const state={...defaults,manual:false,held:{}};const health={shin:100,rin:100};let roundOver=false;const hitUntil={shin:0,rin:0};const fighters={
 shin:{name:'SHIN',x:420,pose:'ready',expression:'focused',color:'#e68a3c',dark:'#a7442e',hair:'#f2c84e',eye:'#48a7d4',scarf:'#c94f45',scale:1},
 rin:{name:'RIN',x:860,pose:'ready',expression:'focused',color:'#398cb9',dark:'#244d7d',hair:'#25344e',eye:'#72d8ef',scarf:'#58b8d1',scale:1}
};
const KEY='raj-anime-cinematic-v3';let keyframes={shin:[{time:0,x:420,pose:'ready',expression:'focused'}],rin:[{time:0,x:860,pose:'ready',expression:'focused'}]};
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&saved.fighters&&saved.keyframes){for(const id of ['shin','rin']){if(saved.fighters[id])Object.assign(fighters[id],saved.fighters[id]);if(Array.isArray(saved.keyframes[id]))keyframes[id]=saved.keyframes[id]}if(['rooftop','forest','arena'].includes(saved.scene))state.scene=saved.scene}}catch{}
let last=0,fpsCount=0,fpsAt=0,activeFrame=-1,particles=Array.from({length:90},(_,i)=>({x:(i*197)%W,y:(i*113)%H,r:1+(i%3),s:.3+(i%5)*.12,p:i*1.7}));
function resize(){let d=Math.min(devicePixelRatio||1,2),r=canvas.getBoundingClientRect();canvas.width=Math.max(1,r.width*d);canvas.height=Math.max(1,r.height*d);ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)}new ResizeObserver(resize).observe(canvas);resize();
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function gradient(top,mid,bottom){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(.55,mid);g.addColorStop(1,bottom);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
function background(t){if(state.scene==='forest'){gradient('#142f43','#638d75','#e8b77c');for(let i=0;i<22;i++){let x=i*62-20,h=180+(i*71)%260;ctx.fillStyle=i%2?'#173e3c':'#205448';ctx.fillRect(x,440-h,18,h+280);for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(x+9+(j-2)*18,440-h+j*24,42,0,Math.PI*2);ctx.fillStyle=i%2?'#28664c':'#347554';ctx.fill()}}ctx.fillStyle='#e8d4a2';ctx.beginPath();ctx.arc(970,190,58,0,Math.PI*2);ctx.fill()}
else if(state.scene==='arena'){gradient('#080e25','#25244a','#5b3d62');ctx.fillStyle='#c7d7ff';ctx.beginPath();ctx.arc(990,160,65,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.18;ctx.fillStyle='#c7d7ff';ctx.beginPath();ctx.arc(990,160,105,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;for(let i=0;i<18;i++){let x=i*78;ctx.fillStyle='#151b37';ctx.beginPath();ctx.moveTo(x,500);ctx.lineTo(x+25,250+(i%4)*40);ctx.lineTo(x+54,500);ctx.fill()}}
else{gradient('#172b50','#b45d66','#f5a66e');let sun=ctx.createRadialGradient(910,340,10,910,340,210);sun.addColorStop(0,'#ffe3ad');sun.addColorStop(.3,'#ffc18b55');sun.addColorStop(1,'#ffb17a00');ctx.fillStyle=sun;ctx.fillRect(650,80,520,500);ctx.fillStyle='#ffe1b2';ctx.beginPath();ctx.arc(910,340,48,0,Math.PI*2);ctx.fill();for(let l=0;l<3;l++){let y=430+l*50;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=8)ctx.lineTo(x,y-Math.sin((x+l*100)/120)*35-Math.sin(x/43+l)*12);ctx.lineTo(W,H);ctx.closePath();ctx.fillStyle=['#34405c','#25334b','#19263a'][l];ctx.fill()}}
for(let i=0;i<7;i++){let x=((i*235+t*(state.scene==='arena'?2:7+i%3))%(W+300))-150,y=125+(i%4)*63;ctx.globalAlpha=.10;ctx.fillStyle='#fff0e7';for(let j=0;j<5;j++){ctx.beginPath();ctx.ellipse(x+j*27,y+Math.sin(j+i)*5,35,12,0,0,Math.PI*2);ctx.fill()}}ctx.globalAlpha=1;
if(state.scene==='rooftop'){ctx.fillStyle='#172239';for(let i=0;i<24;i++){let x=i*58-10,w=35+(i%3)*12,h=70+(i*37)%115;ctx.fillRect(x,485-h,w,h)}}
ctx.fillStyle=state.scene==='forest'?'#183e35':'#111a2a';ctx.fillRect(0,570,W,150);ctx.fillStyle='#43516a';ctx.fillRect(0,570,W,8)}
function drawFighter(id,t,xOverride,poseOverride){
 const f=fighters[id],x=xOverride??f.x,pose=poseOverride??f.pose,expr=f.expression;
 const phase=.5-.5*Math.cos(t*9+(id==='rin'?1.2:0));
 const pulse=(a,b)=>t<a||t>b?0:Math.sin(Math.PI*(t-a)/(b-a));
 const dodge=id==='shin'?pulse(10.05,11.35):pulse(19.05,20.35);
 const attacking=pose==='attack',kicking=attacking&&t>13&&t<16.5;
 const recoil=pose==='hit',power=pose==='power',guard=pose==='ready';
 const sway=Math.sin(t*3+(id==='rin'?1:0))*2.4+(attacking?phase*5:0)+(dodge*(id==='shin'?1:-1)*24);
 const hitPulse=recoil?Math.sin(phase*Math.PI):0;
 const bob=Math.sin(t*5+(id==='rin'?2:0))*2+(attacking?-phase*5:0)+(recoil?-7-hitPulse*7:0)+dodge*18;
 const turn=(attacking?Math.sin(phase*Math.PI)*.10:0)+(recoil?-.035:0)+(power?Math.sin(t*2.2)*.018:0);
 const lean=(attacking?phase*.13:recoil?-.12-hitPulse*.10:power?.06:0)+dodge*(id==='shin'?.24:-.24)+turn;
 let leadArm=guard?[-48,-120]:power?[-67,-70]:recoil?[-75,-92]:[-50,-90];
 let rearArm=guard?[48,-120]:power?[68,-78]:recoil?[65,-65]:[50,-90];
 if(dodge){leadArm=[-58,-105];rearArm=[62,-105]}
 if(attacking&&!kicking){leadArm=[-44,-112];rearArm=[72+phase*58,-132-phase*10]}
 if(attacking&&kicking){leadArm=[-55,-116];rearArm=[55,-105]}
 ctx.save();ctx.translate(x+sway,570+bob);ctx.rotate(lean);ctx.scale(f.scale*(id==='rin'?-1:1),f.scale*(1-dodge*.12));
 // Scarf trails with stronger motion during a strike.
 ctx.fillStyle=f.scarf;ctx.beginPath();ctx.moveTo(-24,-135);ctx.quadraticCurveTo(-110,-145-stateWind(t)*35-phase*(attacking?20:0),-150+Math.sin(t*5)*12-phase*12,-96);ctx.quadraticCurveTo(-90,-115,-18,-112);ctx.fill();
 // Footwork: alternating steps, planted pivots and a clean kick extension.
 const moving=(t<5||(t>8.7&&t<12)||(t>17.8&&t<24));
 const stride=moving?Math.sin(t*10+(id==='rin'?Math.PI:0))*9:0;
 const lift=moving?Math.max(0,Math.cos(t*10+(id==='rin'?Math.PI:0)))*7:0;
 ctx.fillStyle='#202b42';
 ctx.beginPath();ctx.moveTo(-27,-62);ctx.lineTo(-39+stride*.35,-lift);ctx.lineTo(-4+stride*.35,-lift);ctx.lineTo(0,-60);ctx.closePath();ctx.fill();
 ctx.beginPath();
 if(kicking){ctx.moveTo(3,-60);ctx.lineTo(25,-34);ctx.lineTo(105,-48+Math.sin(t*13)*4);ctx.lineTo(112,-34);ctx.lineTo(36,-15);ctx.lineTo(14,0);ctx.lineTo(49,0);ctx.lineTo(35,-63)}
 else{ctx.moveTo(3,-60);ctx.lineTo(14+stride,0-lift);ctx.lineTo(49+stride,0-lift);ctx.lineTo(35,-63)}
 ctx.closePath();ctx.fill();ctx.fillStyle='#101827';
 ctx.fillRect(-43+stride*.35,-4-lift,42,12);
 if(kicking){ctx.save();ctx.translate(104,-43);ctx.rotate(-.12);ctx.fillRect(-4,-6,28,12);ctx.restore()}
 else ctx.fillRect(9+stride,-4-lift,42,12);
 // Torso and belt.
 let body=ctx.createLinearGradient(-40,-150,40,-55);body.addColorStop(0,f.color);body.addColorStop(1,f.dark);ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-34,-145);ctx.lineTo(30,-145);ctx.lineTo(42,-63);ctx.lineTo(-40,-63);ctx.closePath();ctx.fill();
 ctx.fillStyle='#1e3552';ctx.fillRect(-8,-143,17,80);
 // Arms with a clear anticipation-to-extension punch motion.
 ctx.strokeStyle=f.color;ctx.lineWidth=20;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-29,-130);ctx.lineTo(leadArm[0],leadArm[1]);ctx.stroke();
 ctx.beginPath();ctx.moveTo(28,-130);ctx.lineTo(rearArm[0],rearArm[1]);ctx.stroke();
 ctx.fillStyle='#dba77f';ctx.beginPath();ctx.arc(leadArm[0],leadArm[1]+7,11,0,Math.PI*2);ctx.arc(rearArm[0],rearArm[1]+7,11,0,Math.PI*2);ctx.fill();
 // Head, hair and expression.
 ctx.fillStyle='#c98d69';ctx.fillRect(-12,-165,24,28);ctx.fillStyle='#e8b28c';ctx.beginPath();ctx.ellipse(0,-191,37,43,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=f.hair;ctx.beginPath();ctx.moveTo(-36,-204);ctx.lineTo(-54,-238);ctx.lineTo(-27,-226);ctx.lineTo(-22,-263);ctx.lineTo(-4,-231);ctx.lineTo(13,-260);ctx.lineTo(20,-226);ctx.lineTo(48,-243);ctx.lineTo(36,-205);ctx.closePath();ctx.fill();
 ctx.fillStyle=id==='shin'?'#293c59':'#c1d5e7';ctx.fillRect(-38,-218,76,13);ctx.fillStyle='#b9c8d5';ctx.fillRect(-10,-217,22,11);
 ctx.fillStyle='#24354b';ctx.fillRect(-23,-193,14,4);ctx.fillRect(9,-193,14,4);ctx.fillStyle='#fff';let eh=expr==='surprised'?10:7;ctx.fillRect(-21,-187,12,eh);ctx.fillRect(10,-187,12,eh);
 ctx.fillStyle=f.eye;ctx.fillRect(-16,-187,5,eh);ctx.fillRect(15,-187,5,eh);ctx.fillStyle='#172235';ctx.fillRect(-14,-186,3,eh-1);ctx.fillRect(17,-186,3,eh-1);
 ctx.strokeStyle='#8e5546';ctx.lineWidth=2;ctx.beginPath();if(expr==='smile'){ctx.moveTo(-12,-159);ctx.quadraticCurveTo(0,-147,12,-159)}else if(expr==='surprised'){ctx.ellipse(0,-157,5,8,0,0,Math.PI*2)}else{ctx.moveTo(-10,-158);ctx.lineTo(10,-158)}ctx.stroke();
 // Subtle speed accents during committed strikes.
 if(dodge>.15){ctx.globalAlpha=dodge*.32;ctx.strokeStyle='#d9f5ff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-95,-145);ctx.quadraticCurveTo(-125,-110,-82,-72);ctx.stroke();ctx.globalAlpha=1}
 if(attacking&&phase>.35){ctx.globalAlpha=.25+phase*.35;ctx.strokeStyle='#e8f7ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(55,-132);ctx.lineTo(105+phase*35,-144);ctx.moveTo(55,-115);ctx.lineTo(115+phase*30,-118);ctx.stroke()}
 ctx.restore()
}
function stateWind(t){return state.fx?.7:0}
function fightPose(t,id){
 if(state.manual||!state.fight)return null;
 let p='ready',x=id==='shin'?420:860;const mv=(a,b,v)=>{v=clamp(v,0,1);return lerp(a,b,v*v*(3-2*v))};
 if(t<3){x=id==='shin'?mv(350,455,t/3):mv(930,825,t/3);p='ready'}
 else if(t<5){x=id==='shin'?mv(455,545,(t-3)/2):mv(825,735,(t-3)/2);p='ready'}
 else if(t<7){x=id==='shin'?mv(545,650,(t-5)/2):mv(735,630,(t-5)/2);p='attack'}
 else if(t<9){x=id==='shin'?mv(650,420,(t-7)/2):mv(630,880,(t-7)/2);p='hit'}
 else if(t<12){x=id==='shin'?mv(420,475,(t-9)/3):mv(880,825,(t-9)/3);p='ready'}
 else if(t<14){x=id==='shin'?mv(475,590,(t-12)/2):mv(825,710,(t-12)/2);p='power'}
 else if(t<16){x=id==='shin'?mv(590,675,(t-14)/2):mv(710,625,(t-14)/2);p='attack'}
 else if(t<18){x=id==='shin'?mv(675,405,(t-16)/2):mv(625,895,(t-16)/2);p='hit'}
 else if(t<21){x=id==='shin'?mv(405,515,(t-18)/3):mv(895,785,(t-18)/3);p='ready'}
 else if(t<24.8){x=id==='shin'?mv(515,610,(t-21)/3.8):mv(785,670,(t-21)/3.8);p='power'}
 else if(t<26.5){x=id==='shin'?mv(610,650,(t-24.8)/1.7):mv(670,630,(t-24.8)/1.7);p='attack'}
 else if(t<27.4){x=id==='shin'?mv(650,465,(t-26.5)/.9):mv(630,815,(t-26.5)/.9);p='hit'}
 else if(t<28.7){x=id==='shin'?mv(465,505,(t-27.4)/1.3):mv(815,775,(t-27.4)/1.3);p='ready'}
 else {x=id==='shin'?520:760;p='power'}
 return{x,pose:p}
}
function cameraFor(t){
 const shots=[
  {a:0,b:4,z:1.00,x:640,label:'CAM 01 · ESTABLISHING WIDE'},
  {a:4,b:7,z:1.16,x:505,label:'CAM 02 · SHIN CLOSE-UP'},
  {a:7,b:10,z:1.22,x:640,label:'CAM 03 · IMPACT CUT'},
  {a:10,b:14,z:1.08,x:775,label:'CAM 04 · RIN COUNTER'},
  {a:14,b:18,z:1.20,x:650,label:'CAM 05 · COUNTER IMPACT'},
  {a:18,b:22,z:1.02,x:640,label:'CAM 06 · TWO-SHOT'},
  {a:22,b:24.8,z:1.10,x:640,label:'CAM 07 · POWER BUILD'},
  {a:24.8,b:25.8,z:1.30,x:505,label:'CAM 08 · SHIN FINAL CHARGE'},
  {a:25.8,b:26.5,z:1.42,x:640,label:'CAM 09 · CLASH CLOSE-UP'},
  {a:26.5,b:27.4,z:1.34,x:640,label:'CAM 10 · IMPACT FREEZE'},
  {a:27.4,b:28.7,z:1.08,x:640,label:'CAM 11 · AFTERMATH WIDE'},
  {a:28.7,b:30,z:1.12,x:640,label:'CAM 12 · FINAL HERO SHOT'}
 ];
 let i=shots.findIndex(v=>t>=v.a&&t<v.b);if(i<0)i=shots.length-1;
 const a=shots[i],b=shots[Math.min(i+1,shots.length-1)];
 const cutWindow=Math.min(.45,(a.b-a.a)*.22),blend=clamp((t-(a.b-cutWindow))/cutWindow,0,1),smooth=blend*blend*(3-2*blend);
 return {zoom:lerp(a.z,b.z,smooth),x:lerp(a.x,b.x,smooth),label:a.label,shot:i}
}
function activeData(id){return fighters[id]}
function applyFrames(id){let fs=[...keyframes[id]].sort((a,b)=>a.time-b.time);if(!fs.length)return;let a=fs[0],b=fs[fs.length-1];for(let i=0;i<fs.length-1;i++)if(state.time>=fs[i].time&&state.time<=fs[i+1].time){a=fs[i];b=fs[i+1];break}if(state.time>=b.time)a=b;let m=clamp((state.time-a.time)/Math.max(.001,b.time-a.time),0,1),f=fighters[id];f.x=lerp(a.x,b.x,m);let chosen=state.time>=b.time?b:a;f.pose=chosen.pose;f.expression=chosen.expression}
function particlesDraw(t){if(!state.fx)return;ctx.save();for(const p of particles){let x=(p.x+t*p.s*22)%W,y=(p.y+Math.sin(t+p.p)*12)%H;ctx.globalAlpha=.12+.3*(.5+.5*Math.sin(t*2+p.p));ctx.fillStyle='#ffe6c4';ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill()}ctx.restore()}
function drawEffects(t){
 if(!state.impact)return;
 const moments=[6,15,26.5],nearest=moments.reduce((a,b)=>Math.abs(t-a)<Math.abs(t-b)?a:b,moments[0]),d=Math.abs(t-nearest);
 if(d<.42){
  const alpha=1-d/.42;ctx.save();ctx.globalAlpha=alpha;
  ctx.fillStyle='rgba(205,232,255,'+(.28*alpha)+')';ctx.fillRect(0,0,W,H);
  ctx.translate(640,340);ctx.strokeStyle='#eaf8ff';ctx.lineWidth=4+alpha*3;
  for(let i=0;i<22;i++){let a=i*Math.PI/11,r1=35+alpha*20,r2=125+(i%4)*37+alpha*45;ctx.beginPath();ctx.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);ctx.stroke()}
  ctx.beginPath();ctx.arc(0,0,65+alpha*125,0,Math.PI*2);ctx.strokeStyle='rgba(125,205,255,'+alpha+')';ctx.lineWidth=7*alpha;ctx.stroke();ctx.restore();
 }
 if(t>22&&t<26.5){let a=(t-22)/4.5;ctx.save();ctx.globalAlpha=.2+.35*a;ctx.strokeStyle='#8adfff';ctx.lineWidth=3;for(let i=0;i<8;i++){let x=640+Math.cos(i*Math.PI/4)*a*280,y=340+Math.sin(i*Math.PI/4)*a*190;ctx.beginPath();ctx.arc(x,y,20+a*38,0,Math.PI*2);ctx.stroke()}ctx.restore()}
 // Final clash: expanding energy rings and a lingering ground shockwave.
 if(t>25.65&&t<27.8){const a=clamp((t-25.65)/1.45,0,1);ctx.save();ctx.translate(640,365);ctx.globalAlpha=(1-a)*.72;ctx.strokeStyle='#eaf8ff';ctx.lineWidth=5*(1-a)+1;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,45+a*250+i*18,18+a*105+i*10,0,0,Math.PI*2);ctx.stroke()}ctx.restore()}
 if(t>27.35&&t<28.8){const a=1-(t-27.35)/1.45;ctx.save();ctx.globalAlpha=a*.38;ctx.strokeStyle='#9edfff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(640,555,80+(1-a)*260,12+(1-a)*28,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
}
function render(t){
 const fight=state.fight,cam=fight?cameraFor(t):{zoom:1,x:640,label:'CAM · DIRECTOR',shot:0};
 const hit=fight&&([6,15,26.5].some(v=>Math.abs(t-v)<.34));
 const shake=hit?state.shake*18:Math.sin(t*.7)*state.shake*1.4;
 ctx.clearRect(0,0,W,H);ctx.save();
 const shakeX=Math.sin(t*83)*shake*.5,shakeY=Math.cos(t*71)*shake*.5;ctx.translate(W/2+shakeX,H/2+shakeY);
 ctx.scale(state.zoom*cam.zoom,state.zoom*cam.zoom);ctx.translate(-cam.x,-H/2);
 background(t);
 for(const id of ['shin','rin']){let seq=fightPose(t,id);if(seq)drawFighter(id,t,seq.x,seq.pose);else drawFighter(id,t)}
 particlesDraw(t);drawEffects(t);ctx.restore();
 if(state.glow){let g=ctx.createRadialGradient(640,360,100,640,360,680);g.addColorStop(0,'#ffffff00');g.addColorStop(1,'rgba(90,150,255,'+(state.glow*.18)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({scene:state.scene,fighters,keyframes}));$('saveNote').textContent='Saved · this browser';}catch{$('saveNote').textContent='Could not save in this browser.'}}
function renderFrames(){let el=$('keyframeList');el.innerHTML='';let list=[...keyframes[state.active]].sort((a,b)=>a.time-b.time);if(!list.length){el.textContent='No keyframes yet';return}list.forEach((k,i)=>{let b=document.createElement('button');b.className='keyframe-chip'+(Math.abs(k.time-state.time)<.2?' active':'');b.textContent='◆ '+i+' · '+k.time.toFixed(1)+'s';b.title=k.pose+' / '+k.expression;b.onclick=()=>{state.time=k.time;state.playing=false;$('playBtn').textContent='▶ Play';applyFrames(state.active);syncUI();};el.appendChild(b)})}
function updateFightHUD(){for(const id of ['shin','rin']){$(id+'Health').style.width=health[id]+'%';$(id+'HealthText').textContent=Math.ceil(health[id])+'%';}const winner=health.shin<=0?'RIN':health.rin<=0?'SHIN':'';$('roundMessage').textContent=winner?winner+' WINS THE ROUND':'MANUAL ROUND · FIRST TO ZERO';$('roundMessage').classList.toggle('winner',!!winner);$('roundResetBtn').disabled=!roundOver&&health.shin===100&&health.rin===100;}
function resetRound(){health.shin=100;health.rin=100;roundOver=false;for(const id of ['shin','rin']){fighters[id].pose='ready';fighters[id].blocking=false;hitUntil[id]=0;}updateFightHUD();syncUI();}
function syncUI(){let f=fighters[state.active];$('characterSelect').value=state.active;$('poseSelect').value=f.pose;$('expressionSelect').value=f.expression;$('position').value=f.x;$('positionValue').value=Math.round(f.x);$('selectedCard').innerHTML='<span class="avatar '+state.active+'-avatar">'+(state.active==='shin'?'忍':'凛')+'</span><span><b>'+f.name+'</b><small>'+(state.active==='shin'?'Amber fighter':'Azure fighter')+' · Original design</small></span>';renderFrames()}
function addFrame(){let f=fighters[state.active],frame={time:Math.round(state.time*10)/10,x:f.x,pose:f.pose,expression:f.expression},idx=keyframes[state.active].findIndex(k=>Math.abs(k.time-frame.time)<.15);if(idx>=0)keyframes[state.active][idx]=frame;else keyframes[state.active].push(frame);keyframes[state.active].sort((a,b)=>a.time-b.time);save();renderFrames()}
function jump(dir){let fs=[...keyframes[state.active]].sort((a,b)=>a.time-b.time),target=dir>0?fs.find(k=>k.time>state.time+.15):[...fs].reverse().find(k=>k.time<state.time-.15);if(target){state.time=target.time;state.playing=false;$('playBtn').textContent='▶ Play';applyFrames(state.active);syncUI()}}
function loop(now){for(const id of ['shin','rin'])if(hitUntil[id]&&now>hitUntil[id]){if(fighters[id].pose==='hit')fighters[id].pose='ready';hitUntil[id]=0;}let dt=Math.min((now-last)/1000||0,.05);last=now;if(state.playing){const marks=[6,15,26.5],nearest=marks.reduce((a,b)=>Math.abs(state.time-a)<Math.abs(state.time-b)?a:b,marks[0]),distance=Math.abs(state.time-nearest),slowPulse=Math.exp(-Math.pow(distance/.34,2));state.time=(state.time+dt*(1-.72*slowPulse))%state.duration;}if(!state.fight&&!state.manual){applyFrames('shin');applyFrames('rin')}if(now-fpsAt>1000){$('fps').textContent=Math.round(fpsCount*1000/(now-fpsAt))+' FPS';fpsCount=0;fpsAt=now}fpsCount++;render(state.time);$('scrub').value=state.time/state.duration*100;$('timeLabel').textContent='00:'+String(Math.floor(state.time)).padStart(2,'0');let sceneNames={rooftop:['Rooftop Duel','SCENE 01 / DUSK'],forest:['Forest Ambush','SCENE 02 / DAWN'],arena:['Moonlit Arena','SCENE 03 / NIGHT']};$('sceneTitle').textContent=sceneNames[state.scene][0];$('sceneTag').textContent=sceneNames[state.scene][1];let captions=state.fight?['THE CITY HOLDS ITS BREATH.','SHIN MAKES THE FIRST MOVE.','A CLEAN HIT. THE FIGHT IS ON.','RIN ANSWERS WITH A COUNTER.','THE RIVALS RESET.','POWER GATHERS.','SHIN CHARGES THE FINAL MOVE.','BOTH RIVALS COLLIDE.','THE FINAL IMPACT.','THE DUST SETTLES.','THE RIVALS HOLD THEIR GROUND.','THE END.']:['POSE. FRAME. ANIMATE.'];let capIndex=state.fight?(state.time<4?0:state.time<7?1:state.time<10?2:state.time<16?3:state.time<22?4:state.time<24.8?5:state.time<25.8?6:state.time<26.5?7:state.time<27.4?8:state.time<28.7?9:state.time<29.5?10:11):0;$('shotCaption').textContent=captions[capIndex];$('cameraLabel').textContent=state.fight?cameraFor(state.time).label:'CAM · DIRECTOR';requestAnimationFrame(loop)}
$('playBtn').onclick=()=>{state.playing=!state.playing;$('playBtn').textContent=state.playing?'Ⅱ Pause':'▶ Play'};$('restartBtn').onclick=()=>{state.time=0;state.playing=true;$('playBtn').textContent='Ⅱ Pause'};
$('scrub').oninput=e=>{state.time=Number(e.target.value)/100*state.duration;if(!state.fight&&!state.manual){applyFrames('shin');applyFrames('rin')}};
$('sceneSelect').onchange=e=>{state.scene=e.target.value;save()};$('fightToggle').onchange=e=>{state.fight=e.target.checked;if(state.fight){state.manual=false;$('manualToggle').checked=false}syncUI()};$('manualToggle').onchange=e=>{state.manual=e.target.checked;if(state.manual){state.fight=false;$('fightToggle').checked=false;state.playing=false;$('playBtn').textContent='▶ Play'}else{for(const id of ['shin','rin'])fighters[id].pose='ready'}syncUI()};$('impactToggle').onchange=e=>state.impact=e.target.checked;$('fxToggle').onchange=e=>state.fx=e.target.checked;
$('characterSelect').onchange=e=>{state.active=e.target.value;syncUI()};$('poseSelect').onchange=e=>{fighters[state.active].pose=e.target.value;save()};$('expressionSelect').onchange=e=>{fighters[state.active].expression=e.target.value;save()};$('position').oninput=e=>{fighters[state.active].x=Number(e.target.value);$('positionValue').value=e.target.value;render(state.time)};
$('addKeyframe').onclick=addFrame;$('prevKeyframe').onclick=()=>jump(-1);$('nextKeyframe').onclick=()=>jump(1);
const bind=(id,key,out)=>$(id).oninput=e=>{state[key]=Number(e.target.value)/100;$(out).value=e.target.value+'%'};bind('zoom','zoom','zoomValue');bind('shake','shake','shakeValue');bind('glow','glow','glowValue');
$('saveBtn').onclick=save;$('resetBtn').onclick=()=>{Object.assign(state,defaults);state.manual=false;state.held={};$('manualToggle').checked=false;Object.assign(fighters.shin,{x:420,pose:'ready',expression:'focused'});Object.assign(fighters.rin,{x:860,pose:'ready',expression:'focused'});$('sceneSelect').value='rooftop';$('fightToggle').checked=true;$('impactToggle').checked=true;$('fxToggle').checked=true;$('zoom').value=100;$('shake').value=35;$('glow').value=55;$('zoomValue').value='100%';$('shakeValue').value='35%';$('glowValue').value='55%';syncUI();save()};
$('fullscreenBtn').onclick=()=>{let el=$('.viewport-wrap');if(!document.fullscreenElement)el.requestFullscreen?.();else document.exitFullscreen?.()};

function doAction(id,action,pressed=true){
 const f=fighters[id];if(!state.manual||roundOver)return;
 if(action==='left'||action==='right'){
  if(pressed){f.x=clamp(f.x+(action==='left'?-24:24),120,1160);$('characterSelect').value=id;$('position').value=f.x;$('positionValue').value=Math.round(f.x)}
 }else if(pressed){
  f.blocking=action==='block';
  f.pose=action==='punch'||action==='kick'?'attack':'ready';
  f.expression='focused';
  if(action==='punch'||action==='kick'){
   const targetId=id==='shin'?'rin':'shin',target=fighters[targetId],distance=Math.abs(f.x-target.x);
   if(distance<=(action==='kick'?225:190)){
    const damage=target.blocking?2:(action==='kick'?12:8);
    health[targetId]=Math.max(0,health[targetId]-damage);
    target.pose='hit';hitUntil[targetId]=performance.now()+300;
    state.impact=true;if(health[targetId]<=0)roundOver=true;updateFightHUD();
   }
  }
 }else{f.pose='ready';f.blocking=false;}
 if(state.active===id)syncUI();
}
document.querySelectorAll('[data-player][data-action]').forEach(btn=>{
 const id=btn.dataset.player,action=btn.dataset.action;
 const down=e=>{e.preventDefault();btn.setPointerCapture?.(e.pointerId);doAction(id,action,true)};
 const up=e=>{e.preventDefault();if(action!=='left'&&action!=='right')doAction(id,action,false)};
 btn.addEventListener('pointerdown',down);btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',up);
});
const keys={a:['shin','left'],d:['shin','right'],f:['shin','punch'],g:['shin','kick'],h:['shin','block'],ArrowLeft:['rin','left'],ArrowRight:['rin','right'],j:['rin','punch'],k:['rin','kick'],l:['rin','block']};
window.addEventListener('keydown',e=>{const v=keys[e.key.length===1?e.key.toLowerCase():e.key];if(!v||!state.manual)return;if(e.key.startsWith('Arrow'))e.preventDefault();if(!e.repeat)doAction(v[0],v[1],true)});
window.addEventListener('keyup',e=>{const v=keys[e.key.length===1?e.key.toLowerCase():e.key];if(v&&state.manual)doAction(v[0],v[1],false)});
syncUI();updateFightHUD();$('roundResetBtn').onclick=resetRound;$('sceneSelect').value=state.scene;$('fightToggle').checked=state.fight;requestAnimationFrame(loop);
})();