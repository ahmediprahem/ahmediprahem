// No network, cookies or paid services. Isolated preview contexts.
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  for(const [name,width,total] of [['coffee2_ui',390,'PASS 37'],['coffee2_ui',1280,'PASS 37'],['coffee2_room',1280,'PASS rooms 13'],['nc_library_browser',390,'PASS 14']]){
   const page=await browser.newPage({viewport:{width,height:950}}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(/^https?:/,r=>r.abort());
   await page.goto(pathToFileURL(path.resolve('Zenha-Coffee-2.html')).href);
   await page.addScriptTag({content:fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')});
   await page.waitForFunction(()=>/^(PASS|FAIL)/.test(document.title),null,{timeout:30000});
   const got=await page.title();
   if(got!==total||errors.length)throw Error(name+' '+width+' '+got+' '+errors.join(' '));
   console.log(name,width,got);
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
