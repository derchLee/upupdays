const arcade = [
  {
    key: "gold_rail",
    color: "#ffcb88",
    cover:
      '<path d="M-85 -64H85M0 -64V-21"/><path d="M-42 -23V13a42 42 0 0 0 84 0v-36H15V13a15 15 0 0 1-30 0v-36Z" fill="#fc5540"/><path d="M-42 -8h27m30 0h27"/><path d="M-14 -20L0 -37L14 -20L0 -4Z" fill="#fff26a"/>',
  },
  {
    key: "block_pop",
    color: "#b1e3f7",
    cover:
      '<g transform="rotate(-10)">' +
      ["#ff795d", "#ffd951", "#b8a3ff", "#69d5ad"]
        .map(
          (c, i) =>
            '<g transform="translate(' +
            ((i % 2) * 64 - 32) +
            " " +
            (i < 2 ? -32 : 32) +
            ')"><rect x="-30" y="-30" width="60" height="60" rx="13" fill="' +
            c +
            '"/><path d="M-10 -5v4m20 -4v4M-7 8q7 8 14 0"/></g>',
        )
        .join("") +
      "</g>",
  },
  {
    key: "mocha_mart",
    color: "#ffc5d7",
    cover:
      '<path d="M40 -21Q106 -29 73 16Q62 28 40 24" fill="#fff"/><path d="M-60 -34H52Q53 57 -4 57Q-60 57 -60 -34Z" fill="#fff9e3"/><ellipse cx="-4" cy="-34" rx="56" ry="15" fill="#a15b37"/><path d="M-18 0v6m28 -6v6M-13 17q9 10 18 0M-76 57H71M-18 -54l-4 -9 5 -10M10 -54l-4 -9 5 -10"/>',
  },
];
const arcadeText = {
  zh: "黄金矿工·磁轨|移动矿车，等抓钩瞄准后点击发射。抓到的第一件物品越重，收线越慢。|方块爆破·十二步|点击相邻同色块，至少两块。得分等于消除数量的平方。|摩卡小铺|从左到右按订单配料，连续配对加分。失误三次关店。|吸取|再来一局|最高分|本局得分",
  en: "Gold Rail Miner|Drive the cart and tap to cast. The first object caught slows the reel according to its weight.|Block Pop 12|Tap groups of 2 or more matching tiles. Score the group size squared.|Mocha Mart|Fill orders from left to right. Streaks earn more. Three mistakes close the shop.|Pull|Play again|Best|Score",
  de: "Goldschürfer|Bewege die Lore und tippe zum Auswerfen. Der erste Treffer zählt. Schweres bremst die Winde.|Block Knall 12|Tippe auf Gruppen ab zwei gleichen Steinen. Punkte = Anzahl zum Quadrat.|Mokka Markt|Bestellungen von links nach rechts erfüllen. Serien geben Bonuspunkte. Drei Fehler beenden die Runde.|Ziehen|Noch einmal|Rekord|Punkte",
  fr: "Mineur magnétique|Déplacez le wagon et touchez pour lancer. La première prise ralentit le treuil selon son poids.|Blocs Pop 12|Touche au moins deux blocs identiques voisins. Score = taille du groupe au carré.|Marché Moka|Suis la commande de gauche à droite. Les séries rapportent plus. Trois erreurs et la boutique ferme.|Attirer|Rejouer|Record|Score",
  es: "Minero magnético|Mueve la vagoneta y toca para lanzar. El peso del primer objeto atrapado frena el cable.|Bloques Pop 12|Toca grupos de dos o más bloques iguales. Puntos = tamaño del grupo al cuadrado.|Mercado Moca|Sigue el pedido de izquierda a derecha. Las rachas dan puntos extra. Tres fallos y cierras.|Extraer|Repetir|Récord|Puntos",
  ja: "黄金マイナー|台車を動かしてタップで発射。最初に当たった物が重いほど回収が遅くなります。|ブロックポップ12|同じ色が2個以上つながった所をタップ。消した数の2乗が得点。|モカマート|注文を左から順にタップ。連続正解でボーナス。ミス3回で閉店。|引く|もう一度|最高点|得点",
  ko: "황금 광부|광차를 움직이고 탭하여 발사하세요. 처음 닿은 물체가 무거울수록 회수가 느려요.|블록 팡 12|같은 색이 두 개 이상 붙은 곳을 눌러요. 개수의 제곱만큼 득점해요.|모카 마트|주문을 왼쪽부터 맞추세요. 연속 성공 시 보너스, 실수 세 번이면 마감해요.|뽑기|다시 하기|최고점|점수",
};
function words() {
  return arcadeText[lang].split("|");
}
function playCard(i) {
  if (i === 4) game();
  else launch(i - 5);
}
function launch(n) {
  if(n===0)return startMine();
  if(n===2 && new URLSearchParams(location.search).get("mode")!=="classic")return mochaGame();
  const { key, color } = arcade[n],
    pick = (k) => Math.floor(Math.random() * k);
  let score = 0,
    left = [8, 12, 6][n],
    last = -1,
    combo = 0,
    lives = 3,
    delta = "",
    lane = 0,
    tick = 0,
    best = 0,
    finished = false;
  const grid = Array.from({ length: 36 }, () => pick(4)),
    order = [],
    foods = ["☕", "🥛", "🍯", "🍓", "🍫"];
  function refill() {
    order.length = 0;
    for (let j = 0; j < 3 + Math.floor((6 - left) / 2); j++)
      order.push(pick(5));
  }
  refill();
  const prior = dialog.open ? null : loadGame(key);
  if (prior) {
    ({ score, left, last, combo, lives, lane, tick } = prior);
    grid.splice(0, 36, ...prior.grid);
    order.splice(0, order.length, ...prior.order);
  }
  let shield = prior?.shield || false,
    slow = false,
    slowUntil = 0;
  function persist() {
    remember(
      key,
      finished
        ? null
        : { shield, score, left, last, combo, lives, lane, tick, grid, order },
      finished ? (n === 2 ? (lives ? "✓ " : "✗ ") + score : score) : undefined,
    );
  }
  try {
    best = Number(localStorage.getItem(key)) || 0;
  } catch {}
  show(
    '<div id="arc"><h2></h2><p></p><div id="meter"></div><div id="field"></div><div id="result" aria-live="polite"></div><button id="again" class="pill"></button></div>',
  );
  const field = $("#field"),
    box = $("#arc");
  function group(i) {
    const set = new Set([i]);
    for (const j of set)
      for (const k of [j - 6, j + 6, j - 1, j + 1])
        if (grid[k] === grid[i] && Math.abs((k % 6) - (j % 6)) <= 1) set.add(k);
    return set;
  }
  function ensure() {
    if (!grid.some((_, i) => group(i).size > 1)) grid[1] = grid[0];
  }
  if (n === 1) ensure();
  persist();
  const extra = power("bonus", [E[29] + " ×1", E[30], E[31]][n], box, () => {
    if (finished) return;
    if (n === 1) {
      const best = grid
        .map((_, i) => group(i))
        .sort((a, b) => b.size - a.size)[0];
      for (const i of best)
        field.querySelectorAll("button")[i].classList.add("hinted");
      $("#result").textContent = best.size + "² = " + best.size ** 2;
      used(key + "_hint");
    }
    if (n === 2) {
      shield = true;
      extra.disabled = true;
      extra.textContent = "🛡 ✓";
      persist();
      used(key + "_shield");
    }
  });
  if (shield) {
    extra.disabled = true;
    extra.textContent = shield === true ? "🛡 ✓" : "🛡 ×";
  }
  function draw() {
    extra.hidden = finished;
    const w = words();
    $("#arc h2").textContent = w[n * 2];
    $("#arc p").textContent = w[n * 2 + 1];
    $("#meter").textContent =
      "★ " +
      score +
      "   ·   " +
      (n === 2 ? "♥ " + lives + "   ·   " : "") +
      (n === 2 ? "☕ " : n === 1 ? "▦ " : "🧲 ") +
      (n === 2 ? 6 - left : left) +
      "/" +
      [8, 12, 6][n];
    $("#again").textContent = "↻ " + w[7];
    $("#result").textContent =
      (finished ? w[9] + " " + score : delta) + "   ·   " + w[8] + " " + best;
    if(n===1){
      $("#meter").innerHTML='<div><small>'+popMoves[lang]+'</small><b>'+left+'</b></div><div><small>'+w[9]+'</small><b>'+score+'</b></div><div><small>'+w[8]+'</small><b>'+best+'</b></div><aside>'+Array.from({length:12},(_,i)=>'<i class="'+(i<left?'live':'')+'"></i>').join("")+'</aside>';
      $("#result").textContent=finished?w[9]+"  ★ "+score:delta||"◆ ◆ ◆  →  3² = 9";
    }else field.style.background = color;
    if (finished) {
      field.innerHTML =
        '<div class="trophy">' +
        (!lives ? "✗ " + (6 - left) + "/6" : "🏆") +
        "<br>★ " +
        score +
        "</div>";
      return;
    }
    if (n === 2) {
      field.innerHTML =
        '<div class="ticket">' +
        order.map((i) => foods[i]).join(" ") +
        '</div><div class="tray">' +
        foods
          .map((x, i) => '<button data-i="' + i + '">' + x + "</button>")
          .join("") +
        "</div>";
    } else {
      field.innerHTML = '<div class="tiles">'+grid.map(popTile).join("")+'</div>';
    }
  }
  if(n===1){
    box.classList.add("pop");
    const actions=document.createElement("div");
    actions.className="popActions";
    actions.append(extra,$("#again"));
    box.append(actions);
    function preview(e){
      const tile=e.target.closest("button");
      if(!tile)return;
      const hit=group(+tile.dataset.i);
      field.querySelectorAll("button").forEach((el,i)=>el.classList.toggle("cluster",hit.size>1&&hit.has(i)));
    }
    field.addEventListener("pointerover",preview);
    field.addEventListener("focusin",preview);
    for(const ev of ["pointerleave","focusout"])field.addEventListener(ev,()=>field.querySelectorAll(".cluster").forEach(el=>el.classList.remove("cluster")));
  }
  box.addEventListener("translate", draw);
  $("#again").onclick = () => {

    clickEvent(key, "restart");
    launch(n);
  };
  field.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || finished) return;
    const i = Number(b.dataset.i);
    let gain = 0, popped, shade;
    if (n === 1) {
      const hit = group(i);
      if (hit.size < 2) {
        $("#result").textContent = "2+ ↔ ↕";
        return;
      }
      popped=hit;shade=grid[i];
      gain = hit.size ** 2;
      left--;
      for (let x = 0; x < 6; x++) {
        let dst = 30 + x;
        for (let j = dst; j >= 0; j -= 6)
          if (!hit.has(j)) {
            grid[dst] = grid[j];
            dst -= 6;
          }
        for (; dst >= 0; dst -= 6) grid[dst] = pick(4);
      }
      ensure();
    } else if (order[0] === i) {
      gain = 5 + Math.min(combo++, 10);
      order.shift();
      if (!order.length) {
        left--;
        gain += 20;
        refill();
      }
    } else if (shield === true) {
      shield = "spent";
      extra.textContent = "🛡 ×";
      persist();
      $("#result").textContent = "🛡 ✓";
      return;
    } else {
      lives--;
      combo = 0;
    }
    score += gain;
    delta = gain
      ? "+" + gain + (n === 2 ? "  ·  " + combo + " 🔥" : "")
      : "−1 ♥";
    if (score > best) {
      best = score;
      try {
        localStorage.setItem(key, best);
      } catch {}
    }
    if (!left || !lives) {
      finished = true;
  
      used(key + (lives ? "_complete" : "_fail"));
    }
    if(popped)delta=popped.size+"²  =  +"+gain;
    persist();
    draw();
    if(popped&&!finished)popMotion(field,popped,i,shade);
  };
  draw();
  used(key + (prior ? "_resume" : "_start"));
}
const popMoves={zh:"剩余步数",en:"Moves",fr:"Coups",de:"Züge",es:"Jugadas",ja:"残り手数",ko:"남은 횟수"};
function popTile(v,i){
 const face=[
 '<path d="M14 25v4m20-4v4M20 30q4 7 8 0"/>',
 '<path d="M11 28q3-6 6 0m14 0q3-6 6 0"/><ellipse cx="24" cy="31" rx="2" ry="2.5" fill="currentColor"/>',
 '<path d="M14 25v4m17-4 5 2-5 2M20 30q4 9 8 0Z" fill="currentColor"/>',
 '<path d="M14 25v4m20-4v4m-15 1q2 5 5 0 3 5 5 0"/>'
 ][v];
 return '<button class="jelly j'+v+'" data-i="'+i+'" aria-label="'+["◆","●","♥","✦"][v]+' '+(i+1)+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 14Q6 6 14 6h5" stroke="white" opacity=".72" stroke-width="3.4" stroke-linecap="round" fill="none"/><text x="30" y="15" text-anchor="middle" fill="white" font-size="13">'+["◆","●","♥","✦"][v]+'</text><g fill="#d5466266"><ellipse cx="10" cy="32" rx="4" ry="2"/><ellipse cx="38" cy="32" rx="4" ry="2"/></g><g fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">'+face+'</g></svg></button>'
}
function popMotion(field,hit,index,shade){
 if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const cells=field.querySelectorAll("button");
 if(!cells.length)return;
 const stride=cells[6].offsetTop-cells[0].offsetTop;
 for(let x=0;x<6;x++){
  let gap=0,dst=30+x;
  function drop(i){
   if(!gap)return;
   cells[i].animate([{transform:"translateY(-"+stride*gap+"px)"},{transform:"translateY(3px) scaleY(.94)",offset:.8},{transform:"none"}],{duration:220+gap*35,easing:"ease-in"});
  }
  for(let i=dst;i>=0;i-=6){
   if(hit.has(i)){gap++;continue}
   drop(dst);dst-=6;
  }
  for(;dst>=0;dst-=6)drop(dst)
 }
 function fx(i,txt,frames,ms){
  const el=document.createElement("span"),tile=cells[i];
  el.textContent=txt;el.className="popFx j"+shade;
  el.style.left=(tile.offsetLeft+tile.offsetWidth/2)+"px";
  el.style.top=(tile.offsetTop+tile.offsetHeight/2)+"px";
  field.append(el);
  el.animate(frames,{duration:ms,easing:"ease-out"}).onfinish=()=>el.remove()
 }
 for(const i of hit)for(let j=0;j<4;j++){
  const a=j*Math.PI/2+i;
  fx(i,"",[{transform:"scale(.4)"},{transform:"translate("+Math.cos(a)*31+"px,"+Math.sin(a)*31+"px) rotate(135deg)",opacity:0}],340)
 }
 fx(index,"+"+hit.size**2,[{transform:"translate(-50%,-30%) scale(.6)"},{transform:"translate(-50%,-60%) scale(1.12)",offset:.25},{transform:"translate(-50%,-100%)",opacity:0}],760)
}
