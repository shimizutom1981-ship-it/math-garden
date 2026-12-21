/* Japanese speech only. The lesson, its answer and the displayed notation stay intact. */
(function(root){
  'use strict';
  const digits=['れい','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
  const powers=[
    [1000,'せん',{3:'さんぜん',8:'はっせん'}],
    [100,'ひゃく',{3:'さんびゃく',6:'ろっぴゃく',8:'はっぴゃく'}],
    [10,'じゅう',{}]
  ];
  function number(value){
    const [whole,fraction]=String(value).split('.');
    const n=Number(whole);
    if(fraction)return (n?number(whole):'れい')+'てん'+[...fraction].map(d=>digits[d]).join('');
    if(!Number.isSafeInteger(n)||n<0)return String(value);
    if(n===0)return 'ゼロ';
    let result='',rest=n;
    for(const [scale,unit] of [[1e12,'ちょう'],[1e8,'おく'],[1e4,'まん']]){
      if(rest>=scale){
        const group=number(Math.floor(rest/scale));
        result+=(unit==='ちょう'?small(group):group)+unit;
        rest%=scale;
      }
    }
    for(const [scale,unit,special] of powers){
      const count=Math.floor(rest/scale);
      if(count)result+=special[count]||((count===1?'':digits[count])+unit);
      rest%=scale;
    }
    return result+(rest?digits[rest]:'');
  }
  const hour=h=>Number(h)===0?'れい':number(h).replace(/よん$/,'よ').replace(/なな$/,'しち').replace(/きゅう$/,'く');
  const days={1:'ついたち',2:'ふつか',3:'みっか',4:'よっか',5:'いつか',6:'むいか',
    7:'なのか',8:'ようか',9:'ここのか',10:'とおか',14:'じゅうよっか',20:'はつか',24:'にじゅうよっか'};
  const month=m=>(({4:'し',7:'しち',9:'く'})[Number(m)]||number(m))+'がつ';
  const day=(n,date)=>n===1&&!date?'いちにち':days[n]||number(n).replace(/なな$/,'しち').replace(/きゅう$/,'く')+'にち';
  const year=n=>number(n).replace(/よん$/,'よ')+'ねん';
  const native=['','ひとつ','ふたつ','みっつ','よっつ','いつつ','むっつ','ななつ','やっつ','ここのつ','とお'];
  // Changes at the end of the numeral apply equally to 1本, 11本 and 101本.
  const short=s=>s.replace(/(いち|ろく|はち|じゅう|ひゃく|びゃく|ぴゃく)$/,m=>m.slice(0,-1)+'っ');
  const small=s=>s.replace(/(いち|はち|じゅう)$/,m=>m.slice(0,-1)+'っ');
  function counter(value,unit){
    const n=Number(value),s=number(value);
    const voiced=n%10===3||n%1000===0;
    if(!n&&unit==='分')return 'れいふん';
    if(!n&&unit==='時')return 'れいじ';
    if(!n||String(value).includes('.'))return s+({時間:'じかん',分:'ふん',秒:'びょう',人:'にん',本:'ほん',個:'こ',
      円:'えん',度:'ど',倍:'ばい','%':'ぱーせんと','％':'ぱーせんと'}[unit]||unit);
    switch(unit){
      case 'こ':case '個':return short(s)+'こ';
      case 'かい':case '回':return short(s)+'かい';
      case 'か所':case '箇所':case 'カ所':return short(s)+'かしょ';
      case 'か月':case 'ヶ月':case 'カ月':return short(s)+'かげつ';
      case 'つ':return native[n]||s+'つ';
      case 'ほん':case '本':return short(s)+(short(s)!==s?'ぽん':voiced?'ぼん':'ほん');
      case 'ひき':case '匹':return short(s)+(short(s)!==s?'ぴき':voiced?'びき':'ひき');
      case 'ふん':case 'ぷん':case '分':return short(s)+(/[んっ]$/.test(short(s))?'ぷん':'ふん');
      case '人':case 'にん':return n===1?'ひとり':n===2?'ふたり':s.replace(/よん$/,'よ')+'にん';
      case '円':case 'えん':return s+'えん';
      case '冊':case 'さつ':return small(s)+'さつ';
      case '才':case '歳':return n===20?'はたち':small(s)+'さい';
      case '枚':case 'まい':return s+'まい';
      case '問':return s+'もん';
      case '列':return s+'れつ';
      case '店':return small(s)+'てん';
      case '軒':return short(s)+'けん';
      case '秒':return s+'びょう';
      case '台':return s+'だい';
      case '度':return s+'ど';
      case '倍':return s+'ばい';
      case '周':return small(s)+'しゅう';
      case '辺':return short(s)+(short(s)!==s?'ぺん':voiced?'べん':'へん');
      case '種類':return small(s)+'しゅるい';
      case '目盛り':return n===1?'ひとめもり':s+'めもり';
      case '番目':case 'ばんめ':return s+'ばんめ';
      case '百':return number(n*100);
      case '千':return number(n*1000);
      case '万':return s+'まん';
      case '億':return s+'おく';
      case '兆':return small(s)+'ちょう';
      case 'わ':case '羽':return s+(n%10===3?'ば':'わ');
      case '階':return short(s)+(voiced?'がい':'かい');
      case '杯':case 'はい':return short(s)+(short(s)!==s?'ぱい':voiced?'ばい':'はい');
      case '箱':return n===1?'ひとはこ':n===2?'ふたはこ':s+'はこ';
      case '皿':case 'さら':return n===1?'ひとさら':n===2?'ふたさら':s+'さら';
      case '袋':return n===1?'ひとふくろ':n===2?'ふたふくろ':s+'ふくろ';
      case '組':return n===1?'ひとくみ':n===2?'ふたくみ':s+'くみ';
      case '点':return small(s)+'てん';
      case '通り':return n===1?'ひととおり':s+'とおり';
      case '等分':return small(s)+'とうぶん';
      case '時間':case 'じかん':return hour(n)+'じかん';
      case '時':case 'じ':return hour(n)+'じ';
      case '月':return month(n);
      case '年':return year(n);
      case '角形':return short(s).replace(/よん$/,'し')+'かくけい';
      case '%':case '％':return s.replace(/じゅう$/,'じゅっ')+'ぱーせんと';
      default:return s+unit;
    }
  }
  const minute=m=>Number(m)?counter(m,'分'):'れいふん';
  const time=(h,m)=>hour(h)+'じ'+(Number(m)?minute(m):'');
  const units={
    km:'キロメートル',cm:'センチメートル',mm:'ミリメートル',m:'メートル',
    kg:'キログラム',mg:'ミリグラム',g:'グラム',t:'トン',
    Wh:'ワットアワー',mL:'ミリリットル',ml:'ミリリットル',dL:'デシリットル',dl:'デシリットル',L:'リットル',l:'リットル',
    ha:'ヘクタール','℃':'ど','°C':'ど','°':'ど'
  };
  const counters=/^\s*(時間|じかん|等分|角形|通り|目盛り|種類|番目|ばんめ|[か箇カ]所|[かヶカ]月|かい(?!て)|こ(?!とば|ころ|れ|たえ)|ほん|にん|ひき|[ふぷ]ん|じ(?![ゅゃょ]|こく)|えん(?!ぴつ)|まい|わ(?!る|け)|さつ|はい(?!る)|さら|つ(?!ぎ|く|か)|[時分年月個回本匹人円冊才歳枚羽階杯皿箱袋組点問列店軒秒度倍周辺台百千万億兆％%])/;
  const measures=new RegExp('(^|[^a-zA-Z.])('+Object.keys(units).join('|')+')([²³])?(?![a-zA-Z])','g');
  const symbols={'＋':'たす','+':'たす','−':'ひく','－':'ひく','-':'ひく','×':'かける','*':'かける',
    '÷':'わる','＝':'は','=':'は','≠':'は等しくない','＞':'だいなり','＜':'しょうなり',
    '>':'だいなり','<':'しょうなり','≧':'だいなりイコール','≦':'しょうなりイコール',
    '□':'しかく','⬜':'しかく','△':'さんかく','○':'まる','×印':'ばつじるし','∠':'かく','→':'から','～':'から','〜':'から'};
  const ratio=id=>['ratio','share'].includes(id);
  const latin='エー ビー シー ディー イー エフ ジー エイチ アイ ジェー ケー エル エム エヌ オー ピー キュー アール エス ティー ユー ブイ ダブリュー エックス ワイ ゼット'.split(' ');
  const letters=s=>Array.from(s.toUpperCase(),ch=>latin[ch.charCodeAt(0)-65]).join('');
  function normalize(text){
    return String(text??'').replace(/[０-９Ａ-Ｚａ-ｚ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0))
      .replace(/[㎜㎝㎞㎏㎎㎖㎠㎡㎢㎤㎥]/g,u=>({'㎜':'mm','㎝':'cm','㎞':'km','㎏':'kg','㎎':'mg','㎖':'mL','㎠':'cm²','㎡':'m²','㎢':'km²','㎤':'cm³','㎥':'m³'})[u])
      .replace(/[．]/g,'.').replace(/[／]/g,'/').replace(/(\d)[,，](?=\d{3}(?:\D|$))/g,'$1')
      .replace(/[\u{1f000}-\u{1faff}\uFE0F\u200d✓★☆♥♪✎✏⭐❔▮●■◆♦✔⚽⚫⚪☔]/gu,'')
      .replace(/[①-⑩]/g,c=>'、'+(c.charCodeAt(0)-9311)+'番、')
      .replace(/[ \t　]+/g,' ').trim();
  }
  // Consume tokens left-to-right, while the neighbours are still in the original notation.
  // A date or clock wins over fraction/ratio only with a date/time context or explicit syntax.
  function quantities(source,{id,kind,date=false}){
    const isCalendar=date||kind==='date'||id==='line'||/日付|誕生日|\d+日から\s*\d+日/.test(source);
    const isRatio=kind==='ratio'||ratio(id);
    const numeric=/\d+(?:\.\d+)?/g;
    let match,at=0,result='';
    while((match=numeric.exec(source))){
      const [token]=match,n=Number(token),left=source.slice(0,match.index),tail=source.slice(numeric.lastIndex);
      let extra='',reading=number(token),m;
      if((m=tail.match(/^([/-])(\d{1,2})\1(\d{1,2})(?!\d)/))&&n>=1000&&n<=9999&&+m[2]<=12&&+m[3]<=31&&
          (m[1]==='/'||isCalendar)){
        extra=m[0];reading=year(n)+month(m[2])+day(+m[3],true);
      }else if((m=tail.match(/^\s*月\s*(\d{1,2})\s*日(?!間)/))&&n<=12){
        extra=m[0];reading=month(n)+day(+m[1],true);
      }else if((m=tail.match(/^\s*\/\s*(\d+)/))){
        extra=m[0];
        const asDate=kind!=='fraction'&&(date||kind==='date'||/(?:日付|誕生日|きょうは|今日は|予定日)(?:は|が|：|、)?\s*$/.test(left))&&
          n>=1&&n<=12&&+m[1]>=1&&+m[1]<=31;
        reading=asDate?month(n)+day(+m[1],true):number(m[1])+'ぶんの'+reading;
      }else if((m=tail.match(/^\s*日(?!本|間)/))){
        const calendar=kind!=='duration'&&(isCalendar||/今月の$|来月の$|毎月(?:の)?$/.test(left));
        extra=m[0];reading=day(n,calendar&&!/^\s*日(?:目|あたり|当たり|に\s*\d)/.test(tail));
      }else if((m=tail.match(/^\s*日間/))){
        extra=m[0];reading=day(n,false)+'かん';
      }else if(!isRatio&&(m=tail.match(/^[:：]([0-5]\d)(?!\d)/))&&n<24){
        extra=m[0];reading=time(n,m[1]);
      }else if((m=tail.match(/^\s*(?:時間|じかん)\s*0+\s*(?:分|ふん)/))){
        extra=m[0];reading=hour(n)+'じかん';
      }else if((m=tail.match(/^\s*(?:時|じ)\s*(\d+)\s*(?:分|[ふぷ]ん)/))){
        extra=m[0];reading=time(n,m[1]);
      }else if((m=tail.match(/^\s*分の\s*(\d+)/))&&!/^(?:秒|分|時間)/.test(tail.slice(m[0].length))){
        extra=m[0];reading+='ぶんの'+number(m[1]);
      }else if((m=tail.match(/^\s*(A|V|W)(?![a-zA-Z])/))&&/電流|電圧|電力|電池/.test(source)){
        extra=m[0];reading+=({A:'アンペア',V:'ボルト',W:'ワット'})[m[1]];
      }else if((m=tail.match(/^\s*([百千万億兆])\s*円/))){
        extra=m[0];reading=counter(token,m[1])+'えん';
      }else if((m=tail.match(counters))){
        extra=m[0];reading=counter(token,m[1]);
      }
      result+=source.slice(at,match.index)+reading;
      numeric.lastIndex+=extra.length;at=numeric.lastIndex;
    }
    return result+source.slice(at);
  }
  // Keep particles attached to the phrase they belong to. Restrict readings of
  // ambiguous kanji to contexts which distinguish the meaning in the lesson.
  function phrasing(text){
    return text
      .replace(/わたし\s*は(?=[ぁ-んァ-ヶ一-龯 　、])/g,'私は')
      .replace(/がっこう\s*へ(?=\s*(い|むか|行|向))/g,'学校へ')
      .replace(/こうえん\s*へ(?=\s*(い|行|でかけ))/g,'公園へ')
      .replace(/ほん\s*を\s*よ(?:む|み)/g,s=>s.endsWith('む')?'本を読む':'本を読み')
      .replace(/はな\s*に\s*みず/g,'花に水').replace(/て\s*を\s*あら/g,'手を洗')
      .replace(/(人気)(?=のない|がない道)/g,'ひとけ')
      .replace(/人気(?=の本|投票|を集め)/g,'にんき')
      .replace(/(川|海)の生物/g,'$1のせいぶつ').replace(/生物の体/g,'せいぶつのからだ')
      .replace(/市場(?=で魚|に魚)/g,'いちば').replace(/市場(?=価格|の規模)/g,'しじょう')
      .replace(/一日(?=中|かけて|に一度)/g,'いちにち')
      .replace(/(一人|二人)ずつ/g,w=>w[0]==='一'?'ひとりずつ':'ふたりずつ')
      .replace(/[〜～]+(?=[。！？!?」]|$)/g,'').replace(/私は[〜～]と考える/g,'私は、こう考える')
      .replace(/(角度|直角|三角形|四角形|図形|辺)([^。！？]{0,12})の角(?!度|形)/g,'$1$2のかく')
      .replace(/(にわっち|先生)「/g,'$1、「');
  }
  function speech(text,options={}){
    const {id,kind}=options;
    const language=id==='roman'||root.LearningPath?.byId[id]?.k==='e';
    let s=phrasing(normalize(text));
    if(!s)return '';
    const proportion=ratio(id)||kind==='ratio'||/比(?:例|を|は|の|に)|\d\s*[:：]\s*\d(?!\d)/.test(s);
    const battery=id==='cells4'||kind==='electricity'||/電池|電極|[＋+]\s*極|[−－-]\s*極/.test(s);
    s=s.replace(/(\d+)\s*([ap])\.m\./gi,(_,h,ap)=>(ap.toLowerCase()==='a'?'午前':'午後')+h+'時')
      .replace(/(\d+)\s*時\s*(\d+)\s*分の\s*(\d+)\s*分(?:あと|後)は[？?]/g,
      (_,h,m,d)=>time(h,m)+'から、'+minute(d)+'あとは、なんじなんぷんかな？')
      .replace(/(\d+)\s+(\d+\s*\/\s*\d+)/g,'$1と$2')
      .replace(/(\d)\s+(?=\d)/g,'$1、')
      .replace(/(?:[−－-]|[＋+])/g,(op,i,src)=>{
        const prev=src.slice(0,i).trimEnd(),next=src.slice(i+1).trimStart();
        if((kind==='date'||options.date)&&op==='-'&&/\d$/.test(prev)&&/^\d/.test(next))return op;
        if(battery||(!/[\d□○△)）a-zA-Z²³℃%％円人本個こ枚分時度点倍]$/.test(prev)&&/^\d/.test(next)))
          return op==='+'||op==='＋'?'プラス':'マイナス';
        return op;
      })
      .replace(/(\d+(?:\.\d+)?)\s*(?:km\/h|km\/時)/g,'時速$1km').replace(/(\d+(?:\.\d+)?)\s*m\/s/g,'秒速$1m')
      .replace(/(km|cm|mm|m)\^?([23])(?!\d)/g,(_,u,p)=>u+(p==='2'?'²':'³'))
      .replace(/(\d)\s*割\s*(\d)\s*分/g,(_,a,b)=>number(a)+'わり'+number(b)+'ぶ')
      .replace(/(\d+)\s*わる/g,'$1÷');
    s=quantities(s,proportion?{...options,kind:'ratio'}:options);
    if(!language)s=s.replace(measures,(_,before,u,p)=>before+(!p?'':p==='²'?'平方':'立方')+units[u]);
    if(id==='roman')s=s.replace(/[a-z]+/gi,letters);
    s=s
      .replace(/％|%/g,'ぱーせんと')
      .replace(/何(?=時|分|人|円|本|個|回|度|倍|こ|秒|台|枚|匹|冊|通り|番|問|グラム|キロ|ミリ|リットル|デシ|センチ|メートル|平方|立方|ぱーせんと)/g,'なん')
      .replace(/なん時/g,'なんじ').replace(/なん分/g,'なんぷん').replace(/なん人/g,'なんにん')
      .replace(/なん本/g,'なんぼん').replace(/なん個/g,'なんこ')
      .replace(/なん匹/g,'なんびき').replace(/なん円/g,'なんえん').replace(/なん度/g,'なんど')
      .replace(/なん通り/g,'なんとおり').replace(/なん枚/g,'なんまい').replace(/なん倍/g,'なんばい')
      .replace(/なん秒/g,'なんびょう').replace(/なん台/g,'なんだい').replace(/なん冊/g,'なんさつ')
      .replace(/時こく/g,'時刻').replace(/一の位/g,'いちのくらい')
      .replace(/(長方形|正方形)の角(?!度)/g,'$1のかく')
      .replace(/何[か箇カ]所/g,'なんかしょ').replace(/何種類/g,'なんしゅるい')
      .replace(/何軒/g,'なんげん').replace(/何杯/g,'なんばい').replace(/何列/g,'なんれつ')
      .replace(/なん番目/g,'なんばんめ').replace(/なん番/g,'なんばん').replace(/なん問/g,'なんもん').replace(/なん回/g,'なんかい')
      .replace(/【\s*】/g,'かっこ').replace(/「\s*」/g,'かぎかっこ')
      .replace(/（れい）/g,'の例')
      .replace(/([一-龯々]+)（([ぁ-んー]+)）/g,(_,kanji,kana)=>kana)
      .replace(/[ 　]*\n[ 　]*/g,'。')
      .replace(/〔|〕|【|】|〈|〉/g,'')
      .replace(/(＝|=)\s*[?？]/g,'は、いくつかな？')
      .replace(/([。！？、])\s+/g,'$1')
      .replace(/[・–]/g,'、').replace(/←/g,'左').replace(/〒/g,'郵便のマーク').replace(/▲/g,'さんかく')
      .replace(/LED/g,'エルイーディー').replace(/WHO/g,'ダブリューエイチオー')
      .replace(/SDGs/g,'エスディージーズ').replace(/URL/g,'ユーアールエル')
      .replace(/UNICEF/g,'ユニセフ').replace(/NGO/g,'エヌジーオー')
      .replace(/N極/g,'エヌきょく').replace(/S極/g,'エスきょく')
      .replace(/\b[xy]\b/g,s=>language?s:s==='x'?'エックス':'ワイ')
      .replace(/\b[A-FOPQ]{1,3}\b/g,s=>language?s:letters(s))
      .replace(/([ぁ-んァ-ヶー一-龯々」])[ ]+(?=[ぁ-んァ-ヶー一-龯々「])/gu,'$1')
      .replace(/[：:]/g,proportion?' たい ':'、')
      .replace(/×印|[＋+−－×*÷＝=＜＞<>≧≦≠□⬜△○∠→～〜-]/g,m=>' '+symbols[m]+' ')
      .replace(/([（(])(?=[^）)]*(?:たす|ひく|わる|かける|しかく))/g,' かっこ ')
      .replace(/(かっこ [^）)]*)[）)]/g,'$1 かっことじ ')
      .replace(/[（(）)]/g,'、').replace(/[?]/g,'？').replace(/!/g,'！')
      .replace(/([！？。])[。、]+/g,'$1').replace(/、+/g,'、')
      .replace(/^[、。]+|[、 ]+(?=[？！。、「])|[、]$/g,'').replace(/([。！？、])\s+/g,'$1')
      .replace(/\s+/g,' ').trim();
    return s;
  }
  root.GardenJapanese={number,hour,minute,time,speech};
})(globalThis);
