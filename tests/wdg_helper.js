// 2.50: مساعد اختبارات «ويدجتاتي» و«ينتظرك» في الرئيسية الجديدة (البطاقات القديمة صارت تُفتح من بلاطة أو من ورقة «ينتظرك»)
const home = async (m) => { await m.click('.tabbar [data-act="tab"][data-v="today"]'); await m.waitForSelector('.hmhd'); };
module.exports = {
  home,
  addW: async (m, id) => { await home(m); await m.click('[data-act="wdgLib"]'); await m.waitForSelector('.wlib'); const b = m.locator('.wlib [data-act="wdgTog"][data-v="' + id + '"]'); if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click(); await m.waitForSelector('.wlib [data-v="' + id + '"][aria-pressed="true"]'); await m.click('.sheet [data-act="close"]'); await m.waitForSelector('.wtile[data-w="' + id + '"]'); },
  openW: async (m, id) => { await m.click('.wtile[data-w="' + id + '"]'); },
  waitAll: async (m) => { await home(m); if (await m.locator('.hmwn').count()) await m.click('.hmwn'); else if (await m.locator('.hmwl').count()) await m.click('.hmwl'); else return false; await m.waitForSelector('.sheet'); return true; },
  closeSheet: async (m) => { if (await m.locator('.sheet [data-act="close"]').count()) await m.click('.sheet [data-act="close"] >> nth=0'); }
};
