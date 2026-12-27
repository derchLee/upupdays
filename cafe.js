const cafeCopy={
zh:"云端订单|休闲营业|点击传送带最上面的餐点，按从左到右的顺序完成三位萌宠的订单。|暂时不匹配的餐点会放入托盘，轮到时自动送出。托盘满后仍可直接送餐。|同一道餐点优先送给左边的顾客。不用辅助得三星。首次撤销、首次获得提示各扣一星，最低一星。|托盘|撤销|提示|订单完成|托盘堵住了，试试撤销|下一关|重玩|第 # 关|全部通关|送餐|暂存|这条路走不通，请撤销|关卡",
en:"Cloud orders|Idle café|Take the top dish from a belt. Complete each pet’s order from left to right.|Unmatched dishes wait on the tray and serve automatically. Direct matches work even with a full tray.|Ties go to the leftmost pet. Start with three stars. Undo and hints each cost one star once, minimum one.|Tray|Undo|Hint|Orders complete|Tray blocked. Undo a move.|Next|Replay|Level #|All clear|Served|Stored|Dead end. Undo a move.|Levels",
de:"Wolkenküche|Automatik|Nimm das oberste Gericht. Erfülle jede Bestellung von links nach rechts.|Das Tablett serviert zwischengelagerte Speisen automatisch. Direkte Treffer gehen auch bei vollem Tablett.|Bei Gleichstand zuerst links. Rückgängig und Tipp kosten je einmal einen der drei Sterne.|Tablett|Zurück|Tipp|Geschafft|Blockiert. Zug zurücknehmen.|Weiter|Nochmal|Stufe #|Alle geschafft|Serviert|Abgelegt|Sackgasse. Zug zurücknehmen.|Stufen",
fr:"Commandes|Café auto|Prenez le plat du haut. Servez chaque commande de gauche à droite.|Le plateau sert automatiquement les plats en attente. Le service direct reste possible même plein.|Priorité à gauche. Annuler et indice coûtent chacun une étoile sur trois, une seule fois.|Plateau|Annuler|Indice|Service fini|Plateau bloqué. Annulez.|Suite|Rejouer|Niveau #|Tout réussi|Servi|En attente|Impasse. Annulez.|Niveaux",
es:"Pedidos|Café auto|Toma el plato superior. Sirve cada pedido de izquierda a derecha.|La bandeja sirve automáticamente los platos en espera. Puedes servir directamente aunque esté llena.|Prioridad a la izquierda. Deshacer y pista restan una estrella de tres cada uno, solo una vez.|Bandeja|Deshacer|Pista|Completado|Bandeja bloqueada. Deshaz.|Siguiente|Repetir|Nivel #|Todo listo|Servido|Guardado|Sin salida. Deshaz.|Niveles",
ja:"雲の注文|放置カフェ|各列の一番上を選び、注文を左から順に届けよう。|合わない品はトレーに置き、順番が来ると自動配膳。満杯でも直接配膳できます。|同じ注文は左の客が優先。星3つから、戻す・ヒントの使用で各1回だけ星が1つ減ります。|トレー|戻す|ヒント|配膳完了|満杯です。戻してください|次へ|再挑戦|第#面|全クリア|配膳|保留|行き止まり。戻してください|ステージ",
ko:"구름 주문|자동 카페|각 줄 맨 위 음식을 골라 주문을 왼쪽부터 완료하세요.|맞지 않는 음식은 쟁반에 보관했다가 자동으로 제공해요. 꽉 차도 직접 제공할 수 있어요.|왼쪽 손님 우선. 별 3개에서 되돌리기와 힌트는 각각 처음 한 번만 별 1개를 차감해요.|쟁반|되돌리기|힌트|주문 완료|막혔어요. 되돌리세요.|다음|다시|#단계|모두 완료|제공|보관|막혔어요. 되돌리세요.|단계"
};
// Each string is a queue, with its next dish first.
function cafeMove(board,i){
 const {pets,belts,tray,cap}=board;
 if(!belts[i])return;
 const dish=belts[i][0], match=d=>pets.findIndex(p=>p[0]===d);
 if(tray.length>=cap && match(dish)<0)return;
 belts[i]=belts[i].slice(1);
 tray.push(dish);
 let served=0,j;
 while((j=tray.findIndex(d=>match(d)>=0))>=0){
   const k=match(tray.splice(j,1)[0]);
   pets[k]=pets[k].slice(1);
   served++;
 }
 return served
}
function cafeSolve(board,seen=new Set()){
 if(!board.pets.join(""))return [];
 const key=JSON.stringify(board);
 if(seen.has(key))return;
 seen.add(key);
 for(let i=0;i<board.belts.length;i++){
   const b=structuredClone(board);
   if(cafeMove(b,i)===undefined)continue;
   const path=cafeSolve(b,seen);
   if(path)return [i,...path];
 }
}
const cafeLevels=[{"pets":["02","10","21"],"belts":["01","12","20"],"cap":3,"tray":[]},{"pets":["20","13","01"],"belts":["02","03","11"],"cap":3,"tray":[]},{"pets":["00","24","21"],"belts":["01","40","22"],"cap":2,"tray":[]},{"pets":["522","314","534"],"belts":["523","344","152"],"cap":3,"tray":[]},{"pets":["113","623","160"],"belts":["236","160","311"],"cap":2,"tray":[]},{"pets":["312","651","660"],"belts":["161","560","263"],"cap":2,"tray":[]},{"pets":["2155","2450","1104"],"belts":["4012","5210","5451"],"cap":3,"tray":[]},{"pets":["1366","0452","3336"],"belts":["3215","3640","3366"],"cap":2,"tray":[]},{"pets":["2235","6162","3150"],"belts":["5230","6513","2261"],"cap":2,"tray":[]},{"pets":["26434","11620","51501"],"belts":["35021","01256","64141"],"cap":2,"tray":[]},{"pets":["42020","13304","41313"],"belts":["00012","13243","34314"],"cap":2,"tray":[]},{"pets":["46263","64421","43613"],"belts":["41244","66321","36346"],"cap":1,"tray":[]}];

function cafeOrders(){
 const key="cloud_critter_cafe", id=key+"_orders", w=cafeCopy[lang].split("|"),
 title=gameText[lang].split("|")[9],food=["☕","🥐","🍓","🍮","🧋","🍩","🍰"],
 animals=["🐱","🐰","🐻","🐼","🐶","🦊","🐹","🐨","🐯"];
 const old=loadGame(id);
 let s=old||{stars:Array(12).fill(0)},note="",hint=-1;
 function fresh(level){
   Object.assign(s,{level,board:structuredClone(cafeLevels[level]),history:[],undo:false,hint:false,win:false});
   note="";hint=-1;
 }
 if(!old)fresh(0);
 show('<div id="cafe"><h2>'+title+'</h2><nav><strong>'+w[0]+'</strong><a href="?mode=idle" data-key="cafe_idle">'+w[1]+' ↗</a></nav><div id="cafeGame"></div></div>');
 const game=$("#cafeGame");
 const save=()=>storeGame(id,s);
 const btn=(op,text,disabled=false)=>'<button data-op="'+op+'" '+(disabled?'disabled':'')+'>'+text+'</button>';
 const stars=()=>3-Number(s.undo)-Number(s.hint);
 const left=()=>s.board.pets.join("").length;
 const can=i=>cafeMove(structuredClone(s.board),i)!==undefined;
 const levelName=()=>w[12].replace("#",s.level+1);
 const trayHTML=(a,n)=>Array.from({length:n},(_,j)=>'<i>'+(a[j]===undefined?"":food[a[j]])+'</i>').join("");
 function draw(){
   const {pets,belts,tray,cap}=s.board,total=cafeLevels[s.level].pets.join("").length;
   const stuck=!s.win&&!belts.some((_,i)=>can(i));
   const count=s.stars.reduce((a,b)=>a+b,0);
   game.innerHTML='<div class="cHead"><b>'+levelName()+' / 12</b><span>🍽️ '+(total-left())+'/'+total+'</span><span>⭐ '+count+'/36</span></div>'+
    '<div class="cScene theme'+Math.floor(s.level/4)+'"><div class="awning"></div><div class="cPets">'+pets.map((p,i)=>
    '<div><div class="bubble">'+(p?trayHTML(p,p.length):"💗 ✓")+'</div><span>'+animals[(i+Math.floor(s.level/2))%animals.length]+'</span></div>').join("")+'</div></div>'+
    (s.win?'<div class="cWin"><strong>'+w[s.level===11?13:8]+'</strong><div>'+"⭐".repeat(stars())+'</div>'+btn("next",s.level===11?w[11]:w[10])+'</div>':
    '<div class="cBelts">'+belts.map((q,i)=>'<button data-op="'+i+'" class="'+(hint===i?"lit":"")+'" '+(!can(i)?'disabled':'')+'><b>'+(q?"↑ "+food[q[0]]:"✓")+'</b><span>'+trayHTML(q.slice(1),q.length? q.length-1:0)+'</span></button>').join("")+'</div>'+
    '<div class="cTray">'+w[5]+trayHTML(tray,cap)+'<small>'+"★".repeat(stars())+"☆".repeat(3-stars())+'</small></div>')+
    '<div class="cNote" role="status">'+(stuck?w[9]:note||w[2])+'</div>'+
    '<div class="cActions">'+btn("undo","↶ "+w[6],s.win||!s.history.length)+btn("hint","💡 "+w[7],s.win||stuck)+btn("retry","↻ "+w[11])+'</div>'+
    '<details><summary>'+w[17]+' · ⭐ '+count+'/36</summary><div class="levelGrid">'+s.stars.map((v,i)=>btn("L"+i,(i+1)+"<br>"+(v?"★".repeat(v):i&&!s.stars[i-1]?"🔒":"·"),i>0&&!s.stars[i-1])).join("")+'</div></details>';
 }
 game.onclick=e=>{
   const b=e.target.closest("button");
   if(!b||b.disabled)return;
   const op=b.dataset.op;
   hint=-1;note="";
   if(op==="retry"||op==="next"||op.startsWith("L")){
     const level=op==="retry"?s.level:op==="next"?(s.level+1)%12:Number(op.slice(1));
     fresh(level);
     used(key+"_"+(op==="retry"?"restart":"level_start"));
   }else if(op==="undo"){
     s.board=s.history.pop();s.undo=true;used(key+"_undo");
   }else if(op==="hint"){
     const path=cafeSolve(s.board);
     if(path){hint=path[0];s.hint=true;note="💡 ↑ "+food[s.board.belts[hint][0]]}
     else note=w[16];
     used(key+"_hint");
   }else{
     const i=Number(op),dish=s.board.belts[i][0];
     s.history.push(structuredClone(s.board));
     const n=cafeMove(s.board,i);
     note=food[dish]+" · "+(n?w[14]+" ×"+n:w[15]);
     if(n>1)used(key+"_chain");
     if(!left()){
       s.win=true;
       s.stars[s.level]=Math.max(stars(),s.stars[s.level]);
       remember(id,s,levelName()+" ★"+stars());
       used(key+"_level_complete");
       if(s.level===11)used(key+"_complete");
     }
   }
   const previous=s.history.at(-1);
   save();draw();
   if(/^\d$/.test(op)&&previous&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
     game.querySelectorAll(".cPets span").forEach((pet,i)=>{
       if(previous.pets[i]!==s.board.pets[i])pet.animate([{transform:"translateY(0)"},{transform:"translateY(-9px) rotate(-8deg)"},{transform:"translateY(0)"}],350)
     });
     game.querySelectorAll(".cTray i").forEach((slot,i)=>{
       if(slot.textContent&&previous.tray[i]!==s.board.tray[i])slot.animate([{transform:"scale(.4)"},{transform:"scale(1.18)"},{transform:"scale(1)"}],300)
     })
   }
 };
 save();draw();results(id);used(key+(old?"_orders_resume":"_orders_start"));
}
