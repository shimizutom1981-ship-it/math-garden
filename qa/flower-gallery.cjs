// After running the flower browser tests, run with the same SCREEN_DIR.
// The source is a directory of synthetic, local QA captures only.
const {launch}=require('./flower-platform.cjs');
const fs=require('node:fs'),path=require('node:path');
const source=process.env.SCREEN_DIR;
const lessonsOnly=process.env.LESSONS_ONLY==='1';
if(!source)throw Error('Set SCREEN_DIR to the folder containing the flower QA screenshots.');
const output=path.join(__dirname,'../docs/flowers/images');
const style=`
  *{box-sizing:border-box}
  body{background:#f4f3e9;color:#19473b;font:18px/1.5 "Noto Sans CJK JP",sans-serif;margin:0}
  article{display:grid;padding:28px 34px 34px;gap:19px}
  header,section{display:flex;justify-content:space-between;align-items:center;gap:19px}
  h1{font-size:30px;margin:0;letter-spacing:.02em}
  header{padding-bottom:16px;border-bottom:1px solid #b9cbbf}
  header b{font-size:17px;color:#71684b;font-weight:500}
  header i{display:inline-block;font-size:20px;color:#34674f;font-style:normal;letter-spacing:.08em;margin-right:28px}
  figure{margin:0;min-width:0;text-align:center;flex:1}
  figcaption{font-size:19px;margin:0 0 12px;color:#235945;font-weight:600}
  img{display:block;width:100%;height:auto;border-radius:14px;outline:1px solid #19473b20;outline-offset:-1px}
  .device img{object-fit:cover;object-position:top;aspect-ratio:390/844}
  .ranks{border-top:1px solid #b9cbbf;padding-top:17px;margin-top:5px}
  .ranks figcaption{font-size:17px}
`;
const screens=[
  ['learning','きょうの がくしゅう',[
    ['lesson-home-390','庭で きょうの めあてを みる'],['lesson-question-390','とけたら いっぽ すすむ'],['lesson-end1-390','つづけるか やすむか えらぶ']]],
  ['shopping','おみせ と しちゃく',[
    ['shop-390','さがす'],['fitting-390','ためしてみる'],['sell-390','うる まえに たしかめる']]],
  ['collection','あつめた たからもの',[
    ['book-390','ずかん'],['looks-390','コーデ'],['room-390','おへや'],['celebration-390','シリーズの おいわい']]],
  ['rest','じぶんの ペースで',[
    ['lesson-end1-390','1にちぶん'],['lesson-end2-390','2にちぶん'],['lesson-end3-390','3にちぶん']]],
  ['continue','ガチャの あとで えらべるよ',[
    ['continue-end','1にちぶん できた！'],['continue-preview-390','おためし'],['continue-worn','ここで つける']]],
  ['together','あたらしい ふくで いっしょに',[
    ['continue-question','もんだい'],['continue-retry','もういちど'],['continue-right','できた！']]],
  ['garden','がんばった あとは にわへ',[
    ['continue-summary','きょうの おはなと もちもの'],['continue-garden','にわで あそぶ'],['continue-closet','きせかえ']]],
  ['draws','おはなの ガチャ',[
    ['continue-ticket','けんを つかう まえに'],['continue-room','おへやの おためし'],['continue-duplicate','おなじ ものが でたら']]],
  ['results','おはなからの おくりもの',[
    ['result-N','ぼうしを つける'],['result-SR','おへやで みる'],['result-UR','きてみる']]]
];
function row(items,kind='device'){
  const html=items.map(([name,label])=>{
    const data=fs.readFileSync(path.join(source,name+'.png')).toString('base64');
    return `<figure><figcaption>${label}</figcaption><img alt="" src="data:image/png;base64,${data}"></figure>`;
  });
  return `<section class="${kind}">${html.join('')}</section>`;
}
async function gallery(){
  fs.mkdirSync(output,{recursive:true});
  if(!lessonsOnly)for(const name of ['catalog-1','catalog-2','catalog-3','catalog-4','outfits','friends']){
    fs.copyFileSync(path.join(source,name+'.png'),path.join(output,name+'.png'));
  }
  const browser=await launch();
  try{
    const p=await browser.newPage({deviceScaleFactor:1});
    async function shot(name,title,subtitle,html,width){
      await p.setViewportSize({width,height:900});
      await p.setContent(`<!doctype html><meta charset="utf-8"><style>${style}</style>
        <article lang="ja"><header><h1><i>数の庭</i>${title}</h1><b>${subtitle}</b></header>${html}</article>`);
      await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,i=>i.decode()))});
      await p.locator('article').screenshot({path:path.join(output,name+'.png')});
    }
    for(const [name,title,items] of screens){
      if(lessonsOnly&&['shopping','collection','results'].includes(name))continue;
      await shot(name,title,'390 × 844 px',row(items),68+items.length*390+(items.length-1)*19);
    }
    if(lessonsOnly)return;
    const frames=['たねを もつ','うえる','みずを あげる','めが でる','つぼみが ゆれる','はなが さく','おくりもの','いっしょに よろこぶ']
      .map((label,i)=>['bloom-UR-'+(i+1),(i+1)+'　'+label]);
    const ranks=['N','R','SR','SSR','UR'].map((r,i)=>['bloom-'+r+'-6',r+'　'+['しろい はな','ちょうちょ','あおい ほし','きんいろの はな','にじの にわ'][i]]);
    await shot('bloom','おはなガチャ','URの8場面と、5種類の開花',row(frames.slice(0,4),'bloom')+
      row(frames.slice(4),'bloom')+row(ranks,'ranks'),68+336*4+19*3);
    console.log('PASS image gallery in',output);
  }finally{await browser.close()}
}
gallery().catch(e=>{console.error(e);process.exitCode=1});
