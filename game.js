(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,D=1,scale=1,day=0,paused=false,selected=0,breaking=0;
const N=32,TW=58,TH=29;
const p={x:15,y:15,dir:0,angle:Math.PI*.25,step:0,health:10,hunger:10,jump:0,vy:0};
const keys={},particles=[],mobs=[];
const slots=[
 {name:'Tronco',type:'wood',count:0,color:'#78502f'},
 {name:'Piedra',type:'stone',count:64,color:'#858d8a'},
 {name:'Tierra',type:'dirt',count:64,color:'#76513a'},
 {name:'Arena',type:'sand',count:32,color:'#d6c58e'},
 {name:'Hojas',type:'leaves',count:32,color:'#4e923e'},
 {name:'Madera',type:'planks',count:0,color:'#b1844f'},
 {name:'Mesa',type:'craft',count:0,color:'#9b6941'},
 {name:'Agua',type:'water',count:0,color:'#4b9fca'},
 {name:'Antorcha',type:'torch',count:8,color:'#f0c65a'}
];
function rand(x,y,s=1){const n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n)}
const world=[];
for(let y=0;y<N;y++){world[y]=[];for(let x=0;x<N;x++){let t='grass',h=1;
 const river=(x>8&&x<12)||((x+y)%19===0&&y>20);if(river)h=0,t='water';else {h=1+Math.floor((Math.sin(x*.45)+Math.sin(y*.31)+rand(x,y)*1.4)*.55);if(h<1)h=1;if(h>3)h=3;if(rand(x,y,2)>.86)t='stone'}world[y][x]={h,t}}
}
const trees=[];for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++)if(world[y][x].t==='grass'&&rand(x,y,8)>.966&&Math.hypot(x-p.x,y-p.y)>4)trees.push({x,y,h:world[y][x].h});
for(let i=0;i<5;i++)mobs.push({x:rand(i,3,3)*26+3,y:rand(i,7,4)*26+3,kind:i%2?'pig':'sheep',hp:5});
function resize(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*D;canvas.height=H*D;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(D,0,0,D,0,0);scale=Math.max(.68,Math.min(1.15,W/1100))}addEventListener('resize',resize);resize();
function iso(x,y,z=0){let cx=W*.5,cy=H*.43;return{x:cx+(x-y-p.x+p.y)*TW*.5*scale,y:cy+(x+y-p.x-p.y)*TH*.5*scale-z*28*scale}}
function poly(a,c){ctx.beginPath();a.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#0002';ctx.stroke()}
function cube(x,y,z,top,ls,rs,alpha=1){let o=iso(x,y,z),tw=TW*.5*scale,th=TH*.5*scale,h=28*scale;if(alpha<1)ctx.globalAlpha=alpha;
 poly([{x:o.x,y:o.y},{x:o.x+tw,y:o.y+th},{x:o.x,y:o.y+th*2},{x:o.x-tw,y:o.y+th}],top);
 poly([{x:o.x-tw,y:o.y+th},{x:o.x,y:o.y+th*2},{x:o.x,y:o.y+th*2+h},{x:o.x-tw,y:o.y+th+h}],ls);
 poly([{x:o.x+tw,y:o.y+th},{x:o.x,y:o.y+th*2},{x:o.x,y:o.y+th*2+h},{x:o.x+tw,y:o.y+th+h}],rs);ctx.globalAlpha=1}
function tile(x,y){let b=world[y][x];if(b.h<=0)return;let t=iso(x,y,b.h),tw=TW*.5*scale,th=TH*.5*scale,h=28*scale;
 let top=b.t==='grass'?'#76a94e':b.t==='stone'?'#8b928e':b.t==='sand'?'#d1c18a':b.t==='dirt'?'#76513a':'#4b9fca';
 let left=b.t==='grass'?'#557e3a':b.t==='stone'?'#69716f':b.t==='sand'?'#ac9d70':b.t==='dirt'?'#5c402d':'#397da8';
 let right=b.t==='grass'?'#658d43':b.t==='stone'?'#7b8381':b.t==='sand'?'#c1b17e':b.t==='dirt'?'#694930':'#2d7198';
 poly([{x:t.x,y:t.y},{x:t.x+tw,y:t.y+th},{x:t.x,y:t.y+th*2},{x:t.x-tw,y:t.y+th}],top);
 if(b.t==='grass')poly([{x:t.x-tw,y:t.y+th},{x:t.x,y:t.y+th*2},{x:t.x,y:t.y+th*2+h},{x:t.x-tw,y:t.y+th+h}],left);
 if(b.t==='grass')poly([{x:t.x+tw,y:t.y+th},{x:t.x,y:t.y+th*2},{x:t.x,y:t.y+th*2+h},{x:t.x+tw,y:t.y+th+h}],right);
 if(b.t==='grass'){ctx.save();ctx.globalAlpha=.14;ctx.fillStyle='#e5f3aa';for(let i=0;i<7;i++){let rx=(rand(x+i,y,8)-.5)*tw,ry=(rand(x,y+i,9)-.5)*th*.8;ctx.fillRect(t.x+rx,t.y+th+ry,2*scale,2*scale)}ctx.restore()}
 if(b.t==='water'){ctx.fillStyle='#67aeda';ctx.globalAlpha=.82;ctx.beginPath();ctx.moveTo(t.x-tw,t.y+th);ctx.lineTo(t.x,t.y+th*2);ctx.lineTo(t.x,t.y+th*2+h*.45);ctx.lineTo(t.x-tw,t.y+th+h*.45);ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle='#b0eff2';ctx.globalAlpha=.55;ctx.beginPath();ctx.ellipse(t.x,t.y+th,20*scale,5*scale,.1,0,7);ctx.stroke();ctx.globalAlpha=1}
}
function drawTree(tr){let base=world[tr.y][tr.x].h,o=iso(tr.x,tr.y,base),s=scale;
 ctx.fillStyle='#654429';ctx.fillRect(o.x-5*s,o.y-48*s,10*s,55*s);ctx.fillStyle='#402b1d';ctx.fillRect(o.x+2*s,o.y-48*s,3*s,55*s);
 const colors=['#397834','#4b8a3c','#5d9f48'];for(let i=0;i<9;i++){let ox=(rand(tr.x+i,tr.y,4)-.5)*30*s,oy=-50*s+(i%3)*10*s;ctx.fillStyle=colors[i%3];ctx.fillRect(o.x+ox-11*s,o.y+oy,22*s,17*s)}
}
function drawMob(m){let o=iso(m.x,m.y,world[Math.floor(m.y)]?.[Math.floor(m.x)]?.h||1),s=scale,c=m.kind==='pig'?'#d69b99':'#e8e5d7';ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(o.x,o.y+7*s,14*s,5*s,0,0,7);ctx.fill();ctx.fillStyle=c;ctx.fillRect(o.x-13*s,o.y-30*s,26*s,19*s);ctx.fillStyle=c;ctx.fillRect(o.x-11*s,o.y-48*s,22*s,20*s);ctx.fillStyle='#4a3428';ctx.fillRect(o.x-9*s,o.y-14*s,5*s,17*s);ctx.fillRect(o.x+4*s,o.y-14*s,5*s,17*s);ctx.fillStyle='#f3b3b0';ctx.fillRect(o.x-5*s,o.y-42*s,10*s,7*s);ctx.fillStyle='#222';ctx.fillRect(o.x-7*s,o.y-38*s,2*s,2*s);ctx.fillRect(o.x+5*s,o.y-38*s,2*s,2*s)}
function drawPlayer(){let o=iso(p.x,p.y,1),bob=Math.sin(p.step*12)*2*scale,s=scale;ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(o.x,o.y+7*s,14*s,6*s,0,0,7);ctx.fill();ctx.fillStyle='#263d73';ctx.fillRect(o.x-9*s,o.y-28*s+bob,18*s,22*s);ctx.fillStyle='#77a0b5';ctx.fillRect(o.x-9*s,o.y-28*s+bob,18*s,5*s);ctx.fillStyle='#a3785b';ctx.fillRect(o.x-10*s,o.y-43*s+bob,20*s,16*s);ctx.fillStyle='#49351f';ctx.fillRect(o.x-11*s,o.y-47*s+bob,22*s,6*s);ctx.fillStyle='#9c754e';ctx.fillRect(o.x-11*s,o.y-19*s+bob,5*s,19*s);ctx.fillRect(o.x+6*s,o.y-19*s+bob,5*s,19*s);ctx.fillStyle='#41556f';ctx.fillRect(o.x-8*s,o.y-8*s+bob,7*s,13*s);ctx.fillRect(o.x+1*s,o.y-8*s+bob,7*s,13*s)}
function castRay(rx,ry,maxDist=7){let dist=0,x=p.x,y=p.y,dx=Math.cos(rx),dy=Math.sin(rx),side=-1,cellX=Math.floor(x),cellY=Math.floor(y);for(let i=0;i<300&&dist<maxDist;i++){let stepX=dx>=0?1:-1,stepY=dy>=0?1:-1;let tx=(stepX>0?(Math.floor(x)+1-x):(x-Math.floor(x)));let ty=(stepY>0?(Math.floor(y)+1-y):(y-Math.floor(y)));let nx=tx/(Math.abs(dx)||.0001),ny=ty/(Math.abs(dy)||.0001);if(nx<ny){x+=dx*nx;y+=dy*nx;dist+=nx;side=0}else{x+=dx*ny;y+=dy*ny;dist+=ny;side=1}cellX=Math.floor(x);cellY=Math.floor(y);if(cellX<0||cellY<0||cellX>=N||cellY>=N)return{dist,side,cellX,cellY};let b=world[cellY][cellX];if(b.t==='water')continue;if(b.h>0)return{dist,side,cellX,cellY,h:b.h}}return{dist:maxDist,side,cellX,cellY,h:0}}
function firstPerson(){let sun=(Math.sin(day)+1)/2,horizon=H*.39;let sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,`rgb(${105+sun*65},${184+sun*28},${235})`);sky.addColorStop(1,'#cce7df');ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon);let ground=ctx.createLinearGradient(0,horizon,0,H);ground.addColorStop(0,'#77a94b');ground.addColorStop(1,'#4f7337');ctx.fillStyle=ground;ctx.fillRect(0,horizon,W,H-horizon);
 ctx.fillStyle='#fff8cf';ctx.beginPath();ctx.arc(W*.76,H*.12,28*scale,0,7);ctx.fill();ctx.fillStyle='#fdfdfd';ctx.globalAlpha=.8;for(let i=0;i<4;i++){let cx=((i*280+day*300)% (W+220))-110,cy=55+(i%2)*25;ctx.fillRect(cx,cy,85*scale,10*scale);ctx.fillRect(cx+18*scale,cy-7*scale,48*scale,9*scale)}ctx.globalAlpha=1;
 const fov=Math.PI/3,columns=Math.ceil(W/3),step=W/columns,focal=H*.9,cameraHeight=1.75,floorStep=3;for(let i=0;i<columns;i++){let ray=(i/(columns-1)-.5)*fov,angle=p.angle+ray,dx=Math.cos(angle),dy=Math.sin(angle);for(let sy=Math.ceil(horizon+2);sy<H;sy+=floorStep){let dist=cameraHeight*focal/(sy-horizon),wx=0,wy=0,cell=null;for(let pass=0;pass<2;pass++){wx=Math.floor(p.x+dx*dist);wy=Math.floor(p.y+dy*dist);if(wx<0||wy<0||wx>=N||wy>=N){cell=null;break}cell=world[wy][wx];dist=Math.max(.35,focal*(cameraHeight-cell.h*.34)/(sy-horizon))}if(!cell){ctx.fillStyle='#7798a0';ctx.fillRect(i*step,sy,step+1,floorStep);continue}let colors={grass:['#77a94b','#719f45','#80ae50'],stone:['#929996','#858d89','#a1a7a3'],sand:['#d1c18a','#c7b77f','#dfcf99'],dirt:['#76513a','#69472f','#825a3d'],water:['#4b9fca','#438fbd','#59add4']},palette=colors[cell.t]||colors.grass,fog=Math.min(.78,dist/34),shade=palette[Math.floor(rand(wx,wy,5))];ctx.globalAlpha=1-fog*.72;ctx.fillStyle=shade;ctx.fillRect(i*step,sy,step+1,floorStep);if((wx+wy)%2===0&&dist<8){ctx.globalAlpha=.12;ctx.fillStyle='#263a22';ctx.fillRect(i*step,sy,step+1,1)}}}ctx.globalAlpha=1;
 // Möbius-like distance fog
 let entities=[...mobs.map(m=>({...m,k:'mob'})),...trees.map(t=>({...t,k:'tree'}))].sort((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)-Math.hypot(a.x-p.x,a.y-p.y));for(const e of entities){let dx=e.x-p.x,dy=e.y-p.y,dist=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)-p.angle;while(ang>Math.PI)ang-=Math.PI*2;while(ang<-Math.PI)ang+=Math.PI*2;if(Math.abs(ang)>Math.PI/3||dist<.35||dist>18)continue;let sx=W*.5+Math.tan(ang)/Math.tan(Math.PI/6)*W*.5,feet=horizon+cameraHeight*focal/(dist*Math.cos(ang))+p.jump*120,bh=(e.k==='tree'?1.5:1.05)*focal/dist;if(e.k==='tree'){ctx.fillStyle='#604126';ctx.fillRect(sx-bh*.045,feet-bh*.65,bh*.09,bh*.65);ctx.fillStyle='#367b31';ctx.fillRect(sx-bh*.23,feet-bh*1.12,bh*.46,bh*.58);ctx.fillStyle='#4d9639';ctx.fillRect(sx-bh*.17,feet-bh*1.20,bh*.34,bh*.28)}else{ctx.fillStyle=e.kind==='pig'?'#d69b99':'#ecebe4';ctx.fillRect(sx-bh*.25,feet-bh*.52,bh*.50,bh*.33);ctx.fillRect(sx-bh*.20,feet-bh*.78,bh*.40,bh*.31);ctx.fillStyle='#3e3028';ctx.fillRect(sx-bh*.14,feet-bh*.64,bh*.06,bh*.06);ctx.fillRect(sx+bh*.08,feet-bh*.64,bh*.06,bh*.06)}}
 particles.forEach(q=>{ctx.globalAlpha=q.life;ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,q.s,q.s)});ctx.globalAlpha=1;particles.forEach(q=>{q.x+=q.vx;q.vx*=.96;q.y+=q.vy;q.vy+=.08;q.life-=.02});for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);
}
function render(){firstPerson();}
function update(){if(paused){render();return requestAnimationFrame(update)}day+=.001;let move=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),strafe=(keys.KeyD?1:0)-(keys.KeyA?1:0);if(joy.active){move=-joy.dy;strafe=joy.dx}if(keys.ArrowRight)p.angle+=.025;if(keys.ArrowLeft)p.angle-=.025;
 if(move||strafe){let fx=Math.cos(p.angle),fy=Math.sin(p.angle),rx=-fy,ry=fx,speed=.045*(keys.ShiftLeft?.65:1),dx=(fx*move+rx*strafe)*speed,dy=(fy*move+ry*strafe)*speed,nx=p.x+dx,ny=p.y+dy;if(nx>1&&nx<N-1&&world[Math.floor(ny)][Math.floor(nx)].t!=='water')p.x=nx;if(ny>1&&ny<N-1&&world[Math.floor(ny)][Math.floor(nx)].t!=='water')p.y=ny;p.step+=.14}
 p.jump+=p.vy;p.vy-=.012;if(p.jump<0){p.jump=0;p.vy=0}
 mobs.forEach((m,i)=>{let phase=day*2+i*.9;m.x+=Math.sin(phase)*.0025;m.y+=Math.cos(phase*.7)*.0025;if(m.x<2||m.x>N-3)m.x=N/2;if(m.y<2||m.y>N-3)m.y=N/2});
 document.getElementById('coords').textContent=`X ${Math.floor(p.x*8)} · Y ${64-Math.floor(p.jump*4)} · Z ${Math.floor(p.y*8)}`;render();requestAnimationFrame(update)}
function toast(a,b){let e=document.getElementById('toast');e.querySelector('b').textContent=a;e.querySelector('span').textContent=b;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1600)}
function mine(){let ray=Math.PI/3/2,targets=[];for(let a=-ray;a<=ray;a+=ray/48){let hit=castRay(p.angle+a,0,5);if(hit.h>0)targets.push(hit)}let hit=targets.sort((a,b)=>a.dist-b.dist)[0];if(!hit)return;let x=hit.cellX,y=hit.cellY;if(x<0||y<0||x>=N||y>=N)return;const t=trees.find(v=>{const tx=v.x+.5,ty=v.y+.5,dx=tx-p.x,dy=ty-p.y,dist=Math.hypot(dx,dy);let ang=Math.atan2(dy,dx)-p.angle;while(ang>Math.PI)ang-=Math.PI*2;while(ang<-Math.PI)ang+=Math.PI*2;return dist<5&&Math.abs(ang)<.12&&Math.abs(v.x-x)<=1&&Math.abs(v.y-y)<=1});if(t){trees.splice(trees.indexOf(t),1);addSlot('wood');burst(t.x,t.y,'#805a35');toast('Madera obtenida','Bloque de tronco +1');return}let b=world[y][x];if(!b||b.t==='water'||b.h<=0)return;let idx={stone:1,dirt:2,sand:3,grass:2}[b.t];if(idx!=null){b.h=Math.max(0,b.h-1);b.t='dirt';if(idx!==undefined)addSlot(slots[idx].type);burst(x,y,slots[idx].color)}}
function addSlot(type){let s=slots.find(v=>v.type===type);if(s)s.count++;buildHotbar()}
function place(){let s=slots[selected];if(s.count<=0){toast('Espacio vacío','Necesitas este bloque');return}let hit=castRay(p.angle,0,5),x=hit.cellX,y=hit.cellY;if(hit.h<=0||x<1||y<1||x>=N-1||y>=N-1||world[y][x].t==='water'||trees.some(t=>t.x===x&&t.y===y)||Math.abs(p.x-x)<.8&&Math.abs(p.y-y)<.8)return;s.count--;let b=world[y][x];b.h=Math.min(5,b.h+1);b.t=s.type==='stone'?'stone':s.type==='sand'?'sand':'grass';burst(x,y,s.color);buildHotbar()}
function burst(x,y,c){let dx=x+.5-p.x,dy=y+.5-p.y,dist=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)-p.angle,sx=W*.5+Math.tan(ang)/Math.tan(Math.PI/6)*W*.5,sy=H*.39+H*.55/Math.max(.5,dist);for(let i=0;i<16;i++)particles.push({x:sx+(Math.random()-.5)*24,y:sy+(Math.random()-.5)*18,vx:(Math.random()-.5)*2,vy:-Math.random()*2,c,s:2+Math.random()*3,life:.8})}
function buildHotbar(){let h=document.getElementById('hotbar');h.innerHTML='';slots.forEach((s,i)=>{let e=document.createElement('div');e.className='slot'+(i===selected?' selected':'');e.innerHTML=`<span class="slotNum">${i+1}</span><canvas width="42" height="42"></canvas><span class="slotCount">${s.count>0?s.count:''}</span>`;e.onclick=()=>select(i);h.appendChild(e);let c=e.querySelector('canvas'),q=c.getContext('2d');q.fillStyle=s.color;q.fillRect(10,10,22,22);q.fillStyle='rgba(255,255,255,.22)';q.fillRect(10,10,22,7);q.fillStyle='#0002';q.fillRect(10,25,22,7)})}
function select(i){selected=i;buildHotbar();document.getElementById('targetName').textContent=slots[i].name}
function hearts(){let h=document.getElementById('hearts'),g='';for(let i=0;i<p.health;i++)g+='<i class="heart"></i>';h.innerHTML=g;let f=document.getElementById('hunger'),a=document.getElementById('armor');f.innerHTML='<i class="hunger"></i>'.repeat(p.hunger);a.innerHTML='<i class="armorPill"></i>'.repeat(3)}
let joy={active:false,dx:0,dy:0};const joyEl=document.getElementById('joystick'),stick=document.getElementById('stick');if(joyEl){};
addEventListener('keydown',e=>{keys[e.code]=true;if(/^Digit/.test(e.code))select(+e.code.slice(5)-1);if(e.code==='Escape')togglePause();if(e.code==='KeyE')toggleInventory();if(e.code==='Space'){e.preventDefault();if(p.jump===0){p.jump=.01;p.vy=.13}}if(e.code==='KeyQ')mine();if(e.code==='KeyF')place()});addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;if(e.button===0)mine()});canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('mousedown',e=>{if(e.pointerType==='touch')return;if(e.button===2)place()});
canvas.addEventListener('click',()=>{if(document.pointerLockElement!==canvas&&matchMedia('(pointer:fine)').matches)canvas.requestPointerLock?.()});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)p.angle+=e.movementX*.0025});
document.getElementById('mineTouch').addEventListener('pointerdown',e=>{e.preventDefault();mine()});document.getElementById('placeTouch').addEventListener('pointerdown',e=>{e.preventDefault();place()});
function joyMove(e){if(!joy.active)return;let r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),m=34;if(l>m){dx=dx/l*m;dy=dy/l*m}stick.style.transform=`translate(${dx}px,${dy}px)`;joy.dx=dx/m;joy.dy=dy/m}joyEl.addEventListener('pointerdown',e=>{joy.active=true;joyEl.setPointerCapture(e.pointerId);joyMove(e)});joyEl.addEventListener('pointermove',joyMove);joyEl.addEventListener('pointerup',()=>{joy.active=false;joy.dx=joy.dy=0;stick.style.transform=''});
function togglePause(){paused=!paused;document.getElementById('pause').classList.toggle('show',paused)}function toggleInventory(){document.getElementById('inventory').classList.toggle('show')}
document.getElementById('resume').onclick=togglePause;document.getElementById('openInv').onclick=()=>{togglePause();toggleInventory()};document.querySelector('.closeInventory').onclick=toggleInventory;
document.getElementById('craftBtn').onclick=()=>{let wood=slots.find(s=>s.type==='wood');if(wood&&wood.count>=4){wood.count-=4;let craft=slots.find(s=>s.type==='craft');craft.count++;toast('Fabricado','Mesa de trabajo +1')}else toast('Faltan materiales','Necesitas 4 troncos')};
select(1);buildHotbar();hearts();render();update();setTimeout(()=>toast('Bienvenido al mundo','Supervivencia clásica'),700);
})();
