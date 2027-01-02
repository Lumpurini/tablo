// Закритий розділ (nfin): без права його не видно й даних ніхто не просить; нічого не йде до Соломії, у зауваження, в адресу чи пам'ять браузера. node check/zakryte.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const FIX = 'window.__FIX=' + fs.readFileSync(path.join(__dirname, 'data.json')) + ';' + fs.readFileSync(path.join(__dirname, 'zamina.js')) + ";window.__N=0;['__tabloNewfin','__tabloNewfinOps'].forEach(function(k){var f=window[k];window[k]=function(){window.__N++;return f.apply(this,arguments)}});";
const bad = [], say = (ok, m) => { if (!ok) bad.push(m); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const open = async extra => { const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage(); await p.route('**/*', r => { const u = r.request().url(); if (/\/data(-proba)?\.js/.test(u)) return r.fulfill({ contentType: 'text/javascript', body: FIX + extra }); return u.startsWith('file:') ? r.continue() : r.abort(); }); await p.goto('file://' + R + '/index.html#tab=nfin'); await p.waitForTimeout(1300); return p; };
  const p = await open("window.TABLO_USER.actions=['calc'];"); // адміністратор без права
  const z0 = await p.evaluate(() => [/New Finmap|EBITDA/.test(document.body.innerText), window.__N, document.querySelector("#app h1").innerText]); say(!z0[0] && !z0[1] && /Продажі/.test(z0[2]), "без права розділ видно або дані запитано: " + z0);
  const q = await open('');
  say(await q.evaluate(() => /New Finmap/.test(document.querySelector('#side').innerText) && /EBITDA/.test(document.querySelector('#app').innerText)), 'з правом розділ не відкрився');
  const names = await q.evaluate(async () => {
    const out = [], H = window.__helper; for (const k of ['margin', 'ebitda']) { const e = document.querySelector('[data-pn="n:' + k + '"]'); e.click(); await new Promise(r => setTimeout(r, 200));
      out.push(H.screen(true), H.screen(false), H.names().join()); for (const [t, a] of [['read_screen', {}], ['open_panel', { name: 'EBITDA' }], ['open_panel', { name: 'немає' }], ['expand_panel', {}], ['close_panel', {}]]) out.push(await H.tools[t](a)); }
    document.querySelector('[data-pn="n:ebitda"]').click(); await new Promise(r => setTimeout(r, 200)); const row = [...document.querySelectorAll('#pnl .pnr')].pop(); const nm = row.innerText; row.click(); await new Promise(r => setTimeout(r, 500));
    return { ai: out.join('\n'), hash: decodeURIComponent(location.hash), nm, pan: document.querySelector('#pnl').innerText, store: JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }), fb: [...document.querySelectorAll('#fbb,#fbk,#hlp')].some(e => e.offsetHeight) };
  });
  say(!/EBITDA|Продаж|Маржа|прибуток|рахунк|Стаття|\d{3}/i.test(names.ai), 'Соломія отримала вміст: ' + names.ai.slice(0, 200));
  say(/Опис 1/.test(names.pan), 'операції не відкрились'); say(/pn=n:o\|\d{4}-\d\d-\d\d\|\d+/.test(names.hash) && !/[а-яіїє]/i.test(names.hash), 'назва в адресі: ' + names.hash);
  say(!/Контрагент|Стаття|gross_profit/.test(names.store), 'дані в пам’яті браузера'); say(!names.fb, 'видно помічницю чи зауваження');
  await q.evaluate(() => { window.TABLO_USER = { email: 'other@example.com', actions: [] }; window.dispatchEvent(new Event('tablo-user')); }); await q.waitForTimeout(400);
  say(await q.evaluate(() => !/EBITDA|Контрагент/.test(document.querySelector('#app').innerText + (document.querySelector('#pnl') || {}).innerText) && !/New Finmap/.test(document.querySelector('#side').innerText)), 'дані лишились після зміни людини');
  await b.close(); console.log(bad.map(x => '✗ ' + x).join('\n') + (bad.length ? '\nНЕ ПУБЛІКУВАТИ' : 'УСЕ ДОБРЕ · закритий розділ')); process.exit(bad.length ? 1 : 0);
})();
