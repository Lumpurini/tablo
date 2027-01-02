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
    document.querySelector('[data-pn="n:margin"]').click(); await new Promise(r => setTimeout(r, 200)); const row = [...document.querySelectorAll('#pnl .pnr')].pop(); const nm = row.innerText; row.click(); await new Promise(r => setTimeout(r, 500));
    return { ai: out.join('\n'), hash: decodeURIComponent(location.hash), nm, pan: document.querySelector('#pnl').innerText, store: JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }), fb: [...document.querySelectorAll('#fbb,#fbk,#hlp')].some(e => e.offsetHeight) };
  });
  say(!/EBITDA|Продаж|Маржа|прибуток|рахунк|Стаття|\d{3}/i.test(names.ai), 'Соломія отримала вміст: ' + names.ai.slice(0, 200));
  say(/Опис 1/.test(names.pan), 'операції не відкрились'); say(/pn=n:o\|\d{4}-\d\d-\d\d\|\d+/.test(names.hash) && !/[а-яіїє]/i.test(names.hash), 'назва в адресі: ' + names.hash);
  say(!/Контрагент|Стаття|gross_profit/.test(names.store), 'дані в пам’яті браузера'); say(!names.fb, 'видно помічницю чи зауваження');
  // суми за три місяці й порівняння з попередніми трьома сходяться з рядками статей
  const sum = await q.evaluate(async () => {
    const w = () => new Promise(r => setTimeout(r, 300)), n = e => +e.textContent.replace('−', '-').replace(/[^\d-]/g, ''), M = window.__FIX.calls.__tabloNewfin.months, t = (L, y) => L.reduce((s, m) => s + m.categories.filter(x => x.in_report && x.type === y).reduce((a, x) => a + x.sum, 0), 0);
    document.querySelector('[data-set="nfm=3"]').click(); await w(); document.querySelector('.nfp').click(); await w();
    const R = [...document.querySelectorAll('#pnl .nft2 tr.on')], A = M.slice(1, 4), B = M.slice(4, 7), want = [[t(A, 'income'), t(B, 'income')], [t(A, 'expense'), t(B, 'expense')]];
    const got = [0, 1].map(i => [n(R[i].children[1]), n(R[i].children[2])]), e = R[R.length - 1]; want.push([want[0][0] - want[1][0], want[0][1] - want[1][1]]); got.push([n(e.children[1]), n(e.children[2])]); document.querySelector('#app [data-set="nfm=' + M[1].month + '"]').click(); await w(); return [JSON.stringify(got), JSON.stringify(want)];
  }); say(sum[0] === sum[1], 'звіт за три місяці не сходиться: ' + sum);
  // баланс: є = винні + власні; якщо не сходиться, сторінка про це каже
  const bal = await q.evaluate(async () => {
    const w = () => new Promise(r => setTimeout(r, 300)), n = e => +e.textContent.replace('−', '-').replace(/[^\d-]/g, ''), T = document.querySelector('#app [data-pn="n:bal"]'); T.click(); await w();
    const R = [...document.querySelectorAll('#pnl .nft2 tr.on')].map(e => n(e.children[1])), L = window.__FIX.calls.__tabloNewfin.months[1].balance.lines, s = k => L.filter(x => x.side === k).reduce((t, x) => t + x.sum, 0);
    return [R.join() === [s('asset'), s('debt'), s('equity')].join() && R[0] === R[1] + R[2], !/не сходиться/.test(document.querySelector('#pnl').innerText), /не підтверджено/.test(T.innerText)];
  }); say(bal.every(Boolean), 'баланс: ' + bal);
  // засновники й виплати: суми сходяться з базою, імен немає ні в Соломії, ні в адресі, ні в пам'яті браузера
  const pay = await q.evaluate(async () => {
    const w = () => new Promise(r => setTimeout(r, 300)), n = e => +e.textContent.replace('−', '-').replace(/[^\d-]/g, ''), N = window.__FIX.calls.__tabloNewfin, m = N.months[1].month, H = window.__helper, out = [], ai = [];
    const see = async () => { ai.push(H.screen(true), H.screen(false), H.names().join(), await H.tools.read_screen({}), decodeURIComponent(location.hash), JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage })); };
    const P = k => N.payouts.filter(x => !k || x.kind === k).reduce((s, x) => s + x.months.filter(y => y.month === m).reduce((a, y) => a + (y.pln || 0), 0), 0), F = k => N.founders.filter(x => x.kind === k).reduce((s, x) => { const y = x.months.filter(z => z.month <= m).sort((a, b) => a.month < b.month ? 1 : -1)[0]; return s + (y ? y.balance : 0); }, 0);
    document.querySelector('[data-set="nfv=p"]').click(); await w(); const v = s => n(document.querySelector('#app [data-pn="' + s + '"] .nfv'));
    out.push([v('n:yg'), P()], [v('n:ys|0'), P('зарплата')], [v('n:yg'), v('n:ys|0') + v('n:ys|1')], [n(document.querySelector('#app [data-pn="n:yg"] .nfs span:last-child')), N.payouts.reduce((s, x) => s + x.months.filter(y => y.month === m).reduce((a, y) => a + (y.uah || 0), 0), 0)]); await see();
    document.querySelector('#app [data-pn="n:yg"]').click(); await w(); out.push([n([...document.querySelector('#pnl .nft2').querySelectorAll('tr.on')].pop().children[2]), P()]); await see(); document.querySelector('#pnl .pnr').click(); await w(); await see();
    document.querySelector('[data-set="nfv=f"]').click(); await w(); out.push([v('n:fk|0'), F('позика')], [v('n:fm'), F('вкладення')]); document.querySelector('#app .nfp').click(); await w(); { const R = [...document.querySelector('#pnl .nfmm').querySelectorAll('tr.on td')].slice(1), t = f => N.founders.filter(x => x.kind === 'вкладення').reduce((s, x) => s + x.months.reduce((a, y) => a + f(y), 0), 0); out.push([R.reduce((s, e) => s + n(e.querySelector('b')), 0), t(y => (y.plus_uah || 0) - (y.minus_uah || 0))], [R.reduce((s, e) => s + n(e.querySelector('span')), 0), t(y => y.plus - y.minus)], [/\d ?%/.test(document.querySelector('#pnl').innerText) ? 1e6 : 0, 0]); } await see(); document.querySelector('#app [data-pn="n:fp|0"]').click(); await w(); await see();
    document.querySelector('[data-set="nfv="]').click(); await w(); return [out.filter(x => Math.abs(x[0] - x[1]) > 1).join(' | '), /Людина \d|Сервіс \d|Засновник|зарплата|\d ₴/i.exec(ai.join(' '))];
  }); say(!pay[0], 'виплати чи засновники не сходяться: ' + pay[0]); say(!pay[1], 'імена чи суми вийшли за межі розділу: ' + pay[1]);
  // репозиторій відкритий: імен засновників у коді розділу й вигаданих даних розділу бути не може
  say(!/Ігор|Михайл|Ірин|Игор|Михаил/i.test(fs.readFileSync(path.join(R, 'src/js/79-newfin.js'), 'utf8') + JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'))).calls.__tabloNewfin)), 'імена засновників у відкритому коді');
  const back = await q.evaluate(async () => { document.querySelector('#side [data-go="tab=sales"]').click(); await new Promise(r => setTimeout(r, 600)); return { left: !!document.querySelector('.nfx'), ai: await window.__helper.tools.read_screen({}), hlp: !!document.querySelector('#fbb') && document.querySelector('#fbb').offsetHeight > 0 }; });
  say(!back.left, 'дані розділу лишились на сторінці після виходу з нього'); say(/Продажі/.test(back.ai) && back.hlp, 'після виходу Соломія не працює: ' + back.hlp + ' ' + back.ai.slice(0, 200));
  for (const h of ['tab=sales&pn=t:nfin', 'tab=sales&pn=n:ebitda', 'tab=funnel&pn=n:money&pf=1', 'tab=sales&pn=n:o|2026-11-01|1', 'tab=sales&nfv=p&pn=n:yn|0', 'tab=sales&pn=n:fp|0', 'tab=nfin&nfv=p&pn=t:nfin', 'tab=nfin&pn=t:nfin', 'tab=nfin&card=p:SKU-001&pn=n:ebitda']) {
    const z = await q.evaluate(async h => { location.hash = '#tab=nfin'; await new Promise(r => setTimeout(r, 300)); location.hash = '#' + h; await new Promise(r => setTimeout(r, 500)); const p = document.querySelector('#pnl.on'), H = window.__helper; return { pan: p ? p.innerText : '', ai: [H.screen(true), H.names().join(), await H.tools.read_screen({}), /tab=nfin$/.test(h) ? '' : await H.tools.open_panel({ name: 'EBITDA' })].join(' ') }; }, h);
    say(!/EBITDA|Стаття|Валовий|Рахунок 1|Людина|Засновник/.test(z.pan), 'панель відкрилась поза розділом: ' + h); say(!/EBITDA[^»]*\d|Стаття|Валовий прибуток|Рахунок 1|Людина|Засновник/.test(z.ai), 'Соломія читає через адресу: ' + h); }
  await q.goto('file://' + R + '/index.html#tab=sales&pn=' + encodeURIComponent('t:nfin')); await q.reload(); await q.waitForTimeout(1300);
  say(await q.evaluate(() => !/EBITDA/.test(document.body.innerText)), 'розділ відкрився в панелі за посиланням');
  await q.evaluate(() => { window.TABLO_USER = { email: 'other@example.com', actions: [] }; window.dispatchEvent(new Event('tablo-user')); }); await q.waitForTimeout(400);
  say(await q.evaluate(() => !/EBITDA|Контрагент/.test(document.querySelector('#app').innerText + (document.querySelector('#pnl') || {}).innerText) && !/New Finmap/.test(document.querySelector('#side').innerText)), 'дані лишились після зміни людини');
  await b.close(); console.log(bad.map(x => '✗ ' + x).join('\n') + (bad.length ? '\nНЕ ПУБЛІКУВАТИ' : 'УСЕ ДОБРЕ · закритий розділ')); process.exit(bad.length ? 1 : 0);
})();
