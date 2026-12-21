const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const fixture=require('./qa/voice-fixture.cjs');
const audit=require('./qa/voice-audit.cjs');
const {c,run,read,capture,storage}=fixture();
const {Niwatchi:N,NiwatchiLines:L,GardenSpeech:S,GardenTutor:G}=c;
const owner=run('person()');
const save=JSON.stringify(run('data'));
const plain=text=>text.replace(/[。！？、 ]/g,'');
for(const [event,rows] of Object.entries(L.lines)){
  for(const grade of [0,1,2,3,4,5,6]){
    const candidates=rows[L.band(grade)]||rows[0],got=new Set();
    assert.ok(candidates.length>=3,event);
    let last='';
    for(let i=0;i<24;i++){
      const line=L.pick(owner,event,grade);
      assert.ok(candidates.includes(line));
      assert.notEqual(plain(line),last);
      last=plain(line);got.add(line);
    }
    assert.equal(got.size,candidates.length,event);
  }
}
const second={};
assert.equal(L.pick(second,'right',2),L.lines.right[1][0]);
for(const q of [{},{help:true},{tried:false,wrong:[]},{wrong:false}]){
  assert.equal(N.right(q),'right');assert.equal(N.right(q,true),'quick');
}
for(const q of [{tried:true},{wrong:true},{wrong:[0]}])assert.equal(N.right(q,true),'recovered');
for(const role of ['right','quick','finish','hint','retry']){
  assert.doesNotMatch(L.lines[role].flat().join(''),/あきらめ|見直して、できた|今度は|連続|成長|前より|がんば|頑張|もう一度考えた/);
}
assert.equal(N.compare(0),'どっちが多いかな？');
assert.equal(N.compare(2),'どちらが多いか、くらべてみよう！');
assert.equal(N.compare(5),'二つの数を比べてみよう。');
assert.equal(N.grade('count'),0);assert.equal(N.grade('clock'),2);assert.equal(N.grade('ratio'),6);
assert.equal(N.courseGrade({i:0}),0);assert.ok(N.courseGrade({i:12})>=3);
assert.equal(N.courseGrade({i:20}),0);assert.equal(N.courseGrade({level:20}),3);
assert.equal(N.legacyPrompt({type:'count',objects:8,answer:8,text:'8'},false),'いくつあるかな？');
assert.equal(N.legacyPrompt({starter:true,objects:3,text:'3'},false),'いくつあるかな？');
const original=G.task('sounds1',5);
assert.doesNotMatch(read(N.question('sounds1',original))[0].text,/おちゃ/);
assert.match(read(N.explanation('sounds1',original,''))[0].text,/おちゃ/);
assert.doesNotMatch(read(N.classroom('compounds',{spoken:'「登山」の よみは？'},true))[0].text,/登山|とざん/);
assert.match(read(N.question('table2',G.task('table2',0)))[0].text,/犬がふたり、ねこがさんにん/);
assert.match(read(N.question('line',G.task('line',0)))[0].text,/ついたちからふつか/);
assert.match(read(N.question('proportion',G.task('proportion',0)))[0].text,/エックス.+ワイ/);
assert.equal(read(N.question('hours2',G.task('hours2',0)))[0].text,'いちじかん。合わせてなんぷん？');
assert.match(read(N.question('townData3',G.task('townData3',0)))[0].text,/公園の数.*ろっかしょ/);
assert.match(read(N.question('join',G.task('join',14)))[0].text,/お皿/);
assert.equal(read(N.question('timeLine6',G.task('timeLine6',20)))[0].text,
  '年表を作るよ。平城京への遷都と、江戸幕府の成立の間に入るのは？');
assert.match(read(N.question('alphabet4',G.task('alphabet4',30)))[0].text,/最後の文字を小文字/);
const kana=G.task('kanaFill',0);
const kanaTip=read(N.clue('kanaFill',kana,G.support('kanaFill',kana,{index:0,help:true,wrong:[]})))[0].text;
assert.match(kanaTip,/にゃー/);assert.doesNotMatch(kanaTip,/ねこ/);
const blank=G.task('like',12);
assert.doesNotMatch(read(N.clue('like',blank,{level:1,hint:blank.hint}))[0].text,/like/i);
const days=read(N.question('daysEN',G.task('daysEN',11)));
assert.deepEqual(days.map(u=>[u.lang,u.text]),[['en-US','Monday'],['ja-JP','次の曜日は？']]);
for(const id of ['count','kanji3','animals','plantWater6','map']){
  const t=G.task(id,0),before=JSON.stringify(t),prompt=read(N.question(id,t));
  const poisoned={...t,answer:'秘密の答え',choices:['秘密'],solution:'秘密',hint:'秘密',why:'秘密',draft:'秘密'};
  assert.deepEqual(read(N.question(id,poisoned)),prompt,id);
  assert.equal(JSON.stringify(t),before);
  for(const missed of [{tried:true},{wrong:[0,1]}]){
    const tip=N.clue(id,poisoned,{level:3,hint:'秘密の答え'},missed);
    assert.doesNotMatch(read(tip).map(u=>u.text).join(''),/秘密/);
  }
}
const bank={GardenVoicePacks:{}};
vm.runInNewContext(fs.readFileSync('dist/voices/ja.js','utf8'),bank);
const clips=bank.GardenVoicePacks.ja;
assert.deepEqual(Object.keys(clips).sort(),[...new Set(Object.values(L.lines).flat(2))].sort());
for(const src of Object.values(clips)){
  const audio=Buffer.from(src,'base64');
  assert.ok(audio.length>2400&&audio.length<50000);
  assert.equal(audio.subarray(0,3).toString(),'ID3');
  assert.ok(audio.includes(Buffer.from('VOICEVOX Nemo')));
}
assert.match(fs.readFileSync('dist/voices/ja-LICENSE.txt','utf8'),/VOICEVOX Nemo/);
S.configure('device-only',false);
assert.equal(JSON.stringify(run('data')),save);
assert.equal(JSON.parse(storage.get('kazunoniwa-voice-v1')).voice,'device-only');
for(const [q,expected] of [[{},'right'],[{wrong:true},'recovered'],[{help:true},'right']]){
  const [utterance]=capture(()=>N.legacyRight({i:0},q));
  assert.ok(L.lines[expected][0].includes(utterance.text));
}
// The automatic and replay path is the same for the normal lesson, extra sets and the forest.
const seen=new Set(),protectedReadings=new Set();
let english=0,neutral=0;
const totals=audit(({id,n,stage,k,applied,lines,reading},{t,q,e})=>{
  const key=[id,n,stage].join('/'),text=lines.map(u=>u.text).join(' ');
  for(const u of lines)if(u.lang==='ja-JP')assert.doesNotMatch(u.text,/[0-9A-Za-z]/,key);
  if(stage==='exercise-tip'&&['word','head','tail','sounds','animals'].includes(id))
    assert.doesNotMatch(text,/うさぎ|「う」|いぬ/,key);
  if(stage==='play-help'&&['cake','shop','vet'].includes(id))
    assert.doesNotMatch(text,/たす|ひく|えん|だすとぴったり|[a-z]/i,key);
  if(stage==='experiment'&&id==='shadow'&&text.includes('じゅうにじのかげ'))
    assert.match(text,/れいてんななメートル/);
  if(stage==='legacy'&&k==='en'){
    if(reading)assert.equal(lines.length,0,key);
    else{
      assert.equal(lines.length,1,key);
      assert.equal(lines[0].lang,'en-US',key);
      assert.equal(lines[0].text,e.audioTarget||e.word[3]||e.word[0],key);
    }
    return;
  }
  assert.ok(lines.length,key);
  if(stage==='legacy-hint'&&q?.readingTask){
    assert.ok(!text.includes('「'+q.answer+'」'),key);
    if(q.pictureClue)assert.ok(!text.includes(q.pictureClue.word),key);
  }
  if(!t)return;
  if(stage==='ask'){
    seen.add(k);
    const poison={...t,choices:['秘密'],answer:'秘密',why:'秘密',solution:'秘密',draft:'秘密'};
    assert.deepEqual(N.question(id,poison),N.question(id,t),key);
    assert.doesNotMatch(text,/❔|▮|●|▲|□|⭐|[０-９]|[＋×÷＝]|<svg/,key);
    if(t.voice){
      assert.equal(lines.length,1,key);
      assert.deepEqual([text,lines[0].lang,lines[0].rate],[t.voice,'en-US',.75],key);
      english++;
    }
  }
  if(stage==='ask'||stage.startsWith('hint')){
    if(id==='count'&&!applied){
      assert.doesNotMatch(text,/[0-9]|いっこ|にこ|さんこ|よんこ|ごこ|ろっこ|ななこ|はっこ|きゅうこ|じゅっこ/,key);
      neutral++;
    }
    if(t.jpSound)assert.ok(!text.includes(t.jpSound),key);
    if(id==='kanaFill'||id==='sounds1'&&!applied)assert.ok(!text.includes('「'+t.answer+'」'),key);
    if(id.startsWith('kanji')&&!applied){
      assert.ok(!text.includes('「'+t.answer+'」'),key);
      if(stage==='ask')assert.doesNotMatch(text,/「|」/,key);
      protectedReadings.add(id);
    }
    if((stage==='hint1'||stage==='hint2')&&['s','g'].includes(k))
      assert.ok(!text.includes('「'+t.answer+'」'),key);
  }
});
assert.deepEqual([...seen].sort(),['e','g','j','m','s']);
assert.ok(totals.basic>=9562&&totals.applied>=2656&&totals.legacy>=467);
assert.ok(totals.scenes>=1740&&totals.clips>=166);
assert.ok(english>=800&&neutral>=20&&protectedReadings.size>=20);
console.log('PASS dialogue, levels, pack, unchanged learners and all five subjects',JSON.stringify(totals));
