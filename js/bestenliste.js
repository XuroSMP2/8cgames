const NAMES={schlange:'🐍 Schlange',blockfall:'🧱 Blockfall',mauer:'💥 Mauerbrecher','2048':'🔢 2048',mine0:'💣 Minenfeld leicht (Sekunden)',mine1:'💣 Minenfeld mittel (Sekunden)',mine2:'💣 Minenfeld schwer (Sekunden)'};
for(const g of Object.values(GAMES))NAMES[g.id]=g.icon+' '+g.name+(g.low?' (kleiner ist besser)':'');
const sel=$('sel'),out=$('out');
async function show(){const v=sel.value;out.innerHTML='Lade …';
 try{if(v.startsWith('elo:')){const g=v.slice(4),d=await api('leaderboard?g='+g);
   out.innerHTML=`<table><tr><th>#</th><th>Name</th><th>Elo</th><th>Partien</th></tr>${d.list.map((e,i)=>`<tr><td>${i+1}</td><td>${esc(e.name)}</td><td>${e.elo}</td><td>${e.n}</td></tr>`).join('')||'<tr><td colspan="4">Noch keine gewerteten Partien</td></tr>'}</table>`}
  else{const d=await api('scores?g='+v);out.innerHTML=`<table><tr><th>#</th><th>Name</th><th>${d.low?'Bestwert':'Rekord'}</th></tr>${d.list.map((e,i)=>`<tr><td>${i+1}</td><td>${esc(e.name)}</td><td>${e.v}</td></tr>`).join('')||'<tr><td colspan="3">Noch keine Einträge</td></tr>'}</table>`}}
 catch(e){out.textContent=e.message}}
(async()=>{let games=[];try{games=(await api('scores')).games}catch(e){out.textContent='Bestenlisten gibt es nur auf der veröffentlichten Seite.';return}
 sel.innerHTML='<optgroup label="Elo (Online)"><option value="elo:chess">♟️ Online-Schach</option><option value="elo:c4">🔴 Online Vier gewinnt</option></optgroup><optgroup label="Einzelspiele">'+games.sort().map(g=>`<option value="${esc(g)}">${esc(NAMES[g]||g)}</option>`).join('')+'</optgroup>';
 const want=new URLSearchParams(location.search).get('g');if(want)sel.value=want;sel.onchange=show;show()})();
