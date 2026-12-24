/* The same little garden, shown before, during and immediately after a visit. */
(function(root){
  'use strict';
  const R=root.FlowerRewards,settings=root.FlowerSettings.lesson;
  const colors={m:'#ed9353',j:'#e07795',e:'#8b85d9',s:'#52ab9a',g:'#5d9bd0'};
  function plant(kind,stage){
    const bud=stage>0&&stage<1;
    const petals=Array.from({length:6},(_,i)=>'<ellipse cy="-5" rx="3.7" ry="5.2" transform="rotate('+i*60+')"/>').join('');
    return '<svg viewBox="0 0 26 33" aria-hidden="true"><ellipse cx="13" cy="30" rx="12" ry="2.6" fill="#c1a067"/>'+
      '<path d="M13 30V13" stroke="#49754b" stroke-width="2"/><path fill="#71ad57" d="M13 28Q3 28 3 19Q13 19 13 28M13 24Q14 16 23 16Q23 23 13 24"/>'+
      '<g transform="translate(13 11)" fill="'+colors[kind]+'">'+
      (stage===1?petals+'<circle r="4.5" fill="#ffdd7c"/>':bud?
        '<path d="M0 6Q-9 2-4-6L0-3L4-6Q9 2 0 6"/><path fill="#549454" d="M-6 1L0 5L6 1Q5 11-4 7Z"/>':
        '<path d="M0 5Q-7-1 0-7Q7-1 0 5" fill="#81ba61"/>')+'</g></svg>';
  }
  function meter(name,n,max,style){
    return '<span class="ft-gauge '+style+'" role="progressbar" aria-label="'+name+'" aria-valuemin="0" aria-valuenow="'+n+'" aria-valuemax="'+max+'"><i style="width:'+100*n/max+'%"></i></span>';
  }
  const coin='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.8" fill="#ffd96e" stroke="#cb8828" stroke-width="1.6"/><circle cx="12" cy="12" r="7.4" fill="#ffbb32"/><path d="M12 18V11Q7 13 6 7Q13 6 12 11Q12 5 18 6Q18 12 12 11" fill="#fff3b4" stroke="#fff3b4" stroke-width="1.5"/></svg>';
  const ticket='<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2 3H30V9Q25 12 30 15V21H2V15Q7 12 2 9Z" fill="#ffdfad" stroke="#c56144" stroke-width="1.7"/><path d="M22 4V21" stroke="#cd8053" stroke-dasharray="3 2"/><g fill="#da6879"><circle cx="14" cy="9" r="3"/><circle cx="17" cy="13" r="3"/><circle cx="11" cy="13" r="3"/><circle cx="14" cy="15" r="3"/><circle cx="14" cy="12" r="2" fill="#fff1a8"/></g></svg>';
  function bar(b,mode='home',receipt){
    const M=root.LearningPath,p=M.progress(b),end=receipt?.end,f=game().bloom;
    const run=receipt||(f.run?.visit===p.visit?f.run:null),c=b.current;
    const subjects=end?receipt.subjects:p.subjects;
    const count=subjects.length,slot=end?count:p.slot;
    const units=c?c.n/R.capacity(c):0,progress=end?1:(slot+units)/count;
    const pct=Math.floor(100*progress),date=R.jst();
    const mult=run?.mult||R.multiplier(run?.round||R.nextRound(f,date)),xp=R.status(f.xp);
    const beds=[...subjects].map((k,i)=>{
      const part=i<slot?1:i===slot?units:0;
      return '<span class="ft-bed '+(i<slot?'ft-done':i===slot?'ft-now':'')+'" '+(i===slot?'aria-current="step"':'')+'>'+
        plant(k,part)+'<span>'+(i<slot?'✓ ':'')+M.labels[k]+meter(M.labels[k],Math.floor(part*100),100,'ft-mini')+'</span></span>';
    }).join('');
    const near=end?'ゴール！':slot===count-1?'さいごの きょうか':'あと '+(count-slot)+'きょうか';
    const previous=receipt?Math.max(0,progress-1/(count*(c?R.capacity(c):4))):progress;
    const walk='<div class="ft-path">'+meter('ぜんたい',pct,100,'ft-total')+
      '<span class="ft-walker" aria-hidden="true" style="--from:'+previous*100+'%;left:'+100*progress+'%">'+petArt(FRIENDS[0],false)+'</span></div>';
    const rewards='<div class="ft-prizes"><span class="ft-mult">'+(end?'こんかい ':'')+coin+'×'+mult+'</span>'+
      '<span class="ft-stat">Lv.'+xp.level+meter('けいけんち',xp.inLevel,xp.need,'ft-xp')+
      '<span>'+xp.inLevel+'/'+xp.need+' XP</span></span>'+
      '<span class="ft-stat">'+ticket+meter('ガチャけんまで',pct,100,'ft-ticket')+'<span>'+(end?'＋'+settings.tickets+'まい':pct+'%')+'</span></span></div>';
    return '<section class="ft-trail ft-'+mode+'" aria-label="きょうの がくしゅう"><div class="ft-name"><b>きょうの がくしゅう</b><span>'+near+' ・ '+pct+'%</span></div>'+
      '<div class="ft-beds">'+beds+'</div>'+walk+rewards+'</section>';
  }
  function gain(r){
    if(!r)return '';
    return '<div class="ft-gain" role="status">'+(r.done?'<b>'+LearningPath.labels[r.kind]+' できた！</b> ':'')+coin+
      '＋'+r.deltaCoins+'　＋'+r.deltaXP+' XP'+(r.level?'　Lv.'+r.level+' に なったよ！':'')+'</div>';
  }
  const nextRate=()=>R.nextMultiplier(game().bloom,person().learningPath?.visits??0);
  function message(r){
    const next=nextRate();
    if(r.finishedOn!==R.jst())return 'あたらしい いちにちだね！<br>つぎは コインが '+next+'ばいだよ！';
    if(r.date!==r.finishedOn)return 'ひづけが かわっても、つづきが できたね！<br>つぎは コインが '+next+'ばいだよ！';
    if(r.round===1)return 'すごーい！ きょうの おべんきょう できたね！<br>つぎは コインが '+next+'ばいだよ！';
    if(r.round===2)return 'すごいすごい！ 2にちぶんも できたね！<br>つぎから コインが '+next+'ばいだよ！';
    const rest=['たくさん がんばったね！<br>ひとやすみ しても いいよ。','いっしょに できて うれしいな！<br>のびを しても いいね。','じっくり かんがえたね！<br>おみずを のんで ひとやすみ。'];
    return rest[(r.round-3)%rest.length]+'<br>コインは '+next+'ばいのままだよ！';
  }
  function rewards({coins,xp,tickets=settings.tickets,finished=1},visit){
    const cell=(icon,value,label)=>'<span>'+icon+'<b>'+value+'</b><small>'+label+'</small></span>';
    return '<div class="ft-earned">'+cell(coin,coins,'コイン')+cell(RainbowArt.sun,xp,'けいけんち XP')+
      cell(ticket,tickets+'まい','ガチャけん')+cell(RainbowArt.flower((visit+3)%4),finished+'ほん','おはな')+'</div>';
  }
  const cottage='<svg viewBox="0 0 36 36" aria-hidden="true"><path fill="#ffe6af" stroke="#9c6438" stroke-width="1.6" d="M6 15v16h24V15L18 5Z"/><path fill="#db765a" stroke="#a94e38" stroke-linejoin="round" stroke-width="2" d="M2 16 18 2l16 14-3 3L18 8 5 19Z"/><path fill="#408362" d="M13 31V21a5 5 0 0 1 10 0v10"/><circle fill="#ffea8d" cx="20" cy="25" r="1.4"/></svg>';
  const again=RainbowArt.book+'もう1にちぶん やる',stop=cottage+'きょうは おしまい';
  function endButtons(button){
    return '<div class="ft-decide">'+root.FlowerShop.drawButton(button)+
      button('start',again,'mb-main')+button('stop',stop,'mb-soft')+'</div>';
  }
  function parentsPanel(g){
    const f=g.bloom,key=R.jst().slice(0,7),month=R.month(f,key),xp=R.status(f.xp);
    const months=[...new Set(Object.keys(f.days).map(d=>d.slice(0,7)))].sort().reverse();
    const history=months.map(m=>{
      const row=R.month(f,m);
      return '<li>'+m+'　学習 '+row.days+'日　完了 '+row.finished+'回</li>';
    }).join('');
    return '<section class="ft-record"><h3>今月の通常学習</h3><p>学習 '+month.days+'日 ・ 完了 '+month.finished+'回</p>'+
      '<p>にわっち Lv.'+xp.level+'　累計 '+xp.xp+' XP ・ ガチャ券 '+f.tickets+'枚</p>'+
      '<details><summary>月ごとの記録と成長</summary><p>更新後、日本時間で問題をクリアした日と、通常学習を最後まで終えた回数を別々に数えます。日付をまたいだ回は始めた日の倍率で受け取り、新しい日の初回は1倍です。教科の習得判定は従来どおりです。</p>'+
      '<ul>'+history+'</ul><b>'+esc(xp.title)+'</b><ul>'+
      f.history.slice(-12).reverse().map(([level,date])=>'<li>'+esc(date)+'　Lv.'+level+'</li>').join('')+
      '</ul></details>'+(root.FlowerShop?.rules()||'')+'</section>';
  }
  function garden(level){
    const blooms=[[6,'#fffce8',7],[9,'#f8c331',15],[55,'#ffebdb',6],[85,'#9081de',3],[90,'#ff92af',8],[95,'#ffda74',5]];
    return '<div class="ft-garden" aria-hidden="true">'+blooms.map(([at,color,n],i)=>{
      if(level<at)return '';
      return '<svg viewBox="0 0 30 42" style="left:'+([3,9,91,86,15,80][i])+'%;bottom:'+(i%2?0:3)+'%">'+
        '<path d="M14 39Q11 28 15 17" fill="none" stroke="#86b765" stroke-width="2"/><path fill="#83b05d" d="M13 38Q2 33 2 25Q10 26 13 38M13 35Q22 31 24 24Q15 24 13 35"/>'+
        '<g fill="'+color+'" transform="translate(15 14)">'+Array.from({length:n},(_,k)=>
          '<ellipse transform="rotate('+360*k/n+')" cy="-6" rx="'+Math.min(6,22/n)+'" ry="6.5"/>').join('')+
        '<circle r="4" fill="#f29e44"/></g></svg>';
    }).join('')+'</div>';
  }
  root.FlowerTrail={garden,plant,coin,ticket,bar,gain,message,nextRate,rewards,again,stop,endButtons,parentsPanel};
})(globalThis);
