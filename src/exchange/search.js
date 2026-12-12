// Query forms only. No cross-food mapping in nutrition, parsing or saved data.
function exchangeSearch(f){
 const variants=[
 ['أرز','رز','rice'],['بطاطس','بطاطا','بطاط','potato'],['طماطم','بندورة','قوطة','طماط','tomato'],['جبنة','جبن','cheese'],['دجاج','فراخ','فروج','دياي','chicken'],['زبادي','روب','لبن زبادي','ياغورت','yogurt'],['حليب','لبن حليب','milk'],['روبيان','جمبري','قريدس','ربيان','shrimp'],['باذنجان','بتنجان','بيدنجان'],['كوسا','كوسة','قرع أخضر'],['معكرونة','مكرونة','مقارونة','باستا','pasta'],['خبز','عيش','رغيف','bread'],['قرنبيط','زهرة','شفلور'],['شمندر','بنجر','باربا'],['فطر','مشروم','عيش الغراب'],['جزر','سنارية','خيزو'],['فول سوداني','فستق عبيد','كاوكاو','peanut'],['كمثرى','إجاص','عرموط'],['بطيخ','حبحب','رقي','دلاح'],['ذرة','درة','corn'],['زبدة','زبد','butter'],['فلفل رومي','فلفل بارد','فليفلة'],['فراولة','فريز','فراوله'],['تونة','تونا','تن','tuna'],['ملفوف','كرنب'],['شوفان','اوتس','oats'],['جرجير','روكا'],['خوخ','دراق'],['حمص','نخي'],['سمسم','جلجلان'],['بيض','بيضات','egg'],['فلافل','طعمية'],['لحم','لحمة'],['شوكولاتة','شوكولا','شيكولاته'],['بوشار','فشار','بوب كورن'],['جم','جرام','غرام']
 ]
 const name=f.n.replace(/\s*\(.+?\)/g,'').trim(),tokens=name.split(/\s+/),forms=new Set()
 for(const [a,...rest] of variants)if(name.includes(a)&&a!=='جم')for(const b of rest)forms.add(name.replace(a,b))
 if(f.dn)forms.add(f.dn)
 if(name!==f.n)forms.add(name)
 if(tokens.length>1)forms.add(tokens.slice(1).join(' ')+' '+tokens[0])
 if(f.cooked)forms.add(name+' '+f.cooked)
 if(f.us&&f.us!=='جم')forms.add(f.us+' '+name)
 if(f.up&&f.up!==f.us)forms.add(f.up+' '+name)
 forms.add(name+' بالجرام')
 forms.add(name.replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي'))
 forms.delete(f.n)
 return Array.from(forms)
}
if(typeof module!=='undefined'&&module.exports)module.exports=exchangeSearch
