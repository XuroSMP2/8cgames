import*as R from '../shared/rules.mjs';
const GLYPH={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
let s,color,hist,keys,sel=null,busy=false,over=false,last=null,worker,jobId=0;
const lv=$('lvl'),sd=$('side');lv.value=store.get('botlvl',2);sd.value=store.get('botside','w');
function newGame(){store.set('botlvl',+lv.value);store.set('botside',sd.value);jobId++;busy=false;
 color=sd.value=='r'?(Math.random()<.5?'w':'b'):sd.value;s=R.parse(R.START);hist=[];keys=[R.key(s)];sel=null;over=false;last=null;$('acts').innerHTML='';render();if(s.t!=color)bot()}
function render(){
 const lg=!busy&&!over&&s.t==color?R.legal(s):[],targets=sel!==null?lg.filter(m=>m.from==sel):[],chk=R.inCheck(s)?s.b.indexOf(s.t=='w'?'K':'k'):-1,flip=color=='b';
 const bd=document.createElement('div');bd.className='board';
 for(let k=0;k<64;k++){const i=flip?63-k:k,d=document.createElement('div');d.className='sq '+(((i>>3)+(i&7))%2?'dk':'lt');
  if(last&&(i==last[0]||i==last[1]))d.classList.add('last');if(i==sel)d.classList.add('sel');if(i==chk)d.classList.add('chk');
  const p=s.b[i];if(p){const sp=document.createElement('span');sp.textContent=GLYPH[p.toLowerCase()]+'︎';sp.className=p===p.toUpperCase()?'pw':'pb';d.appendChild(sp)}
  if(targets.some(m=>m.to==i))d.classList.add(p?'cap':'tgt');
  d.onclick=()=>click(i,lg);bd.appendChild(d)}
 $('bd').replaceChildren(bd);
 $('msg').textContent=over?'':busy?'Bot überlegt …':s.t==color?(R.inCheck(s)?'Schach! Du bist dran.':'Du bist dran.'):'';
 stat([['Stufe',lv.options[lv.selectedIndex].text.split(' · ')[1]],['Siege',store.get('botwins',0)]]);$('undo').disabled=busy||hist.length<(color=='w'?1:2)}
function click(i,lg){if(over||busy||s.t!=color)return;
 if(sel!==null){const ms=lg.filter(m=>m.from==sel&&m.to==i);if(ms.length){if(ms[0].promo)return promote(ms);return play(ms[0])}}
 sel=lg.some(m=>m.from==i)&&i!=sel?i:null;render()}
function promote(ms){const acts=$('acts');acts.innerHTML='<span>Umwandeln in:&nbsp;</span>';
 for(const m of ms){const b=document.createElement('button');b.textContent=GLYPH[m.promo]+'︎';b.style.fontSize='28px';b.onclick=()=>{acts.innerHTML='';play(m)};acts.appendChild(b)}}
function play(m){hist.push({s,last});const cap=!!s.b[m.to];s=R.apply(s,m);keys.push(R.key(s));last=[m.from,m.to];sel=null;sfx(cap?'bad':'move');if(!check())bot();else render()}
function check(){const st=R.status(s,keys);if(st.over){over=true;render();const w=st.result=='1-0'?'w':st.result=='0-1'?'b':null;
  const txt=w?(w==color?'Du hast gewonnen! 🎉 ('+st.reason+')':'Der Bot hat gewonnen ('+st.reason+')'):'Unentschieden ('+st.reason+')';
  if(w==color)store.set('botwins',store.get('botwins',0)+1);sfx(w==color?'win':'bad');$('msg').textContent=txt;overlayMsg(txt);return true}return false}
function overlayMsg(t){const a=$('acts');a.innerHTML=`<b style="font-size:1.2rem;margin-right:10px">${t}</b>`;const b=document.createElement('button');b.className='primary';b.textContent='Nochmal';b.onclick=newGame;a.appendChild(b)}
function bot(){busy=true;render();const id=++jobId;if(!worker){worker=new Worker('js/schachbot-worker.js',{type:'module'});}
 worker.onmessage=e=>{if(e.data.id!=jobId)return;busy=false;const m=e.data.move;if(!m){check();return}hist.push({s,last});const cap=!!s.b[m.to];s=R.apply(s,m);keys.push(R.key(s));last=[m.from,m.to];sfx(cap?'bad':'move');if(!check())render()};
 worker.onerror=e=>{busy=false;$('msg').textContent='Der Bot konnte nicht starten: '+e.message;render()};
 const t0=performance.now();setTimeout(()=>worker.postMessage({id,fen:R.toFen(s),level:+lv.value,seen:keys}),300)}
$('new').onclick=newGame;
$('undo').onclick=()=>{if(busy||!hist.length)return;jobId++;let n=s.t==color?2:1;if(over)n=hist.length&&s.t==color?2:1;while(n-->0&&hist.length){({s,last}=hist.pop());keys.pop()}
 // Nach Zurück ist der Mensch dran
 while(s.t!=color&&hist.length){({s,last}=hist.pop());keys.pop()}over=false;sel=null;$('acts').innerHTML='';render()};
lv.onchange=sd.onchange=()=>{};
newGame();
