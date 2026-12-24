/* One invitation per visit. No currency top-ups and no repeat-draw button. */
(function(root){
  'use strict';
  const H=FlowerShop,L=FlowerLottery,C=FlowerCatalog,S=FlowerStore,B=FlowerBloom;
  const {btn,petalLabel,coinLabel,sprout,petal}=H;
  const {rarity,draw}=FlowerSettings;
  const ticket=FlowerTrail.ticket;
  const deviceStill=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const reduced=()=>game().bloom.still||deviceStill();
  function rules(){
    const rows=Object.entries(rarity).map(([r,k])=>'<tr><th>'+r+'</th><td>'+k.odds+'%</td><td>'+k.petals+'枚 ＋ '+k.coins+'コイン</td><td>'+k.exchange+'枚</td></tr>');
    return '<details class="fd-rules"><summary>お花ガチャの確率と交換条件</summary>'+
      '<p>通常学習1日分につき無料券'+FlowerSettings.lesson.tickets+'枚。有効期限はありません。子どもごとに保存し、コインや現金での抽選はできません。</p>'+
      '<table><thead><tr><th>レア度</th><th>確率</th><th>重複時の花びらとコイン</th><th>交換</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
      '<p>先にレア度を抽選します。最初の'+draw.guaranteed+'回は未発見品があれば必ず当たります。そのランクが揃っていれば、未発見品の残るランクだけで上の確率の比を使って再配分します。</p>'+
      '<p>以降は同じランクで、未発見品1点の重みが発見済み1点の'+draw.unseenWeight+'倍です。選ばれたランクが揃った後もランクの確率は変わりません。重複時は上の補償だけを受け取ります。全商品発見後は毎回補償です。</p>'+
      '<p>売却後も発見済みのままです。売値は定価の半額、買い戻しは売ったときと同額です。交換は未発見品のみ。抽選・交換・売買は学習の難易度や成績に影響しません。</p></details>';
  }
  function entry(){
    const f=game().bloom;
    return btn('open','draw',sprout+(f.pending?'けっか':'ガチャ '+f.tickets),'fd-entry');
  }
  function button(make){
    const label=game().bloom.pending?'ガチャの けっかを みる':'ガチャを ひく';
    return make('draw',sprout+label,'fl-btn fd-entry','data-id="draw"');
  }
  function link(){
    return btn('tab','exchange',petal+'はなびら こうかん');
  }
  function exchange(){
    return '<h2>はなびら こうかんじょ</h2><p>まだ みつけていない ものを ひとつ えらべるよ。</p>'+
      '<div class="fd-rates">'+Object.entries(rarity).map(([r,v])=>'<span>'+H.badge({rarity:r})+petalLabel(v.exchange)+'</span>').join('')+'</div>';
  }
  function result(receipt){
    const item=C.get(receipt.id),owned=S.owns(game(),item);
    const amount=receipt.duplicate?'<p>みつけたことが あるね。かわりに<br>'+petalLabel(receipt.petals)+' ＋ '+coinLabel(receipt.coins)+' を もらったよ！</p>':
      '<p>はじめて みつけたよ！</p>';
    const slot=item.room?FlowerRoom.picker(item,H.ui.place):'';
    return '<div class="fd-result" data-receipt="'+receipt.number+'">'+H.preview(item)+'<h2>'+H.badge(item)+' '+item.name+'</h2>'+amount+
      (slot?'<div class="fl-chooser">'+slot+'</div>':'')+
      (!owned?'<p>この しなものは もどす箱に あるよ。</p>':'')+
      '<div class="fl-actions">'+btn('draw-use','','いますぐ つける'+(item.room?'（かざる）':''),'fl-yes',owned?'':'disabled')+
      btn('draw-keep','','しまっておく')+btn('draw-book','','ずかんを みる')+'</div></div>';
  }
  function lessonResult(r){
    const g=game(),item=C.get(r.id),owned=S.owns(g,item);
    const worn=!item.room&&g.equipped[item.slot]===item.id;
    const change=!item.room&&!worn&&owned;
    const note=r.duplicate?'かわりに '+petalLabel(r.petals)+' ＋ '+coinLabel(r.coins)+' もらったよ！':
      '<span class="fl-new">NEW</span> もちものに はいったよ！';
    const comment=r.duplicate?'まえにも みつけたね！':item.room?'すてきな おへやに なるね！':
      worn?'わあ、ぴったり！':'にあうかな？';
    const status=!owned?'もどす箱に あるよ':item.room?'おへやの おためし':worn?'✓ つけたよ！':'おためし';
    const look=C.wear({...g.equipped},item);
    const swapped=change&&Object.keys(g.equipped).some(slot=>look[slot]!==g.equipped[slot]);
    return '<div class="fd-result" data-receipt="'+r.number+'"><div class="fd-prize">'+
      '<div class="fd-note">'+note+'</div><h2>'+H.badge(item)+' '+item.name+'</h2>'+
      '<div class="fd-scene"><div class="fd-medal">'+FlowerArt.icon(item.id)+'</div>'+
        '<div class="fd-model">'+H.preview(item)+'<b>'+status+'</b></div></div>'+
      '<p class="fd-comment">にわっち「'+comment+'」</p>'+
      (change?btn('draw-wear','','これを つける','fd-wear')+
        (swapped?'<small>いまの ふくや かざりは とっておくよ</small>':''):
        worn?'<b class="fd-wearing" role="status">この すがたで いっしょだよ！</b>':
        item.room&&owned?'<b>あとで おへやに かざせるよ</b>':'')+
      '</div><div class="fd-choices"><b>'+FlowerTrail.coin+'つぎは コインが <span class="fd-rate">'+FlowerTrail.nextRate()+'</span>ばいだよ！</b>'+
      btn('draw-next','',FlowerTrail.again,'fl-yes')+btn('draw-stop','',FlowerTrail.stop,'fd-stop')+'</div></div>';
  }
  function page(){
    const f=game().bloom;
    if(f.pending){
      if(H.ui.opening===f.pending.number)return B.html(C.get(f.pending.id));
      return H.ui.lesson?lessonResult(f.pending):result(f.pending);
    }
    return '<div class="fd-welcome">'+sprout+'<h2>おはなの ガチャ</h2>'+
      '<p>'+ticket+' けんが <b>'+f.tickets+'まい</b> あるよ。</p>'+
      '<p>おべんきょう 1にちぶんで 1まい。<br>いつまででも とっておけるよ。</p>'+
      '<div class="fl-actions">'+btn('draw-start','','けん 1まいで ひく','fl-yes',f.tickets?'':'disabled')+
      (deviceStill()?'<p>この きかいの せっていで うごきを へらしているよ。</p>':
      btn('draw-motion','','うごきを へらす　'+(reduced()?'オン':'オフ'),'','aria-pressed="'+!!reduced()+'"'))+
      (H.ui.lesson?btn('back','','ひかずに もどる'):link()+btn('home','','にわへ かえる'))+'</div></div>';
  }
  function close(action){
    const receipt=game().bloom.pending;
    if(!receipt)return;
    const item=C.get(receipt.id);
    H.write(g=>{
      if(!L.dismiss(g,receipt.number))return false;
      return action!=='draw-use'||(item.room?FlowerRoom.install(g,item,H.ui.place):S.wear(g,g,item));
    },()=>{
      if(action==='draw-book'){
        H.reset('book');H.ui.detail=item.id;H.show();
      }else if(action==='draw-use'&&item.room){
        H.reset('room');H.show('おへやに かざったよ！');
      }else home();
    });
  }
  function decide(action){
    const receipt=game().bloom.pending,lesson=H.ui.lesson;
    if(!receipt||!lesson)return;
    const item=C.get(receipt.id);
    if(action==='draw-wear'){
      if(item.room||game().equipped[item.slot]===item.id)return;
      return H.write(g=>g.bloom.pending===receipt&&S.wear(g,g,item),()=>H.show());
    }
    const start=action==='draw-next';
    if(!start&&action!=='draw-stop')return;
    H.write(g=>L.dismiss(g,receipt.number)&&(!start||lesson.prepare(g)),
      ()=>start?lesson.show():lesson.stop(receipt),start);
  }
  function act(action){
    if(H.ui.tab!=='draw')return;
    if(action==='draw-water')return B.water();
    if(action==='draw-skip')return B.finish();
    if(H.ui.opening)return;
    if(action==='draw-motion'&&!deviceStill()){
      return H.write(g=>{g.bloom.still=!g.bloom.still;return true},()=>H.show());
    }
    if(action==='draw-start'){
      if(game().bloom.pending||!game().bloom.tickets)return;
      return H.write(g=>{
        const receipt=L.draw(g);
        if(receipt&&H.ui.lesson)receipt.lesson=H.ui.lesson.date;
        return receipt;
      },receipt=>{
        H.ui.opening=reduced()?0:receipt.number;
        H.show();
      });
    }
    if(H.ui.lesson)return decide(action);
    if(['draw-use','draw-keep','draw-book'].includes(action))close(action);
  }
  function back(){
    if(H.ui.opening)return B.finish();
    if(H.ui.lesson)return H.ui.lesson.back();
    home();
  }
  root.FlowerDraw={rules,entry,button,link,page,trade:L.trade,exchange,act,back,mounted:B.mount};
})(globalThis);
