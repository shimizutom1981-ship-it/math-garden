// Print QA sheets from the real vector library and the real fitting renderer.
// Only this local QA harness lays out more than a single shelf at a time.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const folder=process.env.SCREEN_DIR;
if(folder)fs.mkdirSync(folder,{recursive:true});
const style=[
  'body{background:#f4f3e9!important;margin:0!important;padding:0!important;max-width:unset!important}',
  'body>*:not(.sheet):not(svg){display:none!important}',
  '.sheet{padding:24px 33px 32px;background:#f4f3e9;color:#19473b;font:16px/1.4 "Noto Sans CJK JP",sans-serif}',
  '.sheet h1{font-size:27px;margin:0 0 12px;display:flex;align-items:center;justify-content:space-between}',
  '.sheet h1 b{font-size:16px;font-weight:550;color:#686343}',
  '.sheet h2{font-size:21px;margin:14px 0 8px;color:#265f4d;display:flex;align-items:center;gap:12px}',
  '.sheet h2::after{content:"";height:1px;background:#abc1ab;flex:1}',
  '.sheet .qa-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}',
  '.sheet .qa-unit{display:grid;justify-items:center;align-content:start;gap:2px;border-radius:15px;background:#fffef8;min-width:0;padding:9px 3px 10px}',
  '.sheet .qa-unit>.fl-art{width:100%;height:103px;display:block;margin-bottom:3px}',
  '.sheet .qa-unit strong{font-size:14px;line-height:1.35;text-align:center;padding:0 2px;overflow-wrap:anywhere}',
  '.sheet .qa-price{display:flex;align-items:center;justify-content:center;font-size:13px;gap:7px;color:#6f5822}',
  '.sheet .qa-price b{font-size:12px}',
  '.sheet .qa-price svg{height:15px;width:15px;margin-right:-5px}',
  '.sheet .qa-fit{grid-template-columns:repeat(6,minmax(0,1fr))}',
  '.sheet .qa-fit .fl-fit,.sheet .qa-fit .fl-space{border:0;width:100%;border-radius:13px}',
  '.sheet .qa-fit .fl-fit>.pet-scene{width:100%;max-width:100%}',
  '.sheet .qa-fit .qa-unit{padding:4px 4px 8px;gap:5px}',
  '.sheet .qa-combos{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}',
  '.sheet .qa-combos .qa-unit{border-radius:23px;padding:9px}',
  '.sheet .qa-combos .fl-fit{border-radius:20px}',
  '.sheet .qa-combos .qa-unit strong{font-size:18px;line-height:1.9}',
  '.sheet .qa-combos .qa-unit small{font-size:14px;color:#5c5848;margin-bottom:8px}'
].join('\n');
async function inspect(p){
  return p.evaluate(async()=>{
    const C=FlowerCatalog,A=FlowerArt;
    const studio=document.querySelector('.sheet');
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=128;
    const context=canvas.getContext('2d',{willReadFrequently:true});
    const silhouettes=new Map();
    const defs=document.querySelector('#fl-gold').parentElement.outerHTML;
    window.qaOutside=async(src,view)=>{
      // getBBox() overestimates the extent of rotated ellipses in some
      // engines. Draw beyond the frame to distinguish real cut pixels.
      const margin=40;
      const w=view.width+2*margin,h=view.height+2*margin;
      const test=document.createElement('canvas');test.width=w;test.height=h;
      const ctx=test.getContext('2d');
      const enlarged=src.replace(/viewBox="[^"]+"/,'viewBox="'+[view.x-margin,view.y-margin,w,h].join(' ')+'"');
      const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(enlarged);
      await img.decode();ctx.drawImage(img,0,0,w,h);
      const pixels=ctx.getImageData(0,0,w,h).data;
      let lost=0;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x<margin||y<margin||x>=w-margin||y>=h-margin)&&pixels[4*(y*w+x)+3]>16)lost++;
      return lost;
    };
    const bad=[],clipping=[],similar=[];
    const ranks=['N','R','SR','SSR','UR'];
    const order=i=>C.wearSlots.concat(C.roomSlots).indexOf(i.slot)*10+ranks.indexOf(i.rarity);
    const groups=Object.entries(C.series).map(([key,label])=>
      [label,C.groups[key].slice().sort((a,b)=>order(a)-order(b)).map(i=>i.id)]);
    groups.push(['おくりもの・はじめのおへや',C.extras.map(i=>i.id)]);
    for(const item of C.all){
      const id=item.id;
      const icon=A.icon(id);
      if(!icon)throw Error('Empty: '+id);
      // SVG as an independently decoded image catches invalid paths, unresolved
      // gradients and wholly transparent pieces. A binary mask ignores colour.
      const src=icon.replace(/(<svg[^>]*>)/,'$1'+defs);
      const image=new Image();
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);
      await image.decode();
      context.clearRect(0,0,128,128);context.drawImage(image,0,0,128,128);
      const pixels=context.getImageData(0,0,128,128).data;
      const mask=new Uint8Array(128*128);
      let count=0;
      for(let n=0;n<mask.length;n++)count+=(mask[n]=Number(pixels[n*4+3]>80));
      if(count<100)bad.push([id,count]);
      // Tiles intentionally share a rectangular outside, with distinct
      // internal geometry verified by test-flower-store.cjs.
      const tile=item.slot==='wall'||item.slot==='floor';
      for(const [other,b] of silhouettes){
        if(tile||C.get(other).slot!==item.slot)continue;
        let overlap=0,union=0;
        for(let n=0;n<mask.length;n++){overlap+=mask[n]&b[n];union+=mask[n]|b[n]}
        if(overlap/union>.985)similar.push([other,id,+((overlap/union).toFixed(3))]);
      }
      silhouettes.set(id,mask);
      studio.innerHTML=icon;
      const svg=studio.firstElementChild,view=svg.viewBox.baseVal,b=svg.getBBox();
      const outside=Math.max(view.x-b.x,view.y-b.y,b.x+b.width-view.x-view.width,b.y+b.height-view.y-view.height);
      if(tile){
        const tile=svg.querySelector('svg');
        if(!tile||getComputedStyle(tile).overflow!=='hidden')throw Error('Tile bleed '+id);
      }else if(outside>1){
        const lost=await window.qaOutside(src,view);
        if(lost)clipping.push([id,lost]);
      }
    }
    studio.innerHTML='';
    return {groups,bad,clipping,similar,count:C.all.length};
  });
}
async function sheets(p,groups,fit){
  const count=fit?1:3;
  for(let j=0;j<12;j+=count){
    const sections=groups.slice(j,j+count+(j+count===12?1:0));
    const index=1+j/count;
    const info=await p.evaluate(async({sections,index,fit})=>{
      const studio=document.querySelector('.sheet'),H=FlowerShop,C=FlowerCatalog;
      const title=fit?'試着とお部屋':'お花の図鑑';
      const idList=sections.flatMap(s=>s[1]);
      studio.innerHTML='<h1>数の庭　'+title+'　'+index+' / '+(fit?12:4)+'<b>'+
        (fit?'にわっちと家具のプレビュー':'おみせ ｜ コインの定価')+'</b></h1>'+
        sections.map(([label,ids])=>'<h2>'+label+'　'+ids.length+'点</h2><div class="qa-grid'+(fit?' qa-fit':'')+'">'+
        ids.map(id=>{
          const i=C.get(id),preview=fit?H.preview(i):FlowerArt.icon(id);
          return '<div class="qa-unit" data-check="'+id+'">'+preview+'<strong>'+i.name+'</strong>'+
            (fit?'':'<div class="qa-price">'+(i.rarity?H.badge(i)+FlowerTrail.coin+i.cost.toLocaleString('ja-JP'):i.source)+'</div>')+
            '</div>';
        }).join('')+'</div>').join('');
      const bad=[],bounds=[];
      for(const id of idList){
        const unit=studio.querySelector('[data-check="'+id+'"]');
        const el=unit.querySelector('[data-piece="'+id+'"]');
        if(!el||el.getBoundingClientRect().width<6||el.getBoundingClientRect().height<4||
          unit.scrollWidth>unit.clientWidth+1)bad.push(id);
        if(fit&&!C.get(id).room){
          const whole=unit.querySelector('.fg-fur>svg').getBoundingClientRect(),b=el.getBoundingClientRect();
          const outside=Math.max(whole.x-b.x,whole.y-b.y,b.right-whole.right,b.bottom-whole.bottom);
          if(outside>1){
            const view=unit.querySelector('.fg-fur>svg').viewBox.baseVal;
            let layer=el;
            while(layer.parentElement.localName!=='svg')layer=layer.parentElement;
            const body=document.querySelector('#fl-gold').parentElement.outerHTML+layer.outerHTML;
            const src='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 627 627">'+body+'</svg>';
            const lost=await window.qaOutside(src,view);
            if(lost)bounds.push([id,lost]);
          }
        }
      }
      return {bad,bounds,number:idList.length};
    },{sections,index,fit});
    assert.deepEqual(info.bounds,[],'Paint outside fitted viewport '+JSON.stringify(info.bounds));
    assert.deepEqual(info.bad,[]);
    assert.equal(info.number,24*count+(j+count===12?5:0));
    await printSheet(p,(fit?'fitting-sheet-':'catalog-')+index);
  }
}
async function printSheet(p,name){
  await p.evaluate(()=>document.fonts.ready);
  if(folder)await p.locator('.sheet').screenshot({path:folder+'/'+name+'.png',animations:'disabled',timeout:40000});
}

// A complete outfit from each of the twelve series, plus stress cases that
// mix several series, all three friends, all seasons and a legacy mantle.
async function outfits(p){
  for(let page=0;page<2;page++){
    const result=await p.evaluate(page=>{
      const C=FlowerCatalog,studio=document.querySelector('.sheet');
      const styles=Object.keys(C.series),levels=[1,5,10,20,40,60,60,60,60,80,100,1];
      const forms=[1,5,10,20,40,60,60,60,60,80,100,'momo','sora','hoshi',5,1];
      const missing=[],entries=[];
      for(let i=0;i<(page?forms.length:12);i++){
        const key=page?forms[i]:levels[i],folder=styles[i%12],group=C.groups[folder];
        const friend=FRIENDS.find(f=>f.id===key)||FRIENDS[0],lv=typeof key==='number'?key:6;
        const date=new Date(2026,[3,6,9,11][(i+3)%4],1);
        const eq={},suit=page?i%3===1||i===12:[3,8,10].includes(i);
        for(const slot of C.wearSlots){
          if(slot==='suit'&&!suit||suit&&['hat','dress'].includes(slot))continue;
          const n=page?i*5+slot.length:0;
          const list=(page?C.items:group).filter(k=>k.slot===slot).sort((a,b)=>b.cost-a.cost);
          C.wear(eq,list[n%list.length]);
        }
        const a=page&&i%4===2?{pair:'ice'}:{};
        const art=ForestArt.pet(friend,lv,eq,a,false,date);
        if(Object.keys(eq).length!==(suit?7:8))missing.push([i,'slots']);
        for(const id of Object.values(eq))if(!art.includes('data-piece="'+id+'"'))missing.push([i,id]);
        const label=page?friend.name+'　Lv.'+lv:C.series[folder];
        entries.push('<div class="qa-unit"><div class="fl-fit">'+art+'</div><strong>'+label+
          '</strong><small>'+C.get(eq.suit||eq.dress).name+' ・ '+Object.keys(eq).length+'点</small></div>');
      }
      studio.innerHTML='<h1>数の庭　'+(page?'成長とおともだち':'シリーズのコーデ')+
        '<b>きぐるみは ぼうし・ようふくと入れ替え</b></h1>'+
        '<div class="qa-grid qa-fit qa-combos">'+entries.join('')+'</div>';
      return missing;
    },page);
    assert.deepEqual(result,[]);
    await printSheet(p,page?'friends':'outfits');
  }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1510,height:640},deviceScaleFactor:1,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
    await p.goto('http://127.0.0.1:4173/',{timeout:30000});
    await p.evaluate(()=>setNoListening(true));
    await p.locator('.profile-button').first().click();
    await p.locator('.fl-entry [data-id=shop]').click();
    assert.equal(await p.locator('.fl-card').count(),12);
    await p.addStyleTag({content:style});
    const before=await p.evaluate(()=>{
      document.body.insertAdjacentHTML('beforeend','<section class="sheet"></section>');
      return JSON.stringify(game());
    });
    const report=await inspect(p);
    assert.deepEqual(report.bad,[]);
    assert.equal(report.count,293);
    assert.deepEqual(report.similar,[],'Over 98.5% solid mask overlap '+JSON.stringify(report.similar));
    assert.deepEqual(report.clipping,[],'Paint outside icon viewport '+JSON.stringify(report.clipping));
    await sheets(p,report.groups,false);
    await outfits(p);
    await sheets(p,report.groups,true);
    assert.deepEqual(errors,[]);
    assert.equal(await p.evaluate(()=>JSON.stringify(game())),before);
    console.log('PASS raster and actual previews for all',report.count,'IDs, 28 outfits, every series, stage, friend and season. Inventory unchanged.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
