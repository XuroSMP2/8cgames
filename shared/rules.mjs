// Regeln für Schach und Vier gewinnt. Läuft im Browser und auf dem Server.
export const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const name=i=>'abcdefgh'[i&7]+(8-(i>>3));
export const sq=s=>(8-s[1])*8+'abcdefgh'.indexOf(s[0]);
const col=ch=>ch===ch.toUpperCase()?'w':'b';
const N=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],K=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],D=[[-1,-1],[-1,1],[1,-1],[1,1]],O=[[-1,0],[1,0],[0,-1],[0,1]];
export function parse(fen){const[p,t,c,e,h,f]=fen.split(' ');const b=[];for(const ch of p){if(ch=='/')continue;if(/\d/.test(ch))for(let i=0;i<+ch;i++)b.push('');else b.push(ch)}
 return{b,t,c:c=='-'?'':c,ep:e=='-'?-1:sq(e),h:+h,f:+f}}
export function toFen(s){let p='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const x=s.b[r*8+c];if(x){if(e)p+=e;e=0;p+=x}else e++}if(e)p+=e;if(r<7)p+='/'}
 return `${p} ${s.t} ${s.c||'-'} ${s.ep<0?'-':name(s.ep)} ${s.h} ${s.f}`}
export const key=s=>toFen(s).split(' ').slice(0,4).join(' ');
export const uci=m=>name(m.from)+name(m.to)+(m.promo||'');
function attacked(b,i,by){const r=i>>3,c=i&7,at=(dr,dc)=>{const R=r+dr,C=c+dc;return R>=0&&R<8&&C>=0&&C<8?b[R*8+C]:''};
 const pd=by=='w'?1:-1;for(const dc of[-1,1])if(at(pd,dc)===(by=='w'?'P':'p'))return true;
 for(const[dr,dc]of N)if(at(dr,dc)===(by=='w'?'N':'n'))return true;
 for(const[dr,dc]of K)if(at(dr,dc)===(by=='w'?'K':'k'))return true;
 for(const[ds,pcs]of[[D,'bq'],[O,'rq']])for(const[dr,dc]of ds)for(let k=1;;k++){const R=r+dr*k,C=c+dc*k;if(R<0||R>7||C<0||C>7)break;const x=b[R*8+C];if(x){if(col(x)==by&&pcs.includes(x.toLowerCase()))return true;break}}
 return false}
export function pseudo(s){const{b,t}=s,out=[],opp=t=='w'?'b':'w',add=(from,to,x)=>out.push(x?{from,to,...x}:{from,to});
 for(let i=0;i<64;i++){const p=b[i];if(!p||col(p)!=t)continue;const r=i>>3,c=i&7,lp=p.toLowerCase();
  if(lp=='p'){const d=t=='w'?-1:1,start=t=='w'?6:1,last=t=='w'?0:7,R=r+d;if(R<0||R>7)continue;const one=R*8+c;
   if(!b[one]){if(R==last)for(const q of'qrbn')add(i,one,{promo:q});else{add(i,one);if(r==start&&!b[one+d*8])add(i,one+d*8)}}
   for(const dc of[-1,1]){const C=c+dc;if(C<0||C>7)continue;const to=R*8+C,x=b[to];
    if((x&&col(x)==opp)||(!x&&to==s.ep)){if(R==last)for(const q of'qrbn')add(i,to,{promo:q});else add(i,to)}}}
  else if(lp=='n'||lp=='k'){for(const[dr,dc]of lp=='n'?N:K){const R=r+dr,C=c+dc;if(R<0||R>7||C<0||C>7)continue;const x=b[R*8+C];if(!x||col(x)==opp)add(i,R*8+C)}
   if(lp=='k'){const home=t=='w'?60:4,rk=t=='w'?'R':'r';
    if(i==home&&!attacked(b,home,opp)){
     if(s.c.includes(t=='w'?'K':'k')&&!b[home+1]&&!b[home+2]&&b[home+3]==rk&&!attacked(b,home+1,opp)&&!attacked(b,home+2,opp))add(i,home+2);
     if(s.c.includes(t=='w'?'Q':'q')&&!b[home-1]&&!b[home-2]&&!b[home-3]&&b[home-4]==rk&&!attacked(b,home-1,opp)&&!attacked(b,home-2,opp))add(i,home-2)}}}
  else for(const[dr,dc]of lp=='b'?D:lp=='r'?O:[...D,...O])for(let k=1;;k++){const R=r+dr*k,C=c+dc*k;if(R<0||R>7||C<0||C>7)break;const x=b[R*8+C];if(!x)add(i,R*8+C);else{if(col(x)==opp)add(i,R*8+C);break}}}
 return out}
const RIGHTS={60:'KQ',63:'K',56:'Q',4:'kq',7:'k',0:'q'};
export function apply(s,m){const b=[...s.b],p=b[m.from],t=s.t,lp=p.toLowerCase();let cap=!!b[m.to],ep=-1;
 if(lp=='p'){if(!b[m.to]&&(m.from&7)!=(m.to&7)){b[(m.from>>3)*8+(m.to&7)]='';cap=true}if(Math.abs(m.to-m.from)==16)ep=(m.from+m.to)/2}
 b[m.to]=m.promo?(t=='w'?m.promo.toUpperCase():m.promo):p;b[m.from]='';
 if(lp=='k'&&Math.abs(m.to-m.from)==2){const rf=m.to>m.from?m.from+3:m.from-4,rt=m.to>m.from?m.from+1:m.from-1;b[rt]=b[rf];b[rf]=''}
 const lost=(RIGHTS[m.from]||'')+(RIGHTS[m.to]||'');
 return{b,t:t=='w'?'b':'w',c:[...s.c].filter(x=>!lost.includes(x)).join(''),ep,h:lp=='p'||cap?0:s.h+1,f:s.f+(t=='b'?1:0)}}
export function legal(s){const me=s.t,opp=me=='w'?'b':'w';return pseudo(s).filter(m=>{const n=apply(s,m);return!attacked(n.b,n.b.indexOf(me=='w'?'K':'k'),opp)})}
export const inCheck=s=>attacked(s.b,s.b.indexOf(s.t=='w'?'K':'k'),s.t=='w'?'b':'w');
function insufficient(b){const pcs=b.map((x,i)=>x&&x.toLowerCase()!='k'?[x.toLowerCase(),i]:null).filter(Boolean);
 if(!pcs.length)return true;if(pcs.length==1)return'nb'.includes(pcs[0][0]);
 return pcs.every(([x,i])=>x=='b')&&new Set(pcs.map(([x,i])=>((i>>3)+(i&7))%2)).size==1}
export function status(s,keys=[]){const l=legal(s);
 if(!l.length)return inCheck(s)?{over:true,result:s.t=='w'?'0-1':'1-0',reason:'Schachmatt'}:{over:true,result:'1/2-1/2',reason:'Patt'};
 if(insufficient(s.b))return{over:true,result:'1/2-1/2',reason:'Zu wenig Material'};
 if(s.h>=100)return{over:true,result:'1/2-1/2',reason:'50-Züge-Regel'};
 const k=key(s);if(keys.filter(x=>x==k).length>=3)return{over:true,result:'1/2-1/2',reason:'Dreifache Stellungswiederholung'};
 return{over:false}}
// ---- Vier gewinnt: Brett als String aus 42 Zeichen ('.', 'w', 'b'), Reihe 0 ist oben ----
export const c4start=()=>'.'.repeat(42);
export function c4drop(b,c,q){if(!Number.isInteger(c)||c<0||c>6)return null;for(let r=5;r>=0;r--)if(b[r*7+c]=='.')return b.slice(0,r*7+c)+q+b.slice(r*7+c+1);return null}
export function c4status(b){for(let r=0;r<6;r++)for(let c=0;c<7;c++){const q=b[r*7+c];if(q=='.')continue;
  for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const line=[];for(let k=0;k<4;k++){const R=r+dr*k,C=c+dc*k;if(R<0||R>5||C<0||C>6||b[R*7+C]!=q)break;line.push(R*7+C)}
   if(line.length==4)return{over:true,result:q=='w'?'1-0':'0-1',reason:'Vier in einer Reihe',line}}}
 return b.includes('.')?{over:false}:{over:true,result:'1/2-1/2',reason:'Brett voll'}}
