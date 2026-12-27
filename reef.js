const extras = {
  zh: "探索六片海域，收集 54 种生物与宝物。|点击抛竿，左右拖动或按方向键控制鱼钩。下沉和收线都能捕获，满载自动返回。|每层 9 种物品都需达标，✦ 标记仍需捕获的目标。金币不影响深度。|阳光浅滩|珊瑚花园|蓝色海湾|沉船遗迹|深海峡谷|神秘深渊|抛竿|鱼线|容量|收线速度|幸运|图鉴|本次收获|新发现|暂停|继续|满级|提示|撤销|护盾|瞄准放慢时间|连击|已收集|距离目标|点击高亮格，连通全盘|看牌 2 秒|慢速|最优组合|免错一次|归位|全图鉴达成",
  en: "Explore six seas and collect 54 creatures and treasures.|Cast and steer by dragging or using arrow keys. Catch on the way down and up. A full hook returns automatically.|Meet the quota for all 9 items. ✦ marks needed catches. Depth is independent of coins.|Sunlit Shoal|Coral Garden|Blue Bay|Shipwreck|Deep Canyon|Midnight Abyss|Cast|Line|Capacity|Reel speed|Luck|Collection|Haul|New|Pause|Resume|Max|Hint|Undo|Shield|Slow aim|Combo|Collected|Target|Light the board|Peek 2s|Slow|Best group|Free mistake|In place|Collection complete",
  de: "Sechs Meere und 54 Tiere und Schätze.|Auswerfen und durch Ziehen oder Pfeiltasten lenken. Fange in beide Richtungen.|Erfülle alle 9 Fangziele. ✦ markiert fehlende Fänge. Münzen bestimmen die Tiefe nicht.|Sandbank|Korallen|Bucht|Wrack|Schlucht|Abgrund|Angeln|Leine|Kapazität|Tempo|Glück|Sammlung|Fang|Neu|Pause|Weiter|Max|Tipp|Zurück|Schild|Zeitlupe|Serie|Gesammelt|Ziel|Licht|Aufdecken 2s|Langsam|Beste Gruppe|Freifehler|Richtig|Sammlung komplett",
  fr: "Six mers et 54 espèces et trésors.|Lancez et dirigez en glissant ou avec les flèches. Pêchez à la descente et à la remontée.|Atteignez les 9 objectifs. ✦ indique les prises nécessaires. Les pièces ne déterminent pas la profondeur.|Plage|Corail|Baie|Épave|Canyon|Abysse|Lancer|Ligne|Capacité|Vitesse|Chance|Collection|Prises|Nouveau|Pause|Reprendre|Max|Indice|Annuler|Bouclier|Visée lente|Série|Trouvé|But|Lumière|Voir 2s|Lent|Meilleur groupe|Erreur gratuite|En place|Collection complète",
  es: "Seis mares y 54 criaturas y tesoros.|Lanza y arrastra o usa las flechas. Pesca al bajar y subir.|Cumple las 9 metas. ✦ indica lo que falta. Las monedas no determinan la profundidad.|Playa|Coral|Bahía|Naufragio|Cañón|Abismo|Lanzar|Sedal|Capacidad|Velocidad|Suerte|Colección|Captura|Nuevo|Pausa|Seguir|Máx|Pista|Deshacer|Escudo|Apuntar lento|Racha|Hallados|Meta|Luz|Ver 2s|Lento|Mejor grupo|Error gratis|En su sitio|Colección completa",
  ja: "6つの海で生き物と宝物を54種集めよう。|投げてドラッグか矢印キーで操作。上下とも捕獲、満杯で自動回収。|9種類すべての目標数を達成しよう。✦は不足分。深度はコインと無関係です。|浅瀬|サンゴ|青い湾|沈没船|海底谷|深淵|投げる|釣り糸|容量|速度|幸運|図鑑|釣果|新発見|停止|再開|最大|ヒント|戻す|盾|照準スロー|連続|収集|目標|光|2秒見る|低速|最大グループ|ミス免除|正位置|図鑑完成",
  ko: "여섯 바다에서 생물과 보물 54종을 모으세요.|던진 후 드래그나 방향키로 이동하세요. 오르내릴 때 모두 잡습니다.|9종 모두 목표 수량을 채우세요. ✦는 부족한 종류입니다. 코인은 수심에 영향을 주지 않습니다.|해변|산호|푸른 만|난파선|협곡|심해|던지기|낚싯줄|용량|속도|행운|도감|수확|신규|정지|계속|최대|힌트|취소|방패|느린 조준|연속|수집|목표|불빛|2초 보기|느리게|최대 그룹|실수 면제|제자리|도감 완성",
};
function reefGame() {
  const key = "pocket_reef",
    old = loadGame(key),
    s =
      old?.version === 2
        ? old
        : {
            version: 2,
            cash: old?.cash || 0,
            zone: old?.lv || 0,
            gear: [old?.lv || 0, 0, 0, 0],
            book: {},
            casts: 0,
          };
  const icons = [
    "🐟 🦐 🦀 🐚 🪸 🥾 🪙 🐌 🦪",
    "🐠 🐡 ⭐ 🦞 🪼 🧽 🪶 🐢 🫧",
    "🐬 🐳 🦭 🐋 🦈 🐧 🪿 🦑 🐙",
    "⚓ 🗝️ 🏺 🧭 💍 🏴‍☠️ 🪞 🗺️ 💰",
    "🪨 🦴 🦷 🐍 🐊 🪲 🧊 🔮 💎",
    "🪐 🌙 🌀 🐉 🦕 🧿 🧜 🪄 👑",
  ].flatMap((x) => x.split(" "));
  const labels =
    "银鳞鱼 小虾 沙蟹 贝壳 珊瑚 旧靴 金币 海螺 珍珠贝 小丑鱼 河豚 海星 龙虾 水母 海绵 羽毛 海龟 彩虹泡泡 海豚 蓝鲸 海豹 座头鲸 鲨鱼 企鹅 大雁 鱿鱼 章鱼 铁锚 铜钥匙 双耳瓶 罗盘 戒指 海盗旗 古镜 藏宝图 金袋 礁石 骸骨 鲨齿 海蛇 鳄鱼 宝石虫 冰晶 水晶球 钻石 星环 月石 漩涡 海龙 海怪 神秘眼 人鱼 魔杖 王冠".split(
      " ",
    );
  if (old && !old.version)
    old.caught?.forEach((qty, i) => {
      if (qty) s.book[[0, 9, 10, 25, 26][i]] = { qty, kg: 0 };
    });
  const depths = [10, 30, 60, 100, 200, 500],
    palette = [
      "#2cc8c6",
      "#16b6cb",
      "#248ed8",
      "#4872b4",
      "#4653a3",
      "#5e429c",
    ];
  const english =
    "Silverfish|Shrimp|Crab|Shell|Coral|Boot|Coin|Snail|Oyster|Clownfish|Puffer|Starfish|Lobster|Jellyfish|Sponge|Feather|Turtle|Bubbles|Dolphin|Whale|Seal|Humpback|Shark|Penguin|Goose|Squid|Octopus|Anchor|Key|Amphora|Compass|Ring|Pirate flag|Mirror|Treasure map|Gold|Rock|Bone|Tooth|Snake|Crocodile|Beetle|Ice|Crystal ball|Diamond|Saturn|Moon|Vortex|Dragon|Dinosaur|Evil eye|Mermaid|Wand|Crown".split(
      "|",
    );
  const total = () => Object.keys(s.book).length,
    price = (i) => [0, 55, 45, 65][i] * (s.gear[i] + 1),
    limits = [5, 4, 3, 4];
  const offline = Math.min(
    8,
    Math.floor(Math.max(0, Date.now() - (old?.at || Date.now())) / 120000),
  );
  s.cash += offline;
  show(
    '<div id="reef"><h2>' +
      wReef(0) +
      '</h2><div id="zones"></div><div id="seaStats"></div><div id="activeTool"></div><canvas width="1200" height="720" tabindex="0"></canvas><div id="haul" aria-live="polite"></div><div id="rod"></div><div id="lineStatus"></div><div id="gear"></div><div id="tackle"></div><details open id="journal"><summary></summary><div id="finds"></div></details><div id="reefHistory"></div></div>',
  );
  function wReef() {
    return gameText[lang].split("|")[0];
  }
  const cv = $("#reef canvas"),
    c = cv.getContext("2d"),
    W = 600,
    H = 360;
  c.scale(2, 2);
  let t = 0,
    prev = performance.now(),
    paused = false,
    automatic = false,
    hook = null,
    targets = [],
    direction = 0,
    drag = false;
  const clamp = (x) => Math.max(24, Math.min(576, x));
  const value = (i) =>
    [6, 7, 9, 10, 12, 13, 18, 22, 35][i % 9] + Math.floor(i / 9) * 3;
  const stars = (i) => "★".repeat(1 + Math.floor((i % 9) / 3));
  const translated={"de":"Silberfisch|Garnele|Krabbe|Muschel|Koralle|Stiefel|Münze|Schnecke|Auster|Clownfisch|Kugelfisch|Seestern|Hummer|Qualle|Schwamm|Feder|Schildkröte|Blasen|Delfin|Blauwal|Robbe|Buckelwal|Hai|Pinguin|Gans|Kalmar|Krake|Anker|Schlüssel|Amphore|Kompass|Ring|Piratenflagge|Spiegel|Schatzkarte|Goldsack|Fels|Knochen|Zahn|Schlange|Krokodil|Käfer|Eis|Kristallkugel|Diamant|Saturn|Mond|Wirbel|Drache|Dinosaurier|Amulett|Meerjungfrau|Zauberstab|Krone","fr":"Poisson argenté|Crevette|Crabe|Coquillage|Corail|Botte|Pièce|Escargot|Huître|Poisson-clown|Poisson-globe|Étoile de mer|Homard|Méduse|Éponge|Plume|Tortue|Bulles|Dauphin|Baleine bleue|Phoque|Baleine à bosse|Requin|Manchot|Oie|Calmar|Poulpe|Ancre|Clé|Amphore|Boussole|Bague|Drapeau pirate|Miroir|Carte au trésor|Sac d’or|Roche|Os|Dent|Serpent|Crocodile|Scarabée|Glace|Boule de cristal|Diamant|Saturne|Lune|Tourbillon|Dragon|Dinosaure|Amulette|Sirène|Baguette|Couronne","es":"Pez plateado|Camarón|Cangrejo|Concha|Coral|Bota|Moneda|Caracol|Ostra|Pez payaso|Pez globo|Estrella de mar|Langosta|Medusa|Esponja|Pluma|Tortuga|Burbujas|Delfín|Ballena azul|Foca|Ballena jorobada|Tiburón|Pingüino|Ganso|Calamar|Pulpo|Ancla|Llave|Ánfora|Brújula|Anillo|Bandera pirata|Espejo|Mapa del tesoro|Bolsa de oro|Roca|Hueso|Diente|Serpiente|Cocodrilo|Escarabajo|Hielo|Bola de cristal|Diamante|Saturno|Luna|Remolino|Dragón|Dinosaurio|Amuleto|Sirena|Varita|Corona","ja":"銀魚|エビ|カニ|貝殻|サンゴ|長靴|金貨|巻貝|真珠貝|クマノミ|フグ|ヒトデ|ロブスター|クラゲ|海綿|羽根|ウミガメ|泡|イルカ|シロナガスクジラ|アザラシ|ザトウクジラ|サメ|ペンギン|ガチョウ|イカ|タコ|いかり|鍵|つぼ|羅針盤|指輪|海賊旗|鏡|宝の地図|金袋|岩|骨|歯|ヘビ|ワニ|甲虫|氷|水晶玉|ダイヤ|土星|月|渦|竜|恐竜|お守り|人魚|魔法の杖|王冠","ko":"은빛 물고기|새우|게|조개|산호|장화|금화|소라|진주조개|흰동가리|복어|불가사리|바닷가재|해파리|해면|깃털|바다거북|거품|돌고래|대왕고래|물범|혹등고래|상어|펭귄|거위|오징어|문어|닻|열쇠|항아리|나침반|반지|해적기|거울|보물지도|금화 주머니|바위|뼈|이빨|뱀|악어|딱정벌레|얼음|수정구|다이아몬드|토성|달|소용돌이|용|공룡|부적|인어|마법 지팡이|왕관"}[lang]?.split("|");const name = (i) =>
    lang === "zh" ? labels[i] : lang === "en" ? english[i] : translated[i];
  function save() {
    s.at = Date.now();
    storeGame(key, s);
  }
  function button(parent, id, text, fn) {
    const b = document.createElement("button");
    b.textContent = text;
    b.dataset.key = "reef_" + id;
    b.onclick = fn;
    $(parent).append(b);
    return b;
  }
  const quota = zone => zone+2;
  const needed = id => (s.book[id]?.qty||0)<quota(Math.floor(id/9));
  function populate() {
    const base = s.zone * 9,
      missing = Array.from({ length: 9 }, (_, i) => base + i).filter(
        needed,
      );
    let forced =
      missing[Math.floor(Math.random() * missing.length)] ??
      base + Math.floor(Math.random() * 9);
    const lead=Math.floor(Math.random()*4);
    targets = Array.from({ length: 12 }, (_, i) => {
      let id =
        base +
        (i < 9
          ? i
          : Math.random() < 0.12 + 0.17 * s.gear[3]
            ? 6 + Math.floor(Math.random() * 3)
            : Math.floor(Math.random() * 6));
      if (i === lead) id = forced;
      else if (i === forced - base) id = base+lead;
      return {
        id,
        x: 75 + (i % 4) * 145 + (Math.random() - 0.5) * 46,
        y: 117 + Math.floor(i / 4) * 77 + (i % 2) * 27,
        v: (Math.random() * 24 + 14) * (i % 2 ? 1 : -1),
        off: i * 3,
      };
    });
  }
  const zones = depths.map((m, i) =>
    button("#zones", "zone_" + i, "", () => {
      if (hook || i > s.gear[0]) return;
      s.zone = i;
      populate();
      $("#haul").textContent = "";
      refresh();
      save();
    }),
  );
  const cast = button("#rod", "cast", E[9], () => start(300)),
    pause = button("#rod", "pause", E[17], () => {
      automatic = false;
      toggle(!paused);
    });
  const autoLabel = {zh:"自动升级",en:"Auto upgrade",de:"Auto-Upgrade",fr:"Amélioration auto",es:"Mejora automática",ja:"自動強化",ko:"자동 강화"}[lang];
  const symbols = ["🎣","🪝","⚡","🍀"];
  function nextUpgrade() {
    let next = -1;
    limits.forEach((max,i) => {
      if (i>0 && s.gear[i]<max && (next<0 || s.gear[i]<s.gear[next])) next=i;
    });
    return next;
  }
  function upgradeGear() {
    let spent=0;
    const changed=new Set();
    for (let i=nextUpgrade(); i>=0 && s.cash>=price(i); i=nextUpgrade()) {
      const cost=price(i);
      s.cash-=cost;
      spent+=cost;
      s.gear[i]++;
      changed.add(i);

      used("reef_upgrade_"+i);
    }
    const before=s.gear[0];
    while(s.gear[0]<limits[0] && collected(s.gear[0])===9){
      s.zone=++s.gear[0];
      used("reef_upgrade_0");
    }
    const unlock=s.gear[0]>before ? " · 🔓 "+E[3+s.zone]+" "+depths[s.zone]+"m" : "";
    return (spent ? " · ↑ "+[...changed].map(i=>symbols[i]).join("")+" −"+spent+" 🪙" : "")+unlock;
  }
  function collected(zone) {
    let count=0;
    for(let i=0;i<9;i++)if(!needed(zone*9+i))count++;
    return count;
  }
  const shopText={
    zh:"道具商店|每次购买可用 2 次。点击「使用」只对下一竿生效，抛竿前可取消。|购买|使用|取消|磁力环|捕获范围翻倍|幽灵钩|只抓未收集物品，集齐后正常抓取|冰封泡泡|冻结游动物品|双子钩|双钩相距 96，共用容量|黄金船|每竿金币翻倍",
    en:"Tackle shop|Two uses per purchase. Tap Use for one cast. Cancel before casting.|Buy|Use|Cancel|Magnet|Double catch radius|Ghost hook|Only new finds|Ice bubble|Freeze targets|Twin hooks|96 apart, shared capacity|Gold boat|Double coins",
    de:"Angelladen|Zwei Einsätze pro Kauf. Vor jedem Wurf aktivieren oder abbrechen.|Kaufen|Nutzen|Abbrechen|Magnet|Doppelter Radius|Geisterhaken|Nur neue Funde|Eisblase|Ziele einfrieren|Doppelhaken|96 Abstand, ein Korb|Goldboot|Doppelte Münzen",
    fr:"Boutique|Deux utilisations par achat. Activez pour un lancer. Annulation avant le lancer.|Acheter|Utiliser|Annuler|Aimant|Rayon doublé|Hameçon fantôme|Inédits seulement|Bulle de glace|Fige les cibles|Duo|Écart 96, panier commun|Bateau doré|Pièces doublées",
    es:"Tienda|Dos usos por compra. Activa para un lance. Puedes cancelar antes de lanzar.|Comprar|Usar|Cancelar|Imán|Doble alcance|Anzuelo fantasma|Solo nuevos|Burbuja de hielo|Congela objetivos|Doble anzuelo|Separación 96, cesta común|Barco dorado|Monedas dobles",
    ja:"釣具店|購入ごとに2回分。使用は次の1投のみ。投げる前に解除できます。|購入|使用|解除|磁石|捕獲範囲が2倍|幽霊の針|未発見のみ|氷の泡|動きを止める|双子の針|間隔96、容量共有|黄金船|コイン2倍",
    ko:"낚시 상점|구매당 2회. 사용을 누르면 다음 한 번만 적용됩니다. 던지기 전 취소 가능.|구매|사용|취소|자석|포획 반경 2배|유령 낚싯바늘|미수집만 포획|얼음 방울|움직임 정지|쌍둥이 바늘|간격 96, 용량 공유|황금 배|코인 2배"
  }[lang].split("|");
  s.owned ??= [];
  s.charges ??= Array.from({length:5},(_,i)=>s.owned.includes(i)?2:0);
  // A pending selection never carries over to a new page.
  s.tool = -1;
  const costs=[20,30,35,40,90], badges=["🧲","👻","🧊","🪝","👑"];
  $("#tackle").innerHTML="<strong>"+shopText[0]+"</strong><p>"+shopText[1]+"</p>";
  const shop=costs.map((cost,i)=>button("#tackle","shop_"+i,"",()=>{
    if(hook)return;
    if(!s.owned.includes(i)){
      if(s.cash<cost)return;
      s.cash-=cost;
      s.owned.push(i);
      s.charges[i]=2;
      used("reef_buy_"+i);
      $("#haul").textContent=badges[i]+" "+shopText[5+2*i]+" −"+cost+" 🪙";
    }else{
      s.tool=s.tool===i?-1:i;
      used(s.tool===-1?"reef_unequip":"reef_equip_"+i);
    }
    save();
    refresh();
  }));
  const ui={
    zh:"清空成绩|重置口袋海湾|仅清除最近成绩和单竿最高分，保留游戏进度。|将删除口袋海湾的全部存档、金币、图鉴、道具和成绩。无法撤销。|确认删除|取消|已清除|每种|达标|优先捕获未达标目标",
    en:"Clear scores|Reset Pocket Reef|Clear recent and best scores only.|Delete all Pocket Reef progress, coins, items and scores permanently.|Confirm deletion|Cancel|Cleared|Each|Met|Catch only targets below quota",
    de:"Punkte löschen|Spiel zurücksetzen|Nur letzte Ergebnisse und Rekord löschen.|Alle Spielstände, Münzen, Gegenstände und Punkte dieses Spiels endgültig löschen.|Löschen|Abbrechen|Gelöscht|Je Art|Erfüllt|Nur offene Fangziele",
    fr:"Effacer les scores|Réinitialiser le jeu|Effacer uniquement les scores récents et le record.|Supprimer définitivement la progression, les pièces, les objets et les scores de ce jeu.|Confirmer|Annuler|Effacé|Par type|Atteints|Prises manquantes uniquement",
    es:"Borrar marcas|Reiniciar juego|Borrar solo marcas recientes y récord.|Borrar para siempre el progreso, monedas, objetos y marcas de este juego.|Confirmar|Cancelar|Borrado|Por tipo|Logrados|Solo objetivos pendientes",
    ja:"記録を消去|ゲームをリセット|最近の記録と最高点だけを消去します。|このゲームの進行、コイン、道具、記録を完全に削除します。|削除する|キャンセル|削除済み|各種|達成|目標未達のみ捕獲",
    ko:"점수 삭제|게임 초기화|최근 기록과 최고 점수만 삭제합니다.|이 게임의 진행 상황, 코인, 도구와 기록을 영구 삭제합니다.|삭제 확인|취소|삭제됨|종류별|달성|목표 미달만 포획"
  }[lang].split("|");
  shopText[8]=ui[9];
  function historyMenu(){
    $("#reefHistory").replaceChildren();
    for(const i of [0,1])button("#reefHistory","history_"+i,ui[i],()=>{
      $("#reefHistory").textContent=ui[2+i];
      button("#reefHistory","cancel",ui[5],historyMenu);
      button("#reefHistory","confirm",ui[4],()=>{
        storeGame(key+"-scores",[]);
        results(key);
        s.best=0;
        if(i){
          hook=null; paused=false; automatic=false; direction=0; drag=false;
          pause.textContent=E[17];
          Object.assign(s,{gear:[0,0,0,0],zone:0,cash:0,casts:0,book:{},owned:[],charges:[0,0,0,0,0],tool:-1,finished:false});
          populate();
        }
        save();refresh();historyMenu();
        $("#haul").textContent=ui[6];
        used(i?"reef_reset":"reef_clear_scores");
      });
    });
  }
  historyMenu();
  function hookXs(){
    if(s.tool!==3)return [hook.x];
    const center=Math.max(72,Math.min(528,hook.x));
    return [center-48,center+48];
  }
  function toggle(v) {
    paused = v;
    direction = 0;
    drag = false;
    pause.textContent = v ? E[18] : E[17];
    refresh();
  }
  function refresh() {
    $("#seaStats").textContent =
      E[3 + s.zone] +
      " · " +
      depths[s.zone] +
      "m   🪙 " +
      s.cash +
      "   🪝 " +
      (hook?.bag.length || 0) +
      "/" +
      (2 + s.gear[1]);
    zones.forEach((b, i) => {
      b.disabled = !!hook || i > s.gear[0];
      b.title = E[i + 3];
      b.textContent = (i > s.gear[0] ? "🔒" : "") + depths[i] + "m";
      b.classList.toggle("picked", i === s.zone);
    });
    cast.disabled = !!hook || paused;
    shop.forEach((b,i)=>{
      const owned=s.owned.includes(i),active=s.tool===i;
      b.disabled=!!hook||(!owned&&s.cash<costs[i]);
      b.className=active?"equipped":owned?"owned":b.disabled?"":"afford";
      b.innerHTML="<span>"+badges[i]+" "+shopText[5+i*2]+"<small>"+shopText[6+i*2]+"</small></span><b>"+
        (active&&hook?"✓ "+s.charges[i]+"/2":owned?(active?"✓ "+shopText[4]:shopText[3])+" "+s.charges[i]+"/2":shopText[2]+" 🪙"+costs[i])+"</b>";
    });
    const next=nextUpgrade();
    const stat=(i,level)=>[depths[level]+"m",2+level,1+level*.25+"×",12+level*17+"%"][i];
    const count=collected(s.zone);
    $("#activeTool").textContent=s.tool<0?"":badges[s.tool]+" "+shopText[5+2*s.tool]+" · "+(s.tool===1&&count===9?"✓ 9/9":shopText[6+2*s.tool]);
    const goal=s.zone===5?"🏆":(s.zone<s.gear[0]?"🔓 ":"🔒 ")+depths[s.zone+1]+"m";
    $("#lineStatus").innerHTML=ui[7]+" ×"+quota(s.zone)+" · "+ui[8]+" "+count+"/9 → "+goal+
      '<progress value="'+count+'" max="9"></progress><br>'+(next<0?"✓ "+E[19]:
      autoLabel+" · "+E[10+next]+" → "+stat(next,s.gear[next]+1)+" · 🪙 "+s.cash+"/"+price(next)+
      '<progress value="'+s.cash+'" max="'+price(next)+'"></progress>');
    $("#gear").innerHTML=limits.map((max,i)=>
      '<div class="'+(next===i?'upNext':'')+'">'+symbols[i]+E[10+i]+" <b>"+stat(i,s.gear[i])+
      "</b> "+(s.gear[i]===max?"✓":"")+"</div>").join("");
    $("#journal summary").textContent =
      E[14] +
      " " +
      total() +
      "/54 · " +
      ui[8] +
      " " +
      count +
      "/9";
    $("#finds").innerHTML = Array.from({ length: 9 }, (_, i) => {
      let id = i + s.zone * 9,
        r = s.book[id];
      return (
        '<div><b class="' +
        (!r ? "shadow" : "") +
        '">' +
        icons[id] +
        "</b>" +
        name(id) +
        " " +
        stars(id) +
        "<br>🪙" +
        value(id) +
        "<br><strong>"+(needed(id)?"✦ ":"✓ ")+(r?.qty||0)+"/"+quota(s.zone)+"</strong>"+(r?" · "+r.kg+" kg":"") +
        "</div>"
      );
    }).join("");
  }
  function start(x) {
    if (paused || hook) return;
    if(s.tool>=0){
      const i=s.tool;
      if(s.charges[i]>0){
        if(--s.charges[i]===0)s.owned=s.owned.filter(id=>id!==i);
        save();
        used("reef_use_"+i);
      }else s.tool=-1;
    }
    hook = { frozenAt:t, x, y: 64, goal: x, bag: [], up: false };
    $("#haul").textContent = E[9] + " ↔";
    used("reef_cast");
    refresh();
  }
  function settle() {
    let sum = 0,
      items = [];
    for (const id of hook.bag) {
      const kg = Math.round((1 + Math.random() * 15) * (1 + s.zone) * 10) / 10;
      const r = (s.book[id] ??= { kg: 0, qty: 0 });
      items.push(icons[id] + (!r.qty ? "✦" : "") + kg + "kg");
      r.qty++;
      r.kg = Math.max(kg, r.kg);
      sum += value(id);
    }
    const base=sum;
    if(s.tool===4)sum*=2;
    s.cash += sum;
    s.casts++;
    s.best = Math.max(s.best || 0, sum);
    const complete = depths.every((_,zone)=>collected(zone)===9) && !s.finished;
    if (complete) s.finished = true;
    $("#haul").textContent =
      (complete ? E[33] : E[15]) + "  " + items.join(" ") + (s.tool===4?" 👑 "+base+" × 2 = ":"  ")+"+" + sum + " 🪙";

    hook = null;
    s.tool=-1;
    const fishedDepth = depths[s.zone];
    $("#haul").textContent += upgradeGear();
    save();
    remember(key, s, fishedDepth + "m +" + sum + " 🪙");
    populate();
    refresh();
    used(complete ? "reef_complete" : sum ? "reef_haul" : "reef_miss");
  }
  function move(e) {
    let r = cv.getBoundingClientRect();
    return clamp(((e.clientX - r.left) * 600) / r.width);
  }
  cv.onpointerdown = (e) => {
    if (paused) return;
    drag = true;
    cv.setPointerCapture(e.pointerId);
    if (!hook) start(move(e));
    hook.goal = move(e);
  };
  cv.onpointermove = (e) => {
    if (hook && !paused && (drag || e.pointerType === "mouse"))
      hook.goal = move(e);
  };
  cv.onpointerup = cv.onpointercancel = () => (drag = false);
  const onBlur = () => {
    if (!paused) {
      toggle(true);
      automatic = true;
    }
    save();
  };
  const onFocus = () => {
    if (automatic && !document.hidden) {
      automatic = false;
      toggle(false);
    }
  };
  addEventListener("blur", onBlur);
  addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", () =>
    document.hidden ? onBlur() : onFocus(),
  );
  addEventListener("pagehide", save);
  addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT" || paused) return;
    if (
      e.key.startsWith("Arrow") &&
      ["ArrowLeft", "ArrowRight"].includes(e.key)
    ) {
      e.preventDefault();
      direction = e.key === "ArrowLeft" ? -1 : 1;
    }
    if (e.code === "Space" && !e.repeat && e.target.tagName !== "BUTTON") {
      e.preventDefault();
      start(300);
    }
  });
  addEventListener("keyup", () => (direction = 0));
  function text(t, x, y, size, color = "#fff") {
    c.font = "bold " + size + "px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(t, x, y);
  }
  function frame(now) {
    const dt = paused ? 0 : Math.min(0.05, (now - prev) / 1000);
    prev = now;
    t += dt;
    let gradient = c.createLinearGradient(0, 60, 0, 360);
    gradient.addColorStop(0, palette[s.zone]);
    gradient.addColorStop(1, "#102447");
    c.fillStyle = "#ffe3a0";
    c.fillRect(0, 0, W, H);
    text("☀", 520, 32, 46, "#ffac40");
    text("☁", 135, 33, 52);
    text("☁", 455, 42, 35);
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= 600; x += 5)
      c.lineTo(x, 64 + 4 * Math.sin(t * 2 + x / 22));
    c.lineTo(600, H);
    c.fillStyle = gradient;
    c.fill();
    for (let i = 0; i < 32; i++) {
      c.beginPath();
      c.arc(
        (i * 137 + 8 * Math.sin(t + i)) % 600,
        340 - ((i * 53 + t * 18) % 265),
        1 + (i % 5),
        0,
        7,
      );
      c.strokeStyle = "#ceffff55";
      c.lineWidth = 1;
      c.stroke();
    }
    for (let i = 0; i < 14; i++)
      text(
        ["🪸", "🌿", "🪨", "⚓", "🪨", "💎"][i % 3 ? s.zone : 1],
        i * 48,
        349,
        34 + (i % 4) * 6,
      );
    if(s.tool>=0)text(badges[s.tool],350,34,25);
    if(s.tool===4){text("🪙 ×2",225,36,23,"#874916");text("✨",390,34,26)}
    text(s.tool===4?"🚤":"⛵", 300, 36 + 3 * Math.sin(t * 2), 57);
    if (hook) {
      if (direction) hook.goal = clamp(hook.x + direction * 320 * dt);
      hook.x += Math.max(-420 * dt, Math.min(420 * dt, hook.goal - hook.x));
      hook.y += dt * (hook.up ? -96 * (1 + s.gear[2] * 0.25) : 83);
      if (hook.y >= 316) hook.up = true;
      for(const x of hookXs()){
        c.beginPath();
        c.moveTo(300,55);
        c.lineTo(x,hook.y);
        c.lineWidth=2;
        c.strokeStyle=s.tool===3?"#ffea75":"white";
        c.stroke();
        if(s.tool===0){
          c.beginPath();c.arc(x,hook.y,58,0,Math.PI*2);
          c.fillStyle="#56f6ff44";c.fill();c.stroke();
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4+t,r=58-(t*46)%44;
            text("•",x+Math.cos(a)*r,hook.y+Math.sin(a)*r,19,"#baffff")
          }
        }
      }
      if(s.tool===2){c.fillStyle="#a8eeff35";c.fillRect(0,64,600,296)}
    }
    const ghost=s.tool===1 && collected(s.zone)<9;
    for (const obj of targets) {
      if (obj.gone) continue;
      const frozen=hook && s.tool===2;
      if(!frozen)obj.x += dt * obj.v;
      if (obj.x < 24 || obj.x > 576) {
        obj.v *= -1;
        obj.x = clamp(obj.x);
      }
      const y = obj.y + Math.sin((frozen?hook.frozenAt:t) * 2 + obj.off) * 8;
      const wanted=(s.book[obj.id]?.qty||0)+(hook?.bag.filter(id=>id===obj.id).length||0)<quota(s.zone);
      const skip=ghost&&!wanted;
      if(ghost&&wanted||frozen){
        c.beginPath();c.arc(obj.x,y,25,0,Math.PI*2);
        c.fillStyle=frozen?"#aefaff66":"#be82ff88";c.fill();
        c.strokeStyle=frozen?"#c6ffff":"#ffe2ff";c.lineWidth=2;c.stroke();
        if(frozen)text("❄",obj.x-19,y-17,21);
      }
      if(wanted)text("✦",obj.x+21,y-15,20,"#fff084");
      c.globalAlpha=skip ? 0.25 : 1;
      text(icons[obj.id], obj.x, y, 39);
      c.globalAlpha=1;
      if (
        dt &&
        hook &&
        hook.bag.length < 2 + s.gear[1] &&
        !skip && hookXs().some(x=>Math.hypot(x-obj.x,hook.y-y)<(s.tool===0?58:29))
      ) {
        obj.gone = true;
        hook.bag.push(obj.id);
        if (hook.bag.length >= 2 + s.gear[1]) hook.up = true;
        refresh();
      }
    }
    if (hook) {
      for(const x of hookXs())text(["🧲","👻","❄️","🪝","🪙"][s.tool]||"🪝",x,hook.y,35);
      text(
        hook.bag.map((i) => icons[i]).join(""),
        Math.min(517, Math.max(83, hook.x)),
        hook.y - 29,
        22,
      );
      if (hook.y <= 62 && hook.up) settle();
    }
    if (paused) {
      c.fillStyle = "#172242aa";
      c.fillRect(0, 0, W, H);
      text(E[17], 300, 180, 32);
    }
    requestAnimationFrame(frame);
  }
  const unlocked = upgradeGear();
  populate();
  refresh();
  save();
  $("#haul").textContent =
    (offline ? "☾ +" + offline + " 🪙 · " : "") +
    "✦ " +
    E[16] +
    " · " +
    words()[8] +
    " " +
    (s.best || 0) +
    " 🪙" + unlocked;
  used(old ? "reef_resume" : "reef_start");
  requestAnimationFrame(frame);
}
