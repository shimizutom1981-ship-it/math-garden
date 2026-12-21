/* Visual, numerical and applied problems for each elementary math grade. */
(function({lesson,cards},{row,words,draw,txt,line,span,number,qa,grid}){
  const rectangle=(x,y,w,h,color='#87caa0')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'" stroke="#276049" stroke-width="1.5"/>';
  const dot=(x,y,r=5,color='#246d58')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
  const table=(heads,rows)=>'<table class="unit-table"><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const calc=(k,id,title,n,f)=>lesson(k,id,title,n,i=>{
    const [ask,clue,a,hint,step=1,suffix='']=f(i);
    return number(ask,row(clue),a,hint,step,suffix);
  });
  const ratio=(a,b)=>{
    let x=a,y=b;while(y)[x,y]=[y,x%y];
    return b===x?String(a/x):a/x+'/'+b/x;
  };
  cards('m1','solids1','かたち あそび','どの かたちに にている？','ころがしたり つんだり してみよう。',
    'サッカーの ボール=まるい たま|さいころ=しかくい はこ|ジュースの まるい かん=つつ|ビーだま=まるい たま|ティッシュの はこ=しかくい はこ|トイレットペーパーの しん=つつ|ピンポンだま=まるい たま|えほんを いれる はこ=しかくい はこ');
  lesson('m1','compare1','ながさ・ひろさ・かさ',18,i=>{
    const mode=Math.floor(i/6),n=i%6+2,a=n,bottom=n+(n%3-1);
    const marks=(x,y)=>mode===0?rectangle(34,y+10,x*28,12):mode===1?rectangle(34,y,x*28,34):
      span(x,j=>rectangle(34+j*30,y,20,32,'#91d0ef')).join('');
    const cue=['ながい','ひろい','みずが おおい'][mode];
    return qa(cue+'のは どっち？',draw(txt(16,38,'あ')+marks(a,16)+txt(16,103,'い')+marks(bottom,81),
      'あ は '+a+'、い は '+bottom),a===bottom?'おなじ':a>bottom?'あ':'い',['あ','い','おなじ'],
      mode===2?'おなじ コップ なんばいかを くらべよう。':'ひだりの はしを そろえたよ。みぎの はしを みよう。');
  });
  lesson('m1','pictureData1','えで せいり',20,i=>{
    const a=1+i%5,b=1+Math.floor(i/5);
    return number('あかい りんごは いくつ？',row('🍎'.repeat(a)) + row('🍏'.repeat(b)),a,'あかい ほうだけ ひとつずつ かぞえよう。');
  });
  calc('m1','toHundred','100までの かず',36,i=>['つぎの かずは？',(i+63)+'、'+(i+64)+'、□',i+65,'1ずつ ふえて いるよ。']);
  lesson('m2','corners2','三角形と 四角形',12,i=>{
    const n=i%3,x=48+Math.floor(i/3)*9;
    const points=[x+',20 35,118 265,118','48,20 '+(270-x/3)+',20 '+(270-x/3)+',118 48,118',
      x+',18 238,18 268,118 '+(x-30)+',118'][n];
    return qa('どの せつめいが 合う？',draw('<polygon points="'+points+'" stroke="#216447" fill="#ffde83" stroke-width="3"/>',
      n===0?'辺が3本':n===1?'4つの角が直角':'ななめの辺があり直角はない'),
      ['三角形','直角が4つの四角形','直角がない四角形'][n],['三角形','直角が4つの四角形','直角がない四角形'],'辺の数と、紙の かどに 重なる 直角を 見つけよう。');
  });
  cards('m2','box2','はこの 形','あてはまるのは？','さいころを 手に とって 見よう。',
    'さいころの 面の 数=6|さいころの 頂点の 数=8|さいころの 辺の 数=12|正方形の かどの 数=4|正方形が 6つある はこの 面の 数=6|はこの 上と 下の 頂点を 合わせた 数=8|はこの 上の 面の 辺の 数=4|はこの 上と 下に 4本ずつ、たてに 4本。辺は ぜんぶで？=12');
  lesson('m2','table2','ひょうと グラフ',20,i=>{
    const a=i%5+2,b=Math.floor(i/5)+3;
    return number('犬と ねこを えらんだ 人は 合わせて 何人？',table(['すきな 動物','人数'],[['犬',a],['ねこ',b],['うさぎ',3]]),a+b,'上の 2つの 行の 人数を たそう。',1,'人');
  });
  calc('m2','units2','cmとmm',36,i=>['ぜんぶで 何mm？',(2+i%9)+'cm '+(Math.floor(i/9)+1)+'mm',(2+i%9)*10+Math.floor(i/9)+1,'1cmは 10mm。',10,'mm']);
  calc('m2','hours2','時間を 分に 直す',24,i=>['合わせて 何分？',(1+i%4)+'時間'+Math.floor(i/4)*10+'分',(1+i%4)*60+Math.floor(i/4)*10,'1時間は60分。',10,'分']);
  calc('m2','inverse2','たし算と ひき算の 関係',36,i=>['はじめに 何こ あった？','□ から '+(i%6+5)+'こ つかって<br>'+(3+Math.floor(i/6))+'こ のこった',8+i%6+Math.floor(i/6),'のこりに つかった 数を たして もどそう。']);
  calc('m3','big3','万の位',54,i=>['数字で表すと？','一万が'+(i%9+1)+'こ、千が'+Math.floor(i/9)+'こ',10000*(1+i%9)+1000*Math.floor(i/9),'万の位の右に4つの位があるよ。',1000]);
  calc('m3','double3','2けたをかける筆算',50,i=>{
    const a=14+i%10,b=11+Math.floor(i/10);
    return ['代金は全部で何円？',a+'円のシールを'+b+'まい',a*b,a+'×10 と '+a+'×'+(b-10)+' を合わせよう。',a,'円'];
  });
  calc('m3','seconds3','分と秒',48,i=>['何秒かかった？',(1+i%6)+'分'+(Math.floor(i/6)*5+5)+'秒',(1+i%6)*60+Math.floor(i/6)*5+5,'1分は60秒。1分を100秒としないようにね。',10,'秒']);
  lesson('m3','tenths3','小数のしくみと計算',81,i=>{
    if(i>=45){
      const j=i-45,a=12+j%9,b=3+Math.floor(j/9),minus=j>=18;
      return qa('計算しよう。',row(a/10+(minus?' − ':' ＋ ')+b/10),
        (minus?a-b:a+b)/10,[(minus?a+b:a-b)/10,(minus?a-b+1:a+b-1)/10],'0.1が何こあるかを、たしたりひいたりしよう。');
    }
    const n=i+1;
    return qa('0.1を何こ集めた数？',row(String(n/10)),n+'こ',[(n+1)+'こ',(n*10)+'こ'],'1の中には0.1が10こ。');
  });
  calc('m3','boxEq3','□のある式',42,i=>['□に入る数は？',(2+i%7)+' × □ ＝ '+(2+i%7)*(3+Math.floor(i/7)),3+Math.floor(i/7),'かけ算の答えを、かけられる数でわろう。']);
  for(const g of [3,4])lesson('m'+g,'abacus'+g,g===3?'そろばんで整数を読む':'そろばんで小数を読む',48,i=>{
    const n=12+i,digits=[Math.floor(n/10),n%10],v=g===3?n:n/10;
    const art=digits.map((d,j)=>{
      const x=105+j*90;
      return line(x,6,x,116,'#816e53')+txt(x,135,g===3?['十','一'][j]:['一','0.1'][j],13)+
       [d>=5?32:10,...span(4,k=>k<d%5?55+k*14:109-(3-k)*14)].map(y=>rectangle(x-18,y-5,36,10,'#f6cf88')).join('');
    }).join('');
    return qa('はりに寄せた玉を読むと？',draw(art+line(44,43,254,43,'#574127',5),digits.map(d=>'上の玉'+(d>=5?1:0)+'こ、下の玉'+d%5+'こ').join('。')),
      v,[g===3?n+5:(n+5)/10,g===3?n+1:(n+1)/10],'上の玉は5、下の玉は1。まん中のはりに近い玉を、位ごとに数えよう。');
  });
  lesson('m3','tri3','三角形と辺の長さ',24,i=>{
    const a=4+Math.floor(i/3),s=[[a,a,a],[a,a,a+1],[a,a+1,a+2]][i%3];
    return qa('3本の辺の長さ。いちばんくわしく言うと？',row(s.join('cm、')+'cm'),
      ['正三角形','二等辺三角形（正三角形をのぞく）','3辺ともちがう三角形'][i%3],['正三角形','二等辺三角形（正三角形をのぞく）','3辺ともちがう三角形'],'2辺が等しければ二等辺三角形。3辺が等しいときは、特に正三角形というよ。');
  });
  calc('m3','sphere3','球の中心と直径',20,i=>['球を中心で切った切り口の直径は？','球の半径 '+(i+2)+'cm',2*(i+2),'中心を通る切り口は最も大きな円。',1,'cm']);
  lesson('m3','simpleFrac3','分数と長さ',60,i=>{
    if(i>=36){
      const n=7+i%6,x=3+Math.floor((i-36)/6),y=1+i%2;
      return qa('残りは何m？',words(x+'/'+n+'mの紙テープを<br>'+y+'/'+n+'m使いました。'),(x-y)+'/'+n+'m',
        [(x+y)+'/'+n+'m',x+'/'+n+'m'],'1/'+n+'mのまとまりを何こ使ったか考えよう。');
    }
    const d=5+i%6,a=1+Math.floor(i/6)%3,b=1+Math.floor(i/18);
    return qa('合わせて何m？',row(a+'/'+d+'m と '+b+'/'+d+'m'),(a+b)+'/'+d+'m',[(a+b)+'/'+(2*d)+'m',a+'/'+d+'m'],'同じ長さの1本分をいくつ集めたか考えよう。');
  });
  lesson('m4','parallel4','垂直と平行',18,i=>{
    const n=i%3,y=37+Math.floor(i/3)*7;
    const base=line(25,y,275,y),compare=[line(145,12,145,123),line(25,y+40,275,y+40),line(76,120,210,10)][n];
    return qa('2直線の関係は？',draw(base+compare,['直角に交わる','間隔が一定','斜めに交わる'][n]),['垂直','平行','直角以外で交わる'][n],['垂直','平行','直角以外で交わる'],'直角なら垂直。間かくが変わらず、のばしても交わらないと平行だよ。');
  });
  lesson('m4','quad4','四角形の仲間',18,i=>{
    const d=15+Math.floor(i/3)*5,n=i%3;
    const pts=[(40+d)+',20 220,20 260,112 40,112',(40+d)+',20 '+(210+d)+',20 210,112 40,112','145,10 '+(221+d)+',66 145,122 '+(69-d)+',66'][n];
    return qa('図の特徴を表すのは？',draw('<polygon points="'+pts+'" fill="#d2e6f5" stroke="#3e6388" stroke-width="3"/>',
      ['平行な辺が1組だけ','平行な辺が2組、隣の辺の長さは異なる','4辺が同じ長さ'][n]),
      ['平行な辺が1組だけの台形','ひし形ではない平行四辺形','ひし形'][n],['平行な辺が1組だけの台形','ひし形ではない平行四辺形','ひし形'],'向かい合う辺が平行かを見て、4辺の長さも比べよう。');
  });
  lesson('m4','mixed4','帯分数と仮分数',36,i=>{
    const n=1+i%5,d=3+Math.floor(i/5);
    return qa('仮分数に直すと？',row(n+' と 1/'+d),(n*d+1)+'/'+d,[(n+1)+'/'+d,n*d+'/'+d],'1は分母と同じ数だけの単位分数。整数の分と分子を合わせよう。');
  });
  lesson('m4','decTimes4','小数のひき算と整数を使う乗除',96,i=>{
    if(i>=60){
      const n=101+(i-60)*7,x=15+i%4;
      return qa('小数点をそろえて引こう。',row(n/100+' − '+x/100),(n-x)/100,[(n-x+10)/100,(n+x)/100],'0.01を1つ分として考えよう。');
    }
    const a=12+i%15,n=2+Math.floor(i/15);
    return qa('計算しよう。',row(i%2?a/10+' × '+n:a*n/10+' ÷ '+n),i%2?a*n/10:a/10,i%2?[a*n,(a*n+1)/10]:[a,(a+1)/10],'小数を0.1のまとまりで見て、最後に小数点の位置を確かめよう。');
  });
  calc('m4','fracMinus4','分母が同じ分数のひき算',24,i=>['約分する前の分子は？',(i%4+4)+'/'+(8+Math.floor(i/4))+' − '+(1+i%3)+'/'+(8+Math.floor(i/4)),i%4+3-i%3,'分母は変えずに分子を引こう。約分する前の数を答えてね。']);
  calc('m4','law4','計算のきまり',36,i=>['分けて計算。□に入る数は？',(11+i)+' × '+(2+i%6)+'<br>＝ 10 × '+(2+i%6)+' ＋ □ × '+(2+i%6),i+1,'かけられる数を10と残りに分けよう。']);
  lesson('m4','change4','変わり方のきまり',24,i=>{
    const a=2+i%6,n=6+Math.floor(i/6);
    return number('白い玉を増やすよ。□に入る数は？',table(['白','赤との合計'],[[1,a+1],[2,a+2],[n,'□']]),a+n,'赤い玉の数は一定だよ。合計から白の数を引こう。');
  });
  calc('m4','fold4','何倍になるか',42,i=>['赤は青の何倍？','青 '+(i%7+2)+'cm　赤 '+(i%7+2)*(2+Math.floor(i/7))+'cm',2+Math.floor(i/7),'もとになる青の長さで赤をわろう。',1,'倍']);
  lesson('m4','cross4','2つの条件で表に整理',24,i=>{
    const a=2+i%6,b=3+Math.floor(i/6);
    return number('犬が好きな人の合計は？',table(['','犬が好き','苦手'],[['ねこが好き',a,1],['苦手',b,2]]),a+b,'犬が好きな人の列だけたそう。',1,'人');
  });
  lesson('m4','net4','立方体の展開図',12,i=>{
    const names=span(6,j=>'あいうえおか'[(j+i)%6]),p=[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]],j=i<6?0:2,opp=[5,3,4,1,2,0];
    const art=p.map(([x,y],k)=>rectangle(67+42*x,5+42*y,42,42,k===j?'#ffcc83':'#d6efd9')+txt(88+42*x,32+42*y,names[k],18)).join('');
    return qa('「'+names[j]+'」の反対の面は？',draw(art,'中央の横一列が'+names.slice(1,5).join('')+'。左から二つ目の上が'+names[0]+'、下が'+names[5]),names[opp[j]],[names[1],names[3]],'中心の面を下にして、となりの面を立ててみよう。');
  });
  lesson('m4','position4','平面上の位置',20,i=>{
    const a=i%5+1,b=Math.floor(i/5)+1;
    const art=span(6,k=>line(65+k*34,14,65+k*34,114,'#94b6a7',1)+txt(65+k*34,133,k)).join('')+
      span(5,k=>line(65,114-25*k,235,114-25*k,'#94b6a7',1)+txt(49,118-25*k,k)).join('')+dot(65+34*a,114-b*25,7,'#be5227');
    return qa('左下から「右、上」の順で表すと？',draw(art,'点は右へ'+a+'、上に'+b),a+'、'+b,[a-1+'、'+b,a+'、'+(b-1)],'横を先に、たてを次に読もう。');
  });
  calc('m5','powers5','整数と小数の位',40,i=>['100倍すると？',String((i+11)/100),i+11,'小数点を右に2けた動かそう。',10]);
  lesson('m5','evenodd5','偶数と奇数',32,i=>{
    const a=100+i;
    return qa('偶数はどれ？',row('3つの整数'),a*2,[a*2+(i%3?1:-1),a*2+(i%3===1?3:-3)],'一の位が0、2、4、6、8なら偶数。');
  });
  lesson('m5','equiv5','等しい分数と小数',36,i=>{
    const n=i%9+1,a=2+Math.floor(i/9);
    return qa('同じ大きさはどれ？',row('0.'+n+' を分母 '+10*a+' の分数に'),n*a+'/'+10*a,[n+'/'+10*a,(n*a+1)+'/'+10*a],'小数をまず分母10の分数にしてから、上下に同じ数をかけよう。');
  });
  lesson('m5','subUnlike5','分母がちがうひき算',36,i=>{
    const a=2+i%6,b=a+1+Math.floor(i/6);
    return qa('差を求めよう。',row('1/'+a+' − 1/'+b),ratio(b-a,a*b),[ratio(a+b,a*b),ratio(b-a+1,a*b)],'通分して分子を引き、最後に約分しよう。');
  });
  calc('m5','angles5','多角形の角',8,i=>['内角の和は何度？',(i+3)+'角形',(i+1)*180,'1つの頂点から対角線を引くと三角形は頂点の数より2つ少なくなるよ。',180,'度']);
  calc('m5','trapezoid5','台形の面積',42,i=>{
    const a=i%7+3,h=2*(2+Math.floor(i/7));
    return ['面積は何cm²？','上底 '+a+'cm、下底 '+(a+3)+'cm<br>高さ '+h+'cm',(a*2+3)*h/2,'同じ台形2枚で平行四辺形をつくろう。（上底＋下底）×高さ÷2。',h/2];
  });
  calc('m5','otherAreas5','平行四辺形とひし形の面積',48,i=>{
    const a=i%8+3,b=4+2*Math.floor(i/8);
    return ['面積は何cm²？',i%2?'平行四辺形<br>底辺 '+a+'cm、高さ '+b+'cm':'ひし形の対角線<br>'+a+'cm と '+b+'cm',i%2?a*b:a*b/2,i%2?'底辺 × 高さ。ななめの辺は使わないよ。':'2本の対角線をかけて2でわろう。',a];
  });
  lesson('m5','congruent5','合同と対応する辺',24,i=>{
    const k=i%3,l=3+Math.floor(i/3);
    return qa('合同な三角形。対応する辺の長さは？',words('AとD、BとE、CとFが対応<br>AB＝'+l+'、BC＝'+(l+1)+'、CA＝'+(l+2)+'cm<br>'+['DE','EF','FD'][k]+' は何cm？'),l+k,[l,l+1,l+2],'両端の頂点がどの点に対応するか確認しよう。合同な図形では対応する辺の長さが等しいよ。');
  });
  lesson('m5','circum5','円周と直径',32,i=>{
    const d=(i%16+2)*2;
    return qa('円周率を3.14として円周は何cm？',row(i<16?'直径 '+d+'cm':'半径 '+d/2+'cm'),d*314/100,[d*314/200,d*314/50],'円周は直径×円周率。半径なら先に2倍しよう。');
  });
  calc('m5','solid5','角柱の面の数',12,i=>['底面を含めて面は何枚？','底面が'+(i+3)+'角形の角柱',i+5,'側面の数に、上下2つの底面を加えよう。',1,'枚']);
  lesson('m5','band5','帯グラフと円グラフ',30,i=>{
    const p=10+10*(i%9),t=Math.PI*2*p/100,x=150+55*Math.sin(t),y=66-55*Math.cos(t);
    if(i>=18){
      const first=(i-18)%4+1,blue=1+Math.floor((i-18)/4);
      const edge=(n,r)=>[150+r*Math.sin(n*Math.PI/5),66-r*Math.cos(n*Math.PI/5)];
      const wedge=(a,b,color)=>'<path fill="'+color+'" d="M150 66L'+edge(a,52).join(' ')+'A52 52 0 0 1 '+edge(b,52).join(' ')+'Z"/>';
      const pie=dot(150,66,52,'#ffd985')+wedge(0,first,'#8ed6a4')+wedge(first,first+blue,'#81b7f1')+
        span(10,n=>line(...edge(n,47),...edge(n,57),'#274c42',2)).join('')+txt(...edge(first+blue/2,33),'ア',14);
      return number('1目盛りは10％。「ア」の部分は？',draw(pie,'緑、青、黄の順。アは'+first+'目盛りから'+(first+blue)+'目盛りまでの青い部分。'),blue*10,'青い部分の目盛りの間を数えて、10をかけよう。',10,'％');
    }
    const figure=i<9?rectangle(20,58,260,35,'#f9d589')+rectangle(20,58,p*2.6,35,'#87caa0'):
      dot(150,66,55,'#f9d589')+'<path fill="#87caa0" d="M150 66V11A55 55 0 '+(p>50?1:0)+' 1 '+x+' '+y+'Z"/>';
    return qa('全部で100％。緑の割合は？',draw(figure+txt(150,136,'黄色は '+(100-p)+'％'), '黄色は'+(100-p)+'％'),p+'％',[(p+5)+'％',(p-5)+'％'],'100％から黄色の割合を引こう。');
  });
  calc('m5','link5','本数と長さの比例',30,i=>{
    const a=i%6+3,b=3+Math.floor(i/6);return ['同じリボン'+b+'本の長さは？','1本 '+a+'cm、2本 '+(a*2)+'cm',a*b,'本数が何倍かになると全体の長さも同じ倍数になるよ。',a,'cm'];
  });
  lesson('m5','formula5','数量の関係と式',18,i=>{
    const a=i%6+6,b=Math.floor(i/6)+2;
    return qa('全部の個数を表す式は？',words('1箱'+a+'個を□箱と、ばらで'+b+'個。'),a+'×□＋'+b,[a+'＋□×'+b,'('+a+'＋'+b+')×□'],'箱の数をかけるのは1箱に入っている個数だけ。');
  });
  calc('m6','letters6','文字を使った式',48,i=>{
    const a=3+i%8,b=2+Math.floor(i/8);return ['y の値は？','y ＝ '+a+' × x ＋ 2<br>x ＝ '+b,a*b+2,'文字を数に置きかえて、かけ算を先にしよう。',a];
  });
  lesson('m6','point6','点対称',24,i=>{
    const a=i%6+1,b=1+Math.floor(i/6);
    const art=line(18,69,282,69,'#8cb2a3')+line(150,8,150,130,'#8cb2a3')+dot(150,69)+txt(137,86,'O')+dot(150+18*a,69-b*12,6,'#cf5639');
    return qa('Oを中心に180度回すと？',draw(art,'Oから右に'+a+'、上に'+b)+words('Oから右に'+a+'、上に'+b),'左に'+a+'、下に'+b,['左に'+a+'、上に'+b,'右に'+a+'、下に'+b],'中心を通って反対まで。同じ距離だけ進もう。');
  });
  calc('m6','rough6','およその面積',24,i=>{
    const w=10+i%6*5,h=20+Math.floor(i/6)*10;
    return ['指定の形とみたおよその面積は？',i%2?'長方形に近い池<br>たて約'+w+'m、横約'+h+'m':'三角形に近い畑<br>底辺約'+w+'m、高さ約'+h+'m',i%2?w*h:w*h/2,'長方形はたて×横、三角形は底辺×高さ÷2。',50,'m²'];
  });
  calc('m6','mode6','最頻値',32,i=>{
    const n=i+5;return ['最頻値は？',[n-1,n,n+2,n-1,n,n+3,n].join('、'),n,'値がいくつあるかを数え、いちばん多く現れる値を探そう。'];
  });
  lesson('m6','hist6','度数と柱状グラフ',36,i=>{
    const a=i%6+1,b=Math.floor(i/6)+1;
    const bars=[a,b,2].map((n,j)=>rectangle(38+78*j,107-13*n,78,13*n)+txt(77+78*j,102-13*n,n+'人')).join('');
    return number('10点以上30点未満は何人？',draw(bars+[0,10,20,30].map((n,j)=>txt(38+78*j,129,n)).join(''),'0点から10点ごとに'+a+'人、'+b+'人、2人'),b+2,'10点以上20点未満と20点以上30点未満の2本を足そう。',1,'人');
  });
  lesson('m6','dots6','ドットプロット',25,i=>{
    const a=1+i%5,b=1+Math.floor(i/5);
    const art=[2,a,b].map((n,j)=>txt(64+84*j,128,6+j+'回')+span(n,k=>dot(64+84*j,93-17*k,7)).join('')).join('');
    return number('1点が1人。7回以上は何人？',draw(art,'6回が2人、7回が'+a+'人、8回が'+b+'人'),a+b,'7回の列と8回の列の点を数えよう。',1,'人');
  });
})(UnitKit,GardenKit);
