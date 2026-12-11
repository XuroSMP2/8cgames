// Gemeinsame Funktionen für alle Spiele
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem('8c_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{localStorage.setItem('8c_'+k,JSON.stringify(v));return true}catch(e){return false}}};
let muted=store.get('muted',false),actx;
function sfx(type){if(muted)return;try{actx=actx||new AudioContext();actx.resume();
 const notes={move:[220],good:[520,780],bad:[180,110],win:[523,659,784,1046],hit:[330]}[type];
 notes.forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.08;
  o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.04,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);
  o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.1)})}catch(e){}}
const mute=$('mute');
if(mute){const show=()=>mute.textContent=muted?'🔇':'🔊';show();mute.onclick=()=>{muted=!muted;store.set('muted',muted);show();mute.blur()}}
// Buttons behalten keinen Fokus, damit die Leertaste sie nicht erneut auslöst
addEventListener('click',e=>{const b=e.target.closest('button,select');if(b&&b.tagName=='BUTTON')b.blur()});
function stat(list){const h=list.map(([k,v])=>`<span class="chip">${k}<b>${v}</b></span>`).join('');const el=$('info');if(el.innerHTML!=h)el.innerHTML=h}
function best(key,val,low){let b=store.get(key,null);if(val!==undefined&&(b===null||(low?val<b:val>b))){b=val;store.set(key,b)}return b===null?(low?'–':0):b}
function overlay(title,text,label,fn){let o=document.querySelector('.overlay');if(!o){o=document.createElement('div');o.className='overlay';document.querySelector('.stage').appendChild(o)}
 o.innerHTML=`<h2>${title}</h2><p>${text}</p>`;const b=document.createElement('button');b.className='primary';b.textContent=label;b.onclick=()=>{o.hidden=true;fn&&fn()};o.appendChild(b);o.hidden=false}
const hide=()=>{const o=document.querySelector('.overlay');if(o)o.hidden=true};
// Touch-Tasten: [Beschriftung, Aktion, wiederholen?]
function pad(list){const box=$('pad');list.forEach(([label,fn,rep])=>{const b=document.createElement('button');b.textContent=label;let t,i;
 const stop=()=>{clearTimeout(t);clearInterval(i)};
 b.onpointerdown=e=>{e.preventDefault();stop();fn();if(rep)t=setTimeout(()=>i=setInterval(fn,60),220)};
 b.onpointerup=b.onpointerleave=b.onpointercancel=stop;box.appendChild(b)})}
function swipe(el,fn){let s;el.addEventListener('pointerdown',e=>s=[e.clientX,e.clientY]);
 addEventListener('pointerup',e=>{if(!s)return;const x=e.clientX-s[0],y=e.clientY-s[1];s=null;if(Math.max(Math.abs(x),Math.abs(y))>24)fn(Math.abs(x)>Math.abs(y)?(x<0?'L':'R'):(y<0?'U':'D'))})}
// Feste 60 Schritte pro Sekunde, unabhängig von der Bildschirmfrequenz
function run(update,draw){let last=performance.now(),acc=0;(function f(t){acc+=Math.min(100,t-last);last=t;while(acc>=1000/60){update();acc-=1000/60}draw();requestAnimationFrame(f)})(last)}
