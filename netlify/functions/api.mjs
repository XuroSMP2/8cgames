// Server für Konten, Admin-Bereich und Online-Partien (Netlify Function, Daten in Netlify Blobs)
import {randomBytes,scryptSync,timingSafeEqual,createHmac} from 'node:crypto';
import * as R from '../../shared/rules.mjs';
import * as WW from '../../shared/werwolf.mjs';

let getStore;
if(process.env.LOCAL_TEST){ // nur für lokale Tests: Speicher im Arbeitsspeicher
 const all={};getStore=({name})=>{const m=all[name]||(all[name]=new Map());return{
  async get(k){return m.has(k)?JSON.parse(m.get(k)):null},async setJSON(k,v){m.set(k,JSON.stringify(v))},
  async delete(k){m.delete(k)},async list(o){return{blobs:[...m.keys()].filter(k=>!o?.prefix||k.startsWith(o.prefix)).map(key=>({key}))}}}};
}else if(process.env.STORAGE_DIR){ // eigener Server (z. B. Fly.io): Dateien auf einem Volume
 const fs=await import('node:fs/promises'),path=await import('node:path'),root=path.resolve(process.env.STORAGE_DIR);
 const enc=k=>String(k).split('/').map(x=>encodeURIComponent(x).replace(/\./g,'%2E')).join('/')+'.json';
 const dec=f=>f.replace(/\.json$/,'').split('/').map(decodeURIComponent).join('/');
 getStore=({name})=>{const dir=path.join(root,enc(name).replace(/\.json$/,'')),file=k=>path.join(dir,enc(k));return{
  async get(k){try{return JSON.parse(await fs.readFile(file(k),'utf8'))}catch(e){if(e.code=='ENOENT')return null;throw e}},
  async setJSON(k,v){const f=file(k);await fs.mkdir(path.dirname(f),{recursive:true});const t=f+'.'+process.pid+'.tmp';await fs.writeFile(t,JSON.stringify(v));await fs.rename(t,f)},
  async delete(k){try{await fs.unlink(file(k))}catch(e){if(e.code!='ENOENT')throw e}},
  async list(o){const out=[];const walk=async d=>{let es;try{es=await fs.readdir(path.join(dir,d),{withFileTypes:true})}catch(e){return}
    for(const e of es){const rel=d?d+'/'+e.name:e.name;if(e.isDirectory())await walk(rel);else if(rel.endsWith('.json')){const key=dec(rel);if(!o?.prefix||key.startsWith(o.prefix))out.push({key})}}};
   await walk('');return{blobs:out}}}}
}else{({getStore}=await import('@netlify/blobs'))}
const db=n=>getStore({name:n,consistency:'strong'});
const get=(s,k)=>db(s).get(k,{type:'json'});

class HttpError extends Error{constructor(s,m){super(m);this.status=s}}
const fail=(s,m)=>{throw new HttpError(s,m)};
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});

const TYPES={chess:{time:600000},c4:{time:300000}};
const LOW=new Set(['reaktion','schiebe','paare','labyrinth','mine0','mine1','mine2']),SC=/^[a-z0-9]{2,20}$/;
const rating=()=>({elo:1200,n:0,w:0,l:0,d:0});
const hash=(pw,salt)=>scryptSync(pw,salt,32).toString('hex');
const same=(a,b)=>{const x=createHmac('sha256','k').update(String(a)).digest(),y=createHmac('sha256','k').update(String(b)).digest();return timingSafeEqual(x,y)};
function newUser(name,pw,role='user'){const salt=randomBytes(16).toString('hex');
 return{key:name.toLowerCase(),name,salt,hash:hash(pw,salt),role,banned:false,created:Date.now(),r:{chess:rating(),c4:rating()},active:{}}}
const pub=u=>({name:u.name,role:u.role,banned:u.banned,created:u.created,lastSeen:u.lastSeen,r:u.r,active:u.active});
const NAME=/^[A-Za-z0-9_-]{3,16}$/;
function checkNew(name,pw){if(!NAME.test(name||''))fail(400,'Name: 3–16 Zeichen, nur Buchstaben, Zahlen, _ und -');if(typeof pw!='string'||pw.length<6||pw.length>100)fail(400,'Passwort: mindestens 6 Zeichen')}

let _secret;
async function secret(){if(process.env.AUTH_SECRET)return process.env.AUTH_SECRET;if(_secret)return _secret;
 let v=await get('settings','secret');if(!v){v={v:randomBytes(32).toString('hex')};await db('settings').setJSON('secret',v)}return _secret=v.v}
async function sign(u){const p=Buffer.from(JSON.stringify({k:u.key,e:Date.now()+30*864e5})).toString('base64url');
 return p+'.'+createHmac('sha256',await secret()).update(p).digest('base64url')}
async function verify(t){const[p,s]=(t||'').split('.');if(!p||!s)return null;const ok=createHmac('sha256',await secret()).update(p).digest('base64url');
 if(s.length!=ok.length||!timingSafeEqual(Buffer.from(s),Buffer.from(ok)))return null;try{const d=JSON.parse(Buffer.from(p,'base64url'));return d.e>Date.now()?d.k:null}catch{return null}}
async function auth(req){const t=(req.headers.get('authorization')||'').replace(/^Bearer /,'');const k=await verify(t);const u=k&&await get('users',k);
 if(!u)fail(401,'Bitte anmelden');if(u.banned)fail(403,'Dein Konto ist gesperrt');return u}
const settings=async()=>(await get('settings','main'))||{registration:true};

async function login(name,pw){
 const key=String(name||'').toLowerCase(),users=db('users');let u=key?await get('users',key):null;
 const envName=process.env.ADMIN_USER||'admin';
 if(key==envName.toLowerCase()&&process.env.ADMIN_PASSWORD&&typeof pw=='string'&&same(pw,process.env.ADMIN_PASSWORD)){
  u=u||newUser(envName,pw,'admin');u.role='admin';u.banned=false;u.lastSeen=Date.now();await users.setJSON(u.key,u);return u}
 if(!u)fail(401,'Name oder Passwort falsch');
 if(u.lock>Date.now())fail(429,'Zu viele Versuche. Bitte kurz warten.');
 let ok=false;try{const a=Buffer.from(hash(String(pw||''),u.salt),'hex'),b=Buffer.from(u.hash,'hex');ok=a.length==b.length&&timingSafeEqual(a,b)}catch{}
 if(!ok){u.fail=(u.fail||0)+1;if(u.fail>=5){u.lock=Date.now()+60000;u.fail=0}await users.setJSON(u.key,u);fail(401,'Name oder Passwort falsch')}
 if(u.banned)fail(403,'Dein Konto ist gesperrt');
 u.fail=0;u.lastSeen=Date.now();await users.setJSON(u.key,u);return u}

// ---------- Partien ----------
const gid=()=>Date.now().toString(36)+randomBytes(3).toString('hex');
function createGame(g,a,b){const now=Date.now(),T=TYPES[g].time;
 const gm={id:gid(),g,w:a.name,b:b.name,wElo:a.r[g].elo,bElo:b.r[g].elo,moves:[],turn:'w',status:'active',started:now,ver:0,drawOffer:null,clock:{w:T,b:T,last:now}};
 if(g=='chess'){gm.fen=R.START;gm.pos=[R.key(R.parse(R.START))]}else gm.board=R.c4start();return gm}
function view(gm){const now=Date.now(),left={...gm.clock};delete left.last;if(gm.status=='active')left[gm.turn]=Math.max(0,gm.clock[gm.turn]-(now-gm.clock.last));
 const{pos,...rest}=gm;return{...rest,clock:undefined,left}}
async function finish(gm,result,reason,unrated){
 gm.status='done';gm.result=result;gm.reason=reason;gm.ended=Date.now();gm.drawOffer=null;gm.ver++;
 const users=db('users'),[w,b]=await Promise.all([get('users',gm.w.toLowerCase()),get('users',gm.b.toLowerCase())]);
 if(!unrated&&gm.moves.length>=2&&w&&b){
  const sw=result=='1-0'?1:result=='0-1'?0:.5,rw=w.r[gm.g],rb=b.r[gm.g],ew=1/(1+10**((rb.elo-rw.elo)/400)),k=r=>r.n<30?32:20;
  const dw=Math.round(k(rw)*(sw-ew)),dB=Math.round(k(rb)*((1-sw)-(1-ew)));
  gm.elo={w:dw,b:dB,wNew:rw.elo+dw,bNew:rb.elo+dB};
  for(const[r,d,s]of[[rw,dw,sw],[rb,dB,1-sw]]){r.elo+=d;r.n++;s==1?r.w++:s==0?r.l++:r.d++}}
 for(const u of[w,b])if(u){if(u.active?.[gm.g]==gm.id)delete u.active[gm.g];u.h=[{id:gm.id,g:gm.g,w:gm.w,b:gm.b,res:result,t:gm.ended},...(u.h||[])].slice(0,30);await users.setJSON(u.key,u)}
 await db('games').setJSON(gm.id,gm)}
async function load(id){if(!/^[a-z0-9]{6,30}$/.test(id||''))fail(404,'Partie nicht gefunden');const gm=await get('games',id);if(!gm)fail(404,'Partie nicht gefunden');
 if(gm.status=='active'&&gm.clock[gm.turn]-(Date.now()-gm.clock.last)<=0){gm.clock[gm.turn]=0;await finish(gm,gm.turn=='w'?'0-1':'1-0','Zeit abgelaufen')}return gm}
const seat=(gm,u)=>gm.w==u.name?'w':gm.b==u.name?'b':fail(403,'Du spielst in dieser Partie nicht mit');
async function playMove(gm,u,body){
 if(gm.status!='active')fail(409,'Die Partie ist beendet');const me=seat(gm,u);if(gm.turn!=me)fail(409,'Du bist nicht am Zug');
 const now=Date.now();gm.clock[me]-=now-gm.clock.last;gm.clock.last=now;let st;
 if(gm.g=='chess'){const s=R.parse(gm.fen),mv=R.legal(s).find(x=>R.uci(x)==String(body.move));if(!mv)fail(400,'Ungültiger Zug');
  const n=R.apply(s,mv);gm.fen=R.toFen(n);gm.pos.push(R.key(n));gm.moves.push(R.uci(mv));gm.turn=n.t;st=R.status(n,gm.pos)}
 else{const nb=R.c4drop(gm.board,body.col,me);if(!nb)fail(400,'Ungültiger Zug');gm.board=nb;gm.moves.push(body.col);gm.turn=me=='w'?'b':'w';st=R.c4status(nb)}
 gm.drawOffer=null;gm.ver++;if(st.over)await finish(gm,st.result,st.reason);else await db('games').setJSON(gm.id,gm);return view(gm)}

// ---------- Gegnersuche ----------
async function matchmake(u0,g){
 if(!TYPES[g])fail(400,'Unbekanntes Spiel');const users=db('users'),q=db('queue');let u=await get('users',u0.key);
 if(u.active?.[g]){const gm=await get('games',u.active[g]);if(gm&&gm.status=='active')return{status:'matched',id:gm.id};delete u.active[g];await users.setJSON(u.key,u)}
 const now=Date.now();let list=(await get('queue',g))||[];const own=list.find(e=>e.name==u.name);list=list.filter(e=>now-e.t<12000);
 const others=list.filter(e=>e.name!=u.name),since=own?.since||now,elo=u.r[g].elo;
 const cand=others.map(e=>({e,d:Math.abs(e.elo-elo),lim:100+Math.max(now-since,now-e.since)/1000*25})).filter(x=>x.d<=x.lim).sort((a,b)=>a.d-b.d)[0];
 if(cand){const o=await get('users',cand.e.name.toLowerCase());
  if(o&&!o.banned&&!o.active?.[g]){const flip=Math.random()<.5,gm=flip?createGame(g,u,o):createGame(g,o,u);
   await db('games').setJSON(gm.id,gm);o.active={...o.active,[g]:gm.id};u.active={...u.active,[g]:gm.id};await users.setJSON(o.key,o);await users.setJSON(u.key,u);
   await q.setJSON(g,others.filter(e=>e.name!=cand.e.name));return{status:'matched',id:gm.id}}}
 await q.setJSON(g,[...others,{name:u.name,elo,since,t:now}]);return{status:'waiting',n:others.length+1}}


// ---------- Werwolf (ohne Konto: Raumcode + Spitzname, Spieler-Schlüssel nur auf dem Gerät) ----------
const WNAME=/^[\p{L}\p{N} _.-]{2,14}$/u,CODEC='ABCDEFGHJKLMNPQRSTUVWXYZ',WTTL=12*3600*1000;
const wcode=c=>{c=String(c||'').toUpperCase();if(!/^[A-Z]{4}$/.test(c))fail(404,'Raum nicht gefunden');return c};
const wname=n=>{n=String(n||'').trim().replace(/\s+/g,' ');if(!WNAME.test(n))fail(400,'Spitzname: 2–14 Zeichen (Buchstaben, Zahlen, Leerzeichen, _ . -)');return n};
async function wroom(code){const r=await get('ww',code);if(!r)fail(404,'Raum nicht gefunden');return r}
async function wjoined(code){const ks=(await db('wwj').list({prefix:code+'/'})).blobs.map(x=>x.key.split('/')[1]).sort();
 return ks.map(k=>{const[t,pid,...n]=k.split('~');return{t,pid,name:decodeURIComponent(n.join('~'))}})}
async function wpurge(){const now=Date.now();for(const b of(await db('ww').list()).blobs){const r=await get('ww',b.key);if(r&&now-r.created>WTTL){await db('ww').delete(b.key);for(const st of['wwj','wwact'])for(const k of(await db(st).list({prefix:b.key+'/'})).blobs)await db(st).delete(k.key)}}}
async function wtick(room,now){let ch=false;
 for(let i=0;i<12;i++){if(room.phase=='lobby'||room.phase=='end')break;const need=WW.needed(room),due=now>=room.deadline||room.skip==room.step;let acts={};
  if(need.length){const have=(await db('wwact').list({prefix:room.code+'/'+room.step+'/'})).blobs.map(x=>x.key.split('/')[2]);
   if(!due&&!need.every(p=>have.includes(p)))break;
   for(const pid of have)acts[pid]=await get('wwact',room.code+'/'+room.step+'/'+pid)}
  else if(!due)break;
  if(!WW.advance(room,acts,now))break;ch=true}
 if(ch)await db('ww').setJSON(room.code,room);return room}
async function wview(code,pid){const room=await wtick(await wroom(code),Date.now());return WW.view(room,pid,Date.now(),room.phase=='lobby'?await wjoined(code):[])}
async function wroute(m,b,c,p,body,url){
 if(b=='create'&&m=='POST'){const name=wname(body.name);await wpurge();const rooms=(await db('ww').list()).blobs.length;if(rooms>=400)fail(503,'Gerade sind zu viele Räume offen. Bitte später noch einmal.');
  let code;for(let i=0;i<30;i++){code=Array.from({length:4},()=>CODEC[randomBytes(1)[0]%CODEC.length]).join('');if(!await get('ww',code))break}
  const pid=randomBytes(12).toString('hex'),plays=body.plays!==false,room=WW.newRoom(code,pid,name,plays,randomBytes(4).readUInt32BE(),Date.now());await db('ww').setJSON(code,room);
  if(plays)await db('wwj').setJSON(code+'/'+Date.now().toString(36)+'~'+pid+'~'+encodeURIComponent(name),{});return{code,pid}}
 if(b=='join'&&m=='POST'){const code=wcode(body.code),room=await wroom(code),name=wname(body.name);if(room.phase!='lobby')fail(409,'Das Spiel hat schon begonnen.');
  const js=await wjoined(code);if(js.length+room.bots>=WW.MAX)fail(409,'Der Raum ist voll.');if(js.some(j=>j.name.toLowerCase()==name.toLowerCase()))fail(409,'Dieser Spitzname ist schon vergeben.');
  const pid=body.pid&&/^[a-f0-9]{24}$/.test(body.pid)&&js.find(j=>j.pid==body.pid)?body.pid:randomBytes(12).toString('hex');
  if(!js.some(j=>j.pid==pid))await db('wwj').setJSON(code+'/'+Date.now().toString(36)+'~'+pid+'~'+encodeURIComponent(name),{});return{code,pid}}
 if(b=='room'&&c&&m=='GET'){return wview(wcode(c),String(url.searchParams.get('pid')||''))}
 if(b=='room'&&c&&p[3]=='act'&&m=='POST'){const code=wcode(c),pid=String(body.pid||''),a=String(body.a||''),t=body.t==null?null:String(body.t);let room=await wroom(code);const now=Date.now();
  const isHost=room.host.pid==pid;
  if(room.phase=='lobby'){const js=await wjoined(code);if(!isHost&&a!='leave')fail(403,'Nur die Spielleitung darf das.');
   if(a=='addbot'){room.bots=Math.min(WW.MAX-js.length,Math.max(0,room.bots+Math.max(1,Math.min(10,+body.n||1))))}
   else if(a=='delbot'){room.bots=Math.max(0,room.bots-Math.max(1,Math.min(10,+body.n||1)))}
   else if(a=='settings'){if(typeof body.chat=='boolean')room.settings.chat=body.chat;if(WW.TEMPO[body.tempo])room.settings.tempo=body.tempo}
   else if(a=='kick'){const j=js.find(x=>x.name==t&&x.pid!=pid);if(j)for(const k of(await db('wwj').list({prefix:code+'/'})).blobs)if(k.key.split('/')[1].startsWith(j.t+'~'+j.pid+'~'))await db('wwj').delete(k.key)}
   else if(a=='start'){const err=WW.start(room,js,now);if(err)fail(400,err)}
   else fail(400,'Unbekannte Aktion');
   await db('ww').setJSON(code,room);return wview(code,pid)}
  room=await wtick(room,now);
  if(isHost&&['skip','end','again','settings'].includes(a)){
   if(a=='skip')room.skip=room.step;else if(a=='end'||a=='again'){WW.again(room);for(const k of(await db('wwj').list({prefix:code+'/'})).blobs){} }
   else{if(typeof body.chat=='boolean')room.settings.chat=body.chat;if(WW.TEMPO[body.tempo])room.settings.tempo=body.tempo}
   await db('ww').setJSON(code,room);return wview(code,pid)}
  const me=room.players.find(x=>x.pid&&x.pid==pid);if(!me)fail(403,'Du spielst in diesem Raum nicht mit.');
  if(body.step!=null&&+body.step!=room.step&&WW.CORE.has(a))return wview(code,pid);
  const err=WW.check(room,me,a,t);if(err)fail(409,err);
  if(WW.CORE.has(a))await db('wwact').setJSON(code+'/'+room.step+'/'+pid,{a,t});
  else if(a=='accuse'){room.acc[me.id]=t;room.log.push({d:room.day,k:'acc',t:me.name+' verdächtigt '+room.players.find(x=>x.id==t).name+'.'});await db('ww').setJSON(code,room)}
  else if(a=='say'){const txt=String(body.txt||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,120);if(txt){room.chat.push({n:me.name,t:txt});if(room.chat.length>80)room.chat.shift();await db('ww').setJSON(code,room)}}
  return wview(code,pid)}
 fail(404,'Nicht gefunden')}

// ---------- Routen ----------
async function route(req,p,m,body,url){const[a,b,c]=p;
 if(a=='settings'&&m=='GET')return{registration:(await settings()).registration!==false};
 if(a=='register'&&m=='POST'){if((await settings()).registration===false)fail(403,'Registrierung ist ausgeschaltet');checkNew(body.name,body.password);
  if(await get('users',body.name.toLowerCase()))fail(409,'Name ist schon vergeben');const u=newUser(body.name,body.password);u.lastSeen=Date.now();await db('users').setJSON(u.key,u);return{token:await sign(u),user:pub(u)}}
 if(a=='login'&&m=='POST'){const u=await login(body.name,body.password);return{token:await sign(u),user:pub(u)}}
 if(a=='leaderboard'&&m=='GET'){const g=url.searchParams.get('g');if(!TYPES[g])fail(400,'Unbekanntes Spiel');const all=await Promise.all((await db('users').list()).blobs.map(x=>get('users',x.key)));
  return{list:all.filter(u=>u&&!u.banned&&u.r?.[g]?.n>0).sort((x,y)=>y.r[g].elo-x.r[g].elo).slice(0,25).map(u=>({name:u.name,elo:u.r[g].elo,n:u.r[g].n,w:u.r[g].w,l:u.r[g].l,d:u.r[g].d}))}}
 if(a=='ww')return wroute(m,b,c,p,body,url);
 if(a=='game'&&b&&!c&&m=='GET')return view(await load(b));
 if(a=='scores'&&m=='GET'){const g=url.searchParams.get('g');
  if(!g)return{games:[...new Set((await db('scores').list()).blobs.map(x=>x.key.split('/')[0]))]};
  if(!SC.test(g))fail(400,'Unbekanntes Spiel');const low=LOW.has(g);
  const all=await Promise.all((await db('scores').list({prefix:g+'/'})).blobs.map(x=>get('scores',x.key)));
  return{low,list:all.filter(Boolean).sort((x,y)=>low?x.v-y.v:y.v-x.v).slice(0,25)}}
 const user=await auth(req);
 if(a=='me'&&m=='GET')return pub(user);
 if(a=='history'&&m=='GET')return{list:user.h||[]};
 if(a=='score'&&m=='POST'){const g=String(body.g||''),v=Math.round(+body.v);if(!SC.test(g)||!(v>0&&v<1e7))fail(400,'Ungültiger Wert');
  const k=g+'/'+user.key,cur=await get('scores',k);if(!cur||(LOW.has(g)?v<cur.v:v>cur.v))await db('scores').setJSON(k,{name:user.name,v,t:Date.now()});return{ok:true}}
 if(a=='password'&&m=='POST'){if(!same(hash(String(body.old||''),user.salt),user.hash))fail(403,'Altes Passwort falsch');checkNew(user.name,body.new);const n=newUser(user.name,body.new);user.salt=n.salt;user.hash=n.hash;await db('users').setJSON(user.key,user);return{ok:true}}
 if(a=='queue'){const g=url.searchParams.get('g')||body.g;
  if(m=='DELETE'){const q=(await get('queue',g))||[];await db('queue').setJSON(g,q.filter(e=>e.name!=user.name));return{ok:true}}
  return matchmake(user,g)}
 if(a=='game'&&b){const gm=await load(b);
  if(c=='move'&&m=='POST')return playMove(gm,user,body);
  if(c=='resign'&&m=='POST'){if(gm.status!='active')fail(409,'Die Partie ist beendet');const me=seat(gm,user);await finish(gm,me=='w'?'0-1':'1-0','Aufgegeben');return view(gm)}
  if(c=='rematch'&&m=='POST'){if(gm.status!='done'||gm.result=='*')fail(409,'Revanche nicht möglich');const me=seat(gm,user);if(gm.next)return view(gm);
   gm.rm={...gm.rm,[me]:true};
   if(gm.rm.w&&gm.rm.b){const[w,b]=await Promise.all([get('users',gm.w.toLowerCase()),get('users',gm.b.toLowerCase())]);
    if(!w||!b||w.banned||b.banned||w.active?.[gm.g]||b.active?.[gm.g]){gm.rm={};await db('games').setJSON(gm.id,gm);fail(409,'Revanche nicht möglich')}
    const ng=createGame(gm.g,b,w);await db('games').setJSON(ng.id,ng);w.active={...w.active,[gm.g]:ng.id};b.active={...b.active,[gm.g]:ng.id};
    await db('users').setJSON(w.key,w);await db('users').setJSON(b.key,b);gm.next=ng.id}
   gm.ver++;await db('games').setJSON(gm.id,gm);return view(gm)}
  if(c=='draw'&&m=='POST'){if(gm.status!='active')fail(409,'Die Partie ist beendet');const me=seat(gm,user);
   if(body.action=='offer')gm.drawOffer=me;else if(body.action=='decline')gm.drawOffer=null;
   else if(body.action=='accept'&&gm.drawOffer&&gm.drawOffer!=me){await finish(gm,'1/2-1/2','Remis vereinbart');return view(gm)}else fail(400,'Kein Angebot vorhanden');
   gm.ver++;await db('games').setJSON(gm.id,gm);return view(gm)}}
 if(a=='admin'){if(user.role!='admin')fail(403,'Nur für Admins');
  if(b=='users'&&!c&&m=='GET')return{users:(await Promise.all((await db('users').list()).blobs.map(x=>get('users',x.key)))).filter(Boolean).sort((x,y)=>x.created-y.created).map(pub)};
  if(b=='users'&&!c&&m=='POST'){checkNew(body.name,body.password);if(await get('users',body.name.toLowerCase()))fail(409,'Name ist schon vergeben');
   const u=newUser(body.name,body.password,body.role=='admin'?'admin':'user');await db('users').setJSON(u.key,u);return pub(u)}
  if(b=='users'&&c){const t=await get('users',c.toLowerCase());if(!t)fail(404,'Nutzer nicht gefunden');const self=t.key==user.key;
   if(m=='DELETE'){if(self)fail(400,'Du kannst dich nicht selbst löschen');if(t.active)for(const id of Object.values(t.active)){const gm=await get('games',id);if(gm?.status=='active')await finish(gm,'*','Abgebrochen (Konto gelöscht)',true)}
    await db('users').delete(t.key);return{ok:true}}
   if(m=='PATCH'){if(self&&(body.banned||body.role=='user'))fail(400,'Du kannst dich nicht selbst sperren oder zurückstufen');
    if(body.role)t.role=body.role=='admin'?'admin':'user';if(typeof body.banned=='boolean')t.banned=body.banned;
    if(body.password){checkNew(t.name,body.password);const n=newUser(t.name,body.password);t.salt=n.salt;t.hash=n.hash}
    for(const g of Object.keys(TYPES))if(body.elo?.[g]!==undefined){const v=Math.round(+body.elo[g]);if(v>=100&&v<=4000)t.r[g].elo=v}
    await db('users').setJSON(t.key,t);return pub(t)}}
  if(b=='games'&&!c&&m=='GET'){const keys=(await db('games').list()).blobs.map(x=>x.key).sort().slice(-100).reverse();
   return{games:(await Promise.all(keys.map(k=>get('games',k)))).filter(Boolean).map(gm=>{const{pos,fen,board,...r}=gm;return r})}}
  if(b=='games'&&c&&p[3]=='abort'&&m=='POST'){const gm=await load(c);if(gm.status!='active')fail(409,'Die Partie ist beendet');await finish(gm,'*','Abgebrochen (Admin)',true);return{ok:true}}
  if(b=='scores'&&!c&&m=='GET')return{games:[...new Set((await db('scores').list()).blobs.map(x=>x.key.split('/')[0]))]};
  if(b=='scores'&&c&&p[3]&&m=='DELETE'){await db('scores').delete(c+'/'+p[3].toLowerCase());return{ok:true}}
  if(b=='settings'&&m=='POST'){const s=await settings();if(typeof body.registration=='boolean')s.registration=body.registration;await db('settings').setJSON('main',s);return s}}
 fail(404,'Nicht gefunden')}

export default async req=>{
 try{const url=new URL(req.url),p=url.pathname.replace(/^\/api\/?/,'').split('/').filter(Boolean).map(decodeURIComponent);let body={};
  if(['POST','PATCH'].includes(req.method)){try{body=await req.json()}catch{}}
  return json(await route(req,p,req.method,body||{},url))}
 catch(e){if(e instanceof HttpError)return json({error:e.message},e.status);console.error(e);return json({error:'Serverfehler'},500)}};
export const config={path:'/api/*'};
