
// Check the whole catalogue without a network, a browser or a real profile.
const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const [C,M,T]=run('[GardenClass,LearningPath,PathTopics]');
let moved=0;
const content=(id,...args)=>args.forEach(s=>{
  assert.ok(typeof s==='string'&&s.trim(),id);
  assert.doesNotMatch(s,/NaN|undefined|\[object Object\]|Infinity|<script/,id);
});
for(const id of Object.keys(M.byId)){
  const {frames,exercise:x}=C.build(id);
  assert.equal(frames.length,4,id);
  frames.forEach(f=>content(id,f.caption,f.art));
  assert.ok(new Set(frames.map(f=>f.art)).size>=2,id);
  content(id,x.prompt,x.done);
  if(x.draw){
    moved++;assert.ok(Number.isInteger(x.steps)&&x.steps>0&&x.steps<=10,id);
    for(let i=0;i<=x.steps;i++)content(id,x.action,x.draw(i));
    assert.notEqual(x.draw(0),x.draw(x.steps),id);
  }else{
    content(id,x.answer,x.tip,x.art,...x.choices);
    assert.ok(x.choices.length>=2&&x.choices.includes(x.answer),id);
    assert.equal(x.choices.length,new Set(x.choices).size,id);
  }
}
assert.ok(moved>=26);
assert.equal(C.build('__proto__'),null);
assert.match(C.build('carry').frames[2].art,/ひだり 10こ、みぎ 5こ/);
assert.match(C.build('carry').exercise.draw(4),/ひだり 10こ、みぎ 3こ/);
assert.match(C.build('borrow').exercise.draw(5),/10から 5こ とって 5こ/);
assert.match(C.build('split').frames[3].art,/3さらに 12こ/);
assert.match(C.build('clock').exercise.draw(3),/6時15分/);
assert.match(C.build('unlike').frames[2].art,/3\/6 と 2\/6/);
assert.match(C.build('subUnlike5').frames[3].art,/1\/6/);
assert.match(C.build('head').exercise.answer,/う/);
assert.equal(C.build('shadow').exercise.answer,'東');
assert.equal(C.build('map').exercise.answer,'西');
assert.equal(C.build('can4').exercise.answer,'Yes, I can.');
console.log('PASS',Object.keys(T).length,'classes,',moved,'manipulatives, four scenes and one ungraded practice each.');
