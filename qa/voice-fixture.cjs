// Run the real script tags and the existing synthetic save, without a device or network.
const fs=require('node:fs');
module.exports=function fixture(){
  const setup=fs.readFileSync('test-foundations.cjs','utf8').split('if(process.argv')[0];
  const {c,run,P,document,storage}=new Function('require',setup+'\nreturn {c,run,P,document,storage}')(require);
  let seed=2026;
  c.Math=Object.create(Math);
  c.Math.random=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
  // The minimal mock DOM has no coin trays. Their real buttons are tested in Chromium.
  const query=document.querySelector;
  document.querySelector=selector=>selector==='[data-coin-picture]'?null:query(selector);
  const output=[];
  c.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
  c.speechSynthesis={cancel(){},getVoices:()=>[],speak(u){output.push(u);u.onstart?.();u.onend?.()}};
  run("data.sound=true;data.noListening=false;view='quiz'");
  function capture(fn){
    output.length=0;
    fn();
    return output.map(({text,lang,rate,pitch})=>({text,lang,rate,pitch}));
  }
  const read=part=>capture(()=>c.Niwatchi.read(part));
  return {c,run,P,document,storage,output,capture,read};
};
