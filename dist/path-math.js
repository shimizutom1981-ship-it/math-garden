/* Additional arithmetic, measurement, data and geometry. Worked examples use
   their own index. Keep numeric calculations exact until rendering. */
(function({add,at,row,words,draw,txt,line,dots,qa,number,intro,clock,grid}){
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const frac=(a,b)=>{const g=gcd(a,b);return b===g?String(a/g):a/g+'/'+b/g};
  const calc=(ask,expr,n,hint,suffix='',step=1)=>number(ask,row(expr),n,hint,step,suffix);
  function lesson(id,title,n,build){
    const ex=build(n);
    add(id,title,intro(ex.text,ex.art,row(ex.answer),ex.hint,'おてほんを みる'),n,build);
  }
  lesson('tenPlace','10の まとまり',72,i=>{
    const a=1+i%9,b=Math.floor(i/9);
    return calc('あわせて いくつ？','10が '+a+'こ<br>1が '+b+'こ',a*10+b,'10の まとまりを じゅうの くらいに かこう。');
  });
  for(const plus of [true,false]){
    lesson(plus?'sum10':'diff10',plus?'10までの たしざん':'10までの ひきざん',44,i=>{
      const t=Math.ceil((Math.sqrt(8*(i+1)+1)-1)/2)+1,k=i-(t-1)*(t-2)/2+1;
      return plus?calc('あわせて いくつ？',(t-k)+' ＋ '+k,t,(t-k)+'から '+k+'こ すすもう。'):
        calc('のこりは いくつ？',t+' − '+k,t-k,t+'から '+k+'こ もどろう。');
    });
    lesson(plus?'sum100':'diff100',plus?'2けたの たし算':'2けたの ひき算',90,i=>{
      const a=12+i%32,b=15+Math.floor(i/3)%32;
      return calc('答えは いくつ？',plus?a+' ＋ '+b:(a+b)+' − '+a,plus?a+b:b,'一の位から 計算しよう。十の位も わすれずに。');
    });
    lesson(plus?'sum1000':'diff1000',plus?'3けたのたし算':'3けたのひき算',100,i=>{
      const x=152+i*3,y=139+(i*17)%327;
      return calc('計算しよう。',plus?x+' ＋ '+y:(x+y)+' − '+y,plus?x+y:x,'一、十、百の位の順に計算しよう。','',10);
    });
  }
  lesson('missing','かくれた かず',40,i=>{
    const a=1+i%5,b=1+Math.floor(i/5);
    return calc('□は いくつ？',a+' ＋ □ ＝ '+(a+b),b,'ぜんぶの かずから '+a+'を ひこう。');
  });
  lesson('tenSkip','10ずつ かぞえる',70,i=>{
    const a=i+1;return calc('つぎは いくつ？',a+'　'+(a+10)+'　□',a+20,'じゅうの くらいが 1ずつ ふえるよ。','',10);
  });
  lesson('hour','なんじ・なんじはん',23,i=>{
    const h=i%12+1,m=i<12?0:30;
    const label=(x,y)=>x+'じ'+(y?'はん':'');
    return qa('とけいを よもう。',clock(h,m),label(h,m),[label(h%12+1,m),label(h,30-m)],'ながい はりが 12なら ちょうど、6なら はん。');
  });
  lesson('queue','まえから なんばんめ',24,i=>{
    const a=i%6+1,b=1+Math.floor(i/6);
    return calc('まえから なんばんめ？','まえに '+a+'にん<br>うしろに '+b+'にん',a+1,'まえの ひとの かずに じぶんを たそう。','ばんめ');
  });
  lesson('pay','おかいもの',40,i=>{
    const n=i%8+1,m=Math.floor(i/8)+1;
    return calc('のこりは いくら？',(n+m)*10+'えん もっていて<br>'+n*10+'えん つかう',m*10,'つかった ぶんを ひいてね。','えん',10);
  });
  lesson('halves','半分と 4分の1',36,i=>{
    const d=i%2?4:2,v=1+Math.floor(i/2);
    return calc('1人分は いくつ？',v*d+'こを '+d+'人で<br>同じ 数ずつ 分ける',v,'同じ 数を '+d+'回 たすと '+v*d+'こに なるよ。','こ');
  });
  lesson('timeAdd','時間の けいさん',48,i=>{
    const h=i%10+1,m=Math.floor(i/10)*10+5;
    return calc('次の ちょうどの 時こくまで 何分？',h+'時'+m+'分 → '+(h+1)+'時',60-m,'1時間は 60分だよ。','分',5);
  });
  lesson('place4','千と百の位',72,i=>{
    const a=i%9+1,b=Math.floor(i/9);
    return calc('数で 表すと？','千が '+a+'こ<br>百が '+b+'こ',1000*a+100*b,'十と一の 位には 0を 入れよう。','',100);
  });
  lesson('rectAround','長方形の まわり',42,i=>{
    const x=i%7+2,y=Math.floor(i/7)+2;
    return calc('4つの 辺の 長さの 合計は？','たて '+x+'cm<br>よこ '+y+'cm',2*(x+y),'たても よこも 2本ずつ あるよ。','cm',2);
  });
  lesson('mul2','2けたにかける',96,i=>{
    const a=11+i%35,b=2+Math.floor(i/14);
    return calc('積はいくつ？',a+' × '+b,a*b,'一の位、十の位に分けてかけ、合わせよう。','',b);
  });
  lesson('split','同じ数ずつ分ける',64,i=>{
    const d=2+i%8,v=2+Math.floor(i/8);
    return calc('1人に何こずつ？',d*v+'こを '+d+'人に分ける',v,d+'のだんの九九で見つけよう。','こ');
  });
  lesson('rem','あまりを求める',80,i=>{
    const d=3+i%7,x=d*(2+Math.floor(i/7))+i%(d-1)+1;
    return calc('あまりはいくつ？',x+' ÷ '+d,x%d,'わられる数から、こえない最大の'+d+'の倍数を引こう。');
  });
  lesson('distance','道のりの単位',72,i=>{
    const a=i%8+1,b=Math.floor(i/8)*100;
    return calc('あわせて何m？',a+'km と '+b+'m',1000*a+b,'1km は 1000m。','m',100);
  });
  lesson('mass','重さの単位',63,i=>{
    const a=i%7+1,b=50*Math.floor(i/7);
    return calc('あわせて何g？',a+'kg と '+b+'g',1000*a+b,'1kg は 1000g。','g',100);
  });
  lesson('radius','円の直径と半径',48,i=>{
    const r=i%24+2;
    return calc(i<24?'直径は？':'半径は？',i<24?'半径 '+r+'cm':'直径 '+2*r+'cm',i<24?2*r:r,'直径は半径の2倍。','cm');
  });
  lesson('bar','棒グラフ',42,i=>{
    const a=i%7+1,b=Math.floor(i/7)+1;
    return number('赤と青、合わせて何人？',draw(txt(90,22,'1目盛り 1人')+
      line(31,53,31+a*31,53,'#da705c',17)+line(31,90,31+b*31,90,'#468bc2',17)+
      Array.from({length:9},(_,k)=>line(31+31*k,35,31+31*k,106,'#455f50',1)+txt(31+31*k,128,k)).join(''),'赤が'+a+'人、青が'+b+'人'),a+b,'2本の棒の右端の数を読み、足そう。',1,'人');
  });
  lesson('fractionUnit','何分のいくつ',28,i=>{
    let d=3,j=i;while(j>=d-1){j-=d-1;d++}
    return qa('色のついた部分は全体のどれだけ？',dots(j+1,d),(j+1)+'/'+d,[d+'/'+(j+1),(j+2)+'/'+d],'全部で何等分かを分母に、色のついた数を分子にしよう。');
  });
  lesson('large','万と億',80,i=>{
    const a=i%9+1,b=Math.floor(i/9)*100+10;
    return calc('万を単位にすると？',a+'億'+b+'万',a*10000+b,'1億は1万が1万個。','万',1000);
  });
  lesson('round','概数と四捨五入',90,i=>{
    const n=1245+i*37;
    return calc('四捨五入して百の位までの概数にしよう。',String(n),Math.round(n/100)*100,'十の位が5以上なら切り上げよう。','',100);
  });
  lesson('decAdd','小数の計算',75,i=>{
    const a=23+i,b=5+i%17;
    return qa('計算しよう。',row(a/10+' ＋ '+b/10),(a+b)/10,[(a+b+1)/10,(a+b+10)/10,(a+b-1)/10],'小数点をそろえてたそう。');
  });
  lesson('cubeNet','直方体の辺',50,i=>{
    const a=i%10+2,b=3+Math.floor(i/10),c=2+i%3;
    return calc('直方体の辺の長さの合計は？',a+'cm × '+b+'cm × '+c+'cm',4*(a+b+c),'同じ向きの辺は4本ずつ。','cm',4);
  });


  lesson('timesDec','小数のかけ算',100,i=>{
    const x=11+i%37,y=2+Math.floor(i/8);
    return qa('積は？',row(x/10+' × '+y/10),x*y/100,[x*y/10,x*y/1000,(x*y+10)/100],'整数にしてかけたら、10倍した回数だけ10でわろう。');
  });
  lesson('byDec','小数のわり算',100,i=>{
    const x=11+i%27,y=2+Math.floor(i/7);
    return calc('商は？',x*y/10+' ÷ '+x/10,y,'わる数とわられる数を同じだけ10倍しよう。');
  });
  lesson('common','最大公約数',54,i=>{
    const x=2+i%9,y=(2+Math.floor(i/9))*x;
    return calc('最大公約数は？',y+' と '+(y+x),x,'どちらもわり切れる数のうち、最大のものを探そう。');
  });
  lesson('multiple','最小公倍数',48,i=>{
    const a=2+i%8,b=a+1+Math.floor(i/8);
    return calc('最小公倍数は？',a+' と '+b,a*b/gcd(a,b),'小さいほうの倍数を順に書き、もう一方でもわり切れるか確かめよう。');
  });
  lesson('unlike','分母のちがう分数',42,i=>{
    const a=2+i%7,b=a+1+Math.floor(i/7);
    return qa('合わせると？',row('1/'+a+' ＋ 1/'+b),frac(a+b,a*b),[frac(2,a+b),frac(2,a*b),frac(a+b+1,a*b)],'分母をそろえて分子をたし、最後に約分しよう。');
  });
  lesson('percent','割合と百分率',80,i=>{
    const a=20*(1+i%8),r=5+5*Math.floor(i/8);
    return calc('全体の何％？',a+'人のうち '+a*r/100+'人',r,'くらべる数 ÷ もとにする数 × 100。','％',5);
  });
  lesson('discount','割合を使う',90,i=>{
    const a=200+i%15*100,d=5+Math.floor(i/15)*5;
    return calc('値引き後に払う金額は？',a+'円の '+d+'％引き',a*(100-d)/100,'もとの値段から値引き分を引こう。','円',a/20);
  });
  lesson('perOne','単位量あたり',60,i=>{
    const a=3+i%6,b=2+Math.floor(i/6);
    return calc('1m²あたり何本？',a+'m²の畑に '+a*b+'本',b,'本数を面積でわろう。','本');
  });
  lesson('speed','速さと道のり',64,i=>{
    const v=30+i%8*5,h=2+Math.floor(i/8);
    return calc('時速何kmで進んだ？',h+'時間で '+v*h+'km',v,'道のり ÷ 時間で、1時間で進む道のりがわかる。','km',5);
  });
  lesson('mean','平均',60,i=>{
    const n=7+i%20,d=1+Math.floor(i/20);
    return calc('3回の平均は？',(n-2*d)+'点・'+(n+d)+'点・'+(n+d)+'点',n,'全部の数をたして、個数の3でわろう。','点');
  });
  lesson('volume','直方体の体積',75,i=>{
    const a=2+i%5,b=2+Math.floor(i/5)%5,c=2+Math.floor(i/25);
    return calc('直方体の体積は？',a+'cm × '+b+'cm × '+c+'cm',a*b*c,'底面積 × 高さ。1段の個数を考えよう。','cm³',a*b);
  });
  lesson('triangle','三角形の面積',64,i=>{
    const b=4+2*(i%8),h=2+Math.floor(i/8);
    return number('底辺と高さはcm。面積は？',draw(
      '<path d="M34 110L266 110 99 16Z" fill="#ffe29b" stroke="#36745b" stroke-width="2"/>'+
      line(99,16,99,110)+txt(148,132,b)+txt(116,75,h)+line(99,100,109,100)+line(109,100,109,110),'底辺'+b+'、高さ'+h),b*h/2,'同じ三角形を二つ合わせた平行四辺形の半分。',b/2,'cm²');
  });
  for(const mul of [true,false])lesson(mul?'fracMul':'fracDiv',mul?'分数のかけ算':'分数のわり算',90,i=>{
    const a=1+i%5,b=a+2,d=2+Math.floor(i/5)%6,f=d+1+Math.floor(i/30);
    const ans=mul?frac(a*d,b*f):frac(a*f,b*d);
    return qa('計算しよう。',row(a+'/'+b+(mul?' × ':' ÷ ')+d+'/'+f),ans,
      [mul?frac(a*f,b*d):frac(a*d,b*f),frac(a+b,d+f),frac(a*d+1,b*f),frac(a*d+2,b*f)],
      mul?'分子どうし、分母どうしをかけて約分しよう。':'わる数の分母と分子を入れかえてかけよう。');
  });
  lesson('ratio','比と等しい比',80,i=>{
    const a=1+i%8,b=a+1,n=2+Math.floor(i/8);
    return calc('同じ比にするには？',a+'：'+b+' ＝ '+a*n+'：□',b*n,'左の数を何倍したか考え、右の数も同じ倍数にしよう。','',n);
  });
  lesson('share','比を使って分ける',72,i=>{
    const a=1+i%6,b=a+1,n=2+Math.floor(i/6);
    return calc('赤い玉は何個？','赤：白 ＝ '+a+'：'+b+'<br>あわせて '+(a+b)*n+'個',a*n,'合計を比の和でわって、赤の比をかけよう。','個',n);
  });
  lesson('proportion','比例',72,i=>{
    const n=2+i%8,x=4+Math.floor(i/8);
    return calc('比例する表の □ は？','x　 1　 3　 '+x+'<br>y　 '+n+'　 '+3*n+'　 □',x*n,'y ÷ x がいつも同じになるよ。','',n);
  });
  lesson('inverse','反比例',60,i=>{
    const a=2+i%6,b=3+Math.floor(i/6);
    return calc('面積が一定。次の横は何cm？','たて'+a+'cm、横'+b*2+'cm<br>→ たて'+(2*a)+'cm、横 □',b,'たてと横の積は同じ。たてが2倍になると横は何倍？','cm');
  });
  lesson('scale','拡大図と縮図',60,i=>{
    const a=2+i%10,n=2+Math.floor(i/10);
    return calc('実際の道のりは何m？','縮尺 1/'+n*1000+'<br>地図上で '+a+'cm',a*n*10,'縮尺をもとに実際の長さをcmで求め、100でわってmに直そう。','m',n*10);
  });
  lesson('mirror','線対称な図形',56,i=>{
    const a=2+i%8,b=1+Math.floor(i/8);
    const x=n=>16+n*11;
    return number('点Aを軸で折り返すと何番の目盛り？',draw(
      line(16,80,291,80)+line(x(a+b),22,x(a+b),113,'#ce6045',3)+txt(x(a+b),17,'軸')+
      Array.from({length:26},(_,k)=>line(x(k),75,x(k),85)+(k%5===0?txt(x(k),107,k,13):'')).join('')+
      '<circle cx="'+x(b)+'" cy="80" r="5" fill="#2463a0"/>'+txt(x(b),60,'A'),
      '数直線の点Aが'+b+'、垂直な軸が'+(a+b)),2*a+b,'軸までの目盛りの数を数え、軸から右に同じ数だけ進もう。',a);
  });
  lesson('circle','円の面積',32,i=>{
    const r=i%16+2;
    return qa('円周率を3.14として面積は？',row((i<16?'半径 '+r:'直径 '+2*r)+'cm'),r*r*314/100+' cm²',
      [2*r*314/100,r*314/100,4*r*r*314/100,r*r].map(v=>v+' cm²'),'半径 × 半径 × 円周率。直径のときはまず半分にしよう。');
  });
  lesson('prism','角柱と円柱の体積',72,i=>{
    const area=8+i%12,h=3+Math.floor(i/12);
    return calc('体積は何cm³？',(i%2?'三角柱':'円柱')+'の底面積 '+area+'cm²<br>高さ '+h+'cm',area*h,'底面積 × 高さ。','cm³',area);
  });
  lesson('median','中央値',72,i=>{
    const n=8+i%18,x=2+Math.floor(i/18);
    return calc('中央値は？',[n+x,n-1,n,n+2*x,n-x].join('、'),n,'小さい順に並べ、真ん中の値を探そう。');
  });
  lesson('cases','場合の数',45,i=>{
    const a=2+i%5,b=2+Math.floor(i/5);
    return calc('1種類ずつ選ぶと何通り？','パン '+a+'種類<br>飲み物 '+b+'種類',a*b,'1種類のパンにつき、飲み物が何種類あるか考えよう。','通り',a);
  });
})(GardenKit);
