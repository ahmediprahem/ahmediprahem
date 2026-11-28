// مساعد اختبارات 1.85: باني الوجبات بالذكاء الاصطناعي في خطوة التوزيع (بجانب «وجبة من البنك»)
module.exports = {
  async step(d) { await d.evaluate(() => { const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.clients[0]; DPApp.S.cur = c.code; c.gen = c.gen || {}; c.gen.step = 4; c.gen.rev = 1; DPApp.A.tab('gen'); DPApp.A.genEs(4); if (!c.eqvDays || !c.eqvDays.length) { DPApp.A.genEdAdd(); DPApp.A.genEd(0); } }); await d.waitForSelector('.eqbkrow [data-a="aiBk"]'); },
  async open(d, si) { if (!(await d.evaluate((si) => window.AIBK && AIBK.si === si, si))) await d.click('[data-a="aiBk"][data-v="' + si + '"]'); await d.waitForSelector('.eqaip #aibk_q'); },
  async gen(d, si, dish) { await module.exports.open(d, si); await d.fill('#aibk_q', dish); await d.click('.eqaip [data-a="rcpGen"]'); await d.waitForSelector('.eqaip .rcp'); },
  rcp(d, si) { return d.evaluate((si) => JSON.parse(JSON.stringify((AIBK.h[si] || {}).rcp || null)), si); },
};
