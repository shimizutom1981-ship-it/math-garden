
/* A file or device copy opens as a read-only report. Replacement needs a
   second action, explicit confirmation and an atomic write to localStorage. */
(function(root){
  'use strict';
  const F=root.GardenFiles;
  const action=(code,text,extra='')=>'<button type="button" class="file-action" data-file="'+code+'" '+extra+'>'+text+'</button>';
  const link=()=>'<div class="file-link">'+action('open','記録の保存・引き継ぎ')+
    (F.reminder()?'<small>端末の外にも控えを残しましょう。</small>':'')+'</div>';
  function html(){
    return '<details id="garden-files" class="gro-report"><summary>きろくの保存・引き継ぎ</summary>'+
      '<p>記録はこの端末のブラウザに保存します。端末の故障やサイトデータの削除に備えて、2週間に1回を目安に、ご家庭の Google ドライブや iCloud Drive などにもファイルを保管してください。</p>'+
      '<h3>ファイルに残す</h3><div class="file-actions">'+action('all','きろくを書き出す（全員）')+
      action('single',esc(person().name)+'さんだけ書き出す')+'</div>'+
      (F.blocked&&F.original?action('raw','開けなかった元の記録を保管する'):'')+
      '<p class="file-note">ファイルには名前や学習記録のほか、手書き・作文・手紙・下書き・町の様子も入ります。英語の録音は残りません。ほかのご家庭にはアプリのURLだけをお伝えください。</p>'+
      '<h3>見る・引き継ぐ</h3><p>保護者のスマホでも、ファイルを選ぶと保存時の7日間のレポートやアトリエの記録を見られます。作品の本文や手書きの内容はプレビューに表示しません。取り込むまで今の記録は変わりません。</p>'+
      '<label class="file-picker">記録ファイルを選ぶ<input type="file" id="restore" accept=".json,application/json" aria-label="きろくを読み込む"></label>'+
      '<div class="file-actions">'+action('local','この端末の控えを見る')+'</div>'+
      '<p class="file-note" id="file-local">'+(F.unavailable?'このブラウザでは自動の控えを使えません。ファイルを保存してください。':
        'このブラウザ内に、直近7日分と初回移行・取り込み直前の計3回分まで自動で控えを残します。サイトデータを消すと控えも消えます。')+'</p>'+
      '<div id="file-list"></div><p id="importStatus" role="status"></p><div id="file-preview"></div></details>';
  }
  function show(value,time){
    const when=time?date(time):'';
    const options=value.profiles.map((p,i)=>'<option value="'+i+'">'+(i+1)+'　'+esc(p.name)+'</option>').join('');
    return '<section class="file-summary"><h3 tabindex="-1">記録のプレビュー</h3>'+
      '<p>この端末の記録は変わっていません。</p>'+(when?'<p>'+esc(when)+'</p>':'')+F.summary(value,time)+
      action('close','見終わったので閉じる')+'</section>'+
      '<details class="file-confirm"><summary>この端末に取り込む</summary>'+
      '<p>別々の端末で進めた記録は合算されません。この端末の記録を置き換えると、手書きや作文の下書きも置き換わります。今の内容が必要な場合は先に書き出してください。</p>'+
      '<label>引き継ぐ子<select id="file-profile">'+options+'</select></label>'+
      '<div class="file-actions">'+(data.profiles.length<10?action('apply','別の子として追加','data-mode="add"'):'')+
      action('apply','この端末の '+esc(person().name)+'さんだけを置き換える','data-mode="one"')+'</div>'+
      (value.profiles.length>1?'<details><summary>家族全員をまとめて引き継ぐ</summary><p>この端末の '+data.profiles.length+
        '人分すべてが、表示中の '+value.profiles.length+'人分に置き換わります。</p>'+
        action('apply','全員の記録を置き換える','data-mode="all"')+'</details>':'')+'</details>';
  }
  const date=time=>{
    const d=new Date(time);
    return Number.isFinite(d.getTime())?d.toLocaleString('ja-JP'):'';
  };
  function bind(report){
    const box=report.querySelector('#garden-files');
    if(!box)return;
    const find=selector=>box.querySelector(selector),input=find('#restore'),result=find('#file-preview');
    const status=find('#importStatus'),list=find('#file-list');
    let token=0,preview=null,copies=[],applying=false;
    function clear(){
      token++;preview=null;result.innerHTML='';status.textContent='';input.value='';
    }
    function inspect(value,time){
      result.innerHTML=show(value,time);
      preview=value;
      result.querySelector('h3').focus();
      result.scrollIntoView({block:'start'});
    }
    input.onchange=async()=>{
      const file=input.files?.[0];if(!file||applying)return;
      clear();const current=token;list.innerHTML='';copies=[];
      try{
        const value=await F.fromFile(file);
        if(token!==current||!box.isConnected)return;
        inspect(value,value.exportedAt);
      }catch{
        if(token===current)status.textContent='読み込めませんでした。数の庭から書き出した8MB以下のJSONファイルを選んでください。今の記録は変わっていません。';
      }
    };
    box.addEventListener('toggle',()=>{if(!box.open){clear();copies=[];list.innerHTML=''}});
    report.addEventListener('click',async e=>{
      const el=e.target.closest?.('[data-file]');
      if(!el||applying||!report.contains(el))return;
      const a=el.dataset.file;
      if(a==='open'){
        box.open=true;box.scrollIntoView({block:'start'});box.querySelector('summary').focus({preventScroll:true});return;
      }
      if(a==='all'||a==='single'||a==='raw'){
        try{
          if(a==='raw')F.download(F.original,'original');else F.exportFile(a==='single');
          status.textContent='ダウンロード先でファイルを確認し、端末の外にも保管してください。';
          if(a==='all')report.querySelector('.file-link small')?.remove();
        }catch{status.textContent='書き出しができません。ダウンロードの設定と空き容量をご確認ください。'}
        status.scrollIntoView({block:'nearest'});return;
      }
      if(a==='local'){
        clear();const current=token;
        list.innerHTML='';
        try{
          const items=await F.copies();
          if(current!==token||!box.isConnected)return;
          copies=items;
          list.innerHTML=items.map((row,i)=>action('pick',(row.upgrade?'初回移行前　':row.before?'取り込み前　':'自動保存　')+esc(date(row.time)),'data-at="'+i+'"')).join('');
          status.textContent=items.length?'日時を選ぶと内容を確認できます。':'端末内の控えはまだありません。';
        }catch{if(current===token)status.textContent='端末内の控えを開けません。ファイルに書き出して保管してください。'}
        return;
      }
      if(a==='pick'){
        clear();const row=copies[Number(el.dataset.at)];
        try{inspect(F.parse(row.raw),row.time)}
        catch{status.textContent='この控えは開けませんでした。ほかの日時を選んでください。'}
        return;
      }
      if(a==='close'){
        clear();list.innerHTML='';copies=[];box.open=false;
        report.querySelector('[data-file="open"]')?.focus();return;
      }
      if(a!=='apply'||!preview)return;
      applying=true;input.disabled=true;
      try{await F.apply(preview,el.dataset.mode,Number(find('#file-profile').value))}
      catch{
        status.textContent='取り込めませんでした。現在の記録はそのままです。空き容量やほかの画面での変更を確認してください。';
        status.scrollIntoView({block:'nearest'});
      }finally{applying=false;input.disabled=false}
    });
  }
  root.GardenFilePanel={html,link,bind};
})(globalThis);
