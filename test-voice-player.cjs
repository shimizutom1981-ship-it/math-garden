const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');

function fixture(initial){
  const media=[],spoken=[],timers=new Set(),events=new Map(),storage=new Map();
  let voices=initial,owner={},cancels=0;
  function addEventListener(name,f){
    if(!events.has(name))events.set(name,new Set());
    events.get(name).add(f);
  }
  const fire=name=>[...events.get(name)].forEach(f=>f());
  const expire=()=>[...timers].forEach(f=>{timers.delete(f);f()});
  const context={
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    data:{sound:true},view:'quiz',person:()=>owner,addEventListener,
    document:{hidden:false,addEventListener},
    setTimeout:f=>{timers.add(f);return f},clearTimeout:f=>timers.delete(f),
    SpeechSynthesisUtterance:class{constructor(text){this.text=text}},
    speechSynthesis:{
      getVoices:()=>voices,addEventListener,
      removeEventListener:(name,f)=>events.get(name).delete(f),
      cancel(){cancels++},speak(u){spoken.push(u)}
    },
    Audio:class{
      constructor(src){this.src=src;media.push(this)}
      play(){this.active=true;return Promise.resolve()}
      pause(){this.active=false}
      removeAttribute(){this.src=''}
      load(){}
    }
  };
  const c=vm.createContext(context);
  for(const id of ['voice-ja','voice-lines','garden-voice','voice-player'])
    vm.runInContext(fs.readFileSync('dist/'+id+'.js','utf8'),c,{filename:id});
  const S=c.GardenSpeech;
  return {c,S,fire,expire,media,spoken,timers,storage,
    list(v){voices=v},switch(){owner={}},cancels:()=>cancels};
}

const jp={lang:'ja_JP',name:'Local',voiceURI:'ja-1',localService:true};
const natural={lang:'ja-JP',name:'Enhanced',voiceURI:'ja-2',localService:true};
const online={lang:'ja-JP',name:'Natural',voiceURI:'ja-3',localService:false};
const uk={lang:'en-GB',name:'British',voiceURI:'eng-b'};
const english={lang:'en-US',name:'US',voiceURI:'eng-us'};
const all=[uk,english,jp,natural,online];

async function main(){
  {
    const {S,spoken}=fixture(all);
    const story='「あれ、どこから聞こえるのかな？」小さな鈴の音が聞こえてきたよ。'.repeat(8);
    let complete;
    S.play(story,{localOnly:true,done:ok=>complete=ok});
    for(let i=0;i<10&&spoken[i];i++){
      assert.ok(/[。？」]$/.test(spoken[i].text));
      assert.ok(spoken[i].voice.localService);
      spoken[i].onend();
    }
    assert.equal(complete,true);
    assert.ok(spoken.length>1&&spoken.length<8);
    assert.equal(spoken.map(u=>u.text).join(''),story);
    S.play(story);
    const old=spoken.at(-1).onend;
    S.play('次のページ');old();
    assert.equal(spoken.at(-1).text,'次のページ');
    const original='Listen to the whole story. '.repeat(8);
    S.play(original,{en:true});
    assert.equal(spoken.at(-1).text,original);
  }
  {
    const {S,c,list,spoken,fire,storage,expire,timers}=fixture([]);
    let changes=0;
    S.onVoicesChange(()=>changes++);
    S.play('最初の問題');
    assert.equal(spoken[0].lang,'ja-JP');
    assert.equal(spoken[0].voice,undefined);
    list(all);fire('voiceschanged');
    assert.equal(changes,1);
    assert.equal(S.choices().length,3);
    S.play('3＋2',{role:'question'});
    assert.equal(spoken.at(-1).voice,natural);
    assert.equal(spoken.at(-1).text,'さん たす に');
    assert.equal(spoken.at(-1).rate,.9);
    assert.equal(S.configure('ja-1',false),true);
    assert.deepEqual([...storage.keys()],['kazunoniwa-voice-v1']);
    S.play('こんにちは');assert.equal(spoken.at(-1).voice,jp);
    S.play("No, I don’t.",{en:true,role:'right'});
    assert.deepEqual([spoken.at(-1).text,spoken.at(-1).lang,spoken.at(-1).rate,spoken.at(-1).voice],
      ["No, I don’t.",'en-US',.75,english]);
    list([uk,online]);S.play('別の声');assert.equal(spoken.at(-1).voice,online);
    list([jp,online]);S.configure('ja-3',false);
    c.navigator={onLine:false};fire('offline');
    S.play('通信できないとき');assert.equal(spoken.at(-1).voice,jp);
    c.navigator.onLine=true;fire('online');
    S.play('接続後');assert.equal(spoken.at(-1).voice,online);
    list([uk,online]);S.configure('ja-1',false);
    S.play('Read this.',{en:true});assert.equal(spoken.at(-1).voice,uk);
    list([]);const before=spoken.length;
    S.play('新しい声');assert.equal(spoken.length,before);
    list(all);fire('voiceschanged');expire();
    assert.equal(spoken.length,before+1);assert.equal(spoken.at(-1).voice,jp);
    list([english]);S.play('日本語なし');expire();
    assert.equal(spoken.at(-1).lang,'ja-JP');assert.equal(spoken.at(-1).voice,undefined);
    S.play('前の問題');S.stop();list(all);fire('voiceschanged');expire();
    assert.equal(spoken.at(-1).text,'日本語なし');
    // Voice data may appear without a voiceschanged event.
    list([]);S.play('待ってみる');list(all);expire();
    assert.equal(spoken.at(-1).voice,jp);
    spoken.at(-1).onerror({error:'voice-unavailable'});
    assert.equal(spoken.at(-1).voice,undefined);
    assert.equal(spoken.at(-1).text,'待ってみる');
    assert.equal(timers.size,0);
    c.localStorage.setItem=()=>{throw Error('blocked')};
    assert.equal(S.configure('ja-3',true),false);
    S.play('端末内の記事',{localOnly:true});
    assert.equal(spoken.at(-1).voice,natural);
    const length=spoken.length;
    spoken.at(-1).onerror({error:'voice-unavailable'});
    list([online,english]);S.play('本文を送らない',{localOnly:true});expire();
    assert.equal(spoken.length,length);
    c.speechSynthesis.getVoices=()=>{throw Error('unavailable')};
    S.play('標準');expire();assert.equal(spoken.at(-1).lang,'ja-JP');
    c.speechSynthesis=null;
    let done;
    S.play('音声なし',{done:ok=>done=ok});assert.equal(done,false);
  }

  {
    const {S,c,spoken,fire,expire,cancels}=fixture(all);
    const finished=[];
    const chain=[{text:'前の画面'},{text:'再開禁止'}];
    S.play(chain,{done:ok=>finished.push(ok)});
    const lateEnd=spoken[0].onend,lateFail=spoken[0].onerror;
    S.play('次の問題');lateEnd();lateFail();
    assert.deepEqual(finished,[false]);assert.equal(spoken.length,2);
    assert.equal(spoken.at(-1).text,'次の問題');assert.ok(cancels()>=2);
    S.play(chain);const hiddenEnd=spoken.at(-1).onend;
    c.document.hidden=true;fire('visibilitychange');
    c.document.hidden=false;fire('visibilitychange');hiddenEnd();
    S.play(chain);const hideEnd=spoken.at(-1).onend;
    fire('pagehide');hideEnd();
    S.play(chain);const stale=spoken.at(-1).onend;
    c.view='parent';stale();c.view='quiz';
    S.play(chain);const foreign=spoken.at(-1).onend;
    // Real profile navigation also calls stop. The owner check is a second guard.
    c.person=()=>({});foreign();expire();
    assert.ok(spoken.every(u=>u.text!=='再開禁止'));
    c.person=()=>c.data;
    S.play(chain,{done:ok=>finished.push(ok)});spoken.at(-1).onend();spoken.at(-1).onend();
    assert.deepEqual(finished,[false,true]);
    for(const [role,rate] of Object.entries({talk:.95,question:.90,hint:.89,explain:.86,right:1.03,quick:1.05})){
      const u=S.utterance('試す',{role});
      assert.equal(u.rate,rate);assert.ok(u.pitch>=.98&&u.pitch<=1.05);
    }
  }

  {
    const {S,c,media,spoken,expire,timers}=fixture(all);
    c.GardenVoicePacks.ja={'やったね！':'YWJj','いいね！':'eHl6'};
    const clips=[{text:'やったね！',clip:true},{text:'説明だよ。',role:'explain'}];
    S.play(clips);
    assert.equal(media.length,1);assert.equal(spoken.length,0);
    const a=media[0],end=a.onended,error=a.onerror;
    a.onplaying();S.play('いいね！',{clip:true});end();error();
    assert.equal(a.active,false);assert.equal(a.src,'');
    assert.equal(media.filter(x=>x.active).length,1);
    assert.equal(spoken.length,0);
    media[1].onerror();assert.equal(media[1].active,false);
    assert.equal(spoken[0].text,'いいね！');
    S.play(clips);media.at(-1).onended();
    assert.equal(spoken.at(-1).text,'説明だよ。');
    S.play('やったね！',{clip:true});expire();
    assert.equal(spoken.at(-1).text,'やったね！');
    assert.equal(media.at(-1).active,false);
    S.play('素材がない',{clip:true});assert.equal(spoken.at(-1).text,'素材がない');
    S.configure('',false);S.play('いいね！',{clip:true});
    assert.equal(spoken.at(-1).text,'いいね！');
    S.configure('',true);
    c.Audio.prototype.play=()=>Promise.reject(Error('not allowed'));
    S.play('いいね！',{clip:true});
    const length=spoken.length;await Promise.resolve();
    assert.equal(spoken.length,length+1);assert.equal(spoken.at(-1).text,'いいね！');
    S.play('いいね！',{clip:true});S.stop();await Promise.resolve();expire();
    assert.equal(spoken.length,length+1);assert.equal(timers.size,0);
  }

  {
    const {S,c,media,spoken,fire,expire}=fixture(all);
    let load;
    c.GardenVoice.load=()=>new Promise(resolve=>{load=resolve});
    const bank={'いいね！':'eHl6'};
    S.play('いいね！',{clip:true});S.play('更新');
    load(bank);await Promise.resolve();
    assert.equal(media.length,0);assert.equal(spoken.length,1);
    S.play('いいね！',{clip:true});expire();load(bank);await Promise.resolve();
    assert.equal(media.length,0);assert.equal(spoken.length,2);
    c.GardenVoicePacks.ja=bank;
    c.GardenVoicePacks.walk={Go:'Z28='};
    const events=[],player=c.GardenVoice.player(()=>true,event=>events.push(event));
    S.play('いいね！',{clip:true});
    await player.play('walk','Go',false,'heard');
    assert.equal(media[0].active,false);
    const en=media.at(-1);
    en.onplaying();assert.deepEqual(events,['playing','audible']);
    const late=en.onended;S.play('日本語へ');late();
    assert.equal(en.active,false);assert.ok(!events.includes('heard'));
    await player.play('walk','Go',true,'heard');
    assert.equal(media.at(-1).playbackRate,.78);
    fire('pagehide');assert.equal(media.at(-1).active,false);
    const count=spoken.length,n=media.length;
    for(const [obj,key,value] of [[c.data,'sound',false],[c.data,'noListening',true],[c.document,'hidden',true]]){
      const old=obj[key];obj[key]=value;
      S.play('再生しない');S.play('No',{en:true});S.reaction('right');S.play('いいね！',{clip:true});
      await player.play('walk','Go',false,'heard');obj[key]=old;
    }
    assert.equal(spoken.length,count);assert.equal(media.length,n);
  }
  console.log('PASS voice selection, fallback, ownership, late callbacks, interruption, private text, media, quiet mode and English');
}
main().catch(e=>{console.error(e);process.exitCode=1});
