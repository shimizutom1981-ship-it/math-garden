const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const copy=x=>JSON.parse(JSON.stringify(x));
const family=studio=>JSON.stringify({version:1,mentalCurriculum:2,current:0,profiles:[{name:'テスト',stats:{},flowers:0,studio},{name:'下の子',stats:{},flowers:5}]});
const [S,F,M]=run('[GardenStudio,GardenFiles,LearningPath]');

const I=run('GardenInk'),{letters,groups,examples}=I.catalogue();
assert.deepEqual(copy(groups.map(x=>x.length)),[80,81,80,160,200,202,193,191]);
assert.equal(new Set(letters).size,1187);
assert.equal(Object.keys(examples).length,1026);
for(const [i,group] of groups.entries()){
  run(fs.readFileSync(`dist/strokes/${i}.js`,'utf8'));
  const data=run('GardenStrokes['+i+']');
  assert.equal(Object.keys(data).join(''),group);
  for(const ch of group){
    const paths=data[ch];
    assert.ok(paths.length&&paths.every(p=>/^[Mm]\s*[\d.]+[ ,]+[\d.]+[MmLlCcSsQqVvHhTtZz0-9., \-]*$/u.test(p)),ch);
    if(i>1)assert.ok(examples[ch].word.includes(ch));
  }
}
assert.equal(run('GardenStrokes[0]["あ"].length'),3);
assert.equal(run('GardenStrokes[2]["右"].length'),5);
assert.equal(run('GardenStrokes[2]["山"].length'),3);
const ink=I.blank(),studio={version:1,ink};
for(const [k,[,tasks]] of Object.entries(I.math)){
  for(const [i,[a,b,c,d]] of tasks.entries()){
    const {result,prompt,base,layer,why}=I.exercise(k,i);
    assert.doesNotMatch(prompt+base+layer+why,/NaN|undefined|Infinity/);
    if(k==='free')continue;
    assert.ok(base&&prompt&&why&&layer);
    ink.checked.push(k+i);
    if(k==='frac'){
      assert.equal(result[0]*b*d,result[1]*(a*d+c*b));
      for(let j=2;j<=result[1];j++)assert.ok(result[0]%j||result[1]%j);
    }else if(k==='div'){
      assert.equal(a,result[0]*b+result[1]);assert.ok(result[1]<b);
    }else if(k!=='shape')assert.equal(result,k==='mul'?a*b:k==='sub'?a-b:a+b);
  }
}
assert.equal(ink.checked.length,56);
ink.chars=Array.from(letters);
const p=I.encode('p',1,[[1,2],[500,501],[1000,999]]);
assert.deepEqual(copy(I.points(p)),[[1,2],[500,501],[1000,999]]);
assert.ok(I.hit(p,[250,250]));assert.ok(!I.hit(p,[400,50]));
const circle=I.encode('c',0,[[500,500],[500,900]]);
assert.ok(I.hit(circle,[100,500]));assert.ok(!I.hit(circle,[500,500]));
const line=I.encode('p',2,Array.from({length:5000},(_,i)=>[i/5,i/5]));
assert.ok(I.validLine(line));assert.equal(I.points(line).length,I.maxPoints);
const lines=Array.from({length:I.maxStrokes},()=>line);
for(const [type,key] of Object.entries({math:'frac',memo:'a.b.0.1',free:'free',write:'日'})){
  ink.pages[type]={key,at:0,lines:lines.slice()};
}
assert.ok(S.valid(studio));assert.ok(family(studio).length<200000);
assert.deepEqual(copy(F.parse(family(studio)).profiles[0].studio),copy(studio));
assert.match(S.report({studio}),/漢字 1026字/);
assert.equal(F.parse(family(studio)).profiles[1].studio,undefined);
for(const invalid of [x=>x.pages.memo.key='<img>',x=>x.pages.math.at=10,x=>x.pages.free.lines.push(line),x=>x.pages.write.key='いひ',
 x=>x.pages.write.lines=['p0zzzz'],x=>x.pages.math.lines=['l0aa00'],x=>x.chars.push('山'),x=>x.checked.push('add101')]){
  const sample=copy(studio);invalid(sample.ink);
  assert.equal(S.valid(sample),false);
  assert.throws(()=>F.parse(family(sample)));
}
console.log('PASS 1187 stroke models, 56 worked sheets, drawing tools, storage bounds, validation and backup');
