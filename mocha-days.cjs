const {chromium}=require(process.env.TEMP+"/updemoqa/node_modules/playwright-core"),assert=require("assert");
(async()=>{const b=await chromium.launch({channel:"chrome"});
try{
const p=await b.newPage({viewport:{width:320,height:740}});p.on("pageerror",console.error);p.setDefaultTimeout(4000);
await p.route("**/*",r=>r.request().url().startsWith("http://localhost/")?r.fulfill({path:"../upupdays"+new URL(r.request().url()).pathname}):r.abort());
await p.addInitScript(()=>{let t=0,frame;window.requestAnimationFrame=f=>frame=f;window.tick=n=>{for(let i=0;i<n;i++)frame(t+=250)};performance.now=()=>t;window.advance=n=>t+=n;Element.prototype.setPointerCapture=()=>{};});
await p.goto("http://localhost/zh/games/mocha-mart/index.html");
await p.evaluate(()=>{
 const get=()=>loadGame("mocha_mart_bar"),r=()=>get().runs[0],el=x=>document.querySelector('[data-op="'+x+'"]'),click=x=>{const b=el(x);if(!b||b.disabled)throw Error("missing "+x+" day "+r().day);b.click()};
 const recipes=["01","00","02","023","024","256","728","096","023a","02935"];
 function drink(){
 const o=r().customers[0];
 click("cup"+(o.id===9?2:[5,7].includes(o.id)?1:0));
 for(let j=0;j<o.sweet;j++)click("sweet");
 for(const str of recipes[o.id]){
 const i=parseInt(str,16),b=el("food"+i);
 b.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,pointerId:1}));
 advance(1650*[.54,.67,.73,.46,.6,.5,.5,.62,.5,.69,.6][i]);
 b.dispatchEvent(new PointerEvent("pointerup",{bubbles:true,pointerId:1}))
 }
 const g=document.querySelector("#guide"),svg=document.querySelector("#moArt");
 if(g)for(let i=0;i<=160;i++){
 const pt=g.getPointAtLength(g.getTotalLength()*i/160).matrixTransform(svg.getScreenCTM());
 svg.dispatchEvent(new PointerEvent(i?"pointermove":"pointerdown",{bubbles:true,pointerId:1,clientX:pt.x,clientY:pt.y}))
 }
 click("serve");
 }
 for(let d=1;d<=30;d++){
 click("go");
 for(let j=0;j<25&&!r().end;j++)drink();
 if(r().end!=="win"||r().stars!==3)throw Error("fail "+JSON.stringify(r()));
 if(d<30)click("next")
 }
 click("tab4");const cash=get().cash;
 for(let i=0;i<16;i++)click("buy"+i);
 if(get().owned.length!==11||get().uses.some(n=>n!==2)||get().cash>=cash)throw Error("shop");
 click("tab1");click("go");click("use0");if(get().uses[0]!==1)throw Error("use");
 tick(40);if(get().runs[1].clock!==90)throw Error("freeze");
 click("pause");tick(50);if(get().runs[1].clock!==90)throw Error("pause");
 click("go");tick(500);if(!get().runs[1].end)throw Error("rush end");
 click("retry");if(get().runs[1].clock!==90||get().runs[1].hp!==3)throw Error("retry");
 click("tab0");click("day1");click("go");
 for(let k=0;k<3;k++){click("cup1");click("food4");click("food4");click("serve")}
 if(r().end!=="fail")throw Error("failed day");
 click("retry");if(r().hp!==3||r().day!==1)throw Error("day retry");
});
for(const l of ["zh/","de/","fr/","es/","ja/","ko/",""]){
 await p.goto("http://localhost/"+l+"games/mocha-mart/index.html");
 for(const i of [0,1,2,3,4]){
 await p.evaluate(i=>document.querySelector('[data-op=tab'+i+']').click(),i);
 assert(await p.evaluate(()=>document.querySelector("#mocha").scrollWidth<=document.querySelector("#mocha").clientWidth+1),l+i)
 }
}
console.log("30 days + shop + 7 languages passed")
}finally{await b.close()}})();
