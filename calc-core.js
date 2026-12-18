/* Калькулятор собівартості: розрахункове ядро.
   Перенесено ДОСЛІВНО з калькулятора Антона (репозиторій Lumpurini/cost-calculator, стан на 07.12.2026):
   runCalc, computeAlerts, validateBatch, computeWacRows, buildPayeeRows, правила курсу NBP, перерахунок CBM.
   Змінено лише спосіб доступу до даних: замість this.state функції отримують дані параметрами.
   Вигляд сторінки — у calc.js. Тут немає нічого, що малює сторінку. */
(function (G) {
  function num(v) { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function fmt(n, d) { d = d === undefined ? 2 : d; if (n === null || n === undefined || isNaN(n)) return "—"; return Number(n).toLocaleString("uk-UA", { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  const COST_TYPES = ["Фрахт", "Остання миля", "Палетування/маркування", "Зберігання при затримці", "Мито (CŁO)", "Брокер/SAD/оформлення", "Імпортний ПДВ", "Інше"];
  /* Антон 14.12, регламент §5: брокер і митне оформлення за замовчуванням теж за об'ємом. */
  const CBM_DRIVER_TYPES = ["Фрахт", "Остання миля", "Палетування/маркування", "Зберігання при затримці", "Брокер/SAD/оформлення"];
  const PCS_UNCONFIRMED_NOTE = "кількість у коробці не підтверджена, перевірити";
  function newUuid() {
    if (G.crypto && G.crypto.randomUUID) return G.crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16); });
  }

  /* ---------- перетворення рядків бази у вигляд застосунку (як у Антона) ---------- */
  function fromDbSku(row) {
    return { id: row.id, article: row.article, name: row.name, ean: row.ean || "", supplier: row.supplier || "", status: row.status || "Активний",
      length_cm: row.length_cm, width_cm: row.width_cm, height_cm: row.height_cm, pcs_per_carton: row.pcs_per_carton, weight_kg: row.weight_kg,
      cbm_per_unit: row.cbm_per_unit, cbm_source: row.cbm_source || "", pcs_confirmed: row.pcs_confirmed, _raw: row };
  }
  function toDbSku(sku) {
    const isDbUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(sku.id || "");
    const id = isDbUuid ? sku.id : newUuid();
    return Object.assign({}, sku._raw || {}, { id, article: sku.article, baselinker_id: (sku._raw && sku._raw.baselinker_id) || sku.baselinker_id || id, name: sku.name, ean: sku.ean || null, supplier: sku.supplier || null,
      status: sku.status, length_cm: sku.length_cm || null, width_cm: sku.width_cm || null, height_cm: sku.height_cm || null,
      pcs_per_carton: sku.pcs_per_carton || null, cbm_per_unit: sku.cbm_per_unit, weight_kg: sku.weight_kg || null, cbm_source: sku.cbm_source || null,
      pcs_confirmed: sku.pcs_confirmed === undefined ? null : sku.pcs_confirmed });
  }
  function fromDbInvoiceLine(row, articleBySkuId) {
    return { id: row.id, supplier: row.supplier || "", invoiceNumber: row.invoice_number || "", invoiceDate: row.invoice_date || "",
      skuArticle: articleBySkuId(row.sku_id) || "", supplierArticle: row.supplier_article || "", qty: row.qty, price: row.price, currency: row.currency,
      paymentDate: row.payment_date || "", exchangeRate: row.exchange_rate, rateManuallySet: true, comment: row.comment || "", attachment: row.attachment_url || row.attachment || "",
      plVolume: (row.pl_volume_m3 === null || row.pl_volume_m3 === undefined) ? "" : row.pl_volume_m3, _raw: row };
  }
  function toDbInvoiceLine(batchId, l, skuIdByArticle) {
    return Object.assign({}, l._raw || {}, { id: (l._raw && l._raw.id) || newUuid(), batch_id: batchId, supplier: l.supplier || null, invoice_number: l.invoiceNumber || null, invoice_date: l.invoiceDate || null,
      sku_id: skuIdByArticle(l.skuArticle) || null, supplier_article: l.supplierArticle || null, qty: num(l.qty), price: num(l.price), currency: l.currency,
      payment_date: l.paymentDate || null, exchange_rate: num(l.exchangeRate),
      purchase_value_pln: num(l.qty) * num(l.price) * (l.currency === "PLN" ? 1 : num(l.exchangeRate)), comment: l.comment || null,
      attachment_url: (l._raw && l._raw.attachment_url) || (l._raw ? null : (l.attachment || null)),
      pl_volume_m3: (l.plVolume === "" || l.plVolume === null || l.plVolume === undefined) ? null : num(l.plVolume) });
  }
  function fromDbCostLine(row) {
    return { id: row.id, document: row.document_number || "", date: row.date || "", scope: row.supplier_scope, costType: row.cost_type,
      currency: row.currency, amount: row.amount_currency, exchangeRate: row.exchange_rate, includeInCost: row.include_in_cost, driver: row.driver,
      comment: row.comment || "", attachment: row.attachment_url || row.attachment || "", payee: row.payee || "", _raw: row };
  }
  function toDbCostLine(batchId, c) {
    return Object.assign({}, c._raw || {}, { id: (c._raw && c._raw.id) || newUuid(), batch_id: batchId, document_number: c.document || null, date: c.date || null, supplier_scope: c.scope, cost_type: c.costType,
      currency: c.currency, amount_currency: num(c.amount), exchange_rate: num(c.exchangeRate),
      /* Антон 14.12: у рядку витрати одна дата = дата оплати, від неї курс; пишемо її в обидва стовпці (як у його калькуляторі). */
      payment_date: c.date || null,
      amount_pln: c.currency === "PLN" ? num(c.amount) : num(c.amount) * num(c.exchangeRate), include_in_cost: !!c.includeInCost,
      driver: c.driver, driver_effective: c.driver, comment: c.comment || null, payee: c.payee || null });
  }
  function fromDbResult(row, articleBySkuId, skuNameByArticle) {
    const article = articleBySkuId(row.sku_id) || "";
    return { article, name: skuNameByArticle(article) || article, supplier: row.supplier, qty: row.qty, purchasePln: row.purchase_value_pln,
      allocatedSupplierCosts: row.allocated_supplier_costs_pln, allocatedBatchCosts: row.allocated_batch_costs_pln, totalCost: row.total_cost_pln, unitCost: row.unit_cost_pln };
  }
  function toDbResult(batchId, r, skuIdByArticle) {
    return { id: newUuid(), batch_id: batchId, sku_id: skuIdByArticle(r.article) || null, supplier: r.supplier, qty: r.qty, purchase_value_pln: r.purchasePln,
      allocated_supplier_costs_pln: r.allocatedSupplierCosts, allocated_batch_costs_pln: r.allocatedBatchCosts, total_cost_pln: r.totalCost, unit_cost_pln: r.unitCost };
  }
  function fromDbBatch(b, invoiceLines, costLines, results) {
    return { id: b.id, date: b.date || "", transportDocument: b.transport_document || "", comment: b.comment || "", status: b.status || "чернетка", archived: !!b.archived,
      includeInAverage: b.include_in_average !== false, isCorrection: !!b.is_correction,
      forwarderVolume: (b.forwarder_volume_m3 === null || b.forwarder_volume_m3 === undefined) ? "" : b.forwarder_volume_m3,
      invoiceLines, costLines, results: (results && results.length) ? results : undefined, _raw: b };
  }
  function toDbBatch(b) {
    const raw = b._raw || {};
    return Object.assign({}, raw, { id: b.id, _key: b.id, date: b.date || null, transport_document: b.transportDocument || null, status: b.status, comment: b.comment || null,
      include_in_average: b.includeInAverage !== false, is_correction: !!b.isCorrection, archived: !!b.archived,
      forwarder_volume_m3: (b.forwarderVolume === "" || b.forwarderVolume === undefined || b.forwarderVolume === null) ? null : num(b.forwarderVolume),
      closed_at: b.status === "закрито" ? (raw.closed_at || new Date().toISOString()) : null });
  }
  function fromDbSupplier(row) { return { id: row.id, name: row.name, kind: row.kind || "постачальник товару", contact: row.contact || "", is_active: row.is_active !== false, _raw: row }; }
  function toDbSupplier(s) { return Object.assign({}, s._raw || {}, { id: s.id, name: s.name, kind: s.kind, contact: s.contact || null, is_active: !!s.is_active }); }
  function fromDbOrder(row) { return { id: row.id, order_number: row.order_number, supplier_id: row.supplier_id, batch_id: row.batch_id || null, order_date: row.order_date || "", currency: row.currency, amount_total: row.amount_total, amount_total_pln: row.amount_total_pln, status: row.status || "відкрито", comment: row.comment || "", archived: !!row.archived, _raw: row }; }
  function toDbOrder(o) { return Object.assign({}, o._raw || {}, { id: o.id, order_number: o.order_number, supplier_id: o.supplier_id, batch_id: o.batch_id || null, order_date: o.order_date || null, currency: o.currency, amount_total: o.amount_total, amount_total_pln: o.amount_total_pln, status: o.status, comment: o.comment || null, archived: !!o.archived }); }
  function fromDbPayment(row) { return { id: row.id, order_id: row.order_id, supplier_id: row.supplier_id, payment_date: row.payment_date, amount: row.amount, currency: row.currency, exchange_rate: row.exchange_rate, amount_pln: row.amount_pln, purpose: row.purpose || "товар", vat: !!row.vat, comment: row.comment || "", invoice_number: row.invoice_number || "", archived: !!row.archived, _raw: row }; }
  function toDbPayment(p) { return Object.assign({}, p._raw || {}, { id: p.id, order_id: p.order_id, supplier_id: p.supplier_id, payment_date: p.payment_date, amount: p.amount, currency: p.currency, exchange_rate: p.exchange_rate, amount_pln: p.amount_pln, purpose: p.purpose, vat: !!p.vat, comment: p.comment || null, invoice_number: p.invoice_number || null, archived: !!p.archived }); }

  /* Розбирає відповідь calc_demo_load у стан застосунку (як loadFromSupabase у Антона). */
  function fromLoad(d) {
    const skus = (d.skus || []).map(fromDbSku);
    const articleBySkuId = id => { const s = skus.find(x => x.id === id); return s ? s.article : null; };
    const skuNameByArticle = a => { const s = skus.find(x => x.article === a); return s ? s.name : null; };
    const by = (arr, id) => (arr || []).filter(r => r.batch_id === id);
    const batches = {};
    (d.batches || []).forEach(b => {
      batches[b.id] = fromDbBatch(b,
        by(d.invoice_lines, b.id).map(r => fromDbInvoiceLine(r, articleBySkuId)),
        by(d.cost_lines, b.id).map(fromDbCostLine),
        by(d.batch_results, b.id).map(r => fromDbResult(r, articleBySkuId, skuNameByArticle)));
    });
    const nbpCache = {};
    return { skus, batches, batchOrder: Object.keys(batches).sort((a, b) => String(batches[a].date || "").localeCompare(String(batches[b].date || "")) || a.localeCompare(b)),
      suppliers: (d.suppliers || []).map(fromDbSupplier), orders: (d.orders || []).map(fromDbOrder), payments: (d.payments || []).map(fromDbPayment),
      stockSnapshots: d.stock_snapshots || [], nbpRates: d.nbp_rates || [], nbpCache };
  }

  /* ---------- курс NBP: середній курс таблиці A з останнього робочого дня ПЕРЕД датою (як у Антона) ---------- */
  const _nbpInflight = {};
  function fetchNbpRateForDate(currency, dateStr, cache, onRate) {
    if (currency === "PLN") return Promise.resolve(1);
    if (!dateStr) return Promise.resolve(null);
    const cacheKey = "D1_" + currency + "_" + dateStr;
    if (cache[cacheKey] !== undefined) return Promise.resolve(cache[cacheKey]);
    if (_nbpInflight[cacheKey]) return _nbpInflight[cacheKey];
    const promise = (async () => {
      let d = new Date(dateStr + "T00:00:00Z");
      d.setUTCDate(d.getUTCDate() - 1);
      for (let i = 0; i < 10; i++) {
        const iso = d.toISOString().slice(0, 10);
        try {
          const res = await fetch("https://api.nbp.pl/api/exchangerates/rates/a/" + currency.toLowerCase() + "/" + iso + "/?format=json");
          if (res.ok) {
            const j = await res.json();
            const rate = j.rates && j.rates[0] ? j.rates[0].mid : null;
            if (rate) { cache[cacheKey] = rate; if (onRate) onRate({ currency, rate_date: iso, rate }); return rate; }
          }
        } catch (e) { /* мережа: пробуємо попередній день */ }
        d.setUTCDate(d.getUTCDate() - 1);
      }
      return null;
    })();
    _nbpInflight[cacheKey] = promise;
    return promise.then(r => { delete _nbpInflight[cacheKey]; return r; });
  }

  /* ---------- CBM ---------- */
  function recalcCbmForSku(sku) {
    if (!(sku.length_cm && sku.width_cm && sku.height_cm)) return sku;
    const pcsConfirmed = sku.pcs_confirmed === true && sku.pcs_per_carton;
    const pcs = pcsConfirmed ? sku.pcs_per_carton : 1;
    const cbm = (sku.length_cm * sku.width_cm * sku.height_cm) / 1000000 / pcs;
    return { ...sku, pcs_per_carton: pcs, cbm_per_unit: cbm, cbm_source: pcsConfirmed ? "перераховано" : PCS_UNCONFIRMED_NOTE };
  }

  /* ---------- розрахунок партії: дослівно runCalc ---------- */
  function runCalc(batch, skus) {
    const skuByArticle = new Map(skus.map(s => [s.article, s]));
    const lineCalc = batch.invoiceLines.map(l => ({ ...l, purchasePln: num(l.qty) * num(l.price) * (l.currency === "PLN" ? 1 : num(l.exchangeRate)) }));
    const skuAgg = {};
    lineCalc.forEach(l => {
      if (!l.skuArticle) return;
      if (!skuAgg[l.skuArticle]) skuAgg[l.skuArticle] = { article: l.skuArticle, supplier: l.supplier, qty: 0, purchasePln: 0, volume: 0, volumeMissing: false };
      skuAgg[l.skuArticle].qty += num(l.qty);
      skuAgg[l.skuArticle].purchasePln += l.purchasePln;
      const plv = num(l.plVolume);
      if (plv > 0) skuAgg[l.skuArticle].volume += plv;
      else {
        const skv = skuByArticle.get(l.skuArticle);
        if (skv && skv.cbm_per_unit !== null && skv.cbm_per_unit !== undefined) skuAgg[l.skuArticle].volume += num(l.qty) * skv.cbm_per_unit;
        else skuAgg[l.skuArticle].volumeMissing = true;
      }
    });
    const skuRows = Object.values(skuAgg);
    const costCalc = batch.costLines.map(c => ({ ...c, amountPln: c.currency === "PLN" ? num(c.amount) : num(c.amount) * num(c.exchangeRate) }));
    const included = costCalc.filter(c => c.includeInCost);
    function baseFor(driver, row) {
      if (driver === "CBM") { if (row.volumeMissing) return null; return row.volume; }
      if (driver === "шт") return row.qty;
      return row.purchasePln;
    }
    const warnings = [];
    const allocated = {};
    skuRows.forEach(r => allocated[r.article] = { supplierCosts: 0, batchCosts: 0 });
    included.forEach(cost => {
      const isBatchWide = cost.scope === "Загальна поставка";
      const isSkuScope = !isBatchWide && skuRows.some(r => r.article === cost.scope);
      const group = isBatchWide ? skuRows : isSkuScope ? skuRows.filter(r => r.article === cost.scope) : skuRows.filter(r => r.supplier === cost.scope);
      if (group.length === 0) return;
      let effectiveDriver = cost.driver;
      if (cost.driver === "CBM") {
        const missing = group.filter(r => baseFor("CBM", r) === null);
        if (missing.length > 0) {
          effectiveDriver = "вартість";
          warnings.push({ costLineId: cost.id, document: cost.document, costType: cost.costType, skusList: missing.map(m => m.article).join(", ") });
        }
      }
      const bases = group.map(r => ({ article: r.article, base: baseFor(effectiveDriver, r) }));
      const totalBase = bases.reduce((s, b) => s + b.base, 0);
      if (totalBase <= 0) return;
      bases.forEach(b => {
        const share = b.base / totalBase;
        const amt = cost.amountPln * share;
        if (isBatchWide) allocated[b.article].batchCosts += amt; else allocated[b.article].supplierCosts += amt;
      });
    });
    const results = skuRows.map(r => {
      const sku = skuByArticle.get(r.article);
      const alloc = allocated[r.article];
      const totalCost = r.purchasePln + alloc.supplierCosts + alloc.batchCosts;
      return { article: r.article, name: sku ? sku.name : r.article, supplier: r.supplier, qty: r.qty, purchasePln: r.purchasePln, allocatedSupplierCosts: alloc.supplierCosts, allocatedBatchCosts: alloc.batchCosts, totalCost, unitCost: r.qty ? totalCost / r.qty : 0 };
    });
    const sumAllocated = results.reduce((s, r) => s + r.allocatedSupplierCosts + r.allocatedBatchCosts, 0);
    const sumIncludedCosts = included.reduce((s, c) => s + c.amountPln, 0);
    const checksumOk = Math.abs(sumAllocated - sumIncludedCosts) < 0.01;
    return { results, warnings, checksumOk, sumAllocated, sumIncludedCosts };
  }

  /* ---------- запобіжники: дослівно computeAlerts; ctx = {skus, batches, orders, payments, suppliers} ---------- */
  function computeAlerts(batch, calc, ctx) {
    const A = [];
    const add = (level, text) => A.push({ level, text });
    if (!batch) return A;
    const skuBy = new Map(ctx.skus.map(x => [x.article, x]));
    const lines = batch.invoiceLines || [];
    const costs = batch.costLines || [];
    let vol = 0; const perUnit = {};
    lines.forEach(l => {
      const sk = skuBy.get(l.skuArticle); const q = num(l.qty); const pv = num(l.plVolume);
      const v = pv > 0 ? pv : (sk && sk.cbm_per_unit ? q * sk.cbm_per_unit : 0);
      vol += v; if (q > 0 && v > 0) perUnit[l.skuArticle] = (perUnit[l.skuArticle] || 0) + v;
      if (q > 0 && !(pv > 0) && !(sk && sk.cbm_per_unit)) add("error", l.skuArticle + ": немає об'єму ні з пак-листа, ні в довіднику — доставка розподілиться неправильно.");
    });
    const fv = num(batch.forwarderVolume);
    if (fv > 0 && vol > 0 && Math.abs(vol / fv - 1) > 0.03) add("error", "Об'єм за пак-листами/габаритами " + fmt(vol, 2) + " м³, а в документі експедитора " + fmt(fv, 2) + " м³ (різниця " + fmt((vol / fv - 1) * 100, 1) + "%, допуск ±3%).");
    if (!(fv > 0) && lines.length && !batch.isCorrection) add("warn", "Не вказано об'єм за документом експедитора — звірка об'єму не виконана.");
    if (vol > 76) add("error", "Об'єм партії " + fmt(vol, 2) + " м³ — більше, ніж уміщує контейнер 40' HC (~76 м³). Перевірте габарити й кількості.");
    const qtyBy = {}; lines.forEach(l => { qtyBy[l.skuArticle] = (qtyBy[l.skuArticle] || 0) + num(l.qty); });
    Object.keys(perUnit).forEach(a => {
      const u = perUnit[a] / (qtyBy[a] || 1); const sk = skuBy.get(a);
      if (u > 0.6) add("error", a + ": " + fmt(u, 3) + " м³ на 1 шт — нереально велика коробка. Перевірте габарити/пак-лист.");
      if (sk && sk.cbm_per_unit) {
        const r = u / sk.cbm_per_unit;
        if (r > 1.3 || r < 0.7) add("warn", a + ": об'єм на 1 шт у партії " + fmt(u, 4) + " м³, у довіднику " + fmt(sk.cbm_per_unit, 4) + " м³ (різниця " + fmt((r - 1) * 100, 0) + "%).");
        const L = num(sk.length_cm), W = num(sk.width_cm), H = num(sk.height_cm), pcs = num(sk.pcs_per_carton) || 1;
        if (L && W && H) { const dc = L * W * H / 1e6 / pcs; const r2 = dc / sk.cbm_per_unit; if (r2 > 1.2 || r2 < 0.8) add("warn", a + ": у довіднику габарити " + L + "×" + W + "×" + H + " см дають " + fmt(dc, 4) + " м³, а записано " + fmt(sk.cbm_per_unit, 4) + " м³."); }
      }
    });
    const rateCheck = (items, label) => {
      const byCur = {};
      items.forEach(x => { if (x.currency && x.currency !== "PLN" && (num(x.price) > 0 || num(x.amount) > 0)) { const r = num(x.exchangeRate); (byCur[x.currency] = byCur[x.currency] || []).push(r); if (!(r > 0)) add("error", label + ": немає курсу для " + x.currency + " (" + (x.skuArticle || x.document || "рядок") + ")."); } });
      /* Антон 14.12: товар оплачено у вересні, доставку в грудні — це норма. Порівнюємо курс лише з рядками тієї ж валюти, оплаченими в межах 14 днів. */
      const dated = items.filter(x => x.currency && x.currency !== "PLN" && num(x.exchangeRate) > 0 && (x.paymentDate || x.date)).map(x => ({ c: x.currency, r: num(x.exchangeRate), t: Date.parse((x.paymentDate || x.date) + "T00:00:00Z") })).filter(x => !isNaN(x.t));
      const said = {};
      dated.forEach(x => {
        const near = dated.filter(y => y.c === x.c && Math.abs(y.t - x.t) <= 14 * 864e5).map(y => y.r).sort((p, q) => p - q);
        if (near.length < 2) return;
        const med = near[Math.floor((near.length - 1) / 2)];
        const key = x.c + "|" + x.r;
        if (Math.abs(x.r / med - 1) > 0.05 && !said[key]) { said[key] = 1; add("warn", label + ": курс " + x.c + " " + fmt(x.r, 4) + " відрізняється від інших рядків із близькою датою оплати (" + fmt(med, 4) + ") більш ніж на 5%."); }
      });
    };
    rateCheck(lines, "Інвойси");
    rateCheck(costs, "Витрати");
    const seen = {};
    costs.forEach(c => {
      const txt = ((c.costType || "") + " " + (c.comment || "")).toLowerCase();
      if (c.includeInCost && txt.indexOf("пдв") >= 0) add("error", "«" + c.costType + "» (" + (c.document || "без №") + "): ПДВ позначено як собівартість. ПДВ не входить у собівартість.");
      if (c.includeInCost && /demurrage|простій|зберіган|storage|штраф|detention/.test(txt)) add("warn", "«" + c.costType + "» (" + (c.document || "без №") + "): простій/зберігання/штраф у собівартості — за регламентом §6 це інші витрати. Перевірте.");
      const key = [c.document, c.costType, c.scope, num(c.amount), c.currency].join("|");
      if (c.document && seen[key]) add("warn", "Можливе задвоєння: «" + c.costType + "» " + c.document + " на " + fmt(num(c.amount)) + " " + c.currency + " внесено двічі."); seen[key] = true;
      if ((c.costType || "").indexOf("Мито") === 0 && c.driver === "CBM") add("warn", "Мито (" + (c.document || "") + ") розподіляється за об'ємом — мито має йти за вартістю / позицією SAD.");
      if (!(num(c.amount) > 0)) add("warn", "«" + (c.costType || "витрата") + "» (" + (c.document || "без №") + "): сума 0.");
      if (c.includeInCost && !c.document) add("warn", "«" + (c.costType || "витрата") + "»: немає номера документа (рахунку/SAD).");
    });
    if (calc && calc.results && calc.results.length > 2 && !batch.isCorrection) {
      const ratios = calc.results.filter(r => r.purchasePln > 0).map(r => ({ a: r.article, k: (r.allocatedSupplierCosts + r.allocatedBatchCosts) / r.purchasePln }));
      const sorted = ratios.map(x => x.k).sort((p, q) => p - q); const med = sorted[Math.floor(sorted.length / 2)];
      ratios.forEach(x => { if (med > 0 && x.k > med * 2.5) add("warn", x.a + ": витрати на доставку/оформлення становлять " + fmt(x.k * 100, 0) + "% від ціни закупівлі (у партії зазвичай " + fmt(med * 100, 0) + "%). Перевірте об'єм/габарити."); });
    }
    if (calc && calc.results && !batch.isCorrection) {
      const hist = {};
      const sortedBatches = Object.values(ctx.batches || {}).slice().sort((p, q) => String(p.date || "").localeCompare(String(q.date || "")));
      sortedBatches.forEach(b => {
        if (!b || b.id === batch.id || b.archived || b.isCorrection || b.status === "чернетка") return;
        let c2; try { c2 = runCalc(b, ctx.skus); } catch (e) { return; }
        if (batch.date && b.date && b.date > batch.date) return;
        c2.results.forEach(r => { if (r.qty > 0) (hist[r.article] = hist[r.article] || []).push({ u: r.unitCost, b: b.id, d: b.date || "" }); });
      });
      calc.results.forEach(r => { const h = hist[r.article]; if (!h || !h.length || !(r.unitCost > 0)) return; const prev = h[h.length - 1]; const d = r.unitCost / prev.u - 1; if (Math.abs(d) > 0.15) add("warn", r.article + ": собівартість " + fmt(r.unitCost) + " PLN/шт, у попередній партії " + prev.b + " — " + fmt(prev.u) + " (" + (d > 0 ? "+" : "") + fmt(d * 100, 0) + "%). Перевірте перед тим, як брати в ціни."); });
    }
    const orders = (ctx.orders || []).filter(o => o.batch_id === batch.id && !o.archived);
    if (orders.length) {
      const inv = {}; lines.forEach(l => { const k = (l.supplier || "") + "|" + l.currency; inv[k] = (inv[k] || 0) + num(l.qty) * num(l.price); });
      const supName = id => { const sp = (ctx.suppliers || []).find(x => x.id === id); return sp ? sp.name : ""; };
      const paid = {}; (ctx.payments || []).filter(p => !p.archived && orders.some(o => o.id === p.order_id) && (p.purpose || "товар") === "товар").forEach(p => { const k = supName(p.supplier_id) + "|" + p.currency; paid[k] = (paid[k] || 0) + num(p.amount); });
      Object.keys(inv).forEach(k => { const pd = paid[k] || 0; const [sp, cur] = k.split("|"); if (pd > 0 && Math.abs(pd - inv[k]) > Math.max(1, inv[k] * 0.01)) add("warn", sp + ": оплачено " + fmt(pd) + " " + cur + ", а в інвойсах " + fmt(inv[k]) + " " + cur + "."); });
    }
    if (calc && !calc.checksumOk) add("error", "Звірка не збігається: розподілено " + fmt(calc.sumAllocated) + " PLN із " + fmt(calc.sumIncludedCosts) + " PLN.");
    return A;
  }

  function validateBatch(batch, skus) {
    const problems = [];
    /* Антон 14.12: рядок не в PLN без дати оплати, без курсу або з курсом 1 блокує збереження розрахунку. */
    const fx = (x, date, label) => {
      if (!x.currency || x.currency === "PLN") return;
      const r = num(x.exchangeRate);
      if (!date) problems.push(label + ": валюта " + x.currency + ", але немає дати оплати — курс не визначено");
      else if (!(r > 0) || Math.abs(r - 1) < 1e-9) problems.push(label + ": валюта " + x.currency + ", курс " + (r > 0 ? "1" : "не вказано") + " — вкажіть курс NBP");
    };
    (batch.invoiceLines || []).forEach((l, i) => {
      if (!l.skuArticle) problems.push("Рядок інвойсу " + (i + 1) + ": не обрано SKU");
      if (!(num(l.qty) > 0)) problems.push("Рядок інвойсу " + (i + 1) + ": кількість має бути більше 0");
      if (!(num(l.price) > 0)) problems.push("Рядок інвойсу " + (i + 1) + ": ціна має бути більше 0");
      fx(l, l.paymentDate, "Рядок інвойсу " + (i + 1));
    });
    (batch.costLines || []).forEach((c, i) => {
      if (!c.costType) problems.push("Рядок витрати " + (i + 1) + ": не обрано тип витрати");
      if (!(num(c.amount) > 0)) problems.push("Рядок витрати " + (i + 1) + ": сума має бути більше 0");
      fx(c, c.date, "Рядок витрати " + (i + 1));
    });
    /* Антон 14.12: товар без об'єму блокує збереження, якщо є витрата «за об'ємом» (інакше вона мовчки ділиться за вартістю). */
    if (skus) {
      let w = []; try { w = runCalc(batch, skus).warnings; } catch (e) { w = []; }
      w.forEach(x => problems.push("«" + x.costType + "» (" + (x.document || "без №") + ") ділиться за об'ємом, але немає об'єму для " + x.skusList + " — внесіть об'єм із пак-листа або в довідник товарів"));
    }
    return problems;
  }

  /* ---------- середньозважена: дослівно computeWacRows / computeWacRowsAsOf ----------
     Одне доповнення: службовий запис без рядків інвойсів, але зі збереженим результатом
     (так у базі Антона зроблено WAC-2026-11-06: списання проданих штук) рахується за збереженим результатом.
     У коді сторінки Антона такий запис дає нуль, бо він внесений у базу напряму. */
  function batchCalcForWac(b, skus) {
    if ((!b.invoiceLines || !b.invoiceLines.length) && b.results && b.results.length) return { results: b.results, stored: true };
    return runCalc(b, skus);
  }
  function computeWacRows(batches, skus, asOfDate) {
    const skuByArticle = new Map(skus.map(sk => [sk.article, sk]));
    const agg = {};
    Object.values(batches).filter(b => !b.archived && b.includeInAverage !== false && (!asOfDate || b.date <= asOfDate)).forEach(b => {
      let calc;
      try { calc = batchCalcForWac(b, skus); } catch (e) { return; }
      calc.results.forEach(r => {
        if (!agg[r.article]) agg[r.article] = { article: r.article, name: r.name, qty: 0, cost: 0 };
        agg[r.article].cost += num(r.totalCost);
        if (!b.isCorrection) agg[r.article].qty += num(r.qty);
      });
    });
    return Object.values(agg).sort((a, b) => a.article.localeCompare(b.article)).map(a => {
      const sku = skuByArticle.get(a.article);
      return { article: a.article, name: (sku && sku.name) || a.name, supplier: (sku && sku.supplier) || "—", ean: (sku && sku.ean) || "", qty: a.qty, unitCost: a.qty > 0 ? a.cost / a.qty : null };
    });
  }

  function buildPayeeRows(batch, skus, suppliers) {
    const calc = runCalc(batch, skus);
    const supplierByName = new Map((suppliers || []).map(sp => [sp.name, sp]));
    const agg = {};
    const ensure = (name) => {
      if (!agg[name]) { const sp = supplierByName.get(name); agg[name] = { name: name || "(без контрагента)", kind: sp ? sp.kind : "", purchasePln: 0, servicesPln: 0, vatPln: 0 }; }
      return agg[name];
    };
    calc.results.forEach(r => { ensure(r.supplier).purchasePln += num(r.purchasePln); });
    (batch.costLines || []).forEach(c => {
      const amountPln = c.currency === "PLN" ? num(c.amount) : num(c.amount) * num(c.exchangeRate);
      const row = ensure(c.payee || "");
      if (c.includeInCost) row.servicesPln += amountPln; else row.vatPln += amountPln;
    });
    const rows = Object.values(agg).map(a => ({ ...a, totalPln: a.purchasePln + a.servicesPln }));
    rows.sort((x, y) => y.totalPln - x.totalPln);
    return rows;
  }

  G.CalcCore = { num, fmt, round2, newUuid, COST_TYPES, CBM_DRIVER_TYPES, PCS_UNCONFIRMED_NOTE,
    fromLoad, toDbSku, toDbInvoiceLine, toDbCostLine, toDbResult, toDbBatch, toDbSupplier, toDbOrder, toDbPayment,
    fetchNbpRateForDate, recalcCbmForSku, runCalc, computeAlerts, validateBatch, computeWacRows, buildPayeeRows };
})(typeof window !== "undefined" ? window : globalThis);
