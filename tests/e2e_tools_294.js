'use strict'
// Build both standalones first. No production connections or AI calls.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=n=>require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'.','Zenha-'+n+'-294.html')).href
async function run(){
 const browser=await chromium.launch()
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:860},hasTouch:width===390})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.route(/^https?:/,route=>route.abort())
   const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width)
   await page.goto(url('Studio'))
   await page.locator('.zhbar').waitFor()
   await fit()
   const read=()=>page.evaluate(()=>JSON.stringify(state.days))
   const before=await read()
   await page.locator('.zhcta button').first().click()
   assert.equal(await read(),before)
   await page.locator('#pop [onclick="ziCommit()"]').click()
   assert.notEqual(await read(),before)
   await page.locator('[onclick="historyGo(true)"]').first().click()
   assert.equal(await read(),before)
   await page.locator('.zhprefs').click()
   await page.selectOption('#zhRegion','lev')
   await page.locator('[onclick="zhSavePrefs()"]').click()
   assert.equal(await read(),before)
   await fit()
   await page.goto(url('Review'))
   await page.locator('[data-id="M003"]').waitFor()
   await fit()
   await page.locator('#metrics button').filter({hasText:'روابط بحث فقط'}).first().click()
   assert.equal(await page.locator('#count').textContent(),'74 نتيجة')
   await fit()
   assert.deepEqual(errors,[])
   await page.close()
   console.log('PASS',width)
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
