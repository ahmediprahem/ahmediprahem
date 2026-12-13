'use strict'
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'zenha294-'))
try{
 const data=path.join(tmp,'report.json')
 require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'inspect.js'),data])
 let html=fs.readFileSync(path.join(__dirname,'review294.template.html'),'utf8')
 const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
 html=html.replace('FONTS',()=>css).replace('DATA',()=>fs.readFileSync(data,'utf8').replace(/</g,'\\u003c'))
 fs.writeFileSync(process.argv[2]||'Zenha-Review-294.html',html)
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
