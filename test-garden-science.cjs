const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const copy=x=>JSON.parse(JSON.stringify(x));
const family=studio=>JSON.stringify({version:1,mentalCurriculum:2,current:0,profiles:[{name:'テスト',stats:{},flowers:0,studio},{name:'下の子',stats:{},flowers:5}]});
const [S,F,M]=run('[GardenStudio,GardenFiles,LearningPath]');

const [Q,art]=run('[GardenScience,GardenScienceArt]');
const s=Q.blank(),studio={version:1,science:s};
const combinations=controls=>controls.reduce((rows,[,...opts])=>rows.flatMap(r=>opts.map((_,n)=>r.concat(n))),[[]]);
let checks=0;
for(const id of Q.ids){
  const lab=Q.labs[id],all=combinations(lab.controls);
  assert.equal(Q.next(s,id),0);
  for(const page of [0,1,2,3]){
    Q.begin(s,id,page);
    assert.equal(Q.keep(s),false);
    assert.equal(Q.set(s,999,0),false);assert.equal(Q.set(s,0,-1),false);
    let done=false;
    for(const values of all){
      values.forEach((k,i)=>assert.ok(Q.set(s,i,k)));
      const a=s.runs[id].args;
      assert.ok(S.valid(studio));
      const o=lab.model(a);
      assert.doesNotMatch(art(id,a),/undefined|NaN|Infinity/);
      if(id==='lamp'){
        assert.ok(a[0]===0||a[0]!==a[1]);
        assert.equal(o.lit,a[0]+a[1]===3&&a[2]===1);
      }else if(id==='lever'){
        assert.equal(o.tilt,Math.sign((a[2]+1)*(a[3]+1)-(a[0]+1)*(a[1]+1)));
      }else if(id==='shadow'){
        assert.equal(Math.sign(o.dx)||0,Math.sign(a[0]-2));assert.ok(o.dy<0);
        assert.ok(Math.abs(o.length-lab.model([4-a[0]]).length)<.000001);
        assert.ok(o.length>=lab.model([2]).length);
      }else if(id==='magnet'){
        assert.equal(o.action,a[0]===0?'pull':a[0]<3?'still':a[0]===a[2]+3?'push':'pull');
      }else{
        assert.ok(o.left.height>=o.right.height);
        if(!o.days)assert.equal(o.left.leafPairs,o.right.leafPairs);
        if(a[0]&&a[1])assert.deepEqual(o.left,o.right);
      }
      if(Q.keep(s))done=true;
      checks++;
    }
    assert.equal(done,page!==3);assert.equal(Q.next(s,id),Math.min(page+1,3));
    if(done){Q.begin(s,id,page);assert.ok(Q.keep(s))}
  }
  assert.equal(Q.progress(s,id),3);assert.ok(Q.earned(s).includes(id));
}
assert.equal(Q.count(s),15);
assert.match(S.report({studio}),/15 \/ 15/);
assert.deepEqual(copy(F.parse(family(studio)).profiles[0].studio),copy(studio));
for(const change of [x=>x.runs.plant.args[1]=2,x=>x.runs.magnet.page=4,x=>x.latest='bad',x=>x.book.lamp[0]=[1,1,1],
 x=>x.book.shadow[1]=[0],x=>x.book.lever[2]=[0,0,0,0],x=>x.book.plant[0]=[1,1],x=>x.book.lamp.notes='x']){
  const old=copy(studio);change(old.science);assert.equal(S.valid(old),false);assert.throws(()=>F.parse(family(old)));
}
console.log('PASS science, '+checks+' combinations across guided and free experiments, diagram geometry, 15 discoveries, 5 gifts and restoration');
