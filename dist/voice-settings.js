/* Device settings live outside learner records, imports and backups. */
(function(root){
  'use strict';
  const S=root.GardenSpeech,lines=root.NiwatchiLines.lines;
  const samples=[
    {label:'あいさつ',text:lines.hello[1][0],clip:true},
    {label:'入門',text:Niwatchi.compare(0),role:'question'},
    {label:'算数',text:'あめが3個。あと2個あるよ。3＋2は、いくつかな？',role:'question'},
    {label:'正解',text:lines.right[1][0],clip:true,role:'right'},
    {label:'国語',text:'この漢字、なんて読むかな？',role:'question'},
    {label:'再挑戦',text:lines.retry[1][0],clip:true,role:'retry'},
    {label:'ヒント',text:'4時から、長い針が8分進んだよ。',role:'hint'},
    {label:'解説',text:'1/2と0.5は、同じ大きさだよ。',role:'explain'},
    {label:'英語',text:'How many apples do you see?',en:true},
    {label:'おしまい',text:lines.finish[2][0],clip:true,role:'finish'}
  ];
  const html=()=>`<details class="voice-settings" id="voice-settings">
    <summary>にわっちの声と試聴</summary>
    <p>この端末を使う全員に反映されます。英語の声や学習記録は変わりません。</p>
    <label>日本語の読み上げ<select id="voice-select"></select></label>
    <p id="voice-info"></p>
    <label><input type="checkbox" id="voice-clips">あいさつや相づちに同梱音声を使う</label>
    <p>同梱音声は <a href="./voices/ja-LICENSE.txt" target="_blank" rel="noopener">VOICEVOX Nemo（女声6）</a> です。再生できない場合は端末の声に切り替わります。</p>
    <div class="voice-actions">
      <button type="button" class="mb-soft" id="voice-try">端末の声を試す</button>
      <button type="button" class="mb-main" id="voice-all">続けて試聴（${samples.length}例）</button>
      <button type="button" class="mb-soft" id="voice-stop" disabled>停止</button>
    </div>
    <p id="voice-status" role="status" aria-live="polite"></p>
  </details>`;
  function refresh(){
    const box=document.querySelector('.voice-settings');
    if(!box?.isConnected)return;
    const select=box.querySelector('#voice-select'),pref=S.preference(),list=S.choices();
    const selected=list.find(v=>S.voiceId(v)===pref.voice);
    const auto=list[0]?'自動（'+list[0].name+'）':'自動（端末の標準音声）';
    select.replaceChildren(new Option(auto,''));
    for(const v of list)select.add(new Option(v.name,S.voiceId(v)));
    select.value=selected?pref.voice:'';
    box.querySelector('#voice-clips').checked=pref.clips;
    const disabled=!data.sound||data.noListening||!S.available();
    select.disabled=!list.length;
    box.querySelector('#voice-all').disabled=box.querySelector('#voice-try').disabled=disabled;
    box.querySelector('#voice-info').textContent=!data.sound||data.noListening?
      '試聴には「リスニングなし」を解除し、音をオンにしてください。':!S.available()?
      'このブラウザは読み上げに対応していません。':!list.length?
      '日本語の声が見つかりません。端末の標準音声を試します。':pref.voice&&!selected?
      '保存した声がないため、自動で選びます。':'声を選ぶと、この端末に保存します。';
  }
  function bind(report){
    const box=report.querySelector('.voice-settings');
    if(!box)return;
    // The weekly report can be many screens tall on a phone.
    const shortcut=document.createElement('button');
    shortcut.type='button';shortcut.className='file-action';shortcut.id='voice-jump';
    shortcut.textContent='にわっちの声と試聴';
    shortcut.setAttribute('aria-controls',box.id);
    shortcut.onclick=()=>{
      box.open=true;
      box.querySelector('summary').focus({preventScroll:true});
      box.scrollIntoView({block:'start'});
    };
    report.querySelector('[data-file="open"]')?.after(shortcut);
    const select=box.querySelector('#voice-select'),clips=box.querySelector('#voice-clips');
    const status=box.querySelector('#voice-status'),stop=box.querySelector('#voice-stop');
    function audition(list){
      if(!S.enabled()||!S.available())return refresh();
      const parts=list.map((s,i)=>({...s,start(){
        status.textContent=(i+1)+' / '+list.length+'　'+s.label+'「'+s.text+'」';
      }}));
      S.stop();
      stop.disabled=false;status.textContent='音声を準備しています。';
      S.play(parts,{done:complete=>{
        stop.disabled=true;status.textContent=complete?'試聴が終わりました。':'試聴を停止しました。';
      }});
    }
    function change(voice){
      const stored=S.configure(voice,clips.checked);
      status.textContent=stored?'保存しました。':'保存できません。今回はこの設定で再生します。';
      refresh();
    }
    select.onchange=()=>change(select.value);
    clips.onchange=()=>change(S.preference().voice);
    box.querySelector('#voice-try').onclick=()=>audition([{label:'端末の声',text:'こんにちは、にわっちだよ。一緒に始めよう。'}]);
    box.querySelector('#voice-all').onclick=()=>audition(samples);
    stop.onclick=S.stop;
    box.ontoggle=()=>{if(box.open)refresh();else if(!stop.disabled)S.stop()};
    refresh();
  }
  S.onVoicesChange(refresh);
  root.GardenVoiceSettings={html,bind,refresh};
})(globalThis);
