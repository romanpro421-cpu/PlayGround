(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const hotbar=document.getElementById('hotbar');
const TW=64,TH=32,H=18;
let W,Hpx,scale=1;
const N=30;
const items=[
 {name:'Madera',type:'wood',icon:'#7b4d2b',count:0},
 {name:'Piedra',type:'stone',icon:'#79817d',count:0},
 {name:'Tierra',type:'dirt',icon:'#75513a',count:12},
 {name:'Arena',type:'sand',icon:'#d6bd82',count:6},
 {name:'Hojas',type:'leaves',icon:'#4b873c',count:3}
];
let selected=0,paused=false;
const player={x:15,y:15,tx:15,ty:15,vx:0,vy:0,dir:1,step:0,health:100,hunger:100};
const keys={};
let shake=0,day=0,showToastTimer=0;
let particles=[],clouds=[];

function rand(a,b,s){let n=Math.sin(s*12.9898+a*78.233+b*37.719)*43758.5453;return n-Math.floor(n)}
function terrain(x,y){
 let noise=(Math.sin(x*.32)+Math.sin(y*.27)+Math.sin((x+y)*.18))*1.5;
 noise+=rand(x,y,1)*1.8;
 if(x<5 && y>7 && y<20)return 'sand';
 if(x<4 && y>8 && y<19)return 'water';
 if(noise>3.4)return 'stone';
 return 'grass';
}
const trees=[];
for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){
 if(terrain(x,y)=='grass' && rand(x,y,77)>.945 && Math.abs(x-player.x)+Math.abs(y-player.y)>4){trees.push({x,y,t:'wood',grown:1})}
}
const flowers=[];
for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++)if(terrain(x,y)=='grass'&&rand(x,y,31)>.975)flowers.push({x,y,c:rand(x,y,32)>.5?'#f1e66c':'#df82aa'});

function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;Hpx=innerHeight;canvas.width=W*d;canvas.height=Hpx*d;canvas.style.width=W+'px';canvas.style.height=Hpx+'px';ctx.setTransform(d,0,0,d,0,0);scale=Math.max(.72,Math.min(1.25,W/1100));}
addEventListener('resize',resize);resize();

function iso(x,y,z=0){
 let cx=W*.5,cy=Hpx*.49;
 return {x:cx+(x-y)*TW*.5*scale-(player.x-player.y)*TW*.5*scale,y:cy+(x+y)*TH*.5*scale-z*H*scale-(player.x+player.y)*TH*.5*scale};
}
function screenToWorld(sx,sy){
 let px=(sx-W*.5)/scale+(player.x-player.y)*TW*.5,py=(sy-Hpx*.49)/scale+(player.x+player.y)*TH*.5;
 let x=(px/(TW*.5)+py/(TH*.5))/2,y=(py/(TH*.5)-px/(TW*.5))/2;return {x:Math.round(x),y:Math.round(y)};
}

function polygon(points,fill,stroke){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function diamond(x,y,z,color){let p=iso(x,y,z);let a={x:p.x,y:p.y},b={x:p.x+TW*.5*scale,y:p.y+TH*.5*scale},c={x:p.x,y:p.y+TH*scale},d={x:p.x-TW*.5*scale,y:p.y+TH*.5*scale};polygon([a,b,c,d],color)}
function cube(x,y,z,colorTop,sideL,sideR){let p=iso(x,y,z),tH=TH*scale,tW=TW*scale;
 polygon([{x:p.x,y:p.y},{x:p.x+tW/2,y:p.y+tH/2},{x:p.x,y:p.y+tH},{x:p.x-tW/2,y:p.y+tH/2}],colorTop);
 polygon([{x:p.x-tW/2,y:p.y+tH/2},{x:p.x,y:p.y+tH},{x:p.x,y:p.y+tH+H*scale},{x:p.x-tW/2,y:p.y+tH/2+H*scale}],sideL);
 polygon([{x:p.x+tW/2,y:p.y+tH/2},{x:p.x,y:p.y+tH},{x:p.x,y:p.y+tH+H*scale},{x:p.x+tW/2,y:p.y+tH/2+H*scale}],sideR);
}
function tileTexture(x,y,type){
 let p=iso(x,y,0),seed=rand(x,y,5),r=TH*.26*scale;
 if(type=='water'){diamond(x,y,0,'#4db4d0');ctx.globalAlpha=.35;for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(p.x+(i*16-9)*scale,p.y+(rand(x+i,y,9)*8)*scale,12*scale,3*scale,0,0,Math.PI*2);ctx.strokeStyle='#d4f6ef';ctx.stroke()}ctx.globalAlpha=1;return}
 let top=type=='grass'?'#75a84d':type=='sand'?'#cdbb7e':type=='stone'?'#858b84':'#82614a';
 diamond(x,y,0,top);
 ctx.save();ctx.globalAlpha=.16;ctx.fillStyle='#fff';for(let i=0;i<5;i++){let ox=(rand(x+i,y,10)-.5)*26*scale,oy=(rand(y,x+i,11)-.5)*10*scale;ctx.fillRect(p.x+ox,p.y+TH*.35*scale+oy,2*scale,2*scale)}ctx.restore();
}

function drawTree(t){let p=iso(t.x,t.y,0);let s=scale;
 ctx.fillStyle='#5a3521';ctx.fillRect(p.x-5*s,p.y-38*s,10*s,46*s);ctx.fillStyle='rgba(40,28,18,.18)';ctx.fillRect(p.x+2*s,p.y-38*s,3*s,46*s);
 let greens=['#3f7434','#4d8940','#63a34d'];
 for(let i=0;i<7;i++){let a=i*2.4,b=i*.7;ctx.beginPath();ctx.arc(p.x+(Math.sin(a)*15+i%2*3)*s,p.y-48*s+(b*2)*s,17*s,0,7);ctx.fillStyle=greens[i%3];ctx.fill()}
 ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(p.x-7*s,p.y-58*s,8*s,0,7);ctx.fillStyle='#91c56a';ctx.fill();ctx.globalAlpha=1;
}

function drawPlayer(){let p=iso(player.x,player.y,1);let bob=Math.sin(player.step*14)*2*scale,s=scale;
 ctx.save();ctx.translate(p.x,p.y+bob);ctx.fillStyle='rgba(18,38,24,.28)';ctx.beginPath();ctx.ellipse(0,18*s,16*s,7*s,0,0,7);ctx.fill();
 // shadowed coat and legs
 ctx.fillStyle='#2d4e7a';ctx.fillRect(-10*s,-28*s,20*s,23*s);ctx.fillStyle='#91b0c8';ctx.fillRect(-10*s,-28*s,20*s,5*s);
 ctx.fillStyle='#263c64';ctx.fillRect(-9*s,-8*s,7*s,14*s);ctx.fillRect(2*s,-8*s,7*s,14*s);
 ctx.fillStyle='#d0a17d';ctx.fillRect(-12*s,-18*s,4*s,16*s);ctx.fillRect(8*s,-18*s,4*s,16*s);
 ctx.fillStyle='#b58a68';ctx.fillRect(-8*s,-43*s,16*s,15*s);ctx.fillStyle='#503822';ctx.fillRect(-9*s,-45*s,18*s,5*s);
 ctx.fillStyle='#60422c';ctx.fillRect(-8*s,-50*s,16*s,6*s);
 ctx.restore();
}

function drawFlower(f){let p=iso(f.x,f.y,.15);ctx.fillStyle='#397a38';ctx.fillRect(p.x-1*scale,p.y-9*scale,2*scale,12*scale);ctx.fillStyle=f.c;ctx.beginPath();ctx.arc(p.x,p.y-11*scale,4*scale,0,7);ctx.fill()}

function getObjectsAt(x,y){return trees.filter(t=>t.x===x&&t.y===y)}
function render(){
 day+=.00008;
 let sun=(Math.sin(day)+1)*.5;
 let skyA=ctx.createLinearGradient(0,0,0,Hpx);skyA.addColorStop(0,`rgb(${100+sun*50},${175+sun*45},${225+sun*20})`);skyA.addColorStop(1,`rgb(${180+sun*40},${220+sun*20},${205})`);ctx.fillStyle=skyA;ctx.fillRect(0,0,W,Hpx);
 // sun and atmospheric haze
 ctx.globalAlpha=.8;ctx.fillStyle='#fff1bb';ctx.beginPath();ctx.arc(W*.8,Hpx*.13,38*scale,0,7);ctx.fill();ctx.globalAlpha=1;

 let keysOrder=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)keysOrder.push({x,y,kind:'tile'});
 trees.forEach(t=>keysOrder.push({x:t.x,y:t.y,kind:'tree'}));flowers.forEach(f=>keysOrder.push({x:f.x,y:f.y,kind:'flower'}));
 keysOrder.push({x:player.x,y:player.y,kind:'player'});
 keysOrder.sort((a,b)=>(a.x+a.y)-(b.x+b.y));
 keysOrder.forEach(o=>{if(o.kind=='tile')tileTexture(o.x,o.y,terrain(o.x,o.y));if(o.kind=='tree')drawTree(o);if(o.kind=='flower')drawFlower(o);if(o.kind=='player')drawPlayer()});

 // clouds
 ctx.globalAlpha=.72;ctx.fillStyle='#fff';for(let i=0;i<6;i++){let cx=((i*230+day*18000)% (W+300))-150,cy=55+(i%3)*28*scale;ctx.beginPath();ctx.ellipse(cx,cy,55*scale,12*scale,0,0,7);ctx.ellipse(cx-30*scale,cy+2*scale,34*scale,9*scale,0,0,7);ctx.fill()}ctx.globalAlpha=1;

 particles.forEach(p=>{ctx.globalAlpha=p.life;ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.s,p.s)});ctx.globalAlpha=1;
 particles=particles.filter(p=>p.life>.02);particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.life-=.018});

 // vignette
 let vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);vg.addColorStop(.55,'rgba(20,40,30,0)');vg.addColorStop(1,'rgba(20,40,30,.22)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,Hpx);
}

function update(){
 if(paused)return;
 let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
 let dy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
 if(joy.active){dx=joy.dx;dy=joy.dy}
 if(dx||dy){let len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;player.vx=dx*.055;player.vy=dy*.055;if(Math.abs(dx)>Math.abs(dy))player.dir=dx>0?1:3;else player.dir=dy>0?2:0}
 let nx=player.x+player.vx,ny=player.y+player.vy;
 if(nx>.5&&nx<N-.5&&terrain(Math.round(nx),Math.round(ny))!='water')player.x=nx;if(ny>.5&&ny<N-.5&&terrain(Math.round(nx),Math.round(ny))!='water')player.y=ny;
 if(dx||dy)player.step+=.15;
 player.vx*=.82;player.vy*=.82;
 render();requestAnimationFrame(update);
}

function burst(x,y,c,count=14){for(let i=0;i<count;i++){let p=iso(x,y,.2);particles.push({x:p.x+(Math.random()-5)*10,y:p.y+(Math.random()-5)*10,vx:(Math.random()-5)*1.4,vy:-Math.random()*2,c,s:2+Math.random()*4,life:.8})}}
function facing(){let offsets=[[0,-1],[1,0],[0,1],[-1,0]];let d=offsets[player.dir];return {x:Math.max(0,Math.min(N-1,Math.round(player.x+d[0]*1.2))),y:Math.max(0,Math.min(N-1,Math.round(player.y+d[1]*1.2)))}}
function mine(){let t=facing(),tree=getObjectsAt(t.x,t.y)[0];if(tree){trees.splice(trees.indexOf(tree),1);items[0].count++;burst(t.x,t.y,'#8c6138');toast('Madera obtenida','+1 tronco');buildHotbar();checkObjective();shake=5;return}
 let type=terrain(t.x,t.y);if(type=='water')return;
 let mapIndex={stone:1,dirt:2,sand:3,grass:2}[type];if(mapIndex!=null&&items[mapIndex]){items[mapIndex].count++;burst(t.x,t.y,(type=='grass'||type=='dirt')?'#826048':'#a4a79f');toast(items[mapIndex].name+' obtenida','+1 bloque');buildHotbar();shake=4}
}
function place(){if(items[selected].count<=0){toast('Inventario vacío','No tienes ese bloque');return}let t=facing();if(terrain(t.x,t.y)=='water'||getObjectsAt(t.x,t.y).length)return;items[selected].count--;toast(items[selected].name+' colocado','Bloque colocado');buildHotbar();burst(t.x,t.y,items[selected].icon,8);}
function toast(title,sub){let el=document.getElementById('toast');el.querySelector('b').textContent=title;el.querySelector('span').textContent=sub;el.classList.add('show');clearTimeout(showToastTimer);showToastTimer=setTimeout(()=>el.classList.remove('show'),1800)}
function checkObjective(){let goal=items[0].count>=12;if(goal){document.getElementById('objectiveText').textContent='Reúne recursos y explora el valle';document.getElementById('objectiveIcon').textContent='✓';toast('Objetivo completado','¡El valle espera más aventuras!')}}

function buildHotbar(){hotbar.innerHTML='';items.forEach((it,i)=>{let slot=document.createElement('div');slot.className='slot'+(i===selected?' selected':'');slot.innerHTML=`<span class="slotNum">${i+1}</span><canvas class="slotCanvas" width="38" height="38"></canvas><span class="slotCount">${it.count}</span>`;slot.onclick=()=>select(i);hotbar.appendChild(slot);let c=slot.querySelector('canvas'),q=c.getContext('2d');q.fillStyle=it.icon;q.beginPath();q.moveTo(19,5);q.lineTo(34,13);q.lineTo(34,27);q.lineTo(19,35);q.lineTo(4,27);q.lineTo(4,13);q.closePath();q.fill();q.fillStyle='rgba(255,255,255,.18)';q.beginPath();q.moveTo(19,5);q.lineTo(34,13);q.lineTo(19,21);q.lineTo(4,13);q.closePath();q.fill()})}
function select(i){selected=i;buildHotbar()}

addEventListener('keydown',e=>{keys[e.code]=true;if(e.code=='Digit1')select(0);if(e.code=='Digit2')select(1);if(e.code=='Digit3')select(2);if(e.code=='Digit4')select(3);if(e.code=='Digit5')select(4);if(e.code=='Escape')togglePause();if(e.code=='KeyE'||e.code=='KeyF')place();if(e.code=='KeyX'||e.code=='KeyQ')mine()});
addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(e.pointerType=='touch')return;mine();});
canvas.addEventListener('pointerup',()=>{});
document.getElementById('mineBtn').addEventListener('pointerdown',e=>{e.preventDefault();mine()});
document.getElementById('placeBtn').addEventListener('pointerdown',e=>{e.preventDefault();place()});

let joy={active:false,dx:0,dy:0};const stick=document.getElementById('stick'),joyEl=document.getElementById('joystick');
function joyMove(e){if(!joy.active)return;let r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;let l=Math.hypot(dx,dy),m=35;if(l>m){dx=dx/l*m;dy=dy/l*m}stick.style.transform=`translate(${dx}px,${dy}px)`;joy.dx=dx/m;joy.dy=dy/m}
joyEl.addEventListener('pointerdown',e=>{joy.active=true;joyEl.setPointerCapture(e.pointerId);joyMove(e)});joyEl.addEventListener('pointermove',joyMove);joyEl.addEventListener('pointerup',()=>{joy.active=false;joy.dx=joy.dy=0;stick.style.transform=''});

function togglePause(){paused=!paused;document.getElementById('pause').classList.toggle('show',paused)}
document.getElementById('resume').onclick=()=>togglePause();
buildHotbar();render();update();setTimeout(()=>toast('Explora el valle','Sigue el objetivo para comenzar'),700);
})();
