/* Same report on the device and in a read-only file. Never infer a skill
   from time or an ungraded activity, or fill in a missing observation. */
(function(root){
  'use strict';
  const M=root.LearningPath,T=root.PathTopics,G=root.GardenTutor,F=root.GardenGrowth;
  const names={m:'算数',j:'国語',e:'英語',s:'理科',g:'社会'};
  const labels={review:'要復習',growing:'練習中',steady:'順調',kept:'定着の兆し'};
  const title=id=>T[id].title.replace(/\s+/g,' ');
  const date=d=>new Date(d*86400000);
  const md=d=>(date(d).getUTCMonth()+1)+'/'+date(d).getUTCDate();
  const ok=r=>r.ok===true&&!r.miss&&!r.help&&!r.copy;
  const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
  const idx=r=>Number.isInteger(r.i)&&r.i>=0&&r.i<G.count(r.id);
  const applied=r=>idx(r)&&r.i>=T[r.id].size;
  const practice={
    flip:'紙に52を「40と12」と書き、「12から8を取ったら？」と聞いてみてください。残りに十のまとまりを戻します。',
    takeTen:'丸を10個ずつ2組と、2個描きます。8個消すとき、10個の組を一つほどいたら何組残るか、一緒に見てみましょう。',
    minus:'丸を12個描いて、10個を囲みます。「ここから5個消したら？」と聞いて、囲みの中に何個残るか見てみましょう。',
    missedCarry:'紙に丸を8個と7個描き、「いくつ移すと10個になる？」と聞いてみてください。10と残りの数を声に出します。',
    plus:'丸を6個と5個描き、合わせて10個を囲みます。残りがいくつか、一緒に数えましょう。',
    groups:'お皿を3枚描いて丸を2個ずつ置き、「一皿に何個？ お皿は何枚？」と別々に聞いてみましょう。',
    divide:'12個の丸を3人で分けた絵を描きます。「4個ずつを3人分集めたら？」と、かけ算で元の数に戻してみましょう。',
    remainder:'丸を13個描き、4個ずつ囲みます。「全部を箱にしまうには何箱？」と、余った1個の行き先も考えましょう。',
    border:'方眼紙に縦3マス、横4マスの長方形を描き、指で輪郭をたどってから、中のマスを数えてみてください。',
    area:'タテ3行、ヨコ4列のマスを描きます。一列分をぬって、同じ列がいくつあるか数えましょう。',
    denominator:'紙を4等分し、1つ分と2つ分を別の色でぬります。ぬった部分は全部で何分のいくつでしょう。',
    parts:'折り紙を同じ大きさに4つに折り、開いて一つだけ色をぬります。「何個に分けたうちのいくつ？」と聞いてみましょう。',
    common:'同じ紙を2枚用意して、半分と4分の1を折ります。両方を4等分すると半分が何個分になるか比べてみましょう。',
    minutes:'時計の長い針が12から3まで進むところを指でたどり、5、10、15分と一緒に数えましょう。',
    hour:'時計を見て、短い針が最後に通った数字を指してもらいましょう。長い針を読む前に「何時台？」と聞いてみてください。',
    sounds:'「さくら」をゆっくり一緒に言って、最初の「さ」と最後の「ら」で手をたたきましょう。',
    kana:'「く」「る」「ま」を紙に一文字ずつ書き、並べ替えて「くるま」に戻してもらいましょう。',
    small:'「きて」と「きって」をゆっくり読み、手拍子の数を比べます。小さい「っ」でも一拍あることを確かめましょう。',
    kanji:'本の表紙から知っている漢字を一つ選びます。言葉ごと読んで、本文にも同じ字があるか探しましょう。',
    spelling:'英単語を一つ、声に出しながら一文字ずつ指で追います。一度隠してから順番を思い出してみましょう。',
    repeat:'apple の p など、続けて同じ字を書く場所を囲み、指で二度たたきながら一緒に言いましょう。'
  };

  function calendar(b,items,end){
    const days=[];
    for(let day=end-6;day<=end;day++){
      const seen=items.filter(e=>e.day===day),d=b.pace?.days.find(d=>d.day===day);
      const regular=Math.max(seen.length,d?.regular||0),extra=d?.extra||0;
      const ms=d?.ms??seen.reduce((n,r)=>n+(r.ms||0),0);
      const known=d?d.regular+d.extra:seen.filter(e=>e.ms!=null).length;
      days.push({day,regular,extra,known,ms,n:regular+extra});
    }
    return days;
  }
  function describe(b,id,rows,start,end){
    const mark=b.memory[id]?.issue;
    const issue=mark&&!mark.resolved&&typeof mark.key==='string'&&Number.isInteger(mark.day)&&
      mark.day>=start&&mark.day<=end&&!rows.some(r=>r.day>mark.day&&ok(r)&&(!mark.entry||r.direct))?mark.key:null;
    const last=rows.at(-1),sample=rows.slice(-5);
    const hits=rows.filter(ok).length,errors=sample.filter(e=>e.miss).length;
    const helped=sample.filter(e=>e.help).length;
    const repeat=errors>=2&&!sample.slice(-2).every(ok);
    const checks=sample.some(e=>ok(e)&&e.delayed);
    const good=ok(last)&&sample.length>=3&&sample.filter(ok).length/sample.length>=.8;
    const kept=checks&&b.memory[id]?.step>=3&&F.stage(b,id)>=3&&ok(last)&&sample.every(ok);
    const status=issue||repeat?'review':kept?'kept':good||checks&&ok(last)?'steady':'growing';
    return {id,field:F.fieldOf[id],grade:M.byId[id].g,rows,issue,errors,helped,hits,status,
      priority:issue?4:repeat?3:helped>=2&&!sample.slice(-2).every(ok)?2:0};
  }
  function highlights(b,items,topics){
    const lines=[],words=new Set();
    for(const r of items){
      if(!r.id.startsWith('kanjiSet')||!ok(r)||!r.direct||!idx(r)||applied(r))continue;
      words.add(G.term(T[r.id].make(r.i)));
    }
    if(words.size)lines.push('「'+[...words].slice(0,2).join('」「')+'」'+(words.size>2?'など':'')+
      '、漢字を含む'+words.size+'語の読みを自分で入力できました。');
    const candidates=[];
    for(const c of topics){
      const {id,rows}=c;
      const wins=rows.filter(ok);
      if(!wins.length||words.size&&id.startsWith('kanjiSet'))continue;
      const n=wins.filter(r=>r.direct).length,challenge=wins.filter(applied).length,again=wins.some(e=>e.delayed);
      const fruit=b.memory[id]?.skill?.fruit;
      const won=wins.some(r=>applied(r)&&r.day===fruit);
      const text=won?'応用問題を自力で解き、庭に「みのり」がつきました。':
        n?'選択肢を使わずに答えを入力し、'+n+'問に正解しました。':
        again?'日をあけて復習した問題に、自力で正解しました。':
        challenge?'応用問題に'+challenge+'問、自力で正解しました。':
        wins.length+'問を自力で解きました。';
      candidates.push({weight:won?5:n?4:again?3:challenge?2:1,text:'「'+title(id)+'」で'+text});
    }
    candidates.sort((a,z)=>z.weight-a.weight);
    return [...lines,...candidates.map(c=>c.text)].slice(0,2);
  }
  function build(b,anchor){
    const end=M.day(anchor),start=end-6;
    if(!Number.isInteger(end))throw Error('Invalid report date');
    const items=b.week.filter(e=>Number.isInteger(e.day)&&e.day>=start&&e.day<=end);
    const days=calendar(b,items,end),regular=sum(days,'regular'),extra=sum(days,'extra');
    const known=sum(days,'known'),ms=sum(days,'ms'),total=regular+extra;
    const active=days.filter(d=>d.n>0).length;
    const checks=items.filter(e=>e.delayed===true),direct=items.filter(e=>e.direct);
    const byId=new Map();
    for(const r of items){
      if(!byId.has(r.id))byId.set(r.id,[]);
      byId.get(r.id).push(r);
    }
    const topics=[...byId].map(([id,rows])=>describe(b,id,rows,start,end))
      .sort((a,z)=>z.priority-a.priority||z.rows.at(-1).day-a.rows.at(-1).day);
    const fields=[];
    for(const f of Object.values(F.fields)){
      const matches=topics.filter(t=>t.field===f.key);
      if(!matches.length)continue;
      const t=matches[0];
      fields.push({field:f.key,id:t.id,grade:t.grade,status:t.status,hits:t.hits,n:t.rows.length});
    }
    const top=topics[0],worry=top?.priority?top:null;
    const caution=worry?'「'+title(worry.id)+'」で'+(worry.issue?
      '「'+root.GardenReview.notes[worry.issue]+'」を一緒に確かめてみましょう。答え方から考えられる手がかりです。':
      worry.errors>=2?'直近'+Math.min(worry.rows.length,5)+'問のうち、'+worry.errors+'問を解き直しました。':
      '直近'+Math.min(worry.rows.length,5)+'問のうち、'+worry.helped+'問でヒントを使いました。'):'';
    const good=highlights(b,items,topics);
    if(!good.length&&regular)good.push('いつものレッスンで、最後まで'+regular+'問に取り組みました。');
    if(!regular&&extra)good.push('復習やおまけの問題に'+extra+'問取り組みました。いつものレッスンは同じ場所から続けられます。');
    const activity=top?practice[top.issue]||root.GardenPace.quest(top.id):
      extra?'「いちばんおもしろかった問題はどれ？」と聞いて、どんなふうに考えたか話してもらいましょう。':'';
    return {start,end,days,active,regular,extra,total,known,ms,partial:known>0&&known<total,
      limited:regular>items.length||items.length>=500,items:items.length,hits:items.filter(ok).length,
      direct:direct.length,typed:direct.filter(ok).length,switched:direct.filter(e=>e.help).length,
      checks:checks.length,passed:checks.filter(ok).length,
      fields,good,caution,activity};
  }

  function duration(r){
    if(!r.known)return '未計測';
    if(r.ms<60000)return '1分未満';
    return '約'+Math.round(r.ms/60000)+'分';
  }
  function fields(r){
    if(!r.fields.length)return '';
    const cards=r.fields.map(item=>{
      const f=F.fields[item.field];
      return '<li><div><strong>'+names[f.k]+' ・ '+esc(f.title)+'</strong>'+
        '<span class="week-tag week-'+item.status+'">'+labels[item.status]+'</span></div>'+
        '<small>'+(item.grade?'小'+item.grade:'入門')+'　'+esc(title(item.id))+'<br>自力で '+item.hits+' / '+item.n+'問</small></li>';
    });
    return '<h4>分野ごとのようす</h4><p class="week-note">各分野から、復習したいテーマか最近のテーマを一つずつ表示。学年はその教材の目安です。</p>'+
      '<ul class="week-fields">'+cards.slice(0,4).join('')+'</ul>'+
      (cards.length>4?'<button type="button" class="week-more" aria-expanded="false">ほかの '+(cards.length-4)+' 分野も見る</button>'+
        '<ul class="week-fields" hidden>'+cards.slice(4).join('')+'</ul>':'');
  }
  const detail=(what,n,total)=>'<div><dt>'+what+'</dt><dd>'+(total?n+' / '+total+'問':'記録なし')+'</dd></div>';
  function html(b,anchor){
    const r=build(b,anchor),year=date(r.start).getUTCFullYear(),last=date(r.end).getUTCFullYear();
    const period=year+'年 '+md(r.start)+' 〜 '+(last===year?'':last+'年 ')+md(r.end);
    const heading='<div class="week-heading"><h3>7日間の成長レポート</h3><span>'+period+'</span></div>';
    if(!r.total)return '<section class="garden-week week-empty">'+heading+
      '<p>この期間に解き終えた問題はまだありません。いつものレッスンを始めると、できたことや声かけの例がここに表示されます。</p></section>';
    const chart=r.days.map(d=>{
      const label='日月火水木金土'[date(d.day).getUTCDay()];
      return '<li class="'+(d.n?'week-on':'')+'" aria-label="'+md(d.day)+' '+label+'曜日 '+d.n+'問">'+
        '<span>'+label+'</span><b>'+(d.n||'–')+'</b></li>';
    }).join('');
    const calendar='<div class="week-calendar"><p><b>'+r.active+'日</b> 学習　<b>'+r.total+'問</b></p>'+
      '<span>回答時間 '+duration(r)+(r.partial?'（一部）':'')+'</span></div>'+
      '<ol class="week-days" aria-label="曜日ごとの問題数">'+chart+'</ol>'+
      '<p class="week-note">通常 '+r.regular+'問 ・ 復習とおまけ '+r.extra+'問</p>';
    const notes='<div class="week-news"><h4>できたこと</h4>'+
      r.good.map(s=>'<p>'+esc(s)+'</p>').join('')+
      (r.caution?'<h4>一緒に確かめたいこと</h4><p>'+esc(r.caution)+'</p>':'')+'</div>'+
      '<div class="week-activity"><h4>おうちでできること</h4><p>'+esc(r.activity)+'</p></div>';
    const evidence=r.items?'<h4>通常レッスンでの自力正解</h4><dl class="week-evidence">'+
      detail('全体',r.hits,r.items)+detail('入力で出した問題',r.typed,r.direct)+detail('後日の復習',r.passed,r.checks)+'</dl>'+
      '<p class="week-note">'+(r.switched?'入力問題'+r.direct+'問のうち、'+r.switched+'問は途中で選択肢に切り替えました。':'')+
      '見本を写す練習は入力問題から除いています。入力問題と後日の復習は重なる場合があります。</p>':'';
    return '<section class="garden-week">'+heading+calendar+notes+evidence+fields(r)+
      (r.limited?'<p class="week-note">解き方と分野の集計は、保存されている直近500問までです。</p>':'')+
      '<p class="week-note">'+(r.known?'回答時間は解き終えた問題の目安です。非表示の時間は除き、連続して測るのは最長1分、1問あたり計3分までです。':'')+
      (r.known<r.total?'計測前の記録には時間がありません。':'')+'授業、診断、冒険試験、従来の5問練習は集計に含みません。</p></section>';
  }
  root.GardenWeek={build,html,duration,practice};
})(globalThis);
