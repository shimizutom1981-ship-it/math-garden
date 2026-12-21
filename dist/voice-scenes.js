/* Narration outside the course. Only the fixed book, scene or activity is read.
   The child's drawings, writing, name, play log and album are never inputs. */
(function(root){
  'use strict';
  const sentences=(...lines)=>lines.filter(Boolean).map(s=>/[.。？！?!]$/.test(s)?s:s+'。').join('');
  function book(b,phase,day){
    const order=n=>GardenReading.options(b.id,n,day);
    switch(phase){
      case 1:return sentences(b.ask,...order(1).map(i=>b.choices[i]));
      case 2:return sentences(b.clue,...b.paragraphs);
      case 3:return sentences('お話の順に選んでみよう。',...order(3).map(i=>b.order[i]));
      default:return sentences(b.title,...b.paragraphs);
    }
  }
  function scene(s,step,picks){
    if(!step)return s.intro;
    if(step===1)return sentences(s.results[picks[0]],s.event);
    return Array.isArray(s.end)?s.end[picks[1]]:s.end;
  }
  function experiment(id,goal,result){
    const text=sentences(goal,result);
    return id==='lamp'?text.replace(/＋/g,'プラス').replace(/−/g,'マイナス'):text;
  }
  function atlas(p,map){
    const A=GardenAtlas;
    return map?sentences('はてなの場所は、どこかな？',...A.choices(p.id).map(i=>A.get(i).kana)):
      sentences(p.kana,p.text,p.question,...A.sort([0,1,2],p.id+p.area*2).map(i=>p.options[i]));
  }
  function industry(k,n){
    const steps=GardenTown.industries[k].steps,step=steps[n];
    return sentences(n?steps[n-1][6]:'',step[2],...GardenAtlas.sort(step.slice(3,6),GardenTown.lines.indexOf(k)+n+1));
  }
  function history(n){
    const [era,,kana,,text,question,...opts]=GardenTown.history[n];
    return sentences(era,kana,text,question,...GardenAtlas.sort(opts,n+Math.floor(n/3)));
  }
  // Spoken examples are full sentences. The screen keeps the open-ended
  // sentence stem that families can complete in their own way.
  const examples={
    'e-34-対話':['Do you like apples?','今度は、好きなものを一つ選んで、交代で聞いてみよう。'],
    'e-34-発表':['I like apples.','好きなものを絵に描いて、英語で伝えてみよう。'],
    'e-56-対話':['When is your birthday?','誕生日を英語で聞いてみよう。答えたら交代だよ。'],
    'e-56-発表':['I want to be a teacher.','自分がなりたいものと、その理由を一つ伝えてみよう。'],
    'e-56-書':['Thank you for your help.','お礼のカードを書いてみよう。単語の間はあいているかな？']
  };
  function family(activity){
    const example=examples[activity.id];
    return example?{model:example[0],text:example[1],role:'talk'}:{text:activity.prompt,role:'talk'};
  }
  root.NiwatchiScenes={book,scene,experiment,atlas,industry,history,family};
})(globalThis);
