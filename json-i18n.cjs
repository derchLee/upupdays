const keys =
  "title desc edit compare pretty check mini indent sample clear undo input output copy copied manual valid duplicate diff equal add remove modify all root missing note limit privacy confirm size depth large empty str key colon comma value extra busy failed".split(
    " ",
  );
const strings = {
  en: "JSON formatter & validator|Format, validate, minify and compare JSON in your browser.|Editor|Compare|Format|Validate|Minify|Indent|Example|Clear|Undo|Input|Output|Copy|Copied|Select and copy manually|Valid JSON|Duplicate key. Resolve before comparing.|Compare JSON|No differences|Added|Removed|Changed|All|Root|Missing|Arrays are compared by position.|Showing and filtering the first 1,000 differences.|Processed locally. Refreshing clears your data.|Switching languages clears your input. Continue?|Input exceeds 2 MiB|Maximum depth is 256|Output exceeds 16 MiB. Reduce indentation.|Enter JSON|Invalid string or escape|Expected a quoted key|Expected a colon|Expected a comma or closing bracket|Expected a JSON value|Unexpected trailing content|Processing…|Processing failed",
  zh: "JSON 格式化与校验|在浏览器中格式化、校验、压缩和对比 JSON 内容。|格式化与校验|内容对比|格式化|校验|压缩为一行|缩进|载入示例|清空|撤销|输入|处理结果|复制|已复制|请手动选择并复制|JSON 有效|存在重复键，对比前请先处理。|开始对比|内容相同|新增|删除|修改|全部|根节点|缺失|数组按位置比较。|仅展示和筛选前 1,000 条差异。|仅在本地处理，刷新页面后清空。|切换语言将清空输入，继续吗？|输入超过 2 MiB|嵌套不能超过 256 层|输出超过 16 MiB，请减小缩进|请输入 JSON|字符串或转义无效|需要双引号包裹的键名|缺少冒号|需要逗号或结束括号|需要有效的 JSON 值|根值后有多余内容|处理中…|处理失败",
  ja: "JSON 整形・検証|ブラウザで JSON を整形、検証、圧縮、比較できます。|整形・検証|比較|整形|検証|1 行に圧縮|インデント|例|クリア|元に戻す|入力|結果|コピー|コピーしました|手動でコピーしてください|有効な JSON|キーが重複しています。比較前に修正してください。|比較する|差異なし|追加|削除|変更|すべて|ルート|なし|配列は位置で比較します。|表示と絞り込みは最初の 1,000 件のみです。|端末内で処理し、再読み込みで消去します。|言語を変更すると入力が消えます。続けますか？|入力は 2 MiB までです|最大 256 階層です|出力が 16 MiB を超えました。インデントを減らしてください|JSON を入力してください|文字列またはエスケープが無効です|引用符付きキーが必要です|コロンが必要です|カンマまたは閉じ括弧が必要です|JSON 値が必要です|末尾に余分な内容があります|処理中…|処理に失敗しました",
  ko: "JSON 정렬 및 검사|브라우저에서 JSON을 정렬, 검사, 압축하고 비교하세요.|정렬 및 검사|비교|정렬|검사|한 줄 압축|들여쓰기|예시|지우기|실행 취소|입력|결과|복사|복사됨|직접 복사하세요|유효한 JSON|중복 키를 비교 전에 수정하세요.|비교 시작|차이 없음|추가|삭제|변경|전체|루트|없음|배열은 위치별로 비교합니다.|처음 1,000개만 표시하고 필터링합니다.|기기에서만 처리하며 새로고침 시 지워집니다.|언어를 바꾸면 입력이 삭제됩니다. 계속할까요?|입력이 2 MiB를 초과합니다|최대 깊이는 256입니다|출력이 16 MiB를 초과합니다. 들여쓰기를 줄이세요|JSON을 입력하세요|잘못된 문자열 또는 이스케이프|따옴표로 감싼 키 필요|콜론 필요|쉼표 또는 닫는 괄호 필요|JSON 값 필요|끝에 불필요한 내용이 있습니다|처리 중…|처리 실패",
  de: "JSON formatieren und prüfen|JSON im Browser formatieren, prüfen, komprimieren und vergleichen.|Editor|Vergleich|Formatieren|Prüfen|Komprimieren|Einzug|Beispiel|Leeren|Rückgängig|Eingabe|Ergebnis|Kopieren|Kopiert|Bitte manuell kopieren|Gültiges JSON|Doppelter Schlüssel. Vor dem Vergleich korrigieren.|JSON vergleichen|Keine Unterschiede|Hinzugefügt|Entfernt|Geändert|Alle|Wurzel|Fehlt|Arrays werden nach Position verglichen.|Anzeige und Filter für die ersten 1.000 Unterschiede.|Lokale Verarbeitung. Neuladen löscht die Eingaben.|Sprachwechsel löscht die Eingaben. Fortfahren?|Eingabe über 2 MiB|Maximal 256 Ebenen|Ausgabe über 16 MiB. Einzug reduzieren.|JSON eingeben|Ungültige Zeichenfolge oder Escape-Sequenz|Schlüssel in Anführungszeichen erwartet|Doppelpunkt erwartet|Komma oder schließende Klammer erwartet|JSON-Wert erwartet|Unerwarteter Inhalt am Ende|Verarbeitung…|Verarbeitung fehlgeschlagen",
  fr: "Formater et valider du JSON|Formatez, validez, compactez et comparez du JSON dans votre navigateur.|Éditeur|Comparaison|Formater|Valider|Compacter|Retrait|Exemple|Effacer|Annuler|Entrée|Résultat|Copier|Copié|Copiez manuellement|JSON valide|Clé en double à corriger avant la comparaison.|Comparer|Aucune différence|Ajouts|Suppressions|Modifications|Tout|Racine|Absent|Les tableaux sont comparés par position.|Affichage et filtrage limités aux 1 000 premières différences.|Traitement local. Actualiser efface les données.|Changer de langue efface la saisie. Continuer ?|Entrée supérieure à 2 Mio|256 niveaux maximum|Résultat supérieur à 16 Mio. Réduisez le retrait.|Saisissez du JSON|Chaîne ou échappement incorrect|Clé entre guillemets attendue|Deux-points attendu|Virgule ou fermeture attendue|Valeur JSON attendue|Contenu inattendu à la fin|Traitement…|Échec du traitement",
  es: "Formatear y validar JSON|Formatea, valida, comprime y compara JSON en el navegador.|Editor|Comparación|Formatear|Validar|Comprimir|Sangría|Ejemplo|Borrar|Deshacer|Entrada|Resultado|Copiar|Copiado|Copia manualmente|JSON válido|Clave duplicada. Corrígela antes de comparar.|Comparar JSON|Sin diferencias|Añadidos|Eliminados|Cambios|Todo|Raíz|Ausente|Las matrices se comparan por posición.|Solo se muestran y filtran las primeras 1.000 diferencias.|Procesamiento local. Recargar borra los datos.|Cambiar de idioma borra la entrada. ¿Continuar?|Entrada superior a 2 MiB|Máximo de 256 niveles|Resultado superior a 16 MiB. Reduce la sangría.|Introduce JSON|Cadena o escape incorrecto|Se esperaba una clave entre comillas|Faltan dos puntos|Se esperaba una coma o cierre|Se esperaba un valor JSON|Contenido adicional al final|Procesando…|Error de procesamiento",
};
module.exports = (l) => {
  const values = strings[l]?.split("|");
  if (values?.length !== keys.length || values.some((v) => !v))
    throw Error("JSON locale " + l);
  const [expand, collapse, previousChange, nextChange, previousPage, nextPage] =
    {
      zh: "全屏|退出全屏|上一处差异|下一处差异|上一页|下一页",
      en: "Full screen|Exit full screen|Previous change|Next change|Previous page|Next page",
      de: "Vollbild|Vollbild beenden|Vorige Änderung|Nächste Änderung|Vorige Seite|Nächste Seite",
      es: "Pantalla completa|Salir de pantalla completa|Cambio anterior|Cambio siguiente|Página anterior|Página siguiente",
      fr: "Plein écran|Quitter le plein écran|Différence précédente|Différence suivante|Page précédente|Page suivante",
      ja: "全画面|全画面を終了|前の差分|次の差分|前のページ|次のページ",
      ko: "전체 화면|전체 화면 종료|이전 차이|다음 차이|이전 페이지|다음 페이지",
    }[l].split("|");
  return {
    ...Object.fromEntries(keys.map((k, i) => [k, values[i]])),
    expand,
    collapse,
    previousChange,
    nextChange,
    previousPage,
    nextPage,
    location: {
      zh: "第 # 行，第 @ 列",
      en: "Line #, column @",
      ja: "# 行 @ 列",
      ko: "#행 @열",
      de: "Zeile #, Spalte @",
      fr: "Ligne #, colonne @",
      es: "Línea #, columna @",
    }[l],
    wrap: {
      zh: "自动换行",
      en: "Word wrap",
      de: "Zeilenumbruch",
      fr: "Retour à la ligne",
      es: "Ajuste de línea",
      ja: "自動折り返し",
      ko: "자동 줄 바꿈",
    }[l],
  };
};
