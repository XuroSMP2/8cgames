const c=document.getElementById('c'),g=c.getContext('2d'),info=document.getElementById('info');
let px=250,ball,bricks,lives,score;
function reset(){bricks=[];for(let r=0;r<5;r++)for(let i=0;i<10;i++)bricks.push({x:i*59+7,y:r*22+30,c:`hsl(${r*55},75%,60%)`});lives=3;score=0;park()}
function park(){ball={x:px+50,y:390,vx:0,vy:0}}
c.onpointermove=e=>{const r=c.getBoundingClientRect();px=Math.max(0,Math.min(500,(e.clientX-r.left)*600/r.width-50))};
c.onclick=()=>{if(!lives||!bricks.length)reset();else if(!ball.vy){ball.vx=3;ball.vy=-5}};
function loop(){if(lives&&bricks.length){if(!ball.vy){ball.x=px+50}else{ball.x+=ball.vx;ball.y+=ball.vy;
 if(ball.x<6||ball.x>594){ball.vx=-ball.vx;ball.x=Math.max(6,Math.min(594,ball.x))}if(ball.y<6)ball.vy=Math.abs(ball.vy);
 if(ball.vy>0&&ball.y>=394&&ball.y<406&&ball.x>px-6&&ball.x<px+106){ball.vy=-Math.abs(ball.vy);ball.vx=(ball.x-px-50)/9}
 const i=bricks.findIndex(b=>ball.x>b.x-6&&ball.x<b.x+60&&ball.y>b.y-6&&ball.y<b.y+24);
 if(i>=0){bricks.splice(i,1);ball.vy=-ball.vy;score+=10}
 if(ball.y>430){lives--;park()}}}
 g.clearRect(0,0,600,420);bricks.forEach(b=>{g.fillStyle=b.c;g.fillRect(b.x,b.y,54,18)});g.fillStyle='#fff';g.fillRect(px,400,100,10);g.beginPath();g.arc(ball.x,ball.y,6,0,7);g.fill();
 info.textContent=`Punkte: ${score} · Leben: ${lives}`+(!lives?' — Game Over (Klick)':!bricks.length?' — Gewonnen! (Klick)':'');requestAnimationFrame(loop)}
reset();loop();
