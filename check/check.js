/* Перевірка сторінки перед публікацією. node check/check.js [файл.html]
   1) відкривається вхід; 2) усі розділи малюються в обох темах і на телефоні, без помилок коду, без NaN/undefined,
   без прокрутки вбік; 3) відкриваються панелі. Дані вигадані (check/data.json), до бази не звертаємося. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), FILE = path.resolve(process.argv[2] || path.join(ROOT, 'index.html'));
const FIX = 'window.__FIX=' + fs.readFileSync(path.join(__dirname, 'data.json'), 'utf8') + ';\n' + fs.readFileSync(path.join(__dirname, 'zamina.js'), 'utf8');
const TABS = 'nfin sales acq cre crt adsm gads free soc funnel adal abc stock soon surplus goods price whatif cost deliv thr ret europe alr order calc prices people acts admin cab cabd home months cbat nfin&nfv=f nfin&nfv=p sales&gp=q3 sales&gp=y sales&cur=eur goods&gp=y abc&gp=y europe&gp=q3'.split(' ');
const VIEWS = [['темна', 'teal', 1400], ['світла', 'light', 1400], ['телефон', 'teal', 390]];
const NOW = new Date('2026-12-27T10:00:00'); const bad = []; let n = 0;
const fail = (w, m) => { bad.push(w + ': ' + m); console.log('✗', w, m); };
const local = p => p.startsWith('file:');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const open = async (w, theme, fixture) => {
    const c = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message)); await p.clock.setFixedTime(NOW);
    await p.addInitScript(t => { localStorage.setItem('rt2', t); localStorage.setItem('tabloTheme', JSON.stringify({ v: t === 'light' ? 'day' : 'night', per: 'day', t: Date.now() })); }, theme);
    await p.route('**/*', r => { const u = r.request().url(); if (fixture && /\/data(-proba)?\.js/.test(u)) return r.fulfill({ contentType: 'text/javascript', body: FIX }); if (local(u)) { const f = path.basename(u.split(/[?#]/)[0]); if (!/\.html$/.test(f) && fs.existsSync(path.join(ROOT, f))) return r.fulfill({ path: path.join(ROOT, f) }); return r.continue(); } return r.abort(); });
    return p;
  };
  // 1. справжній data.js без мережі: має бути видно вхід
  { const p = await open(1400, 'teal', false); await p.goto('file://' + FILE); await p.waitForTimeout(1200); n++;
    if (!await p.evaluate(() => [...document.querySelectorAll('input')].some(i => i.offsetHeight && /mail|пошт/i.test(i.type + i.name + i.placeholder + i.autocomplete)))) fail('вхід', 'поля для пошти не видно'); if (p.errs.length) fail('вхід', p.errs[0]); await p.context().close(); }
  const jobs = []; VIEWS.forEach(v => { for (let i = 0; i < 3; i++) jobs.push([v, TABS.filter((_, k) => k % 3 === i)]); });
  await Promise.all(jobs.map(async ([[vn, th, w], tabs]) => {
    const p = await open(w, th, true); await p.goto('file://' + FILE + '#tab=sales'); await p.waitForTimeout(1200);
    if (await p.evaluate(() => document.documentElement.getAttribute('data-rt')) !== th) fail(vn, 'тема не ввімкнулась');
    for (const t of tabs) {
      p.errs.length = 0; await p.evaluate(() => { const x = document.querySelector('#pnl.on [data-pn="close"]'); if (x) x.click(); }); await p.evaluate(t => { location.hash = '#tab=' + t; }, t); await p.waitForTimeout(700); n++;
      const look = s => p.evaluate(s => { const e = document.querySelector(s), t = e ? e.innerText : ''; const m = t.match(/.{0,30}(\bNaN\b|\bundefined\b|\[object Object\]|\bInfinity\b).{0,20}/); return { len: t.trim().length, junk: m && m[0].replace(/\s+/g, ' '), wide: document.documentElement.scrollWidth - innerWidth }; }, s);
      const a = await look('#app'), W = vn + ' › ' + t;
      if (a.len < 20) fail(W, 'розділ порожній'); if (a.junk) fail(W, 'сміття в тексті: ' + a.junk); if (a.wide > 1) fail(W, 'ширше за екран на ' + a.wide + ' px');
      const K = await p.evaluate(() => [...new Set([...document.querySelectorAll('#app [data-pn]')].filter(e => e.offsetHeight).map(e => e.dataset.pn))].slice(0, 3));
      for (const k of K) { n++; await p.evaluate(k => { const x = document.querySelector('#pnl.on [data-pn="close"]'); if (x) x.click(); const e = [...document.querySelectorAll('#app [data-pn]')].find(z => z.dataset.pn === k); if (e) e.click(); }, k); await p.waitForTimeout(350); const q = await look('#pnl.on'); if (q.len < 5) fail(W, 'панель не відкрилась: ' + k); if (q.junk) fail(W + ' › ' + k, 'сміття в тексті: ' + q.junk); }
      if (p.errs.length) fail(W, 'помилка коду: ' + p.errs[0]);
    }
    await p.context().close();
  }));
  await b.close(); console.log(bad.length ? 'НЕ ПУБЛІКУВАТИ: знахідок ' + bad.length : 'УСЕ ДОБРЕ', '· перевірено екранів і панелей: ' + n); process.exit(bad.length ? 1 : 0);
})();
