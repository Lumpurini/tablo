/* Калькулятор собівартості — робоча зона дії calc (з 11.12.2026; раніше демо). Екрани в стилі табло.
   Розрахунок і перевірки — у calc-core.js (перенесено дослівно з калькулятора Антона).
   Дані: функції бази calc_demo_load і calc_demo_save (схема calc, копія бази Антона на 07.12.2026).
   Доступ: platform_my_actions / calc_demo_load (level, can_edit). */
(function () {
  /* Помічники сторінки табло передає через Calc.init (код табло живе у власній області видимості). */
  var G = { esc: function (x) { return String(x == null ? '' : x); }, kpi: function () { return ''; }, card: function () { return ''; }, render: function () {}, S: function () { return {}; }, go: function () {} };
  function esc(x) { return G.esc(x); }
  function kpi() { return G.kpi.apply(null, arguments); }
  function card() { return G.card.apply(null, arguments); }
  var C = window.CalcCore, num = C.num;
  function f2(n) { return C.fmt(n, 2); }
  function f0(n) { return C.fmt(n, 0); }
  function zl(n) { return C.fmt(n, 2) + ' zł'; }
  function e(s) { return esc(s); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function dms(d) { return d ? '<span class="cdt" title="' + dmy(d) + '">' + String(d).slice(8, 10) + '.' + String(d).slice(5, 7) + '</span>' : '—'; }
  function dmy(d) { return d ? String(d).slice(8, 10) + '.' + String(d).slice(5, 7) + '.' + String(d).slice(0, 4) : '—'; }
  var STEPS = ['Партія', 'Інвойси', 'Витрати', 'Розрахунок'];

  var K = { st: null, loading: false, err: '', saving: 0, saveMsg: '', saveErr: '', timers: {},
    ui: { step: {}, skuQ: '', skuSup: '', skuStat: '', skuAdd: null, cbmEdit: null, csv: null, supEdit: null, ordNew: null, payNew: null, expFrom: '', expTo: '', wacDate: '', newBatch: null } };
  function who() { var u = window.TABLO_USER; if (u && (u.name || u.email)) return u.name || u.email; try { return localStorage.getItem('calcWho') || ''; } catch (x) { return ''; } }
  /* Право (11.12): «працює» вносить зміни, «дивиться» лише бачить. Без can_edit усі поля вимкнені, кнопки змін сховані. */
  var VIEW_ACTS = { reload: 1, step: 1, csv: 1, xlsx: 1, payee: 1, wacAll: 1, wacCsv: 1, wacX: 1, expCsv: 1, expJson: 1 };
  function ro() { return !K.canEdit; }

  /* ---------- база ---------- */
  function load(force) {
    if (K.loading || (K.st && !force)) return;
    K.loading = true; K.err = '';
    window.__calcRpc('calc_demo_load', {}).then(function (d) {
      K.st = C.fromLoad(d); K.loadedAt = d.loaded_at; K.level = d.level || ''; K.canEdit = !!d.can_edit; K.loading = false; refresh();
    }).catch(function (x) { K.loading = false; K.err = (x && x.message) || 'помилка'; refresh(); });
  }
  function setSaveStatus() {
    var el = document.getElementById('csave'); if (!el) return;
    el.className = 'csave' + (K.saveErr ? ' bad' : '');
    el.textContent = K.saving ? 'Зберігаю…' : K.saveErr ? 'Не збережено: ' + K.saveErr : K.saveMsg;
  }
  function save(payload) {
    payload.who = who() || 'демо без імені';
    K.saving++; K.saveErr = ''; setSaveStatus();
    return window.__calcRpc('calc_demo_save', { p: payload }).then(function (r) {
      K.saving--; if (!r || r.ok === false) throw new Error((r && r.error) || 'база не прийняла');
      var t = new Date(); K.saveMsg = 'Збережено о ' + ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2); setSaveStatus(); return r;
    }).catch(function (x) { K.saving = Math.max(0, K.saving - 1); K.saveErr = (x && x.message) || 'помилка'; setSaveStatus(); });
  }
  function skuIdByArticle(a) { var s = K.st.skus.find(function (x) { return x.article === a; }); return s ? s.id : null; }
  function saveBatchNow(id) {
    var b = K.st.batches[id]; if (!b) return;
    var p = { batches: [C.toDbBatch(b)], replace_lines_of_batch: id,
      invoice_lines: b.invoiceLines.map(function (l) { return C.toDbInvoiceLine(id, l, skuIdByArticle); }),
      cost_lines: b.costLines.map(function (c) { return C.toDbCostLine(id, c); }),
      batch_results: (b.results || []).map(function (r) { return C.toDbResult(id, r, skuIdByArticle); }) };
    b._raw = p.batches[0];
    p.invoice_lines.forEach(function (row, i) { b.invoiceLines[i]._raw = row; });
    p.cost_lines.forEach(function (row, i) { b.costLines[i]._raw = row; });
    return save(p);
  }
  function scheduleBatch(id) { clearTimeout(K.timers[id]); K.timers[id] = setTimeout(function () { saveBatchNow(id); }, 600); }
  function saveSkus(list) { var rows = list.map(C.toDbSku); list.forEach(function (s, i) { s.id = rows[i].id; s._raw = rows[i]; }); return save({ skus: rows }); }
  function saveNbp(row) { save({ nbp_rates: [row] }); }

  /* ---------- перемальовування зі збереженням фокуса ---------- */
  function refresh() {
    setTimeout(function () {
      var a = document.activeElement, f = a && a.dataset ? a.dataset.cf : null, pos = null;
      try { if (f && a.selectionStart != null) pos = a.selectionStart; } catch (x) {}
      G.render();
      if (f) { var el = document.querySelector('[data-cf="' + (window.CSS && CSS.escape ? CSS.escape(f) : f) + '"]'); if (el) { el.focus(); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (x) {} } }
    }, 0);
  }

  /* ---------- дрібні елементи ---------- */
  function inp(key, val, o) {
    o = o || {};
    var v = val == null ? '' : val;
    return '<input class="cin' + (o.cls ? ' ' + o.cls : '') + '" data-cf="' + e(key) + '"' + (o.type ? ' type="' + o.type + '"' : '') + (o.step ? ' step="' + o.step + '"' : '') +
      (o.ph ? ' placeholder="' + e(o.ph) + '"' : '') + (o.w ? ' style="width:' + o.w + 'px"' : '') + (o.dis || ro() ? ' disabled' : '') + ' value="' + e(v) + '">';
  }
  function sel(key, val, opts, o) {
    o = o || {};
    return '<select class="cin' + (o.cls ? ' ' + o.cls : '') + '" data-cf="' + e(key) + '"' + (o.w ? ' style="min-width:' + o.w + 'px"' : '') + (o.dis || ro() ? ' disabled' : '') + '>' +
      opts.map(function (x) { var v = Array.isArray(x) ? x[0] : x, t = Array.isArray(x) ? x[1] : x; return '<option value="' + e(v) + '"' + (String(v) === String(val == null ? '' : val) ? ' selected' : '') + '>' + e(t) + '</option>'; }).join('') + '</select>';
  }
  function chk(key, on, dis) { return '<input type="checkbox" class="cchk" data-cf="' + e(key) + '"' + (on ? ' checked' : '') + (dis || ro() ? ' disabled' : '') + '>'; }
  function btn(act, label, o) { o = o || {}; if (ro() && !VIEW_ACTS[String(act).split('|')[0]]) return ''; return '<button class="cbtn' + (o.pri ? ' pri' : '') + (o.sm ? ' sm' : '') + '" data-ca="' + e(act) + '"' + (o.dis ? ' disabled' : '') + (o.title ? ' title="' + e(o.title) + '"' : '') + '>' + label + '</button>'; }
  function statusPill(s) { return '<span class="cst ' + (s === 'закрито' ? 'cl' : s === 'розраховано' ? 'ca' : 'dr') + '">' + e(s || 'чернетка') + '</span>'; }
  function head() {
    if (!K.st) return '';
    if (ro()) return '<div class="cbn"><div class="cbt"><b>Лише перегляд.</b> Вносити зміни може відповідальний за калькулятор.</div></div>';
    return '<div class="cbn"><div class="cbt">Зміни зберігаються одразу, від імені <b>' + e(who()) + '</b>.</div><div class="cwho"><span id="csave" class="csave' + (K.saveErr ? ' bad' : '') + '">' + e(K.saving ? 'Зберігаю…' : K.saveErr ? 'Не збережено: ' + K.saveErr : K.saveMsg) + '</span></div></div>';
  }
  /* смуга показників: [підпис, значення, примітка] */
  function strip(items) {
    return '<div class="ckp">' + items.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>';
  }
  function fld(label, html, cls) { return '<div class="cfl' + (cls ? ' ' + cls : '') + '"><label>' + label + '</label>' + html + '</div>'; }
  function val(label, v, cls) { return '<div class="cfl' + (cls ? ' ' + cls : '') + '"><label>' + label + '</label><div class="cval">' + (v === '' || v == null ? '<span class="mut">—</span>' : v) + '</div></div>'; }
  function guard() {
    load();
    if (K.err) return head() + '<div class="card"><div class="mut">Не вдалося отримати дані калькулятора: ' + e(K.err) + '. ' + btn('reload', 'Спробувати ще раз') + '</div></div>';
    if (!K.st) return head() + '<div class="card"><div class="mut">Завантаження даних калькулятора…</div></div>';
    return null;
  }

  /* ---------- підсумки партії ---------- */
  function batchTotals(b) {
    var skuBy = new Map(K.st.skus.map(function (x) { return [x.article, x]; }));
    var qty = 0, purchase = 0, vol = 0;
    b.invoiceLines.forEach(function (l) { qty += num(l.qty); purchase += num(l.qty) * num(l.price) * (l.currency === 'PLN' ? 1 : num(l.exchangeRate));
      var pv = num(l.plVolume); if (pv > 0) vol += pv; else { var sk = skuBy.get(l.skuArticle); vol += sk && sk.cbm_per_unit ? num(l.qty) * sk.cbm_per_unit : 0; } });
    var costs = 0, vat = 0;
    b.costLines.forEach(function (c) { var a = c.currency === 'PLN' ? num(c.amount) : num(c.amount) * num(c.exchangeRate); if (c.includeInCost) costs += a; else vat += a; });
    return { qty: qty, purchase: purchase, costs: costs, outside: vat, total: purchase + costs, vol: vol };
  }
  function storedCheck(b) {
    if (!b.invoiceLines.length) return b.results && b.results.length ? { kind: 'service' } : { kind: 'empty' };
    if (!b.results || !b.results.length) return { kind: 'none' };
    var live = C.runCalc(b, K.st.skus).results, mx = 0, miss = 0;
    b.results.forEach(function (s) { var x = live.find(function (q) { return q.article === s.article; }); if (!x) { miss++; return; } mx = Math.max(mx, Math.abs(x.unitCost - num(s.unitCost))); });
    return { kind: miss || mx >= 0.005 ? 'diff' : 'ok', max: mx, miss: miss };
  }

  /* ---------- Партії (журнал) ---------- */
  function pageBatches() {
    var g = guard(); if (g) return g;
    var st = K.st, h = head();
    var rows = st.batchOrder.filter(function (id) { return !st.batches[id].archived; }).slice().reverse();
    var tot = { n: 0, qty: 0, total: 0 };
    var t = '<div class="tw"><table class="cjt"><tr><th>Партія</th><th>Прийнято</th><th>Постачальники</th><th>Статус</th><th>Штук</th><th>Повна вартість</th><th>Перерахунок</th><th></th></tr>';
    rows.forEach(function (id) {
      var b = st.batches[id], T = batchTotals(b), ck = storedCheck(b);
      var sup = Array.from(new Set(b.invoiceLines.map(function (l) { return l.supplier; }).filter(Boolean))).join(', ') || '—';
      var cks = ck.kind === 'ok' ? '<span class="pill up">збігається</span>' : ck.kind === 'diff' ? '<span class="pill down">розбіжність</span>' : ck.kind === 'service' ? '<span class="mut">службовий запис</span>' : '<span class="mut">ще не рахували</span>';
      if (b.invoiceLines.length && !b.isCorrection) { tot.n++; tot.qty += T.qty; tot.total += T.total; }
      t += '<tr class="go" data-go="card=b:' + e(id) + '"><td><b>' + e(id) + '</b>' + (b.isCorrection ? '<div class="csm">коригування</div>' : '') + '</td><td>' + dms(b.date) + '</td><td>' + e(sup) + '</td><td>' + statusPill(b.status) + '</td><td>' + (b.invoiceLines.length ? f0(T.qty) : '<span class="mut">—</span>') + '</td><td>' + (b.invoiceLines.length ? zl(T.total) : '<span class="mut">—</span>') + '</td><td>' + cks + '</td><td><span class="open">Відкрити →</span></td></tr>';
    });
    t += '</table></div>';
    var nb = K.ui.newBatch;
    var form = nb ? '<div class="card cform"><h3>Нова поставка</h3><div class="cgrid">' +
      '<div class="cfl"><label>Номер партії</label>' + inp('nb|id', nb.id, { ph: 'IMP-РРРР-ММ' }) + '</div>' +
      '<div class="cfl"><label>Дата приймання на склад</label>' + inp('nb|date', nb.date, { type: 'date' }) + '</div></div>' +
      (nb.err ? '<div class="cerr">' + e(nb.err) + '</div>' : '') + '<div class="cact">' + btn('nbSave', 'Створити партію', { pri: 1 }) + btn('nbCancel', 'Скасувати') + '</div></div>' : '';
    return h + strip([['Поставок', f0(tot.n), 'без службових записів і коригувань'], ['Штук завезено', f0(tot.qty), 'за всіма поставками'], ['Повна вартість', zl(tot.total), 'закупівля + імпортні витрати']]) +
      form + card('Партії', 'Поставка = одна партія товару. Клік по рядку відкриває майстер поставки', (nb ? '' : '<div class="cact" style="margin:0 0 12px">' + btn('nbOpen', '+ Нова поставка', { pri: 1 }) + '</div>') + t,
        '«Перерахунок»: калькулятор щойно перерахував партію за її рядками й порівняв зі збереженою собівартістю. «Збігається» означає, що різниця менша за пів копійки на кожному товарі.');
  }

  /* ---------- Майстер поставки ---------- */
  function cardBatch(id) {
    var g = guard(); if (g) return g;
    var st = K.st, b = st.batches[id];
    if (!b) return head() + '<div class="card"><div class="mut">Партію ' + e(id) + ' не знайдено.</div></div>';
    var ro = b.status === 'закрито', step = K.ui.step[id] || (b.results ? 4 : 1), T = batchTotals(b);
    var calc = C.runCalc(b, st.skus), alerts = C.computeAlerts(b, calc, st), errs = alerts.filter(function (a) { return a.level === 'error'; }), warns = alerts.filter(function (a) { return a.level !== 'error'; });
    var problems = C.validateBatch(b, st.skus).concat(errs.map(function (a) { return 'Запобіжник: ' + a.text; }));
    var canFinalize = calc.checksumOk && !problems.length;
    var h = head() + '<div class="chd"><button class="back" data-go="tab=cbat">← До партій</button>' + statusPill(b.status) + (b.isCorrection ? '<span class="cst dr">коригування</span>' : '') + (ro ? '<span class="mut">Партія закрита, змінювати її не можна.</span>' : '') + '</div>';
    var fv = num(b.forwarderVolume);
    h += strip([['Штук', f0(T.qty), b.invoiceLines.length + ' рядків інвойсів'], ['Закупівля', zl(T.purchase), 'ціна × курс NBP'],
      ['Імпортні витрати', zl(T.costs), T.outside ? 'ще ' + zl(T.outside) + ' поза собівартістю' : 'усе в собівартості'],
      ['Повна вартість', zl(T.total), T.qty ? 'у середньому ' + zl(T.total / T.qty) + ' за шт' : ''],
      ['Об\'єм', C.fmt(T.vol, 2) + ' м³', fv ? 'експедитор: ' + f2(fv) + ' м³' : 'об\'єм експедитора не внесено']]);
    h += '<div class="cstp">' + STEPS.map(function (s, i) { return '<button class="' + (step === i + 1 ? 'on' : '') + '" data-ca="step|' + e(id) + '|' + (i + 1) + '"><i>' + (i + 1) + '</i>' + s + (i === 3 && problems.length && !ro ? ' <span class="pill down">' + problems.length + '</span>' : '') + '</button>'; }).join('') + '</div>';
    if (step === 1) h += stepBatch(b, ro);
    if (step === 2) h += stepInvoices(b, ro);
    if (step === 3) h += stepCosts(b, ro);
    if (step === 4) h += stepCalc(b, ro, calc, errs, warns, problems, canFinalize);
    h += '<div class="cnav">' + (step > 1 ? btn('step|' + id + '|' + (step - 1), '← ' + STEPS[step - 2]) : '<span></span>') + (step < 4 ? btn('step|' + id + '|' + (step + 1), STEPS[step] + ' →', { pri: 1 }) : '') + '</div>';
    return h;
  }
  function stepBatch(b, ro) {
    var k = 'b|' + b.id + '|';
    var desc = 'Коли товар прийнято на склад, яким документом приїхав і який об\'єм у документі експедитора';
    if (ro) return card('Партія', desc, '<div class="cgrid">' + val('Номер партії', '<b>' + e(b.id) + '</b>') + val('Дата приймання на склад', dmy(b.date)) +
      val('Транспортний документ', e(b.transportDocument)) + val('Об\'єм за документом експедитора', b.forwarderVolume === '' ? '' : f2(num(b.forwarderVolume)) + ' м³') +
      val('У середньозваженій собівартості', b.includeInAverage !== false ? 'так' : 'ні') + val('Коригування', b.isCorrection ? 'так, додає витрати без штук' : 'ні') +
      val('Коментар', e(b.comment), 'cwide') + '</div>');
    return card('Партія', desc, '<div class="cgrid">' +
      val('Номер партії', '<b>' + e(b.id) + '</b>') +
      fld('Дата приймання на склад', inp(k + 'date', b.date, { type: 'date' })) +
      fld('Транспортний документ', inp(k + 'transportDocument', b.transportDocument)) +
      fld('Об\'єм за документом експедитора, м³', inp(k + 'forwarderVolume', b.forwarderVolume, { type: 'number', step: '0.01' })) +
      fld('Коментар', '<textarea class="cin" rows="3" data-cf="' + e(k + 'comment') + '">' + e(b.comment) + '</textarea>', 'cwide') +
      '<div class="cfl cwide cchks"><label class="cck">' + chk(k + 'includeInAverage', b.includeInAverage !== false) + ' Враховувати в середньозваженій собівартості</label>' +
      '<label class="cck">' + chk(k + 'isCorrection', !!b.isCorrection) + ' Коригування (додає витрати, але не штуки)</label></div>' +
      '</div>');
  }
  function skuName(a) { var x = K.st.skus.find(function (q) { return q.article === a; }); return x ? String(x.name) : ''; }
  function stepInvoices(b, ro) {
    var st = K.st, k = 'il|' + b.id + '|', skuOpts = [['', '— обрати товар —']].concat(st.skus.map(function (s) { return [s.article, s.article + ' — ' + String(s.name).slice(0, 48)]; }));
    var T = batchTotals(b), body = '';
    var desc = 'Кожен рядок інвойсу: товар, кількість, ціна й валюта. Курс NBP підтягується сам за попередній робочий день до дати оплати';
    var foot = 'Звірте об\'єм ' + C.fmt(T.vol, 3) + ' м³ з документом експедитора' + (num(b.forwarderVolume) ? ' (' + f2(num(b.forwarderVolume)) + ' м³)' : '') + '. Курс, введений вручну, більше не оновлюється сам.';
    if (ro) {
      body = '<div class="tw"><table class="crt"><tr><th>Товар</th><th>Постачальник та інвойс</th><th>Штук</th><th>Ціна</th><th>Курс NBP</th><th>Закупівля, zł</th></tr>';
      b.invoiceLines.forEach(function (l) {
        var pp = num(l.qty) * num(l.price) * (l.currency === 'PLN' ? 1 : num(l.exchangeRate));
        body += '<tr><td><b>' + e(l.skuArticle || '—') + '</b><div class="csm">' + e(skuName(l.skuArticle).slice(0, 70)) + '</div>' + (l.comment ? '<div class="ccom">' + e(l.comment) + '</div>' : '') + '</td>' +
          '<td>' + e(l.supplier) + '<div class="csm">' + e(l.invoiceNumber) + (l.invoiceDate ? ' від ' + dms(l.invoiceDate) : '') + '</div></td><td>' + f0(l.qty) + '</td>' +
          '<td>' + C.fmt(l.price, 2) + ' ' + e(l.currency) + '</td><td>' + (l.currency === 'PLN' ? '—' : C.fmt(l.exchangeRate, 4)) + (l.paymentDate ? '<div class="csm">оплата ' + dms(l.paymentDate) + '</div>' : '') + '</td><td><b>' + f2(pp) + '</b></td></tr>';
      });
      if (!b.invoiceLines.length) body += '<tr><td colspan="6" class="mut">Рядків немає.</td></tr>';
      body += '<tr class="sum"><td colspan="2">Разом · об\'єм ' + C.fmt(T.vol, 3) + ' м³</td><td>' + f0(T.qty) + '</td><td colspan="2"></td><td><b>' + f2(T.purchase) + '</b></td></tr></table></div>';
      return card('Інвойси постачальників', desc, body, foot);
    }
    b.invoiceLines.forEach(function (l, i) {
      var kk = k + l.id + '|', pp = num(l.qty) * num(l.price) * (l.currency === 'PLN' ? 1 : num(l.exchangeRate));
      body += '<div class="cline"><div class="clh"><span class="cln">' + (i + 1) + '</span><b>' + e(l.skuArticle || 'Новий рядок') + '</b><span class="mut">' + e(skuName(l.skuArticle).slice(0, 50)) + '</span><span class="clsum">' + zl(pp) + '</span>' + btn('delil|' + b.id + '|' + l.id, 'Прибрати', { sm: 1 }) + '</div><div class="clg">' +
        fld('Товар', sel(kk + 'skuArticle', l.skuArticle, skuOpts), 'w2') + fld('Постачальник', inp(kk + 'supplier', l.supplier)) + fld('Артикул постачальника', inp(kk + 'supplierArticle', l.supplierArticle)) +
        fld('№ інвойсу', inp(kk + 'invoiceNumber', l.invoiceNumber)) + fld('Дата інвойсу', inp(kk + 'invoiceDate', l.invoiceDate, { type: 'date' })) +
        fld('Штук', inp(kk + 'qty', l.qty, { type: 'number' })) + fld('Ціна', inp(kk + 'price', l.price, { type: 'number', step: '0.01' })) + fld('Валюта', sel(kk + 'currency', l.currency, ['USD', 'EUR', 'PLN'])) +
        fld('Дата оплати', inp(kk + 'paymentDate', l.paymentDate, { type: 'date' })) + fld('Курс NBP' + (l.rateLoading ? ' · оновлюю…' : ''), inp(kk + 'exchangeRate', l.exchangeRate, { type: 'number', step: '0.0001', dis: l.currency === 'PLN' })) +
        fld('Об\'єм, м³', inp(kk + 'plVolume', l.plVolume, { type: 'number', step: '0.001', ph: 'з довідника' })) + fld('Коментар', inp(kk + 'comment', l.comment), 'w2') + '</div></div>';
    });
    if (!b.invoiceLines.length) body += '<div class="mut cempty">Рядків ще немає. Додайте перший рядок інвойсу.</div>';
    body += '<div class="ctot"><span>Разом: <b>' + f0(T.qty) + ' шт</b></span><span>об\'єм <b>' + C.fmt(T.vol, 3) + ' м³</b></span><span>закупівля <b>' + zl(T.purchase) + '</b></span></div>';
    return card('Інвойси постачальників', desc, body + '<div class="cact">' + btn('addil|' + b.id, '+ Додати рядок', { pri: 1 }) + '</div>', foot);
  }
  var DRV = [['вартість', 'за вартістю'], ['CBM', 'за об\'ємом'], ['шт', 'порівну на штуку']];
  function drvName(d) { var x = DRV.find(function (q) { return q[0] === d; }); return x ? x[1] : (d || '—'); }
  function scopeName(s) { return s === 'Загальна поставка' ? 'уся поставка' : s; }
  function stepCosts(b, ro) {
    var st = K.st, k = 'cl|' + b.id + '|';
    var sups = Array.from(new Set(b.invoiceLines.map(function (l) { return l.supplier; }).filter(Boolean)));
    var skus = Array.from(new Set(b.invoiceLines.map(function (l) { return l.skuArticle; }).filter(Boolean)));
    var scopeOpts = [['Загальна поставка', 'Уся поставка']].concat(sups.map(function (s) { return [s, 'Постачальник ' + s]; })).concat(skus.map(function (s) { return [s, 'Товар ' + s]; }));
    var payees = [['', '—']].concat(st.suppliers.filter(function (s) { return s.is_active !== false; }).map(function (s) { return s.name; }));
    var inc = 0, out = 0, body = '';
    var desc = 'Фрахт, мито, брокер, доставка на склад. Для кожної витрати: на що її розподілити і як';
    var foot = 'Фрахт, остання миля, палетування й зберігання розподіляються за об\'ємом, решта за вартістю (тип витрати сам ставить правило, його можна змінити). Імпортний ПДВ у собівартість не входить.';
    b.costLines.forEach(function (c) { var a = c.currency === 'PLN' ? num(c.amount) : num(c.amount) * num(c.exchangeRate); if (c.includeInCost) inc += a; else out += a; });
    if (ro) {
      var rows = function (list) {
        return list.map(function (c) {
          var a = c.currency === 'PLN' ? num(c.amount) : num(c.amount) * num(c.exchangeRate);
          return '<tr><td><b>' + e(c.costType) + '</b><div class="csm">' + e(c.payee || '') + (c.document ? ' · ' + e(c.document) : '') + '</div>' + (c.comment ? '<div class="ccom">' + e(c.comment) + '</div>' : '') + '</td>' +
            '<td>' + e(scopeName(c.scope)) + '<div class="csm">' + e(drvName(c.driver)) + '</div></td><td>' + dms(c.date) + '</td><td>' + C.fmt(c.amount, 2) + ' ' + e(c.currency) + (c.currency === 'PLN' ? '' : '<div class="csm">курс ' + C.fmt(c.exchangeRate, 4) + '</div>') + '</td><td><b>' + f2(a) + '</b></td></tr>';
        }).join('');
      };
      var hd = '<tr><th>Витрата</th><th>На що й як розподілено</th><th>Дата оплати</th><th>Сума</th><th>Сума, zł</th></tr>';
      var inL = b.costLines.filter(function (c) { return c.includeInCost; }), outL = b.costLines.filter(function (c) { return !c.includeInCost; });
      body = '<div class="tw"><table class="crt">' + hd + rows(inL) + (inL.length ? '' : '<tr><td colspan="5" class="mut">Витрат немає.</td></tr>') + '<tr class="sum"><td colspan="4">У собівартості</td><td><b>' + f2(inc) + '</b></td></tr></table></div>';
      if (outL.length) body += '<h4 class="csub">Поза собівартістю (ПДВ, разові втрати)</h4><div class="tw"><table class="crt cout">' + hd + rows(outL) + '<tr class="sum"><td colspan="4">Разом поза собівартістю</td><td><b>' + f2(out) + '</b></td></tr></table></div>';
      return card('Імпортні витрати', desc, body, foot);
    }
    b.costLines.forEach(function (c, i) {
      var kk = k + c.id + '|', a = c.currency === 'PLN' ? num(c.amount) : num(c.amount) * num(c.exchangeRate);
      var types = C.COST_TYPES.indexOf(c.costType) < 0 && c.costType ? C.COST_TYPES.concat([c.costType]) : C.COST_TYPES;
      var so = scopeOpts.some(function (x) { return x[0] === c.scope; }) ? scopeOpts : scopeOpts.concat([[c.scope, c.scope]]);
      var po = payees.some(function (x) { return (Array.isArray(x) ? x[0] : x) === (c.payee || ''); }) ? payees : payees.concat([c.payee]);
      body += '<div class="cline' + (c.includeInCost ? '' : ' cout') + '"><div class="clh"><span class="cln">' + (i + 1) + '</span><b>' + e(c.costType || 'Нова витрата') + '</b><span class="mut">' + (c.includeInCost ? '' : 'поза собівартістю') + '</span><span class="clsum">' + zl(a) + '</span>' + btn('delcl|' + b.id + '|' + c.id, 'Прибрати', { sm: 1 }) + '</div><div class="clg">' +
        fld('Тип витрати', sel(kk + 'costType', c.costType, types), 'w2') + fld('На що розподілити', sel(kk + 'scope', c.scope, so)) + fld('Як розподілити', sel(kk + 'driver', c.driver, DRV)) +
        fld('Кому платили', sel(kk + 'payee', c.payee || '', po)) + fld('Документ', inp(kk + 'document', c.document)) + fld('Дата оплати', inp(kk + 'date', c.date, { type: 'date' })) +
        fld('Сума', inp(kk + 'amount', c.amount, { type: 'number', step: '0.01' })) + fld('Валюта', sel(kk + 'currency', c.currency, ['PLN', 'USD', 'EUR'])) +
        fld('Курс NBP' + (c.rateLoading ? ' · оновлюю…' : ''), inp(kk + 'exchangeRate', c.exchangeRate, { type: 'number', step: '0.0001', dis: c.currency === 'PLN' })) +
        fld('Коментар', inp(kk + 'comment', c.comment), 'w2') +
        '<div class="cfl cchks"><label class="cck">' + chk(kk + 'includeInCost', !!c.includeInCost, c.costType === 'Імпортний ПДВ') + ' У собівартості</label></div></div></div>';
    });
    if (!b.costLines.length) body += '<div class="mut cempty">Витрат ще немає. Додайте першу витрату.</div>';
    body += '<div class="ctot"><span>У собівартості <b>' + zl(inc) + '</b></span>' + (out ? '<span>поза собівартістю <b>' + zl(out) + '</b></span>' : '') + '</div>';
    return card('Імпортні витрати', desc, body + '<div class="cact">' + btn('addcl|' + b.id, '+ Додати витрату', { pri: 1 }) + '</div>', foot);
  }
  function stepCalc(b, ro, calc, errs, warns, problems, canFinalize) {
    var h = '', id = b.id;
    var stored = {}; (b.results || []).forEach(function (r) { stored[r.article] = r; });
    var hasStored = !!(b.results && b.results.length);
    var acts = '<div class="cact">' +
      (ro ? '' : btn('savecalc|' + id, 'Зберегти розрахунок', { pri: 1, dis: !canFinalize, title: canFinalize ? '' : 'Спершу виправте помилки нижче' }) + btn('close|' + id, 'Закрити партію', { dis: !(b.status === 'розраховано' && canFinalize), title: 'Можна після збереження розрахунку' })) +
      btn('csv|' + id, '⬇ Файл для Base (CSV)', { dis: !canFinalize && !ro }) + btn('xlsx|' + id, '⬇ Файл для Base (XLSX)', { dis: !canFinalize && !ro }) + btn('payee|' + id, '⬇ Витрати за контрагентами (CSV)', { dis: !canFinalize && !ro }) + btn('payee|' + id + '|x', '⬇ Витрати за контрагентами (XLSX)', { dis: !canFinalize && !ro }) + '</div>';
    if (problems.length && !ro) h += '<div class="card cbad"><h3>Виправте перед збереженням</h3><ol class="cal">' + problems.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('') + '</ol></div>';
    var big = '<div class="cbig ' + (calc.checksumOk ? 'ok' : 'bad') + '">' + (calc.checksumOk ? 'Звірка збігається: розподілено ' + zl(calc.sumAllocated) + ', тобто всі витрати до копійки' : 'Розбіжність: розподілено ' + zl(calc.sumAllocated) + ', а витрат до розподілу ' + zl(calc.sumIncludedCosts)) + '</div>';
    if (!b.invoiceLines.length && hasStored) big = '<div class="cbn">Службовий запис: у партії немає інвойсів, а збережені рядки собівартості внесено в базу напряму (' + b.results.length + ' рядків). Калькулятор Антона цей запис не рахує; тут він враховується в середній собівартості саме так, як збережений.</div>';
    var cmp = '';
    if (hasStored && calc.results.length) {
      var mx = 0, nw = 0; calc.results.forEach(function (r) { var s0 = stored[r.article]; if (!s0) nw++; else mx = Math.max(mx, Math.abs(r.unitCost - num(s0.unitCost))); });
      cmp = '<div class="cbig ' + (mx < 0.005 && !nw ? 'ok' : 'bad') + '">' + (mx < 0.005 && !nw ? 'Перерахунок збігається зі збереженою собівартістю для всіх ' + calc.results.length + ' товарів (різниця 0,00 zł)' : 'Перерахунок відрізняється від збереженої собівартості: найбільша різниця ' + zl(mx) + (nw ? ', нових товарів ' + nw : '')) + '</div>';
    }
    var t = '<div class="tw"><table class="cres"><tr><th>Постачальник</th><th>Товар</th><th>Штук</th><th>Закупівля</th><th>Витрати постачальника</th><th>Витрати поставки</th><th>Повна вартість</th><th>Собівартість за шт</th>' + (hasStored ? '<th>Збережено</th><th>Різниця</th>' : '') + '</tr>';
    calc.results.forEach(function (r) {
      var s = stored[r.article], d = s ? r.unitCost - num(s.unitCost) : null;
      t += '<tr><td>' + e(r.supplier) + '</td><td><b>' + e(r.article) + '</b><div class="csm">' + e(String(r.name).slice(0, 60)) + '</div></td><td>' + f0(r.qty) + '</td><td>' + f2(r.purchasePln) + '</td><td>' + f2(r.allocatedSupplierCosts) + '</td><td>' + f2(r.allocatedBatchCosts) + '</td><td>' + f2(r.totalCost) + '</td><td><b>' + zl(r.unitCost) + '</b></td>' +
        (hasStored ? '<td class="mut">' + (s ? f2(s.unitCost) : '—') + '</td><td>' + (d == null ? '<span class="mut">нове</span>' : Math.abs(d) < 0.005 ? '<span class="pill up">0,00</span>' : '<span class="pill down">' + (d > 0 ? '+' : '') + f2(d) + '</span>') + '</td>' : '') + '</tr>';
    });
    if (!calc.results.length) t += '<tr><td colspan="10" class="mut">Немає рядків інвойсів із товаром.</td></tr>';
    t += '</table></div>';
    h += acts + big + cmp + card('Собівартість товарів партії', 'Рахується наживо з рядків інвойсів і витрат' + (hasStored ? '; «Збережено» — собівартість, записана в базі при закритті' : ''), t,
      'Витрати постачальника — ті, що стосуються лише його товарів (фрахт його контейнера, мито за його позиціями). Витрати поставки — спільні для всієї партії.');
    if (errs.length || warns.length) {
      var al = errs.map(function (a) { return '<li class="ce">' + e(a.text) + '</li>'; }).join('');
      if (ro && warns.length) al += '<li class="cmu">Партія закрита: ' + warns.length + ' попереджень приховано, їх перевірили під час закриття. Помилки показуються завжди.</li>';
      else al += warns.map(function (a) { return '<li class="cw">' + e(a.text) + '</li>'; }).join('');
      h += '<div style="height:16px"></div>' + card('Запобіжники', 'Автоматичні перевірки партії за нормами попередніх поставок', '<ol class="cal">' + al + '</ol>');
    }
    if (calc.warnings.length) h += '<div style="height:16px"></div>' + card('Об\'єм не заповнено', ro ? '' : 'Поки об\'єм не внесено, розрахунок зберегти не можна', '<ol class="cal">' + calc.warnings.map(function (w) { return '<li class="' + (ro ? 'cw' : 'ce') + '">«' + e(w.costType) + '» (' + e(w.document) + '): немає об\'єму для ' + e(w.skusList) + (ro ? ', тому цю витрату розподілено за вартістю.' : '. Цифри нижче попередні: цю витрату тимчасово поділено за вартістю.') + '</li>'; }).join('') + '</ol>');
    return h;
  }

  /* ---------- Середня собівартість ---------- */
  function pageWac() {
    var g = guard(); if (g) return g;
    var st = K.st, d = K.ui.wacDate, rows = C.computeWacRows(st.batches, st.skus, d || null);
    var t = '<div class="tw"><table><tr><th>Товар</th><th>Постачальник</th><th>Штук у розрахунку</th><th>Середньозважена собівартість</th></tr>';
    rows.forEach(function (r) { t += '<tr><td><b>' + e(r.article) + '</b><div class="csm">' + e(String(r.name).slice(0, 70)) + '</div></td><td>' + e(r.supplier) + '</td><td>' + f0(r.qty) + '</td><td><b>' + (r.unitCost == null ? '—' : zl(r.unitCost)) + '</b></td></tr>'; });
    t += '</table></div>';
    return head() + '<div class="cact ctool"><label class="cfl inl"><span>Станом на дату</span>' + inp('wacDate', d, { type: 'date' }) + '</label>' + (d ? btn('wacAll', 'Без дати (усі партії)') : '') +
      btn('wacCsv', '⬇ Файл для Base (CSV)') + btn('wacX', '⬇ Файл для Base (XLSX)') + '</div>' +
      card('Середньозважена собівартість' + (d ? ' на ' + dmy(d) : ''), 'Усі партії, позначені «враховувати в середньозваженій»' + (d ? ', з датою приймання до ' + dmy(d) + ' включно' : ''), t,
        'Сума повних вартостей товару по партіях, поділена на штуки. Коригування додає витрати, але не штуки. Службовий запис списання проданих штук (WAC-2026-11-06) рахується за збереженими сумами.');
  }

  /* ---------- Товари ---------- */
  function pageSkus() {
    var g = guard(); if (g) return g;
    var st = K.st, u = K.ui, q = (u.skuQ || '').toLowerCase();
    var sups = Array.from(new Set(st.skus.map(function (s) { return s.supplier; }).filter(Boolean))).sort();
    var list = st.skus.filter(function (s) {
      if (u.skuSup && s.supplier !== u.skuSup) return false; if (u.skuStat && s.status !== u.skuStat) return false;
      if (q && !(String(s.article).toLowerCase().indexOf(q) >= 0 || String(s.name).toLowerCase().indexOf(q) >= 0 || String(s.ean || '').indexOf(q) >= 0)) return false; return true;
    });
    var noCbm = st.skus.filter(function (s) { return s.cbm_per_unit == null || (s.cbm_source || '').indexOf('перевір') >= 0; }).length;
    var t = '<div class="tw"><table class="cskut"><tr><th>Товар</th><th>EAN</th><th>Постачальник</th><th>Статус</th><th>Д×Ш×В, см</th><th>Шт у коробці</th><th>Об\'єм на шт, м³</th><th>Звідки об\'єм</th><th></th></tr>';
    list.forEach(function (s) {
      var bad = s.cbm_per_unit == null || (s.cbm_source || '').indexOf('перевір') >= 0, ed = u.cbmEdit && u.cbmEdit.id === s.id;
      t += '<tr class="' + (bad ? 'cflag' : '') + '"><td><b>' + e(s.article) + '</b><div class="csm">' + e(String(s.name).slice(0, 70)) + '</div></td><td class="mut">' + e(s.ean) + '</td><td>' + e(s.supplier || '—') + '</td><td>' + (s.status === 'Активний' ? '<span class="pill up">активний</span>' : '<span class="pill na">не активний</span>') + '</td>' +
        '<td class="mut">' + [s.length_cm, s.width_cm, s.height_cm].map(function (x) { return x == null ? '?' : x; }).join('×') + '</td><td>' + (s.pcs_per_carton == null ? '?' : s.pcs_per_carton) + (s.pcs_confirmed === false ? ' (?)' : '') + '</td>' +
        '<td>' + (ed ? inp('cbmv', u.cbmEdit.v, { type: 'number', step: '0.0001', w: 100 }) : (s.cbm_per_unit != null ? C.fmt(s.cbm_per_unit, 5) : '<span class="cerr">не заповнено</span>')) + '</td><td class="csm" style="max-width:240px">' + e(s.cbm_source || '—') + '</td>' +
        '<td style="white-space:nowrap">' + (ed ? btn('cbmSave|' + s.id, 'Зберегти', { pri: 1, sm: 1 }) + btn('cbmCancel', 'Скасувати', { sm: 1 }) : btn('cbm|' + s.id, 'Об\'єм вручну', { sm: 1 }) + btn('recalc|' + s.id, '⟳', { sm: 1, dis: !(s.length_cm && s.width_cm && s.height_cm), title: 'Перерахувати об\'єм із габаритів' })) + '</td></tr>';
    });
    t += '</table></div>';
    var a = u.skuAdd, form = a ? '<div class="card cform"><h3>Новий товар</h3><div class="cgrid">' +
      [['article', 'Артикул BaseLinker'], ['supplier', 'Постачальник'], ['name', 'Назва', 1], ['ean', 'EAN'], ['pcs_per_carton', 'Шт у коробці', 0, 'number'], ['length_cm', 'Довжина, см', 0, 'number'], ['width_cm', 'Ширина, см', 0, 'number'], ['height_cm', 'Висота, см', 0, 'number'], ['weight_kg', 'Вага, кг (довідково)', 0, 'number']]
        .map(function (x) { return '<div class="cfl' + (x[2] ? ' cwide' : '') + '"><label>' + x[1] + '</label>' + inp('na|' + x[0], a[x[0]], { type: x[3] }) + '</div>'; }).join('') +
      '</div>' + (a.err ? '<div class="cerr">' + e(a.err) + '</div>' : '') + '<div class="cact">' + btn('skuAddSave', 'Додати товар', { pri: 1 }) + btn('skuAddCancel', 'Скасувати') + '</div></div>' : '';
    return head() + strip([['Товарів у довіднику', f0(st.skus.length), st.skus.filter(function (s) { return s.status === 'Активний'; }).length + ' активних'], ['Без надійного об\'єму', f0(noCbm), 'виділено кольором у таблиці']]) +
      form + csvBlock() +
      '<div class="cact ctool">' + inp('skuQ', u.skuQ, { ph: 'Пошук: артикул, назва, EAN', cls: 'cfind' }) + sel('skuSup', u.skuSup, [['', 'Усі постачальники']].concat(sups)) + sel('skuStat', u.skuStat, [['', 'Усі статуси'], 'Активний', 'Не активний']) +
      (a ? '' : btn('skuAdd', '+ Новий товар', { pri: 1 })) + btn('recalcAll', 'Перерахувати об\'єм для всіх') + (u.csv ? '' : btn('csvOpen', 'Імпорт із BaseLinker (CSV)')) + '</div>' +
      card('Довідник товарів', 'Габарити, кількість у коробці й об\'єм кожного товару — основа для розподілу витрат за об\'ємом', t,
        'Знайдено ' + list.length + '. Об\'єм на штуку = Д×Ш×В / 1 000 000 / шт у коробці. Якщо кількість у коробці не підтверджена, береться 1 і рядок позначається на перевірку. «Перерахувати для всіх» не чіпає об\'єм, внесений вручну.');
  }
  // CSV з лапками: розділювач і перенос рядка всередині лапок лишаються в клітинці, подвійні лапки стають однією
  function csvParse(text) {
    text = String(text).replace(/^\uFEFF/, '');
    var q = false, d = ',', i, ch;
    for (i = 0; i < text.length; i++) { ch = text[i]; if (ch === '"') q = !q; else if (!q && ch === ';') { d = ';'; break; } else if (!q && ch === '\n') break; }
    var rows = [], row = [], c = '', was = false; q = false;
    var cell = function () { row.push(c.trim()); c = ''; was = false; };
    var line = function () { cell(); if (row.some(function (x) { return x !== ''; })) rows.push(row); row = []; };
    for (i = 0; i < text.length; i++) {
      ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"' && !was && c.trim() === '') { q = true; was = true; c = ''; }
      else if (ch === d) cell();
      else if (ch === '\n') line();
      else if (ch !== '\r') c += ch;
    }
    if (c !== '' || row.length) line();
    return rows;
  }
  var CSVF = [['name', 'Назва'], ['ean', 'EAN'], ['length_cm', 'Довжина, см'], ['width_cm', 'Ширина, см'], ['height_cm', 'Висота, см'], ['pcs_per_carton', 'Шт у коробці'], ['weight_kg', 'Вага, кг'], ['cbm_per_unit', 'Об\'єм, м³/шт'], ['cbm_source', 'Джерело об\'єму']];
  function csvVal(k, v) { return v === null || v === undefined || v === '' ? '—' : k === 'cbm_per_unit' ? String(Number(Number(v).toFixed(5))).replace('.', ',') : typeof v === 'number' ? String(v).replace('.', ',') : String(v); }
  // що зміниться: нічого не пише, лише порівнює файл із каталогом
  function csvNum(v) { return num(typeof v === 'string' ? v.replace(/\s/g, '').replace(',', '.') : v); }
  function csvPlan(ci) {
    var rows = ci.hasHeader ? ci.rows.slice(1) : ci.rows, plan = { upd: [], add: [], same: 0, nr: 0 }, byA = {};
    var get = function (row, f) { var idx = ci.mapping[f]; return (idx !== '' && idx !== undefined && idx !== null) ? row[Number(idx)] : undefined; };
    rows.forEach(function (row) {
      var article = get(row, 'article'); if (!article) return;
      var L = csvNum(get(row, 'length')), W = csvNum(get(row, 'width')), H = csvNum(get(row, 'height')), pcsRaw = get(row, 'pcsPerCarton');
      var hasPcs = pcsRaw !== undefined && pcsRaw !== '' && !isNaN(csvNum(pcsRaw)) && csvNum(pcsRaw) > 0, hasDims = !!(L && W && H), c2 = null;
      if (hasDims && hasPcs) c2 = (L * W * H) / 1000000 / csvNum(pcsRaw);
      var flag = hasDims && !hasPcs; if (flag) plan.nr++;
      var old = K.st.skus.find(function (s) { return s.article === article; }), seen = byA[article], o2 = seen ? seen.next : old;
      var next = o2 ? Object.assign({}, o2, { ean: o2.ean || get(row, 'ean') || o2.ean, length_cm: L || o2.length_cm, width_cm: W || o2.width_cm, height_cm: H || o2.height_cm, pcs_per_carton: hasPcs ? csvNum(pcsRaw) : o2.pcs_per_carton, pcs_confirmed: hasPcs ? true : o2.pcs_confirmed, weight_kg: csvNum(get(row, 'weight')) || o2.weight_kg, cbm_per_unit: c2 !== null ? c2 : o2.cbm_per_unit, cbm_source: c2 !== null ? 'BaseLinker' : (flag ? 'потребує перевірки' : o2.cbm_source) })
        : { id: C.newUuid(), article: article, name: get(row, 'name') || article, ean: get(row, 'ean') || '', supplier: '', status: 'Активний', length_cm: L, width_cm: W, height_cm: H, weight_kg: csvNum(get(row, 'weight')), pcs_per_carton: hasPcs ? csvNum(pcsRaw) : null, pcs_confirmed: hasPcs, cbm_per_unit: c2, cbm_source: c2 !== null ? 'BaseLinker' : (flag ? 'потребує перевірки' : '') };
      if (seen) seen.next = next; else byA[article] = { old: old, next: next };
    });
    Object.keys(byA).forEach(function (a) {
      var x = byA[a]; if (!x.old) { plan.add.push(x); return; }
      x.diff = CSVF.filter(function (f) { var m = x.old[f[0]], n = x.next[f[0]]; if (f[0] === 'cbm_per_unit' && Math.abs((m || 0) - (n || 0)) < 1e-9) return false; return csvVal('', m) !== csvVal('', n); });
      if (x.diff.length || !!x.old.pcs_confirmed !== !!x.next.pcs_confirmed) plan.upd.push(x); else plan.same++;
    });
    return plan;
  }
  function csvPlanView(c) {
    var p = c.plan, n = p.upd.length + p.add.length;
    var row = function (a, nm, f, o, w) { return '<tr><td>' + e(a) + '</td><td>' + e(nm) + '</td><td>' + e(f) + '</td><td>' + e(o) + '</td><td><b>' + e(w) + '</b></td></tr>'; }, h = '';
    p.upd.forEach(function (x) { if (!x.diff.length) h += row(x.next.article, x.next.name, 'Шт у коробці', 'не підтверджено', 'підтверджено'); x.diff.forEach(function (f, i) { h += row(i ? '' : x.next.article, i ? '' : x.next.name, f[1], csvVal(f[0], x.old[f[0]]), csvVal(f[0], x.next[f[0]])); }); });
    p.add.forEach(function (x) { h += row(x.next.article, x.next.name, 'Новий товар', '—', CSVF.slice(1, 7).filter(function (f) { return x.next[f[0]]; }).map(function (f) { return f[1] + ': ' + csvVal(f[0], x.next[f[0]]); }).join('; ') || 'лише назва'); });
    return '<div class="card cform"><h3>Імпорт із BaseLinker · перегляд змін</h3><div>Зміниться ' + p.upd.length + ', додасться ' + p.add.length + ', без змін ' + p.same + '.' + (p.nr ? ' ' + p.nr + ' без кількості в коробці: об\'єм для них не перерахується.' : '') + (n ? ' Ще нічого не записано.' : '') + '</div>' +
      (n ? '<div class="tw" style="max-height:420px;overflow:auto"><table><tr><th>Артикул</th><th>Назва</th><th>Що</th><th>Зараз</th><th>Стане</th></tr>' + h + '</table></div>' : '') +
      '<div class="cact">' + (n ? btn('csvWrite', 'Записати зміни', { pri: 1 }) : '') + btn('csvBack', 'Назад до колонок') + btn('csvClose', 'Скасувати') + '</div></div>';
  }
  function csvBlock() {
    var c = K.ui.csv; if (!c) return '';
    if (c.step === 1) return '<div class="card cform"><h3>Імпорт із BaseLinker · крок 1 з 3</h3><div class="mut" style="margin-bottom:10px">Оберіть CSV-файл, вивантажений із каталогу BaseLinker. Колонки на наступному кроці ви призначите самі.</div><input type="file" accept=".csv" data-cf="csvfile"><div class="cact">' + btn('csvClose', 'Скасувати') + '</div></div>';
    if (c.step === 3) return '<div class="card cform"><h3>Імпорт завершено</h3><div>Оновлено ' + c.summary.updated + ', додано ' + c.summary.added + '.' + (c.summary.needsReview ? ' ' + c.summary.needsReview + ' позицій потребують перевірки: немає кількості в коробці, об\'єм для них не перераховано.' : '') + '</div><div class="cact">' + btn('csvClose', 'Закрити') + '</div></div>';
    if (c.step === 'plan') return csvPlanView(c);
    var cols = c.rows[0].map(function (_, i) { return [String(i), c.hasHeader ? c.rows[0][i] : 'Колонка ' + (i + 1)]; });
    var labels = { article: 'Артикул BL', name: 'Назва', ean: 'EAN', length: 'Довжина, см', width: 'Ширина, см', height: 'Висота, см', pcsPerCarton: 'Шт у коробці', weight: 'Вага, кг' };
    var data = c.hasHeader ? c.rows.slice(1) : c.rows;
    var prev = '<div class="tw"><table><tr>' + cols.map(function (x) { return '<th>' + e(x[1]) + '</th>'; }).join('') + '</tr>' + data.slice(0, 5).map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + e(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    return '<div class="card cform"><h3>Імпорт із BaseLinker · крок 2 з 3</h3><div class="mut">Файл ' + e(c.fileName) + ', рядків: ' + c.rows.length + '.</div><label class="cck">' + chk('csvhead', c.hasHeader) + ' Перший рядок — заголовки</label>' +
      '<div class="cgrid">' + Object.keys(labels).map(function (f) { return '<div class="cfl"><label>' + labels[f] + '</label>' + sel('csvmap|' + f, c.mapping[f], [['', '— не брати —']].concat(cols)) + '</div>'; }).join('') + '</div>' + prev +
      (c.err ? '<div class="cerr">' + e(c.err) + '</div>' : '') +
      '<div class="cact">' + btn('csvApply', 'Переглянути зміни', { pri: 1 }) + btn('csvClose', 'Скасувати') + '</div></div>';
  }

  /* ---------- Замовлення й оплати ---------- */
  function supName(id) { var s = K.st.suppliers.find(function (x) { return x.id === id; }); return s ? s.name : '—'; }
  function paidPln(oid) { return C.round2(K.st.payments.filter(function (p) { return !p.archived && p.order_id === oid; }).reduce(function (a, p) { return a + num(p.amount_pln); }, 0)); }
  function pageOrders() {
    var g = guard(); if (g) return g;
    var st = K.st, u = K.ui, orders = st.orders.filter(function (o) { return !o.archived; }).slice().sort(function (a, b) { return String(b.order_date).localeCompare(String(a.order_date)); });
    var debtAll = 0, open = 0;
    var t = '<div class="tw"><table><tr><th>Замовлення</th><th>Дата</th><th>Постачальник</th><th>Партія</th><th>Сума замовлення</th><th>Оплачено, zł</th><th>Борг, zł</th><th></th></tr>';
    orders.forEach(function (o) {
      var pd = paidPln(o.id), debt = C.round2(num(o.amount_total_pln) - pd), full = debt <= 0.01; if (!full) { debtAll += debt; open++; }
      t += '<tr class="go" data-go="card=o:' + e(o.id) + '"><td><b>' + e(o.order_number) + '</b></td><td>' + dms(o.order_date) + '</td><td>' + e(supName(o.supplier_id)) + '</td><td>' + e(o.batch_id || '—') + '</td><td>' + f2(o.amount_total) + ' ' + e(o.currency) + '</td><td>' + f2(pd) + '</td><td>' + (full ? '<span class="pill up">оплачено</span>' : '<b>' + f2(debt) + '</b>') + '</td><td><span class="open">Відкрити →</span></td></tr>';
    });
    t += '</table></div>';
    var n = u.ordNew, form = n ? '<div class="card cform"><h3>Нове замовлення</h3><div class="cgrid">' +
      '<div class="cfl"><label>Постачальник</label>' + sel('on|supplier_id', n.supplier_id, [['', '— обрати —']].concat(st.suppliers.map(function (s) { return [s.id, s.name]; }))) + '</div>' +
      '<div class="cfl"><label>Дата</label>' + inp('on|order_date', n.order_date, { type: 'date' }) + '</div><div class="cfl"><label>Валюта</label>' + sel('on|currency', n.currency, ['USD', 'EUR', 'PLN']) + '</div>' +
      '<div class="cfl"><label>Сума замовлення</label>' + inp('on|amount_total', n.amount_total, { type: 'number', step: '0.01' }) + '</div><div class="cfl"><label>Сума в zł (для контролю боргу)</label>' + inp('on|amount_total_pln', n.amount_total_pln, { type: 'number', step: '0.01' }) + '</div>' +
      '<div class="cfl cwide"><label>Коментар</label>' + inp('on|comment', n.comment) + '</div></div>' + (n.err ? '<div class="cerr">' + e(n.err) + '</div>' : '') + '<div class="cact">' + btn('ordSave', 'Створити', { pri: 1 }) + btn('ordCancel', 'Скасувати') + '</div></div>' : '';
    var exp = paymentsInRange();
    return head() + strip([['Замовлень', f0(orders.length), open ? open + ' ще не оплачено повністю' : 'усі оплачені'], ['Борг постачальникам', zl(debtAll), 'сума замовлень мінус оплати']]) + form +
      card('Замовлення', 'Замовлення живе від першого платежу до повного закриття боргу. Клік по рядку — платежі замовлення', (n ? '' : '<div class="cact" style="margin:0 0 12px">' + btn('ordNew', '+ Нове замовлення', { pri: 1 }) + '</div>') + t) +
      '<div style="height:16px"></div>' + card('Вивантаження платежів', 'Для бухгалтерії: усі платежі за період', '<div class="cact"><label class="cfl inl"><span>з</span>' + inp('expFrom', u.expFrom, { type: 'date' }) + '</label><label class="cfl inl"><span>по</span>' + inp('expTo', u.expTo, { type: 'date' }) + '</label>' + btn('expCsv', '⬇ CSV') + btn('expJson', '⬇ JSON') + '<span class="mut">' + exp.length + ' платежів у періоді</span></div>');
  }
  function paymentsInRange() {
    var u = K.ui, st = K.st;
    return st.payments.filter(function (p) { return !p.archived && (!u.expFrom || p.payment_date >= u.expFrom) && (!u.expTo || p.payment_date <= u.expTo); }).map(function (p) {
      var o = st.orders.find(function (x) { return x.id === p.order_id; }); return Object.assign({}, p, { _raw: undefined, order_number: o ? o.order_number : '', supplier_name: supName(p.supplier_id) });
    });
  }
  function cardOrder(id) {
    var g = guard(); if (g) return g;
    var st = K.st, o = st.orders.find(function (x) { return x.id === id; });
    if (!o) return head() + '<div class="card"><div class="mut">Замовлення не знайдено.</div></div>';
    var pd = paidPln(o.id), debt = C.round2(num(o.amount_total_pln) - pd), full = debt <= 0.01, u = K.ui;
    var h = head() + '<div class="chd"><button class="back" data-go="tab=cord">← До замовлень</button></div>';
    h += strip([['Постачальник', e(supName(o.supplier_id)), 'замовлення від ' + dmy(o.order_date)], ['Сума замовлення', f2(o.amount_total) + ' ' + e(o.currency), zl(o.amount_total_pln)], ['Оплачено', zl(pd), ''], ['Борг', full ? 'немає' : zl(debt), full ? 'оплачено повністю' : '']]);
    h += card('Партія', 'Заповнюється, коли товар прибув', '<div class="cfl" style="max-width:340px">' + sel('ob|' + o.id, o.batch_id || '', [['', '— не прив\'язано —']].concat(st.batchOrder)) + '</div>' + (o.comment ? '<div class="mut" style="margin-top:8px">' + e(o.comment) + '</div>' : ''));
    var ps = st.payments.filter(function (p) { return !p.archived && p.order_id === o.id; });
    var t = '<div class="tw"><table><tr><th>Дата</th><th>Кому</th><th>Призначення</th><th>Інвойс</th><th>Сума</th><th>Курс</th><th>Сума, zł</th><th>ПДВ</th><th>Коментар</th></tr>' +
      ps.map(function (p) { return '<tr><td>' + dmy(p.payment_date) + '</td><td>' + e(supName(p.supplier_id)) + '</td><td>' + e(p.purpose) + '</td><td>' + e(p.invoice_number) + '</td><td>' + f2(p.amount) + ' ' + e(p.currency) + '</td><td>' + C.fmt(p.exchange_rate, 4) + '</td><td>' + f2(p.amount_pln) + '</td><td>' + (p.vat ? 'так' : 'ні') + '</td><td class="csm">' + e(p.comment) + '</td></tr>'; }).join('') +
      (ps.length ? '' : '<tr><td colspan="9" class="mut">Платежів ще немає.</td></tr>') + '</table></div>';
    var n = u.payNew, form = n ? '<div class="cform" style="margin-top:14px"><div class="cgrid">' +
      '<div class="cfl"><label>Кому платили</label>' + sel('pn|supplier_id', n.supplier_id, [['', '— обрати —']].concat(st.suppliers.map(function (s) { return [s.id, s.name]; }))) + '</div>' +
      '<div class="cfl"><label>Дата</label>' + inp('pn|payment_date', n.payment_date, { type: 'date' }) + '</div>' +
      '<div class="cfl"><label>Призначення</label>' + sel('pn|purpose', n.purpose, ['товар', 'фрахт', 'брокер', 'мито', 'остання миля', 'інше']) + '</div>' +
      '<div class="cfl"><label>Сума</label>' + inp('pn|amount', n.amount, { type: 'number', step: '0.01' }) + '</div><div class="cfl"><label>Валюта</label>' + sel('pn|currency', n.currency, ['PLN', 'USD', 'EUR']) + '</div>' +
      '<div class="cfl"><label>Курс до zł</label>' + inp('pn|exchange_rate', n.exchange_rate, { type: 'number', step: '0.0001' }) + '</div><div class="cfl"><label>Сума в zł</label><div class="cro">' + f2(C.round2(num(n.amount) * (num(n.exchange_rate) || 1))) + '</div></div>' +
      '<div class="cfl"><label>Номер інвойсу, який оплачено</label>' + inp('pn|invoice_number', n.invoice_number) + '</div><div class="cfl cwide"><label>Коментар</label>' + inp('pn|comment', n.comment) + '</div>' +
      '<label class="cck">' + chk('pn|vat', !!n.vat) + ' Сума включає ПДВ</label></div>' + (n.err ? '<div class="cerr">' + e(n.err) + '</div>' : '') + '<div class="cact">' + btn('paySave', 'Зберегти платіж', { pri: 1 }) + btn('payCancel', 'Скасувати') + '</div></div>' : '<div class="cact">' + btn('payNew', '+ Платіж', { pri: 1 }) + '</div>';
    return h + '<div style="height:16px"></div>' + card('Платежі', 'Для мита, брокера чи складу оберіть відповідного сервісного постачальника', t + form);
  }

  /* ---------- Постачальники ---------- */
  var KINDS = [['постачальник товару', 'Постачальник товару'], ['митниця', 'Митниця'], ['брокер', 'Брокер'], ['склад', 'Склад тимчасового зберігання'], ['перевізник', 'Перевізник'], ['інше', 'Інше']];
  function pageSuppliers() {
    var g = guard(); if (g) return g;
    var st = K.st, s = K.ui.supEdit;
    var t = '<div class="tw"><table class="csupt"><tr><th>Назва</th><th>Тип</th><th>Контакт</th><th>Активний</th><th></th></tr>' + st.suppliers.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); }).map(function (x) {
      return '<tr><td><b>' + e(x.name) + '</b></td><td>' + e(x.kind) + '</td><td class="csm">' + e(x.contact) + '</td><td>' + (x.is_active ? '<span class="pill up">так</span>' : '<span class="pill na">ні</span>') + '</td><td>' + btn('supEdit|' + x.id, 'Змінити', { sm: 1 }) + '</td></tr>';
    }).join('') + '</table></div>';
    var form = s ? '<div class="card cform"><h3>' + (s.id ? 'Змінити постачальника' : 'Новий постачальник') + '</h3><div class="cgrid">' +
      '<div class="cfl"><label>Назва</label>' + inp('se|name', s.name) + '</div><div class="cfl"><label>Тип</label>' + sel('se|kind', s.kind, KINDS) + '</div><div class="cfl cwide"><label>Контакт</label>' + inp('se|contact', s.contact) + '</div>' +
      '<label class="cck">' + chk('se|is_active', !!s.is_active) + ' Активний</label></div>' + (s.err ? '<div class="cerr">' + e(s.err) + '</div>' : '') + '<div class="cact">' + btn('supSave', 'Зберегти', { pri: 1 }) + btn('supCancel', 'Скасувати') + '</div></div>' : '';
    return head() + form + card('Постачальники', 'Усі контрагенти по імпорту: фабрики товару й сервісні (митниця, брокер, склад, перевізник)', (s ? '' : '<div class="cact" style="margin:0 0 12px">' + btn('supNew', '+ Постачальник', { pri: 1 }) + '</div>') + t);
  }

  /* ---------- зміни полів (порт updateInvoiceLine / updateCostLine) ---------- */
  function refreshInvoiceRate(bid, lid) {
    var b = K.st.batches[bid], line = b && b.invoiceLines.find(function (l) { return l.id === lid; });
    if (!line || line.rateManuallySet || line.currency === 'PLN' || !line.paymentDate) return;
    line.rateLoading = true; refresh();
    var cur = line.currency, pd = line.paymentDate;
    C.fetchNbpRateForDate(cur, pd, K.st.nbpCache, saveNbp).then(function (rate) {
      var now = K.st.batches[bid].invoiceLines.find(function (l) { return l.id === lid; });
      if (!now) return; now.rateLoading = false;
      if (now.rateManuallySet || now.currency !== cur || now.paymentDate !== pd) { refresh(); return; }
      if (rate !== null) now.exchangeRate = rate; refresh(); scheduleBatch(bid);
    });
  }
  function refreshCostRate(bid, lid) {
    var b = K.st.batches[bid], line = b && b.costLines.find(function (c) { return c.id === lid; });
    if (!line || line.currency === 'PLN' || !line.date) return;
    line.rateLoading = true; refresh();
    var cur = line.currency, dt = line.date;
    C.fetchNbpRateForDate(cur, dt, K.st.nbpCache, saveNbp).then(function (rate) {
      var now = K.st.batches[bid].costLines.find(function (c) { return c.id === lid; });
      if (!now) return; now.rateLoading = false;
      if (now.currency !== cur || now.date !== dt) { refresh(); return; }
      if (rate !== null) now.exchangeRate = rate; refresh(); scheduleBatch(bid);
    });
  }
  function updateInvoiceLine(bid, id, field, value) {
    var b = K.st.batches[bid], refreshRate = false;
    b.invoiceLines = b.invoiceLines.map(function (l) {
      if (l.id !== id) return l;
      var nl = Object.assign({}, l); nl[field] = value;
      if (field === 'currency') { if (value === 'PLN') { nl.exchangeRate = 1; nl.rateManuallySet = false; } else if (!nl.rateManuallySet) refreshRate = true; }
      if (field === 'paymentDate' && !nl.rateManuallySet && nl.currency !== 'PLN') refreshRate = true;
      if (field === 'exchangeRate') { nl.rateManuallySet = true; nl.exchangeRate = num(value); }
      if (field === 'qty' || field === 'price') nl[field] = num(value);
      if (field === 'plVolume') nl.plVolume = (value === '' || value === null) ? '' : num(value);
      if (field === 'skuArticle') { var sku = K.st.skus.find(function (s) { return s.article === value; }); if (sku && !nl.supplier) nl.supplier = sku.supplier; if (sku && !nl.supplierArticle) nl.supplierArticle = sku.article; }
      return nl;
    });
    scheduleBatch(bid); refresh();
    if (refreshRate) refreshInvoiceRate(bid, id);
  }
  function updateCostLine(bid, id, field, value) {
    var b = K.st.batches[bid], refreshRate = false;
    b.costLines = b.costLines.map(function (l) {
      if (l.id !== id) return l;
      var nl = Object.assign({}, l); nl[field] = value;
      if (field === 'currency') { if (value === 'PLN') nl.exchangeRate = 1; else refreshRate = true; }
      if (field === 'date' && nl.currency !== 'PLN') refreshRate = true;
      if (field === 'exchangeRate') nl.exchangeRate = num(value);
      if (field === 'amount') nl.amount = num(value);
      if (field === 'costType') { if (value === 'Імпортний ПДВ') nl.includeInCost = false; nl.driver = C.CBM_DRIVER_TYPES.indexOf(value) >= 0 ? 'CBM' : 'вартість'; }
      if (field === 'includeInCost') nl.includeInCost = value;
      return nl;
    });
    scheduleBatch(bid); refresh();
    if (refreshRate) refreshCostRate(bid, id);
  }
  function field(key, val, el) {
    var p = key.split('|'), st = K.st, u = K.ui;
    if (key === 'who') { try { localStorage.setItem('calcWho', val); } catch (x) {} return; }
    if (key === 'skuQ' || key === 'skuSup' || key === 'skuStat' || key === 'expFrom' || key === 'expTo' || key === 'wacDate') { u[key] = val; refresh(); return; }
    if (key === 'cbmv') { u.cbmEdit.v = val; return; }
    if (key === 'csvhead') { u.csv.hasHeader = val; refresh(); return; }
    if (key === 'csvfile') { var file = el.files && el.files[0]; if (!file) return; file.text().then(function (text) { var rows = csvParse(text); if (!rows.length) return; u.csv = { step: 2, fileName: file.name, rows: rows, hasHeader: false, mapping: { article: '', name: '', ean: '', length: '', width: '', height: '', pcsPerCarton: '', weight: '' } }; refresh(); }); return; }
    if (p[0] === 'csvmap') { u.csv.mapping[p[1]] = val; return; }
    if (p[0] === 'nb') { u.newBatch[p[1]] = val; return; }
    if (p[0] === 'na') { u.skuAdd[p[1]] = val; return; }
    if (p[0] === 'se') { u.supEdit[p[1]] = val; return; }
    if (p[0] === 'on') { u.ordNew[p[1]] = val; return; }
    if (p[0] === 'pn') { u.payNew[p[1]] = val; if (p[1] === 'amount' || p[1] === 'exchange_rate') refresh(); return; }
    if (p[0] === 'ob') { var o = st.orders.find(function (x) { return x.id === p[1]; }); o.batch_id = val || null; save({ orders: [C.toDbOrder(o)] }); refresh(); return; }
    if (p[0] === 'b') {
      var b = st.batches[p[1]], f = p[2];
      if (f === 'forwarderVolume') b[f] = val === '' ? '' : num(val); else b[f] = val;
      scheduleBatch(p[1]); refresh(); return;
    }
    if (p[0] === 'il') return updateInvoiceLine(p[1], p[2], p[3], val);
    if (p[0] === 'cl') return updateCostLine(p[1], p[2], p[3], val);
  }

  /* ---------- вивантаження файлів (як у Антона) ---------- */
  function dl(name, content, mime, bom) {
    var blob = new Blob([(bom ? '﻿' : '') + content], { type: mime }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 1000);
  }
  function csvOf(rows) { return rows.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(';'); }).join('\n'); }
  function xlsx(rows, sheet, file, fallback) {
    import('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm').then(function (X) { var ws = X.utils.aoa_to_sheet(rows), wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, sheet); X.writeFile(wb, file); }).catch(function () { fallback(); });
  }
  function baseRows(b, asNum) {
    var rows = [['ID поставки', 'Артикул BL', 'Назва товару', 'EAN', 'Кількість, шт', 'Собівартість за одиницю, PLN', 'Дата приймання']];
    C.runCalc(b, K.st.skus).results.forEach(function (r) { var sku = K.st.skus.find(function (s) { return s.article === r.article; }); rows.push([b.id, r.article, r.name, sku ? sku.ean : '', r.qty, asNum ? Number(r.unitCost.toFixed(2)) : r.unitCost.toFixed(2), b.date]); });
    return rows;
  }
  function wacRows(asOf, asNum) {
    var rows = [['Артикул BL', 'Назва товару', 'EAN', 'Постачальник', 'Кількість, шт', 'Середньозважена собівартість за одиницю, PLN'].concat(asOf ? ['Станом на'] : [])];
    C.computeWacRows(K.st.batches, K.st.skus, asOf || null).forEach(function (r) { rows.push([r.article, r.name, r.ean, r.supplier, r.qty, r.unitCost === null ? '' : (asNum ? Number(r.unitCost.toFixed(2)) : r.unitCost.toFixed(2))].concat(asOf ? [asOf] : [])); });
    return rows;
  }

  /* ---------- дії ---------- */
  function act(a) {
    var p = a.split('|'), st = K.st, u = K.ui, b;
    if (ro() && !VIEW_ACTS[p[0]]) return;
    switch (p[0]) {
      case 'reload': K.err = ''; load(true); refresh(); return;
      case 'step': u.step[p[1]] = +p[2]; G.render(); window.scrollTo(0, 0); return;
      case 'nbOpen': var ym = today().slice(0, 7); u.newBatch = { id: 'IMP-' + ym, date: '' }; refresh(); return;
      case 'nbCancel': u.newBatch = null; refresh(); return;
      case 'nbSave':
        var nb = u.newBatch, nid = String(nb.id || '').trim();
        if (!nid) { nb.err = 'Вкажіть номер партії.'; refresh(); return; }
        if (st.batches[nid]) { nb.err = 'Партія ' + nid + ' уже є. Оберіть інший номер.'; refresh(); return; }
        st.batches[nid] = { id: nid, date: nb.date || '', transportDocument: '', comment: '', status: 'чернетка', invoiceLines: [], costLines: [], includeInAverage: true, isCorrection: false, forwarderVolume: '' };
        st.batchOrder.push(nid); u.newBatch = null; saveBatchNow(nid); u.step[nid] = 1; G.go('card=b:' + nid, true); return;
      case 'addil': b = st.batches[p[1]]; b.invoiceLines.push({ id: C.newUuid(), supplier: '', invoiceNumber: '', invoiceDate: '', skuArticle: '', supplierArticle: '', qty: 0, price: 0, currency: 'USD', paymentDate: '', exchangeRate: 1, rateManuallySet: false, comment: '', attachment: '', plVolume: '' }); scheduleBatch(p[1]); refresh(); return;
      case 'delil': b = st.batches[p[1]]; b.invoiceLines = b.invoiceLines.filter(function (l) { return l.id !== p[2]; }); scheduleBatch(p[1]); refresh(); return;
      case 'addcl': b = st.batches[p[1]]; b.costLines.push({ id: C.newUuid(), document: '', date: '', scope: 'Загальна поставка', costType: 'Фрахт', currency: 'PLN', amount: 0, exchangeRate: 1, includeInCost: true, driver: 'CBM', comment: '', attachment: '', payee: '' }); scheduleBatch(p[1]); refresh(); return;
      case 'delcl': b = st.batches[p[1]]; b.costLines = b.costLines.filter(function (l) { return l.id !== p[2]; }); scheduleBatch(p[1]); refresh(); return;
      case 'savecalc': case 'close':
        b = st.batches[p[1]]; var calc = C.runCalc(b, st.skus); b.results = calc.results; b.status = p[0] === 'close' ? 'закрито' : 'розраховано';
        clearTimeout(K.timers[p[1]]); saveBatchNow(p[1]); refresh(); return;
      case 'csv': b = st.batches[p[1]]; dl('Base_' + b.id + '.csv', csvOf(baseRows(b)), 'text/csv;charset=utf-8;', true); return;
      case 'xlsx': b = st.batches[p[1]]; xlsx(baseRows(b, true), 'Base', 'Base_' + b.id + '.xlsx', function () { act('csv|' + p[1]); }); return;
      case 'payee':
        b = st.batches[p[1]]; var pr = C.buildPayeeRows(b, st.skus, st.suppliers), out = [['Партія', 'Дата приймання', 'Контрагент', 'Тип контрагента', 'Сума, PLN', 'У т.ч. закупівля', 'У т.ч. послуги', 'У т.ч. ПДВ (не в собівартості)']], tt = [0, 0, 0, 0];
        pr.forEach(function (r) { out.push([b.id, b.date, r.name, r.kind, r.totalPln.toFixed(2), r.purchasePln.toFixed(2), r.servicesPln.toFixed(2), r.vatPln.toFixed(2)]); tt[0] += r.totalPln; tt[1] += r.purchasePln; tt[2] += r.servicesPln; tt[3] += r.vatPln; });
        out.push(['РАЗОМ', '', '', ''].concat(tt.map(function (x) { return x.toFixed(2); })));
        if (p[2] === 'x') { xlsx(out.map(function (r, i) { return i ? r.map(function (v, j) { return j > 3 ? Number(v) : v; }) : r; }), 'Kontragenty', 'LandedCost_kontragent_' + b.id + '.xlsx', function () { act('payee|' + p[1]); }); return; }
        dl('LandedCost_kontragent_' + b.id + '.csv', csvOf(out), 'text/csv;charset=utf-8;', true); return;
      case 'wacAll': u.wacDate = ''; refresh(); return;
      case 'wacCsv': dl((u.wacDate ? 'WAC_na_' + u.wacDate : 'WAC_' + today()) + '.csv', csvOf(wacRows(u.wacDate)), 'text/csv;charset=utf-8;', true); return;
      case 'wacX': xlsx(wacRows(u.wacDate, true), 'WAC', (u.wacDate ? 'WAC_na_' + u.wacDate : 'WAC_' + today()) + '.xlsx', function () { act('wacCsv'); }); return;
      case 'skuAdd': u.skuAdd = { article: '', name: '', ean: '', supplier: '', length_cm: '', width_cm: '', height_cm: '', pcs_per_carton: 1, weight_kg: '' }; refresh(); return;
      case 'skuAddCancel': u.skuAdd = null; refresh(); return;
      case 'skuAddSave':
        var d = u.skuAdd; if (!String(d.article).trim()) { d.err = 'Вкажіть артикул.'; refresh(); return; }
        if (st.skus.some(function (s) { return s.article === d.article.trim(); })) { d.err = 'Такий артикул уже є в довіднику.'; refresh(); return; }
        var l = num(d.length_cm), w = num(d.width_cm), hh = num(d.height_cm), pcs = num(d.pcs_per_carton) || 1, cbm = (l && w && hh) ? (l * w * hh) / 1000000 / pcs : null;
        var ns = { id: C.newUuid(), article: d.article.trim(), name: d.name, ean: d.ean, supplier: d.supplier, status: 'Активний', length_cm: l, width_cm: w, height_cm: hh, weight_kg: num(d.weight_kg), pcs_per_carton: pcs, pcs_confirmed: true, cbm_per_unit: cbm, cbm_source: cbm ? 'вручну' : '' };
        st.skus.push(ns); u.skuAdd = null; saveSkus([ns]); refresh(); return;
      case 'cbm': var s0 = st.skus.find(function (s) { return s.id === p[1]; }); u.cbmEdit = { id: p[1], v: s0.cbm_per_unit == null ? '' : s0.cbm_per_unit }; refresh(); return;
      case 'cbmCancel': u.cbmEdit = null; refresh(); return;
      case 'cbmSave': var s1 = st.skus.find(function (s) { return s.id === p[1]; }); s1.cbm_per_unit = u.cbmEdit.v === '' ? null : num(u.cbmEdit.v); s1.cbm_source = 'вручну'; u.cbmEdit = null; saveSkus([s1]); refresh(); return;
      case 'recalc': st.skus = st.skus.map(function (s) { return s.id === p[1] ? C.recalcCbmForSku(s) : s; }); saveSkus(st.skus.filter(function (s) { return s.id === p[1]; })); refresh(); return;
      case 'recalcAll': st.skus = st.skus.map(function (s) { return s.cbm_source === 'вручну' ? s : C.recalcCbmForSku(s); }); saveSkus(st.skus.slice()); refresh(); return;
      case 'csvOpen': u.csv = { step: 1 }; refresh(); return;
      case 'csvClose': u.csv = null; refresh(); return;
      case 'csvApply':
        if (u.csv.mapping.article === '') { u.csv.err = 'Оберіть колонку з артикулом.'; refresh(); return; } u.csv.err = ''; u.csv.plan = csvPlan(u.csv); u.csv.step = 'plan'; refresh(); return;
      case 'csvBack': u.csv.step = 2; refresh(); return;
      case 'csvWrite':
        var pl = u.csv.plan, chg = pl.upd.concat(pl.add).map(function (x) { return x.next; });
        chg.forEach(function (n2) { var i = st.skus.findIndex(function (s) { return s.article === n2.article; }); if (i >= 0) st.skus[i] = n2; else st.skus.push(n2); });
        u.csv = { step: 3, summary: { updated: pl.upd.length, added: pl.add.length, needsReview: pl.nr } }; if (chg.length) saveSkus(chg); refresh(); return;
      case 'supNew': u.supEdit = { id: null, name: '', kind: 'постачальник товару', contact: '', is_active: true }; refresh(); return;
      case 'supEdit': var x = st.suppliers.find(function (s) { return s.id === p[1]; }); u.supEdit = Object.assign({}, x); refresh(); return;
      case 'supCancel': u.supEdit = null; refresh(); return;
      case 'supSave':
        var se = u.supEdit; if (!String(se.name).trim()) { se.err = 'Вкажіть назву.'; refresh(); return; }
        var row = Object.assign({}, se, { id: se.id || C.newUuid() }); delete row.err;
        if (se.id) st.suppliers = st.suppliers.map(function (s) { return s.id === row.id ? row : s; }); else st.suppliers.push(row);
        u.supEdit = null; save({ suppliers: [C.toDbSupplier(row)] }); refresh(); return;
      case 'ordNew': u.ordNew = { supplier_id: '', order_date: today(), currency: 'USD', amount_total: '', amount_total_pln: '', comment: '' }; refresh(); return;
      case 'ordCancel': u.ordNew = null; refresh(); return;
      case 'ordSave':
        var on = u.ordNew; if (!on.supplier_id || !num(on.amount_total)) { on.err = 'Оберіть постачальника й укажіть суму.'; refresh(); return; }
        var seq = st.orders.length + 1;
        var orow = { id: C.newUuid(), order_number: 'ORD-' + (on.order_date || '').slice(0, 7).replace('-', '') + '-' + String(seq).padStart(3, '0'), supplier_id: on.supplier_id, batch_id: null, order_date: on.order_date, currency: on.currency || 'USD', amount_total: num(on.amount_total), amount_total_pln: num(on.amount_total_pln) || num(on.amount_total), status: 'відкрито', comment: on.comment || '' };
        st.orders.push(orow); u.ordNew = null; save({ orders: [C.toDbOrder(orow)] }); refresh(); return;
      case 'payNew': u.payNew = { supplier_id: '', payment_date: today(), purpose: 'товар', amount: '', currency: 'PLN', exchange_rate: 1, vat: false, comment: '', invoice_number: '' }; refresh(); return;
      case 'payCancel': u.payNew = null; refresh(); return;
      case 'paySave':
        var pn = u.payNew, oid = (G.S().card || '').slice(2); if (!pn.supplier_id || !num(pn.amount)) { pn.err = 'Оберіть, кому платили, і вкажіть суму.'; refresh(); return; }
        var rate = num(pn.exchange_rate) || 1;
        var prow = { id: C.newUuid(), order_id: oid, supplier_id: pn.supplier_id, payment_date: pn.payment_date, amount: num(pn.amount), currency: pn.currency || 'PLN', exchange_rate: rate, amount_pln: C.round2(num(pn.amount) * rate), purpose: pn.purpose, vat: !!pn.vat, comment: pn.comment || '', invoice_number: String(pn.invoice_number || '').trim() };
        st.payments.push(prow); u.payNew = null; save({ payments: [C.toDbPayment(prow)] }); refresh(); return;
      case 'expCsv':
        var er = paymentsInRange(), hdr = ['date', 'order_number', 'supplier_name', 'purpose', 'amount', 'currency', 'exchange_rate', 'amount_pln', 'vat', 'comment'];
        dl('payments.csv', [hdr.join(',')].concat(er.map(function (r) { return [r.payment_date, r.order_number, r.supplier_name, r.purpose, r.amount, r.currency, r.exchange_rate, r.amount_pln, r.vat ? 'так' : 'ні', String(r.comment || '').replace(/,/g, ';')].join(','); })).join('\n'), 'text/csv'); return;
      case 'expJson': dl('payments.json', JSON.stringify(paymentsInRange().map(function (r) { var c = Object.assign({}, r); delete c._raw; return c; }), null, 2), 'application/json'); return;
    }
  }

  document.addEventListener('change', function (ev) { var t = ev.target.closest && ev.target.closest('[data-cf]'); if (!t || !K.st && t.dataset.cf !== 'who') return; field(t.dataset.cf, t.type === 'checkbox' ? t.checked : t.value, t); });
  document.addEventListener('input', function (ev) { var t = ev.target.closest && ev.target.closest('[data-cf="skuQ"]'); if (t) { K.ui.skuQ = t.value; refresh(); } });
  document.addEventListener('click', function (ev) { var t = ev.target.closest && ev.target.closest('[data-ca]'); if (!t || t.disabled) return; ev.preventDefault(); act(t.dataset.ca); });

  window.Calc = {
    init: function (o) { for (var k in o) G[k] = o[k]; },
    page: function (tab) { return ({ cbat: pageBatches, cwac: pageWac, csku: pageSkus, cord: pageOrders, csup: pageSuppliers }[tab] || pageBatches)(); },
    card: function (k, id) { return k === 'b' ? cardBatch(id) : cardOrder(id); },
    orderLabel: function (id) { var o = K.st && K.st.orders.find(function (x) { return x.id === id; }); return o ? o.order_number : 'Замовлення'; },
    _k: K,
    level: function () { return K.level || ''; }, canEdit: function () { return !!K.canEdit; }
  };
})();
