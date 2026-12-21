
/* Local recovery only. Never contact another device or upload learners' files. */
(function(root){
  'use strict';
  const key='kazunoniwa-v1';
  const sizeLimit=8*1024*1024;
  const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  let dbPromise,latest,queued=0,writing=Promise.resolve(),lastWrite=0;
  let original=null,preUpgrade=null,blocked=false,unavailable=false,conflict=false,missing=false;
  // Save can run during startup, before the game's calendar helper is loaded.
  function localDay(){
    if(typeof todayKey==='function')return todayKey();
    const d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function warning(text){
    const el=document.querySelector('#storageWarning');
    if(el)el.textContent=text;
  }
  function read(){
    try{
      original=localStorage.getItem(key);blocked=false;conflict=false;
      if(original==null){missing=true;return}
      const value=JSON.parse(original,safeProperty);
      if(!value||value.version!==1||!Array.isArray(value.profiles)||!value.profiles.length||
        !value.profiles.every(p=>obj(p)&&typeof p.name==='string'&&obj(p.stats)&&FlowerRewards.valid(p.game)))throw Error();
      // Keep the exact pre-upgrade text, before any legacy normalizers run.
      // A new family has no earlier record to keep.
      preUpgrade=value.profiles.some(p=>obj(p.game)&&p.game.bloom===undefined)?original:null;
      return value;
    }catch{
      blocked=true;
      warning('もとの記録を開けません。上書きを止めました。「おうちの方へ」から控えをご確認ください。');
    }
  }
  function current(){
    if(localStorage.getItem(key)!==original){
      conflict=true;
      throw Error('ほかの画面で記録が変わりました。上書きを止めています。この画面の記録を書き出してから再読み込みしてください。');
    }
  }
  function write(raw,replace=false){
    if(blocked&&!replace)return false;
    try{
      current();
      if(raw!==original){
        localStorage.setItem(key,raw);
        original=raw;
        if(preUpgrade&&'indexedDB' in root){
          checkpoint(preUpgrade,true,true).catch(()=>{});
          preUpgrade=null;
        }
        schedule(raw);
      }
      blocked=false;
      warning('');
      return true;
    }catch(e){
      warning(conflict?e.message:'記録を保存できません。「おうちの方へ」でファイルに書き出し、空き容量と保存設定をご確認ください。');
      return false;
    }
  }
  // One independent IndexedDB store. Saves are serialized; updates within
  // a day share one slot. Keep three separate checkpoints before imports.
  function db(){
    if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
      const req=indexedDB.open('kazunoniwa-copies',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('copies',{keyPath:'id'});
      req.onsuccess=()=>resolve(req.result);
      req.onerror=req.onblocked=()=>reject(Error('控えを開けません。'));
    });
    return dbPromise;
  }
  async function operation(mode,fn){
    const conn=await db();
    return new Promise((resolve,reject)=>{
      const tx=conn.transaction('copies',mode),store=tx.objectStore('copies');
      const req=fn(store);
      tx.oncomplete=()=>resolve(req?.result);
      tx.onabort=tx.onerror=()=>reject(Error('端末内の控えを利用できません。'));
    });
  }
  function checkpoint(raw,before=false,upgrade=false){
    const time=Date.now(),day=localDay(),prefix=before?'before:':'day:';
    const id=prefix+(before?time:day);
    // If only localStorage disappeared, a fresh empty profile must not
    // overwrite today's only good copy.
    const preserve=!before&&missing;
    if(!before)missing=false;
    const job=writing.then(()=>operation('readwrite',store=>{
      const trim=(prefix,limit)=>{
        const list=store.getAllKeys();
        list.onsuccess=()=>{
          const keys=list.result.filter(k=>k.startsWith(prefix)).sort().reverse();
          for(const k of keys.slice(limit))store.delete(k);
        };
      };
      if(preserve){
        const previous=store.get(id);
        previous.onsuccess=()=>{
          const old=previous.result;
          if(old){
            store.put({...old,id:'before:'+old.time,before:true});
            trim('before:',3);
          }
        };
      }
      store.put({id,time,raw,before,upgrade});
      trim(prefix,before?3:7);
    }));
    writing=job.catch(()=>{unavailable=true});
    return job;
  }
  function flush(){
    if(!latest)return;
    clearTimeout(queued);queued=0;
    const raw=latest;latest=null;
    try{current()}catch{return}
    lastWrite=Date.now();
    checkpoint(raw).catch(()=>{});
  }
  function schedule(raw){
    if(!('indexedDB' in root)||unavailable)return;
    latest=raw;
    if(Date.now()-lastWrite>15000)flush();
    else if(!queued)queued=setTimeout(flush,1800);
  }
  if(typeof root.addEventListener==='function'){
    root.addEventListener('pagehide',flush);
    root.addEventListener('storage',e=>{
      if(e.key===null||e.key===key){
        try{current()}catch(err){warning(err.message)}
      }
    });
  }
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)flush()});
  function safeProperty(key,value){
    if(['__proto__','constructor','prototype'].includes(key))throw Error();
    return value;
  }
  function parse(raw){
    const value=JSON.parse(raw,safeProperty);
    if(!obj(value)||value.version!==1||!Array.isArray(value.profiles)||
        !value.profiles.length||value.profiles.length>10)throw Error();
    for(const p of value.profiles){
      if(!obj(p)||typeof p.name!=='string'||p.name.length>20||!Number.isSafeInteger(p.flowers)||p.flowers<0||!obj(p.stats))throw Error();
    }
    migrateMentalCurriculum(value);
    for(const p of value.profiles){
      for(const [k,s] of Object.entries(p.stats)){
        if(!/^\d+$/.test(k)||+k>=TOPICS.length||!obj(s)||
           !['ok','total','streak'].every(x=>Number.isSafeInteger(s[x])&&s[x]>=0)||s.ok>s.total||typeof s.mastered!=='boolean')throw Error();
      }
      if(!FlowerRewards.valid(p.game))throw Error();
      if(p.studio!=null&&!root.GardenStudio.valid(p.studio))throw Error();
      if(p.learningPath){
        const b=p.learningPath;
        if(!LearningPath.valid(b)||b.week.some(e=>!e||!Object.hasOwn(PathTopics,e.id))||
            b.recent.some(l=>!l||!Object.hasOwn(PathTopics,l.id)||typeof l.date!=='string'))throw Error();
      }
      for(const key of ['game','practice','rainbow','avatar','adaptive','englishWordPractice']){
        if(p[key]!=null&&!obj(p[key]))throw Error();
      }
      if(p.monthBook&&!p.learningPath&&!LearningPath.migrate(p))throw Error();
    }
    value.current=0;
    value.sound=!!value.sound;
    if(value.noListening){value.sound=false;value.music=false}
    return value;
  }
  async function fromFile(file){
    if(!file||file.size>sizeLimit)throw Error();
    return parse(await file.text());
  }
  function download(raw,name){
    const blob=new Blob([raw],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='kazunoniwa-record-'+todayKey()+'-'+name+'.json';
    a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function exportFile(one=false){
    const value=one?{version:1,mentalCurriculum:2,sound:data.sound,music:data.music,noListening:data.noListening,profiles:[person()],current:0}:data;
    download(JSON.stringify({...value,exportedAt:new Date().toISOString(),exportedDay:localDay()}),one?'one':'family');
    if(!one)try{localStorage.setItem('kazunoniwa-last-export',String(Date.now()))}catch{}
  }
  function reminder(){
    try{
      const time=Number(localStorage.getItem('kazunoniwa-last-export'));
      return !time||Date.now()-time>14*86400000;
    }catch{return true}
  }
  function summary(value,time=value.exportedAt){
    // A file read next month should still describe the week it was saved.
    const d=typeof time==='string'||typeof time==='number'?new Date(time):null;
    const local=typeof value.exportedDay==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value.exportedDay)&&
      Number.isInteger(LearningPath.day(value.exportedDay))&&new Date(value.exportedDay).toISOString().slice(0,10)===value.exportedDay;
    const anchor=local?value.exportedDay:d&&d.getFullYear()>=1970&&d.getFullYear()<=9999?
      [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'):localDay();
    const names={m:'算数',j:'国語',e:'英語',s:'理科',g:'社会'};
    return value.profiles.map((p,i)=>{
      const b=p.learningPath||(p.monthBook&&LearningPath.migrate(p));
      const rows=b?LearningPath.kinds.filter(k=>LearningPath.wide(b)||'mje'.includes(k)).map(k=>{
        const ids=LearningPath.scope(b,k);
        return names[k]+' '+(b.levels[k]?'小'+b.levels[k]:'入門')+'　'+ids.filter(id=>LearningPath.mastered(b,id)).length+' / '+ids.length;
      }):[];
      const n=Number.isSafeInteger(p.game?.coins)?p.game.coins:0;
      const f=p.game?.bloom;
      const collection=f?'<p>にわっち Lv.'+FlowerRewards.status(f.xp).level+' ・ '+f.xp+' XP ・ お花ガチャ券 '+f.tickets+
        '枚 ・ 花びら '+f.petals+'枚<br>図鑑 '+FlowerCatalog.items.filter(i=>f.seen.includes(i.id)).length+'点 ・ もどす箱 '+
        Object.keys(f.box).length+'点'+(f.pending?' ・ 未確認の抽選結果あり':'')+'</p>':'';
      const recent=b?.recent?.slice(-3).filter(l=>l&&Object.hasOwn(PathTopics,l.id))||[];
      const counts=b?GardenGrowth.planted(b,Object.keys(b.memory)):null;
      const plants=counts?'<p>学びの庭　おはな '+counts[3]+' ・ みのり '+counts[4]+'</p>':'';
      const review=b?Object.keys(b.memory).filter(id=>b.memory[id].issue&&!b.memory[id].issue.resolved)
        .sort((a,z)=>b.memory[z].issue.day-b.memory[a].issue.day).slice(0,3)
        .map(id=>esc(PathTopics[id].title)+'　'+esc(GardenReview.notes[b.memory[id].issue.key])):[];
      const exam=b?.exam?'<p>前回の冒険試験　自力で '+b.exam.log.filter(q=>q.ok).length+' / 5問</p>':'';
      return '<article><b>'+esc(p.name||'こども '+(i+1))+'</b><p>花 '+p.flowers+'本 ・ '+n+'コイン'+(b?' ・ 学習 '+b.visits+'回':'')+'</p>'+
        collection+(b?root.GardenWeek.html(b,anchor):'')+root.GardenStudio.report(p)+plants+exam+(review.length?'<p>一緒に確認するところ<br>'+review.join('<br>')+'</p>':'')+(b?'<p>確認したテーマ<br>'+rows.join('<br>')+'</p>':'')+
        (recent.length?'<p>最近の学習<br>'+recent.map(l=>esc(String(l.date||'').slice(0,10))+'　'+esc(PathTopics[l.id].title)).join('<br>')+'</p>':'')+'</article>';
    }).join('');
  }
  function combine(value,mode,i){
    if(mode==='all'){
      const {exportedAt,exportedDay,...next}=value;
      return next;
    }
    if(!Number.isInteger(i)||!value.profiles[i]||!['add','one'].includes(mode))throw Error();
    const list=data.profiles.slice();
    if(mode==='add'&&list.length>=10)throw Error();
    const at=mode==='add'?list.length:data.current;
    list[at]=value.profiles[i];
    return {...data,profiles:list,current:at};
  }
  async function apply(value,mode='all',i=0){
    const old=JSON.stringify(data),who=person(),next=combine(value,mode,i);
    const initialView=view,marker=document.querySelector('#garden-files'),previous=data,wasBlocked=blocked;
    const msg=mode==='all'?'この端末の全員分を、表示した記録で置き換えますか？':
      mode==='add'?value.profiles[i].name+'さんを別の子として追加しますか？':
      who.name+'さんの記録だけを '+value.profiles[i].name+'さんの記録で置き換えますか？';
    if(!confirm(msg))return false;
    current();
    const before=blocked&&original?original:old;
    if('indexedDB' in root){
      try{flush();await checkpoint(before,true)}
      catch{if(!confirm('復元前の控えを作れません。現在の記録を書き出し済みの場合のみ続けてください。続けますか？'))return false}
    }else if(!confirm('自動の控えが使えません。今の記録を別に保存しましたか？'))return false;
    if(data.profiles[data.current]!==who||JSON.stringify(data)!==old||view!==initialView||
       marker?.isConnected===false||!['parent','home'].includes(view))throw Error();
    for(const p of next.profiles)if(p.game&&!p.game.bloom)initGame(p);
    if(!write(JSON.stringify(next),true))throw Error();
    data=next;
    try{
      if(typeof stopMusic==='function')stopMusic();
      root.GardenSpeech?.stop();
      refresh();parents();
    }catch(error){
      // A malformed optional legacy field may only be noticed while rendering.
      // Recover the original family before allowing another save.
      data=previous;
      const restored=write(before,true);
      blocked=wasBlocked||!restored;
      warning(restored?'復元した記録を表示できず、変更を取り消しました。':'復元前の控えをご確認ください。');
      refresh();parents();
      throw error;
    }
    // A reload immediately after import can cancel the debounced daily copy.
    // Include any migrations the freshly rendered profile just committed.
    const status=document.querySelector('#importStatus');
    const panel=document.querySelector('#garden-files');
    if(status)status.textContent='端末内の控えを更新しています。';
    flush();await writing;
    if(status)status.textContent='記録を読み込みました。'+(unavailable?'自動の控えを使えないので、ファイルを保管してください。':'');
    if(panel){panel.open=true;panel.scrollIntoView?.({block:'start'})}
    try{localStorage.removeItem('kazunoniwa-last-export')}catch{}
    return true;
  }
  async function copies(){
    flush();await writing;
    const rows=await operation('readonly',store=>store.getAll());
    return rows.sort((a,b)=>b.time-a.time);
  }
  root.GardenFiles={copies,read,write,parse,fromFile,exportFile,apply,combine,summary,reminder,flush,operation,
    get blocked(){return blocked},get unavailable(){return unavailable||!('indexedDB'in root)},
    get original(){return original},download};
})(globalThis);
