// Verzeichnis und Grundgerüst für alle Spiele
const GAMES={};
function game(id,icon,name,cat,hint,init,opt={}){GAMES[id]={id,icon,name,cat,hint,init,...opt}}
function boot(G){
 let ac=null,timers=[];
 const stage=$('stage'),bar=$('bar'),padEl=$('pad');
 function start(){if(ac)ac.abort();ac=new AbortController();const signal=ac.signal;timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers=[];
  stage.innerHTML='';bar.innerHTML='';padEl.innerHTML='';$('info').innerHTML='';
  let finished=false;
  const live=()=>!signal.aborted&&!finished&&!stage.querySelector('.overlay:not([hidden])');
  const api={live,stage,held:{},
   on(t,type,fn){t.addEventListener(type,e=>{if(live())fn(e)},{signal})},
   key(fn){addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key.startsWith('Arrow')||e.key==' ')e.preventDefault();if(live())fn(e.key,e)},{signal})},
   later(fn,ms){timers.push(setTimeout(()=>{if(!signal.aborted)fn()},ms))},
   every(fn,ms){timers.push(setInterval(()=>{if(live())fn()},ms))},
   el(tag='div',css='',html=''){const e=document.createElement(tag);e.style.cssText=css;e.innerHTML=html;stage.appendChild(e);return e},
   btn(label,fn,box=bar){const b=document.createElement('button');b.textContent=label;b.onclick=e=>{if(live())fn(e,b)};box.appendChild(b);return b},
   grid(cols,rows,{size=44,gap=3,click,right}={}){const s=Math.min(size,Math.floor((Math.min(innerWidth,700)-44)/cols)-gap);
    const box=api.el('div',`display:grid;grid-template-columns:repeat(${cols},${s}px);gap:${gap}px;justify-content:center;margin:0 auto;padding:4px`);
    return Array.from({length:cols*rows},(_,i)=>{const b=document.createElement('button');b.className='cell';b.style.cssText=`width:${s}px;height:${s}px;font-size:${Math.round(s*.5)}px`;
     b.onclick=()=>{if(live()&&click)click(i)};b.oncontextmenu=e=>{e.preventDefault();if(live()&&right)right(i)};box.appendChild(b);return b})},
   canvas(w,h){const c=api.el('canvas');c.width=w;c.height=h;
    const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left-2)*w/(r.width-4),(e.clientY-r.top-2)*h/(r.height-4)]};
    return{c,g:c.getContext('2d'),pos,tap(fn){api.on(c,'pointerdown',e=>fn(...pos(e)))},move(fn){api.on(c,'pointermove',e=>fn(...pos(e)))}}},
   // 60 Schritte pro Sekunde, P pausiert
   loop(update,draw){let last=performance.now(),acc=0;
    const pause=()=>{if(!finished&&live())overlay('Pause','','Weiter')};
    api.key(k=>{if(k=='p')pause()});api.btn('⏸ Pause',pause);
    addEventListener('keydown',e=>api.held[e.key]=true,{signal});addEventListener('keyup',e=>api.held[e.key]=false,{signal});
    (function f(t){if(signal.aborted)return;acc+=Math.min(100,Math.max(0,t-last));last=t;while(acc>=1000/60){if(live())update();acc-=1000/60}draw();requestAnimationFrame(f)})(last)},
   hold(label,key){const b=document.createElement('button');b.textContent=label;const set=v=>e=>{e.preventDefault();api.held[key]=v};b.onpointerdown=set(true);b.onpointerup=b.onpointerleave=b.onpointercancel=set(false);b.oncontextmenu=e=>e.preventDefault();padEl.appendChild(b)},
   tapkey(label,fn){api.btn(label,fn,padEl)},
   stat,
   best(v){return best(G.id,v,G.low)},
   end(title,text='',delay=600){if(finished)return;finished=true;api.later(()=>overlay(title,text,'Nochmal',start),delay)},
   win(text,delay){sfx('win');api.end('Gewonnen!',text,delay)},
   lose(text,delay){sfx('bad');api.end('Verloren',text,delay)},
   swipe(el,fn){let s;api.on(el,'pointerdown',e=>s=[e.clientX,e.clientY]);api.on(window,'pointerup',e=>{if(!s)return;const x=e.clientX-s[0],y=e.clientY-s[1];s=null;if(Math.max(Math.abs(x),Math.abs(y))>24)fn(Math.abs(x)>Math.abs(y)?(x<0?'L':'R'):(y<0?'U':'D'))})},
  };
  G.init(api);
 }
 $('restart').onclick=()=>start();start();
}
const rand=n=>Math.random()*n|0;
const pick=a=>a[rand(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
