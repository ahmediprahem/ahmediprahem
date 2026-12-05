const { chromium } = require('playwright'); const path = require('path');
const login = require('/home/claude/ahmediprahem/tests/auth_helper');
(async () => {
  const b = await chromium.launch();
  for (const [w,h,name] of [[1440,960,'cur_desktop'],[390,844,'cur_mobile']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); const p = await ctx.newPage();
    p.on('pageerror', e => console.log('ERR', String(e)));
    await p.goto('file:///home/claude/ahmediprahem/admin.html'); await login(p);
    await p.evaluate(() => {
      const S = DPApp.S, d = (n) => { const x = new Date(Date.now()+n*864e5); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); };
      const now = Date.now(), mk = (code,name,extra) => Object.assign({ code, name, phone:'01000000000', created: now-20*864e5, updated: now-864e5, kind:'ex', appts:[] }, extra);
      S.clients.push(
        mk('A101','عميلة تجريبية ١',{ appts:[{id:'a1',d:d(0),t:'23:30',type:'متابعة'}], plan:{generated:new Date(now-10*864e5).toISOString()} }),
        mk('A102','عميل تجريبي ٢',{ appts:[{id:'a2',d:d(-2),t:'17:00',type:'متابعة'}] }),
        mk('A103','عميلة تجريبية ٣',{ created: now-3*864e5 }),
        mk('A104','عميل تجريبي ٤',{ plan:{generated:new Date(now-50*864e5).toISOString()}, created: now-55*864e5 }),
        mk('A105','عميلة تجريبية ٥',{ kind:'athlete', appts:[{id:'a5',d:d(0),t:'23:45',type:'قياس'}] })
      );
      DPApp.A.home();
    });
    await p.waitForTimeout(800);
    await p.screenshot({ path: name + '.png', fullPage: true });
    await ctx.close();
  }
  await b.close();
})();
