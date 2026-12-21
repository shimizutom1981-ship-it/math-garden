/* Download large, lazy materials only when installing the app or when an
   adult requests them. A failed download never changes the learning record. */
(function(root){
  'use strict';
  const sw=root.isSecureContext&&root.navigator?.serviceWorker;
  const source='./garden-cache.js';
  const supported=!!sw&&!!root.caches;
  const registered=worker=>!!worker&&worker.scriptURL===new URL(source,root.location.href).href;
  const ready=()=>registered(sw?.controller);
  let busy=false,notice='';
  const status=()=>!supported?'この環境では教材を保存できません。HTTPSのページでお試しください。':
    busy?'教材を準備しています。この画面を開いたままお待ちください。':
    notice||(ready()?'教材を保存済みです。':'教材はまだ保存していません。');
  function refresh(){
    const text=document.querySelector('#materials-state'),button=document.querySelector('#materials-save');
    if(text)text.textContent=status();
    if(button){
      button.disabled=busy||!supported;
      button.textContent=ready()?'教材の更新を確認':'オフライン利用を準備';
    }
  }
  function installed(worker){
    if(worker?.state==='activated')return Promise.resolve();
    return new Promise((resolve,reject)=>{
      if(!worker)return reject(Error('Missing service worker'));
      const timer=setTimeout(()=>end(false),90000);
      function end(ok){
        clearTimeout(timer);
        worker.removeEventListener('statechange',check);
        ok?resolve():reject(Error('Materials unavailable'));
      }
      function check(){
        if(worker.state==='activated')end(true);
        else if(worker.state==='redundant')end(false);
      }
      worker.addEventListener('statechange',check);check();
    });
  }
  async function prepare(){
    if(!supported||busy)return;
    busy=true;refresh();
    try{
      const scope=new URL('./',root.location.href).href;
      const current=await sw.getRegistration(scope);
      if(current?.scope===scope&&current.active&&!registered(current.active))throw Error('Different app');
      const reg=await sw.register(source,{scope,updateViaCache:'none'});
      if(!reg.installing&&!reg.waiting&&reg.active)await reg.update();
      await installed(reg.installing||reg.waiting||reg.active);
      notice='教材を保存しました。次回から通信がなくても開けます。';
    }catch{
      notice=ready()?'更新できませんでした。前回の教材は使えます。':
        '教材を保存できませんでした。通信と空き容量をご確認ください。';
    }finally{busy=false;refresh()}
  }
  function html(){
    return '<details class="ft-materials"><summary>オフライン用の教材</summary>'+
      '<p>この端末に教材・絵・同梱音声を保存します（約16 MB）。端末の音声やマイクには利用環境による制限があります。学習記録のバックアップは別に書き出してください。</p>'+
      '<button type="button" class="sub" id="materials-save">オフライン利用を準備</button>'+
      '<p role="status" id="materials-state"></p></details>';
  }
  function bind(panel){
    panel.querySelector('#materials-save')?.addEventListener('click',prepare);
    refresh();
  }
  if(supported){
    sw.addEventListener('controllerchange',refresh);
    if(root.navigator.standalone||root.matchMedia?.('(display-mode: standalone)').matches){
      root.addEventListener('load',()=>{if(!ready())prepare()},{once:true});
    }
  }
  root.GardenOffline={html,bind,prepare};
})(globalThis);
