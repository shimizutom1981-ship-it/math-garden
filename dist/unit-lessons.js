/* Additional practice. Existing topic keys and problem indices remain stable. */
(function(root){
  'use strict';
  const {add,intro,words,row,qa,others}=root.GardenKit;
  const extra={};
  function lesson(key,id,title,n,make){
    const example=make(0);
    add(id,title,intro(example.text,example.art,row(example.answer),example.hint,'たしかめる'),n,make);
    (extra[key]??=[]).push(id);
  }
  function cards(key,id,title,ask,rule,source){
    const pairs=source.split('|').map(x=>x.split('='));
    if(pairs.some(x=>x.length!==2||!x.every(Boolean))||new Set(pairs.map(p=>p[1])).size<3)throw Error(id);
    lesson(key,id,title,pairs.length,i=>{
      const [clue,a]=pairs[i];
      return qa(ask,words(clue),a,others(pairs,i,p=>p[1]),rule+'　答えは「'+a+'」。');
    });
  }
  root.UnitKit={extra,lesson,cards};
})(globalThis);
