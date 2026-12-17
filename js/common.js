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
function best(key,val,low){let b=store.get(key,null);if(val!==undefined&&(b===null||(low?val<b:val>b))){b=val;store.set(key,b);queueScore(key,val)}return b===null?(low?'–':0):b}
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

// Angemeldete Spieler schicken Rekorde an die globale Bestenliste (verzögert, damit nicht jeder Punkt einzeln gesendet wird)
const pendingScores={};let scoreTimer;
function queueScore(k,v){if(!(v>0))return;let t=null;try{t=localStorage.getItem('8c_token')}catch(e){}if(!t)return;pendingScores[k]=v;clearTimeout(scoreTimer);scoreTimer=setTimeout(flushScores,4000)}
function flushScores(){let t;try{t=localStorage.getItem('8c_token')}catch(e){return}if(!t)return;
 for(const k in pendingScores){fetch('/api/score',{method:'POST',keepalive:true,headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify({g:k,v:pendingScores[k]})}).catch(()=>{});delete pendingScores[k]}}
addEventListener('pagehide',flushScores);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushScores()});
// Farbthemen
const THEMES=[['Marmor',{'--bg':'#f4eeee','--card':'#fffffff0','--line':'#dcc79a','--text':'#3b2f36','--dim':'#7d6c74','--accent':'#b98a2c','--glow':'#fff'}],['Mitternacht',{}],['Wald',{'--bg':'#0c1a14','--card':'#14291f','--line':'#244a37','--accent':'#6ee79a','--glow':'#1f5a3d'}],['Abendrot',{'--bg':'#1c0f1a','--card':'#2c1626','--line':'#55284a','--accent':'#ff8fb0','--glow':'#5a2450'}],['Ozean',{'--bg':'#0a1624','--card':'#112338','--line':'#1f4166','--accent':'#5ac8fa','--glow':'#1b4a78'}]];
function applyTheme(i){const r=document.documentElement.style,t=THEMES[i]||THEMES[0];for(const k of['--bg','--card','--line','--text','--dim','--accent','--glow'])r.removeProperty(k);for(const k in t[1])r.setProperty(k,t[1][k]);document.documentElement.classList.toggle('marble',t[0]=='Marmor')}
applyTheme(store.get('theme',0));
const themeBtn=$('theme');if(themeBtn){const lab=()=>themeBtn.textContent='🎨 '+THEMES[store.get('theme',0)][0];lab();themeBtn.onclick=()=>{const n=(store.get('theme',0)+1)%THEMES.length;store.set('theme',n);applyTheme(n);lab()}}
if('serviceWorker' in navigator&&(location.protocol=='https:'||location.hostname=='localhost'))navigator.serviceWorker.register('/sw.js').catch(()=>{});

// ---------- Blitze im Hintergrund (nur Seiten mit <body class="epic">) ----------
function buildStorm(){
 const NS='http://www.w3.org/2000/svg',wrap=document.createElement('div');wrap.className='storm';wrap.setAttribute('aria-hidden','true');
 const r=(a,b)=>a+Math.random()*(b-a);
 const path=()=>{let x=60,y=0,d=`M${x} 0`,branch='';while(y<600){y+=r(28,62);x=Math.max(12,Math.min(108,x+r(-30,30)));d+=`L${x.toFixed(1)} ${y.toFixed(1)}`;
   if(Math.random()<.22){let bx=x,by=y,k=`M${bx.toFixed(1)} ${by.toFixed(1)}`;for(let i=0;i<3;i++){bx=Math.max(4,Math.min(116,bx+r(-26,26)));by+=r(18,36);k+=`L${bx.toFixed(1)} ${by.toFixed(1)}`}branch+=k}}
  return d+branch};
 const n=innerWidth<600?4:8;
 for(let i=0;i<n;i++){const s=document.createElementNS(NS,'svg');s.setAttribute('class','bolt');s.setAttribute('viewBox','0 0 120 600');s.setAttribute('preserveAspectRatio','none');
  const left=i%2==0,small=innerWidth<600,off=r(-2,small?3:16);s.style.cssText=`${left?'left':'right'}:${off}%;top:${r(-4,40)}vh;height:${r(34,62)}vh;width:${small?r(36,56):r(60,100)}px;--dur:${r(5,11).toFixed(1)}s;animation-delay:${(-r(0,9)).toFixed(1)}s`;
  const g=document.createElementNS(NS,'path'),w=document.createElementNS(NS,'path');g.setAttribute('class','g');w.setAttribute('class','w');
  const draw=()=>{const d=path();g.setAttribute('d',d);w.setAttribute('d',d)};draw();s.addEventListener('animationiteration',draw);
  s.append(g,w);wrap.appendChild(s)}
 for(let i=0;i<(innerWidth<600?8:16);i++){const k=document.createElement('i');k.className='spark';k.style.cssText=`left:${r(2,98).toFixed(1)}%;top:${r(2,96).toFixed(1)}%;--s:${r(9,20).toFixed(0)}px;--t:${r(4,9).toFixed(1)}s;--d:${(-r(0,9)).toFixed(1)}s`;wrap.appendChild(k)}
 document.body.prepend(wrap)}
if(document.body&&document.body.classList.contains('epic'))buildStorm();
