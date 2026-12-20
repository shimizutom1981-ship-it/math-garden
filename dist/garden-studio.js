
/* The atelier belongs to one child. The regular lesson, mastery scores, exams
   and rewards do not consume or modify work created here. */
(function(root){
  'use strict';
  const parts=[],types=new Map();
  const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  const uint=(n,max=999999)=>Number.isInteger(n)&&n>=0&&n<=max;
  const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  const keys=(o,allowed)=>obj(o)&&Object.keys(o).every(k=>allowed.includes(k));
  const list=(a,n,test)=>Array.isArray(a)&&a.length<=n&&a.every(test);
  const distinct=(a,n,test)=>list(a,n,test)&&new Set(a).size===a.length;
  function register(part){
    if(parts.some(p=>p.id===part.id))throw Error(part.id);
    parts.push(part);
    for(const [key] of part.tiles){
      if(types.has(key))throw Error(key);
      types.set(key,part);
    }
  }
  function valid(s){
    return s==null||keys(s,['version','news',...parts.map(p=>p.id)])&&s.version===1&&
      (!own(s,'news')||root.GardenReading.validNews(s.news))&&
      parts.every(p=>!own(s,p.id)||p.valid(s[p.id]));
  }
  function tiles(p){
    return parts.flatMap(part=>part.tiles.map(([id,title,caption])=>
      ({id,title,caption,score:p.studio?.[part.id]?part.count(p.studio[part.id],id):0})));
  }
  // Show what a transfer will contain without exposing drawings or text.
  function contents(p){
    const s=p?.studio;
    if(!s)return '';
    if(!valid(s))return 'アトリエの一部を読み取れません。古い控えも保管してください。';
    const rows=[];
    const pages=Object.values(s.ink?.pages||{}).filter(page=>page.lines.length).length;
    const posts=s.reading?.posts.length||0,drafts=Object.keys(s.reading?.drafts||{}).length;
    if(pages)rows.push('手書き '+pages+'ページ');
    if(posts)rows.push('作文・手紙など '+posts+'件');
    if(drafts)rows.push('下書き '+drafts+'件');
    return rows.join(' ・ ');
  }
  function report(p){
    if(!p.studio)return '';
    const inventory=contents(p);
    if(!valid(p.studio))return '<p>'+inventory+'</p>';
    const blocks=parts.map(part=>p.studio[part.id]&&part.report(p.studio[part.id])).filter(Boolean);
    const detail=inventory?'<p>保存した作品　'+inventory+'</p>':'';
    return blocks.length||detail?'<section class="lab-report"><h3>アトリエでの体験</h3>'+detail+blocks.join('')+
      '<small>これまでの練習の記録です。通常の学習の正答率や進級には使いません。</small></section>':'';
  }
  root.GardenStudio={register,types,valid,tiles,contents,report,obj,uint,keys,list,distinct,own};
})(globalThis);
