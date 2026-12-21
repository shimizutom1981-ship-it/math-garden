// node qa/flower-catalog.cjs --write   (without --write, check for drift)
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../dist/flower-settings.js');
require('../dist/flower-catalog.js');
const C=FlowerCatalog,tiers=Object.keys(FlowerSettings.rarity);
const slots=C.wearSlots.concat(C.roomSlots);
const labels=['帽子・王冠','リボン・髪飾り','メガネ・顔飾り','ネックレス・首飾り','洋服・ドレス',
  '動物の着ぐるみ','羽・マント','手持ち','特殊エフェクト','家具','壁紙','床'];
assert.equal(slots.length,labels.length);
const label=x=>labels[slots.indexOf(x.slot)];
const order=x=>slots.indexOf(x.slot)*10+tiers.indexOf(x.rarity);
const group=Object.entries(C.series);
const lines=[],put=(...l)=>lines.push(...l),num=n=>n.toLocaleString('en-US');
put('# お花の図鑑と商品一覧','',
  '[遊び方](../../README.md) ・ [報酬と交換](rewards.md) ・ [引き継ぎ](migration.md) ・ [画面と試験結果](qa.md)','',
  `ショップと無料のお花ガチャで手に入る品は **${C.items.length}種類** です。12シリーズに各24点あります。初期の壁と旅のおみやげは別に${C.extras.length}点あります。人のアバターの服や「なし」は数に含めません。`,'',
  '## 全品の画像','');
for(let j=0;j<group.length;j+=3){
  const names=group.slice(j,j+3).map(([,name])=>name).join('、');
  put(`- [${j/3+1}　${names}${j===9?'、非売品':''}](images/catalog-${j/3+1}.png)`);
}
put('', '[12シリーズの組み合わせ](images/outfits.png) ・ [成長段階と友達の試着](images/friends.png)','','## 数と価格','',
  '| 部位 | N | R | SR | SSR | UR | 合計 |','|---|---:|---:|---:|---:|---:|---:|');
for(const slot of [...slots,'all']){
  const items=C.items.filter(x=>slot==='all'||x.slot===slot);
  const counts=tiers.map(t=>items.filter(x=>x.rarity===t).length);
  put(`| ${slot==='all'?'全商品':label({slot})} | ${counts.join(' | ')} | ${items.length} |`);
}
put('','| レア度 | 最低価格 | 最高価格 | 全点の合計 |','|---|---:|---:|---:|');
for(const t of tiers){
  const prices=C.pools[t].map(i=>i.cost);
  put(`| ${t} | ${num(Math.min(...prices))} | ${num(Math.max(...prices))} | ${num(prices.reduce((a,b)=>a+b,0))} |`);
}
put('',`全商品を定価で1回ずつ買うと **${num(C.items.reduce((a,i)=>a+i.cost,0))}コイン** です。入手経路による性能差や学習上の効果はありません。`,'',
  '## 選ぶ、着る、しまう','',
  '- 「おみせ」で部位・シリーズ・定価・レア度から選べます。「まだ もってない」「かえる もの」も組み合わせられます。ほしいものの先頭の品は庭であと何コインか確認できます。',
  '- 同じ部位は1点です。着ぐるみは帽子・洋服と同時に着られません。ほかの部位は重ねられます。友達とにわっちは所持品を共有し、装備を別々に保存します。目・頭・手の位置を体ごとに合わせ、羽・マントを後ろ、衣装と手持ちを前に描きます。',
  '- 12件まで名前をつけてコーデを保存できます。登録中の品を売るときはコーデ名が出ます。売った後も写真と図鑑は残ります。足りない品を「もどす箱」で取り戻すと、再びそのコーデを着られます。',
  '- 売る前に品物の絵・受取額・売却後の残高を確認します。売値は定価の半分です。買い戻しは実際に売ったときと同じ額で期限はありません。装備・配置中、お気に入り、初期・引き継ぎ・記念品、未確認の抽選結果は売れません。',
  '- お部屋では壁と床を選び、番号を指定して置き、移動・入れ替え・収納ができます。テーマの一括配置には持っている物だけを使います。',
  '- 1シリーズ24点を発見すると、専用の背景とダンスを図鑑から何度でも見られます。発見後に売った品も数に含みます。','',
  '## シリーズ別一覧','',
  '画像と同じ並びです。定価・売値の単位はコイン、交換は花びらの枚数です。交換できるのは未発見の品だけです。','');
for(const [id,name] of group){
  put(`### ${name}`,'','| 商品名 | ID | 部位 | レア度 | 定価 | 売値 | 交換 |','|---|---|---|---|---:|---:|---:|');
  for(const i of C.groups[id].slice().sort((a,b)=>order(a)-order(b))){
    put(`| ${i.name} | \`${i.id}\` | ${label(i)} | ${i.rarity} | ${num(i.cost)} | ${num(i.cost/2)} | ${FlowerSettings.rarity[i.rarity].exchange} |`);
  }
  put('');
}
put('### 非売品','','| 名前 | ID | 部位 | 入手方法 |','|---|---|---|---|');
for(const i of C.extras)put(`| ${i.name} | \`${i.id}\` | ${label(i)} | ${i.source} |`);
put('','## 更新方法','',
  '固定IDと部位・シリーズは [flower-catalog.js](../../dist/flower-catalog.js)、価格と交換数は [flower-settings.js](../../dist/flower-settings.js) にあります。描画は [SVGの共通部品](../../dist/flower-art.js)、部位別描画、[位置合わせ](../../dist/flower-outfit.js) に分けています。3Dモデルへの依存はありません。','',
  '価格や品物を更新したら `node qa/flower-catalog.cjs --write` でこの表を作り直します。画像は[画面試験の手順](qa.md)で更新できます。','');
const contents=lines.join('\n'),file=path.join(__dirname,'../docs/flowers/catalog.md');
if(process.argv.includes('--write'))fs.writeFileSync(file,contents);
else assert.ok(fs.readFileSync(file,'utf8')===contents,'Update catalog.md with node qa/flower-catalog.cjs --write');
console.log('PASS catalog matches',C.items.length,'priced IDs and',C.extras.length,'non-sale items');
