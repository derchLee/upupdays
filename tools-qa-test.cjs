const {chromium}=require(process.env.TEMP+'/updemoqa/node_modules/playwright-core')
const assert=require('node:assert/strict'),path=require('path'),fs=require('fs')
const base=path.resolve(process.env.UPUPDAYS_OUT||'../upupdays')
;(async()=>{
const b=await chromium.launch({channel:"chrome"})
try{
const p=await b.newPage({viewport:{width:360,height:800}})
p.setDefaultTimeout(3000)
for(const lang of ['zh','en','de','es','fr','ja','ko']){
for(const tool of ['file-compare','json']){
const f=path.join(base,lang==='en'?'':lang,'tools',tool,'index.html')
const html=fs.readFileSync(f,'utf8')
assert.ok(html.includes('FAQPage'),f)
await p.goto(require('url').pathToFileURL(f).href)
const qa=await p.evaluate(()=>JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'].find(x=>x['@type']==='FAQPage').mainEntity)
assert.equal(qa.length,5)
assert.deepEqual(await p.locator('#faq details').evaluateAll(nodes=>nodes.map(n=>[n.querySelector('summary').textContent,n.querySelector('p').textContent])),qa.map(x=>[x.name,x.acceptedAnswer.text]))
await p.locator('#faq summary').first().click()
assert.ok(await p.locator('#faq details p').first().isVisible())
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
if(tool==='json')continue
assert.match(await p.innerText('#formats'),/TXT.*JSON/)
for(const name of ['test.pdf','test.docx','test.xlsx','test.png','test.zip']){
await p.setInputFiles('#file0',{name,mimeType:'application/octet-stream',buffer:Buffer.from('example')})
await p.waitForSelector('#warning0:visible')
if(lang==='zh')assert.match(await p.innerText('#warning0'),/不支持/)
await p.click('#clear0')
assert.ok(await p.locator('#warning0').isHidden())
}
}
}
console.log('14 FAQ pages, 35 unsupported file checks OK')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
