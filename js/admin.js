const app=document.getElementById('app');let tab='users';
async function start(){
 let me;try{me=await api('me')}catch(e){if(e.status&&e.status!=401&&e.status!=403)return app.innerHTML=`<div class="panel err">${esc(e.message)}</div>`;
  app.innerHTML=`<div class="panel"><h2>Admin-Anmeldung</h2><form id="f"><input id="n" placeholder="Name" autocomplete="username"><input id="p" type="password" placeholder="Passwort" autocomplete="current-password"><div class="err" id="e"></div><button class="primary">Anmelden</button></form></div>`;
  f.onsubmit=async ev=>{ev.preventDefault();try{setToken((await api('login',{method:'POST',body:{name:n.value.trim(),password:p.value}})).token);start()}catch(x){e.textContent=x.message}};return}
 if(me.role!='admin'){app.innerHTML='<div class="panel err">Dieses Konto ist kein Admin.</div><button onclick="setToken(null);start()">Abmelden</button>';return}
 app.innerHTML=`<div class="bar"><button data-t="users">👥 Nutzer</button><button data-t="games">♟️ Partien</button><button data-t="scores">🏆 Bestenlisten</button><button data-t="set">🔧 Einstellungen</button><button id="out">Abmelden (${esc(me.name)})</button></div><div id="body" class="panel wide" style="max-width:960px"></div>`;
 app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});out.onclick=()=>{setToken(null);start()};draw(me)}
async function draw(me){const box=document.getElementById('body');app.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==tab));
 try{if(tab=='users')await users(box,me);else if(tab=='games')await games(box);else if(tab=='scores')await scoresTab(box);else await settingsTab(box)}catch(e){box.innerHTML=`<p class="err">${esc(e.message)}</p>`}}
let myName;
async function users(box){myName=myName||(await api('me')).name;const{users}=await api('admin/users');
 box.innerHTML=`<h3>Nutzer (${users.length})</h3><form id="nf" style="display:flex;gap:6px;flex-wrap:wrap"><input id="nn" placeholder="Name" style="flex:1;min-width:110px"><input id="np" placeholder="Passwort" style="flex:1;min-width:110px"><select id="nr" style="width:auto"><option value="user">Nutzer</option><option value="admin">Admin</option></select><button class="primary">Konto anlegen</button></form><div class="err" id="ne"></div>
 <table><tr><th>Name</th><th>Rolle</th><th>Elo ♟️</th><th>Elo 🔴</th><th>Status</th><th>Zuletzt</th><th></th></tr>${users.map(u=>`<tr><td>${esc(u.name)}</td><td>${u.role}</td><td>${u.r.chess.elo} (${u.r.chess.n})</td><td>${u.r.c4.elo} (${u.r.c4.n})</td><td>${u.banned?'🚫 gesperrt':'aktiv'}</td><td>${u.lastSeen?new Date(u.lastSeen).toLocaleDateString('de'):'–'}</td>
 <td style="white-space:nowrap">${u.name==myName?'(du)':`<button data-a="role" data-n="${esc(u.name)}" data-v="${u.role}">${u.role=='admin'?'zu Nutzer':'zu Admin'}</button><button data-a="ban" data-n="${esc(u.name)}" data-v="${u.banned}">${u.banned?'entsperren':'sperren'}</button><button data-a="pw" data-n="${esc(u.name)}">Passwort</button><button data-a="elo" data-n="${esc(u.name)}">Elo</button><button data-a="del" data-n="${esc(u.name)}">löschen</button>`}</td></tr>`).join('')}</table>`;
 nf.onsubmit=async ev=>{ev.preventDefault();try{await api('admin/users',{method:'POST',body:{name:nn.value.trim(),password:np.value,role:nr.value}});users_()}catch(x){ne.textContent=x.message}};
 box.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{const n=b.dataset.n,P='admin/users/'+encodeURIComponent(n);try{
  if(b.dataset.a=='role')await api(P,{method:'PATCH',body:{role:b.dataset.v=='admin'?'user':'admin'}});
  if(b.dataset.a=='ban')await api(P,{method:'PATCH',body:{banned:b.dataset.v!='true'}});
  if(b.dataset.a=='pw'){const v=prompt('Neues Passwort für '+n+' (min. 6 Zeichen):');if(!v)return;await api(P,{method:'PATCH',body:{password:v}})}
  if(b.dataset.a=='elo'){const v=prompt('Neue Schach-Elo für '+n+':');if(!v)return;await api(P,{method:'PATCH',body:{elo:{chess:+v}}})}
  if(b.dataset.a=='del'){if(!confirm(n+' wirklich löschen?'))return;await api(P,{method:'DELETE'})}
  users_()}catch(x){alert(x.message)}})}
const users_=()=>draw();
async function games(box){const{games}=await api('admin/games');
 box.innerHTML=`<h3>Letzte Partien</h3><table><tr><th>Spiel</th><th>Weiß/Rot</th><th>Schwarz/Gelb</th><th>Züge</th><th>Stand</th><th></th></tr>${games.map(g=>`<tr><td>${g.g=='chess'?'♟️':'🔴'}</td><td>${esc(g.w)} (${g.wElo})</td><td>${esc(g.b)} (${g.bElo})</td><td>${g.moves.length}</td><td>${g.status=='active'?'läuft':esc(g.result+' · '+g.reason)}</td><td>${g.status=='active'?`<button data-id="${g.id}">abbrechen</button>`:''}</td></tr>`).join('')||'<tr><td colspan="6">Noch keine Partien</td></tr>'}</table>`;
 box.querySelectorAll('[data-id]').forEach(b=>b.onclick=async()=>{if(confirm('Partie ohne Wertung abbrechen?')){await api(`admin/games/${b.dataset.id}/abort`,{method:'POST'});draw()}})}
async function scoresTab(box){const{games}=await api('admin/scores');
 box.innerHTML=`<h3>Einzelspieler-Bestenlisten</h3><select id="sg">${games.map(g=>`<option>${esc(g)}</option>`).join('')}</select><div id="sl">Noch keine Einträge</div>`;
 const load=async()=>{if(!sg.value)return;const d=await api('scores?g='+encodeURIComponent(sg.value));sl.innerHTML=`<table><tr><th>Name</th><th>Wert</th><th></th></tr>${d.list.map(e=>`<tr><td>${esc(e.name)}</td><td>${e.v}</td><td><button data-n="${esc(e.name)}">löschen</button></td></tr>`).join('')}</table>`;
  sl.querySelectorAll('[data-n]').forEach(b=>b.onclick=async()=>{if(confirm('Eintrag löschen?')){await api(`admin/scores/${sg.value}/${encodeURIComponent(b.dataset.n)}`,{method:'DELETE'});load()}})};
 sg.onchange=load;load()}
async function settingsTab(box){const s=await api('settings');
 box.innerHTML=`<h3>Einstellungen</h3><p>Registrierung durch Besucher: <b>${s.registration?'an':'aus'}</b></p><button id="t">${s.registration?'Ausschalten':'Einschalten'}</button><p style="color:var(--dim)">Ist sie aus, können nur Admins hier Konten anlegen.</p>`;
 t.onclick=async()=>{await api('admin/settings',{method:'POST',body:{registration:!s.registration}});draw()}}
start();
