(() => {
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");
  const $ = id => document.getElementById(id);
  const state = { playing:true, motion:true, fx:true, camera:true, zoom:1, cameraStrength:.5, wind:.55, glow:.45, pose:"idle", expression:"calm", position:630, time:0, last:0, duration:60 };
  const KEYFRAME_STORAGE_KEY="raj-anime-keyframes-v1";
  let keyframes = [{time:0,position:630,pose:"idle",expression:"calm"}];
  try {
    const saved=JSON.parse(localStorage.getItem(KEYFRAME_STORAGE_KEY)||"null");
    if(Array.isArray(saved)&&saved.length&&saved.every(k=>Number.isFinite(k.time)&&Number.isFinite(k.position)&&["idle","ready","power"].includes(k.pose)&&["calm","smile","focused","surprised"].includes(k.expression))) keyframes=saved;
  } catch {}
  let activeKeyframeTime=-1;
  const W=1280,H=720;
  let particles = Array.from({length:55},(_,i)=>({x:(i*197)%W,y:(i*113)%H,r:1+(i%3)*.65,s:.25+(i%5)*.12,p:i*1.7}));
  function resize(){const dpr=Math.min(devicePixelRatio||1,2);const rect=canvas.getBoundingClientRect();canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)}
  new ResizeObserver(resize).observe(canvas); resize();
  const lerp=(a,b,t)=>a+(b-a)*t;
  function sky(){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#172b50");g.addColorStop(.48,"#b45d66");g.addColorStop(1,"#f5a66e");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    let sun=ctx.createRadialGradient(910,340,10,910,340,210);sun.addColorStop(0,"#ffe3ad");sun.addColorStop(.25,"#ffc18b55");sun.addColorStop(1,"#ffb17a00");ctx.fillStyle=sun;ctx.fillRect(650,80,520,500);
    ctx.fillStyle="#ffe1b2";ctx.beginPath();ctx.arc(910,340,48,0,Math.PI*2);ctx.fill();
    for(let layer=0;layer<3;layer++){let y=430+layer*50;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=8){let yy=y-Math.sin((x+layer*100)/120)*35-Math.sin(x/43+layer)*12;ctx.lineTo(x,yy)}ctx.lineTo(W,H);ctx.closePath();ctx.fillStyle=["#34405c","#25334b","#19263a"][layer];ctx.fill()}
  }
  function clouds(t){for(let i=0;i<7;i++){let x=((i*235+t*(7+i%3))%(W+300))-150,y=135+(i%4)*65;ctx.save();ctx.globalAlpha=.10+(i%3)*.025;ctx.fillStyle="#ffe5df";for(let j=0;j<5;j++){ctx.beginPath();ctx.ellipse(x+j*27,y+Math.sin(j+i)*5,35,12,0,0,Math.PI*2);ctx.fill()}ctx.restore()}}
  function movingStar(t){
    // A small star drifts slowly across the evening sky.
    const x=150+((t*7)%980), y=112+Math.sin(t*.22)*9;
    ctx.save();ctx.globalAlpha=.72+.2*Math.sin(t*1.4);ctx.shadowColor="#fff2c8";ctx.shadowBlur=16;
    ctx.fillStyle="#fff4cf";ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=.24;ctx.strokeStyle="#fff0c5";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-20,y+3);ctx.lineTo(x-5,y+1);ctx.stroke();ctx.restore();
  }
  function city(){ctx.fillStyle="#172239";for(let i=0;i<24;i++){let x=i*58-10,w=35+(i%3)*12,h=70+(i*37)%115;ctx.fillRect(x,485-h,w,h);ctx.fillStyle="#d89a7b55";for(let yy=500-h;yy<480;yy+=20)for(let xx=x+8;xx<x+w-5;xx+=14)ctx.fillRect(xx,yy,4,7);ctx.fillStyle="#172239"}}
  function rooftop(){ctx.fillStyle="#111a2a";ctx.beginPath();ctx.moveTo(0,570);ctx.lineTo(1280,570);ctx.lineTo(1280,720);ctx.lineTo(0,720);ctx.fill();ctx.fillStyle="#27364a";ctx.fillRect(0,570,1280,9);ctx.fillStyle="#43516a";ctx.fillRect(0,580,1280,3);for(let i=0;i<18;i++){ctx.fillStyle="#1a273a";ctx.fillRect(i*78,600,2,120)}}
  function character(t){let sway=state.motion?Math.sin(t*2.4)*5:0,bob=state.motion?Math.sin(t*3.2)*5:0,wind=state.fx?state.wind:0;
    const pose=state.pose, expr=state.expression;
    const leftArm=pose==="ready"?[-48,-112]:pose==="power"?[-65,-78]:[-54,-88];
    const rightArm=pose==="ready"?[48,-112]:pose==="power"?[65,-78]:[48,-88];
    ctx.save();ctx.translate(state.position+sway,566+bob);ctx.scale(1.12,1.12);
    // scarf trailing in the breeze
    ctx.fillStyle="#b84e45";ctx.beginPath();ctx.moveTo(-25,-132);ctx.quadraticCurveTo(-105,-145-wind*35,-150+Math.sin(t*3)*14,-95);ctx.quadraticCurveTo(-90,-118,-20,-110);ctx.fill();
    // legs and boots
    ctx.fillStyle="#202b42";ctx.beginPath();ctx.moveTo(-27,-58);ctx.lineTo(-38,0);ctx.lineTo(-4,0);ctx.lineTo(0,-57);ctx.fill();ctx.beginPath();ctx.moveTo(3,-58);ctx.lineTo(13,0);ctx.lineTo(49,0);ctx.lineTo(35,-62);ctx.fill();
    ctx.fillStyle="#111a2b";ctx.fillRect(-43,-4,42,12);ctx.fillRect(9,-4,43,12);
    // jacket
    let body=ctx.createLinearGradient(-40,-150,40,-55);body.addColorStop(0,"#e18a3f");body.addColorStop(1,"#b94e2e");ctx.fillStyle=body;ctx.beginPath();ctx.moveTo(-34,-145);ctx.lineTo(30,-145);ctx.lineTo(42,-63);ctx.lineTo(-40,-63);ctx.closePath();ctx.fill();
    ctx.fillStyle="#253a5b";ctx.fillRect(-8,-143,17,80);ctx.fillStyle="#f4c17a";ctx.fillRect(-4,-135,8,65);
    // arms
    ctx.strokeStyle="#e18a3f";ctx.lineWidth=20;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(-29,-130);ctx.lineTo(leftArm[0],leftArm[1]+Math.sin(t*2)*3);ctx.stroke();ctx.beginPath();ctx.moveTo(28,-130);ctx.lineTo(rightArm[0],rightArm[1]-Math.sin(t*2)*3);ctx.stroke();
    ctx.fillStyle="#dba77f";ctx.beginPath();ctx.arc(leftArm[0],leftArm[1]+7,11,0,Math.PI*2);ctx.arc(rightArm[0],rightArm[1]+7,11,0,Math.PI*2);ctx.fill();
    // neck and face
    ctx.fillStyle="#c98d69";ctx.fillRect(-12,-165,24,28);ctx.fillStyle="#e8b28c";ctx.beginPath();ctx.ellipse(0,-191,37,43,0,0,Math.PI*2);ctx.fill();
    // hair silhouette
    ctx.fillStyle="#f2c84e";ctx.beginPath();ctx.moveTo(-36,-204);ctx.lineTo(-54,-238);ctx.lineTo(-27,-226);ctx.lineTo(-22,-263);ctx.lineTo(-4,-231);ctx.lineTo(13,-260);ctx.lineTo(20,-226);ctx.lineTo(48,-243);ctx.lineTo(36,-205);ctx.closePath();ctx.fill();
    // forehead band
    ctx.fillStyle="#293c59";ctx.fillRect(-38,-218,76,13);ctx.fillStyle="#b9c8d5";ctx.fillRect(-10,-217,22,11);ctx.strokeStyle="#536b84";ctx.strokeRect(-7,-215,16,7);
    // eyes / brows
    ctx.fillStyle="#24354b";
    if(expr==="focused"){ctx.beginPath();ctx.moveTo(-24,-196);ctx.lineTo(-9,-191);ctx.lineTo(-9,-188);ctx.lineTo(-24,-192);ctx.fill();ctx.beginPath();ctx.moveTo(24,-196);ctx.lineTo(9,-191);ctx.lineTo(9,-188);ctx.lineTo(24,-192);ctx.fill()}
    else{ctx.fillRect(-23,-193,14,4);ctx.fillRect(9,-193,14,4)}
    ctx.fillStyle="#fff";let eyeH=expr==="surprised"?10:7;ctx.fillRect(-21,-187,12,eyeH);ctx.fillRect(10,-187,12,eyeH);ctx.fillStyle="#3b8dba";ctx.fillRect(-16,-187,5,eyeH);ctx.fillRect(15,-187,5,eyeH);ctx.fillStyle="#172235";ctx.fillRect(-14,-186,3,eyeH-1);ctx.fillRect(17,-186,3,eyeH-1);
    ctx.strokeStyle="#8e5546";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-5,-173);ctx.lineTo(3,-171);ctx.stroke();
    ctx.beginPath();if(expr==="smile"){ctx.moveTo(-12,-159);ctx.quadraticCurveTo(0,-147,12,-159)}else if(expr==="surprised"){ctx.ellipse(0,-157,5,8,0,0,Math.PI*2)}else if(expr==="focused"){ctx.moveTo(-9,-157);ctx.lineTo(9,-157)}else{ctx.moveTo(-10,-158);ctx.quadraticCurveTo(0,-152,10,-158)}ctx.stroke();
    // hair side spikes
    ctx.fillStyle="#e9bd43";ctx.beginPath();ctx.moveTo(-33,-199);ctx.lineTo(-48,-181);ctx.lineTo(-28,-188);ctx.moveTo(32,-200);ctx.lineTo(48,-182);ctx.lineTo(28,-189);ctx.fill();
    ctx.restore();
  }
  function drawParticles(t){if(!state.fx)return;ctx.save();for(const p of particles){let x=(p.x+t*p.s*state.wind*18)%W,y=(p.y+Math.sin(t+p.p)*10)%H;ctx.globalAlpha=.15+.35*(.5+.5*Math.sin(t*2+p.p));ctx.fillStyle="#ffe1b3";ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill()}ctx.restore()}
  function render(t){ctx.clearRect(0,0,W,H);let drift=state.camera?Math.sin(t*.35)*state.cameraStrength*8:0;ctx.save();ctx.translate(W/2,H/2);ctx.scale(state.zoom,state.zoom);ctx.translate(-W/2+drift,-H/2);sky();clouds(t);movingStar(t);city();rooftop();character(t);drawParticles(t);ctx.restore();
    if(state.glow>0){let g=ctx.createRadialGradient(910,360,100,910,360,650);g.addColorStop(0,"#ffc78a00");g.addColorStop(1,"#ffbd7a"+Math.round(state.glow*.17*255).toString(16).padStart(2,"0"));ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  }
  function applyKeyframes(){
    if(!keyframes.length)return;
    const frames=[...keyframes].sort((a,b)=>a.time-b.time);
    let a=frames[0],b=frames[frames.length-1];
    for(let i=0;i<frames.length-1;i++){if(state.time>=frames[i].time&&state.time<=frames[i+1].time){a=frames[i];b=frames[i+1];break}}
    if(state.time>=b.time){a=b}
    const span=Math.max(.001,b.time-a.time),mix=Math.max(0,Math.min(1,(state.time-a.time)/span));
    state.position=lerp(a.position,b.position,mix);
    const chosen=state.time>=b.time?b:a;
    state.pose=chosen.pose;state.expression=chosen.expression;
    $("poseSelect").value=state.pose;$("expressionSelect").value=state.expression;
    $("position").value=Math.round(state.position);$("positionValue").value=Math.round(state.position);
    syncActiveKeyframe();
  }
  function renderKeyframeList(){
    const list=$("keyframeList");if(!list)return;
    list.innerHTML="";
    [...keyframes].sort((a,b)=>a.time-b.time).forEach((k,i)=>{
      const chip=document.createElement("button");chip.className="keyframe-chip"+(k.time===activeKeyframeTime?" active":"");
      chip.dataset.time=String(k.time);
      chip.textContent="◆ "+i+" · "+k.time.toFixed(1)+"s";
      chip.title=k.pose+" / "+k.expression;
      chip.onclick=()=>{state.time=k.time;state.position=k.position;state.pose=k.pose;state.expression=k.expression;state.playing=false;$("playBtn").textContent="▶ Play";$("poseSelect").value=k.pose;$("expressionSelect").value=k.expression;$("position").value=k.position;$("positionValue").value=k.position;activeKeyframeTime=-1;syncActiveKeyframe();render(state.time)};
      list.appendChild(chip);
    });
  }
  function syncActiveKeyframe(){
    const frames=[...keyframes].sort((a,b)=>a.time-b.time);
    const active=[...frames].filter(k=>k.time<=state.time+.001).pop()||frames[0];
    const nextTime=active?active.time:-1;
    if(nextTime!==activeKeyframeTime){activeKeyframeTime=nextTime;renderKeyframeList()}
  }
  function saveKeyframes(){try{localStorage.setItem(KEYFRAME_STORAGE_KEY,JSON.stringify(keyframes))}catch{}}
  function addKeyframe(){
    const time=Math.max(0,Math.min(state.duration,state.time));
    const frame={time,position:state.position,pose:state.pose,expression:state.expression};
    const existing=keyframes.findIndex(k=>Math.abs(k.time-time)<.15);
    if(existing>=0)keyframes[existing]=frame;else keyframes.push(frame);
    keyframes.sort((a,b)=>a.time-b.time);saveKeyframes();activeKeyframeTime=-1;syncActiveKeyframe();
  }
  function jumpKeyframe(direction){
    const frames=[...keyframes].sort((a,b)=>a.time-b.time);
    const target=direction>0?frames.find(k=>k.time>state.time+.15):[...frames].reverse().find(k=>k.time<state.time-.15);
    if(target){state.time=target.time;state.playing=false;$("playBtn").textContent="▶ Play";applyKeyframes()}
  }
  let fpsFrames=0,fpsStart=0;
  function loop(now){let dt=Math.min((now-state.last)/1000||0,.05);state.last=now;if(state.playing){state.time=(state.time+dt)%state.duration;applyKeyframes()}fpsFrames++;if(now-fpsStart>=1000){$("fps").textContent=Math.round(fpsFrames*1000/(now-fpsStart))+" FPS";fpsFrames=0;fpsStart=now}render(state.time);$("scrub").value=(state.time%state.duration)/state.duration*100;$("timeLabel").textContent="00:"+String(Math.floor(state.time%60)).padStart(2,"0");requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
  $("playBtn").onclick=()=>{state.playing=!state.playing;$("playBtn").textContent=state.playing?"Ⅱ Pause":"▶ Play"};
  $("restartBtn").onclick=()=>{state.time=0;state.playing=true;$("playBtn").textContent="Ⅱ Pause"};
  $("scrub").oninput=e=>{state.time=Number(e.target.value)/100*state.duration;applyKeyframes()};
  $("motionToggle").onchange=e=>state.motion=e.target.checked;
  $("poseSelect").onchange=e=>state.pose=e.target.value;
  $("expressionSelect").onchange=e=>state.expression=e.target.value;
  $("position").oninput=e=>{state.position=Number(e.target.value);$("positionValue").value=e.target.value};
  $("addKeyframe").onclick=addKeyframe;
  $("prevKeyframe").onclick=()=>jumpKeyframe(-1);
  $("nextKeyframe").onclick=()=>jumpKeyframe(1);
  syncActiveKeyframe();
  $("fxToggle").onchange=e=>state.fx=e.target.checked;
  $("cameraToggle").onchange=e=>state.camera=e.target.checked;
  const bind=(id,key,out,format,scale=1)=>$(id).oninput=e=>{state[key]=Number(e.target.value)*scale;$(out).value=format(Number(e.target.value))};
  bind("zoom","zoom","zoomValue",v=>v+"%",.01);
  bind("cameraStrength","cameraStrength","cameraValue",v=>v+"%",.01);
  bind("wind","wind","windValue",v=>v+"%",.01);
  bind("glow","glow","glowValue",v=>v+"%",.01);
  $("resetBtn").onclick=()=>{Object.assign(state,{motion:true,fx:true,camera:true,zoom:1,cameraStrength:.5,wind:.55,glow:.45,position:630,pose:"idle",expression:"calm"});["motionToggle","fxToggle","cameraToggle"].forEach(id=>$(id).checked=true);$("poseSelect").value="idle";$("expressionSelect").value="calm";$("position").value=630;$("positionValue").value=630;$("zoom").value=100;$("cameraStrength").value=50;$("wind").value=55;$("glow").value=45;["zoomValue","cameraValue","windValue","glowValue"].forEach((id,i)=>$(id).value=[ "100%","50%","55%","45%"][i])};
  $("fullscreenBtn").onclick=()=>{const el=$(".viewport-wrap");if(!document.fullscreenElement)el.requestFullscreen?.();else document.exitFullscreen?.()};
})();