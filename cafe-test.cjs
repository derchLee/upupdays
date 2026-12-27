const {chromium}=require(process.env.TEMP+"/updemoqa/node_modules/playwright-core"),assert=require("assert");
(async()=>{const b=await chromium.launch({channel:"chrome"});
try{const p=await b.newPage({viewport:{width:390,height:850}});
p.setDefaultTimeout(4000);p.on("pageerror",console.error);
await p.route("**/*",r=>r.request().url().startsWith("http://localhost/")?r.fulfill({path:"../upupdays"+new URL(r.request().url()).pathname}):r.abort());
await p.goto("http://localhost/zh/games/cloud-critter-cafe/index.html");
await p.locator("dialog:has(#cafe)").screenshot({path:"../cafe.png"});
await p.click("[data-op=hint]"); await p.click(".lit");await p.reload();await p.click("[data-op=undo]");
const results=await p.evaluate(()=>{
 const get=()=>loadGame("cloud_critter_cafe_orders"),click=x=>document.querySelector('[data-op="'+x+'"]').click();
 if(!get().undo||!get().hint||get().history.length)throw Error("resume");
 for(let i=0;i<12;i++){
  const path=cafeSolve(get().board);
  if(!path)throw Error("unsolvable "+i);
  path.forEach(click);
  if(!get().win||get().stars[i]!==(!i?1:3))throw Error("stars "+i);
  if(i!==11)click("next")
 }
 return get().stars
});console.log(results);
await p.setViewportSize({width:320,height:740});
for(const l of ["zh/","de/","es/","fr/","ja/","ko/",""]){
 await p.goto("http://localhost/"+l+"games/cloud-critter-cafe/index.html");
 await p.evaluate(()=>document.querySelector('[data-op="retry"]').click());
 assert(await p.evaluate(()=>document.querySelector("#cafe").scrollWidth<=document.querySelector("#cafe").clientWidth+1),l)
}
}finally{await b.close()}})()
