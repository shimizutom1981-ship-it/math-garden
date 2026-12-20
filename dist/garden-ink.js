(function(root){
  'use strict';
  // A point only needs four base-36 digits. No pressure or timing history.
  const S=root.GardenStudio,{own,uint,list,keys}=S;
  root.GardenStrokes=Object.create(null);
  const hiragana='あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽぁぃぅぇぉゃゅょっ';
  const katakana=Array.from(hiragana,c=>String.fromCharCode(c.charCodeAt(0)+96)).join('')+'ヴ';
  const tabs=['ひらがな','カタカナ',...Array.from({length:6},(_,i)=>'小'+(i+1))];
  let index;
  function catalogue(){
    if(index)return index;
    const groups=[hiragana,katakana],examples={};
    for(let grade=1;grade<=6;grade++){
      let chars='';
      for(let part=0;part<4;part++){
        const t=root.PathTopics['kanjiSet'+grade+'_'+part];
        for(let i=0;i<t.size;i++){
          const card=t.make(i),word=root.GardenTutor.term(card);
          for(const ch of word.match(/\p{Script=Han}/gu)||[]){
            if(own(examples,ch))continue;
            chars+=ch;
            examples[ch]={word,reading:card.answer};
          }
        }
      }
      groups.push(chars);
    }
    return index={groups,examples,letters:groups.join('')};
  }
  const pack=n=>Math.max(0,Math.min(1000,Math.round(n))).toString(36).padStart(2,'0');
  const maxStrokes=90,maxPoints=128;
  function encode(kind,color,points){
    let coords=points;
    if(points.length>maxPoints){
      const stride=(points.length-1)/(maxPoints-1);
      coords=Array.from({length:maxPoints},(_,i)=>points[Math.round(stride*i)]);
    }
    return kind+color+coords.map(([x,y])=>pack(x)+pack(y)).join('');
  }
  function points(s){
    const a=[];
    for(let i=2;i<s.length;i+=4)a.push([parseInt(s.slice(i,i+2),36),parseInt(s.slice(i+2,i+4),36)]);
    return a;
  }
  function validLine(s){
    if(typeof s!=='string'||s.length>maxPoints*4+2||!/^([plc])[012](?:[0-9a-z]{4})+$/.test(s))return false;
    if(s[0]!=='p'&&s.length!==10)return false;
    for(let i=2;i<s.length;i+=2)if(parseInt(s.slice(i,i+2),36)>1000)return false;
    return true;
  }
  const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v);
  function hit(s,p,r=27){
    const a=points(s);
    if(s[0]==='c')return Math.abs(distance(a[0],p)-distance(a[0],a[1]))<=r;
    let [x,y]=a[0];
    if(distance([x,y],p)<=r)return true;
    for(const [u,v] of a.slice(1)){
      const dx=u-x,dy=v-y;
      const k=Math.min(1,Math.max(0,((p[0]-x)*dx+(p[1]-y)*dy)/(dx*dx+dy*dy||1)));
      if(distance([x+k*dx,y+k*dy],p)<=r)return true;
      x=u;y=v;
    }
    return false;
  }

  const math={
    add:['たし算',[[27,8],[36,27],[48,39],[65,47],[173,58],[259,166],[306,298],[475,386],[768,455],[896,284]]],
    sub:['ひき算',[[15,7],[32,16],[52,18],[73,49],[143,28],[265,127],[540,315],[600,246],[713,568],[920,438]]],
    mul:['かけ算',[[13,3],[24,4],[36,7],[62,9],[135,6],[23,12],[32,24],[47,35],[65,48],[83,76]]],
    div:['わり算',[[48,2],[63,3],[72,3],[85,4],[95,6],[156,3],[248,4],[315,7],[426,8],[941,9]]],
    frac:['分数',[[1,5,2,5],[5,7,-2,7],[2,6,1,6],[1,2,1,3],[3,4,-1,2],[1,6,1,4],[5,6,-1,3],[2,5,1,10],[3,4,-1,6],[5,8,1,4]]],
    shape:['作図',[
      ['あかい 点から 右に 6マス、下に 4マスの 長方形を かこう。','M200 300H800V700H200Z',[200,300],'横が6マス、たてが4マス。角はどれも直角だね。'],
      ['あかい 点から 右と 下に 5マスずつの 正方形を かこう。','M200 200H700V700H200Z',[200,200],'4本の辺が5マスずつで、4つの角がどれも直角だね。'],
      ['あかい 点から 右に 6マス、上に 4マスの 辺を かいて、直角三角形に しよう。','M200 700H800L200 300Z',[200,700],'横の辺と たての辺が あかい点で直角に交わるよ。'],
      ['あかい 点を 中心に、半径 3マスの 円を かこう。','M500 200A300 300 0 1 1 500 800A300 300 0 1 1 500 200',[500,500],'中心から どこまで測っても 3マス。直径は 6マスだよ。'],
      ['あかい 点から 右へ 6マスの 底辺。真ん中から 4マス上に 頂点がある 二等辺三角形を かこう。','M200 700H800L500 300Z',[200,700],'頂点から底辺の両端までの長さが同じだね。'],
      ['あかい 点から 右に 5マスの 辺。残りの2点は 両端から 右に 2マス、上に 4マス。平行四辺形を かこう。','M100 700H600L800 300H300Z',[100,700],'向かい合う辺が2組とも平行になるよ。']
    ]],
    free:['じゆうな 紙',[[]]]
  };
  const text=(x,y,s,size=110,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="${anchor}">${s}</text>`;
  const path=d=>`<path d="${d}" stroke="currentColor" fill="none" stroke-width="7" stroke-linecap="round"/>`;
  const dot=([x,y])=>`<circle cx="${x}" cy="${y}" r="17" fill="#cf5339"/>`;
  const digits=(n,y,x=780,step=140,h=112)=>Array.from(String(n)).reverse().map((v,i)=>text(x-i*step,y,v,h)).join('');
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const fraction=(x,y,a,b)=>text(x,y-18,a,78)+path(`M${x-63} ${y}h126`)+text(x,y+80,b,78);
  function exercise(key,i){
    const [a,b,c,d]=math[key][1][i];
    if(key==='free')return {prompt:'かいたり、けしたり。すきに つかおう。',base:'',layer:'',why:''};
    if(key==='shape')return {prompt:a,base:dot(c),layer:path(b),why:d};
    if(key==='frac'){
      const l=b*d/gcd(b,d),x=a*l/b,y=c*l/d,u=gcd(x+y,l),op=c>0?'＋':'−';
      const pair=(h,a,b,c,d)=>fraction(340,h,a,b)+text(480,h+30,op,80)+fraction(620,h,Math.abs(c),d);
      const base=pair(150,a,b,c,d)+text(165,415,'＝',90)+text(165,660,'＝',90);
      const layer=pair(385,x,l,y,l)+fraction(340,630,x+y,l)+
        (u>1?text(495,660,'＝',90)+fraction(660,630,(x+y)/u,l/u):'');
      const why=(b===d?'分母はそのまま。':'分母を '+l+' にそろえるよ。')+
        `分子は ${x} ${op} ${Math.abs(y)} で ${x+y}。`+(u>1?`上下を${u}でわって約分しよう。`:'');
      return {prompt:'とちゅうの 式も 書いてみよう。',base,layer,why,result:[(x+y)/u,l/u]};
    }
    if(key==='div'){
      const s=String(a),left=800-126*(s.length-1);
      const base=digits(a,276,800,126,90)+text(left-194,276,b,90)+path(`M${left-93} 302q55 -86 0 -134H873`);
      let layer='',remainder=0,y=276,started=false;
      const steps=[];
      for(const [j,k] of Array.from(s).entries()){
        const n=remainder*10+Number(k),q=Math.floor(n/b),x=left+126*j;
        remainder=n%b;
        if(!started&&!q)continue;
        if(started)layer+=text(x,y,k,84);
        started=true;
        layer+=text(x,133,q,90)+digits(b*q,y+99,x,126,84)+path(`M${x-192} ${y+122}h256`);
        y+=214;
        if(remainder||j===s.length-1)layer+=digits(remainder,y,x,126,84);
        steps.push(`${n}の中に${b}は${q}こ`);
      }
      return {prompt:`${a} ÷ ${b}　たてる、かける、ひく、おろす。`,base,layer,
        why:steps.join('。')+`。${b} × ${Math.floor(a/b)} ＋ ${remainder} ＝ ${a} で確かめよう。`,result:[Math.floor(a/b),remainder]};
    }
    const op=key==='add'?'＋':key==='sub'?'−':'×';
    const base=digits(a,272)+digits(b,416)+text(275,415,op,100)+path('M174 463H862');
    let layer='',why='',result;
    if(key==='mul'){
      result=a*b;
      if(b<10){
        const unit=a%10*b;
        layer=digits(result,598);
        why=`一の位は ${a%10} × ${b} ＝ ${unit}。`+(unit>=10?`${Math.floor(unit/10)} を十の位にくり上げるよ。`:'')+`答えは ${result}。`;
      }else{
        const x=a*(b%10),y=a*Math.floor(b/10);
        layer=digits(x,592)+digits(y,732,640)+path('M174 770H862')+digits(result,906);
        why=`${a} × ${b%10} ＝ ${x}。次の段は1つ左から。${x} ＋ ${y*10} ＝ ${result}。`;
      }
    }else{
      const plus=key==='add';
      result=plus?a+b:a-b;
      const top=Array.from(String(a),Number).reverse(),bottom=Array.from(String(b),Number).reverse();
      const change=[];
      let carry=0;
      for(let j=0;j<top.length;j++){
        const x=780-140*j,n=top[j],m=bottom[j]||0;
        if(plus){
          const v=n+m+carry;
          carry=v>=10?1:0;
          if(carry){layer+=text(x-140,133,'1',70);change.push(v+' から 1つ くり上げる')}
        }else{
          const adjusted=n-carry;
          carry=adjusted<m?1:0;
          const current=adjusted+carry*10;
          if(current!==n){
            layer+=path(`M${x-45} 263l90 -75`)+text(x,133,current,70);
            if(carry)change.push(`${current} − ${m} ＝ ${current-m}`);
          }
        }
      }
      layer+=digits(result,602);
      why=(change.length?change.join('。')+'。':'')+`${a} ${op} ${b} ＝ ${result}。`;
    }
    return {prompt:`${a} ${op} ${b}　くらいを そろえよう。`,base,layer,why,result};
  }

  const validLines=lines=>list(lines,maxStrokes,validLine);
  const letter=v=>typeof v==='string'&&v.length===1&&catalogue().letters.includes(v);
  const mathId=v=>typeof v==='string'&&Object.keys(math).some(k=>k!=='free'&&math[k][1].some((_,i)=>k+i===v));
  function valid(s){
    if(!keys(s,['chars','checked','pages'])||!S.distinct(s.chars,1300,letter)||
       !S.distinct(s.checked,100,mathId)||!keys(s.pages,['write','math','free','memo']))return false;
    return Object.entries(s.pages).every(([type,page])=>
      keys(page,['key','at','lines'])&&validLines(page.lines)&&(
        type==='write'?letter(page.key)&&page.at===0:
        type==='math'?own(math,page.key)&&page.key!=='free'&&uint(page.at,math[page.key][1].length-1):
        type==='memo'?typeof page.key==='string'&&page.key.length<=110&&/^[a-zA-Z0-9_.-]+$/.test(page.key)&&page.at===0:
        page.key==='free'&&page.at===0));
  }
  function report(s){
    if(!s.chars.length&&!s.checked.length)return '';
    const kana=s.chars.filter(ch=>hiragana.includes(ch)||katakana.includes(ch)).length;
    return '<p><b>見本と比べた練習</b><br>かな '+kana+'字 ・ 漢字 '+(s.chars.length-kana)+'字 ・ 算数 '+s.checked.length+
      '問。自分で確認した種類の数です。字形や筆順、途中式の正誤は判定していません。</p>';
  }
  const blank=()=>({chars:[],checked:[],pages:{}});
  root.GardenInk={tabs,catalogue,math,exercise,encode,points,hit,maxStrokes,maxPoints,distance,validLine,validLines,valid,blank,letter};
  S.register({id:'ink',tiles:[['write','もじを かく','なぞる ・ おぼえて かく'],['math','さんすうノート','ひっさん ・ ずけい']],
    valid,blank,report,count:(s,k)=>k==='write'?s.chars.length:s.checked.length,
    mount:ctx=>root.GardenInkUI(ctx)});
  S.types.set('memo',S.types.get('math'));
})(globalThis);
