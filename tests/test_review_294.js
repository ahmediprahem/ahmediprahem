const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
async function run(){
for(const n of ['Zenha-Review-294','Zenha-Studio-294']){
 let js=fs.readFileSync(require('node:path').join(process.argv[2]||'.',n)+'.html','utf8').split('<script>')[1].split('</script>')[0]
 const nodes={},ctx={URL,Blob,confirm:()=>true,alert:()=>{ctx.invalid=true},document:{createElement:()=>({click(){}}),getElementById:id=>nodes[id]??={value:'',showModal(){this.open=true},close(){this.open=false}},addEventListener(){}},addEventListener(){},clearTimeout(){},setTimeout(){},assert}
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(js,ctx)
 if(n.includes('Review'))await vm.runInContext(`(async()=>{
 assert(el('list').innerHTML.includes('M003'))
 assert.equal(valid.size,1297)
 for(let k of Object.keys(tabs)){choose(k);for(let f of labels[k]){el('filter').value=f;render();assert(el('list').innerHTML.includes('data-id'),k+' '+f)}}
 assert.equal(data.candidates.filter(x=>match(x,'قيم للمقارنة')).length,171)
 assert.equal(data.candidates.filter(x=>match(x,'رابط فقط')).length,74)
 assert.equal(data.recipes.filter(x=>x.verdict==='مطابقة أولية').length,267)
 for(const c of data.candidates){if(c.lead)assert.equal(new URL(c.lead.url).protocol,'https:')}
 choose('meals')
 let file
 const save=URL.createObjectURL
 try{URL.createObjectURL=b=>{file=b;return 'test'}
 notes.M003={status:opts[1],note:'<script>ملاحظة',portion:'حصة',reviewer:'مراجع'}
 el('download').onclick()
 }finally{URL.createObjectURL=save}
 notes={}
 await el('file').onchange({target:{files:[file]}})
 assert.equal(notes.M003.portion,'حصة')
 assert(!el('list').innerHTML.includes('<script>'))
 await el('file').onchange({target:{files:[new Blob(['{}'])]}})
 assert(window.invalid);assert.equal(notes.M003.reviewer,'مراجع')
 })()
 `,ctx)
 else vm.runInContext(`
 assert($('main').innerHTML.includes('أكمل وبدّل'))
 ziMeal(0);assert($('pop').innerHTML.includes('أكمل وجبتي'))
 ziPreview('أكمل',p=>ziComplete(p,0));ziCommit()
 assert(day().meals[0].items.length>1)
 ziPreview('تبسيط',ziSimplify);ziCommit()
 assert(near(day().meals[2].items[0].e*3,5))
 ziPreview('تنويع',ziVariety,true);ziCommit()
 assert(day().meals[2].items[1].lock)
 `,ctx)
 console.log(n,'OK')
}

}
run().catch(e=>{console.error(e);process.exitCode=1})
