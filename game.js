{
const $=id=>document.getElementById(id);
const cv=$('cv'),cx=cv.getContext('2d'),stage=$('stage'),ui=$('ui');
const W=360,CW=60,PAD=14,CAP=22,LIP=6,GAP=136,SPACE=210,SPEED=158,G=1450,FLAP=-440,VMAX=720,RX=96,STEP=1/120;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const load=(k,d)=>{try{const v=localStorage.getItem('neontrust.'+k);return v==null?d:+v}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem('neontrust.'+k,v)}catch(e){}};

let H=640,GY=576,S=1,R=1,spr={};
let state='ready',score=0,best=load('best',0),muted=load('muted',0)===1,newBest=false;
let ry=0,vy=0,ang=0,boost=0,cols=[],parts=[],dist=0,t=0,shake=0,deadAt=0,nextCol=0,lastG=0;
const stars=Array.from({length:84},(_,i)=>({x:Math.random()*W,y:Math.random(),l:i%3,p:Math.random()*6}));

/* ---------- sprites ---------- */
function sp(w,h,f){const c=document.createElement('canvas');c.width=Math.ceil(w*R);c.height=Math.ceil(h*R);const x=c.getContext('2d');x.scale(R,R);f(x);return c}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function glow(x,c,b){x.shadowColor=c;x.shadowBlur=b*R}

function build(){
  spr.body=sp(CW+2*PAD,1000,x=>{
    x.fillStyle='rgba(255,62,200,.10)';x.fillRect(PAD,0,CW,1000);
    x.strokeStyle='rgba(255,150,230,.35)';x.lineWidth=1.2;
    for(let i=0;i<15;i++){x.beginPath();x.arc(PAD+14+(i*37)%32,30+i*68+(i%2)*14,5+(i*13)%8,0,7);x.stroke()}
    x.strokeStyle='rgba(62,246,255,.18)';x.lineWidth=1;
    for(let y=0;y<1000;y+=18){x.beginPath();x.moveTo(PAD+4,y);x.lineTo(PAD+CW-4,y+9);x.stroke()}
    glow(x,'#ff3ec8',12);x.strokeStyle='#ff5ad2';x.lineWidth=2.5;x.beginPath();
    x.moveTo(PAD+1.25,0);x.lineTo(PAD+1.25,1000);x.moveTo(PAD+CW-1.25,0);x.lineTo(PAD+CW-1.25,1000);x.stroke();
  });
  spr.cap=sp(CW+2*LIP+2*PAD,CAP+2*PAD,x=>{
    rr(x,PAD,PAD,CW+2*LIP,CAP,6);x.fillStyle='#1c0730';x.fill();
    glow(x,'#ff3ec8',14);x.strokeStyle='#ff6ad8';x.lineWidth=2.5;x.stroke();
    glow(x,'#ffe14d',8);x.fillStyle='#ffe14d';
    for(let i=-1;i<2;i++){x.beginPath();x.arc(PAD+LIP+CW/2+i*16,PAD+CAP/2,2.3,0,7);x.fill()}
  });
  spr.rk=sp(64,48,x=>{
    x.translate(34,24);x.lineJoin='round';
    // fins
    x.fillStyle='#22072e';glow(x,'#ff3ec8',10);x.strokeStyle='#ff5ad2';x.lineWidth=2;
    for(const s of [-1,1]){x.beginPath();x.moveTo(-12,8*s);x.lineTo(-20,16*s);x.lineTo(-4,8*s);x.closePath();x.fill();x.stroke()}
    // body
    x.beginPath();x.moveTo(-14,-8);x.lineTo(3,-8);x.quadraticCurveTo(15,-7,20,0);x.quadraticCurveTo(15,7,3,8);x.lineTo(-14,8);x.closePath();
    x.fillStyle='#0a1a30';x.fill();glow(x,'#3ef6ff',12);x.strokeStyle='#6ffaff';x.lineWidth=2.2;x.stroke();
    // stripe + nozzle
    x.shadowBlur=0;x.strokeStyle='rgba(62,246,255,.5)';x.lineWidth=1.2;x.beginPath();x.moveTo(-8,-8);x.lineTo(-8,8);x.stroke();
    glow(x,'#ff3ec8',8);x.fillStyle='#ff5ad2';x.fillRect(-17,-5,3,10);
    // window
    glow(x,'#ffe14d',10);x.beginPath();x.arc(5,0,3.8,0,7);x.fillStyle='rgba(255,225,77,.3)';x.fill();x.strokeStyle='#ffe14d';x.lineWidth=1.8;x.stroke();
  });
  spr.bg=sp(W,H,x=>{
    let g=x.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#07041a');g.addColorStop(.7,'#13063a');g.addColorStop(1,'#2a0a4e');
    x.fillStyle=g;x.fillRect(0,0,W,GY);
    for(const [a,b,r,c] of [[70,GY*.3,160,'rgba(255,62,200,.13)'],[300,GY*.62,190,'rgba(62,246,255,.09)'],[200,GY*.12,120,'rgba(120,80,255,.12)']]){
      g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,GY)}
    // ringed planet sitting on the horizon
    const px=W*.72,py=GY-4,pr=62;
    x.save();x.beginPath();x.rect(0,0,W,GY);x.clip();
    g=x.createLinearGradient(0,py-pr,0,py+pr*.4);g.addColorStop(0,'#ffd36b');g.addColorStop(.55,'#ff6a9a');g.addColorStop(1,'#c02cc8');
    glow(x,'#ff3ec8',30);x.fillStyle=g;x.beginPath();x.arc(px,py,pr,0,7);x.fill();x.shadowBlur=0;
    x.fillStyle='#1d0744';for(let i=0;i<5;i++){const y=py-pr*.42+i*11,h=2+i*1.6;x.fillRect(px-pr,y,pr*2,h)}
    x.restore();
    x.save();x.translate(px,py-14);x.rotate(-.18);glow(x,'#3ef6ff',10);x.strokeStyle='rgba(111,250,255,.85)';x.lineWidth=2;
    x.beginPath();x.ellipse(0,0,pr*1.55,13,0,Math.PI*1.02,Math.PI*1.98);x.stroke();x.restore();
    // ground
    g=x.createLinearGradient(0,GY,0,H);g.addColorStop(0,'#1a0636');g.addColorStop(1,'#06020f');x.fillStyle=g;x.fillRect(0,GY,W,H-GY);
    x.strokeStyle='rgba(255,62,200,.5)';x.lineWidth=1;
    for(let i=1;i<7;i++){const y=GY+(H-GY)*(i/6)**1.8;x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}
    glow(x,'#3ef6ff',14);x.strokeStyle='#8ffbff';x.lineWidth=2.5;x.beginPath();x.moveTo(0,GY);x.lineTo(W,GY);x.stroke();
  });
}

/* ---------- layout ---------- */
function fit(){
  const iw=innerWidth,ih=innerHeight;
  if(state==='ready'||state==='dead'){H=Math.round(Math.min(760,Math.max(560,W*ih/iw)));GY=H-64}
  S=Math.min(iw/W,ih/H);R=S*Math.min(devicePixelRatio||1,2);
  stage.style.width=W*S+'px';stage.style.height=H*S+'px';
  cv.width=Math.round(W*R);cv.height=Math.round(H*R);
  ui.style.width=W+'px';ui.style.height=H+'px';ui.style.transform=`scale(${S})`;
  build();if(state==='ready')reset();draw();
}

/* ---------- sound ---------- */
let ac=null,master=null,nb=null;
function audio(){
  if(!ac){try{
    ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=muted?0:.55;master.connect(ac.destination);
    nb=ac.createBuffer(1,ac.sampleRate*.7,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }catch(e){ac=null}}
  if(ac&&ac.state==='suspended')ac.resume().catch(()=>{});
}
function tone(type,f1,f2,dur,vol,delay=0){const o=ac.createOscillator(),g=ac.createGain(),t0=ac.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f1,t0);o.frequency.exponentialRampToValueAtTime(f2,t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g).connect(master);o.start(t0);o.stop(t0+dur+.03)}
function noise(dur,vol,f1,f2){const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain(),t0=ac.currentTime;s.buffer=nb;fl.type='lowpass';fl.frequency.setValueAtTime(f1,t0);fl.frequency.exponentialRampToValueAtTime(f2,t0+dur);g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(fl).connect(g).connect(master);s.start(t0);s.stop(t0+dur)}
function sfx(n){
  if(!ac||muted)return;
  try{
    if(n==='flap'){tone('triangle',170,430,.09,.22);noise(.13,.16,3200,500)}
    else if(n==='score'){tone('square',988,988,.07,.07);tone('square',1480,1480,.14,.07,.07)}
    else if(n==='crash'){noise(.65,.5,2600,80);tone('sawtooth',170,38,.55,.16)}
  }catch(e){}
}
const ICON_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function setMute(m){muted=m;save('muted',m?1:0);if(master)master.gain.value=m?0:.55;$('mute').innerHTML=m?ICON_OFF:ICON_ON;$('mute').setAttribute('aria-label',m?'Turn sound on':'Mute sound')}

/* ---------- game ---------- */
function setScore(pop){const el=$('score');el.textContent=score;if(pop){el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}}
function reset(){ry=H*.42;vy=0;ang=0;boost=0;cols=[];parts=[];score=0;nextCol=40;lastG=GY/2;newBest=false;setScore()}
function addCol(x){
  const lo=78+GAP/2,hi=GY-78-GAP/2;
  let g=lo+Math.random()*(hi-lo);
  g=Math.max(lastG-230,Math.min(lastG+230,g));lastG=g;
  cols.push({x,g,p:false});
}
function emit(n,o){for(let i=0;i<n;i++)parts.push(o())}
function nozzle(){return[RX-Math.cos(ang)*18,ry-Math.sin(ang)*18]}
function exhaust(power){
  const[nx,ny]=nozzle();
  return()=>{const a=ang+Math.PI+(Math.random()-.5)*.7,s=power*(60+Math.random()*120);
    return{x:nx,y:ny,vx:Math.cos(a)*s-SPEED*.4,vy:Math.sin(a)*s,g:0,life:.25+Math.random()*.25,max:.5,s:1.5+Math.random()*2.2,c:Math.random()<.5?'#ff9a3e':'#ff3ec8'}};
}
function flap(){vy=FLAP;boost=1;sfx('flap');emit(8,exhaust(1.4))}
function start(){reset();state='play';$('title').hidden=true;$('tap').hidden=true;$('over').hidden=true;$('score').hidden=false;flap()}
function die(){
  state='dead';deadAt=t;sfx('crash');shake=RM?0:.42;
  try{navigator.vibrate&&navigator.vibrate(70)}catch(e){}
  const C=['#3ef6ff','#ff3ec8','#ffe14d','#ffffff'];
  emit(54,()=>{const a=Math.random()*7,s=60+Math.random()*300;return{x:RX,y:ry,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,g:420,life:.5+Math.random()*.7,max:1.2,s:2+Math.random()*3,c:C[(Math.random()*4)|0]}});
  if(score>best){best=score;save('best',best);newBest=true}
  setTimeout(()=>{if(state!=='dead')return;$('fs').textContent=score;$('fb').textContent=best;$('nb').hidden=!newBest;$('score').hidden=true;$('again').classList.remove('on');$('over').hidden=false},420);
  setTimeout(()=>{if(state==='dead')$('again').classList.add('on')},600);
}
function hitRect(px,py,r,x,y,w,h){const nx=Math.max(x,Math.min(px,x+w)),ny=Math.max(y,Math.min(py,y+h));return(px-nx)**2+(py-ny)**2<r*r}
function hits(){
  const c=Math.cos(ang),s=Math.sin(ang);
  const pts=[[-10,7.5],[0,8.5],[11,6]].map(([o,r])=>[RX+c*o,ry+s*o,r]);
  for(const[px,py,r]of pts){
    if(py+r>=GY)return true;
    for(const k of cols){
      const top=k.g-GAP/2,bot=k.g+GAP/2;
      if(hitRect(px,py,r,k.x,-200,CW,top+200)||hitRect(px,py,r,k.x-LIP,top-CAP,CW+2*LIP,CAP)||
         hitRect(px,py,r,k.x-LIP,bot,CW+2*LIP,CAP)||hitRect(px,py,r,k.x,bot,CW,GY-bot))return true;
    }
  }
  return false;
}
function input(){
  audio();
  if(state==='ready')start();
  else if(state==='play')flap();
  else if(state==='paused'){state='play';$('paused').hidden=true;flap()}
  else if(state==='dead'&&t-deadAt>.6)start();
}

function update(d){
  t+=d;
  const moving=state==='ready'||state==='play';
  if(moving)dist+=SPEED*d;
  for(const s of stars){s.x-=[6,16,34][s.l]*d*(moving?1:.25);if(s.x<-2)s.x+=W+4}
  if(state==='ready'){
    ry=H*.42+Math.sin(t*3)*8;ang=Math.cos(t*3)*-.1;boost=.35;
    if(Math.random()<d*30)emit(1,exhaust(.6));
  }else if(state==='play'){
    vy=Math.min(VMAX,vy+G*d);ry+=vy*d;
    if(ry<12){ry=12;vy=Math.max(vy,0)}
    const target=Math.max(-.45,Math.min(1.25,vy/VMAX*1.3));
    ang+=(target-ang)*Math.min(1,d*14);
    boost=Math.max(0,boost-d*3.5);
    if(Math.random()<d*45)emit(1,exhaust(.5+boost));
    for(const k of cols){k.x-=SPEED*d;if(!k.p&&k.x+CW<RX-8){k.p=true;score++;setScore(true);sfx('score')}}
    cols=cols.filter(k=>k.x>-CW-30);
    nextCol-=SPEED*d;if(nextCol<=0){addCol(W+20);nextCol+=SPACE}
    if(hits())die();
  }
  for(const p of parts){p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=p.g*d;p.life-=d}
  parts=parts.filter(p=>p.life>0);
  shake=Math.max(0,shake-d);
}

function drawCol(k){
  const top=k.g-GAP/2,bot=k.g+GAP/2,bw=CW+2*PAD,b=spr.body,cw=CW+2*LIP+2*PAD,ch=CAP+2*PAD;
  const th=top-CAP;
  if(th>0)cx.drawImage(b,0,0,b.width,Math.min(b.height,th*R),k.x-PAD,0,bw,th);
  cx.drawImage(spr.cap,k.x-LIP-PAD,top-CAP-PAD,cw,ch);
  const by=bot+CAP,bh=GY-by;
  if(bh>0)cx.drawImage(b,0,0,b.width,Math.min(b.height,bh*R),k.x-PAD,by,bw,bh);
  cx.drawImage(spr.cap,k.x-LIP-PAD,bot-PAD,cw,ch);
}
function draw(){
  cx.setTransform(R,0,0,R,0,0);
  if(shake>0){const k=shake*16;cx.translate((Math.random()-.5)*k,(Math.random()-.5)*k)}
  cx.drawImage(spr.bg,-8,-8,W+16,H+16);
  // stars
  for(const s of stars){const a=.45+.55*Math.abs(Math.sin(t*1.5+s.p));cx.globalAlpha=a*(.5+s.l*.25);cx.fillStyle=s.l===2?'#e6fbff':'#c9b8ff';const z=1+s.l*.6;cx.fillRect(s.x,s.y*GY*.95,z,z)}
  cx.globalAlpha=1;
  // scrolling grid floor
  cx.strokeStyle='rgba(62,246,255,.42)';cx.lineWidth=1;cx.beginPath();
  const off=dist%36;
  for(let k=-14;k<=14;k++){const tx=W/2+(k*36-off);cx.moveTo(tx,GY);cx.lineTo(W/2+(tx-W/2)*4.5,H+8)}
  cx.stroke();
  for(const k of cols)drawCol(k);
  // particles
  cx.globalCompositeOperation='lighter';
  for(const p of parts){cx.globalAlpha=Math.max(0,Math.min(1,p.life/p.max*1.6));cx.fillStyle=p.c;cx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}
  cx.globalAlpha=1;
  if(state!=='dead'){
    cx.save();cx.translate(RX,ry);cx.rotate(ang);
    const L=7+boost*20+Math.random()*5,g=cx.createLinearGradient(-16,0,-16-L,0);
    g.addColorStop(0,'#fff6b0');g.addColorStop(.35,'#ff9a3e');g.addColorStop(1,'rgba(255,62,200,0)');
    cx.fillStyle=g;cx.beginPath();cx.moveTo(-15,-4.5);cx.quadraticCurveTo(-16-L*.45,-3.5,-16-L,0);cx.quadraticCurveTo(-16-L*.45,3.5,-15,4.5);cx.closePath();cx.fill();
    cx.globalCompositeOperation='source-over';
    cx.drawImage(spr.rk,-34,-24,64,48);
    cx.restore();
  }
  cx.globalCompositeOperation='source-over';
}

let last=performance.now(),acc=0;
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(state!=='paused'){acc+=dt;while(acc>=STEP){update(STEP);acc-=STEP}}else acc=0;
  draw();requestAnimationFrame(loop);
}

/* ---------- input & boot ---------- */
window.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button'))return;if(e.button>0)return;e.preventDefault();input()},{passive:false});
window.addEventListener('touchstart',e=>{if(!(e.target.closest&&e.target.closest('button')))e.preventDefault()},{passive:false});
window.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','KeyW','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat&&!(e.target.closest&&e.target.closest('button')&&e.code!=='Space'))input()}
  else if(e.code==='KeyM'){audio();setMute(!muted)}
});
$('mute').addEventListener('pointerdown',e=>e.stopPropagation());
$('mute').addEventListener('click',e=>{e.stopPropagation();audio();setMute(!muted);$('mute').blur()});
window.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play'){state='paused';$('paused').hidden=false}});
window.addEventListener('resize',fit);
$('best0').textContent=best;
setMute(muted);
fit();
requestAnimationFrame(loop);
}
