const {chromium}=require(process.env.TEMP+"/updemoqa/node_modules/playwright-core"),assert=require("assert");
(async()=>{
const b=await chromium.launch({channel:"chrome"});
try{
const p=await b.newPage({viewport:{width:390,height:850}});
p.on("pageerror",console.error);p.setDefaultTimeout(3500);await p.addInitScript(()=>{if(sessionStorage.patch){localStorage.setItem("up2:gold_rail",sessionStorage.patch);sessionStorage.removeItem("patch")}});
await p.route("**/*",r=>r.request().url().startsWith("http://localhost/")?r.fulfill({path:"../upupdays"+new URL(r.request().url()).pathname}):r.abort());
await p.goto("http://localhost/zh/games/gold-rail/index.html");
const get=()=>p.evaluate(()=>loadGame("gold_rail"));
const set=async patch=>{await p.evaluate(v=>sessionStorage.patch=JSON.stringify({...loadGame("gold_rail"),...v}),patch);await p.reload()};
const run=()=>p.evaluate(()=>{document.querySelector('[data-op=go]').click();document.querySelector('[data-op=cast]').click()});
await p.locator("#mine").screenshot({path:"../mine-start.png",timeout:3000});
await p.click("[data-op=go]");await p.waitForTimeout(300);await p.locator("#mine").screenshot({path:"../mine.png"});
await p.click("[data-op=pause]");

const items=[{x:300,y:155,type:2},{x:300,y:246,type:4}];
await set({items,a:0,t:0,combo:1});await run();await p.waitForTimeout(650);assert.equal((await get()).points,150);
await set({time:.08});await run();await p.waitForTimeout(300);assert.equal((await get()).phase,"fail");
await p.click("[data-op=go]");await p.click("[data-op=pause]");assert.equal((await get()).points,0);
for(const [l,target] of [500,1000,1500,2200,3000,4000].entries()){
 await set({items,a:0,t:0,points:target-100,combo:0});await run();await p.waitForTimeout(650);
 const s=await get();assert.equal(s.phase,"win");assert.equal(s.l,l);
 if(!l){await p.click("[data-op='0']");assert.equal((await get()).cash,350);assert.equal((await get()).points,500)}
 await p.click("[data-op=go]");await p.click("[data-op=pause]");
}
assert.equal((await get()).l,0);
await set({items:[{x:300,y:155,type:0},{x:300,y:155,type:4}],a:0,t:0,event:.1});
await run();await p.waitForTimeout(1000);
await p.locator("#mine").screenshot({path:"../mine-bomb.png"});
assert.equal((await get()).cargo[0].type,0);
await p.click("[data-op=drop]");
const dropped=await get();assert.equal(dropped.mode,0);assert.equal(dropped.bombs,2);assert.equal(dropped.points,0);
assert.equal(dropped.items.length,2);
console.log("rail passed");
}finally{await b.close()}
})();
