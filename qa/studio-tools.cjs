
/* Browser checks use fresh Chromium profiles on a local server only. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const sizes=[[320,568],[390,844],[768,1024],[1024,768],[844,390]];
async function run(fn,options={}){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:options.args});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},...options.context});
    p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(25000);
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const find=(a,v)=>p.locator(`[data-lab="${a}"]`+(v==null?'':`[data-v="${v}"]`)).first();
    const tap=(a,v)=>find(a,v).tap();
    const act=a=>p.locator('[data-month="'+a+'"]').first().tap();
    const child=i=>p.locator('.profile-button').nth(i).tap();
    const resize=([width,height])=>p.setViewportSize({width,height});
    const shot=async(name,save=true)=>{
      const layout=await p.evaluate(()=>[document.body.scrollWidth,innerWidth,
        [...document.querySelectorAll('.lab button,.lab select')].filter(b=>b.offsetWidth&&
          (b.offsetWidth<43||b.offsetHeight<43||b.getBoundingClientRect().right>innerWidth+1||b.scrollWidth>b.clientWidth+2)).map(b=>b.outerHTML.slice(0,120))]);
      if(process.env.SCREEN_DIR&&save)await p.screenshot({path:process.env.SCREEN_DIR+'/'+name+'.png',fullPage:true,animations:'disabled'});
      assert.ok(layout[0]<=layout[1]+1&&!layout[2].length,name+': '+JSON.stringify(layout));
    };
    const profile=()=>p.evaluate(()=>JSON.stringify([person().learningPath,person().stats,person().flowers,game().coins]));
    const state=()=>p.evaluate(()=>person().studio);
    if(options.init)await p.addInitScript(options.init);
    await p.goto('http://127.0.0.1:4173/');
    await p.evaluate(()=>setNoListening(true));await child(0);
    await fn({p,browser,act,tap,find,child,resize,shot,profile,state,errors});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
module.exports={run,sizes,assert};
