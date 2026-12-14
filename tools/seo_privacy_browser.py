"""Generate disposable loopback-only consent fixtures. No GTM or third-party requests."""
import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parents[1] / 'landing'
POLICY = """<meta charset="utf-8"><meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; frame-src 'self'; form-action 'none'; base-uri 'none'">"""
GUARD = """if (!['127.0.0.1','localhost'].includes(location.hostname)) throw Error('Loopback only');"""


class Links(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            item = dict(attrs)
            self.links.append([item.get('href', ''), item.get('data-intent', '')])


def generate(out):
    out = out.resolve()
    if out.is_relative_to(SITE) or out.exists():
        raise ValueError('Select a new directory outside landing')
    src = (SITE / 'marketing-analytics.js').read_text(encoding='utf-8')
    edits = {
        "['https://www.zenhapro.com', 'https://zenhapro.com']": '[location.origin]',
        'https://www.googletagmanager.com/gtm.js?id=GTM-WR7J34V4': '/mock.js',
        'zenha_marketing_v2': 'zenha_consent_fixture_v1'
    }
    for old, new in edits.items():
        if src.count(old) != 1:
            raise ValueError('Unexpected analytics source, review fixture substitutions')
        src = src.replace(old, new)
    assert 'googletagmanager.com' not in src and src.count('const approved = false;') == 1
    out.mkdir(parents=True)
    (out / 'mock.js').write_text("window.mockLoads=(window.mockLoads||0)+1;", encoding='utf-8')
    for route in ('/', '/about/', '/dietitian-software/', '/calories/', '/bmi/', '/foods/', '/supplements/'):
        folder = out / route.strip('/')
        folder.mkdir(exist_ok=True)
        links = Links(SITE / route.strip('/') / 'index.html').links
        # Only the test copy changes the release flag. The home fixture keeps the real default.
        code = src if route == '/' else src.replace('const approved = false;', 'const approved = true;')
        fixture = POLICY + ('<a href="/check.html">اختبار الموافقة</a>' if route == '/' else '') + '<footer></footer><script>' + GUARD + """
        window.confirm=()=>!!window.acceptTest;
        window.alert=()=>{};
        document.addEventListener('click',e=>{if(e.target.closest('a') && !e.target.closest('a[href="/check.html"]'))e.preventDefault()},true);
        window.probe=(href,intent='',form=false)=>{
          const a=document.createElement('a');
          a.setAttribute('href',href);a.dataset.intent=intent;a.textContent='synthetic-marker';
          const parent=form?document.body.appendChild(document.createElement('form')):document.body;
          parent.append(a);a.click();a.remove();
        };
        window.pageLinks=""" + json.dumps(links).replace('<', r'\u003c') + ';\n' + code + '</script>'
        (folder / 'index.html').write_text(fixture, encoding='utf-8')
    (out / 'check.html').write_text(POLICY + DASHBOARD.replace('/*GUARD*/', GUARD), encoding='utf-8')


DASHBOARD = """<html lang="ar" dir="rtl"><title>زنها · اختبار الخصوصية</title>
<style>body{font:17px/1.7 Tahoma,Arial;color:#15384a;background:#eff6f4;margin:4% auto;max-width:850px;padding:20px}
li{background:white;border-radius:12px;margin:6px;padding:5px 14px}h2{color:#096952}</style>
<h1>اختبار الموافقة في المتصفح</h1><p>محاكاة محلية باستخدام روابط صفحات التسويق. لا اتصال بحسابات الإنتاج.</p>
<h2 role="status">جارٍ الاختبار</h2><ol></ol>
<script>
/*GUARD*/
const key='zenha_consent_fixture_v1', statusBox=document.querySelector('h2');
let count=0;
function check(value,label){
  if(!value)throw Error(label);
  const line=document.createElement('li');line.textContent=label;document.querySelector('ol').append(line);count++;
}
function loaded(f){
  return new Promise((resolve,reject)=>{
    const fail=setTimeout(()=>reject(Error('مهلة تحميل الإطار')),6000);
    f.onload=()=>{clearTimeout(fail);resolve(f.contentWindow)};
  });
}
async function openPage(path,withReferrer=false){
  const f=document.createElement('iframe');f.hidden=true;const pending=loaded(f);
  if(!withReferrer)f.referrerPolicy='no-referrer';
  f.src=path;document.body.append(f);return pending;
}
function clean(w){return !w.mockLoads&&!w.dataLayer&&!w.document.querySelector('script[src]')}
function button(w){return w.document.querySelector('footer button')}
function events(w){return (w.dataLayer||[]).slice(1)}
async function run(){
  localStorage.removeItem(key);
  const a=await openPage('/about/');
  check(clean(a)&&button(a),'لا تحميل قبل الموافقة');
  button(a).click();
  check(clean(a)&&localStorage.getItem(key)==='no','استمرار الحظر بعد الرفض');
  a.acceptTest=true;button(a).click();
  const script=a.document.querySelector('script[src]');
  if(!a.mockLoads)await new Promise((ok,no)=>{script.onload=ok;script.onerror=no});
  check(a.mockLoads===1&&script.referrerPolicy==='no-referrer','تحميل البديل المحلي مرة واحدة بعد القبول دون إحالة');
  const b=await openPage('/dietitian-software/');
  check(b.mockLoads===1,'تطبيق الموافقة في صفحة تسويقية أخرى على الأصل نفسه');
  const referred=await openPage('/about/',true);
  check(referred.document.referrer.includes('/check.html')&&clean(referred),'منع التحميل عند إحالة من مسار غير معتمد');
  const home=await openPage('/');
  check(clean(home),'مفتاح الإصدار المغلق يمنع التحميل حتى مع موافقة محفوظة');
  for(const path of ['/calories/','/bmi/','/foods/','/supplements/','/about/?q=synthetic','/about/#unknown']){
    const w=await openPage(path);
    check(clean(w),'منع التحميل على '+path);
  }
  for(const w of [a,b,home])for(const pair of w.pageLinks)b.probe(...pair);
  const list=events(b), names=new Set(list.map(e=>e.event));
  check(names.size===7&&['app','pricing','trial','registration','subscription','contact','software']
    .every(s=>names.has('marketing_'+s+'_click')),'سبعة أنواع نقر فقط من روابط الموقع الفعلية');
  check(list.every(e=>Object.keys(e).length===1),'لا إرسال لنص الزر أو عنوان الرابط في الأحداث المخصصة');
  const app='https://login.zenhapro.com/';
  b.probe(app,'registration',true);b.probe(app+'?q=synthetic');b.probe('/bmi/');
  check(events(b).length===list.length,'تجاهل الروابط داخل النماذج والروابط ذات المعلمات والحاسبات');
  const both=Promise.all([loaded(a.frameElement),loaded(b.frameElement)]);
  button(a).click();
  const [first,second]=await both;
  check(localStorage.getItem(key)==='no'&&clean(first)&&clean(second),'سحب الموافقة يوقف القياس في الإطارين بعد إعادة التحميل');
  second.probe(app);
  check(clean(second),'لا أحداث بعد سحب الموافقة');
  first.acceptTest=true;button(first).click();
  const mock=first.document.querySelector('script[src]');
  if(!first.mockLoads)await new Promise((ok,no)=>{mock.onload=ok;mock.onerror=no});
  const reset=loaded(first.frameElement);
  first.Storage.prototype.setItem=()=>{throw new Error('synthetic quota')};
  button(first).click();
  const restored=await reset;
  check(localStorage.getItem(key)===null&&clean(restored),'سحب الموافقة عند تعذر الكتابة بإزالة الاختيار السابق');
  statusBox.textContent='نجح '+count+' من اختبارات الموافقة المحلية';
}
run().catch(e=>{statusBox.textContent='تعذر اجتياز الاختبار '+(count+1)+' · '+e.message})
  .finally(()=>{document.querySelectorAll('iframe').forEach(f=>f.remove());localStorage.removeItem(key)});
</script></html>"""

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    generate(parser.parse_args().output)
