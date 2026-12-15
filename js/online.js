import * as R from '../shared/rules.mjs';
const P=new URLSearchParams(location.search),G=P.get('g')=='c4'?'c4':'chess';
const NAMES={chess:'♟️ Online-Schach',c4:'🔴 Online Vier gewinnt'};
$('title').textContent=NAMES[G];document.title=NAMES[G]+' · 8cgames';
const app=$('app');let timer,clockTimer,gm,me,color,sel=null,busy=false,recv=0,shownVer=-1,ply=null,opened=false;
const GLYPH={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const fmt=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const stop=()=>{clearInterval(timer);clearInterval(clockTimer)};

async function start(){stop();gm=null;sel=null;ply=null;opened=false;
 const id=new URLSearchParams(location.search).get('id');
 try{me=await api('me')}catch(e){me=null;if(!e.status){app.innerHTML='<div class="panel">Online-Spiele laufen nur auf der veröffentlichten Seite, nicht aus einer lokalen Datei.</div>';return}}
 if(id)return watch(id);
 if(!me){app.innerHTML=`<div class="panel"><h2>Mitspielen</h2><p>Für Online-Partien brauchst du ein Konto. Es ist kostenlos, ohne E-Mail und in 10 Sekunden erstellt.</p><a href="konto.html?neu=1&back=online.html?g=${G}"><button class="primary">✨ Konto erstellen</button></a> <a href="konto.html?back=online.html?g=${G}"><button>Ich habe schon eins</button></a></div>`;return}
 lobby()}

async function lobby(){
 const r=me.r[G];let board=[];try{board=(await api('leaderboard?g='+G)).list}catch(e){}
 app.innerHTML=`<div class="panel"><p>Angemeldet als <b>${esc(me.name)}</b> · Elo <b>${r.elo}</b> · ${r.n} Partien (${r.w} S / ${r.d} R / ${r.l} N)</p>
 ${me.active?.[G]?`<button class="primary" id="resume">▶ Laufende Partie fortsetzen</button>`:`<button class="primary" id="find">⚔️ Gegner suchen</button>`}
 <p style="color:var(--dim);font-size:.9rem">${G=='chess'?'10 Minuten pro Spieler':'5 Minuten pro Spieler'} · Gegner mit ähnlicher Elo · gewertet</p>
 <p><a href="online.html?g=${G=='chess'?'c4':'chess'}">${G=='chess'?'🔴 Zu Vier gewinnt':'♟️ Zu Schach'}</a> · <a href="konto.html">Konto</a></p></div>
 <div class="panel"><h3>🏆 Bestenliste</h3><table><tr><th>#</th><th>Name</th><th>Elo</th><th>Partien</th></tr>${board.map((u,i)=>`<tr><td>${i+1}</td><td>${esc(u.name)}</td><td>${u.elo}</td><td>${u.n}</td></tr>`).join('')||'<tr><td colspan="4">Noch keine gewerteten Partien</td></tr>'}</table></div>`;
 if(me.active?.[G])$('resume').onclick=()=>open(me.active[G]);else $('find').onclick=search}
function open(id){history.pushState(null,'',`?g=${G}&id=${id}`);start()}
async function search(){
 app.innerHTML=`<div class="panel"><h2>Suche Gegner …</h2><p id="w">Einen Moment</p><button id="c">Abbrechen</button></div>`;const t0=Date.now();let first=true;
 const poll=async()=>{try{const r=await api(first?'queue':'queue?g='+G,first?{method:'POST',body:{g:G}}:{});first=false;if(r.status=='matched'){stop();return open(r.id)}
  $('w').textContent=`Wartezeit ${Math.round((Date.now()-t0)/1000)} s · ${r.n} Spieler in der Warteschlange`}catch(e){const w=$('w');if(w)w.textContent=e.message}};
 await poll();timer=setInterval(poll,2000);
 $('c').onclick=async()=>{stop();await api('queue?g='+G,{method:'DELETE'}).catch(()=>{});start()}}

async function watch(id){
 try{gm=await api('game/'+id);recv=Date.now()}catch(e){app.innerHTML=`<div class="panel err">${esc(e.message)}</div>`;return}
 if(gm.g!=G){location.replace(`online.html?g=${gm.g}&id=${id}`);return}
 color=me?(gm.w==me.name?'w':gm.b==me.name?'b':null):null;shownVer=-1;
 app.innerHTML=`<div id="top"></div><div id="bd"></div><div id="bot"></div><div id="msg" class="panel" style="max-width:480px;text-align:center"></div><div class="bar" id="acts"></div><div class="moves" id="mv"></div>`;
 render();
 timer=setInterval(async()=>{if(busy||document.hidden&&gm.status!='active')return;try{const n=await api('game/'+id);if(!busy){const grew=n.moves.length>gm.moves.length;gm=n;recv=Date.now();if(grew)sfx('move');render();if(gm.status=='done'&&(!color||gm.next)){clearInterval(timer);clearInterval(clockTimer)}}}catch(e){}},1000);
 clockTimer=setInterval(clocks,250)}

const pl=(c)=>({name:c=='w'?gm.w:gm.b,elo:c=='w'?gm.wElo:gm.bElo});
const labels=()=>G=='chess'?{w:'⚪',b:'⚫'}:{w:'🔴',b:'🟡'};
function playerRow(c){const p=pl(c);return`<div class="player" id="pl-${c}"><span>${labels()[c]} <b>${esc(p.name)}</b> <small>(${p.elo})${me&&p.name==me.name?' · du':''}</small></span><span class="clock" id="ck-${c}"></span></div>`}
function clocks(){if(!gm)return;for(const c of['w','b']){const el=$('ck-'+c);if(!el)continue;let l=gm.left[c];if(gm.status=='active'&&gm.turn==c)l-=Date.now()-recv;el.textContent=fmt(Math.max(0,l));el.style.color=l<30000&&gm.status=='active'?'#ff8a8a':''}
 if(gm.status=='active'&&gm.left[gm.turn]-(Date.now()-recv)<-1500&&!busy)refresh()}
async function refresh(){try{gm=await api('game/'+gm.id);recv=Date.now();render()}catch(e){}}

function render(){
 const bottom=color||'w',top=bottom=='w'?'b':'w';
 $('top').innerHTML=playerRow(top);$('bot').innerHTML=playerRow(bottom);
 $('pl-'+gm.turn)?.classList.toggle('turn',gm.status=='active');
 G=='chess'?drawChess(bottom):drawC4();
 const mine=gm.status=='active'&&color==gm.turn;
 let msg='';
 if(gm.status=='done'){const r=gm.result,res=r=='1-0'?`${labels().w} ${esc(gm.w)} gewinnt`:r=='0-1'?`${labels().b} ${esc(gm.b)} gewinnt`:r=='*'?'Partie abgebrochen':'Remis';
  msg=`<b>${res}</b><br>${esc(gm.reason)}`;if(gm.elo)msg+=`<br>Elo: ${gm.w==me?.name?`${gm.elo.w>=0?'+':''}${gm.elo.w} → ${gm.elo.wNew}`:gm.b==me?.name?`${gm.elo.b>=0?'+':''}${gm.elo.b} → ${gm.elo.bNew}`:`${gm.elo.w>=0?'+':''}${gm.elo.w} / ${gm.elo.b>=0?'+':''}${gm.elo.b}`}`
  if(shownVer!=gm.ver&&color){const won=(gm.result=='1-0'&&color=='w')||(gm.result=='0-1'&&color=='b');sfx(gm.result=='*'?'move':won?'win':gm.result=='1/2-1/2'?'move':'bad')}}
 else msg=!color?'Du schaust zu.':mine?'<b>Du bist am Zug</b>':'Gegner denkt …';
 if(gm.status=='active'&&gm.drawOffer&&gm.drawOffer!=color&&color)msg+='<br>Remis angeboten';
 $('msg').innerHTML=msg;
 const acts=$('acts');acts.innerHTML='';
 const B=(t,f,cls)=>{const b=document.createElement('button');b.textContent=t;if(cls)b.className=cls;b.onclick=f;acts.appendChild(b)};
 if(gm.status=='active'&&color){
  if(gm.drawOffer&&gm.drawOffer!=color){B('Remis annehmen',()=>act('draw',{action:'accept'}),'primary');B('Ablehnen',()=>act('draw',{action:'decline'}))}
  else if(gm.drawOffer==color)B('Angebot zurückziehen',()=>act('draw',{action:'decline'}));else B('Remis anbieten',()=>act('draw',{action:'offer'}));
  B('🏳️ Aufgeben',()=>{if(confirm('Wirklich aufgeben?'))act('resign',{})})}
 if(gm.status=='done'){
  if(G=='chess'&&gm.moves.length){const n=gm.moves.length,cur=ply??n,go=v=>()=>{ply=v>=n?null:Math.max(0,v);render()};
   B('⏮',go(0));B('◀',go(cur-1));B('▶',go(cur+1));B('⏭',go(n))}
  if(color&&gm.result!='*'){const other=color=='w'?'b':'w';
   if(gm.next){if(!opened){opened=true;setTimeout(()=>open(gm.next),600)}B('Revanche startet …',()=>{},'primary')}
   else if(gm.rm?.[color])B('Revanche angeboten …',()=>{},'primary');
   else B(gm.rm?.[other]?'Revanche annehmen':'🔁 Revanche',()=>act('rematch',{}),'primary')}
  B('Neue Partie',()=>{history.pushState(null,'',`?g=${G}`);start()})}
 if(G=='chess'){let t='';for(let i=0;i<gm.moves.length;i+=2)t+=`${i/2+1}. ${gm.moves[i].slice(0,2)}–${gm.moves[i].slice(2)} ${gm.moves[i+1]?gm.moves[i+1].slice(0,2)+'–'+gm.moves[i+1].slice(2):''}  `;$('mv').textContent=t}else $('mv').textContent='';
 shownVer=gm.ver;clocks()}
async function act(what,body){busy=true;try{gm=await api(`game/${gm.id}/${what}`,{method:'POST',body});recv=Date.now()}catch(e){alert(e.message)}busy=false;sel=null;render()}

// ---- Schach ----
function posAt(n){let s=R.parse(R.START);for(let i=0;i<n;i++){const u=gm.moves[i];s=R.apply(s,R.legal(s).find(m=>R.uci(m)==u))}return s}
function drawChess(bottom){
 const n=gm.status=='done'&&ply!==null?ply:gm.moves.length,s=n==gm.moves.length?R.parse(gm.fen):posAt(n),flip=bottom=='b',mine=gm.status=='active'&&color==gm.turn,lg=mine?R.legal(s):[],targets=sel!==null?lg.filter(m=>m.from==sel):[];
 const last=gm.moves[n-1],lf=last?R.sq(last.slice(0,2)):-1,lt=last?R.sq(last.slice(2,4)):-1,chk=R.inCheck(s)?s.b.indexOf(s.t=='w'?'K':'k'):-1;
 const bd=document.createElement('div');bd.className='board';
 for(let k=0;k<64;k++){const i=flip?63-k:k,d=document.createElement('div');d.className='sq '+(((i>>3)+(i&7))%2?'dk':'lt');
  if(i==lf||i==lt)d.classList.add('last');if(i==sel)d.classList.add('sel');if(i==chk)d.classList.add('chk');
  const p=s.b[i];if(p){const sp=document.createElement('span');sp.textContent=GLYPH[p.toLowerCase()]+'︎';sp.className=p===p.toUpperCase()?'pw':'pb';d.appendChild(sp)}
  if(targets.some(m=>m.to==i))d.classList.add(p?'cap':'tgt');
  d.onclick=()=>click(i,s,lg);bd.appendChild(d)}
 $('bd').replaceChildren(bd)}
function click(i,s,lg){if(!(gm.status=='active'&&color==gm.turn)||busy)return;
 if(sel!==null){const ms=lg.filter(m=>m.from==sel&&m.to==i);
  if(ms.length){if(ms[0].promo)return promote(ms);return send(ms[0],s)}}
 sel=lg.some(m=>m.from==i)&&i!=sel?i:null;render()}
function promote(ms){const acts=$('acts');acts.innerHTML='<span>Umwandeln in:&nbsp;</span>';const s=R.parse(gm.fen);
 for(const m of ms){const b=document.createElement('button');b.textContent=GLYPH[m.promo]+'︎';b.style.fontSize='28px';b.onclick=()=>send(m,s);acts.appendChild(b)}}
async function send(m,s){const u=R.uci(m);busy=true;const n=R.apply(s,m);const keep=gm;
 gm={...gm,fen:R.toFen(n),turn:n.t,moves:[...gm.moves,u]};sel=null;sfx('move');render();
 try{gm=await api(`game/${gm.id}/move`,{method:'POST',body:{move:u}});recv=Date.now()}catch(e){alert(e.message);gm=keep;try{gm=await api('game/'+keep.id);recv=Date.now()}catch(_){}}
 busy=false;render()}

// ---- Vier gewinnt ----
function drawC4(){const st=R.c4status(gm.board),bd=document.createElement('div');bd.className='c4';
 for(let i=0;i<42;i++){const d=document.createElement('div'),v=gm.board[i];if(v!='.')d.classList.add(v);if(st.line?.includes(i))d.classList.add('win');
  d.onclick=async()=>{if(!(gm.status=='active'&&color==gm.turn)||busy)return;const col=i%7,nb=R.c4drop(gm.board,col,color);if(!nb)return;
   busy=true;const keep=gm;gm={...gm,board:nb,turn:color=='w'?'b':'w',moves:[...gm.moves,col]};sfx('move');render();
   try{gm=await api(`game/${gm.id}/move`,{method:'POST',body:{col}});recv=Date.now()}catch(e){alert(e.message);gm=keep}busy=false;render()};
  bd.appendChild(d)}
 $('bd').replaceChildren(bd)}
addEventListener('popstate',start);
start();
