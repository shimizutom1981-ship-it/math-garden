// Usage: node unit-report.cjs --write. No browser, saved profiles or network.
const fs=require('node:fs');
const [U,M,T,extra,G]=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+
  '\nreturn [run("UnitCatalog"),run("LearningPath"),run("PathTopics"),run("UnitKit.extra"),run("GardenTutor")]')(require);
const pdf='https://www.mext.go.jp/content/20230120-mxt_kyoiku02-100002604_01.pdf';
const marker='# Curriculum release v2026.10.24.5';
const count=(list,when)=>list.filter(when).length;
const fmt=n=>n.toLocaleString('en-US');
const schoolIds=new Set(U.rows.flatMap(r=>r.ids));
const prior=U.rows.filter(r=>r.before.length);
const auto=U.rows.filter(r=>r.ids.length);
function report(){
  const lines=[
    '# 数の庭｜小学校の学習内容と不足の点検表',
    '',
    '[文部科学省の小学校学習指導要領](https://www.mext.go.jp/a_menu/shotou/new-cs/1384661.htm)の[本文](https://www.mext.go.jp/content/20230120-mxt_kyoiku02-100002604_01.pdf)をもとに、2026年12月18日に「きょうの がくしゅう」を点検しました。比較元は[前回公開版](https://github.com/shimizutom1981-ship-it/math-garden/tree/67f9f9a1eec1868f6ca607a4761df551617f2f9a)です。任意の旧練習や入門・小1小2の先取り英語は、学校の範囲に対応する問題として数えていません。',
    '',
    '## 点検結果',
    '',
    '5教科の'+count(U.rows,r=>M.kinds.includes(r.k))+'項目のうち、関連問題のある項目は'+prior.length+'から'+auto.length+'に増えました。算数・理科・社会は各項目に少なくとも一つの関連テーマがあります。国語の低学年の伝統文化・書写・読書と、低中高の各段階で話す・聞く活動は、家庭での取り組みを案内しています。実技や集団での活動も含めた全'+U.rows.length+'項目のうち、'+(U.rows.length-auto.length)+'項目は家庭や学校で確かめる形です。',
    '',
    '通常の学習に追加したのは'+Object.values(extra).flat().length+'テーマです。全'+Object.keys(T).length+'テーマのうち、小学校の点検表に'+schoolIds.size+'テーマを対応付けました。複数行に登場するテーマがあります。家庭活動は全'+U.activities.length+'件です。保護者画面の「学年別の内容と家庭での活動」で例題と活動を確認できます。',
    '',
    '| 教科・領域 | 点検項目 | 前回から関連問題あり | 今回初めて関連問題あり | 家庭・学校の活動のみ | 任意活動の例 |',
    '|---|---:|---:|---:|---:|---:|'
  ];
  for(const [k,label] of Object.entries(U.subjects)){
    const rows=U.rows.filter(r=>r.k===k);
    lines.push('| '+[label,rows.length,count(rows,r=>r.before.length),count(rows,r=>r.added.length&&!r.before.length),count(rows,r=>!r.ids.length),count(rows,r=>r.prompt)].join(' | ')+' |');
  }
  lines.push('','## 読み方と次の課題','',
    '- 点検単位は教科の「内容」のまとまりです。算数・理科は領域と番号、社会は歴史をさらに細分し、国語は学年のまとまり、英語は主な言語活動で整理しました。総合の探究過程などはアプリで確認しやすく分けました。番号は本表の索引で、リンクは該当する学年・節付近のPDFページです。',
    '- 2026年12月20日追記。入門と先取り英語を含む全'+Object.keys(M.byId).length+'テーマにお手本と短い授業があります。下表の基本問題に加え、アプリ全体で応用'+fmt(Object.keys(M.byId).reduce((n,id)=>n+G.size(id),0))+'問があります。漢字の読みから表記を選ぶ24テーマを除く342テーマには、場面や問い方を変えた応用をそれぞれ5〜8問用意しました。実際の筆記は別に確かめます。',
    '- 問題欄はテーマ名と基本問題のパターン数です。数字や選択肢が変わる問題も含みます。関連問題があっても、その行の全事項を教えたり、実際にできると認定したりはしません。教科書会社ごとの単元名、教材文、楽曲、地域教材、全ての小項目までの照合は未完了です。',
    '- 優先① 算数の作図・記述と途中式、国語の長文・漢字の書き・作文、英語の自発的な会話を充実させます。音声を使わない設定での英語の正答から聞く力は判断できません。',
    '- 優先② 理科は条件をそろえた観察記録から考える問題、社会は地域の白地図や複数の統計・史料から判断する問題をさらに増やします。実験や実技は学校等での実施を前提とします。',
    '- 優先③ 音楽の指定曲、体育の実技、家庭科の制作、学校独自の探究・行事は授業での経験と結び付けます。道徳と話合いに正答点を付けません。家庭活動のチェックは試した記録で、成績・進級・ごほうびに影響しません。',
    '- 既存の進度を保ち、新しいテーマは現在の学年とこれから進む学年に加わります。先に進んだ教科を自動で戻しません。以前の学年の追加内容は、例題を見て必要な教科だけ開始位置を変更できます。',
    '','項目ごとの元データは [unit-catalog.js](dist/unit-catalog.js) です。更新時は `node unit-report.cjs --write` でこの対応表を再生成し、`node test-units.cjs` で照合します。');
  for(const [k,label] of Object.entries(U.subjects)){
    lines.push('','## '+label,'');
    const main=M.kinds.includes(k);
    lines.push(main?'| 学年・項目 | 内容 | 前回の関連問題 | 追加した問題 | 今後の課題 | 家庭で試す例 |':'| 学年・項目 | 内容 | 学校や家庭で確認すること | 家庭で試す例 |',
      main?'|---|---|---|---|---|---|':'|---|---|---|---|');
    const titles=ids=>ids.map(id=>'小'+M.byId[id].g+' '+T[id].title+'（'+fmt(T[id].size)+'）').join('、')||'—';
    for(const r of U.rows.filter(row=>row.k===k)){
      const grade=r.grades[0]+(r.grades.length>1?'〜'+r.grades.at(-1):'');
      const fields=['[小'+grade+' '+r.code+']('+pdf+'#page='+r.page+')',r.name];
      if(main)fields.push(titles(r.before),titles(r.added));
      fields.push(r.gap,r.prompt||'—');
      lines.push('| '+fields.join(' | ')+' |');
    }
  }
  const legacy=fs.readFileSync('CURRICULUM.md','utf8');
  if(!legacy.includes(marker))throw Error('Missing history');
  lines.push('','---','','## 旧版の資料','','従来の [段階対応表](STAGE-GRADE-MAP.md) と [分野別の設定・移行](FOUNDATIONS-V2.md) は任意の練習の記録です。','',legacy.slice(legacy.indexOf(marker)).trimEnd());
  return lines.join('\n')+'\n';
}
if(require.main===module&&process.argv.includes('--write'))fs.writeFileSync('CURRICULUM.md',report());
module.exports={report,U,M,T,extra,schoolIds,G};
