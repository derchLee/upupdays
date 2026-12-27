const {chromium}=require(process.env.TEMP+"/updemoqa/node_modules/playwright-core"),assert=require("assert");
(async()=>{const b=await chromium.launch({channel:"chrome"});
try{const p=await b.newPage({viewport:{width:390,height:850}});
p.setDefaultTimeout(3500);let errors=[];p.on("pageerror",e=>{errors.push(e.message);console.error(e)});
await p.route("**/*",r=>r.request().url().startsWith("http://localhost/")?r.fulfill({path:"../upupdays"+new URL(r.request().url()).pathname}):r.abort());
await p.goto("http://localhost/zh/games/mocha-mart/index.html");
const click=k=>p.click('[data-op="'+k+'"]');
await click("go");await click("cup0");
for(const [i,time] of [[0,890],[1,1100]]){
 const o=await p.locator('[data-op=food'+i+']').boundingBox();
 await p.mouse.move(o.x+10,o.y+10);await p.mouse.down();await p.waitForTimeout(time);await p.mouse.up()
}
await p.locator("dialog:has(#mocha)").screenshot({path:"../mocha.png"});
await click("serve");
assert.equal(await p.evaluate(()=>loadGame("mocha_mart_bar").runs[0].count),1);
await p.reload();await click("go");
await click("tab2");await p.selectOption("#moSelect","2");await click("cup0");
for(const [i,time] of [[0,890],[2,1200]]){
 const o=await p.locator('[data-op=food'+i+']').boundingBox();
 await p.mouse.move(o.x+10,o.y+10);await p.mouse.down();await p.waitForTimeout(time);await p.mouse.up()
}
await p.evaluate(()=>{
 const g=document.querySelector("#guide"),svg=document.querySelector("#moArt");
 for(let i=0;i<=100;i++){
  const pt=g.getPointAtLength(g.getTotalLength()*i/100).matrixTransform(svg.getScreenCTM());
  svg.dispatchEvent(new PointerEvent(i?"pointermove":"pointerdown",{bubbles:true,pointerId:1,clientX:pt.x,clientY:pt.y}))
 }
});
await click("serve");
assert.equal(await p.evaluate(()=>loadGame("mocha_mart_bar").runs[2].count),1);
assert.deepEqual(errors,[]);
console.log("mocha ok")
}finally{await b.close()}})()
