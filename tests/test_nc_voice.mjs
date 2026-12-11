// 2.62 صوت Nutrition Coffee على الخادم: رمز LiveKit، واجهة إدارة الغرف (Twirp)، وبيانات TURN من Cloudflare مع الرجوع لـ STUN.
// node tests/test_nc_voice.mjs — بدون شبكة: fetch مستبدل بخادم وهمي.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { lkJwt, lkCall, iceFor } from '../worker/site/nc_do.mjs';

const env = { LIVEKIT_URL: 'wss://zenha-test.livekit.cloud', LIVEKIT_API_KEY: 'APIk3y', LIVEKIT_API_SECRET: 'sEcReT-0123456789abcdef0123456789abcdef' };
const dec = (s) => JSON.parse(Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
function verify(tok, secret) {
  const [h, p, sig] = tok.split('.'); const want = createHmac('sha256', secret).update(h + '.' + p).digest('base64url');
  assert.equal(sig, want, 'توقيع HS256'); return { h: dec(h), p: dec(p) };
}
let n = 0; const ok = (m) => { n++; console.log('✓', m); };

// ١) رمز الدخول: الهوية والغرفة وصلاحية المايك بس، ومدة محددة
{
  const t = await lkJwt(env, { sub: 'pid123', name: 'سارة', video: { room: 'nc-abc', roomJoin: true, canSubscribe: true, canPublish: false, canPublishData: false, canPublishSources: [] } }, 3600);
  const { h, p } = verify(t, env.LIVEKIT_API_SECRET); const s = Math.floor(Date.now() / 1000);
  assert.equal(h.alg, 'HS256'); assert.equal(p.iss, 'APIk3y'); assert.equal(p.sub, 'pid123'); assert.equal(p.name, 'سارة');
  assert.equal(p.video.room, 'nc-abc'); assert.equal(p.video.canPublish, false); assert.ok(p.exp - s <= 3600 && p.exp - s > 3590); assert.ok(p.nbf <= s);
  assert.equal(JSON.stringify(p).includes('@'), false, 'مفيش بريد في الرمز');
  ok('رمز LiveKit موقّع HS256 بالهوية والغرفة والصلاحيات');
}

// ٢) واجهة الإدارة: المسار والترويسة برمز roomAdmin، والجسم كما هو
{
  const seen = []; globalThis.fetch = async (url, o) => { seen.push({ url, o }); return new Response('{}', { status: 200 }); };
  await lkCall(env, 'UpdateParticipant', { room: 'nc-abc', identity: 'pid9', permission: { canSubscribe: true, canPublish: true, canPublishData: false, canPublishSources: ['MICROPHONE'] } });
  assert.equal(seen[0].url, 'https://zenha-test.livekit.cloud/twirp/livekit.RoomService/UpdateParticipant');
  const tok = seen[0].o.headers.authorization.replace('Bearer ', ''), { p } = verify(tok, env.LIVEKIT_API_SECRET);
  assert.equal(p.video.roomAdmin, true); assert.equal(p.video.room, 'nc-abc'); assert.ok(p.exp - Math.floor(Date.now() / 1000) <= 120);
  assert.deepEqual(JSON.parse(seen[0].o.body).permission.canPublishSources, ['MICROPHONE']);
  globalThis.fetch = async () => { throw new Error('down'); }; assert.equal(await lkCall(env, 'DeleteRoom', { room: 'nc-abc' }), null, 'الخطأ مايوقعش الغرفة');
  assert.equal(await lkCall({}, 'DeleteRoom', { room: 'x' }), null, 'من غير إعداد: ولا طلب');
  ok('Twirp: UpdateParticipant برمز roomAdmin قصير، والفشل بيرجع null');
}

// ٣) TURN من Cloudflare: الطلب الصحيح، والشكلين (مصفوفة/كائن)، والرجوع لـ STUN
{
  const cf = { CF_TURN_KEY_ID: 'key1', CF_TURN_TOKEN: 'tok1' }, seen = [];
  const ice = [{ urls: ['stun:stun.cloudflare.com:3478'] }, { urls: ['turn:turn.cloudflare.com:3478?transport=udp', 'turns:turn.cloudflare.com:443?transport=tcp'], username: 'u', credential: 'c' }];
  globalThis.fetch = async (url, o) => { seen.push({ url, o }); return new Response(JSON.stringify({ iceServers: ice }), { status: 201 }); };
  let r = await iceFor(cf, true);
  assert.equal(seen[0].url, 'https://rtc.live.cloudflare.com/v1/turn/keys/key1/credentials/generate-ice-servers'); assert.equal(seen[0].o.headers.authorization, 'Bearer tok1');
  assert.equal(JSON.parse(seen[0].o.body).ttl, 14400); assert.equal(r.turn, true); assert.equal(r.ice[1].username, 'u');
  globalThis.fetch = async () => new Response(JSON.stringify({ iceServers: ice[1] }), { status: 201 }); r = await iceFor(cf, true); assert.equal(r.ice.length, 1); assert.equal(r.turn, true);
  seen.length = 0; globalThis.fetch = async (u, o) => { seen.push(u); return new Response('{}', { status: 201 }); };
  r = await iceFor(cf, false); assert.equal(seen.length, 0, 'الحد الشهري خلص: ولا طلب لـ Cloudflare'); assert.equal(r.turn, false); assert.ok(r.ice[0].urls[0].startsWith('stun:'));
  globalThis.fetch = async () => new Response('no', { status: 401 }); r = await iceFor(cf, true); assert.equal(r.turn, false, 'مفتاح غلط ← STUN');
  r = await iceFor({}, true); assert.equal(r.turn, false);
  r = await iceFor({ NC_ICE_JSON: JSON.stringify([{ urls: 'turn:127.0.0.1:3478', username: 'a', credential: 'b' }]) }, false); assert.equal(r.turn, true); assert.equal(r.ice[0].urls, 'turn:127.0.0.1:3478');
  ok('TURN: generate-ice-servers بـ ttl، والشكل القديم، والحد الشهري، والرجوع لـ STUN، والبديل اليدوي');
}
console.log('نجح ' + n + ' اختبارات صوت Nutrition Coffee على الخادم');
