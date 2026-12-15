// Anmeldung und Zugriff auf die Server-API
const TOKEN_KEY='8c_token';
const getToken=()=>{try{return localStorage.getItem(TOKEN_KEY)}catch(e){return null}};
const setToken=t=>{try{t?localStorage.setItem(TOKEN_KEY,t):localStorage.removeItem(TOKEN_KEY)}catch(e){}};
async function api(path,{method='GET',body}={}){
 const h={'content-type':'application/json'},t=getToken();if(t)h.authorization='Bearer '+t;
 const r=await fetch('/api/'+path,{method,headers:h,body:body?JSON.stringify(body):undefined});
 let d={};try{d=await r.json()}catch(e){}
 if(!r.ok){if(r.status==401&&t)setToken(null);throw Object.assign(new Error(d.error||'Fehler '+r.status),{status:r.status})}
 return d}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function accountChip(el){try{const u=await api('me');el.textContent='👤 '+u.name}catch(e){el.textContent='✨ Konto erstellen';el.href='konto.html?neu=1'}}
