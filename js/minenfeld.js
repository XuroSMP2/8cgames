const box=document.getElementById('b'),info=document.getElementById('info');let cells,over,first;
const near=i=>{const x=i%9,y=i/9|0,r=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const X=x+a,Y=y+b;if((a||b)&&X>=0&&X<9&&Y>=0&&Y<9)r.push(Y*9+X)}return r};
function reset(){box.innerHTML='';over=false;first=true;info.textContent='10 Minen';
 cells=Array.from({length:81},(_,i)=>{const el=document.createElement('button');el.style.cssText='width:36px;height:36px;margin:0;padding:0';box.appendChild(el);
 el.onclick=()=>open(i);el.oncontextmenu=e=>{e.preventDefault();const c=cells[i];if(!over&&!c.open){c.flag=!c.flag;el.textContent=c.flag?'🚩':''}};return{el,mine:false,open:false,flag:false}})}
function open(i){const c=cells[i];if(over||c.open||c.flag)return;
 if(first){first=false;let n=0;const safe=[i,...near(i)];while(n<10){const k=Math.random()*81|0;if(!cells[k].mine&&!safe.includes(k)){cells[k].mine=true;n++}}}
 c.open=true;c.el.style.background='#101320';
 if(c.mine){over=true;cells.forEach(q=>q.mine&&(q.el.textContent='💣'));info.textContent='Boom! Verloren.';return}
 const n=near(i).filter(k=>cells[k].mine).length;c.el.textContent=n||'';if(!n)near(i).forEach(open);
 if(cells.filter(q=>q.open).length==71){over=true;info.textContent='Gewonnen!'}}
reset();
