
/* Audio packs contain only authored prompts. Microphone audio only lives in
   this controller; never expose a track, blob or URL to the child record. */
(function(root){
  'use strict';
  const cache={},packs=root.GardenVoicePacks=Object.create(null);
  function load(id){
    if(id!=='ja'&&!Object.hasOwn(root.GardenEnglishData?.sets||{},id))return Promise.reject(Error('pack'));
    if(packs[id])return Promise.resolve(packs[id]);
    if(!cache[id])cache[id]=new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src='./voices/'+id+'.js?v=1';
      const timeout=setTimeout(()=>{el.remove();reject(Error('audio timeout'))},10000);
      const cleanup=()=>{clearTimeout(timeout);el.remove()};
      el.onload=()=>{cleanup();packs[id]?resolve(packs[id]):reject(Error('missing pack'))};
      el.onerror=()=>{cleanup();reject(Error('audio offline'))};
      document.head.appendChild(el);
    }).catch(e=>{delete cache[id];throw e});
    return cache[id];
  }
  const enabled=()=>!data.noListening&&data.sound&&!document.hidden;
  const available=()=>!!(root.isSecureContext&&root.navigator?.mediaDevices?.getUserMedia&&root.MediaRecorder);
  const closeTracks=stream=>stream?.getTracks().forEach(t=>t.stop());
  function player(live,notify){
    let player=null,attempt=0,epoch=0,rec=null,timer,url='',waiting=false;
    const can=()=>live()&&enabled();
    function silence(){
      attempt++;
      if(player){
        player.onplaying=player.onended=player.onerror=null;
        player.pause();player.removeAttribute('src');player.load();player=null;
      }
    }
    function erase(){
      epoch++;waiting=false;silence();clearTimeout(timer);
      if(rec){
        rec.onstop=rec.ondataavailable=rec.onerror=null;
        if(rec.state!=='inactive')try{rec.stop()}catch{}
        closeTracks(rec.stream);rec=null;
      }
      if(url){URL.revokeObjectURL(url);url=''}
    }
    async function play(pack,text,slow,event){
      if(!can()||rec||waiting)return;
      root.GardenSpeech.take(silence);
      silence();const token=attempt;
      const good=()=>can()&&attempt===token;
      const fail=()=>{if(good()){silence();notify('error')}};
      try{
        let src=url;
        if(event!=='own'){
          const bank=packs[pack]||await load(pack);
          if(!good())return;
          if(!bank[text])return fail();
          src='data:audio/mpeg;base64,'+bank[text];
        }
        if(!src||!good())return;
        const a=player=new Audio();
        a.preload='auto';a.src=src;
        a.preservesPitch=true;a.playbackRate=slow?.78:1;
        a.onplaying=()=>{if(good()&&event==='heard')notify('audible')};
        a.onended=()=>{if(good()){silence();notify(event)}};
        a.onerror=fail;
        notify('playing');
        await a.play();
      }catch{fail()}
    }
    function stopRecording(){
      if(!rec||rec.state==='inactive')return;
      clearTimeout(timer);
      try{rec.stop();closeTracks(rec.stream)}
      catch{erase();if(can())notify('denied')}
    }
    async function record(){
      if(!can()||!available()||waiting||rec)return;
      root.GardenSpeech.stop();
      erase();const token=epoch;waiting=true;notify('request');
      let stream;
      try{
        stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
        if(token!==epoch||!can()){closeTracks(stream);return}
        waiting=false;
        const current=rec=new MediaRecorder(stream),chunks=[];
        current.ondataavailable=e=>{if(token===epoch&&e.data?.size)chunks.push(e.data)};
        current.onerror=()=>{if(token===epoch){erase();if(can())notify('denied')}};
        current.onstop=()=>{
          closeTracks(stream);
          if(token!==epoch)return;
          clearTimeout(timer);rec=null;
          if(!can())return;
          if(!chunks.length){notify('denied');return}
          url=URL.createObjectURL(new Blob(chunks,{type:current.mimeType||chunks[0].type}));
          notify('ready');
        };
        current.start();timer=setTimeout(stopRecording,8000);notify('recording');
      }catch{
        closeTracks(stream);
        if(token===epoch){erase();if(can())notify('denied')}
      }
    }
    return {play,record,erase,silence,stopRecording,get hasClip(){return !!url},get busy(){return !!rec||waiting}};
  }
  root.GardenVoice={player,load,enabled,available};
})(globalThis);
