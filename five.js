const additions = [
  [
    "pocket_reef",
    "#80dfec",
    '<path fill="#ff9c4b" d="M-42 0L-80 -32V32Z"/><ellipse rx="58" ry="42" fill="#ff884c"/><path d="M-23 -36Q-40 0 -23 36M6 -40Q-10 0 6 40" stroke="white" stroke-width="13"/><circle cx="33" cy="-9" r="6" fill="#222"/><path d="M28 10q6 9 15 0"/><circle cx="62" cy="-43" r="11" fill="white"/>',
  ],
  [
    "wobble_rangers",
    "#cab6ff",
    '<circle r="66" fill="#fff"/><circle r="50" fill="#ff7964"/><circle r="34" fill="#fff"/><circle r="17" fill="#ff7964"/><path d="M0 0L78 -69M52 -46l-2 -25 22 -17 1 20 20 2 -20 20Z" fill="#ffdd48" stroke-width="6"/>',
  ],
  [
    "scribble_courier",
    "#ade5b9",
    '<g transform="rotate(-10)"><rect x="-74" y="-49" width="95" height="79" rx="10" fill="#ffc642"/><path d="M21 -29H55L79 5V30H21Z" fill="#ff785a"/><path d="M35 -19H51L66 2H35Z" fill="white"/><path d="M-53 -9h52m-17 -15L-1 -9 -18 6"/><circle cx="-45" cy="34" r="18" fill="#363348"/><circle cx="50" cy="34" r="18" fill="#363348"/></g>',
  ],
  [
    "cloud_critter_cafe",
    "#ffd3e6",
    '<path d="M-58 9L-63 -63L-24 -42Q0 -49 24 -42L63 -63L58 9Z" fill="#ffc580"/><path d="M-27 -21v7M27 -21v7M-10 -14q10 12 20 0" stroke-width="6"/><path fill="#fff9df" d="M56 7Q105 0 70 33L50 35M-68 0H68Q62 70 0 65Q-62 70 -68 0Z"/><path d="M0 47Q-39 17 -13 15Q0 15 0 26Q0 15 13 15Q39 17 0 47" fill="#ff8875"/>',
  ],
  [
    "flip_chop",
    "#ffbc89",
    '<path d="M-76 13Q0 123 76 13Z" fill="#7bcc83"/><path d="M-60 10Q0 94 60 10Z" fill="#ff5961"/><path d="M-20 23v4M0 34v4M20 23v4"/><g transform="rotate(-22)"><path d="M-68 -42H26V-7H-34Z" fill="white"/><rect x="26" y="-44" width="59" height="23" rx="8" fill="#5b5598"/></g>',
  ],
];
const gameText = {
  zh: "口袋海湾|点击鱼前方下钩，每次深入 5 米，收集五种海洋生物。|对准游动的鱼提前下钩。没钓到本层鱼也会积累观察进度。|摇摆游侠|拖动瞄准，松开发箭。击败两波木偶守卫。|高抛越过盾牌，打断红色蓄力，优先击中绿色治疗兵。|涂鸦快递|画线连接两岸，点击发车。共 8 关。|拖动局部路面修坡，擦掉多余笔迹。闪电标记后靠惯性滑行。|云朵萌宠咖啡馆|自动接待客人，升级餐台，解锁新伙伴。|点顾客可短暂加速。回来时领取离线金币。|翻翻切切|点击或按空格翻跳，切开水果与木块，闯过五条路线。|越过条纹尖刺。到终点时对准金色区域，失误仍保留基础金币。|深入|辅助|发车|擦除|升级|领取|练习|再试|继续|下一关|完成|暂停|观察|道路有缺口|坡太陡|动力不足|画笔|开始",
  en: "Pocket Reef|Tap to cast. Dive in 5 m steps and collect five sea creatures.|Lead the moving fish. Three misses guarantee the target fish.|Wobble Rangers|Drag to aim and release to fire. Clear two waves of wooden guards.|Arc over shields, interrupt red charges and target green healers first.|Scribble Courier|Draw a road across the gap and drive through eight stages.|Redraw steep sections or erase them. Coast after the lightning marker.|Cloud Critter Café|Serve guests automatically and improve the counter to unlock helpers.|Tap guests for a short boost. Claim idle coins when you return.|Flip & Chop|Tap or press Space to flip through fruit and wood on five tracks.|Jump striped spikes. Aim for gold at the finish. Base coins stay yours.|Dive|Assist|Drive|Erase|Upgrade|Collect|Practice|Retry|Resume|Next|Complete|Pause|Sightings|Gap|Too steep|Too slow|Draw|Start",
  de: "Taschenriff|Tippe zum Angeln. Entdecke alle 5 m eine neue Art.|Halte vor. Drei Sichtungen sichern den Fang.|Wackelschützen|Zielen durch Ziehen. Besiege zwei Wellen.|Schieße über Schilde, unterbrich Rot und triff grüne Heiler zuerst.|Kritzelkurier|Zeichne Straßen für acht Lieferungen.|Korrigiere Steigungen. Ab dem Blitz rollst du ohne Motor.|Wolkencafé|Gäste werden automatisch bedient. Verbessere die Theke.|Tippe Gäste für Tempo an. Hol die Offline-Münzen ab.|Dreh und Schnitt|Tippe oder drücke die Leertaste. Schneide Obst und Holz auf fünf Strecken.|Überspringe gestreifte Spitzen. Ziele auf Gold. Münzen bleiben.|Tauchen|Hilfe|Fahren|Radieren|Ausbauen|Abholen|Üben|Nochmal|Weiter|Weiter|Fertig|Pause|Sichtungen|Lücke|Zu steil|Zu langsam|Stift|Start",
  fr: "Récif de poche|Touchez pour pêcher. Cinq espèces à découvrir par paliers de 5 m.|Anticipez le poisson. Trois observations assurent la prise.|Archers oscillants|Glissez pour viser et relâchez. Deux vagues à battre.|Tirez au-dessus des boucliers, interrompez les rouges et visez les soigneurs verts.|Coursier croquis|Tracez la route de huit livraisons.|Corrigez la pente. Après l’éclair, avancez sur votre lancée.|Café nuage|Service automatique. Améliorez le comptoir.|Touchez les clients pour accélérer. Récupérez les gains hors ligne.|Volte et coupe|Touchez ou appuyez sur Espace pour couper fruits et bois sur cinq pistes.|Sautez les pointes rayées. Visez la zone dorée. Les pièces restent.|Plonger|Aide|Rouler|Effacer|Améliorer|Relever|Essai|Rejouer|Reprendre|Suite|Terminé|Pause|Observations|Trou|Trop raide|Trop lent|Tracer|Jouer",
  es: "Arrecife de bolsillo|Toca para pescar. Descubre cinco especies cada 5 m.|Anticipa el movimiento. Tres avistamientos aseguran la captura.|Arqueros oscilantes|Arrastra para apuntar y suelta. Vence dos oleadas.|Supera escudos con tiros altos, interrumpe al rojo y elimina al sanador verde.|Mensajero a lápiz|Dibuja caminos para ocho entregas.|Corrige pendientes. Tras el rayo avanzas por inercia.|Café nube|Atiende automáticamente y mejora el mostrador.|Toca clientes para acelerar. Recoge ganancias al volver.|Gira y corta|Toca o pulsa espacio para cortar fruta y madera en cinco pistas.|Salta púas rayadas. Busca el oro al final. Conservas las monedas.|Bajar|Ayuda|Salir|Borrar|Mejorar|Cobrar|Práctica|Repetir|Seguir|Siguiente|Listo|Pausa|Avistamientos|Hueco|Pendiente|Sin impulso|Dibujar|Jugar",
  ja: "ポケットリーフ|タップで釣り、5mずつ潜って5種を集めよう。|魚の先を狙おう。3回観察で確実に捕獲。|ゆらゆら弓兵|ドラッグで狙い、離して発射。敵は2波。|盾は山なりに。赤の攻撃を止め、緑の回復役を先に狙おう。|お絵かき便|道を描いて出発。全8面。|坂を部分修正。稲妻から先は惰性で進もう。|雲の動物カフェ|自動接客でカウンターを強化しよう。|客を押すと加速。復帰時に収入を受け取ろう。|くるっとカット|タップかスペースで果物と木を切ろう。全5面。|縞のトゲを跳び越えよう。ゴールの金色はボーナス。|潜る|補助|出発|消す|強化|受取|練習|再挑戦|再開|次へ|完了|停止|観察|穴|急坂|速度不足|描く|開始",
  ko: "포켓 산호초|눌러서 낚고 5m씩 잠수해 다섯 종을 모으세요.|앞을 노리세요. 세 번 관찰하면 잡습니다.|흔들 궁수|끌어 조준하고 놓아 두 무리를 물리치세요.|방패 위로 쏘고 빨강을 방해하고 초록 치료사를 먼저 맞히세요.|낙서 배달|길을 그려 배달하세요. 총 8단계입니다.|경사를 고치세요. 번개 이후 관성으로 갑니다.|구름 동물 카페|자동 접객으로 카운터를 키우세요.|손님을 누르면 가속합니다. 오프라인 수입도 받으세요.|회전 자르기|탭 또는 스페이스로 과일과 나무를 자르세요. 총 5코스입니다.|줄무늬 가시를 피하고 금색을 노리세요. 동전은 유지됩니다.|잠수|보조|출발|지우기|강화|받기|연습|재시도|계속|다음|완료|정지|관찰|틈|급경사|속도 부족|그리기|시작",
};
