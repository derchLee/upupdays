const fs=require("fs"),assert=require("assert");
const path=require("path");
process.chdir(path.resolve(__dirname,process.env.UPUPDAYS_OUT || (path.basename(__dirname)==="upupdays-src" ? "../upupdays" : "dist")));
const base="https://upupdays.com/",read=p=>fs.readFileSync(p,"utf8");
const urls=[...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const all=new Set(urls),titles=new Set(),descs=new Set();
assert.equal(all.size,urls.length);
let n=0;
for(const url of urls){
 const path=url.slice(base.length),h=read(path+"index.html");
 assert(h.includes('rel="canonical" href="'+url+'"'),path);
 const alts=[...h.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)];
 assert.equal(alts.length,8);
 for(const [,l,to] of alts){
   assert(all.has(to),to);
   assert(read(to.slice(base.length)+"index.html").includes('rel="alternate" hreflang="'+h.match(/<html lang="([^"]+)/)[1]+'" href="'+url+'"'),url);
 }
 if(!/games\/[^/]+\/$/.test(path))continue;
 n++;
 const title=h.match(/<title>(.*?)<\/title>/)[1],desc=h.match(/name="description" content="([^"]+)/)[1];
 assert(!titles.has(title)&&!descs.has(desc),path);
 titles.add(title);descs.add(desc);
 assert(!h.includes("undefined")&&h.includes('id="guide"')&&h.includes('data-key="help_')&&h.includes('href="#guide"'),path);
 const item=JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1])["@graph"][1];
 assert(item.url===url&&item["@type"]==="VideoGame"&&item.genre&&fs.existsSync(item.image.slice(base.length)),path);
 for(const [,href] of h.matchAll(/<a [^>]*href="([^"]+)"/g)){
   const t=new URL(href,url);if(t.origin+"/"===base)assert(all.has(t.origin+t.pathname),href)
 }
}
assert.equal(n,91);console.log(all.size+" canonical pages, "+n+" unique static game guides");
