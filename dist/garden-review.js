/* Test possible misunderstandings with tiny optional steps. Store codes and
   outcomes, never the child’s raw wrong answer or generated markup. */
(function(root){
  'use strict';
  const M=root.LearningPath,F=root.GardenGrowth,G=root.GardenTutor,T=root.PathTopics;
  const prep={
    order:'count',more:'count',fill5:'count',fill10:'fill5',join:'count',take:'count',
    sum10:'join',diff10:'take',carry:'fill10',borrow:'diff10',tenPlace:'fill10',missing:'sum10',
    sum100:'carry',diff100:'diff10',tens:'borrow',sum1000:'sum100',diff1000:'tens',table:'groups',
    split:'table',rem:'split',remainder:'rem',divide:'split',double3:'mul2',clock:'hour',timeAdd:'clock',hours2:'clock',
    fraction:'fractionUnit',simpleFrac3:'fractionUnit',unlike:'fraction',subUnlike5:'fracMinus4',fracDiv:'fracMul',
    triangle:'area',area:'rectAround',prism:'volume',share:'ratio',inverse:'proportion',discount:'percent',speed:'perOne',
    decAdd:'decimal',byDec:'timesDec',angle:'radius',kanaPic:'word',kanaFill:'head',
    head:'word',tail:'word',sounds:'word',kata:'kanaPic',katakanaAll:'kata',sounds1:'small1',kanji1:'kanaFill',kanji2:'kanji1',
    enSpelling0:'alphabet4',enSpelling1:'enSpelling0',enSpelling2:'enSpelling1',
    honor:'polite',flower5:'plant3',power6:'lamp',gov6:'constitution6'
  };
  const notes={
    flip:'一の位を大きい数字から引いた可能性',takeTen:'10を借りたあとの十の位',minus:'一の位の引き算',
    missedCarry:'10のまとまりを足すところ',plus:'一の位の足し算',groups:'ひとまとまりの数とまとまりの数',
    divide:'かけ算で確かめるわり算',remainder:'あまりと答えの使い分け',border:'周りの長さと面積の区別',
    area:'たてと横のマスの数',denominator:'分数をたすときの分母',parts:'何等分のいくつか',
    common:'分母をそろえる手順',minutes:'長い針と短い針の区別',hour:'短い針の位置',
    sounds:'最初と最後の音の区別',kana:'文字の順番',small:'小さい文字と伸ばす音',kanji:'読みの音と文字の対応',
    spelling:'つづりの順番',repeat:'同じ文字をくり返すつづり'
  };
  function prerequisite(id){
    if(prep[id])return prep[id];
    if(id.startsWith('kanjiSet'))return 'kanaFill';
    const f=F.fields[F.fieldOf[id]];
    // Never infer a prerequisite from an unrelated neighbouring topic.
    return f?.topics.filter(other=>M.byId[other].g<M.byId[id].g).at(-1);
  }
  function prior(b,id){
    const issue=b.memory[id]?.issue;
    if(issue?.resolved)return;
    const pre=issue?.pre;
    return pre&&pre!==id&&M.byId[pre]?.k===M.byId[id].k?pre:prerequisite(id);
  }
  function step(text,answer,alternatives,why,pre){
    const choices=[...new Set([answer,...alternatives].map(String))].filter(Boolean).slice(0,3);
    return {text,answer:String(answer),choices,why,pre};
  }
  function number(text,n,why,pre,others=[]){
    return step(text,n,[...others,n+1,Math.max(0,n-1),n+2],why,pre);
  }
  function detail(q,t,value){
    if(t.applied)return;
    const id=q.id,a=t.answer,raw=String(value??'').normalize('NFKC').trim();
    const n=Number.parseInt(raw,10);
    const art=G.plain(t.art),nums=s=>(s.match(/\d+/g)||[]).map(Number);
    const [x,y,z,w]=nums(art);
    const plan=(key,tip,...checks)=>({key,tip,checks});
    if(['tens','diff1000','diff100','borrow'].includes(id)){
      const l=x%10,r=y%10;
      if(l<r&&x>=20){
        const high=x-l-10,low=l+10;
        const reversed=[1,10,100].reduce((sum,p)=>sum+Math.abs(Math.floor(x/p)%10-Math.floor(y/p)%10)*p,0);
        const key=n===reversed||value==='flip'?'flip':n===x-y+10||value==='takeTen'?'takeTen':'minus';
        const tip=key==='flip'?'ひく じゅんばんは そのまま。10を ひとつ かりよう。':
          key==='takeTen'?'10を かりたら、じゅうの くらいは ひとつ へるよ。':'10を ひとつ、いちの くらいに わけよう。';
        const ones=number(low+' − '+r+' ＝ □',low-r,'10 − '+r+' ＝ '+(10-r)+'。あと '+l+'を たそう。','borrow',[r-l]);
        const exchange=number(x+' ＝ '+high+' ＋ □',low,(high+10)+'から 10を わけると '+high+' と '+low+'。','tenPlace',[l,low+10]);
        return plan(key,tip,...(key==='takeTen'?[exchange,ones]:[ones,exchange]));
      }
      if(l<r)return plan('minus','まずは 10から ひいて みよう。',number('10 − '+r+' ＝ □',10-r,
        '10から '+r+'を とると '+(10-r)+'。のこした '+l+'も あるよ。','diff10'));
      return plan('minus','くらいを そろえて みよう。',number(l+' − '+r+' ＝ □',l-r,
        'いちの くらいは '+(l-r)+'。のこりは '+(x-l)+' − '+(y-r)+' だね。','diff10'));
    }
    if(['carry','sum100','sum1000'].includes(id)){
      const l=x%10,r=y%10;
      if(l+r>=10){
        const key=n===x+y-10||value==='missedCarry'?'missedCarry':'plus';
        return plan(key,key==='missedCarry'?'できた 10を、じゅうの くらいに おくろう。':'10の まとまりを つくろう。',
          number(l+' ＋ □ ＝ 10',10-l,'あと '+(10-l)+'で 10だね。','fill10'),
          number(l+' ＋ '+r+' ＝ 10 ＋ □',l+r-10,r+'を '+(10-l)+' と '+(l+r-10)+'に わけるよ。','sum10'));
      }
      return plan('plus','くらいを そろえて みよう。',number(l+' ＋ '+r+' ＝ □',l+r,'いちの くらいは '+(l+r)+'。','sum10'));
    }
    if(['groups','table','mul2','double3'].includes(id)){
      const [u,v]=id==='groups'?nums(t.text):[x,y];
      if(u>=10)return plan('groups','10の まとまりと ばらに わけよう。',
        number(u%10+' × '+v+' ＝ □',u%10*v,'ばらの '+(u%10)+' を '+v+' かい。','table'),
        number((u-u%10)+' × '+v+' ＝ □',(u-u%10)*v,'10を '+(Math.floor(u/10)*v)+' こ あつめるよ。','groups'));
      return plan('groups','ひとつぶんが いくつ あるかな？',
        number(u+' が '+(v-1)+' こなら？',u*(v-1),'あと '+u+'を ひとつ たすと '+v+'こぶんだね。','join'));
    }
    if(['rem','split','remainder','divide'].includes(id)){
      const [u,v]=id==='remainder'?nums(t.text):[x,y],d=Math.floor(u/v);
      const group=number(v+' × □ が '+u+'を こえない いちばん 大きな □ は？',d,v+' × '+d+' ＝ '+v*d+'。もう1つだと '+v*(d+1)+'。','table');
      if(id==='remainder'||id==='rem')return plan(id==='remainder'?'remainder':'divide',
        id==='remainder'?'あまった分にも 車がいる？ いっぱいの袋だけ数える？':'わけた あとの のこりを みよう。',group,
        number(u+' − '+d*v+' ＝ □',u-d*v,'あまりは '+(u-d*v)+' だよ。','split'));
      return plan('divide','かけ算に もどして みよう。',group);
    }
    if(id==='area'){
      const h=2+q.index%5,b=3+Math.floor(q.index/5);
      if(h*b!==Number.parseInt(a))return;
      return plan(n===2*(h+b)||value==='border'?'border':'area','ふちの ながさと、なかの マスの かずは ちがうよ。',
        step('なかの マスを かぞえる しきは？',h+' × '+b,[h+' ＋ '+b,'('+h+' ＋ '+b+') × 2'],
          '1れつに '+h+' マス。'+b+' れつぶんを かぞえよう。','groups'));
    }
    if(['unlike','subUnlike5'].includes(id)){
      const gcd=(a,b)=>b?gcd(b,a%b):a,common=y*w/gcd(y,w);
      return plan('common','同じ大きさに 分けなおそう。',
        number(y+' と '+w+' の 最小公倍数は？',common,'どちらでも わりきれる、いちばん小さい正の数だよ。','multiple'),
        number(x+'/'+y+' ＝ □/'+common,x*common/y,'分母を '+common/y+'倍したら、分子も '+common/y+'倍。','equiv5'));
    }
    if(['fraction','simpleFrac3','fracMinus4'].includes(id)){
      const key=value==='denominator'||raw.split('/')[1]&&parseInt(raw.split('/')[1])===y+w?'denominator':'parts';
      return plan(key,'分けた 大きさは かわらないよ。',
        number('1/'+y+' が 2つで 2/□。□は？',y,'分母は '+y+' のまま。上の数だけ 計算しよう。','fractionUnit',[y*2]));
    }
    if(['clock','hour'].includes(id)){
      const hour=parseInt(a),min=a.includes('はん')?30:parseInt(a.split('じ')[1])||0;
      const key=value==='minutes'||n===hour?'minutes':'hour';
      const big=number('ながい はりが '+(min/5||12)+' を さすと なんぷん？',min,'ひとめもり 1ぷん。すうじの あいだは 5ふん。',id==='clock'?'hour':'count',[min/5||12,60-min]);
      const little=number('みじかい はりが さいごに とおった すうじは？',hour,'いまは '+hour+'じ だい。みじかい はりを みよう。',id==='clock'?'hour':'order',[hour%12+1,(hour+10)%12+1]);
      return plan(key,key==='minutes'?'ながい はりは「ふん」を おしえるよ。':'みじかい はりは「じ」を おしえるよ。',key==='minutes'?big:little);
    }
    if(id==='timeAdd')return plan('minutes','1じかんは なんぷんかな？',
      number('1じかん ＝ □ふん',60,'60ふんから '+y+'ふんを ひくよ。','hour',[100,30]));
    if(id==='head'||id==='tail'){
      const word=art.match(/[ぁ-んー]+/u)?.[0];
      if(!word)return;
      return plan('sounds',id==='head'?'ひだりから よんでみよう。':'いちばん みぎを みよう。',
        step('「'+word+'」の '+(id==='head'?'はじめ':'さいご')+'は？',a,[...word,...t.choices],
          [...word].join('・')+' と ひとつずつ よもう。','word'));
    }
    if(root.GardenAnswers.mode(id)==='kana'){
      const kanji=id.startsWith('kanji')||id==='compounds',small=/[っゃゅょッャュョー]/u;
      const pos=a.search(small),index=pos>=0?pos:0;
      const key=pos>=0?'small':kanji?'kanji':'kana';
      const distractors=t.choices.map(c=>c[index]||c[0]);
      const like={'っ':'つ','ゃ':'や','ゅ':'ゆ','ょ':'よ','ッ':'ツ','ャ':'ヤ','ュ':'ユ','ョ':'ヨ','ー':'一'};
      const tone=pos>=0?'ちいさい もじや、のばす おとを みつけよう。':kanji?'ことばを ひとつずつ よんでみよう。':'もじを じゅんばんに みよう。';
      const pre=kanji?'kanaFill':id==='word'?null:id==='kata'||id==='katakanaAll'?'kanaPic':'word';
      return plan(key,tone,step(a.length>1?'「'+a.slice(0,index)+'□'+a.slice(index+1)+'」の □は？':'□に ぴったりの もじは？',
        a[index],[like[a[index]]||'',...distractors,...'あいう'],'「'+[...a].join('・')+'」だね。',pre));
    }
    if(id.startsWith('enSpelling')){
      const p=a.search(/(.)\1/),index=p>=0?p+1:Math.min(1,a.length-1);
      return plan(p>=0?'repeat':'spelling',p>=0?'おなじ もじが ふたつ つづくよ。':'ひとつずつ じゅんばんに みよう。',
        step(a.slice(0,index)+' □ '+a.slice(index+1)+'　□ に入るのは？',a[index],[...a,...'eat'],
          a.split('').join(' · ')+' の じゅんばんだよ。','alphabet4'));
    }
  }
  function notice(q,t,value){
    if(q.probe||q.help||q.wrong.length||q.model)return;
    const info=detail(q,t,value);
    if(info)q.probe={key:info.key,results:[],at:0};
  }
  function probe(q,t){
    const p=q?.probe;
    if(!p)return;
    const plan=detail(q,t,p.key);
    if(!plan||plan.key!==p.key)return;
    const check=plan.checks[p.at];
    if(!check)return;
    const choices=check.choices.slice(),n=((q.seed>>>0)+p.at)%choices.length;
    return {...plan,...check,choices:choices.slice(n).concat(choices.slice(0,n))};
  }
  function tryStep(q,t,i){
    const p=q.probe,item=probe(q,t);
    if(!item||!p.open||p.results.length!==p.at||!Number.isInteger(i)||!item.choices[i])return false;
    p.results.push(item.choices[i]===item.answer);
    return true;
  }
  function next(q,t){
    const p=q.probe,item=probe(q,t);
    if(!item||!p.open||p.results.length!==p.at+1)return false;
    if(p.at+1===item.checks.length){p.done=true;p.open=false}
    else p.at++;
    return true;
  }
  function record(m,q,ok,today){
    const p=q.probe;
    if(!p){
      if(ok&&m.issue&&today>m.issue.day&&(!m.issue.entry||q.input))delete m.issue;
      return;
    }
    const info=probe(q,G.task(q.id,q.index));
    if(!info)return;
    const miss=p.results.indexOf(false);
    const resolved=p.done&&miss<0;
    const pre=miss>=0?info.checks[miss].pre:null;
    const attempts=m.issue?.key===p.key?(m.issue.count||0):0;
    m.issue={key:p.key,day:today,index:q.index,count:Math.min(9,attempts+1),entry:!!q.input,
      resolved:!!resolved,pre:pre!==q.id&&pre||null};
  }
  function similar(id,issue,pool){
    if(!issue||!pool.length)return pool;
    const other=pool.filter(i=>i!==issue.index);
    if(!other.length)return pool;
    if(['flip','takeTen','missedCarry'].includes(issue.key)){
      const more=other.filter(i=>{
        const [x,y]=G.plain(T[id].make(i).art).match(/\d+/g)?.map(Number)||[];
        return issue.key==='missedCarry'?x%10+y%10>=10:x%10<y%10;
      });
      if(more.length)return more;
    }
    return other;
  }
  function valid(b){
    const p=b.current?.q?.probe;
    if(p&&(!Object.hasOwn(notes,p.key)||!Array.isArray(p.results)||p.results.length>2||
      p.results.some(v=>typeof v!=='boolean')||![0,1].includes(p.at)||p.at>p.results.length))return false;
    return Object.entries(b.memory).every(([id,m])=>!m.issue||
      (Object.hasOwn(notes,m.issue.key)&&(!m.issue.pre||M.byId[m.issue.pre]?.k===M.byId[id].k)));
  }
  root.GardenReview={notes,prior,detail,notice,probe,tryStep,next,record,similar,valid};
})(globalThis);
