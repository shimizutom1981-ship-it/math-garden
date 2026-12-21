(function(root){
  'use strict';
  const S=root.GardenStudio,{own,uint,keys}=S;
  // The left seedling is the control. Heights are for the drawing, not
  // measurements. Both start with leaves and the same root reserves.
  function plant([water,sun,day]){
    const days=[0,3,7][day];
    const seedling=(w,l)=>({
      height:28+(w?(l?7:1):0)*days,leafPairs:w&&l?day+1:1,
      wilt:w?0:day,yellow:l?0:day,water:w,light:l
    });
    return {days,left:seedling(1,1),right:seedling(water,sun),
      result:!day?'おなじ 大きさの 苗（なえ）だよ。':!water?'右の 苗は 水が たりず、しおれてきたよ。':
        !sun?'右の 苗は 葉の 色が うすく、元気が ないね。':'どちらも 緑の 葉が ふえたね。'};
  }
  function lamp([minus,plus,closed]){
    const lit=!!(minus&&plus&&minus!==plus&&closed);
    return {lit,result:!minus||!plus?'まだ 線が つながって いないよ。':!closed?'スイッチで 電気の 通り道が とぎれたよ。':
      'ぴかっ！ 電池から 豆電球を とおって、電池に もどる 道が できたね。'};
  }
  // Top view, spring equinox, latitude 36° N. The dial uses local solar time.
  // +x is east, +y is south. A pole of height 1 casts (-x/h, -y/h).
  function shadow([at]){
    const hour=8+at*2,a=(hour-12)*Math.PI/12,lat=Math.PI/5;
    const x=-Math.sin(a),y=Math.sin(lat)*Math.cos(a),h=Math.cos(lat)*Math.cos(a);
    const dx=-x/h,dy=-y/h,length=Math.hypot(dx,dy);
    const dir=at===2?'北':at<2?'北西の 方':'北東の 方';
    return {hour,x,y,h,dx,dy,length,dir,result:hour+'時の かげは '+dir+'へ、約 '+length.toFixed(1)+' m。'+(at===2?'一日で いちばん 短いよ。':'')};
  }
  function magnet([what,far,pole]){
    // Test pieces and magnets are free to slide, without friction.
    const action=what===0||what>=3&&what-3!==pole?'pull':what<3?'still':'push';
    const sign={pull:-1,push:1,still:0}[action];
    return {action,shift:sign*(far?9:30),result:action==='still'?'目に 見える うごきは ないね。':
      (far?'遠いと 弱く、':'近いと 強く、')+(action==='push'?'しりぞけ合うよ。':what===0?'鉄を 引きつけるよ。':'引き合うよ。')};
  }
  function lever([a,b,c,d]){
    // Equal holes, identical weights, negligible beam mass. Show direction,
    // not a quantitative prediction of angular displacement.
    const left=(a+1)*(b+1),right=(c+1)*(d+1),tilt=Math.sign(right-left);
    return {left,right,tilt,result:tilt===0?'ぴったり！ 左右が つり合ったよ。':(tilt>0?'右':'左')+'が 下がったよ。'};
  }
  const labs={
    plant:{name:'苗を そだてる',gift:'ガラスの 温室',icon:'🌱',model:plant,
      about:'左は 水も 日光も あるよ。土と 温度は 同じ。右の 苗で ためそう。',
      note:'葉が 出た あとの インゲンマメの 例だよ。芽が 出る 条件とは 分けて 考えよう。',
      controls:[['水','なし','あり'],['日光','なし','あり'],['時間','はじめ','3日後','7日後']],
      goals:[
        ['右にも 水と 日光を あげて、7日後を 見よう。',[0,1,0],([w,l,d])=>w&&l&&d===2,
          '水と 日光が あると、葉が ふえて 大きく なったね。'],
        ['水だけ なくしたら？ 7日後を くらべよう。',[1,1,0],([w,l,d])=>!w&&l&&d===2,
          '水だけ 変えたから、水が ないと しおれると 分かったね。'],
        ['日光だけ なくしたら？ 7日後を 見よう。',[1,1,0],([w,l,d])=>w&&!l&&d===2,
          '葉は 光を 受けて 養分を つくるよ。光が ないと 元気に そだてないね。']
      ]},
    lamp:{name:'豆電球と 電池',gift:'公園の 街灯',icon:'💡',model:lamp,
      about:'電池の ＋と − から 線を 1本ずつ、豆電球の 横か 底に つなごう。',
      note:'画面の 中で ためそう。電池の 両はしを 線だけで つないだり、コンセントを 使ったり しないでね。',
      controls:[['− の 線','はずす','横','底'],['＋ の 線','はずす','横','底'],['スイッチ','ひらく','とじる']],
      goals:[
        ['− の 線を 横に、＋ の 線を 底に つないで、明かりを つけよう。',[0,0,1],([m],o)=>m===1&&o.lit,
          '電池・線・豆電球が 一つの 輪に なると 電気が 流れるよ。'],
        ['線は そのまま。スイッチで 明かりを 消そう。',[1,2,1],([m,p,c])=>m===1&&p===2&&!c,
          '一か所でも わっかが 切れると、電気が 流れなくなるよ。'],
        ['＋ と − の つなぎ方を 入れかえても つくかな？',[1,2,1],([m],o)=>m===2&&o.lit,
          'この 豆電球は 電流の 向きが かわっても 光ったね。']
      ]},
    shadow:{name:'太陽と かげ',gift:'花の 日時計',icon:'☀️',model:shadow,
      about:'ま上から 見た 庭だよ。まんなかに 高さ 1 m の ぼうを 立てたよ。',
      note:'北緯36度、春分ごろの 例。太陽が 真南に くる 時刻を 12時としたよ。太陽は 直接 見ないでね。',
      controls:[['時刻','8時','10時','12時','14時','16時']],
      goals:[
        ['朝 8時。東の 方から 光が さすと、かげは どっち？',[2],([t])=>t===0,'太陽と 反対の、西よりの 方に かげが のびたね。'],
        ['いちばん 短い かげを 見つけよう。',[0],([t])=>t===2,'太陽が 南の 空で いちばん 高くなると、かげは 北へ 短く のびるよ。'],
        ['朝 8時と 同じくらい 長くなる 午後を さがそう。',[1],([t])=>t===4,'夕方、太陽が 西の 方に かたむくと、東よりに 長い かげが できるよ。']
      ]},
    magnet:{name:'じしゃくの 力',gift:'じしゃくの 門',icon:'🧲',model:magnet,
      about:'左の じしゃくを 近づけよう。右の ものは 自由に すべるよ。',
      note:'N と S は じしゃくの 両はし（極）だよ。Nの反対はS、Sの反対はN。動きは 模式図だよ。',
      controls:[['右の もの','鉄','木','アルミ','N極','S極'],['きょり','近い','遠い'],['左の 先','N極','S極']],
      goals:[
        ['金属で、近づけても くっつかないものを 見つけよう。',[0,1,0],([w,f])=>w===2&&!f,
          '鉄は 引きつけられるけれど、アルミは くっつかないね。'],
        ['じしゃくを 2本 近づけて、引き合わせよう。',[3,0,0],([w,f],o)=>w>=3&&!f&&o.action==='pull',
          'ちがう 極どうしは 引き合うよ。'],
        ['じしゃくを 2本 近づけて、遠ざけ合おう。',[4,0,0],([,f],o)=>!f&&o.action==='push',
          '同じ 極どうしは しりぞけ合うよ。遠くすると 力が 弱まるね。']
      ]},
    lever:{name:'てこの ひみつ',gift:'森の シーソー',icon:'⚖️',model:lever,
      about:'おもりは どれも 同じ 重さ。支点（まんなか）からの めもりを かえてね。',
      note:'左右で「おもりの 数 × 支点からの めもり」を くらべよう。かたむきは 向きだけを 表すよ。',
      controls:[['左の 数','1こ','2こ','3こ'],['左の 位置','1','2','3','4'],['右の 数','1こ','2こ','3こ'],['右の 位置','1','2','3','4']],
      goals:[
        ['おもりを 左右に 1こずつ。右が 下がるように しよう。',[0,1,0,1],([a,,c],o)=>!a&&!c&&o.tilt>0,
          '同じ 重さなら、支点から 遠いほど かたむける はたらきが 大きいね。'],
        ['左に 2こ、右に 1こで つり合わせよう。',[1,0,0,0],([a,,c],o)=>a===1&&!c&&!o.tilt,
          '2倍の 重さと、2倍の きょり。かけ算の 答えが 同じだね。'],
        ['左に 3こ、右に 2こで つり合わせよう。',[2,0,1,0],([a,,c],o)=>a===2&&c===1&&!o.tilt,
          '左は 3 × 2、右は 2 × 3。どちらも 6 だね。']
      ]}
  };

  const ids=Object.keys(labs);
  const blank=()=>({runs:{},book:{}});
  const setup=(id,a)=>Array.isArray(a)&&a.length===labs[id].controls.length&&
    a.every((v,i)=>uint(v,labs[id].controls[i].length-2))&&
    !(id==='lamp'&&a[0]&&a[0]===a[1]);
  const passes=(id,i,a)=>!!labs[id].goals[i][2](a,labs[id].model(a));
  function valid(s){
    if(!keys(s,['runs','book','latest'])||!keys(s.runs,ids)||!keys(s.book,ids)||
       own(s,'latest')&&!own(s.runs,s.latest))return false;
    for(const [id,run] of Object.entries(s.runs)){
      if(!keys(run,['page','args'])||!uint(run.page,3)||!setup(id,run.args))return false;
    }
    for(const [id,entries] of Object.entries(s.book)){
      if(!keys(entries,['0','1','2'])||!Object.entries(entries).every(([n,a])=>setup(id,a)&&passes(id,n,a)))return false;
    }
    return true;
  }
  const progress=(s,id)=>Object.keys(s.book[id]||{}).length;
  const count=s=>ids.reduce((n,id)=>n+progress(s,id),0);
  const earned=s=>s?ids.filter(id=>progress(s,id)===3):[];
  function begin(s,id,page){
    if(!own(labs,id)||page!=null&&!uint(page,3))return;
    s.latest=id;
    if(page==null&&s.runs[id])return s.runs[id];
    page??=0;
    const args=s.book[id]?.[page]||labs[id].goals[page===3?0:page][1];
    return s.runs[id]={page,args:[...args]};
  }
  function set(s,i,v){
    const id=s.latest,r=s.runs[id];
    if(!r||!uint(i,r.args.length-1)||!uint(v,labs[id].controls[i].length-2))return false;
    // A contact takes a single wire. Move the old lead out of the way.
    if(id==='lamp'&&i<2&&v&&r.args[1-i]===v)r.args[1-i]=0;
    r.args[i]=v;return true;
  }
  function keep(s){
    const id=s.latest,r=s.runs[id];
    if(!r||r.page===3||!passes(id,r.page,r.args))return false;
    (s.book[id]??={})[r.page]=[...r.args];return true;
  }
  function next(s,id){
    const todo=labs[id].goals.findIndex((_,i)=>!s.book[id]?.[i]);
    return todo===-1?3:todo;
  }
  function report(s){
    const n=count(s);
    return n?'<p><b>理科の実験</b>　'+n+' / 15の発見<br>'+ids.filter(id=>progress(s,id))
      .map(id=>labs[id].name+' '+progress(s,id)+' / 3').join(' ・ ')+'</p>':'';
  }
  root.GardenScience={labs,ids,blank,valid,progress,count,earned,begin,set,keep,next};
  S.register({id:'science',tiles:[['science','ふしぎ 実験室','ためす ・ くらべる']],
    blank,valid,report,count,mount:ctx=>root.GardenScienceUI(ctx)});
})(globalThis);
