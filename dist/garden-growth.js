
/* Field placement is optional. Keep the released deck indices, grade evidence
   and the visit in progress separate from each short trip into the forest. */
(function(root){
  'use strict';
  const M=root.LearningPath,T=root.PathTopics,G=root.GardenTutor;
  const fields=Object.create(null),fieldOf=Object.create(null);
  function field(k,key,title,match){
    const topics=M.route[k].flat().filter(id=>!fieldOf[id]&&(!match||
      (typeof match==='string'?match.split(' ').includes(id):match.test(id))));
    if(!topics.length)throw Error('Empty field '+key);
    const bands=[...new Set(topics.map(id=>M.byId[id].g))];
    fields[key]={k,key,title,topics,bands};
    for(const id of topics)fieldOf[id]=key;
  }
  field('m','numbers','かず・くらい','count more order pattern queue tenPlace tenSkip toHundred place4 big3 abacus3 large round abacus4 powers5 evenodd5');
  field('m','plus','たしざん','fill5 join fill10 sum10 missing carry sum100 sum1000');
  field('m','minus','ひきざん','take diff10 borrow diff100 tens inverse2 diff1000');
  field('m','times','かけざん・わりざん','groups table mul2 split rem remainder double3 divide common multiple');
  field('m','clock','とけい・じかん','hour clock timeAdd hours2 seconds3');
  field('m','shapes','かたち・ずけい','solids1 corners2 box2 radius tri3 sphere3 angle parallel4 quad4 net4 position4 angles5 congruent5 solid5 scale mirror point6');
  field('m','measure','ながさ・ひろさ','compare1 length water rectAround units2 distance mass area cubeNet triangle volume trapezoid5 otherAreas5 circum5 circle prism rough6');
  field('m','parts','小数・分数','halves fractionUnit tenths3 simpleFrac3 decimal decAdd fraction mixed4 decTimes4 fracMinus4 timesDec byDec unlike equiv5 subUnlike5 fracMul fracDiv');
  field('m','data','ひょう・グラフ','pictureData1 table2 bar line cross4 mean band5 median cases mode6 hist6 dots6');
  field('m','relations','式・お金・割合');
  field('j','kana','かな・おと','word head tail sounds kanaPic kanaFill kata katakanaAll small1 sounds1 roman');
  field('j','kanji','かんじ',/^(kanji|compounds|radical)/);
  field('j','reading','おはなし・読解',/^(reason|placeJP|jpFirst|jpSentence|orderJP|mindJP|storyName|readingAdvanced|passageEvidence|notice|feeling|refer|paragraph|poem|classics|sources)/);
  field('j','sentence','ぶんの しくみ',/^(who|verb|particles|punct|quotes|subject|structure|link|edit|plan|revise)/);
  field('j','words','ことば・いみ');
  field('e','enWords','たんご',/^(animals|food|things|colors|bodyEN|toolsEN|houseEN|actEN|wordEN_|daysEN|monthsEN)/);
  field('e','writing','もじ・つづり',/^(alphabet|enSpelling|order5|letter6)/);
  field('e','listening','おと・ききとり',/^(engcount|enganimal|engphrase|engaction|enListening|engplace|engbeside)/);
  field('e','english','えいごの かいわ');
  field('s','life','生き物','plant3 insect body4 season4 seed5 flower5 fish5 birth5 human6 nature6 plantWater6');
  field('s','sky','天気・地球','shadow sky4 soil4 weather4 rain5 cloud5 rock6 moon6 earth6');
  field('s','forces','ものと 力');
  field('g','place','地図・地域',/^(map|symbols|pref|region|land|atlas|japan|weather|landscape|world|global)/);
  field('g','history','昔のくらし・歴史',/^(townPast|culture|pioneers|h\d|early|warriors|modern|timeLine)/);
  field('g','society','くらしと 仕事');
  const list=k=>Object.values(fields).filter(f=>f.k===k);
  const enabled=(b,k)=>M.base(k)===0||M.wide(b);
  const within=(f,g)=>f.topics.filter(id=>M.byId[id].g===g);
  function nearest(f,g){return f.bands.find(n=>n>=g)??f.bands.at(-1)}
  function position(b,f){
    const from=b.starts?.[f.key]??nearest(f,b.levels[f.k]);
    return f.bands.find(g=>g>=from&&within(f,g).some(id=>!M.mastered(b,id)))??f.bands.at(-1);
  }
  // A placement changes just this strand. No skipped theme is marked passed.
  function scope(b,k){
    const g=b.levels[k],base=M.route[k][g];
    if(!b.starts)return base;
    const earlier=list(k).flatMap(f=>b.starts[f.key]<g?
      f.topics.filter(id=>M.byId[id].g>=b.starts[f.key]&&M.byId[id].g<g):[]);
    return [...earlier,...base.filter(id=>(b.starts[fieldOf[id]]??g)<=g)];
  }
  function align(b,k){
    while(b.levels[k]<6&&!scope(b,k).length)b.levels[k]++;
  }
  function setStart(b,key,g){
    const f=fields[key];
    if(!f||!f.bands.includes(g))return false;
    (b.starts??={})[key]=g;
    (b.priority??={})[f.k]=key;
    if(b.rechecks)delete b.rechecks[f.k];
    align(b,f.k);
    return true;
  }
  function reset(b,k){
    if(b.starts)for(const f of list(k))delete b.starts[f.key];
    if(b.priority)delete b.priority[k];
  }
  function pick(b,k,today,normal){
    const key=b.priority?.[k],anchor=b.levels[k];
    const stuck=normal.some(id=>b.records[id]?.misses>=2||b.memory[id]?.skill?.errors>=2);
    if(!key&&!stuck&&!b.starts)return;
    // The next lesson honours an explicit choice. Afterwards share the time
    // with other fields, even when a different strand needs more practice.
    const recent=b.recent.filter(l=>l.kind===k).slice(-2);
    const candidates=[];
    for(const f of list(k)){
      const g=position(b,f);
      const placed=b.starts?.[f.key]!=null;
      if(f.key!==key&&!placed&&(g<=anchor||!stuck||!f.topics.some(id=>M.byId[id].g<=anchor&&M.mastered(b,id))))continue;
      if(f.key!==key&&recent.some(l=>M.byId[l.id]?.g>anchor||b.starts?.[fieldOf[l.id]]!=null))continue;
      let ids=within(f,g).filter(id=>!M.mastered(b,id));
      if(f.key===key){
        const start=b.starts?.[key]??g;
        ids=within(f,start).filter(id=>!M.mastered(b,id));
        return ids[0]||within(f,start)[0];
      }
      const id=ids.filter(id=>b.records[id]?.lastDay!==today).slice(0,3).sort((x,y)=>(b.records[x]?.lastDay??-1)-(b.records[y]?.lastDay??-1))[0];
      if(id)candidates.push(id);
    }
    return candidates.sort((x,y)=>(b.records[x]?.lastDay??-1)-(b.records[y]?.lastDay??-1))[0];
  }

  const steps=['たね','ふたば','つぼみ','おはな','みのり'];
  const meaning=['これから出会う','お手本や助けと一緒に','選択肢から自分で正解','自分で入力、または選択問題を別の日にも自力で正解','後日の応用問題も自力で正解'];
  function stage(b,id){
    const m=b.memory[id],s=m?.skill,r=b.records[id];
    // Previously saved scores contain no reliable distinction between a
    // copied answer and one produced without seeing a model.
    if(s?.fruit!=null)return 4;
    if(s?.bloom!=null)return 3;
    if(s?.choice!=null||r?.passed||r?.samples?.some(a=>a.ok))return 2;
    return m||r?.days?1:0;
  }
  function planted(b,ids){
    const counts=steps.map(()=>0);
    for(const id of ids)counts[stage(b,id)]++;
    return counts;
  }
  function record(b,q,ok,today,applied){
    const m=b.memory[q.id],s=m.skill??={};
    if(!ok||q.model)return;
    if(s.bloom<today&&applied)s.fruit??=today;
    if(q.input||s.choice<today&&!root.GardenAnswers?.supports(q.id))s.bloom??=today;
    if(!q.input)s.choice??=today;
  }
  function valid(b){
    if(b.starts&&(!plain(b.starts)||Object.entries(b.starts).some(([key,g])=>!fields[key]?.bands.includes(g))))return false;
    if(b.priority&&(!plain(b.priority)||Object.entries(b.priority).some(([k,key])=>fields[key]?.k!==k)))return false;
    if(b.starts&&M.kinds.some(k=>!scope(b,k).length))return false;
    return Object.values(b.memory).every(m=>{
      const s=m.skill;
      return s==null||plain(s)&&['directOn','choice','bloom','fruit'].every(k=>s[k]==null||Number.isFinite(s[k]))&&
        ['direct','errors'].every(k=>s[k]==null||Number.isInteger(s[k])&&s[k]>=0&&s[k]<=9);
    });
  }
  const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  root.GardenGrowth={stage,steps,meaning,planted,record,fields,fieldOf,list,enabled,within,nearest,position,scope,align,setStart,reset,pick,valid};
})(globalThis);
