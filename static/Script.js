const $=s=>document.querySelector(s);
const AppStorageKey = '$Stopwatch';
const Eh=$('#h'), Em=$('#m'), Es=$('#sec'), S=$('#S'), rs=$('#reset'), list=$('#Laps');
let Running=false, Base=0, t0=0, raf=0, iv=0, wl=null, Laps=[], Lb=0, MinV=0, MaxV=0, MinEl=null, MaxEl=null, cb=null, cw=null;
const seg={h:'', m:'', s:'', c:''}, p2=n=>n<10?'0'+n:''+n, eLapsed=()=>Base+(Running?Date.now()-t0:0);



function Render(ms){
   const t=Math.floor(ms/10), c=p2(t%10), s=p2(Math.floor(t/100)%60), m=p2(Math.floor(t/6000)%60), h=p2(Math.floor(t/360000));
   if(s!==seg.s){seg.s=s;Es.textContent=s;} if(Running){document.title=h+':'+m+':'+s}
   if(m!==seg.m){seg.m=m;Em.textContent=m} if(h!==seg.h){seg.h=h;Eh.textContent=h}
}

function fmt(ms){
   const t=Math.floor(ms/10), h=Math.floor(t/360000); 
   return (h?h+':':'')+p2(Math.floor(t/6000)%60)+':'+p2(Math.floor(t/100)%60)+'.'+p2(t%100);
}


function frame(){ Render(eLapsed()); raf=requestAnimationFrame(frame) }
function loopOn(){
  cancelAnimationFrame(raf); clearInterval(iv);
  if(document.hidden) iv=setInterval(()=>render(eLapsed()), 1000); else raf=requestAnimationFrame(frame);
}
function loopOff(){ cancelAnimationFrame(raf); clearInterval(iv) }
async function lock(){
   try{
      if ('wakeLock' in navigator && !wl){ wl=await navigator.wakeLock.request('screen'); wl.addEventListener('release', ()=>{wl=null}) }
   }catch(e){}
}
function unlock(){ try{ wl&&wl.release() } catch(e){}; wl=null }
document.addEventListener('visibilitychange',()=>{ if(Running){ loopOn(); if(!document.hidden)lock() } else Render(eLapsed()); });


function setTint(b,t){ b.classList.toggle('go', t==='go'); b.classList.toggle('stop', t==='stop') }

function morph(b, text, tint, fast=true) {
  if(b.textContent===text){ setTint(b, tint); return } if(fast){ b.textContent=text; setTint(b, tint); return }
  clearTimeout(b._t); b.classList.add('x'); setTint(b, tint); b._t=setTimeout(()=>{b.textContent=text; b.classList.remove('x') }, 330);
}


function ui(){
  if(Running){ morph(S,'Stop','stop'); morph(rs,'Lap',''); rs.disabled=false }
  else if(Base>0){ morph(S,'Start','go'); morph(rs,'Reset',''); rs.disabled=false }
  else{ morph(S,'Start','go'); morph(rs,'Reset',''); rs.disabled=true }
}


function start(){ Running=true; t0=Date.now(); loopOn(); lock(); ui(); save() }
function pause(){ Base=eLapsed(); Running=false; loopOff(); Render(Base); unlock(); document.title='StopWatch'; ui(); save() }
function reset(){
  Base=0; Running=false; lapBase=0; Laps=[]; list.innerHTML=''; minEl=maxEl=cb=cw=null;
  Render(0); document.title='StopWatch'; ui(); save();
}


function mark(){
   if(cb!==MinEl){cb&&cb.classList.remove('best'); MinEl.classList.add('best'); cb=MinEl}
   if(cw!==MaxEl){cw&&cw.classList.remove('worst'); MaxEl.classList.add('worst'); cw=MaxEl}
}


function addRow(n, sp, tot) {
   const li=document.createElement('li');
   li.innerHTML='<span>دور '+n.toLocaleString('fa-IR')+'</span><span class="sp">'+fmt(sp)+'</span><span>'+fmt(tot)+'</span>';
   list.insertBefore(li, list.firstChild);
   while(list.children.length>50)list.removeChild(list.lastChild);
   if(!MinEl||sp<MinV){MinV=sp;MinEl=li}; if(!MaxEl||sp>MaxV){MaxV=sp;MaxEl=li}; if(n>=2)mark();
}


function lap(){
   const tot=eLapsed(), sp=tot-lapBase; lapBase=tot; Laps.push([ sp, tot ]); addRow(Laps.length, sp, tot); save();
}


S.addEventListener('click', ()=>Running?pause():start()); rs.addEventListener('click', ()=>Running?lap():reset());
document.addEventListener("keydown", e=>{ if (e.code==='Space') Running?loopOff()+pause():start() })


function save(){ 
   try { localStorage.setItem(AppStorageKey, JSON.stringify({ b:Base, t:t0, r:Running, l:Laps, lb:lapBase })) } catch(e){} 
}


function load(){
   try {
      const d=JSON.parse(localStorage.getItem(AppStorageKey)||'null');
      if (d && typeof d.b==='number' ){
         Base=d.b; t0=d.t||0; Running=!!d.r; lapBase=d.lb||0; Laps=Array.isArray(d.l)?d.l:[]; Laps.forEach((x,i)=>addRow(i+1, x[0], x[1], false));
      }
   } catch (e){}
}



load();   Render(eLapsed());   ui();   if(Running){ loopOn(); lock() }