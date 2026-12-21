
// Usage: node write-strokes.cjs /path/to/kanjivg (checkout tag r20260714).
// Only KanjiVG-derived path data is in dist/strokes/. No SVG script or
// arbitrary XML content is copied. Loading by group keeps the first tap fast.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const [source]=process.argv.slice(2);
if(!source)throw Error('Supply the local KanjiVG r20260714 checkout directory.');
const out='dist/strokes';
fs.mkdirSync(out,{recursive:true});
const context={PathTopics:{},GardenTutor:{term:t=>t.art.slice(1,-1)}};
context.GardenKit={
  add:(id,title,guide,size,make)=>context.PathTopics[id]={size,make},
  words:s=>s,qa:(text,art,answer)=>({art,answer}),row:()=>{},intro:()=>{}
};
for(const file of ['path-kanji','garden-studio','garden-ink']){
  vm.runInNewContext(fs.readFileSync('dist/'+file+'.js','utf8'),context,{filename:file+'.js'});
}
const groups=context.GardenInk.catalogue().groups;
const header=`/* Stroke data adapted from KanjiVG r20260714, https://kanjivg.tagaini.net/
 * Copyright (C) 2009/2010/2011 Ulrich Apel. CC BY-SA 3.0.
 * https://creativecommons.org/licenses/by-sa/3.0/ — see LICENSE.txt.
 * Stroke paths grouped by teaching level. See write-strokes.cjs. */`;
for(const [i,chars] of groups.entries()){
  const lines=[];
  for(const ch of chars){
    const id=ch.codePointAt(0).toString(16).padStart(5,'0');
    const svg=fs.readFileSync(path.join(source,'kanji',id+'.svg'),'utf8');
    assert.ok(svg.includes('viewBox="0 0 109 109"'));
    const paths=Array.from(svg.matchAll(/<path[^>]*?\sid="kvg:\w+-s(\d+)"[^>]*?\sd="([^"]+)"/g),([,n,d],j)=>{
      assert.equal(j+1,Number(n),ch);assert.match(d,/^[MmLlCcSsQqVvHhTtZz0-9., \-]+$/u,ch);
      return d.trim();
    });
    assert.equal(paths.length,svg.match(/<path /g).length,ch);
    assert.ok(paths.length>=1&&paths.length<40,ch);
    lines.push(`"${ch}":${JSON.stringify(paths)}`);
  }
  fs.writeFileSync(path.join(out,`${i}.js`),`${header}\nglobalThis.GardenStrokes[${i}]={\n${lines.join(',\n')}\n};\n`);
  console.log(context.GardenInk.tabs[i],chars.length);
}
fs.writeFileSync(path.join(out,'LICENSE.txt'),fs.readFileSync(path.join(source,'COPYING'),'utf8').split('\n').map(s=>s.trimEnd()).join('\n').trimEnd()+'\n');
