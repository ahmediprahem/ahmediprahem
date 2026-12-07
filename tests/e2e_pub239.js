// 2.39 روابط العميل على الدومين الخاص: hxPub = pub (من site.json) لما الأخصائي على المحطة الافتراضية، وإلا عنوان المحطة؛ والطلبات تفضل على المحطة
const assert = require('assert'), fs = require('fs'), path = require('path'), linked = require('./hx_link_helper');
let n = 0; const ok = (m) => { n++; console.log('✔', m); }, errs = [];
(async () => {
  const si = fs.readFileSync(path.resolve(__dirname, '../worker/site/public/index.html'), 'utf8'), sj = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../worker/site/site.json'), 'utf8'));
  assert(si.includes('"hx":{"relay":' + JSON.stringify(sj.relay) + ',"pub":' + JSON.stringify(sj.pub) + '}'), 'site.json pub محقون في موقع الأخصائيين');
  assert(!fs.readFileSync(path.resolve(__dirname, '../admin.html'), 'utf8').includes('app.zenhapro.com'), 'admin.html بلا دومين');
  ok('موقع الأخصائيين فيه pub = ' + sj.pub + ' جنب عنوان المحطة، وadmin.html من غيره');
  const { d, close, RELAY } = await linked('pub239', errs);
  const r = await d.evaluate((R) => { const A = DPApp.HXA, s = DPApp.S.settings, out = []; s.hx = Object.assign({}, s.hx, { relay: R, pub: 'https://app.example.com' }); A.st().st.relay = R; out.push(A.pub());
    A.st().st.relay = 'https://other.example.com'; out.push(A.pub()); A.st().st.relay = R; s.hx.pub = 'javascript:alert(1)'; out.push(A.pub()); delete s.hx.pub; out.push(A.pub()); return out; }, RELAY);
  assert.deepStrictEqual(r, ['https://app.example.com', 'https://other.example.com', RELAY, RELAY]);
  ok('الرابط على الدومين الخاص مع المحطة الافتراضية فقط؛ محطة مختلفة أو عنوان غير صالح أو بلا pub ← عنوان المحطة كما كان');
  assert.deepStrictEqual(errs.filter((e) => !/favicon|ERR_|net::/.test(e)), []); await close(); console.log('\nنجح ' + n + ' اختبارات روابط الدومين 2.39');
})().catch((e) => { console.error('✘', e && e.stack || e); process.exit(1); });
