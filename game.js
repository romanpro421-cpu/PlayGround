(()=>{'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,D=1,scale=1,day=0,paused=false,selected=0,breaking=0;
const N=32,TW=58,TH=29;
const p={x:15,y:15,dir:0,step:0,health:10,hunger:10,jump:0,vy:0};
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
function render(){day+=.001;let sun=(Math.sin(day)+1)/2,sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,`rgb(${105+sun*65},${180+sun*35},${235})`);sky.addColorStop(1,'#dff1c7');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#fff3aa';ctx.beginPath();ctx.arc(W*.78,H*.13,34*scale,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=.72;for(let i=0;i<5;i++){let cx=((i*310+day*900)% (W+300))-150,cy=70+(i%3)*28*scale;ctx.beginPath();ctx.ellipse(cx,cy,55*scale,12*scale,0,0,7);ctx.ellipse(cx-35*scale,cy+4*scale,35*scale,9*scale,0,0,7);ctx.fill()}ctx.globalAlpha=1;
 const objs=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)objs.push({k:'tile',x,y,v:x+y});for(const t of trees)objs.push({k:'tree',x:t.x,y:t.y,v:t.x+t.y+.2});for(const m of mobs)objs.push({k:'mob',x:m.x,y:m.y,v:m.x+m.y+.1});objs.push({k:'player',x:p.x,y:p.y,v:p.x+p.y+.15});objs.sort((a,b)=>a.v-b.v);objs.forEach(o=>{if(o.k==='tile')tile(o.x,o.y);if(o.k==='tree')drawTree(o);if(o.k==='mob')drawMob(o);if(o.k==='player')drawPlayer()});
 // ambient fog
 let vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(.6,'rgba(20,40,30,0)');vg.addColorStop(1,'rgba(20,40,30,.16)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 particles.forEach(q=>{ctx.globalAlpha=q.life;ctx.fillStyle=q.c;ctx.fillRect(q.x,q.y,q.s,q.s)});ctx.globalAlpha=1;particles.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.08;q.life-=.02});for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);
}
function update(){if(paused){render();return requestAnimationFrame(update)}let dx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),dy=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);if(joy.active){dx=joy.dx;dy=joy.dy}
 if(dx||dy){let len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;let nx=p.x+dx*.055,ny=p.y+dy*.055;if(nx>1&&nx<N-1&&world[Math.floor(ny)][Math.floor(nx)].t!=='water')p.x=nx;if(ny>1&&ny<N-1&&world[Math.floor(ny)][Math.floor(nx)].t!=='water')p.y=ny;p.step+=.14;if(Math.abs(dx)>Math.abs(dy))p.dir=dx>0?1:3;else p.dir=dy>0?2:0}
 p.jump+=p.vy;p.vy-=.012;if(p.jump<0){p.jump=0;p.vy=0}
 mobs.forEach((m,i)=>{let phase=day*2+i*.9;m.x+=Math.sin(phase)*.0025;m.y+=Math.cos(phase*.7)*.0025;if(m.x<2||m.x>N-3)m.x=N/2;if(m.y<2||m.y>N-3)m.y=N/2});
 document.getElementById('coords').textContent=`X ${Math.floor(p.x*8)} · Y ${64-Math.floor(p.jump*4)} · Z ${Math.floor(p.y*8)}`;render();requestAnimationFrame(update)}
function toast(a,b){let e=document.getElementById('toast');e.querySelector('b').textContent=a;e.querySelector('span').textContent=b;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1600)}
function mine(){let dirs=[[0,-1],[1,0],[0,1],[-1,0]],d=dirs[p.dir],x=Math.round(p.x+d[0]*1.25),y=Math.round(p.y+d[1]*1.25);if(x<0||y<0||x>=N||y>=N)return;const t=trees.find(v=>v.x===x&&v.y===y);if(t){trees.splice(trees.indexOf(t),1);addSlot('wood');burst(x,y,'#805a35');toast('Madera obtenida','Bloque de tronco +1');return}let b=world[y][x];if(b.t==='water'||b.h<=0)return;let idx={stone:1,dirt:2,sand:3,grass:2}[b.t];if(idx!=null){b.h=Math.max(0,b.h-1);b.t='dirt';if(idx!==undefined)addSlot(slots[idx].type);burst(x,y,slots[idx].color)}}
function addSlot(type){let s=slots.find(v=>v.type===type);if(s)s.count++;buildHotbar()}
function place(){let s=slots[selected];if(s.count<=0){toast('Espacio vacío','Necesitas este bloque');return}let dirs=[[0,-1],[1,0],[0,1],[-1,0]],d=dirs[p.dir],x=Math.round(p.x+d[0]*1.25),y=Math.round(p.y+d[1]*1.25);if(x<1||y<1||x>=N-1||y>=N-1||world[y][x].t==='water'||trees.some(t=>t.x===x&&t.y===y))return;s.count--;let b=world[y][x];b.h=Math.min(5,b.h+1);b.t=s.type==='stone'?'stone':s.type==='sand'?'sand':'grass';burst(x,y,s.color);buildHotbar()}
function burst(x,y,c){let o=iso(x,y,1);for(let i=0;i<16;i++)particles.push({x:o.x+(Math.random()-.5)*30,y:o.y+(Math.random()-.5)*20,vx:(Math.random()-.5)*2,vy:-Math.random()*2,c,s:2+Math.random()*3,life:.8})}
function buildHotbar(){let h=document.getElementById('hotbar');h.innerHTML='';slots.forEach((s,i)=>{let e=document.createElement('div');e.className='slot'+(i===selected?' selected':'');e.innerHTML=`<span class="slotNum">${i+1}</span><canvas width="42" height="42"></canvas><span class="slotCount">${s.count>0?s.count:''}</span>`;e.onclick=()=>select(i);h.appendChild(e);let c=e.querySelector('canvas'),q=c.getContext('2d');q.fillStyle=s.color;q.fillRect(10,10,22,22);q.fillStyle='rgba(255,255,255,.22)';q.fillRect(10,10,22,7);q.fillStyle='#0002';q.fillRect(10,25,22,7)})}
function select(i){selected=i;buildHotbar();document.getElementById('targetName').textContent=slots[i].name}
function hearts(){let h=document.getElementById('hearts'),g='';for(let i=0;i<p.health;i++)g+='<i class="heart"></i>';h.innerHTML=g;let f=document.getElementById('hunger'),a=document.getElementById('armor');f.innerHTML='<i class="hunger"></i>'.repeat(p.hunger);a.innerHTML='<i class="armorPill"></i>'.repeat(3)}
let joy={active:false,dx:0,dy:0};const joyEl=document.getElementById('joystick'),stick=document.getElementById('stick');if(joyEl){};
addEventListener('keydown',e=>{keys[e.code]=true;if(/^Digit/.test(e.code))select(+e.code.slice(5)-1);if(e.code==='Escape')togglePause();if(e.code==='KeyE')toggleInventory();if(e.code==='Space'){e.preventDefault();if(p.jump===0){p.jump=.01;p.vy=.13}}if(e.code==='KeyQ')mine();if(e.code==='KeyF')place()});addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;mine()});canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('mousedown',e=>{if(e.button===2)place()});
document.getElementById('mineTouch').addEventListener('pointerdown',e=>{e.preventDefault();mine()});document.getElementById('placeTouch').addEventListener('pointerdown',e=>{e.preventDefault();place()});
function joyMove(e){if(!joy.active)return;let r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),m=34;if(l>m){dx=dx/l*m;dy=dy/l*m}stick.style.transform=`translate(${dx}px,${dy}px)`;joy.dx=dx/m;joy.dy=dy/m}joyEl.addEventListener('pointerdown',e=>{joy.active=true;joyEl.setPointerCapture(e.pointerId);joyMove(e)});joyEl.addEventListener('pointermove',joyMove);joyEl.addEventListener('pointerup',()=>{joy.active=false;joy.dx=joy.dy=0;stick.style.transform=''});
function togglePause(){paused=!paused;document.getElementById('pause').classList.toggle('show',paused)}function toggleInventory(){document.getElementById('inventory').classList.toggle('show')}
document.getElementById('resume').onclick=togglePause;document.getElementById('openInv').onclick=()=>{togglePause();toggleInventory()};document.querySelector('.closeInventory').onclick=toggleInventory;
document.getElementById('craftBtn').onclick=()=>{let wood=slots.find(s=>s.type==='wood');if(wood&&wood.count>=4){wood.count-=4;let craft=slots.find(s=>s.type==='craft');craft.count++;toast('Fabricado','Mesa de trabajo +1')}else toast('Faltan materiales','Necesitas 4 troncos')};
select(1);buildHotbar();hearts();render();update();setTimeout(()=>toast('Bienvenido al mundo','Supervivencia clásica'),700);
})();
