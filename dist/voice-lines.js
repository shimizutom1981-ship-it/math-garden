/* Script for both write-niwatchi-voices.py and runtime. Each row goes from
   introductory to upper primary. Never add names, free input or learner records. */
(function(root){
  'use strict';
  const lines={
    hello:[
      ['こんにちは。一緒に遊ぼう！','会えてうれしいな。','今日は何をしようか？'],
      ['こんにちは。一緒に始めよう。','やあ、何から始める？','今日は何をしようか？'],
      ['こんにちは。今日は何から始める？','一緒に始めよう。','やあ、会えてうれしいよ。']
    ],
    quick:[
      ['やったね！','いいね！','そうそう！','ぴったり！'],
      ['あってるよ！','そうそう！','ばっちり！','やったね！'],
      ['そのとおり。','あってるよ。','いいね。','正解！']
    ],
    right:[
      ['そうそう、あってるよ！','やったね！','うん、ぴったり！'],
      ['うん、そのとおり！','ばっちりだね！','そうそう、あってるよ！'],
      ['うん、そのとおり。','あってるね。','そう、正解！']
    ],
    retry:[
      ['もう一度、見てみようか。','一緒に考えよう。','ゆっくりでいいよ。'],
      ['一緒に考えてみよう。','もう一度、見てみようか。','ちょっと見直してみよう。'],
      ['もう一度、確かめよう。','一緒に考えてみよう。','どこが違うかな？']
    ],
    recovered:[
      ['できたね！','今度はぴったり！','うん、できた！'],
      ['できたね！','考え直して、解けたね。','今度はあってるよ！'],
      ['うん、解けたね。','もう一度考えたね。','見直して、できたね。']
    ],
    hint:[
      ['ここを見てみよう。','ここからどうかな？','一緒に見よう。'],
      ['ここに注目してみて。','まず、ここから考えよう。','ここが手がかりだよ。'],
      ['ここに注目しよう。','手がかりはここだよ。','まずはここから。']
    ],
    narrow:[
      ['残った中から、選んでみよう。','どっちが合うかな？','二つを見くらべてみよう。'],
      ['残った二つ、どこが違うかな？','一つずつ当てはめてみよう。','どちらがぴったりかな？'],
      ['候補は二つ。違いを見てみよう。','条件に合うのはどちらかな？','残った二つを比べてみよう。']
    ],
    review:[['一緒に思い出そう。','おさらいしてみようか。','覚えているかな？']],
    finish:[
      ['おつかれさま。また遊ぼうね！','一緒にできて、うれしいな。','おしまい。また会おうね！'],
      ['一緒に勉強できたね！','おつかれさま。また遊ぼうね！','ここまでだね。またね！'],
      ['おつかれさま。また一緒にやろう。','一緒に学べて楽しかったよ。','今日はここまで。またね。']
    ],
    advance:[['次の学年に進んだよ！','進級だね。おめでとう！','次の学年の勉強が始まるね。']],
    bouquet:[['花束ができたよ！','見て、花束になったよ。','わあ、花束だね！']],
    bloom:[['お花が咲いたよ！','見て、花が咲いたよ。','きれいに咲いたね。']],
    pet:[['なでてくれて、ありがとう。','ふふっ、くすぐったいよ。','もうちょっと、なでてくれる？','気持ちいいなあ。']],
    meal:[['おいしいね！','ごちそうさま！','ありがとう。おいしかったよ。']],
    adventure:[['ゴールだよ。おつかれさま！','ゴールに着いたね！','やったね。ゴールだよ！']]
  };
  const band=grade=>grade<=0?0:grade<=2?1:2;
  // UI state only. Revisiting a child preserves the rotation without touching their save.
  const sessions=new WeakMap();
  function pick(owner,event,grade=1){
    let state=sessions.get(owner);
    if(!state){state={last:'',cursors:{}};sessions.set(owner,state)}
    const choices=lines[event][band(grade)]||lines[event][0];
    let index=(state.cursors[event]||0)%choices.length;
    const plain=line=>line.replace(/[。！？、 ]/g,'');
    if(plain(choices[index])===plain(state.last))index=(index+1)%choices.length;
    state.cursors[event]=index+1;
    return state.last=choices[index];
  }
  root.NiwatchiLines={lines,band,pick};
})(globalThis);
