const app=document.getElementById('app');
const back=(()=>{const b=new URLSearchParams(location.search).get('back');return b&&/^[a-z0-9_.\-?=&]+$/i.test(b)?b:null})();
let mode=new URLSearchParams(location.search).get('neu')?'reg':'login';
async function show(){
 let me=null,reg=true;try{reg=(await api('settings')).registration}catch(e){app.innerHTML='<div class="panel">Konten brauchen die veröffentlichte Seite (nicht die lokale Datei).</div>';return}
 try{me=await api('me')}catch(e){}
 if(me)return account(me);
 if(!reg)mode='login';form(reg)}
function form(reg){const R=mode=='reg';
 app.innerHTML=`<div class="panel"><div class="bar" style="margin:0 0 8px;justify-content:flex-start"><button id="tl" class="${R?'':'on'}">Anmelden</button>${reg?`<button id="tr" class="${R?'on':''}">Konto erstellen</button>`:''}</div>
 <h2>${R?'Kostenloses Konto erstellen':'Anmelden'}</h2>${R?'<p style="color:var(--dim);margin-top:0">Ohne E-Mail, in 10 Sekunden. Mit Konto zählen deine Rekorde in den Bestenlisten und du kannst Online-Schach spielen.</p>':''}
 <form id="f"><input id="n" placeholder="${R?'Name wählen (3–16 Zeichen: Buchstaben, Zahlen, _ und -)':'Name'}" autocomplete="username" maxlength="16" required>
 <input id="p" type="password" placeholder="${R?'Passwort (mindestens 6 Zeichen)':'Passwort'}" autocomplete="${R?'new-password':'current-password'}" required>${R?'<input id="p2" type="password" placeholder="Passwort wiederholen" autocomplete="new-password" required>':''}
 <div class="err" id="e"></div><button class="primary">${R?'Konto erstellen':'Anmelden'}</button>
 ${R?'':(reg?'':'<p style="color:var(--dim)">Neue Registrierungen sind gerade ausgeschaltet.</p>')}</form></div>`;
 tl.onclick=()=>{mode='login';form(reg)};if(reg)tr.onclick=()=>{mode='reg';form(reg)};
 f.onsubmit=async ev=>{ev.preventDefault();const name=n.value.trim();e.textContent='';
  if(R){if(!/^[A-Za-z0-9_-]{3,16}$/.test(name))return e.textContent='Name: 3–16 Zeichen, nur Buchstaben, Zahlen, _ und -';if(p.value.length<6)return e.textContent='Das Passwort braucht mindestens 6 Zeichen';if(p.value!==p2.value)return e.textContent='Die Passwörter sind nicht gleich'}
  try{const d=await api(R?'register':'login',{method:'POST',body:{name,password:p.value}});setToken(d.token);back?location.href=back:show()}catch(x){e.textContent=x.message}};
 n.focus()}
function account(me){
 const row=(g,t)=>`<tr><td>${t}</td><td><b>${me.r[g].elo}</b></td><td>${me.r[g].n}</td><td>${me.r[g].w} / ${me.r[g].d} / ${me.r[g].l}</td></tr>`;
 app.innerHTML=`<div class="panel"><h2>👤 ${esc(me.name)}${me.role=='admin'?' <small>(Admin)</small>':''}</h2>
 <table><tr><th>Spiel</th><th>Elo</th><th>Partien</th><th>S / R / N</th></tr>${row('chess','♟️ Schach')}${row('c4','🔴 Vier gewinnt')}</table>
 <p><a href="online.html?g=chess">♟️ Online-Schach spielen</a> · <a href="online.html?g=c4">🔴 Online Vier gewinnt</a>${me.role=='admin'?' · <a href="admin">⚙️ Admin</a>':''}</p></div>
 <div class="panel"><h3>Passwort ändern</h3><form id="pw"><input id="o" type="password" placeholder="Altes Passwort" autocomplete="current-password"><input id="nw" type="password" placeholder="Neues Passwort (min. 6 Zeichen)" autocomplete="new-password"><div id="m" class="err"></div><button>Ändern</button></form>
 <button id="out">Abmelden</button></div>`;
 pw.onsubmit=async ev=>{ev.preventDefault();try{await api('password',{method:'POST',body:{old:o.value,new:nw.value}});m.className='ok';m.textContent='Passwort geändert';o.value=nw.value=''}catch(x){m.className='err';m.textContent=x.message}};
 out.onclick=()=>{setToken(null);show()};history_()}
async function history_(){try{const{list}=await api('history'),me=(await api('me')).name;if(!list.length)return;const d=document.createElement('div');d.className='panel';
 d.innerHTML='<h3>Letzte Partien</h3><table>'+list.slice(0,15).map(h=>{const mine=h.w==me?'w':'b',opp=mine=='w'?h.b:h.w,r=h.res=='*'?'abgebrochen':h.res=='1/2-1/2'?'Remis':(h.res=='1-0')==(mine=='w')?'Sieg':'Niederlage';return`<tr><td>${h.g=='chess'?'♟️':'🔴'}</td><td>gegen ${esc(opp)}</td><td>${r}</td><td><a href="online.html?g=${h.g}&id=${h.id}">ansehen</a></td></tr>`}).join('')+'</table>';app.appendChild(d)}catch(e){}}
show();
