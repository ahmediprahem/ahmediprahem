// 2.48: «معامل النشاط» و«الهدف» صارا في «① الاحتياج» ويُعتمدان صراحةً. للاختبارات التي لا تختبر ① نفسها:
// يختار من القائمة الظاهرة إن وُجدت (ملف العميل أو ①)، ثم يسجّل الاختيار الصريح والاعتماد كما لو ضغط الأخصائي «اعتمد الاحتياج».
module.exports = async function pick48(p, k, idx) {
  const sel = p.locator('select[data-f="' + k + '"]:visible').first();
  if (await sel.count()) await sel.selectOption({ index: idx }).catch(() => { });
  await p.evaluate(([k, idx]) => {
    const c = DPApp.S.clients.find((x) => x.code === DPApp.S.cur) || DPApp.S.draft; if (!c) return;
    const L = k === 'goal' ? DATA.settings.goals : DATA.settings.activity; if (!c[k] && L[idx - 1]) c[k] = L[idx - 1][0];
    if (!c.bmrF) c.bmrF = 'mifflin'; c.n48 = Object.assign({}, c.n48 || {}, { bmrF: 1 }); c.n48[k] = 1; if (c.n48.goal && c.n48.activity) c.need48 = 1;
  }, [k, idx]);
};
