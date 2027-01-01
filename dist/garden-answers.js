
/* Only remove the choices where the prompt is complete on its own and the
   learner can construct an answer. Always leave a route back to the choices. */
(function(root){
  'use strict';
  const M=root.LearningPath,G=root.GardenTutor;
  const keep=new Set('more pattern decimal evenodd5 solids1 compare1 corners2 tri3 parallel4 quad4 net4 position4 formula5 point6'.split(' '));
  const kana=new Set('word head tail kanaPic kanaFill kata katakanaAll particles small1 sounds1 roman compounds'.split(' '));
  function mode(id){
    if(id==='hour'||id==='clock')return 'time';
    if(id==='sounds'||M.byId[id]?.k==='m'&&!keep.has(id))return 'number';
    if(kana.has(id)||/^kanji(?:Set|Context|[1-6]?$)/.test(id))return 'kana';
    if(id.startsWith('enSpelling'))return 'letters';
    return '';
  }
  const supports=id=>!!mode(id);
  function numberParts(answer){
    const match=answer.match(/^(\d+(?:\.\d+|\/\d+)?)\s*([^\d\s/.,]*)$/u);
    return match?{digits:match[1],unit:match[2]}:null;
  }
  function enable(q,t){
    const kind=mode(q.id);
    if(!kind||t.applied)return false;
    if(kind==='number'&&!numberParts(t.answer))return false;
    if(kind==='kana'&&!/^[ぁ-ゖァ-ヺー]{1,12}$/u.test(t.answer))return false;
    if(kind==='letters'&&!/^[a-z]{1,18}$/i.test(t.answer))return false;
    q.input=kind;
    if(kind==='letters')q.model=false;
    return true;
  }
  const model=q=>q.input==='letters'&&q.model!==false;
  function prepare(b,c,q){
    if(c.legacy||!supports(q.id))return;
    const id=q.id,m=b.memory[id],s=m?.skill,r=b.records[id];
    const attempts=c.asked;
    let show=false,copy=false;
    if(q.review||c.mixed){
      show=!!(s?.direct||r?.passed)&&(!s?.errors||m?.step>=1);
    }else if(!attempts&&mode(id)==='letters'&&!m){
      // On a new spelling deck try one example with a visible model.
      copy=show=true;
    }else if(!r?.days||m&&!s?.direct&&s?.choice==null&&!r?.samples?.some(a=>a.ok)){
      // About one card in five after a comfortable first encounter.
      show=attempts===(c.min===3?1:2)&&c.streak>=1;
    }else if(s?.errors||c.attempts.some(a=>a.entry&&!a.ok)){
      show=!attempts;
    }else if(!s?.direct){
      show=!attempts||attempts===2&&c.streak>0;
    }else if(s.direct<2){
      show=attempts===0||attempts===2;
    }else{
      // Keep a choice as a breather before going fully independent.
      show=r.passed||s.direct>=4||attempts!==1;
    }
    if(show&&enable(q,G.task(id,q.index))&&copy)q.model=true;
  }
  function record(m,q,ok,today){
    if(!q.input||model(q))return;
    const s=m.skill??={};
    if(ok){
      if(s.directOn==null||s.directOn<today){
        s.direct=Math.min(4,(s.direct||0)+1);s.directOn=today;
      }
      s.errors=0;
    }else if(q.tried)s.errors=Math.min(9,(s.errors||0)+1);
  }
  function demonstrated(b,c){
    if(!supports(c.id))return true;
    const s=b.memory[c.id]?.skill;
    return s?.direct>=2&&!s.errors&&c.attempts.some(a=>a.entry&&a.ok);
  }
  function norm(s){return s.normalize('NFKC').trim().toLowerCase()}
  function rational(s){
    if(!/^\d{1,12}(?:\/\d{1,12}|\.\d{1,10})?$/.test(s))return;
    const parts=s.split('/');
    if(parts.length===2)return BigInt(parts[1])?[BigInt(parts[0]),BigInt(parts[1])]:undefined;
    const [whole,decimal='']=s.split('.');
    return [BigInt(whole+decimal),10n**BigInt(decimal.length)];
  }
  // Only complete clock notation can be scored. Whitespace may separate
  // tokens, but never digits within a number.
  function timeParts(text){
    const value=norm(text);
    const colon=value.match(/^(\d{1,2})\s*:\s*(\d{1,2})$/);
    const named=value.match(/^(\d{1,2})\s*(?:じ|時)(?:\s*(はん|半)|(\s*\d{1,2})\s*(?:分|ふん|ぷん))?$/);
    if(!colon&&!named)return;
    const hour=Number((colon||named)[1]),minute=colon?Number(colon[2]):named[2]?30:Number(named[3]||0);
    if(hour<1||hour>12||minute>=60)return;
    return {hour,minute};
  }
  function time(text){
    const parts=timeParts(text);
    if(parts)return parts.hour*60+parts.minute;
  }
  // Input that does not yet form an answer is not a mathematical mistake.
  function unfinished(q,raw){
    if(typeof raw!=='string')return false;
    if(q.input==='time')return raw.length>32||!timeParts(raw);
    if(q.input!=='number')return false;
    const s=numberParts(raw.trim())?.digits||norm(raw);
    if(s.includes('/'))return !/^\d+\/\d+$/.test(s)||/\/0+$/.test(s);
    return s.includes('.')&&!/^\d+\.\d+$/.test(s);
  }
  function matches(q,t,raw){
    if(typeof raw!=='string'||!raw.trim()||raw.length>32)return false;
    const value=norm(raw),answer=norm(t.answer);
    if(q.input==='time')return time(answer)!=null&&time(value)===time(answer);
    if(value===answer)return true;
    if(q.input!=='number')return false;
    const parts=numberParts(t.answer);
    if(!parts)return false;
    const unit=norm(parts.unit);
    const digits=unit&&value.endsWith(unit)?value.slice(0,-unit.length).trim():value;
    if(digits===parts.digits)return true;
    // Some prompts specify exactly which denominator must be used.
    if(q.id==='equiv5'||q.id==='mixed4')return false;
    const x=rational(digits),y=rational(parts.digits);
    return !!x&&!!y&&x[0]*y[1]===x[1]*y[0];
  }
  // Use a stable set of character tiles after reload. Include distractors
  // and allow reuse of a tile, so repeated letters do not need duplicate keys.
  function pad(q,t){
    if(q.input==='number'){
      const parts=numberParts(t.answer);
      const extra=parts?.digits.includes('/')?'/':parts?.digits.includes('.')?'.':'';
      return {symbols:'1234567890'+extra,unit:parts?.unit||'',placeholder:extra==='/'?'分子 / 分母':'すうじで こたえる'};
    }
    if(q.input==='time')return {symbols:'1234567890じ'+(q.id==='clock'?'ふん':'はん'),unit:'',placeholder:q.id==='clock'?'□じ □ふん':'□じ・□じはん'};
    const letters=q.input==='letters',kata=/[ァ-ヺ]/.test(t.answer);
    const abc=letters?'abcdefghijklmnopqrstuvwxyz':kata?'アイウエオカキクケコサシスセソツヤユヨンー':'あいうえおかきくけこさしすせそつやゆよんー';
    const keys=new Set(t.answer.toLowerCase());
    const limit=Math.max(6,Math.min(12,keys.size+3));
    for(const a of t.choices)for(const ch of a.toLowerCase()){
      if(keys.size>=limit)break;
      if(letters?/^[a-z]$/.test(ch):kata?/^[ァ-ヺー]$/.test(ch):/^[ぁ-ゖー]$/.test(ch))keys.add(ch);
    }
    for(let i=0;keys.size<limit&&i<abc.length;i++)keys.add(abc[(q.seed+i*5)%abc.length]);
    return {symbols:[...keys].sort().join(''),unit:'',placeholder:letters?'つづりは？':kata?'カタカナで':'ひらがなで'};
  }

  // Only the original, locally generated picture-position bank supplies SVG.
  // A saved answer is always an index, never imported markup.
  const picture=(id,s)=>id==='jpFirst'&&s.startsWith('<svg ')&&s.endsWith('</svg>');
  const label=s=>s.replace(/<svg [^>]*aria-label="([^"]+)"[^>]*>[\s\S]*?<\/svg>/g,'$1');
  const choice=(id,s)=>picture(id,s)?s:esc(s);
  root.GardenAnswers={choice,picture,label,supports,mode,prepare,enable,model,record,demonstrated,timeParts,unfinished,matches,pad};
})(globalThis);
