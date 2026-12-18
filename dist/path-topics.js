/* Original foundation set. All prompts, drawings and candidate answers are local. A topic has
   a worked example plus an indexed bank so unfinished questions survive reload. */
(function (root) {
  'use strict';
  const topics = {};
  const span = (n, f) => Array.from({length:n}, (_,i)=>f(i));
  const at = (a,i) => a[i%a.length];
  const row = (s) => '<div class="mb-row">'+s+'</div>';
  const words = (s) => '<div class="mb-text">'+s+'</div>';
  const draw = (content, label, w=300, h=138) =>
    '<svg role="img" aria-label="'+label+'" viewBox="0 0 '+w+' '+h+'">'+content+'</svg>';
  const txt = (x,y,s,size=15) => '<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="#244c41">'+s+'</text>';
  const line = (x,y,a,b,c='#22684c',w=2) =>
    '<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
  function dots(n, max=n, second=0) {
    if(max===0)return '<span class="mb-dots">0</span>';
    return '<span class="mb-dots" role="img" aria-label="'+n+'こ、あきは '+(max-n)+'こ">'+
      span(max,i=>'<i class="'+(i>=n?'empty':i>=n-second?'gold':'')+'"></i>').join('')+'</span>';
  }
  const qa=(text,art,answer,others,hint,voice='')=>{
    const choices=[...new Set([answer,...others].map(String))].slice(0,3);
    return {text,art,answer:String(answer),choices,hint,voice};
  };
  const number=(text,art,value,hint,step=1,suffix='')=>qa(text,art,value+suffix,
    [value-step,value+step,value+2*step].filter(n=>n>=0).map(n=>n+suffix),hint);
  const intro=(lead,art,after,why,action='どうなるかな？')=>({lead,art,after,why,action});
  function add(id,title,guide,size,make) {
    if(topics[id])throw Error('Duplicate lesson '+id);
    topics[id]={id,title,guide,size,make};
  }
  // First steps: sets, number relationships, and visible changes.
  add('count','ひとつずつ かぞえる',{...intro('いちごを さわってね。',row('🍓 🍓 🍓'),row('①　②　③'),'いち、に、さん。いちごは 3こ！','かぞえて みる ▶'),touch:[['🍓',3]]},20,i=>{
    const n=i%5+1,icon=at(['🍎','🌷','🐝','🍊'],Math.floor(i/5));
    return {...number('いくつ あるかな？',row(icon.repeat(n)),n,'えを ひとつずつ さわってね。さいごの すうじは なにかな？'),touch:[[icon,n]]};
  });
  add('more','かずくらべ',intro('いちごと はっぱを ひとつずつ くみに しよう。',row('🍓🍓🍓')+row('🍀🍀'),row('🍓🍀　🍓🍀　🍓'),'いちごが ひとつ あまったから、いちごが おおいね。','くみに する'),25,i=>{
    const a=i%5+1,b=1+(a+Math.floor(i/5))%5;
    return {...qa('どちらが おおい？',row('🍎'.repeat(a))+row('🍋'.repeat(b)),a===b?'おなじ':a>b?'🍎':'🍋',['🍋','🍎','おなじ'],'えを さわって かぞえよう。かずが いっしょなら「おなじ」。'),touch:[['🍎',a],['🍋',b]]};
  });
  add('order','つぎの かず',intro('かいだんを ひとつ のぼるよ。',row('1　2　3　？'),row('1　2　3　4'),'ひとつ ふえると つぎの かずだよ。'),8,i=>
    number('つぎは いくつ？',row((i+1)+'　'+(i+2)+'　？'),i+3,'ひとつだけ おおきい かずだよ。'));
  for(const total of [5,10])add('fill'+total,total+'を つくろう',
    intro('あと いくつで '+total+'こに なるかな？',dots(total-2,total),dots(total,total,2),'あいていた ところは 2つ。'+(total-2)+'と 2で '+total+'だよ。','あきを うめる'),
    total*2,i=>{
      const n=i%total;
      return number('あと いくつで '+total+'こ？',i<total?dots(n,total):row(n+' ＋ □ ＝ '+total),total-n,'あきを かぞえるか、'+n+'から '+total+'まで かぞえよう。');
    });
  for(const minus of [false,true])add(minus?'take':'join',minus?'のこりは いくつ':'あわせて いくつ',
    minus?intro('4このうち 1こ あげるよ。',dots(4),dots(3,4),'4こから 1こ とると 3こ。','ひとつ わたす'):
      intro('2こと 1こを あつめるよ。',dots(2)+' ＋ '+dots(1),dots(3,3,1),'いっしょに かぞえると 3こ。','あわせる'),14,i=>{
      const [n,k]=[[2,1],[2,2],[3,1],[3,2],[3,3],[4,1],[4,2],[4,3],[4,4],[5,1],[5,2],[5,3],[5,4],[5,5]][i];
      return minus?number(k+'こ あげたら のこりは？',dots(n),n-k,'ゆびで '+k+'こ かくそう。'):
        number('あわせて いくつ？',dots(n-k)+' ＋ '+dots(k),n,'みぎの ぶんも つづけて かぞえよう。');
    });
  add('pattern','くりかえし',intro('どこで くりかえすかな？',row('🍓🍀🍓🍀❔'),row('🍓🍀　🍓🍀　🍓'),'いちご、はっぱ。つぎの くみは いちごから。','くみに わける'),12,i=>{
    const set=at([['🌸','🍀'],['🐱','🐶'],['🍎','🍊']],i),p=i<6?set:[set[0],...set],n=2*p.length+Math.floor(i/3)%2;
    return qa('つぎは どっち？',row(span(n,j=>at(p,j)).join('')+'❔'),at(p,n),set,'はじめの '+p.length+'こに もどって みよう。');
  });

  // Place value and measurement.
  add('carry','10を こえて たす',intro('7 ＋ 5。まず 7の あきを うめよう。',dots(7,10)+' ＋ '+dots(5),dots(10,10,3)+' ＋ '+dots(2),'5を 3と 2に わけたよ。7と 3で 10。10と 2で 12！','3こ うつす'),24,i=>{
    const a=9-i%5,b=11-a+Math.floor(i/5);
    return number('あわせて いくつ？',row(a+' ＋ '+b),a+b,'まず '+(10-a)+'こを うつして 10に。のこりを たそう。');
  });
  add('borrow','10から ひく',intro('13 − 6。10と 3に わけよう。',dots(10)+' ＋ '+dots(3),dots(4,10)+' ＋ '+dots(3),'10から 6を ひくと 4。のこした 3を たして 7。','10から 6こ とる'),24,i=>{
    const a=10+i%6,b=6+Math.floor(i/6);
    return number('ひくと いくつ？',row(a+' − '+b),a-b,'10から '+b+'を ひいて、'+(a-10)+'を たそう。');
  });
  add('tens','じゅうの くらい',intro('34 − 18。4から 8は ひけるかな？',row('30 ＋ 4'),row('20 ＋ 14'),'10を ひとつ くずすと 14 − 8 ＝ 6。20 − 10 ＝ 10。あわせて 16。','10を くずす'),30,i=>{
    const a=32+10*(i%5)+Math.floor(i/5),b=18+(i%2);
    return qa('ひきざんを しよう。',row(a+' − '+b),a-b,[a-b+10,a-b-10],'10を ひとつ かりたら、じゅうの くらいを 1へらそう。');
  });
  add('groups','かけざんの いみ',intro('2こずつ 3さら あるよ。',row('🍓🍓　🍓🍓　🍓🍓'),row('2 ＋ 2 ＋ 2'),'ひとさらの かず × さらの かず。2 × 3 ＝ 6だね。','たしざんに する'),16,i=>{
    const a=i%4+2,b=Math.floor(i/4)+2;
    return number(a+'こずつ '+b+'さら。ぜんぶで？',span(b,()=>dots(a)).join(' '),a*b,a+'を '+b+'かい たそう。',a);
  });
  add('table','くくの くふう',intro('4 × 6を 4 × 5から つくろう。',row('4 × 5 ＝ 20'),row('20 ＋ 4 ＝ 24'),'ひとくみ ふえると、4だけ ふえるよ。','ひとくみ ふやす'),48,i=>{
    const a=2+i%8,b=4+Math.floor(i/8);
    return number('いくつに なるかな？',row(a+' × '+b),a*b,a+' × '+(b-1)+' は '+(a*(b-1))+'。もう '+a+' たそう。',a);
  });
  function clock(h,m){
    function hand(v,l,w,c){return line(150,68,150+l*Math.sin(v),68-l*Math.cos(v),c,w)}
    return draw('<circle cx="150" cy="68" r="65" fill="#fff" stroke="#8eaf8a" stroke-width="2"/>'+
      span(12,j=>txt(150+53*Math.sin(j*Math.PI/6),73-53*Math.cos(j*Math.PI/6),j||12,13)).join('')+
      hand((h+m/60)*Math.PI/6,29,6,'#205a45')+hand(m*Math.PI/30,44,3,'#ac5428'),'ながい はりは '+(m/5||12)+'、みじかい はりは '+h+'じの ところから すすむ');
  }
  add('clock','とけいの はり',intro('ながい はりが 3の ときは？',clock(2,15),row('5 → 10 → 15'),'ひとめもりの 5ふんを 3つ。2じ 15ふんだね。','5ふんずつ かぞえる'),36,i=>{
    const h=i%12+1,m=at([15,30,45],(i+Math.floor(i/12))%3);
    return qa('なんじ なんぷん？',clock(h,m),h+'じ'+m+'ふん',[(h%12+1)+'じ'+m+'ふん',h+'じ'+(m===15?45:15)+'ふん'],'ながい はりは 5ふんずつ。みじかい はりが すぎた すうじも みよう。');
  });
  add('length','ながさと ものさし',intro('2から 7までの ながさは？',row('2 → 7 cm'),row('7 − 2 ＝ 5'),'はしの めもりから はじまりを ひくよ。','ちがいを もとめる'),24,i=>{
    const a=1+i%4,b=a+2+Math.floor(i/4);
    return number('リボンの ながさは？',draw(line(18,76,282,76)+span(12,j=>line(18+24*j,70,18+24*j,89)+txt(18+24*j,108,j)).join('')+
      line(18+24*a,52,18+24*b,52,'#d16d3a',9),'1めもり 1cm、'+a+'から '+b+'まで'),b-a,'おわりから はじまりを ひこう。',1,'cm');
  });
  add('water','かさを はかる',intro('1Lは なんdLかな？',dots(10),row('1 L ＝ 10 dL'),'1デシリットルを 10ぱいで 1リットル。','たんいを かえる'),24,i=>{
    const a=1+i%4,b=Math.floor(i/4)+1;
    return number('あわせて なんdL？',row(a+' L と '+b+' dL'),10*a+b,'1Lごとに 10dL。さいごに '+b+'dLを たすよ。',1,'dL');
  });

  function grid(h,w) {
    const u=Math.min(32,230/w,113/h),x=(300-w*u)/2;
    return draw(span(h,i=>span(w,j=>'<rect x="'+(x+j*u)+'" y="'+(12+i*u)+'" width="'+u+'" height="'+u+'" stroke="#285e4b" fill="'+(i%2?'#fff1b0':'#a4deb2')+'"/>').join('')).join(''),h+'行、'+w+'列の方眼');
  }
  add('area','花だんの面積',intro('1辺1cmの正方形が、何個あるかな？',grid(3,4),row('3 × 4 ＝ 12 cm²'),'1列に3個。それが4列。長方形の面積は、たて × 横。','列ごとに数える'),30,i=>{
    const h=i%5+2,w=3+Math.floor(i/5),a=h*w;
    return qa('1マスは 1cm²。面積は？',grid(h,w),a+' cm²',[2*(h+w),a+h,a-h].map(n=>n+' cm²'),'まわりの長さとはちがうよ。たてと横のマスの数をかけよう。');
  });
  function angle(a){
    const rad=a*Math.PI/180,point=r=>[150+r*Math.cos(rad),119-r*Math.sin(rad)];
    return draw('<path d="M150 119L194 119 A44 44 0 0 0 '+point(44).join(' ')+' Z" fill="#ffcf76"/>'+
      span(13,j=>line(150+88*Math.cos(j*Math.PI/12),119-88*Math.sin(j*Math.PI/12),150+96*Math.cos(j*Math.PI/12),119-96*Math.sin(j*Math.PI/12),'#859887')).join('')+
      [0,45,90,135,180].map(n=>txt(150+110*Math.cos(n*Math.PI/180),124-110*Math.sin(n*Math.PI/180),n+'°',13)).join('')+
      line(150,119,246,119,'#25664c',4)+line(150,119,...point(96),'#25664c',4),'右の0度から反時計回りに'+a/15+'目盛り');
  }
  add('angle','角の大きさ',intro('右の0°からどれだけ開いた？',angle(90),angle(45),'直角は90°。半分にすると45°。辺の長さには関係ないよ。','半分にする'),12,i=>{
    const a=15*(i+1);
    return qa('1目盛りは15°。色のついた角は？',angle(a),a+'°',[180-a,a-15,a+15,a-30].filter(n=>n>=0&&n<=180).map(n=>n+'°'),'右の0°から数えよう。真上が90°だよ。');
  });
  function graph(v){
    return draw(span(6,j=>line(38,112-18*j,274,112-18*j,'#bfd1bb',1)+txt(19,117-18*j,2*j,12)).join('')+
      v.map((n,i)=>(i?line(60*i-5,112-9*v[i-1],55+60*i,112-9*n):'')+
      '<circle cx="'+(55+60*i)+'" cy="'+(112-9*n)+'" r="4" fill="#cb592d"/>'+txt(55+60*i,132,(i+1)+'日',12)).join(''),
      '折れ線グラフ。1日から順に'+v.join('、')+'cm');
  }
  add('line','折れ線グラフ',intro('芽の高さを記録したよ。2日から3日の変化は？',graph([2,4,8,8]),row('8 − 4 ＝ 4 cm'),'点の高さを2つ読んで、あとから前をひくよ。','のびを調べる'),24,i=>{
    const a=i%3+1,b=Math.floor(i/3)%4+1,j=Math.floor(i/12)*2,
      v=j?[a,a+1,a+3,a+b+3]:[a,a+b,a+b+2,a+b+3];
    return number('芽の高さ（cm）。'+(j+1)+'日から'+(j+2)+'日に何cmのびた？',graph(v),v[j+1]-v[j],'たての1目盛りは2cm。2つの点の高さの差をとろう。',1,'cm');
  });
  // One outlined group per vehicle or bag. The loose objects are deliberately
  // outside the outlines: the learner decides whether another group is needed.
  function groupsOf(n,each){
    const whole=Math.floor(n/each),left=n%each;
    const group=(size,loose)=>'<span class="mb-group'+(loose?' loose':'')+'">'+span(size,()=>'<i></i>').join('')+'</span>';
    return '<div class="mb-groups" role="img" aria-label="'+each+'個ずつのまとまりが'+whole+'つ、残りが'+left+'個">'+
      span(whole,()=>group(each,false)).join('')+group(left,true)+'</div>';
  }
  add('remainder','あまりの使い道',intro('13人が、4人乗りの車に乗るよ。',row('13 ÷ 4 ＝ 3 あまり 1'),row('🚙🚙🚙 ＋ 🚙'),'3台では1人が乗れないね。全員乗るには4台だよ。','あまった1人も乗せる'),24,i=>{
    const a=3+i%3,k=2+Math.floor(i/3)%4,n=k*a+1+i%2,all=i<12;
    const hint=all?'わくの外の人も乗せるには、あと何台いるかな？':'あめがいっぱいの袋だけを数えよう。';
    return {...number(all?n+'人を'+a+'人乗りの車で一度に運ぶよ。最低何台？':n+'個のあめを'+a+'個ずつ袋へ。いっぱいの袋は何袋？',
      row(all?'🚙　'+a+'人ずつ':'🍬　'+a+'個ずつ'),all?k+1:k,hint,1,all?'台':'袋'),
      hintArt:groupsOf(n,a),solution:n+' ÷ '+a+' ＝ '+k+' あまり '+(n%a),
      why:all?'全員が乗るから、もう1台。':'いっぱいの袋だけだから、あまりは数えないよ。'};
  });
  add('decimal','小数のくらべ方',intro('1.8と1.35。どちらが大きい？',row('1.8　　1.35'),row('1.80 ＞ 1.35'),'位をそろえて、左からくらべよう。小数第一位は8と3。','位をそろえる'),24,i=>{
    const n=i%4+1,k=Math.floor(i/4),a=n+'.'+(4+k%3),b=n+'.'+[38,51,59,48,49,62][k];
    const options=[a,b,n+'.0'+(i%4+6)];
    return qa('いちばん大きい数は？',row('🔍'),Number(a)>Number(b)?a:b,options,'右に0をつけて位をそろえ、左から順番にくらべよう。');
  });
  add('fraction','同じ分母のたし算',intro('同じ大きさの紙の5分の1と5分の2。',dots(1,5)+' ＋ '+dots(2,5),dots(3,5,2),'5等分のひと切れが3個。分母はそのままで、答えは 3/5。','合わせる'),24,i=>{
    const d=6+i%5,a=1+Math.floor(i/5)%2,b=1+Math.floor(i/5)%3;
    return qa('合わせるといくつ？',row(a+'/'+d+' ＋ '+b+'/'+d),(a+b)+'/'+d,[(a+b)+'/'+(2*d),(a+b-1)+'/'+d],'1/'+d+' がいくつあるかな？ 分子をたそう。');
  });
  add('ops','式の計算の順番',intro('6 ＋ 2 × 3。先に計算するのは？',row('6 ＋ 2 × 3'),row('6 ＋ 6 ＝ 12'),'かっこが最初。次にかけ算・わり算、最後にたし算・ひき算。','かけ算を先にする'),32,i=>{
    const a=2+i%4,b=2+Math.floor(i/4)%4,c=2+i%3,k=i%2;
    return qa('式の答えは？',row((k?'('+a+' ＋ '+b+')':a+' ＋ '+b)+' × '+c),k?(a+b)*c:a+b*c,[k?a+b*c:(a+b)*c,a+b+c,a+b*c+1],k?'かっこの中から計算しよう。':'かけ算を先にしよう。');
  });
  add('divide','わり算の見当',intro('84 ÷ 21。何倍で84かな？',row('80 ÷ 20 ＝ 4'),row('21 × 4 ＝ 84'),'近い数で見当をつけて、かけ算で確かめるよ。','確かめる'),28,i=>{
    const b=at([11,12,13,21,22,23,31],i),a=2+Math.floor(i/7);
    return number('商はいくつ？',row(b*a+' ÷ '+b),a,b+'を何倍すると '+b*a+' になるかな？');
  });

  // Choose by meaning. Options always move together with their source example.
  function bank(id,title,guide,rows,build){
    add(id,title,guide,rows.length,i=>build(rows[i],i,rows));
  }
  const picture=[['🐱','ねこ'],['🐸','かえる'],['🐘','ぞう'],['🍓','いちご'],['🍌','ばなな'],['🦊','きつね'],['🦀','かに'],['🐟','さかな'],['🐢','かめ'],['🍉','すいか'],['🍑','もも'],['🐿️','りす'],['🐻','くま'],['👟','くつ'],['🐎','うま'],['🍙','おにぎり']];
  function others(all,i,f){
    return [...new Set(span(all.length-1,j=>f(at(all,i+j+1))))].filter(s=>s!==f(all[i]));
  }
  for(const [id,title,lead,example,end,f] of [
    ['word','えと ことば','えに あう なまえは？','🐶','いぬ',p=>p[1]],
    ['head','はじめの おと','いぬの はじめは？','い・ぬ','い',p=>p[1][0]],
    ['tail','さいごの おと','いぬの さいごは？','い・ぬ','ぬ',p=>p[1].at(-1)],
    ['sounds','おとの かず','いぬを ゆっくり いうよ。','い・ぬ','2',p=>String(p[1].length)]
  ])bank(id,title,intro(lead,row(example),row(end),'ゆっくり こえに だして みよう。','たしかめる'),picture,(p,i,all)=>
    qa(({word:'なまえは どれ？',head:'はじめの おとは？',tail:'さいごの おとは？',sounds:'おとは いくつ？'})[id],row(p[0])+(id==='word'?'':row(p[1])),f(p),others(all,i,f),'ひとつずつ ゆびで さして よもう。'));
  const actions=[['うさぎが','ぴょんと','はねる'],['ねこが','ぐっすり','ねむる'],['ふねが','ゆっくり','すすむ'],['かぜが','つよく','ふく'],['こどもが','げんきに','わらう'],['とりが','たかく','とぶ'],['はなが','きれいに','さく'],['いぬが','はやく','はしる'],['あめが','ざあざあ','ふる'],['ほしが','きらきら','ひかる'],['ゆきが','しずかに','つもる'],['さかなが','すいすい','およぐ']];
  for(const [id,title,j,ask,hint] of [
    ['who','だれが・なにが',0,'だれが・なにが に あたるのは？','「が」の ついた ことばを さがそう。'],
    ['verb','どうする',2,'どうする に あたるのは？','ぶんの おわりの うごきに ちゅうもく。'],
    ['how','くわしく する ことば',1,'ようすを くわしく するのは？','どんなふうに うごいているかな？']
  ])bank(id,title,intro(ask,words('りすが　すばやく　のぼる。'),row(['りすが','すばやく','のぼる'][j]),hint,'ことばを みつける'),actions,a=>qa(ask,words(a.join('　')+'。'),a[j],a,hint));
  function tri(id,title,guide,rows,ask,hint){
    bank(id,title,guide,rows,([prompt,a,b,c,why])=>qa(ask,words(prompt),a,[b,c],why||hint));
  }
  const kana=[
    ['ぼうし□ かぶる。','を','へ','が'],['がっこう□ むかう。','へ','を','が'],['ぼく□ げんきです。','は','へ','を'],['おみず□ くむ。','を','が','へ'],['ほん□ よむ。','を','へ','が'],['やま□ むかう。','へ','が','を'],['わたし□ ねこです。','は','へ','を'],['みず□ のむ。','を','へ','が'],['はな□ うえる。','を','へ','が'],['えき□ むかう。','へ','が','を'],['きょう□ はれです。','は','へ','を'],['おにぎり□ たべる。','を','へ','が']
  ];
  tri('particles','は・へ・を',intro('「え」と きこえるけど？',row('うみ □ いく'),row('うみ へ いく'),'いく さきを あらわす ときは「へ」。'),kana,'□に はいるのは？','いく さきには「へ」、なにを するかの「なに」には「を」だよ。');
  const pairs=[['いぬ','イヌ'],['りす','リス'],['ねこ','ネコ'],['みかん','ミカン'],['かめ','カメ'],['はな','ハナ'],['くるま','クルマ'],['とり','トリ'],['ばなな','バナナ'],['たこ','タコ'],['ふね','フネ'],['あひる','アヒル']];
  bank('kata','カタカナ',intro('おなじ おとを さがそう。',row('うさぎ'),row('ウサギ'),'ウ、サ、ギ。おなじ おとが ならんだね。'),pairs,(p,i,a)=>qa('カタカナで かくと？',row(p[0]),p[1],others(a,i,x=>x[1]),'さいしょの おとと さいごの おとを みよう。'));
  const antonyms=[['おおきい','ちいさい'],['ながい','みじかい'],['たかい','ひくい'],['あつい（きおん）','さむい'],['おもい','かるい'],['あかるい','くらい'],['あたらしい','ふるい'],['はやい','おそい'],['とおい','ちかい'],['おおい','すくない'],['ひろい','せまい'],['ふとい','ほそい']];
  bank('opposite','はんたいの ことば',intro('みぎの はんたいは？',row('みぎ →'),row('← ひだり'),'はんたいの ようすを おもいうかべよう。'),antonyms,(p,i,a)=>qa('はんたいの ことばは？',row(p[0]),p[1],others(a,i,x=>x[1]),'くらべる ふたつを おもいうかべよう。'));
  for(const [id,title,ex,exReading,rows] of [
    ['kanji','かんじの よみ','川','かわ','山 やま,虫 むし,口 くち,花 はな,雨 あめ,足 あし,犬 いぬ,空 そら,竹 たけ,林 はやし,耳 みみ,車 くるま,石 いし,森 もり,糸 いと,貝 かい'],
    ['compounds','熟語の読み','空港','くうこう','道路 どうろ,開店 かいてん,地方 ちほう,配達 はいたつ,農業 のうぎょう,鉄道 てつどう,温度 おんど,観察 かんさつ,植物 しょくぶつ,写真 しゃしん,研究 けんきゅう,健康 けんこう,自然 しぜん,選手 せんしゅ,教室 きょうしつ,旅行 りょこう']
  ])bank(id,title,intro('なんと よむかな？',row(ex),row(exReading),'かたちと おとを あわせて おぼえよう。','よみを みる'),rows.split(',').map(x=>x.split(' ')),(p,i,a)=>qa('よみかたは？',row(p[0]),p[1],others(a,i,x=>x[1]),'ことばの いみも おもいうかべよう。'));

  const stories=[
    ['あめが ふったので、かさを さした。','あめが ふった','かぜが ふいた','ゆきが つもった','かさを さした'],
    ['はらっぱで はしったら あつくなったので、うわぎを ぬいだ。','あつくなった','つかれた','あめが ふった','うわぎを ぬいだ'],
    ['はなが しおれたので、みずを やった。','はなが しおれた','はなが さいた','たねを かった','みずを やった'],
    ['へやが くらいので、あかりを つけた。','へやが くらい','まどが あいた','そとが あかるい','あかりを つけた'],
    ['ねこが ねているので、しずかに あるいた。','ねこが ねている','いぬが はしった','おとが した','しずかに あるいた'],
    ['かぜが つよいので、ぼうしを おさえた。','かぜが つよい','みちが せまい','ひとが おおい','ぼうしを おさえた'],
    ['ゆきが つもったので、そりを だした。','ゆきが つもった','ほしが でた','はるが きた','そりを だした'],
    ['まどが よごれたので、ぬのを もってきた。','まどが よごれた','みずが ない','ぬのが かわいた','ぬのを もってきた'],
    ['みちが こおったので、ゆっくり あるいた。','みちが こおった','はなが さいた','にもつが おもい','ゆっくり あるいた'],
    ['あしたは えんそくなので、はやく ねた。','あしたは えんそく','きょうは おやすみ','あしたは あめ','はやく ねた'],
    ['ほんを よみたいので、としょかんへ いった。','ほんを よみたい','おなかが すいた','はしりたい','としょかんへ いった'],
    ['のどが かわいたので、むぎちゃを のんだ。','のどが かわいた','おちゃが あつい','ねむくなった','むぎちゃを のんだ']
  ];
  bank('reason','わけを さがす',intro('どうして てぶくろを したの？',words('さむいので、てぶくろを した。'),row('さむい から'),'「ので」の まえに わけが あるよ。'),stories,
    ([p,a,b,c,act])=>qa(act+'のは なぜ？',words(p),a,[b,c],'「ので」の まえを よもう。'));
  const joiners=[
    ['雨がやんだ。□、公園へ出かけた。',0],['晴れている。□、風が強くて外では遊べない。',1],['川には魚がいる。□、カニもいる。',2],['おなかがすいた。□、パンを買った。',0],['長い間練習した。□、試合には負けた。',1],['花だんに赤い花がさいた。□、白い花もさいた。',2],['道が工事中だ。□、遠回りした。',0],['夏になった。□、山の上にはまだ雪がある。',1],['この町には美術館がある。□、大きな図書館もある。',2],['日がくれた。□、明かりをつけた。',0],['重そうに見えた。□、持つと軽かった。',1],['本を二冊入れた。□、ノートも入れた。',2]
  ];
  bank('link','文をつなぐ',intro('前と後の関係は？',words('寒い。□、上着を着た。'),row('だから'),'理由と結果は「だから」。予想と反対なら「しかし」、つけ足しは「また」。'),joiners,
    ([p,k])=>qa('□にいちばん合う言葉は？',words(p),['だから','しかし','また'][k],['だから','しかし','また'],'理由と結果？ 予想と反対？ つけ足し？'));
  const dictionary=['あさ','いけ','うた','うみ','えき','おと','かい','かお','かき','かさ','かに','きく','くも','そら','はな','ひる'];
  bank('dictionary','辞書の順番',intro('同じ「か」から始まるよ。',row('かさ　かお'),row('かお → かさ'),'一文字目が同じなら、二文字目を五十音順でくらべよう。'),dictionary.slice(0,-2),(_,i)=>
    qa('辞書で最初に出てくるのは？',row('📖'),dictionary[i],dictionary.slice(i+1,i+3),'あいうえお順に、一文字ずつくらべよう。'));
  const notes=[
    ['図書室','月','水','9','10','本の返却','お話会'],['運動場','火','木','8','11','朝の体操','リレー'],['音楽室','木','金','10','13','合唱','楽器練習'],
    ['公園','土','日','9','14','虫さがし','花の観察'],['調理室','月','金','11','15','パン作り','おかし作り'],['体育館','火','水','10','12','なわとび','ダンス'],
    ['科学館','水','土','13','16','星の話','風の実験'],['教室','木','金','9','14','読書会','発表会']
  ];
  add('notice','お知らせを読む',intro('工作は何時から？',words('土曜の教室　9時 読書 ／ 10時 工作'),row('10時'),'まず活動名を見つけ、同じ行にある時刻を読もう。'),16,i=>{
    const [place,d,e,a,b,x,y]=at(notes,i),k=i>=8;
    return qa((k?y:x)+'はいつ？',words(place+'の予定<br>'+d+'曜 '+a+'時　'+x+'<br>'+e+'曜 '+b+'時　'+y),
      (k?e:d)+'曜 '+(k?b:a)+'時',[d+'曜 '+b+'時',e+'曜 '+a+'時'],'活動名を見つけてから、曜日と時刻の両方を見よう。');
  });
  const evidence=[
    ['遠足が中止になった。りくはため息をつき、おやつをかばんから出した。','残念','楽しみ','安心','ため息'],
    ['苗に小さな葉が出た。まいはにっこりして家の中へ知らせに走った。','うれしい','さびしい','こわい','にっこり'],
    ['初めての発表だ。手のひらにあせがにじみ、声がふるえた。','きんちょう','たいくつ','満足','声がふるえた'],
    ['道にまよった。家の明かりを見つけると、ほっとして足の力がぬけた。','安心','いかり','くやしさ','ほっとして'],
    ['友達の引っこしの日。車が見えなくなっても、なみだをふきながら手をふった。','さびしい','おもしろい','おこっている','なみだをふきながら'],
    ['目の前で記録をぬかれた。あと一歩だったのに、とくちびるをかんだ。','くやしい','安心','たいくつ','あと一歩だったのに'],
    ['誕生日の前の夜。明日が早く来ないかなと、何度も時計を見た。','待ち遠しい','おこっている','残念','明日が早く来ないかな'],
    ['弟が帰らない。母はまゆをよせ、何度も外をのぞいた。','心配','満足','うれしい','何度も外をのぞいた'],
    ['プレゼントの箱を開けた。思いがけない品に目を丸くして、声を上げた。','おどろき','たいくつ','いかり','目を丸くして'],
    ['大切な絵をやぶられた。顔が熱くなり、「ひどいよ！」とどなった。','いかり','満足','安心','どなった'],
    ['暗い部屋で急に物音がした。ぼくは布団にもぐって息をひそめた。','こわい','うれしい','くやしい','布団にもぐって'],
    ['長い道のりを歩き切った。最後までできた、と胸をはり、笑顔で手を上げた。','満足','不安','いかり','胸をはり']
  ];
  bank('feeling','気持ちと手がかり',intro('声に出さない気持ちを読もう。',words('なくしたかぎが見つかった。肩の力がぬけた。'),row('ほっとした'),'肩の力がぬける様子と、見つかった出来事を合わせて考えるよ。'),evidence,
    ([s,a,b,c,k])=>qa('人物の気持ちに近いのは？',words(s),a,[b,c],'「'+k+'」のところに注目しよう。'));

  const english=[
    ['animals','どうぶつ','cat 🐱,dog 🐶,rabbit 🐰,fish 🐟,bird 🐦,bear 🐻,monkey 🐵,lion 🦁,tiger 🐯,elephant 🐘,frog 🐸,pig 🐷'],
    ['food','たべもの','apple 🍎,banana 🍌,bread 🍞,egg 🥚,milk 🥛,rice 🍚,carrot 🥕,orange 🍊,peach 🍑,tomato 🍅,cheese 🧀,strawberry 🍓'],
    ['things','みのまわり','book 📕,chair 🪑,ball ⚽,pen 🖊️,clock 🕰️,bag 🎒,bus 🚌,car 🚙,train 🚃,pencil ✏️,hat 👒,bike 🚲'],
    ['colors','いろ','red 🔴,green 🟢,blue 🔵,orange 🟠,yellow 🟡,purple 🟣,brown 🟤,black ⚫,white ⚪']
  ];
  for(const [id,name,list] of english){
    const rows=list.split(',').map(s=>s.split(' '));
    bank(id,name+'の えいご',intro('えと えいごを つなげよう。',row(rows[0][1]),row(rows[0][0]),'えと つづりを いっしょに おぼえよう。','えいごを みる'),rows,
      (p,i,a)=>qa('ぴったりの えは？',row(p[0]),p[1],others(a,i,x=>x[1]),p[0]+' は '+p[1]+' だよ。',p[0]));
  }
  const mixes=[['like','すきなもの','I like ',0],['have','もっているもの','I have a ',2],['see','みえるもの','I see a ',0],['want','ほしいもの','I want a ',2]];
  for(const [id,title,base,idx] of mixes){
    const rows=english[idx][2].split(',').map(s=>s.split(' '));
    function phrase(word){
      if(id==='like')return base+word+(word==='fish'?'':'s')+'.';
      return base.replace(/a $/,/^[aeiou]/.test(word)?'an ':'a ')+word+'.';
    }
    bank(id,title+'を つたえる',intro('どんな いみかな？',row(phrase(rows[0][0])),row(rows[0][1]),base.trim()+' … は「'+({like:'…がすき',have:'…をもっている',see:'…がみえる',want:'…がほしい'})[id]+'」だよ。'),rows,
      (p,i,a)=>qa(title+'は どれ？',row(phrase(p[0])),p[1],others(a,i,x=>x[1]),'さいごの '+p[0]+' は '+p[1]+' だよ。',phrase(p[0])));
  }
  const talks=[
    ['How are you?','I’m fine.','It’s red.','I like cats.','元気かどうかを聞いているよ。'],['What’s your name?','I’m Sam.','It’s sunny.','It’s a book.','名前を聞いているよ。'],
    ['What color do you like?','I like blue.','I’m nine.','I’m Sam.','好きな色を聞いているよ。'],['How many dogs?','Three.','I like it.','It’s hot.','何匹かを聞いているよ。'],
    ['How’s the weather?','It’s rainy.','I’m fine.','I’m ten.','天気のことだよ。'],['What time is it?','It’s two.','I’m Mia.','It’s a cat.','時刻を聞いているよ。'],
    ['Where’s the ball?','On the desk.','It’s a pencil.','It’s cold.','場所を聞いているよ。'],['How old are you?','I’m eight.','It’s sunny.','It’s pink.','年齢を聞いているよ。'],
    ['Can you swim?','Yes, I can.','Yes, I do.','I’m Ken.','できるかどうかだね。'],['Do you like music?','Yes, I do.','Yes, I can.','It’s Friday.','好きかどうかだね。'],
    ['What day is it today?','It’s Monday.','I’m fine.','It’s a pen.','曜日を答えるよ。'],['What’s this?','It’s a pear.','I’m ten.','I like it.','物の名前を聞いているよ。']
  ];
  bank('talk','会話の返事',intro('どんな返事が合う？',row('How old are you?'),row('I’m nine.'),'How old は年齢を聞く言葉だよ。'),talks,
    ([p,a,b,c,h])=>qa('合う返事を選ぼう。',row(p),a,[b,c],h,p));

  const roman='すし sushi,やま yama,にわ niwa,ねこ neko,つき tsuki,ほし hoshi,いぬ inu,いけ ike,うみ umi,かわ kawa,そら sora,はな hana,とり tori,かさ kasa'.split(',').map(p=>p.split(' '));
  bank('roman','ローマ字',intro('ローマ字で書くと？',row('く ま'),row('ku ma'),'音のまとまりを順につないで kuma だよ。'),roman,(p,i,a)=>qa('何と読むかな？',row(p[1]),p[0],others(a,i,x=>x[0]),'母音 a i u e o を手がかりにしよう。'));

  // Local investigations and maps. Draw the source of the answer, never a stock photo.
  const dirs=['北','東','南','西'];
  function compass(s){
    return draw(line(150,25,150,115)+line(98,68,202,68)+
      [[150,16],[218,73],[150,133],[82,73]].map(([x,y],j)=>txt(x,y,dirs[j])).join('')+
      (s===undefined?'':txt(...[[150,42],[184,73],[150,106],[116,73]][s],'☀',25))+
      '<circle cx="150" cy="68" r="5" fill="#f87757"/>','上が北の方位図'+(s===undefined?'':'、太陽は'+dirs[s]));
  }
  add('shadow','太陽とかげ',intro('朝、太陽が東に見えるとき、かげは？',compass(1),row('西 ← 棒 ← ☀'),'かげは太陽の反対側。実際の観察でも太陽は直接見ないよ。','かげを予想する'),12,i=>{
    const d=at([1,2,3],i),flip=Math.floor(i/3)%2,ask=i>=6;
    return qa(ask?(flip?'ランプを棒の'+dirs[d]+'に置いたよ。かげの向きは？':'ランプで'+dirs[(d+2)%4]+'にかげができたよ。ランプは棒のどちら側？'):
      (flip?'かげが'+dirs[(d+2)%4]+'にのびたよ。太陽は？':'棒のかげがのびるのは？'),
      ask||flip?compass():compass(d),dirs[(d+(Boolean(flip)===ask?2:0))%4],dirs,'棒をはさんで、光が来る側とかげは反対だよ。');
  });
  const materials=[['鉄のくぎ',1,1],['アルミはく',1,0],['銅線の金属の部分',1,0],['プラスチックの定規',0,0],['かわいた木の板',0,0],['ガラスの板',0,0],['鉄のクリップ',1,1],['ゴムの消しゴム',0,0],['鉄の板',1,1],['アルミの板',1,0],['かわいた紙',0,0],['鉄のねじ',1,1]];
  for(const magnet of [0,1]){
    const rule=magnet?'鉄は磁石につくよ。アルミや銅はつかないよ。':'身近な金属は電気を通すよ。表面のぬりやよごれを取って考えよう。';
    bank(magnet?'magnet':'lamp',magnet?'磁石につくもの':'豆電球と回路',intro(magnet?'アルミと鉄に磁石を近づけるよ。':'回路の切れ目を銅線でつなぐと？',row(magnet?'🧲　鉄　アルミ':'🔋　　💡'),row(magnet?'🧲 鉄':'💡 点灯！'),rule,magnet?'近づける':'つなぐ'),materials,p=>{
      const yes=magnet?'つく':'つく（点灯）',no=magnet?'つかない':'つかない（消灯）';
      return qa(magnet?'磁石につくかな？':'豆電球と電池の回路。すき間をこれでつなぐと？',row(p[0]),p[1+magnet]?yes:no,[yes,no],rule);
    });
  }
  const bugs=[['アゲハチョウ',1],['アリ',1],['クモ',0],['ダンゴムシ',0],['カブトムシ',1],['テントウムシ',1],['ザリガニ',0],['トンボ',1],['バッタ',1],['ムカデ',0],['セミ',1],['カタツムリ',0]];
  bank('insect','こん虫の体',intro('成虫のあしはどこから出る？',row('頭・むね・はら'),row('むねから 6本'),'こん虫の成虫は、頭・むね・はらに分かれ、むねに3対のあしがあるよ。'),bugs,p=>qa('こん虫のなかま？',row(p[0]),p[1]?'こん虫':'ほかの動物',['こん虫','ほかの動物'],p[1]?'成虫のあしは6本だよ。':'こん虫の体のつくりとはちがうよ。'));
  add('temperature','気温と時刻',intro('記録の中でいちばん高い気温を探そう。',words('1時　2℃<br>2時　6℃<br>3時　10℃<br>4時　8℃'),row('3時　10℃'),'温度が一番高い行の時刻を読むよ。これは架空の観測記録だよ。'),16,i=>{
    const p=i%4,t=12+2*Math.floor(i/4),v=span(4,j=>t-2*Math.abs(j-p));
    return qa('気温が一番高かった時刻は？',words(['8時','10時','12時','14時'].map((s,j)=>s+'　'+v[j]+'℃').join('<br>')),8+p*2+'時',['8時','10時','12時','14時'],'℃の数字が一番大きな行を見よう。');
  });

  const places=['学校','公園','お店','駅'];
  add('map','地図と方位',intro('地図の上が北。右はどの方角？',compass(),row('右は東'),'北を上にすると、右は東、下は南、左は西だよ。'),12,i=>{
    const j=i%4,d=(i+Math.floor(i/4))%4;
    const art=draw(txt(150,14,'↑ 北',13)+[[150,35],[249,76],[150,127],[51,76]].map(([x,y],k)=>txt(x,y,places[(j+k)%4])).join('')+txt(150,76,'● 家'),'北から時計回りに'+span(4,k=>places[(j+k)%4]).join('、'));
    return qa('家から見て'+places[(j+d)%4]+'はどの方角？',art,dirs[d],dirs,'北を上にして、東は右、西は左。');
  });
  const products=[['みかん','果樹園'],['米','田'],['牛乳','牧場'],['キャベツ','畑'],['りんご','果樹園'],['大根','畑'],['ぶどう','果樹園'],['にんじん','畑'],['じゃがいも','畑'],['なし','果樹園'],['レタス','畑'],['もも','果樹園']];
  bank('farm','くらしと生産',intro('おにぎりの米はどこで作る？',row('🍙'),row('田 → 米 → 🍙'),'ふだん食べるものを、どこで育てるか考えよう。'),products,([s,p])=>qa('主にどこで作られる？',row(s),p,['田','牧場','果樹園','畑'],'木になる果物なら果樹園。牛を育てる場所は牧場だよ。'));
  const work=[['火事で火を消す','消防署'],['道路の交通整理','警察署'],['貸し出す本の整理','図書館'],['住民票を発行する市の窓口','市役所'],['救急車で病人を運ぶ','消防署'],['落とし物の届けを受ける交番の仕事','警察署'],['調べたい本を探す手伝い','図書館'],['転入届を受け取る市の窓口','市役所'],['消防車の点検','消防署'],['パトカーでの見回り','警察署']];
  bank('town','町を支える仕事',intro('火事のときに火を消すのは？',row('🚒'),row('消防署'),'消防署は消火のほかに、救急や火事を防ぐ仕事もするよ。'),work,([s,p])=>qa('主にどの場所の仕事？',words(s),p,['市役所','消防署','図書館','警察署'],'その仕事をする人が使うものを想像しよう。'));
  const prefs='北海道 札幌市,宮城県 仙台市,静岡県 静岡市,愛知県 名古屋市,神奈川県 横浜市,京都府 京都市,大阪府 大阪市,兵庫県 神戸市,広島県 広島市,福岡県 福岡市,沖縄県 那覇市,香川県 高松市,滋賀県 大津市,三重県 津市,群馬県 前橋市,山梨県 甲府市'.split(',').map(s=>s.split(' '));
  bank('pref','都道府県と県庁所在地',intro('県の役所がある市は？',row('静岡県'),row('静岡市'),'県庁のある場所を県庁所在地というよ。県と市で名前がちがうこともあるよ。'),prefs,
    (p,i,a)=>qa('道庁・府庁・県庁のある市は？',row(p[0]),p[1],others(a,i,x=>x[1]),'地図帳でも見つけよう。'+p.join(' → ')));
  const regions='北海道 北海道地方,青森県 東北地方,秋田県 東北地方,栃木県 関東地方,千葉県 関東地方,静岡県 中部地方,長野県 中部地方,京都府 近畿地方,奈良県 近畿地方,岡山県 中国地方,山口県 中国地方,香川県 四国地方,高知県 四国地方,福岡県 九州地方,熊本県 九州地方,長崎県 九州地方'.split(',').map(s=>s.split(' '));
  bank('region','日本の地方',intro('日本を8つの地方に分けるよ。',row('静岡県'),row('中部地方'),'近くにある県を地図帳でまとめて見つけよう。'),regions,
    (p,i,a)=>qa('8地方区分では、どの地方？',row(p[0]),p[1],others(a,i,x=>x[1]),p.join(' → ')));
  root.PathTopics=topics;
  root.GardenKit={add,span,at,row,words,draw,txt,line,dots,qa,number,intro,clock,grid,bank,others};
  if(typeof module==='object')module.exports=topics;
})(globalThis);
