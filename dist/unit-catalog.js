/* One source for the parent checklist, optional family activities and CURRICULUM.md.
   Each row: content reference | scope | lesson keys | further work | optional activity.
   Page numbers refer to the ministry PDF, including the cover. Keys are save data. */
(function(root){
  'use strict';
  const subjects={m:'算数',j:'国語',s:'理科',g:'社会',e:'外国語活動・外国語',life:'生活',music:'音楽',art:'図画工作',home:'家庭',pe:'体育・保健',ethics:'道徳',study:'総合的な学習の時間',group:'特別活動'};
  const rows=[],extra=new Set(Object.values(root.UnitKit.extra).flat());
  function group(k,range,page,source){
    const grades=String(range).split('').map(Number);
    for(const line of source.trim().split('\n')){
      const [code,name,keys,gap,prompt='']=line.trim().split('|');
      const ids=keys?keys.split(' '):[];
      rows.push({id:k+'-'+range+'-'+code,k,grades,page,code,name,ids,
        before:ids.filter(x=>!extra.has(x)),added:ids.filter(x=>extra.has(x)),gap,prompt});
    }
  }
  group('m',1,66,`
A1|数のまとまり・順序|queue tenPlace tenSkip toHundred|120程度までの数直線と構成
A2|足し算・引き算|sum10 diff10 missing carry borrow pay|場面から式を作る
B1|身近な形|solids1|平面の形づくり・向きの違い|おうちで しかくを 3つ さがそう。どこが にている？
C1|長さ・広さ・かさ比べ|compare1|広さ・かさを直接比べる|ほんと えんぴつ。はしを そろえると どちらが ながい？
C2|時計の読み|hour|自分の生活の時刻とつなぐ
D1|絵による整理|pictureData1|自分で分類し絵にする`);
  group('m',2,69,`
A1|4桁までの数・簡単な分数|place4 halves|数直線と等分の操作
A2|加減と逆の関係|sum100 diff100 tens inverse2|筆算の過程・3桁の簡単な計算
A3|乗法の意味と九九|groups table|文章から掛け算の式を作る
B1|三角形・四角形・箱|corners2 box2|直角・正方形の作図と箱づくり|はこの 同じ 形の 面を さがそう。いくつ あった？
C1|長さ・かさの単位|length units2 water rectAround|ものさし・ますによる実測
C2|時刻・時間|clock timeAdd hours2|一日をまたぐ時刻
D1|表とグラフ|table2|身近な数を数えて表にする`);
  group('m',3,73,`
A1|万の位と十進法|big3|千万までの数直線
A2|整数の加減|sum1000 diff1000|4桁の計算と見積り
A3|整数の乗法|mul2 double3|途中の積の意味・筆算の記述
A4|除法と余り|split rem remainder|分け方の違いを説明
A5|小数|tenths3|小数の加減を数直線で表す
A6|分数|fractionUnit simpleFrac3|数直線に表して大小を比べる
A7|未知数を□で表す式|boxEq3|文から□を使った式を作る
A8|そろばん|abacus3|珠を動かす加減
B1|三角形・角・円・球|tri3 radius sphere3|コンパスでの作図と角の比較|家の中の円と球を見つけて、違いを説明しよう。
C1|長さと重さ|distance mass|測定器の選択と実測
C2|時間と秒|seconds3|生活の中での経過時間
D1|表と棒グラフ|bar|目的に合わせた目盛りと作図`);
  group('m',4,78,`
A1|億・兆と十進法|large|兆までの構成と相対的な大きさ
A2|概数と見積り|round|切り上げ・切り捨てを選ぶ
A3|整数の除法|divide|2桁で割る筆算・検算
A4|小数の四則|decimal decAdd decTimes4|割り進みと余り・計算の根拠
A5|分数の種類・加減|fraction mixed4 fracMinus4|帯分数を含む計算と図示
A6|計算の順序と式|ops|場面を式で説明
A7|四則の性質|law4|式を変形した理由
A8|そろばん|abacus4|小数・大きな数の珠算操作
B1|平行・垂直と四角形|parallel4 quad4|対角線の性質と作図
B2|立方体・直方体と展開図|cubeNet net4|見取図と折り上げ|紙の箱を開いたら、向かい合う面に同じ印をつけよう。
B3|ものの位置|position4|空間の3方向での表示
B4|長方形・正方形の面積|area|複合図形・面積の単位換算
B5|角の大きさ|angle|分度器での測定・作図
C1|伴って変わる数量|change4|折れ線や式への表現
C2|倍による比較|fold4|二つの関係の比較
D1|二次元表と折れ線|line cross4|資料の集め方と目的に合う表現`);
  group('m',5,84,`
A1|偶奇・倍数・約数|evenodd5 common multiple|分類の理由と整数の性質
A2|整数と小数の位|powers5|10や100で割ったときの位
A3|小数の乗除|timesDec byDec|数直線・積や商の大きさの見積り
A4|等しい分数と小数・除法|equiv5|通分による大小比較と商の分数表示
A5|異分母分数の加減|unlike subUnlike5|帯分数と計算過程
A6|数量の関係と式|formula5|場面と式を行き来する説明
B1|合同・多角形・円周|angles5 congruent5 circum5|正多角形の作図・プログラミング
B2|角柱と円柱|solid5|円柱の展開図・立体の構成
B3|三角形・四角形の面積|triangle trapezoid5 otherAreas5|切り分け方と公式の説明
B4|直方体・立方体の体積|volume|複合立体・容量の換算
C1|簡単な比例|link5|表から変化を言葉で表す
C2|単位量・速さ|perOne speed|人口密度・異なる単位での比較
C3|割合と百分率|percent discount|もとにする量と歩合
D1|帯・円グラフ|band5|資料から作成し目的に応じて選ぶ|家族の一日を円にするなら何に一番広い場所を使うかな？
D2|測定と平均|mean|測定値のばらつきや外れ値の考察`);
  group('m',6,89,`
A1|分数の乗除|fracMul fracDiv|混合計算と立式の説明
A2|文字を用いる式|letters6|数量関係の一般化と立式
B1|対称・拡大と縮小|mirror point6 scale|作図と対応する点の説明|紙に点対称の模様をかいて半回転させよう。どの点が重なる？
B2|概形と概算|rough6|自分で近似する形を選ぶ
B3|円の面積|circle|公式を導く説明・複合図形
B4|柱の体積|prism|底面を選び体積の求め方を説明
C1|比例・反比例|proportion inverse|グラフを用いた予測・妥当性
C2|比|ratio share|比で表し解き方を比べる
D1|代表値と分布|median mode6 hist6 dots6|二集団の分布比較と批判的検討
D2|起こり得る場合|cases|樹形図や表で網羅を説明`);
  group('s',3,96,`
A1|物の形・種類と重さ|weight3|同じ体積で異素材を比べる|形を変えたねん土。どんなときなら重さが変わるか説明しよう。
A2|風とゴム|forces3|横軸をそろえた走行距離の比較
A3|光と音|forces3 light3|反射・集光、音と振動の観察記録
A4|磁石|magnet|極・磁化の条件を調べる
A5|電気の通り道|lamp|導体の比較・回路作り
B1|昆虫・植物と身の回りの生物|insect plant3|すみかと体、成長の継続観察|身近な植物の葉の形を絵にして、別の葉と比べよう。
B2|太陽と地面|shadow|日なたと日陰の地温・湿り気`);
  group('s',4,100,`
A1|閉じ込めた空気と水|air4 heat4|体積と力を比べる実験の設計
A2|金属・水・空気と温度|heat4 water4|温度と体積・状態の変化をグラフで検討
A3|電流の働き|cells4|電流の測定と回路図
B1|人の体と運動|body4|動物との比較
B2|季節と生物|season4|年間を通した定点観察|同じ木を次の季節に見たらどこが変わるかな。今の様子をかこう。
B3|雨水と地面|soil4|傾きと水の流れ・粒の大きさの比較
B4|天気・気温と自然界の水|temperature weather4|晴天と曇天の気温・結露の実測
B5|月と星|sky4|同時刻・同じ向きでの継続記録`);
  group('s',5,103,`
A1|物の溶け方|solution5|条件別の溶解量や再結晶の考察
A2|振り子|pendulum5|複数回の計測と誤差|振り子の長さだけを変えたい。ほかに何をそろえる？
A3|電流と電磁石|electromagnet5|電流・巻き数の条件制御
B1|発芽・成長と結実|seed5 flower5|条件を一つずつ変えた観察記録
B2|動物の誕生|fish5 birth5|時間を追った変化の比較
B3|流れる水と土地|rain5|上流と下流の比較、増水時の変化
B4|天気の変化|cloud5 rain5|衛星画像・雨量資料による予想`);
  group('s',6,107,`
A1|燃焼|burn6|気体の割合の測定結果からの推論
A2|水溶液|acid6|溶けている気体・金属との反応の考察
A3|てこ|lever6|力の位置と大きさを図で説明
A4|電気の利用|power6|発電・蓄電・条件に応じた制御|人を感知して光る照明にどんな条件をつけると節電できる？
B1|人の体の働き|human6|消化・呼吸と臓器のつながり
B2|植物の栄養と水|plantWater6|対照実験と蒸散の過程
B3|生物と環境|nature6|水・空気・食物循環の関連付け
B4|土地のつくりと変化|rock6 earth6|露頭・地層の資料の読み取り
B5|月と太陽|moon6|モデルを使った見え方の説明`);
  group('g',3,48,`
1|身近な地域・市の様子|map symbols3|自分の市の地形・公共施設と白地図|まちの地図を見て、学校と図書館の位置を方角で言ってみよう。
2|生産と販売|farm shops3|地元にある仕事と他地域との結びつき
3|安全を守る仕事|town safety3|関係機関の連携を地域で調べる
4|市と暮らしの移り変わり|townPast townData3|郷土の聞き取りと年表作り`);
  group('g',4,51,`
1|都道府県・自分の県の特色|pref region atlas4_0 atlas4_1 atlas4_2 land4|各県の地図上の位置と県内の産業
2|水・エネルギー供給と廃棄物|waterTown4|地域の施設・供給経路と再利用
3|自然災害と備え|disaster4|地域の災害史と関係機関の協力
4|文化財と地域の先人|culture4 pioneers4|地元の人物・努力と資料|地元の橋や用水路を一つ選び、だれが何のために造ったか調べよう。
5|特色ある地域|land4 culture4|県内の産業・国際交流などの具体例`);
  group('g',5,55,`
1|国土・地形・気候|japan5 weather5|世界の大陸・海洋と領域、地域比較
2|農業・水産業と食料|farm5 sea5 supply5|複数年の生産と輸入統計|食卓に並ぶ食べ物の産地を二つ調べ、どう届いたか想像しよう。
3|工業と運輸・貿易|industry5|製造工程・輸送経路の比較
4|情報と産業|media5|複数の情報源とデータ活用の事例
5|防災・森林と公害|forest5 landscape5|公害の具体例と人々の取組`);
  group('g',6,59,`
1|憲法・政治・地方自治と税|constitution6 gov6 public6|地域の予算と政策決定の事例
2ア|狩猟採集・農耕・古墳|early6 h01|遺跡を根拠に変化を説明
2イ|大陸文化と国づくり|early6 h02|仏教や法と政治の変化
2ウ|貴族と日本の文化|early6 h03|文化財の比較
2エ|武士・幕府と元の襲来|warriors6 h04|武士と土地の関係
2オ|室町文化|warriors6 h05|現代に残る文化を探す
2カ|戦国・海外交流と統一|warriors6 h06|海外交流による変化
2キ|江戸幕府と身分・対外関係|warriors6 h07|当時の多様な人々の生活
2ク|町人文化・新しい学問|h08|交通網や出版との関係
2ケ|開国・明治維新|modern6 h09|近代化と人々の生活
2コ|憲法・戦争と近代産業|modern6 h10|近隣諸国との関係と近代文化
2サ|戦争・戦後と国際復帰|modern6 h11|国内外の経験を複数の史料から考察
2シ|史料・年表を使う技能|timeLine6|史料の出典と年表の自作|歴史の出来事を三つ紙に並べよう。前と後で暮らしはどう変わった？
3|世界の国々と日本・国際協力|world6 global6|具体的な国の学校や日常生活と比較`);
  const kanji=g=>[0,1,2,3].map(i=>'kanjiSet'+g+'_'+i).join(' ');
  group('j',12,30,`
知1|言葉・文字・文の組み立て|kanaPic kanaFill kata particles kanji1 phraseJP punct katakanaAll kanji kanji2 antonym quotes small1 sounds1 subject2 verb2 ${kanji(1)} ${kanji(2)}|書き取り・筆順、音読と発音
知2|順序・共通と違い|orderJP|メモと情報の整理
知3|伝統・書写・読書||昔話・言葉遊び、硬筆の運筆|すきな おはなしの だいを ていねいに かいて よもう。
A|話す・聞く||相手への問い返しと順番に話す経験|きょうの できごとを ひとつ はなそう。きいた ひとは しつもんを ひとつ！
B|書く|punct quotes|経験を書く・読み返す・共有|「いつ」「なにをした」「どうおもった」を つないで にっきを かこう。
C|読む|jpFirst placeJP jpSentence orderJP mindJP storyName|まとまった物語・説明文と感想`);
  group('j',34,33,`
知1|言葉・文字・文法・辞典|how kanji3 radical dictionary roman kanjiContext0 vocabularyContext0 structure0 compounds link kanji4 dictOrder wordRelations0 refer3 ${kanji(3)} ${kanji(4)}|漢字の書きとローマ字入力・国語辞典の利用
知2|理由・事例と引用|readingAdvanced0|出典・図で整理する技能
知3|短歌・俳句・慣用表現・書写|proverbs poem4|短歌の音読、毛筆・硬筆、読書の広がり|好きな季節の景色を五・七・五の音で表してみよう。
A|話す・聞く||聞き取った要点、質問と話合い|一人が一分話そう。聞いた人は大事なことを二つメモして伝えよう。
B|書く|paragraph3 edit4|段落を分けた作文・推敲と共有|好きな遊びとその理由を二つの段落にして、読んでもらおう。
C|読む|readingAdvanced0 notice feeling passageEvidence0 paragraph3|長い文章での要約・登場人物の変化`);
  group('j',56,36,`
知1|言葉・語彙・文法・敬語|kanji5 kanjiContext1 vocabularyContext1 structure1 wordRelations1 polite kanji6 kanjiContext2 vocabularyContext2 structure2 wordRelations2 honor ${kanji(5)} ${kanji(6)}|漢字の書き、文章中での語句の運用
知2|情報・原因と結果・資料|readingAdvanced1 readingAdvanced2 sources6|複数資料を比較して関係付ける
知3|古典・書写・読書|idioms fourWords classics5|古文・漢文の音読、仮名・漢字の配列と書写|教科書の古典を声に出し、今の言い方とリズムを比べよう。
A|話す・聞く||意見を聞き合い、違いを整理して結論を出す|明日の過ごし方について二人で案を出そう。共通点と違いは？
B|書く|plan5 sources6 revise6|取材・構成・意見文と相互評価|学校をよくする案を理由と例を添えて書こう。読み手の意見で一か所直そう。
C|読む|passageEvidence1 passageEvidence2 readingAdvanced1 readingAdvanced2|長文の論の展開・心情と表現効果の説明`);
  group('e',34,175,`
言語|音と文字・文化の違い|alphabet3 alphabet4 daysEN wordEN_animals wordEN_produce wordEN_sports wordEN_school wordEN_daily wordEN_time|文字の音声識別・文化比較|身近な英語を一つ探そう。日本語の言い方と音はどう違う？
聞|身近な語句と短い話|enListening0 enListening1 engplaceSentence engbeside|音声だけでの理解・動作による応答
対話|やり取り|like have see want talk enSocialDialog0 enInformationDialog0 like3 can4|自分で問い返す練習|Do you like apples? と聞こう。答えた人は好きな物を一つ選んで交代！
発表|自分や身近な物の紹介|like have see want|相手を意識した発話|好きな物を絵にして I like ... と言って見せよう。`);
  group('e',56,158,`
言語|音・文字・語彙・文構造|monthsEN wordEN_places wordEN_feelings wordEN_weather wordEN_world wordEN_jobs wordEN_travel order5|音と綴りの対応、既習語を実際に使う
聞|身近な話の概要・要点|enListening2 enInformationDialog1 enInformationDialog2|音声のみの情報抽出
読|標識・短い文章|signsEN letter6|初見の短文や案内から必要な情報を選ぶ
対話|質問と応答|townEN enSocialDialog1 enInformationDialog1 enSocialDialog2 enInformationDialog2 when5 why6|自分で会話を続ける|誕生日を英語でたずね、答えたら交代しよう。When is your birthday?
発表|経験・夢や考え|dreamEN pastEN why6|聞き手に合わせた即興発話|I want to be ... に理由を一つ加えて発表しよう。
書|文字・語句と文の書写|enSpelling0 enSpelling1 enSpelling2 order5 letter6|大文字小文字、語の間隔を含む手書きと発信|好きな人に Thank you for ... のカードを書こう。語の間はあいている？`);
  group('life',12,114,`
1|学校と友達||校内探検と人との関わり|がっこうの すきな ばしょを えに かいて おしえて。
2|家庭の仕事||家族との生活と自分の役割|おうちの しごと、ひとつ いっしょに やってみよう。
3|身近な地域||地域の人との交流|まちの すきな ばしょと そこに いる ひとの はなしを しよう。
4|公共の場所||実際に施設を使う経験|としょかんで みんなが うれしくなる つかいかたは？
5|季節の変化||季節をまたぐ観察|まどから いまの きせつの いろを みつけよう。
6|身近な物で遊ぶ||作って試し工夫する|かみを おって たつように できるかな？ おりかたを かえてみよう。
7|生き物を育てる||継続した栽培・飼育|そだてている くさばなの きょうの すがたを かこう。
8|伝え合う||相手の反応を受けて伝える|おうちの ひとに ありがとうの えを おくろう。
9|成長の振り返り||過去と現在を結ぶ記録|むかしは できなくて いまは できることを おしえて。`);
  function stages(k,code,name,gap,prompts){
    const pages={music:[118,121,123],art:[131,132,134],pe:[144,147,151]};
    prompts.forEach((prompt,i)=>group(k,[12,34,56][i],pages[k][i],[code,name.split('/')[i]||name.split('/')[0],'',gap,prompt].join('|')));
  }
  stages('music','A1','歌う','指定曲・合唱と表現',[
    'すきな うたを くちずさもう。いちばん たのしい ところは？','歌詞の場面を思い浮かべ、声の強さを変えて歌おう。','同じ一節を二通りの声で歌おう。歌詞に合うのはどちら？']);
  stages('music','A2','楽器で表す','奏法と合奏',[
    'てびょうしで たいこの まねを しよう。','使ったことのある楽器を一つ、音の出し方といっしょに紹介しよう。','合奏で自分が旋律と伴奏のどちらを担当したか、どんな工夫をしたか話そう。']);
  stages('music','A3','音楽をつくる','即興と構成',[
    'てと ひざで じぶんの リズムを つくろう。','手拍子で短いリズムを作り、最後の一音を休みに変えよう。','四拍のリズムを二つ作って、くり返しと変化を組み合わせよう。']);
  stages('music','B1','聴き取る','共通教材・多様な演奏の鑑賞',[
    'すきな きょくで、きこえる おとを まねしてみよう。','好きな曲の同じ旋律がもう一度出る所を見つけよう。','二つの演奏を聴き比べ、音色や速さの違いを伝えよう。']);
  stages('music','共通','音楽の仕組み','音符や休符の読み書きと表現',[
    'うたに あわせて ゆびで はくを うとう。','歌の強くなる所や弱くなる所を絵で表そう。','楽譜の記号を一つ選び、音でどう変わるか表そう。']);
  stages('art','A1ア','造形遊び','材料・場所に働き掛ける',[
    'かみを まるめて ならべよう。なにに みえる？','同じ紙を折ったり丸めたりして、影の形を比べよう。','身近な素材を並べて、小さな街を作ろう。見る向きを変えるとどうなる？']);
  stages('art','A1イ','絵・立体・工作','構想と制作',[
    'ふしぎな はなを かいて なまえを つけよう。','思い出の一場面を絵にして、一番見せたい所を決めよう。','使う人を一人決めて、その人に合う小物入れを設計しよう。']);
  stages('art','A2','材料と表し方','材料・用具を使う技能',[
    'いろえんぴつを ねかせて ぬってみよう。せんが どう かわる？','紙を手でちぎった線と折り目の線を比べよう。','同じ形を違う材料で表して、表面の感じの違いを説明しよう。']);
  stages('art','B1','作品を味わう','鑑賞・対話',[
    'えほんの すきな いろを ゆびさしてみよう。','友達や家族の作品からおもしろい工夫を一つ探そう。','同じ絵を家族と見て、感じ方の違いと理由を話そう。']);
  stages('art','共通','形と色の感じ','自分なりのイメージをもつ',[
    'うれしい いろを ひとつ えらぼう。どんな かたち？','朝と夕方を色だけで表してみよう。','同じ配色でも色の面積を変えると、印象はどう変わる？']);
  group('home',56,138,`
A1|成長と家庭||家族との生活を振り返る|前より一人でできるようになった家の仕事は？
A2|仕事と時間||分担と時間管理|平日の予定を書き、手伝える時間を一つ見つけよう。
A3|地域との関わり||地域との協力|家の暮らしを助けてくれる地域の人について話そう。
A4|家庭の課題と実践||計画・実行と改善|家で不便なことを一つ選び、小さな改善を試して家族に感想を聞こう。
B1|食事の役割||一緒に食べる経験|一緒に食事をするとき、大切にしたいことを話そう。
B2|調理の基礎||実際の調理手順と技能|家族が作った料理を一つ選び、材料と作る順番を聞いて図にしよう。
B3|献立と栄養||栄養の働きを踏まえた献立作成|給食の献立表で、ご飯・汁物・おかずに入る食品を分類しよう。
B4|衣服||洗濯と手入れ|服の表示を家族と見て、洗い方の違いを見つけよう。
B5|布を使った制作||手縫い・ミシンの技能|小物を入れる袋の絵をかき、縫い合わせる所に色をつけよう。
B6|住まい||季節に合う住まい方|夏と冬で部屋の使い方にどんな違いがある？
C1|お金と買物||選択・契約と消費者の役割|同じ品物の大袋と小袋。使い切れる量や単価から選ぶ理由を話そう。
C2|環境||身近な消費の見直し|ごみを減らすために繰り返し使える物を一つ見つけよう。`);
  const pe=(code,name,prompts)=>stages('pe',code,name,'学校等での実技・技能と協力の様子',prompts);
  pe('A','体つくりの遊び/体つくり運動/体つくり運動',[
    'からだを うごかして たのしかった あそびは？','友達と体を動かすとき、どんな声かけがうれしかった？','自分に合った運動を続けるには、どんな工夫ができそう？']);
  pe('B','器械を使う遊び/器械運動/器械運動',[
    'がっこうの うんどうで つかった どうぐを えに しよう。','マット運動の始めと終わりの形を絵にしよう。','授業で挑戦した技を思い出して、次に確かめたい動きを説明しよう。']);
  pe('C','走・跳の遊び/走・跳の運動/陸上運動',[
    'はしる ときと とぶ とき、あしの かたちは どう ちがう？','リレーでバトンを渡すとき、どんなかけ声がよかった？','授業の記録を比べて、前回と違った工夫を一つ探そう。']);
  pe('D','水遊び/水泳運動/水泳運動',[
    'プールの じゅぎょうで おそわった やくそくを はなそう。','プールの授業で水に浮いた物や体の様子を絵にしよう。','学校で習った泳ぎ方の違いを絵で説明しよう。']);
  pe('E','ゲーム/ゲーム/ボール運動',[
    'みんなが あそべる ルールを ひとつ かんがえよう。','ボールを受け取りやすい場所を紙の上で考えよう。','仲間が空いている場所に動く作戦を矢印でかこう。']);
  pe('F','表現リズム遊び/表現運動/表現運動',[
    'てだけで ちょうちょの うごきを まねしよう。','手の動きで強い風と弱い風を表そう。','動きの速さを変えて、波の始まりと終わりを手で表そう。']);
  group('pe',3,149,'G1|生活と健康||健康な生活と周囲の環境|一日の生活の中で、元気にすごせた時間をふり返ろう。');
  group('pe',4,149,'G2|体の発育と発達||思春期や個人差の理解|成長の速さが一人ずつ違うとき、どんな言葉がうれしいかな？');
  group('pe',5,154,`
G1|心の健康||心身のつながりと対処|緊張したときに自分の体がどう感じるか考えよう。
G2|けがの防止||環境の点検と手当の実習|教室の絵をかき、けがにつながりそうな所を家族と探そう。`);
  group('pe',6,154,'G3|病気の予防||予防・地域の保健活動と薬物乱用防止|学校や地域で健康を支える人の仕事を一つ調べよう。');
  group('ethics',123456,167,`
A1|善悪と責任||自分で考え選ぶ|みんなが することは いつも ただしいかな？
A2|正直と誠実||迷いと誠実さ|まちがえたと いいにくい ときは どんな とき？
A3|節度と節制||生活の見直し|もっと あそびたい。やめる じかんは どう きめる？
A4|個性||自己理解|じぶんの すきな ところを ひとつ はなそう。
A5|希望と努力||粘り強く進む|できなかった ことが すこし できた ときの はなしを しよう。
B7|思いやり||相手の立場で考える|ともだちが ひとりで いるよ。どうしたいか どうやって わかる？
B8|感謝||支えへの気付き|きょう だれかに してもらって うれしかった ことは？
B9|礼儀||場に合う振る舞い|すてきな あいさつを されたら どんな きもち？
B10|友情と信頼||互いに支え合う|ともだちと なかなおり したい。なんて いおう？
C12|きまり||きまりの理由を考える|じゅんばんを まつのは どうして？
C13|公正と公平||偏りのない関わり|いつも おなじ ひとが おにだったら どう おもう？
C14|働くことと公共心||集団への貢献|みんなが うれしくなる おしごとって なにかな？
C15|家庭||家庭での役割|おうちの ひとと いっしょに やりたい ことは？
C16|学校生活||仲間と協力する|あたらしい ともだちに がっこうの なにを おしえたい？
C17|伝統・郷土と国||文化に親しむ|まちの おまつりで のこしたい ものは なに？
C18|国際理解||異なる文化を尊重する|ほかの くにの あそびで しりたい ことは？
D19|生命||命の大切さ|ちいさな いのちを みつけて うれしかった ことは？
D20|自然||身近な自然との関わり|きれいな かわを みんなで まもるには？
D21|感動と畏敬||心を動かされた経験|みて おもわず「わあ」と いった ものを おしえて。`);
  group('ethics',3456,169,'B11|相互理解||異なる立場を聞く|意見が正反対の人に、どんな質問をすると理由が分かるかな？');
  group('ethics',56,168,'A6|真理の探究||考えの見直し|信じていたことと違う結果が出たら、どう確かめる？');
  group('ethics',56,172,'D22|よりよい生き方||弱さを認め前に進む|迷った末に勇気を出してよかった経験を思い出そう。');
  group('study',3456,181,`
探1|問いを立てる||学校固有の探究課題|自分の町で不思議だと思うことを一つ、質問の文にしよう。
探2|情報収集||見学・調査・聞き取り|自分の問いを調べるのに、だれに聞き、どの本を使いたい？
探3|整理・分析||異なる情報の比較|調べたことを二つのグループに分けて、見つけた違いを話そう。
探4|まとめ・表現||発表と振り返り|調べたことを一枚にまとめ、聞いた人の質問を次の問いにしよう。`);
  group('group',123456,185,`
学1|学級の話合い||合意形成と実行|みんなで きめた ことを ひとつ はなそう。
学2|日常の生活と適応||関係づくりと生活の改善|クラスで すごしやすく する くふうは？
学3|将来と学び||見通しと振り返り|しょうらい やってみたい ことに つながる べんきょうは？
児1|児童会の役割||学校全体の活動と運営|がっこうを よくする ために みんなが している ことは？
児2|異年齢の交流||違う学年との協働|ほかの がくねんの ひとと どんな あそびが したい？
児3|行事への協力||運営や支援|ぎょうじを おてつだい するとしたら どんな やくが いい？`);
  group('group',456,188,`
ク1|クラブの計画||組織づくりと運営|クラブでやってみたい活動を一つ決め、必要な役割を考えよう。
ク2|クラブでの活動||実際の協働|仲間と一緒だったからできたことは何？
ク3|成果の発表||発表と交流|クラブの楽しさを下の学年に伝える一言を考えよう。`);
  group('group',123456,189,`
行1|儀式||学校での参加|にゅうがくしきの きもちを おもいだそう。
行2|文化||共同制作・発表|はっぴょうかいで すてきだった くふうは？
行3|健康・安全・体育||訓練や運動会への参加|うんどうかいで だれかを おうえんした ときの はなしを しよう。
行4|遠足・宿泊||自然や集団の中での体験|えんそくで ともだちと たすけあった ことは？
行5|勤労・奉仕||地域での活動|みんなで きれいに したい ばしょは どこ？`);
  const activities=rows.filter(r=>r.prompt);
  // No age is collected. Without a parent choice, offer simple non-core
  // activities which work without equipment, school experience or an outing.
  const starter=new Set(['life-12-5','life-12-6','life-12-8','music-12-A3','music-12-共通',
    'art-12-A1ア','art-12-A1イ','art-12-B1','pe-12-F','ethics-123456-B8','ethics-123456-D21']);
  function suggestion(b,done={},grade=0){
    if(!b.visits||b.visits%5)return;
    // Each academic subject uses its own level. Other activities are independent.
    const eligible=activities.filter(r=>{
      if((r.k==='s'||r.k==='g')&&!root.LearningPath.wide(b))return false;
      if(r.k in b.levels)return r.grades.includes(b.levels[r.k]);
      return grade?r.grades.includes(grade):starter.has(r.id);
    });
    // Spread topics out so a new family sees different subjects in the first weeks.
    const queue=[];
    const buckets=Object.keys(subjects).map(k=>eligible.filter(r=>r.k===k));
    while(buckets.some(x=>x.length))for(const bucket of buckets)if(bucket.length)queue.push(bucket.shift());
    if(!queue.length)return;
    const start=(b.visits/5-1)%queue.length;
    return queue.slice(start).concat(queue.slice(0,start)).find(x=>!done[x.id]);
  }
  root.UnitCatalog={subjects,rows,activities,suggestion};
})(globalThis);
