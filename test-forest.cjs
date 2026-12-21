// Character compatibility and interaction contracts, in the full app runtime.
const fs=require('node:fs');
const setup=fs.readFileSync('test-foundations.cjs','utf8').split("if(process.argv.includes('--inspect'))")[0];
new Function('require',setup+String.raw`

const F=run('ForestArt'),walk=run('ForestWalk');
const snapshot=()=>run('JSON.stringify([person().stats,person().flowers,game(),person().practice,person().tileCycle,person().practiceFlow])');
const a=()=>run('avatarState()');
const levels=[1,5,10,20,40,60,80,100];
const sheets=new Set();
function level(n){run('game().growth='+3*(n-1)+';friendState();avatarRoom()')}
function wear(k,v){run('setAvatar('+JSON.stringify(k)+','+JSON.stringify(v)+')')}
function valid(art){
  assert.doesNotMatch(art,/NaN|undefined|Infinity|javascript:|onerror/i);
  assert.equal((art.match(/<svg\b/g)||[]).length,(art.match(/<\/svg>/g)||[]).length);
  for(const m of art.matchAll(/href="([^"]+)"/g)){
    assert.match(m[1],/^\.\/art\/[a-z0-9-]+\.webp$/);
    if(sheets.has(m[1]))continue;
    const file=fs.readFileSync('dist/'+m[1]);
    assert.equal(file.toString('ascii',0,4),'RIFF');
    assert.equal(file.toString('ascii',8,12),'WEBP');
    assert.equal(file.readUInt32LE(4)+8,file.length);
    sheets.add(m[1]);
  }
}
assert.deepEqual(Array.from(F.options('form').slice(1),r=>r[2]),levels);
for(const [i,at] of levels.entries()){
  if(at>1){
    level(at-1);
    assert.equal(F.formFor({},at-1)[0],levels[i-1]);
    const before=run('JSON.stringify(data)');
    wear('form',String(at));
    assert.equal(run('JSON.stringify(data)'),before);
    assert.ok(F.unlock(at-1,at));assert.equal(F.unlock(at,at),'');
    assert.equal(F.choice({form:String(at)},'form',at-1),'auto');
  }
  level(at);
  wear('form','auto');
  assert.equal(F.formFor(a(),at)[0],at);
  const before=snapshot();
  for(const min of levels.filter(n=>n<=at)){
    wear('form',String(min));
    assert.equal(F.formFor(a(),at)[0],min);
    assert.equal(run('mainPetLevel()'),at);
    valid(run('petArt(FRIENDS[0],false)'));
    for(const pose of ['hold','rest'])valid(walk.scene(pose));
  }
  assert.equal(snapshot(),before);
}
for(let m=0;m<12;m++){
  const key=F.petKey('main',60,{},new Date(2026,m,1));
  assert.equal(key,['winter','winter','spring','spring','spring','summer','summer','summer','fall','fall','fall','winter'][m]);
}
assert.equal(F.formFor({},150)[0],100);
console.log('PASS all form boundaries, lock rejection, seasonal switches, selectable old forms, no level or reward changes');

level(100);wear('outfit','driver');wear('accessory','railcap');wear('form','10');
const before=snapshot();
const pairs=F.options('pair').slice(1);
assert.equal(pairs.length,10);
const children=new Set(),capes=new Set();
for(const [pair] of pairs){
  wear('pair',pair);
  assert.equal(a().outfit,'driver');assert.equal(a().accessory,'railcap');
  const child=run('avatarArt()'),pet=run('petArt(FRIENDS[0],false)');
  children.add(child);capes.add(pet);
  const companions=run('FRIENDS.map(f=>petArt(f,false))');
  for(const [index,spirit] of ['bloom','momo','sora','hoshi'].entries()){
    valid(companions[index]);
    assert.ok(companions[index].includes('data-spirit="'+spirit+'"'));
    assert.ok(companions[index].includes('mantles.webp'));
  }
  assert.ok(pet.includes('mantles.webp'));valid(pet);valid(child);
  assert.match(pet,/data-spirit="bloom"/);
  wear('accessory','theme');valid(run('avatarArt()'));
  assert.match(run('avatarArt()'),/headpieces.webp/);
  wear('accessory','none');assert.doesNotMatch(run('avatarArt()'),/headpieces.webp/);
  wear('accessory','railcap');
  for(const route of ['walk','hold','rest'])valid(walk.scene(route));
}
assert.equal(children.size,10);assert.equal(capes.size,10);
wear('pair','none');assert.equal(a().outfit,'driver');
assert.equal(snapshot(),before);
console.log('PASS 10 distinct matching sets with optional headwear, original garments and accessories restored, play scenes render without writes');

const looks=run('AVATAR_OPTIONS');
for(const [id] of looks.outfit){
  for(const [index,[hair]] of looks.hair.entries()){
    const avatar={...a(),outfit:id,hair,face:looks.face[index%6][0],skin:looks.skin[index%3][0],color:looks.color[index][0]};
    valid(F.human(avatar));valid(F.seated(avatar));
    assert.equal(F.hand(avatar).length,2);
  }
  for(const [shoes] of F.options('shoes')){
    for(const [socks] of F.options('socks'))valid(F.human({...a(),outfit:id,shoes,socks}));
  }
}
for(const key of ['shoes','socks']){
  const previews=new Set();
  for(const [id] of F.options(key)){
    wear(key,id);
    assert.equal(F.choice(a(),key),id);
    previews.add(run('avatarArt()'));
  }
  assert.equal(previews.size,F.options(key).length);
}
const frozen=snapshot();wear('pair','prism');wear('shoes','boots');wear('socks','night');
run('data=JSON.parse(localStorage.getItem(KEY));avatarRoom()');
assert.equal(a().pair,'prism');assert.equal(a().shoes,'boots');assert.equal(a().socks,'night');assert.equal(a().form,'10');
assert.equal(snapshot(),frozen);
run('data.current=1;avatarRoom()');
assert.equal(F.choice(a(),'pair'),'none');assert.equal(F.choice(a(),'form',1),'auto');
run('data.current=0;avatarRoom()');assert.equal(a().pair,'prism');
wear('outfit','everyday');assert.equal(F.choice(a(),'pair'),'none');
console.log('PASS all legacy cuts, hair and footwear combinations, mixed settings after reload and profile isolation');

level(5);wear('form','auto');
run("game().growth=26;game().coins=50;game().activeFriend='main';petRoom();feedPet('apple')");
assert.equal(run('mainPetLevel()'),9);assert.equal(run('game().growth'),26);assert.equal(run('game().coins'),40);
run("const f=game().bloom;f.xp=FlowerRewards.legacyXP(26);FlowerRewards.begin(game(),0);FlowerRewards.settle(game(),{visit:0,slot:0,subjects:'m',c:{kind:'m',n:3,asked:3,max:4,reviews:[],phase:'right'},done:true});petRoom(ForestArt.unlock(9,mainPetLevel()))");
assert.equal(run('mainPetLevel()'),10);assert.equal(run('game().coins'),140);
assert.match(app.innerHTML,/data-spirit="bloom"/);assert.match(app.innerHTML,/はなかんむり/);
wear('form','1');
const previous=snapshot();
const photo={photo:{date:'2026-07-16',level:60,mainLevel:60,friend:'main',avatar:{pair:'ranger',form:'60'},equipped:{hat:'crown'}}};
const first=c.NiwatchiLife.photo(photo);
assert.match(first,/data-spirit="summer"/);
wear('pair','blossom');assert.equal(snapshot(),previous);
run('game().activeFriend="momo";petRoom()');
assert.equal(c.NiwatchiLife.photo(photo),first);
assert.match(run('petArt()'),/data-spirit="momo"/);
assert.equal(run('game().activeFriend'),'momo');
const evil='"><img src=x onerror=alert(1)>';
const attack={equipped:{hat:evil},avatar:{pair:evil,shoes:evil,socks:evil,hair:evil,form:evil,face:evil},level:1,friend:evil,date:evil};
const markup=c.NiwatchiLife.photo({photo:attack});valid(markup);assert.ok(!markup.includes(evil));
for(const k of ['pair','form','socks','shoes','__proto__']){
  const s=run('JSON.stringify(data)');wear(k,evil);assert.equal(run('JSON.stringify(data)'),s);
}
valid(run('RainbowArt.meadow(false,false,true)'));
assert.deepEqual(Array.from(sheets).sort(),fs.readdirSync('dist/art').filter(n=>n.endsWith('.webp')).map(n=>'./art/'+n).sort());
console.log('PASS growth after studying, snack without growth, frozen seasonal photo, selected friend, invalid settings and '+sheets.size+' WebP assets');
`)(require);
