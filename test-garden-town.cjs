const assert=require('node:assert/strict'),fs=require('node:fs');
const run=new Function('require',fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0]+'\nreturn run')(require);
const copy=x=>JSON.parse(JSON.stringify(x));
const family=studio=>JSON.stringify({version:1,mentalCurriculum:2,current:0,profiles:[{name:'テスト',stats:{},flowers:0,studio},{name:'下の子',stats:{},flowers:5}]});
const [S,F,M]=run('[GardenStudio,GardenFiles,LearningPath]');

const [T,A,Japan,MapArt,Art]=run('[GardenTown,GardenAtlas,GardenJapan,GardenMap,GardenTownArt]');
const s=T.blank(),studio={version:1,town:s};
const saved=()=>{
  assert.ok(S.valid(studio));
  const old=F.parse(family(studio));
  assert.deepEqual(copy(old.profiles[0].studio),copy(studio));
  assert.equal(old.profiles[1].studio,undefined);
};
const expected='北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'.split(' ');
assert.deepEqual(copy(A.records.map(p=>p.name)),expected);
assert.equal(new Set(A.records.map(p=>p.capital)).size,47);
assert.equal(Japan.length,47);
assert.deepEqual(copy(A.regions.flatMap((_,i)=>A.inRegion(i))),expected.map((_,i)=>i+1));
for(const p of A.records){
  const {id,area}=p;
  assert.ok(p.kana&&p.icon&&p.text&&p.question);
  const [x,y,b,path]=Japan[id-1];
  assert.ok(b[0]<x&&b[1]<y&&b[2]>x&&b[3]>y);
  assert.match(path,/^M[MZ0-9, -]+Z$/);
  assert.doesNotMatch(MapArt.shape(id),/NaN|undefined/);
  assert.doesNotMatch(MapArt.paint(s.map,area,id,false),/NaN|undefined/);
  assert.equal(new Set(p.options).size,3);
  const opts=A.choices(id);
  assert.equal(new Set(opts).size,3);assert.ok(opts.includes(id));
  assert.equal(T.nextPlace(s,'map',area),id);
  assert.equal(T.solve(s,'map',id,opts.find(n=>n!==id)),false);
  assert.ok(T.solve(s,'map',id,id));assert.ok(T.solve(s,'map',id,id));
  assert.equal(T.solve(s,'trip',id,2),false);assert.ok(T.solve(s,'trip',id,0));
  assert.equal(s.map.length,id);assert.equal(s.trip.length,id);
}
for(let n=0;n<8;n++)assert.equal(T.nextPlace(s,'map',n),0);
assert.equal(T.solve(s,'map',48,0),undefined);assert.equal(T.solve(s,'trip',0,1),undefined);saved();
assert.equal(T.place(s,1),false);
for(const [n,[id,ask,others]] of T.requests.entries()){
  assert.ok(ask&&T.buildings[id]);
  assert.equal(new Set([id,...others]).size,3);
  assert.equal(T.choose(s,others[0]),false);
  assert.ok(T.choose(s,id));saved();
  assert.equal(T.choose(s,id),undefined);assert.equal(T.place(s,6),false);
  if(n)assert.equal(T.place(s,n-1),false);
  assert.ok(T.place(s,n));assert.equal(T.built(s),n+1);
}
assert.ok(T.swap(s,5,2));assert.equal(s.lots[2],T.requests[5][0]);
assert.ok(!T.swap(s,5,6));assert.equal(T.choose(s,'fire'),undefined);
for(const [k,d] of Object.entries(T.industries)){
  for(const [i,step] of d.steps.entries()){
    assert.equal(new Set(step.slice(3,6)).size,3);
    assert.equal(T.produce(s,k,i,1),false);
    assert.ok(T.produce(s,k,i,0));assert.equal(T.produce(s,k,i,0),undefined);
  }
  assert.ok(T.finished(s,k));
}
assert.equal(T.business(s).length,3);
for(const [i,line] of T.history.entries()){
  assert.equal(line.length,9);
  assert.equal(new Set(line.slice(6)).size,3);
  assert.equal(T.solve(s,'past',i,1),false);
  assert.ok(T.solve(s,'past',i,0));
}
assert.doesNotMatch(Art.scene(s),/undefined|NaN/);saved();
assert.match(S.report({studio}),/地図 47 \/ 47/);
for(const change of [x=>x.map[0]=0,x=>x.trip.push(47),x=>x.past[0]=99,x=>x.lots[0]='<bad>',
 x=>x.lots[0]=x.lots[1],x=>x.work.fish=5,x=>x.plan='water',x=>delete x.work.works]){
  const old=copy(studio);change(old.town);
  assert.equal(S.valid(old),false);assert.throws(()=>F.parse(family(old)));
}
console.log('PASS 47 outlines, 47 visits, 6 sites, 12 production steps, 12 time stops, duplicate and invalid actions');
