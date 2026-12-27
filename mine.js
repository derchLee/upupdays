const railCopy={
zh:"移动矿车，等抓钩瞄准后点击发射。抓到的第一件物品越重，收线越慢。|六关限时采矿。单件≥100 分连续命中，第二次起每次加 50，空钩断连。💣 丢弃重物，🧲 吸附附近小件。达标后用本关分数购物，不扣成绩。|开始采矿|发射|丢弃|磁吸|继续|再试|下一关|通关|时间到|矿车|绳长|拉力|阳光矿场|岩石洞穴|水晶矿洞|地下遗迹|熔岩矿区|深渊宝库|本关|最高|新一轮|收藏|空钩|暂停|结算|随机",
en:"Drive the cart and tap to cast. The first object caught slows the reel according to its weight.|Six timed mines. Chain catches worth ≥100 for +50 from the second. Misses break chains. 💣 Drop cargo. 🧲 Pull nearby small items. Spend cleared points without losing score.|Start mining|Cast|Drop|Magnet|Resume|Retry|Next|All clear|Time up|Cart|Reach|Power|Sunlit Mine|Rock Cavern|Crystal Cave|Lost Ruins|Lava Pit|Abyss Vault|Stage|Best|New run|Collection|Miss|Pause|Clear|Random",
de:"Bewege die Lore und tippe zum Auswerfen. Der erste Treffer zählt. Schweres bremst die Winde.|6 Minen auf Zeit. Serie ab 100 Punkten pro Fang bringt ab Treffer 2 je +50. Fehlschüsse beenden sie. 💣 Abwerfen. 🧲 Kleinteile anziehen. Einkäufe senken den Punktestand nicht.|Start|Werfen|Abwurf|Magnet|Weiter|Erneut|Weiter|Geschafft|Zeit abgelaufen|Lore|Seil|Kraft|Sonnenmine|Felshöhle|Kristallhöhle|Ruinen|Lavagrube|Tiefentresor|Stufe|Rekord|Neustart|Sammlung|Verfehlt|Pause|Geschafft|Zufall",
fr:"Déplacez le wagon et touchez pour lancer. La première prise ralentit le treuil selon son poids.|6 mines chronométrées. Prises de 100 ou plus à la suite, +50 dès la deuxième. Un raté brise la série. 💣 Lâcher. 🧲 Attirer les petits objets. Les achats préservent le score.|Jouer|Lancer|Lâcher|Aimant|Reprendre|Réessayer|Suite|Bravo|Temps écoulé|Wagon|Câble|Force|Mine solaire|Grotte rocheuse|Cristaux|Ruines|Lave|Abîme|Niveau|Record|Rejouer|Collection|Raté|Pause|Réussi|Hasard",
es:"Mueve la vagoneta y toca para lanzar. El peso del primer objeto atrapado frena el cable.|6 minas a contrarreloj. Capturas seguidas de 100 o más dan +50 desde la segunda. Fallar corta la racha. 💣 Soltar. 🧲 Atraer objetos pequeños. Comprar no resta puntos.|Empezar|Lanzar|Soltar|Imán|Seguir|Reintentar|Siguiente|Victoria|Fin del tiempo|Carro|Cable|Fuerza|Mina solar|Cueva rocosa|Cristales|Ruinas|Lava|Abismo|Nivel|Récord|Otra partida|Colección|Fallo|Pausa|Superado|Azar",
ja:"台車を動かしてタップで発射。最初に当たった物が重いほど回収が遅くなります。|全6面。100点以上を連続で取ると2回目から毎回+50。空振りでリセット。💣 荷物を捨てる。🧲 近くの小物を引き寄せる。購入しても得点は維持。|採掘開始|発射|捨てる|磁石|再開|再挑戦|次へ|全クリア|時間切れ|台車|ロープ|パワー|陽光鉱山|岩の洞窟|水晶洞窟|遺跡|溶岩地帯|深淵の宝庫|ステージ|最高|最初から|コレクション|空振り|一時停止|クリア|ランダム",
ko:"광차를 움직이고 탭하여 발사하세요. 처음 닿은 물체가 무거울수록 회수가 느려요.|시간 제한 6단계. 100점 이상 연속 획득 시 두 번째부터 +50점. 놓치면 초기화. 💣 버리기. 🧲 주변 소품 흡수. 구매해도 점수 유지.|채굴 시작|발사|버리기|자석|계속|재시도|다음|완료|시간 종료|광차|밧줄|힘|햇빛 광산|바위 동굴|수정 동굴|유적|용암 지대|심연의 보물|단계|최고|새 게임|수집|실패|일시 정지|성공|무작위"
};
function startMine(){
 const k="gold_rail", w=railCopy[lang].split("|"), targets=[500,1000,1500,2200,3000,4000],
 icons=["🪨","🪙","🟡","🪙","💎","💰","🧨","🏺","🎁"],
 values=[10,50,100,300,500,0,0,1000,200], weights=[4,1,1.3,4,.8,2,1,3,1],
 radii=[21,13,16,26,16,19,17,20,17], random=n=>Math.floor(Math.random()*n);
 let s=loadGame(k),active=false,dir=0,previous=0,saveTime=0,flash=0;
 if(s?.version!==2){
 if(s)storeGame(k+"-legacy",s);
 s={version:2,l:0,cash:0,gear:[0,0,0],relics:0,best:0};
 reset()
 }

 // Include the price tag below each sprite and leave a gutter between items.
 function clearSpot(o,others){
 const r=radii[o.type];
 return o.x>=r+4&&o.x<=596-r&&o.y>=120&&o.y+r+19<=480&&others.every(b=>
 Math.abs(o.x-b.x)>=Math.max(20,r)+Math.max(20,radii[b.type])+8||
 Math.abs(o.y-b.y)>=r+radii[b.type]+22);
 }
 function spawn(){
 const candidates=[];
 for(let x=38;x<=563;x+=75){
 let y=120;
 const o={type:Math.random()<.5?8:0,x,y};
 if(!clearSpot(o,s.items))continue;
 while(y<430&&clearSpot({...o,y:y+1},s.items))y++;
 if(y>=135)candidates.push({...o,fall:y})
 }
 if(candidates.length)s.items.push(candidates[random(candidates.length)])
 }
 // Repair only conflicting positions from earlier saves.
 const placed=[];
 for(const o of s.items){
 if(o.fall===1)o.fall=0;
 if(!clearSpot(o,placed)){
 let best=null,d=Infinity;
 for(let y=145;y<=415;y+=90)for(let x=38;x<=563;x+=75){
 const dist=Math.hypot(o.x-x,o.y-y);
 if(dist<d&&clearSpot({...o,x,y},placed)){best={x,y};d=dist}
 }
 if(!best)continue;
 Object.assign(o,best,{fall:0})
 }
 placed.push(o)
 }
 s.items=placed;
 let burst;
 function reelTime(){
 const weight=Math.max(1,...s.cargo.map(o=>weights[o.type]));
 const drag=s.cargo.some(o=>o.type===0)?3.4:weight>=3?1.65:0;
 return (drag+Math.max(0,s.len-32)*weight/355)/(1+.22*s.gear[2])
 }
 function reset(){
 Object.assign(s,{phase:"play",points:0,time:[60,60,60,75,75,90][s.l],x:300,t:0,a:0,len:32,mode:0,bombs:3,mag:2,boost:false,combo:0,items:[],cargo:[],msg:"",event:13});
 const bag=[0,1,2,3,4,5,6,2,3,4,3,2,4,0,1,3,4,2,0,3,2,1,4,s.l>=2?7:5,3,4,0,2,3,2,1,3];
 // Keep the first layer light on diamonds so deeper shots pay off.
 for(let i=0;i<8;i++)if(bag[i]===4){let j=bag.lastIndexOf(2);bag[i]=2;bag[j]=4}
 for(let i=0;i<32;i++){
 let type=bag.splice(random(i<8?8-i:bag.length),1)[0];
 s.items.push({type,x:38+75*(i%8)+random(11)-5,y:145+90*Math.floor(i/8)+random(13)-6})
 }
 save()
 }
 function save(result){remember(k,s,result)}
 show('<div id="mine"><h2>'+words()[0]+'</h2><div id="mh"></div><div class="shaft"><canvas width="1200" height="960"></canvas><div id="shop"></div></div><div id="log" aria-live="polite"></div><div id="tools"></div><div id="catalog"></div></div>');
 const box=$("#mine"),cv=box.querySelector("canvas"),c=cv.getContext("2d"),shop=$("#shop"),tools=$("#tools");
 c.scale(2,2);
 const button=(id,label)=>'<button data-op="'+id+'">'+label+'</button>';
 tools.innerHTML=button("L","◀")+button("cast",w[3])+button("R","▶")+button("drop","💣")+button("mag","🧲")+button("pause","Ⅱ");
 $("#catalog").innerHTML=icons.map((v,i)=>'<span>'+(i===3?"🟡×3":v)+" "+(i===5?"50–800":i===6?"💥":values[i])+'</span>').join("");
 const price=i=>[150,200,300][i]*(1+s.gear[i]);
 function panel(){
 shop.hidden=active;
 tools.hidden=s.phase!=="play";
 let done=s.phase==="win",end=done&&s.l===5;
 shop.innerHTML="<strong>"+(done?"🏆 "+w[end?9:26]:s.phase==="fail"?w[10]:w[14+s.l])+"</strong>"+
 (done||s.phase==="fail"?"★ "+s.points+" / "+targets[s.l]+" · 🪙 "+s.cash:"💣 "+w[4]+" · 🧲 "+w[5])+
 (done&&!end?'<div>'+s.gear.map((v,i)=>button(i,w[11+i]+" "+(v===3?"MAX":"↑ "+price(i)))).join("")+'</div>':"")+
 button("go",w[done?end?22:8:s.phase==="fail"?7:s.t?6:2]);
 shop.querySelectorAll(":scope > div > button").forEach((b,i)=>b.disabled=s.gear[i]>=3||price(i)>s.cash);
 }
 function pause(){active=false;dir=0;save();panel();draw()}
 function cast(){
 if(!active||s.mode)return;
 s.mode=1;dir=0;save()
 }
 function action(op){
 if(op==="go"){
 if(s.phase==="win"){if(++s.l===6){s.l=0;s.gear=[0,0,0];s.cash=0}reset()}
 else if(s.phase==="fail")reset();
 active=true;previous=performance.now();panel();draw();used(k+(s.t?"_resume":"_start"));return
 }
 if(s.phase==="win"&&["0","1","2"].includes(op)&&s.cash>=price(+op)&&s.gear[op]<3){
 s.cash-=price(+op);s.gear[op]++;save();panel();used(k+"_upgrade");return
 }
 if(!active)return;
 if(op==="pause")pause();
 if(op==="cast")cast();
 if(op==="mag"&&s.mag&&!s.mode){s.boost=!s.boost;save()}
 if(op==="drop"&&s.cargo.length&&s.bombs){burst={x:s.x+Math.sin(s.a)*s.len,y:72+Math.cos(s.a)*s.len+12,t:s.t};
 s.bombs--;s.cargo=[];s.combo=0;s.len=32;s.mode=0;s.boost=false;s.msg="💣 "+w[4]+" · +0";flash=.65;save();draw();used(k+"_drop")}
 }
 box.onclick=e=>action(e.target.closest("button")?.dataset.op);
 cv.onpointerdown=cast;
 tools.onpointerdown=e=>{
 const op=e.target.dataset.op;
 if(op==="L"||op==="R"){dir=op==="L"?-1:1;e.target.setPointerCapture(e.pointerId)}
 };
 tools.onlostpointercapture=tools.onpointerup=tools.onpointercancel=()=>dir=0;
 function key(e){
 if(!active||$("#about")?.open)return;
 if(e.code==="ArrowLeft"||e.code==="ArrowRight"){dir=e.type==="keyup"?0:e.code==="ArrowLeft"?-1:1;e.preventDefault()}
 if(e.code==="Space"){e.preventDefault();if(!e.repeat&&e.type==="keydown")cast()}
 }
 window.addEventListener("keydown",key);window.addEventListener("keyup",key);
 window.addEventListener("pagehide",pause);
 document.addEventListener("visibilitychange",hidden);function hidden(){if(document.hidden&&active)pause()}
 function land(){
 let base=s.cargo.reduce((v,o)=>v+o.amount,0);
 s.combo=s.cargo.some(o=>o.amount>=100)?s.combo+1:0;
 let extra=s.combo>1?50:0;
 s.msg=base?s.cargo.map(o=>icons[o.type]+o.amount).join(" + ")+(extra?" + 🔥50":"")+" = +"+(base+extra):s.cargo.length?"💥 +0":w[24];
 s.points+=base+extra;
 s.relics+=s.cargo.filter(o=>o.type===7).length;
 s.mode=0;s.cargo=[];s.len=32;s.boost=false;flash=.7;
 if(s.points>=targets[s.l])finish(true);
 else if(!s.items.length)finish(false);
 else save()
 }
 function finish(win){
 s.phase=win?"win":"fail";active=false;dir=0;
 if(win)s.cash+=s.points;
 s.best=Math.max(s.best,s.points);
 save((win?"✓ ":"✗ ")+(s.l+1)+" · "+s.points);
 used(k+(win?"_complete":"_fail"));panel()
 }
 function tick(dt){
 s.t+=dt;s.time=Math.max(0,s.time-dt);
 if(!s.time)return finish(false);
 if(s.t>=s.event){
 s.event+=14;
 spawn()
 }
 for(const o of s.items)if(o.fall){
 o.y=Math.min(o.fall,o.y+dt*76);
 if(o.y>=o.fall)o.fall=0
 }
 if(!s.mode){
 s.x=Math.max(34,Math.min(566,s.x+dir*dt*(165+60*s.gear[0])));
 s.a=1.14*Math.sin(s.t*1.32)
 }else if(s.mode===1){
 s.len+=dt*430;
 let x=s.x+Math.sin(s.a)*s.len,y=72+Math.cos(s.a)*s.len;
 const hit=s.items.find(o=>Math.hypot(o.x-x,o.y-y)<=radii[o.type]+8);
 if(hit){
 s.mode=2;
 if(s.boost){s.mag--;used(k+"_magnet")}
 let blast=hit.type===6;if(blast)s.msg="💥";
 s.items=s.items.filter(o=>{
 let d=Math.hypot(o.x-hit.x,o.y-hit.y);
 if(blast&&d<105&&(o.type===0||o.type===6)){flash=.4;return false}
 if(o!==hit&&!(s.boost&&d<110&&weights[o.type]<=1.3))return true;
 s.cargo.push({...o,amount:o.type===5?50+random(751):values[o.type]});return false
 });
 if(blast&&!s.cargo.length)s.cargo.push({...hit,amount:0});
 s.speed=Math.max(1,s.len-32)/Math.max(.01,reelTime())
 }else if(x<10||x>590||y>462||s.len>=390+65*s.gear[1])s.mode=2
 }else{
 s.len-=dt*(s.cargo.length?(s.speed||350):570);
 if(s.len<=32)land()
 }
 }
 function rect(x,y,b,h,color){c.fillStyle=color;c.fillRect(x,y,b,h)}
 function disk(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function label(t,x,y,size,color="#fff"){
 c.font="bold "+size+"px Arial";c.textAlign="center";c.fillStyle=color;c.fillText(t,x,y)
 }
 function item(o,x,y){
 const i=o.type,r=radii[i];
 disk(x,y+3,r+2,"#170e2377");
 if(i===2||i===3){
 disk(x,y,r,"#cd7124");disk(x,y-3,r-2,"#ffcb32");disk(x-r*.33,y-r*.5,r*.23,"#fff5a4")
 }else label(icons[i],x,y+r*.62,r*1.83);
 if(!s.mode||!s.cargo.includes(o)){
 rect(x-19,y+r-5,38,18,"#1d1329dd");
 label(i===5?"?":i===6?"💥":values[i],x,y+r+9,15)
 }
 }
 function draw(){
 const g=c.createLinearGradient(0,70,0,480);
 g.addColorStop(0,["#a15f42","#655779","#32748c","#93733f","#b4422c","#514592"][s.l]);g.addColorStop(1,"#1e1732");
 rect(0,0,600,480,g);
 for(let i=0;i<85;i++)disk(i*137%600,85+i*73%390,3+i%12,"#1d152323");
 
 for(let layer=0;layer<3;layer++){
 c.beginPath();c.moveTo(0,480);
 for(let x=0;x<=600;x+=30)c.lineTo(x,185+layer*92+Math.sin(x*.019+layer)*13);
 c.lineTo(600,480);c.fillStyle="#150e271f";c.fill()
 }
 for(let i=0;i<58;i++){
 let x=i*113%600,y=120+i*71%340;
 rect(x,y,2+i%4,2,"#ffdcad55")
 }
 rect(0,0,600,66,["#ffcd87","#b5c7cc","#a5e5fb","#ffcf99","#ff9667","#9584df"][s.l]);
 disk(504,26,20,"#fff5c9");
 for(let i=0;i<12;i++){
 c.beginPath();c.moveTo(i*60-60,62);c.lineTo(i*60,12+(i*17)%36);c.lineTo(i*60+58,62);
 c.fillStyle="#50234030";c.fill()
 }
 
 for(let i=0;i<12;i++){disk(53*i,72,35+i%3*8,"#b36848");rect(i*53,58,15,17,"#553440")}
 rect(0,60,600,7,"#272439");rect(0,60,600,2,"#ffe3b4");
 for(const o of s.items)item(o,o.x,o.y);
 c.save();c.translate(s.x,72);c.rotate(-s.a);
 if(!s.mode){
 c.setLineDash([6,9]);c.strokeStyle="#fff5b8bf";c.lineWidth=3;c.beginPath();c.moveTo(0,32);let reach=Math.min(390+65*s.gear[1],390/Math.cos(s.a),(s.a<0?s.x-10:590-s.x)/Math.abs(Math.sin(s.a)||.001));
 for(const o of s.items){
 const x=o.x-s.x,y=o.y-72,d=x*Math.sin(s.a)+y*Math.cos(s.a),off=x*Math.cos(s.a)-y*Math.sin(s.a),r=radii[o.type]+8;
 if(d>0&&Math.abs(off)<r)reach=Math.min(reach,d-Math.sqrt(r*r-off*off))
 }
 c.lineTo(0,reach);c.stroke();c.setLineDash([]);disk(0,reach,5,"#fff6a2")
 }
 rect(-2,-20,4,s.len+20,"#211c2e");c.translate(0,s.len);
 if(s.boost)disk(0,0,30,"#70faff77");
 c.lineWidth=9;c.strokeStyle="#ff674a";c.beginPath();c.arc(0,0,12,Math.PI,2*Math.PI);c.stroke();
 for(let x of [-16,8])rect(x,0,8,9,"#e4fcff");c.restore();
 if(s.cargo.length){
 const x=s.x+Math.sin(s.a)*s.len,y=72+Math.cos(s.a)*s.len+12;
 item(s.cargo[0],x,y);
 if(s.cargo.length>1)label("×"+s.cargo.length,x,y+7,22);
 }
 if(burst){
 const age=s.t-burst.t;
 if(age<0||age>.45)burst=null;
 else for(let i=0;i<14;i++)disk(burst.x+Math.cos(i*2.4)*age*170,burst.y+Math.sin(i*2.4)*age*170,10-age*20,i%2?"#ff6431":"#ffed63")
 }
 for(let x of [-18,18]){disk(s.x+x,52,9,"#201c33");disk(s.x+x,52,4,"#c8cedf")}
 rect(s.x-34,14,68,8,"#231c32");rect(s.x-30,18,60,29,"#282038");rect(s.x-27,21,54,23,"#ffb52e");label("◆",s.x,40,19,"#462732");for(let dx of [-19,19])disk(s.x+dx,32,3,"#8a502b");
 if(flash>0)label(s.msg||"💥",300,94,21);
 const hud=(s.l+1)+"/6 · "+w[14+s.l]+"   ★ "+s.points+"/"+targets[s.l]+"   ⏱ "+Math.ceil(s.time)+"s";
 if($("#mh").textContent!==hud)$("#mh").textContent=hud;
 const info=(s.cargo.length?s.cargo.map(o=>icons[o.type]+o.amount).join(" + ")+" · ⏳ "+((s.len-32)/(s.speed||350)).toFixed(1)+"s":s.msg||w[21]+" ★ "+s.best)+"  ·  🪙 "+s.cash+"  ·  🏺 "+s.relics;
 if($("#log").textContent!==info)$("#log").textContent=info;
 const b=tools.children;
 const warn=s.bombs&&s.cargo.length===1&&s.cargo[0].type===0;
 b[3].classList.toggle("urgent",!!warn);
 const bomb="💣 "+(warn?w[4]+" ":"")+s.bombs;
 if(b[3].textContent!==bomb)b[3].textContent=bomb;
 if(b[4].textContent!=="🧲 "+s.mag)b[4].textContent="🧲 "+s.mag;b[4].classList.toggle("armed",s.boost);
 for(let i of [0,1,2,3,4,5])b[i].disabled=!active||(i===3?!s.cargo.length||!s.bombs:i===5?false:s.mode!==0||(i===4&&!s.mag));
 }
 function frame(now){
 if(!dialog.open||!box.isConnected){
 window.removeEventListener("keydown",key);window.removeEventListener("keyup",key);window.removeEventListener("pagehide",pause);document.removeEventListener("visibilitychange",hidden);return
 }
 if(active){
 if(document.hidden||$("#about")?.open)pause();
 let dt=Math.min(.15,Math.max(0,(now-previous)/1000));flash-=dt;
 while(active&&dt>0){let step=Math.min(dt,.01);tick(step);dt-=step}
 if(now-saveTime>500){save();saveTime=now}
 draw()
 }
 previous=now;requestAnimationFrame(frame)
 }
 panel();draw();requestAnimationFrame(frame)
}

