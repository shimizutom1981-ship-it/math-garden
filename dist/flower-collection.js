/* A discovery survives a sale. A saved outfit is a snapshot, never a grant. */
(function(root){
  'use strict';
  const C=FlowerCatalog,H=FlowerShop,A=FlowerArt,S=FlowerStore;
  const {btn}=H;
  function count(list){
    const g=game(),seen=new Set(g.bloom.seen);
    return {found:list.filter(i=>seen.has(i.id)).length,have:list.filter(i=>S.owns(g,i)).length,total:list.length};
  }
  function counts(kind,labels){
    const rows=Object.entries(labels).map(([id,label])=>{
      const list=kind==='series'?C.groups[id]:C.items.filter(i=>i.slot===id);
      const {found,have,total}=count(list);
      const chosen=H.ui[kind]===id;
      return btn('book-'+kind,id,'<b>'+label+'</b><span>'+found+' / '+total+' ・ '+have+'</span>'+
        '<progress aria-label="'+label+'" value="'+found+'" max="'+total+'"></progress>','fc-group','aria-pressed="'+chosen+'"');
    }).join('');
    return '<details class="fc-list"><summary>'+(kind==='series'?'シリーズ':'しゅるい')+'で みる</summary>'+
      '<p>みつけた / ぜんぶ ・ もっている</p><div>'+rows+'</div></details>';
  }
  function book(){
    const {found,have,total}=count(C.items),percent=Math.floor(100*found/total);
    const extra=count(C.extras),finished=game().bloom.series;
    const celebrations=finished.map(id=>btn('festival',id,H.sprout+C.series[id])).join('');
    return '<div class="fc-head"><div class="fc-ring" style="--done:'+percent+'%"><b>'+percent+'%</b></div>'+
      '<div><h2>おはな ずかん</h2><b>みつけた　'+found+' / '+total+'</b><br>もっている　'+have+
      '<br>おくりもの　'+extra.found+' / '+extra.total+'</div></div>'+
      '<div class="fc-pickers">'+counts('category',C.categories)+counts('series',C.series)+'</div>'+
      (celebrations?'<details class="fc-list fc-unlocks"><summary>おいわいの ダンス　'+finished.length+' / '+Object.keys(C.series).length+
        '</summary><div>'+celebrations+'</div></details>':'<p class="fc-tip">シリーズが そろうと ダンスが みられるよ。</p>')+
      H.shelf();
  }
  function wardrobe(){
    return btn('book-looks','',A.icon('bluebow')+'コーデ '+game().bloom.looks.length)+
      btn('book-off','','ぜんぶ はずす','',Object.keys(H.pet().equipped).length?'':'disabled');
  }
  function picture(look){
    const friend=FRIENDS.find(f=>f.id===look.friend)||FRIENDS[0];
    const date=new Date(look.date+'T12:00:00');
    const level=Number.isSafeInteger(look.level)&&look.level>0?look.level:1;
    const avatar={pair:look.pair,form:look.form};
    return '<div class="fl-fit">'+ForestArt.pet(friend,level,look.equipped,avatar,false,
      Number.isFinite(date.valueOf())?date:new Date())+'</div>';
  }
  function card(look,n){
    const missing=S.missing(game(),look);
    return '<div class="fc-look">'+picture(look)+'<strong>'+esc(look.name)+'</strong>'+
      (missing.length?btn('try',missing[0],A.icon(missing[0])+'もどす箱へ'):
      btn('book-apply',n,'きがえる','fl-yes'))+btn('book-edit',n,'へんしゅう')+'</div>';
  }
  function edit(n){
    const look=game().bloom.looks[n],name=look?.name||'';
    const shown=look?picture(look):H.stage(H.pet().equipped);
    const ids=Object.values(look?.equipped||H.pet().equipped);
    const list=ids.map(id=>'<span>'+A.icon(id)+C.get(id).name+'</span>').join('');
    const controls=H.ui.erase?'<h2>「'+esc(name)+'」を けす？</h2><p>ふくは なくならないよ。</p><div class="fl-actions">'+
      btn('back','','やめる')+btn('book-erase',n,'コーデを けす','fl-sell')+'</div>':
      '<label>コーデの なまえ<input type="text" id="fc-name" maxlength="16" placeholder="コーデ '+(n+1)+'" value="'+esc(name)+'"></label>'+
      '<div class="fl-actions">'+(look?btn('book-rename',n,'なまえを かえる','fl-yes')+
        btn('book-replace',n,'いまの ふくで かきかえる','',Object.keys(H.pet().equipped).length?'':'disabled')+
        btn('book-remove',n,'けす','fl-sell'):btn('book-save',n,'のこす','fl-yes'))+'</div>';
    return '<div class="fc-edit">'+shown+'<div class="fc-items">'+list+'</div>'+controls+'</div>';
  }
  function looks(){
    const entries=game().bloom.looks;
    if(H.ui.lookEdit!=null)return edit(H.ui.lookEdit);
    const full=entries.length>=S.lookLimit,empty=!Object.keys(H.pet().equipped).length;
    return '<div class="fl-dresser">'+H.stage(H.pet().equipped)+'<div>'+H.friendPick()+
      btn('book-new','','いまの ふくを のこす','fl-yes',full||empty?'disabled':'')+
      btn('back','','ふくを えらぶ')+'</div></div>'+
      '<h2>コーデ　'+entries.length+' / '+S.lookLimit+'</h2>'+
      (full?'<p>へんしゅう から かきかえられるよ。</p>':empty?'<p>まず すきな ふくを つけてね。</p>':'')+
      '<div class="fc-cards">'+entries.map(card).join('')+'</div>';
  }
  function act(action,id){
    const ui=H.ui;
    if(ui.tab==='book'&&(action==='book-category'||action==='book-series')){
      const kind=action.slice(5),toggle=ui[kind]!==id;
      ui.category=ui.series=ui.filter='';
      ui.only=false;ui.page=0;
      if(toggle)ui[kind]=id;
      return H.show();
    }
    if(ui.tab==='wear'){
      if(action==='book-looks'){ui.tab='looks';return H.show()}
      if(action==='book-off')return H.write(()=>{H.pet().equipped={};return true},()=>H.show('しまったよ。'));
    }
    if(ui.tab!=='looks'||ui.detail)return;
    const n=Number(id),entries=game().bloom.looks;
    const done=msg=>{delete ui.lookEdit;delete ui.erase;H.show(msg)};
    if(action==='book-new'&&entries.length<S.lookLimit){
      ui.lookEdit=entries.length;
      return H.show();
    }
    if(!Number.isInteger(n)||n<0||n>=S.lookLimit)return;
    if(action==='book-apply')return H.write(g=>S.applyLook(g,H.pet(),n),()=>done('きがえたよ！'));
    if(action==='book-edit'&&entries[n]){ui.lookEdit=n;return H.show()}
    if(ui.lookEdit!==n)return;
    if(action==='book-remove'){ui.erase=true;return H.show()}
    if(ui.erase&&action==='book-erase')return H.write(g=>S.dropLook(g,n),()=>done('コーデを けしたよ。'));
    const name=document.getElementById('fc-name')?.value;
    if(!ui.erase&&action==='book-rename'&&entries[n]){
      return H.write(g=>{g.bloom.looks[n].name=S.lookName(name,n);return true},()=>done('なまえを かえたよ。'));
    }
    if(!ui.erase&&(action==='book-save'&&!entries[n]||action==='book-replace'&&entries[n])){
      H.write(g=>S.keepLook(g,H.pet(),ui.friend,avatarState(),name,n),()=>done('コーデを のこしたよ！'));
    }
  }
  root.FlowerCollection={book,wardrobe,looks,act,count};
})(globalThis);
