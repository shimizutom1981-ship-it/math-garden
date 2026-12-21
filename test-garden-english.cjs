const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const copy=x=>JSON.parse(JSON.stringify(x));
const family=studio=>JSON.stringify({version:1,mentalCurriculum:2,current:0,profiles:[{name:'テスト',stats:{},flowers:0,studio},{name:'下の子',stats:{},flowers:5}]});
const [S,F,M]=run('[GardenStudio,GardenFiles,LearningPath]');

const [E,D,packs]=run('[GardenEnglish,GardenEnglishData,GardenVoicePacks]');
const s=E.blank(),studio={version:1,english:s};
const saved=()=>{
  assert.ok(S.valid(studio));
  const fresh=F.parse(family(studio)).profiles[0].studio.english;
  assert.deepEqual(copy(fresh),copy(s));
  return fresh;
};
const totals={listen:0,read:0,spell:0};
const clips=new Set();
let rounds=0;
for(const key of Object.keys(D.sets)){
  const games=Object.values(E.games).filter(g=>g.type===key);
  assert.equal(games.length,6);
  run(fs.readFileSync('dist/voices/'+key+'.js','utf8'));
  const expected=new Set();
  for(const g of games){
    let at;
    for(const [j,c] of g.cards.entries()){
      const r=E.begin(s,g.id);
      assert.equal(r.at,j);assert.equal(c,E.card(r));assert.equal(E.type(r),key);
      assert.ok(c.en&&c.jp);
      const choices=E.choices(r);
      expected.add(c.en);rounds++;
      let n=choices.indexOf(c.answer);
      if(key==='walk'){
        if(j)assert.equal(c.from,at);
        const dir=c.en.match(/(up|down|left|right)/)[1];
        assert.equal(c.answer,c.from+({left:-1,right:1,up:-3,down:3})[dir]*(c.en.includes('two')?2:1));
        if(dir==='left'||dir==='right')assert.equal(Math.floor(c.answer/3),Math.floor(c.from/3));
        at=c.answer;
      }
      if(key==='chat'){
        assert.equal(c.replies.length,2);
        for(const [text,jp,reply] of c.replies){assert.ok(text&&reply&&jp);expected.add(text);expected.add(reply)}
        const test=copy(s);assert.ok(E.answer(test,1,true));
        assert.equal(E.feedback(test.runs[g.id]),c.replies[1][0]);
        n=0;
      }
      if(key==='spell'){
        const opts=E.tiles(r);
        assert.equal(opts.length,new Set(opts).size);
        for(const ch of c.answer)assert.ok(opts.includes(ch));
        E.input(r,'#'+c.answer.toUpperCase()+'123');assert.equal(r.draft,c.answer);n=0;
      }
      if(key==='cook'||key==='shop')assert.ok(choices.every(id=>E.foods[id.replace(/\d$/,'')]));
      assert.equal(choices.length,new Set(choices).size);assert.ok(n>=0);
      if(E.mode(r))totals[E.mode(r)]++;
      if(key!=='read'&&key!=='chat')assert.equal(E.answer(s,n,false),undefined);
      assert.equal(E.answer(s,77,true),undefined);
      assert.equal(E.next(s),undefined);
      assert.equal(E.answer(s,n,true),true);
      E.mark(s,false);E.mark(s,true);E.mark(s,true);
      assert.equal(E.answer(s,n,true),undefined);
      assert.equal(E.feedback(r),key==='chat'?c.replies[n][0]:c.en);
      assert.equal(E.next(s),j+1===g.cards.length);assert.ok(E.valid(s));
    }
    saved();
  }
  assert.deepEqual(new Set(Object.keys(packs[key])),expected);
  for(const t of expected){
    clips.add(t);
    assert.ok(Buffer.from(packs[key][t],'base64').length>2000);
  }
}
assert.equal(clips.size,D.clips().length);assert.equal(s.said,rounds);assert.equal(s.compared,rounds);
assert.equal(s.finished.length,36);
for(const [k,n] of Object.entries(totals))assert.deepEqual(copy(s[k]),[n,n]);
assert.ok(S.report({studio}).includes('話す練習 '+rounds+'回'));
assert.equal(E.begin(s,'constructor'),undefined);
const walk=E.begin(s,'walk1');
walk.shown=true;assert.ok(E.answer(s,1,false));assert.ok(!E.next(s));
assert.equal(E.answer(s,4,true),false);assert.equal(E.answer(s,4,true),undefined);
assert.equal(E.answer(s,2,true),true);
assert.deepEqual(copy(s.listen),[totals.listen+1,totals.listen]);
assert.deepEqual(copy(s.read),[totals.read+1,totals.read+1]);
const spell=E.begin(s,'spell1');
E.input(spell,'ＣＡＲ');assert.equal(E.answer(s,0,true),false);
E.input(spell,'cat');assert.ok(E.answer(s,0,true));E.next(s);
const step=s.runs.spell1;
step.help=step.shown=true;E.input(step,E.card(step).answer);assert.ok(E.answer(s,0,false));
assert.deepEqual(copy(s.spell),[totals.spell+2,totals.spell]);
const read=E.begin(s,'read1');
read.help=true;read.shown=true;
assert.ok(E.answer(s,E.choices(read).indexOf(E.card(read).answer),false));
assert.deepEqual(copy(s.read),[totals.read+2,totals.read+1]);
E.next(s);assert.ok(s.runs.read1.help);
saved();
for(const change of [x=>x.said=-1,x=>x.compared++,x=>x.listen[1]=999999,x=>x.runs.read1.at=9,
 x=>x.runs.read1.pick=12,x=>x.latest='__proto__',x=>x.runs.spell1.draft='123',
 x=>x.runs.walk1.wrong.push(2),x=>x.runs.read1.clip='blob:abc',x=>x.finished.push('chat2')]){
  const old=copy(studio);change(old.english);
  assert.equal(S.valid(old),false);assert.throws(()=>F.parse(family(old)));
}
console.log('PASS 36 English scenes, '+rounds+' rounds, '+clips.size+' model prompts, both chat responses, listening/reading/spelling and speaking evidence');
