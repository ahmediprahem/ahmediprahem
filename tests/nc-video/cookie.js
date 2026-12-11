// يصنع ملف جلسة محلي موقّع بنفس طريقة hessanu (للاختبار المحلي فقط)
const c = require('crypto');
module.exports = (em, key = 'localtestkey') => { const p = Buffer.from(JSON.stringify({ em, via: 'pw', exp: Math.floor(Date.now() / 1000) + 86400 })).toString('base64url'); return 'zs=' + p + '.' + c.createHmac('sha256', key).update(p).digest('base64url'); };
