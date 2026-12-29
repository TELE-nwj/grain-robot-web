'use strict';
const $=q=>document.querySelector(q), app=$('#app'), nav=$('#nav'),menu=$('#menu');
const pages={work:'自主探索',console:'综合控制台',go:'平粮随行',twin:'数字孪生',vision:'三维视觉'};
const picker=$('#choose'),variants=$('#variants'),choices=[...variants.querySelectorAll('button')];
let chosen='standard';
function applyModel(id){
 const item=choices.find(b=>b.dataset.model===id)||choices[0];
 chosen=item.dataset.model;
 for(const b of choices)b.setAttribute('aria-checked',String(b===item));
 picker.querySelector('b').textContent=item.querySelector('b').textContent;
 picker.setAttribute('aria-label','选择自动行驶模型，当前为'+picker.textContent);
 try{localStorage.setItem('r3-driving-model',chosen)}catch{}
 try{activeFrame()?.contentWindow?.Nivra?.choose(chosen)}catch{}
}
try{chosen=localStorage.getItem('r3-driving-model')||chosen}catch{}
applyModel(chosen);
function showChoices(open){
 variants.hidden=!open;picker.setAttribute('aria-expanded',String(open));
 if(open){toggle(false);variants.querySelector('[aria-checked=true]').focus()}
}
picker.onclick=()=>showChoices(variants.hidden);
for(const item of choices)item.onclick=()=>{applyModel(item.dataset.model);showChoices(false);picker.focus()};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.modelSelect'))showChoices(false)});
window.addEventListener('blur',()=>showChoices(false));
document.addEventListener('keydown',e=>{
 if(variants.hidden)return;
 if(e.key==='Escape'||e.key==='Tab'){showChoices(false);picker.focus()}
 else if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();choices[(choices.indexOf(document.activeElement)+(e.key==='ArrowUp'?2:1))%3].focus()
 }
});
function toggle(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
window.addEventListener('blur',()=>toggle(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
let workFrame;
function activeFrame(){return app.querySelector("iframe:not([hidden])")}
function route(){
 const id=location.hash.slice(1),inside=Object.hasOwn(pages,id);
 toggle(false);document.body.classList.toggle('inside',inside);$('#landing').hidden=inside;app.hidden=!inside;
 document.querySelector('.status').hidden=inside&&id!=='work';
 document.body.classList.toggle('working',id==='work');
 for(const a of nav.children){if(a.hash==='#'+(inside?id:'home'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 document.title=(inside?pages[id]:'R3 平粮机器人')+' · 禾境机器人';
 const previous=activeFrame();
 if(previous===workFrame&&workFrame){
  try{workFrame.contentWindow.standbyR()}catch{}
  workFrame.hidden=true;
 }else previous?.remove();
 if(inside){
  if(id==='work'&&workFrame){
   workFrame.hidden=false;
   applyModel(chosen);
   window.scrollTo(0,0);return
  }
  const frame=document.createElement('iframe');if(id==='work')workFrame=frame;frame.title=pages[id];frame.src=id+'.html?v=2.0.0';frame.allowFullscreen=true;
  frame.onload=()=>applyModel(chosen);
  app.appendChild(frame)
 }else {if(document.fullscreenElement)document.exitFullscreen();draw()}
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route);
const expand=$('#expand');
function expandView(){
 if(document.body.requestFullscreen)document.body.requestFullscreen().catch(()=>window.open(activeFrame().src,'_blank','noopener'));
 else window.open(activeFrame().src,'_blank','noopener')
}
expand.onclick=expandView;
if(!document.fullscreenEnabled||matchMedia('(pointer:coarse)').matches){expand.title='单独打开';expand.setAttribute('aria-label',expand.title);expand.onclick=()=>window.open(activeFrame().src,'_blank','noopener');expand.innerHTML='<svg><use href="#up"/></svg>'}
const spin=$('#spin'),image=$('#model'),images=[image];let index=0,drag=null;
function preload(){
 if(images.length>1)return;
 for(let n=1;n<=12;n++)for(const i of new Set([n,24-n])){
  const pic=new Image();images[i]=pic;pic.onload=()=>{if(index===i)image.src=pic.src};pic.src='views/'+i+'.webp'
 }
}
function turn(n){
 preload();index=(n%24+24)%24;spin.setAttribute('aria-valuenow',index*15);
 if(index===0)image.src='views/0.webp';else if(images[index].naturalWidth)image.src=images[index].src
}
spin.onpointerenter=preload;
spin.onpointerdown=e=>{preload();drag={x:e.clientX,n:index};spin.setPointerCapture(e.pointerId)};
spin.onpointermove=e=>{if(drag)turn(drag.n+Math.round((drag.x-e.clientX)*24/spin.clientWidth))};
spin.onpointerup=spin.onpointercancel=spin.onlostpointercapture=()=>drag=null;
$('#prev').onclick=()=>turn(index-1);$('#next').onclick=()=>turn(index+1);$('#reset').onclick=()=>turn(0);
spin.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){turn(e.key==='Home'?0:index+(e.key==='ArrowLeft'?-1:1));e.preventDefault()}};
function draw(){
 if($('#landing').hidden)return;
 for(const el of document.querySelectorAll('.grid canvas')){
  const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio,2);
  el.width=w*d;el.height=h*d;const c=el.getContext('2d');c.scale(w*d/300,h*d/110);c.lineJoin='round';c.lineCap='round';
  function stroke(points,color,width=1){
   c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function disk(x,y,r,t){c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  if(el.id==='stats'){
   for(let i=0;i<13;i++)stroke([[i*25,17],[i*25,110]],'#dce9ff');
   for(let y=18;y<110;y+=23)stroke([[0,y],[300,y]],'#dce9ff');
   for(const k of [1,0]){
    const points=Array.from({length:151},(_,i)=>[i*2,73+15*k-i*.26+10*Math.sin(i*.136+k)+7*Math.cos(i*.226+3*k)-15*Math.exp(-(((i-91)/11)**2))]);
    const color=k?'#11b7ac':'#2060ea';
    stroke(points,color,2.4);const g=c.createLinearGradient(0,30,0,110);g.addColorStop(0,color+'43');g.addColorStop(1,color+'03');c.lineTo(300,110);c.lineTo(0,110);c.fillStyle=g;c.fill();
    const [x,y]=points[114];disk(x,y,9,color+'26');disk(x,y,5,'white');disk(x,y,3.4,color)
   }
  }else if(el.id==='pad'){
   c.translate(150,70);c.scale(1,.77);
   for(const [r,t] of [[80,'#e5efff'],[70,'#c2d9fc'],[68,'white'],[61,'#d6e6fc'],[48,'#eaf3ff'],[36,'#cbdefb']])disk(0,0,r,t);
   for(let i=0;i<4;i++){stroke([[-5,-53],[0,-58],[5,-53]],'#688cc7',2.2);c.rotate(Math.PI/2)}
   stroke([[0,1],[19,-25]],'#779ee1',27);disk(19,-26,30,'#1b50d9');disk(19,-33,30,'white');let g=c.createLinearGradient(17,-60,24,-10);g.addColorStop(0,'#629ffe');g.addColorStop(1,'#1754e8');disk(19,-33,26,g);
   for(let i=0;i<3;i++)stroke([[-131,24-i*14],[-103+i*4,24-i*14]],'#9bbcf3',4);
   disk(110,-19,8,'#17c2b2');disk(133,0,8,'#598ff0')
  }else if(el.id==='paths'){
   const map=(u,v)=>[148+u*125-v*107,8+u*50+v*59];
   for(let k=9;k>=0;k--){c.beginPath();for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){const [x,y]=map(i,j);c.lineTo(x,y+k)}c.fillStyle=k?'#4e82de':'#83b8fd';c.fill()}
   const line=[[.48,.53],[.75,.53],[.75,.36],[.5,.36],[.5,.18],[.24,.18],[.24,.62],[.44,.62],[.44,.81],[.65,.81],[.65,.68]].map(([u,v])=>map(u,v));
   for(let i=0;i<=10;i++){
    stroke([map(0,i/10),map(1,i/10)],'#e9ffff6b');stroke([map(i/10,0),map(i/10,1)],'#e9ffff6b');

   }
   stroke(line,'#eaf9ff',2);stroke(line.slice(0,9),'#104ade',3);const [x,y]=line[8];disk(x,y,22,'#1647db33');disk(x,y,7,'white');disk(x,y,4.8,'#1156e8')
  }else{
   for(let y=0;y<32;y++)for(let x=0;x<52;x++){
    const z=32*Math.exp(-(((x-29)/9)**2+((y-13)/12)**2))+16*Math.sin(x*.16+y*.11)+8*Math.cos(x*.29-y*.05);
    disk(73+x*4.06-y*2.05,32+x*.51+y*1.65-z,1.34,'hsl('+(201-z*1.7)+' 82% '+(47+z*.12)+'%)')
   }
  }
 }
}
window.addEventListener('resize',draw);route();
