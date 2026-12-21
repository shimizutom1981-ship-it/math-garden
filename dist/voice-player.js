/* One playback owner for device voices, local clips and the English studio.
   A cancelled load, media error, end event or delayed continuation cannot take it back. */
(function(root){
  'use strict';
  const key='kazunoniwa-voice-v1';
  const roles={
    talk:[.95,1.01],question:[.90,1.01],hint:[.89,1],narrow:[.89,1],explain:[.86,1],
    right:[1.03,1.04],quick:[1.05,1.04],recovered:[1,1.03],retry:[.93,1.01],
    finish:[.95,1.02],count:[1,1],english:[.75,1]
  };
  let preference={voice:'',clips:true};
  try{
    const p=JSON.parse(localStorage.getItem(key));
    if(typeof p?.voice==='string')preference={voice:p.voice,clips:p.clips!==false};
  }catch{}
  function configure(voice,clips){
    stop();
    preference={voice,clips};
    try{localStorage.setItem(key,JSON.stringify(preference));return true}catch{return false}
  }
  const enabled=()=>!!data.sound&&!data.noListening&&!document.hidden;
  const available=()=>!!(root.speechSynthesis&&root.SpeechSynthesisUtterance);
  const voiceId=v=>v.voiceURI||v.name;
  const japanese=v=>/^ja(?:[-_]|$)/i.test(v.lang);
  function voices(){
    try{return Array.from(root.speechSynthesis?.getVoices()||[])}catch{return []}
  }
  function score(v){
    const quality=/natural|premium|enhanced|neural|高品質|拡張/i.test(v.name);
    return (quality?8:0)+(v.localService?4:0)+(/^ja[-_]jp$/i.test(v.lang)?2:0)+(v.default?1:0);
  }
  function choices(){
    const offline=root.navigator?.onLine===false;
    return voices().filter(v=>japanese(v)&&(!offline||v.localService!==false))
      .sort((a,b)=>score(b)-score(a));
  }
  function choose(english,localOnly){
    if(english){
      const list=voices();
      return list.find(v=>/^en[-_]US$/i.test(v.lang))||list.find(v=>/^en(?:[-_]|$)/i.test(v.lang));
    }
    const list=choices().filter(v=>!localOnly||v.localService);
    return list.find(v=>preference.voice&&voiceId(v)===preference.voice)||list[0];
  }
  // Ask once on startup (some engines start loading only after getVoices).
  // Always query again at playback: Android may populate the list without an event.
  voices();
  let voiceListener;
  const refresh=()=>voiceListener?.();
  root.speechSynthesis?.addEventListener?.('voiceschanged',refresh);
  root.addEventListener?.('online',refresh);
  root.addEventListener?.('offline',refresh);

  let generation=0,release,finish;
  function stop(){
    generation++;
    const cancel=release,done=finish;
    release=finish=null;
    cancel?.();
    try{root.speechSynthesis?.cancel()}catch{}
    done?.(false);
  }
  function take(cancel){
    stop();release=cancel;
  }
  function utterance(text,{role='talk',en=false,id,kind,date,localOnly=false}={},system=false){
    const out=new SpeechSynthesisUtterance(en?text:GardenJapanese.speech(text,{id,kind,date}));
    out.lang=en?'en-US':'ja-JP';
    const voice=!system&&choose(en,localOnly);
    if(localOnly&&!voice)return null;
    if(voice)out.voice=voice;
    const [rate,pitch]=roles[en?'english':role]||roles.talk;
    out.rate=rate;out.pitch=pitch;
    return out;
  }

  // Long stories can exceed a device's utterance limit. Keep sentences and
  // closing quotes intact. Never split English prompts or timed word tracing.
  function passages(part){
    const {text}=part;
    if(!text||text.length<=110||part.en||part.clip||part.boundary)return [part];
    const parts=[];
    let paragraph='';
    for(const sentence of text.match(/.*?(?:[。！？!?]+[」』]*|$)/gs)){
      if(paragraph&&paragraph.length+sentence.length>82){
        parts.push({...part,text:paragraph});paragraph='';
      }
      paragraph+=sentence;
    }
    if(paragraph)parts.push({...part,text:paragraph});
    return parts;
  }
  function play(input,options={}){
    stop();
    if(!enabled()){options.done?.(false);return}
    const token=generation,owner=person(),screen=view;
    const valid=()=>token===generation&&enabled()&&owner===person()&&screen===view;
    finish=options.done;
    const parts=(Array.isArray(input)?input:[{text:input}]).flatMap(p=>passages({...options,...p}));
    let index=0;
    function next(){
      if(!valid())return;
      release=null;
      if(index===parts.length){
        const done=finish;finish=null;done?.(true);return;
      }
      const part=parts[index++];
      const text=part.text;
      if(!text)return next();
      // Keep a sentence together. Only the listening samples and distinct
      // complete utterances use the continuation below.
      function device(system=false){
        if(!valid())return;
        if(!available())return stop();
        let u,live=true,timeout;
        const current=()=>live&&valid();
        const clear=()=>{
          live=false;clearTimeout(timeout);
          if(u)u.onend=u.onerror=u.onstart=u.onboundary=null;
        };
        function failed(event){
          if(!current())return;
          clear();
          if(!system&&!part.localOnly&&u?.voice&&!['interrupted','canceled','not-allowed'].includes(event?.error))device(true);
          else stop();
        }
        try{
          u=utterance(text,part,system);
          if(!u)return stop();
          release=clear;
          if(!u.text){clear();return next()}
          u.onstart=e=>{if(current())part.start?.(e)};
          u.onboundary=e=>{if(current())part.boundary?.(e)};
          u.onend=()=>{if(current()){clear();next()}};
          u.onerror=failed;
          // Some mobile engines never send end/error. Do not start another
          // sample over such a voice or make the user wait to navigate.
          if(parts.length>1)timeout=setTimeout(()=>{if(current())stop()},Math.max(12000,u.text.length*420));
          root.speechSynthesis.speak(u);
        }catch{failed()}
      }
      function speak(){
        // A saved voice may still be loading on the first request after reload.
        // Give the browser a short chance to find it without blocking navigation.
        const engine=root.speechSynthesis;
        if(part.en||!preference.voice||choices().length||!engine?.addEventListener)return device();
        let pending=true;
        const ready=()=>{if(pending&&valid()){detach();device()}};
        const timer=setTimeout(ready,240);
        function detach(){
          pending=false;clearTimeout(timer);
          engine.removeEventListener?.('voiceschanged',ready);
        }
        release=detach;
        engine.addEventListener('voiceschanged',ready);
      }
      if(!part.clip||!preference.clips||part.en||!root.Audio)return speak();
      let a,timer,live=true;
      const current=()=>live&&valid();
      const clear=()=>{
        live=false;clearTimeout(timer);
        if(!a)return;
        a.onplaying=a.onended=a.onerror=null;
        try{a.pause();a.removeAttribute('src');a.load()}catch{}
      };
      function fallback(){
        if(!current())return;
        clear();speak();
      }
      function start(bank){
        if(!current())return;
        if(!bank?.[text])return fallback();
        try{
          a=new Audio('data:audio/mpeg;base64,'+bank[text]);
          a.onplaying=()=>{
            if(!current())return;
            clearTimeout(timer);
            timer=setTimeout(()=>{if(current())stop()},8000);
            part.start?.();
          };
          a.onended=()=>{if(current()){clear();next()}};
          a.onerror=fallback;
          a.play()?.catch(fallback);
        }catch{fallback()}
      }
      release=clear;
      timer=setTimeout(fallback,part.role==='quick'?190:650);
      const bank=root.GardenVoicePacks?.ja;
      if(bank)start(bank);
      else root.GardenVoice.load('ja').then(start,fallback);
    }
    next();
  }
  function reaction(role,grade,options={}){
    if(!enabled())return;
    const text=NiwatchiLines.pick(person(),role,grade);
    play(text,{role,clip:true,...options});
    return text;
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  root.addEventListener?.('pagehide',stop);
  root.GardenSpeech={play,stop,take,enabled,available,utterance,choices,voiceId,configure,
    preference:()=>({...preference}),onVoicesChange:fn=>{voiceListener=fn},reaction};
})(globalThis);
