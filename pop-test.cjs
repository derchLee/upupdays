const {chromium}=require(process.env.TEMP+"/updemoqa/node_modules/playwright-core"),assert=require("assert");
(async()=>{const b=await chromium.launch({channel:"chrome"});
try{const p=await b.newPage({viewport:{width:390,height:850}});p.on("pageerror",console.error);
await p.route("**/*",r=>r.request().url().startsWith("http://localhost/")?r.fulfill({path:"../upupdays"+new URL(r.request().url()).pathname}):r.abort());
await p.goto("http://localhost/zh/games/block-pop/index.html");
await p.locator("dialog:has(#arc)").screenshot({path:"../pop.png",timeout:3000});
await p.click(".power");await p.locator(".hinted").first().click();await p.waitForTimeout(400);
assert.equal(await p.locator("#meter b").first().textContent(),"11");
await p.reload();assert.equal(await p.locator("#meter b").first().textContent(),"11");
await p.setViewportSize({width:320,height:720});
for(const l of ["zh/","de/","es/","fr/","ja/","ko/",""]){
 await p.goto("http://localhost/"+l+"games/block-pop/index.html");
 assert(await p.evaluate(()=>document.querySelectorAll(".jelly").length===36 && document.querySelector("#arc").scrollWidth<=document.querySelector("#arc").clientWidth+1),l)
}
console.log("pop ok")
}finally{await b.close()}})()
