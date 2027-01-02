// Вхід і запити справжнього data.js на вигаданій базі: node check/vkhid.js [шлях до data.js]
// Чинна сесія відкриває сторінку, відмова бази повертає до вікна входу, збій дає «Спробувати ще раз», жоден запит не несе пароля.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), DJ = process.argv[2] || path.join(R, 'data.js'), FIX = JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json')));
const bad = [], T = { html: 'text/html', js: 'text/javascript', svg: 'image/svg+xml' };
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : (fs.existsSync('/usr/bin/google-chrome') ? { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] } : { args: ['--no-sandbox'] }));
  async function run(mode) {
    const c = await b.newContext(), p = await c.newPage(), rq = [], er = []; p.on('pageerror', e => er.push(e.message));
    await p.addInitScript(m => { if (m === 'без входу') return; localStorage.setItem('tabloSession', JSON.stringify({ access_token: 'T', refresh_token: 'R', expires_at: 4e9 })); localStorage.setItem('lumpurini_tablo_password', 'старий'); }, mode);
    await p.route('**/*', r => {
      const u = new URL(r.request().url()), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, j = (o, s) => r.fulfill({ status: s || 200, headers: H, contentType: 'application/json', body: JSON.stringify(o) });
      if (u.host === 'storinka.test') { const f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1), q = f === 'data.js' ? DJ : path.join(R, f); return fs.existsSync(q) ? r.fulfill({ contentType: T[f.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(q) }) : r.fulfill({ status: 404, body: '' }); }
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: H, body: '' });
      const fn = u.pathname.split('/').pop(); if (!/\/rpc\//.test(u.pathname)) return j({});
      rq.push({ fn, b: r.request().postData() || '', a: r.request().headers().authorization });
      if (fn === 'access_me') return j({ email: 'test@example.com', enabled: true, name: 'Тест' });
      if (fn === 'tablo_data') return mode === 'відмова' ? j({ code: '28P01', message: 'wrong password' }, 403) : mode === 'збій' ? j({ message: 'x' }, 500) : j(FIX.data);
      return j({});
    });
    await p.goto('http://storinka.test/'); await p.waitForTimeout(1200); const t = await p.innerText('body'), say = (ok, m) => { if (!ok) bad.push(mode + ': ' + m); };
    if (mode === 'вхід') {
      say(/Мій кабінет/.test(t) && !/Робоча пошта|Завантаження…/.test(t), 'сторінка не відкрилась');
      await p.evaluate(async () => { for (const k of ['Stock', 'Funnel', 'Cost', 'Alerts', 'Threshold', 'DelivTariff', 'AlertsBot', 'Europe', 'Unit', 'PriceCalc', 'PriceList', 'Social', 'Audience', 'SiteAudience', 'Retention', 'SocialAccount', 'SocialBuyers', 'Creatives']) { const f = window['__tablo' + k]; if (f) await Promise.resolve(f('2026-12-01', '2026-12-25')).catch(() => 0); } await window.__tabloAudienceCreative('ID-1').catch(() => 0); await window.__calcRpc('calc_demo_save', { p: {} }).catch(() => 0); });
      const n = new Set(rq.map(x => x.fn)); say(n.size >= 18, 'замало запитів: ' + n.size);
      for (const x of rq) { const o = JSON.parse(x.b || '{}'); say(!o.p_password, x.fn + ' несе пароль'); say(!('p_password' in o) || /^(calc_demo_|tablo_ad_audience_creative$)/.test(x.fn), x.fn + ' має зайвий p_password'); say(x.a === 'Bearer T', x.fn + ' без входу людини'); }
      const e = rq.filter(x => x.fn === 'tablo_europe').pop(); say(/2026-12-01/.test(e.b) && /2026-12-25/.test(e.b), 'період не дійшов до бази');
      say(!(await p.evaluate(() => localStorage.getItem('lumpurini_tablo_password'))), 'старий пароль лишився в браузері'); console.log('запитів різних функцій:', n.size);
    } else if (mode === 'збій') say(/Спробувати ще раз/.test(t), 'немає кнопки повтору'); else say(/Робоча пошта/.test(t), 'немає вікна входу');
    say(!er.length, er.join('; ')); await c.close();
  }
  for (const m of ['вхід', 'без входу', 'відмова', 'збій']) await run(m);
  await b.close(); console.log([...new Set(bad)].map(x => '✗ ' + x).join('\n') + (bad.length ? '\nНЕ ПУБЛІКУВАТИ' : 'УСЕ ДОБРЕ · вхід і запити')); process.exit(bad.length ? 1 : 0);
})();
