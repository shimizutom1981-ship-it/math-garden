
/* Five optional checks use a separate deck. Finishing one cannot change the
   ordinary lesson, spend a review slot, grant grade credit or reset a visit. */
(function(root){
  'use strict';
  const M=root.LearningPath,T=root.PathTopics,G=root.GardenTutor,F=root.GardenGrowth,A=root.GardenAnswers;
  const storyIds=new Set(('count order fill5 fill10 sum10 diff10 carry borrow sum100 diff100 tens place4 sum1000 diff1000 mul2 table '+
    'large round divide decAdd timesDec byDec common multiple fracMul fracDiv ratio').split(' '));
  const labels=['おもいだそう','おはなし','じぶんで こたえよう','もう いちど','ちからを つかおう'];
  function story(id,index){
    if(!storyIds.has(id))return;
    const t=T[id].make(index),art=G.plain(t.art);
    const [x,y,z]=art.match(/\d+(?:[/.]\d+)?/g)||[];
    const make=(text,s,why)=>({...t,text,art:s?root.GardenKit.words(s):t.art,applied:true,why});
    switch(id){
      case 'count':return make('にわっちに ひとつずつ とどけるよ。いくつ いる？','','ひとつずつ さわって かぞえると '+t.answer+'こ。');
      case 'order':return make('つぎに よぶのは なんばん？',x+'ばん、'+y+'ばんの じゅんに ならんだよ。',y+'の つぎは '+t.answer+'だね。');
      case 'fill5':case 'fill10':{
        const n=id==='fill5'?5:10;
        return make('あと いくつ いる？','たねを '+n+'こ まくよ。いま '+(n-Number(t.answer))+'こ あるよ。',n+'こに なるまで かぞえよう。');
      }
      case 'sum10':case 'carry':case 'sum100':case 'sum1000':
        return make('ぜんぶで いくつ？','あかい たねが '+x+'こ。しろい たねが '+y+'こ。',x+' ＋ '+y+' ＝ '+t.answer+'。');
      case 'diff10':case 'borrow':case 'tens':case 'diff100':case 'diff1000':
        return make('のこりは いくつ？','たねが '+x+'こ。にわっちに '+y+'こ わたしたよ。',x+' − '+y+' ＝ '+t.answer+'。');
      case 'table':case 'mul2':return make('たねは ぜんぶで 何こ？','1ふくろに '+x+'こずつ。'+y+'ふくろ つくるよ。',x+' × '+y+' ＝ '+t.answer+'。');
      case 'place4':return make('たねは 合わせて 何こ？','千こ入りが '+x+'はこ、百こ入りが '+y+'はこ。','千の位に '+x+'、百の位に '+y+'を おこう。');
      case 'large':return make('何万こになる？','国じゅうの森に '+art+'この種を配ります。','1億は 10000万。万にそろえて数えよう。');
      case 'round':return make('およそ何人？','お祭りに '+x+'人来たよ。四捨五入して百の位までで表そう。',t.hint);
      case 'divide':return make('何箱できる？',x+'この球根を '+y+'こずつ箱に入れよう。',x+' ÷ '+y+' ＝ '+t.answer+'。');
      case 'decAdd':return make('合わせて何L？','午前に '+x+'L、午後に '+y+'L の水をあげたよ。',x+' ＋ '+y+' ＝ '+t.answer+'。');
      case 'timesDec':return make('面積は何m²？','長方形の花だん。たては '+x+'m、横は '+y+'m。',x+' × '+y+' ＝ '+t.answer+'。');
      case 'byDec':return make('何本に分けられる？',x+'mのひもを '+y+'m ずつ切り分けるよ。',x+' ÷ '+y+' ＝ '+t.answer+'。');
      case 'common':return make('いちばん多くて何人？','赤い花 '+x+'本と白い花 '+y+'本。どちらの色も余らず、同じ本数ずつみんなに配ろう。','両方を割り切れるいちばん大きな人数を考えよう。');
      case 'multiple':return make('次に重なるのは何日後？','朝市は '+x+'日ごと、花市は '+y+'日ごと。今日は両方開いています。','二つの周期が初めて重なるのは最小公倍数の日。');
      case 'fracMul':return make('赤い花は全体のどれだけ？','畑の '+x+' が花だん。そのうち '+y+' が赤い花の区画です。',x+' × '+y+' ＝ '+t.answer+'。');
      case 'fracDiv':return make('1mあたり何kg？','長さ '+y+'m のロープの重さは '+x+'kg です。',x+' ÷ '+y+' ＝ '+t.answer+'。');
      case 'ratio':return make('水は何mL必要？','原液と水を '+x+'：'+y+' で混ぜます。原液は '+z+'mL。',t.hint);
    }
  }
  const stamp=b=>Math.floor(b.visits/5)*5;
  const studied=b=>Object.keys(b.memory).filter(id=>F.enabled(b,M.byId[id].k));
  const ready=b=>!b.trip&&stamp(b)>(b.exam?.at||0)&&studied(b).length>0;
  const seed=()=>Math.floor(Math.random()*4294967296);
  function build(b,date){
    if(!ready(b))return false;
    const today=M.day(date),topics=studied(b);
    const recently=topics.slice().sort((a,z)=>b.memory[z].last-b.memory[a].last);
    const later=topics.slice().sort((a,z)=>b.memory[a].due-b.memory[z].due);
    const failed=[...new Set([...recently.filter(id=>b.memory[id].issue||b.memory[id].needsHelp),
      ...b.week.slice().reverse().filter(e=>e&&!e.ok&&topics.includes(e.id)).map(e=>e.id)])];
    const deck=[],used=new Set();
    function add(list,kind){
      const id=list.find(id=>!used.has(id))||list[0]||recently.find(id=>!used.has(id))||recently[0];
      const different=(b.exam?.log||[]).filter(q=>q.id===id).map(q=>q.index);
      const seen=new Set([...(b.memory[id].recent||[]),...different]);
      const reserved=new Set([...deck,b.current?.q].filter(q=>q?.id===id).map(q=>q.index));
      const task={id};
      if(kind==='apply'){
        const card=id.startsWith('kanjiSet')?b.memory[id].recent?.at(-1):null;
        const offset=card??(b.memory[id].applied||0)%G.size(id);
        task.index=T[id].size+offset;
      }else{
        const ids=Array.from({length:T[id].size},(_,i)=>i).filter(i=>!reserved.has(i));
        const pool=root.GardenReview.similar(id,b.memory[id].issue,ids);
        const fresh=pool.filter(i=>!seen.has(i)&&i!==G.lessons[id]?.sample);
        const deck=fresh.length?fresh:pool;
        task.index=deck[seed()%deck.length];
        if(kind==='story'&&storyIds.has(id))task.story=true;
        if(kind==='write'&&A.supports(id))task.write=true;
      }
      deck.push(task);used.add(id);
    }
    add(later.filter(id=>b.memory[id].last<today).length?later.filter(id=>b.memory[id].last<today):later);
    const stories=recently.filter(id=>storyIds.has(id));
    add(stories.length?stories:recently,stories.length?'story':'apply');
    add(recently.filter(A.supports),'write');
    add(failed.length?failed:later);
    const bloom=recently.filter(id=>b.memory[id].skill?.bloom<today&&F.stage(b,id)<4);
    add(bloom.length?bloom:recently,'apply');
    b.trip={type:'exam',at:stamp(b),deck,log:[]};
    prepare(b.trip);
    return true;
  }
  function prepare(x){
    const item=x.deck[x.log.length];
    const q=x.q={...item,help:false,wrong:[],seed:seed()};
    if(item.write)A.enable(q,G.task(q.id,q.index));
    x.phase='ask';
  }
  function finishOne(b,x,date){
    const q=x.q,{id,index,ok}=q,day=M.day(date);
    const applied=!!q.story||G.isNew(id,index);
    x.log.push({id,index,ok,applied,entry:!!q.input,help:!!q.help});
    const m=b.memory[id];
    if(ok&&applied&&m.skill?.bloom<day)m.skill.fruit??=day;
    if(!ok)m.due=Math.min(m.due,day+1);
    delete x.q;
    if(x.log.length<5)return prepare(x);
    x.phase='result';delete x.deck;
    b.exam={at:x.at,date,log:x.log.slice()};
  }
  function valid(b){
    const validCard=q=>q&&typeof q.id==='string'&&Object.hasOwn(b.memory,q.id)&&
      Number.isInteger(q.index)&&q.index>=0&&q.index<G.count(q.id)&&
      (!q.story||(storyIds.has(q.id)&&q.index<T[q.id].size));
    const validLog=(x,n)=>Number.isSafeInteger(x.at)&&x.at>0&&x.at%5===0&&x.at<=stamp(b)&&
      Array.isArray(x.log)&&x.log.length<=n&&x.log.every(q=>validCard(q)&&typeof q.ok==='boolean');
    if(b.exam&&(!validLog(b.exam,5)||b.exam.log.length!==5||!Number.isFinite(M.day(b.exam.date))))return false;
    const x=b.trip;
    if(x?.type!=='exam')return true;
    if(!validLog(x,5))return false;
    if(x.phase==='result')return x.log.length===5&&b.exam?.at===x.at;
    return x.at>(b.exam?.at||0)&&Array.isArray(x.deck)&&x.deck.length===5&&x.deck.every(validCard)&&
      x.log.length<5&&['ask','answer'].includes(x.phase)&&validCard(x.q)&&
      x.q.id===x.deck[x.log.length].id&&x.q.index===x.deck[x.log.length].index&&Array.isArray(x.q.wrong)&&
      (x.phase!=='answer'||typeof x.q.ok==='boolean');
  }
  root.GardenExam={storyIds,story,labels,ready,build,finishOne,valid};
})(globalThis);
