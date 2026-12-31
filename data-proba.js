// Табло продажів Lumpurini: завантаження живих даних із бази.
// Цифри беруться лише з бази. Якщо база не відповіла, сторінка показує повідомлення, а не приклад.
// Якщо база просить пароль, сторінка питає його й передає в базу.
// У цьому файлі немає ні цифр, ні пароля. Ключ нижче — відкритий (publishable), сам по собі доступу до даних не дає.
(function () {
  // сторінка без config.js (стара версія в кеші): беремо налаштування самі
  if (!window.CFG) { var cx = new XMLHttpRequest(); cx.open('GET', './config.js', false); cx.send(); var cs = document.createElement('script'); cs.textContent = cx.responseText; document.head.appendChild(cs); }
  if (window.__tabloLoader) return;
  window.__tabloLoader = true;
  var API = CFG.base + '/rest/v1/rpc/tablo_data';
  var KEY = CFG.key;
  var STORE = 'lumpurini_tablo_password';
  var API_CRE = CFG.base + '/rest/v1/rpc/tablo_creatives_analysis';
  var lastPw = '';
  // Заголовки для функцій бази: відкритий ключ + токен людини, яка ввійшла (вхід кодом на пошту).
  function hdr() {
    var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
    try { var s = JSON.parse(localStorage.getItem('tabloSession') || 'null'); if (s && s.access_token) h['Authorization'] = 'Bearer ' + s.access_token; } catch (e) {}
    return h;
  }

  // Розділ «Креативи»: окрема функція бази. Без дат база сама бере останні 7 днів по вчора.
  // Соломія: короткочасний ключ розмови, знання, журнал.
  window.__tabloSolomiia = function (b, keep) { return fetch(CFG.base + '/functions/v1/assistant-session', { method: 'POST', headers: hdr(), body: JSON.stringify(b), keepalive: !!keep }).then(function (r) { return r.json().catch(function () { return { ok: false, code: r.status === 401 || r.status === 403 ? 'no_access' : 'error' }; }); }); };
  // Соломія: короткочасний ключ розмови, знання, журнал.
  window.__tabloSolomiia = function (b, keep) { return fetch(CFG.base + '/functions/v1/assistant-session', { method: 'POST', headers: hdr(), body: JSON.stringify(b), keepalive: !!keep }).then(function (r) { return r.json().catch(function () { return { ok: false, code: r.status === 401 || r.status === 403 ? 'no_access' : 'error' }; }); }); };
  // Розділ «Запаси»: окрема функція бази.
  window.__tabloStock = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_stock', {
      method: 'POST',
      headers: hdr(),
      body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.meta) return body;
        throw new Error('stock');
      });
    });
  };

  // Демо калькулятора собівартості: функції бази calc_demo_load і calc_demo_save (лише демо-копія, не робочі дані).
  window.__calcRpc = function (fn, args) {
    var b = Object.assign({}, args || {}, { p_password: lastPw });
    return fetch(CFG.base + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: hdr(),
      body: JSON.stringify(b)
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (body) {
        if (res.ok) return body;
        throw new Error((body && body.message) || ('база відповіла ' + res.status));
      });
    });
  };

  // Агент-аналізатор запасів (тестова версія): серверна функція stock-agent. Код тесту вводить людина, у коді сторінки його немає.
  var AGENT_URL = CFG.base + '/functions/v1/stock-agent';
  function agentCall(body) {
    return fetch(AGENT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY, 'apikey': KEY },
      body: JSON.stringify(body)
    }).then(function (res) { return res.json(); });
  }
  window.__tabloAgent = {
    send: function (p) {
      return agentCall({ action: 'ask', code: p.code, page: p.page, tab: p.tab, name: p.name, conversation: p.conversation, text: p.text }).then(function (r) {
        if (!r || r.error || !r.message) throw new Error((r && r.error) || 'server_error');
        var id = r.message, every = r.poll_ms || 3000, until = Date.now() + (r.max_wait_ms || 360000) + 15000;
        return new Promise(function (resolve, reject) {
          (function poll() {
            setTimeout(function () {
              agentCall({ action: 'poll', code: p.code, message: id }).then(function (x) {
                if (x && x.status === 'done') return resolve({ message: id, text: x.text, file: x.file || null });
                if (x && (x.status === 'error' || x.error)) return reject(new Error(x.error || 'server_error'));
                if (Date.now() > until) return reject(new Error('timeout'));
                poll();
              }).catch(function () { if (Date.now() > until) reject(new Error('network')); else poll(); });
            }, every);
          })();
        });
      });
    },
    rate: function (p) {
      var b = { action: 'rate', code: p.code, message: p.message, comment: p.comment || '' };
      if (p.rating) b.rating = p.rating;
      return agentCall(b);
    }
  };

  // Підрозділ «Воронка»: окрема функція бази.
  window.__tabloFunnel = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_funnel', {
      method: 'POST',
      headers: hdr(),
      body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.meta) return body;
        throw new Error('funnel');
      });
    });
  };

  // Розділ «Собівартість»: результати калькулятора лише на читання (функція tablo_cost; поки її немає, сторінка показує собівартість із залишку).
  window.__tabloCost = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_cost', {
      method: 'POST',
      headers: hdr(),
      body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.items) return body;
        throw new Error('cost');
      });
    });
  };

  window.__tabloAlerts = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_ad_alerts', {
      method: 'POST', headers: hdr(), body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.channels) return body; throw new Error('alerts'); });
    });
  };
  window.__tabloThreshold = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_threshold_test', {
      method: 'POST', headers: hdr(), body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.meta) return body; throw new Error('threshold'); });
    });
  };
  // Статистика використання платформи (крок 1, слово Ігоря 09.12): лише який розділ відкрили. Помилка нічого не ламає.
  window.__tabloUsage = function (section, detail) {
    try {
      fetch(CFG.base + '/rest/v1/rpc/platform_usage', {
        method: 'POST', headers: hdr(), keepalive: true,
        body: JSON.stringify({ p_via: 'табло', p_section: section, p_detail: detail || null })
      }).catch(function () {});
    } catch (e) {}
  };
  // Шар дій (11.12): мої дії й права (договір /mnt/project-files/arkhitektor/dii-kalkulyator-dohovir-2026-12-11.md)
  function rpcJ(fn, body) {
    return fetch(CFG.base + '/rest/v1/rpc/' + fn, { method: 'POST', headers: hdr(), body: JSON.stringify(body || {}) })
      .then(function (res) { return res.json().catch(function () { return null; }).then(function (b) { if (res.ok) return b; throw new Error((b && b.message) || ('база відповіла ' + res.status)); }); });
  }
  window.__tabloMyActions = function () { return rpcJ('platform_my_actions', {}); };
  window.__tabloActionGrant = function (email, action, level) { return rpcJ('platform_action_grant', { p_email: email, p_action: action, p_level: level }); };
  // Дія «Замовлення товару» (11.12): договір /mnt/project-files/arkhitektor/diia-zamovlennya-dohovir-2026-12-11.md
  window.__tabloOrderLoad = function (id) { return rpcJ('action_order_load', id ? { p_order_id: id } : {}); };
  window.__tabloOrderSave = function (p) { return rpcJ('action_order_save', { p: p }); };
  // «Очистити й почати нове» (18.12): лишається тільки останнє передане замовлення; повертає {ok, deleted, kept_order_id} і свіжий пакет
  window.__tabloOrderClear = function () { return rpcJ('action_order_clear', {}); };
  // «Це не хвіст» (22.12): зняти або повернути позначку хвоста залишку; договір /mnt/project-files/arkhitektor/pole-khvosty-dohovir-2026-12-22.md
  window.__tabloStockTail = function (p) { return rpcJ('action_stock_tail_set', { p: p }); };
  // Файл замовлення сформовано (19.12): база пише знімок і повертає {ok, last_download}
  window.__tabloOrderDownloaded = function (p) { return rpcJ('action_order_downloaded', { p: p }); };
  // «Тест калькулятора», етап 1 (19.12): лише читання; договір /mnt/project-files/arkhitektor/kalkulyator-test-paket-dohovir-2026-12-19.md
  window.__tabloCalcTest = { list: function () { return rpcJ('tablo_calc_shipment', {}); }, load: function (id) { return rpcJ('tablo_calc_shipment', { p_batch: id }); }, refs: function () { return rpcJ('tablo_calc_refs', {}); } };
  // Дія «Ціни», чернетка екрана (22.12): лише пробна сторінка, даних для запису немає
  window.__tabloPricesTest = true;
  // Кабінет і адмін-панель (11.12): договір /mnt/project-files/arkhitektor/kabinet-i-admin-panel-dohovir-2026-12-11.md
  window.__tabloMyPatterns = function () { return rpcJ('platform_my_patterns', {}); };
  window.__tabloAdminJournal = function (days) { return rpcJ('platform_admin_journal', { p_days: days || 14 }); };
  window.__tabloAdminIntegr = function () { return rpcJ('platform_admin_integrations', {}); };
  // «Мій кабінет»: анкета (договір /mnt/project-files/arkhitektor/kabinet-anketa-dohovir-2026-12-10.md)
  window.__tabloCabinetLoad = function () {
    return fetch(CFG.base + '/rest/v1/rpc/platform_cabinet_load', {
      method: 'POST', headers: hdr(), body: '{}'
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.items) return body; throw new Error('cabinet'); });
    });
  };
  window.__tabloCabinetSave = function (answers) {
    return fetch(CFG.base + '/rest/v1/rpc/platform_cabinet_save', {
      method: 'POST', headers: hdr(), body: JSON.stringify({ p_answers: answers })
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.saved !== false) return body; throw new Error('cabinet-save'); });
    });
  };
  window.__tabloDelivTariff = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_delivery_tariff', {
      method: 'POST', headers: hdr(), body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.check) return body; throw new Error('tariff'); });
    });
  };
  window.__tabloAlertsBot = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_alerts', {
      method: 'POST', headers: hdr(), body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.rules) return body; throw new Error('alerts'); });
    });
  };
  window.__tabloEurope = function (from, to) {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_europe', {
      method: 'POST',
      headers: hdr(),
      body: JSON.stringify({ p_password: lastPw, p_from: from || null, p_to: to || null })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.meta) return body;
        throw new Error('europe');
      });
    });
  };

  function admPost(fn, body) {
    return fetch(CFG.base + '/rest/v1/rpc/' + fn, { method: 'POST', headers: hdr(), body: JSON.stringify(body || {}) })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (b) { if (res.ok) return b; var er = new Error((b && b.message) || 'error'); er.code = b && b.code; throw er; }); });
  }
  window.__tabloAdmin = {
    list: function () { return admPost('access_admin_list', {}); },
    set: function (o) { return admPost('access_admin_set', o); }
  };
  window.__tabloUnit = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_unit_economy', {
      method: 'POST', headers: hdr(), body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.rows) return body; throw new Error('unit'); });
    });
  };

  // Короткі назви каналів із єдиного довідника (platform_channels, лише читання).
  window.__tabloChannels = function () {
    return fetch(CFG.base + '/rest/v1/rpc/platform_channels', { method: 'POST', headers: hdr(), body: '{}' }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.channels) return body; throw new Error('channels'); });
    });
  };

  // Застосунок «Ціноутворення»: чернетка, підпис тестового акта, журнал (без окремого дозволу в базі назовні нічого не йде).
  window.__tabloPrices = function () { return rpcJ('action_prices', {}); };
  window.__tabloPricesSave = function (p) { return rpcJ('action_prices_draft_save', { p: p }); };
  window.__tabloPricesSign = function (p) { return rpcJ('action_prices_sign', { p: p }); };
  window.__tabloPricesAct = function (id) { return rpcJ('action_prices_act', { p_act_id: id }); };
  // Справжнє відправлення цін у BaseLinker: програма bl-price-send, право й дозвіл перевіряє база.
  window.__tabloPricesSend = function (id) {
    return fetch(CFG.base + '/functions/v1/bl-price-send', { method: 'POST', headers: hdr(), body: JSON.stringify({ act_id: id }) })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (b) { if (res.ok && b && b.ok) return b; throw new Error((b && b.error) || ((''+CFG.ops+' не відповів, код ') + res.status)); }); });
  };
  // «Зауваження»: людина пише про екран, бачить статус і відповіді. Права й перелік власних зауважень тримає база.
  function fbCall(n, p) {
    return fetch(CFG.base + '/rest/v1/rpc/' + n, { method: 'POST', headers: hdr(), body: JSON.stringify(p) })
      .then(function (res) { return res.json().catch(function () { return null; }).then(function (b) { if (res.ok) return b; throw new Error((b && b.message) || ''); }); });
  }
  window.__tabloFeedback = {
    list: function (app) { return fbCall('action_feedback_list', { p_app: app, p_all: true }); },
    file: function (o) { return fbCall('action_feedback_file', { p_id: o.id, p_file: o.file }); },
    create: function (o) { return fbCall('action_feedback_create', { p_app: o.app, p_screen: o.screen, p_context: o.context, p_text: o.text, p_files: o.files }); },
    createBatch: function (o) { return fbCall('action_feedback_create_batch', { p_items: o.items, p_batch: o.batch }); },
    createBatch: function (o) { return fbCall('action_feedback_create_batch', { p_items: o.items, p_batch: o.batch }); },
    reply: function (o) { return fbCall('action_feedback_reply', { p_id: o.id, p_text: o.text, p_result: o.result }); }
  };
  // Застосунок «Ціноутворення»: розрахунок по товару й каналу (tablo_price_calc, лише читання).
  window.__tabloPriceCalc = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_price_calc', {
      method: 'POST', headers: hdr(), body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.rows) return body; throw new Error('price_calc'); });
    });
  };

  // «Ціни й націнка»: звичайні ціни з BaseLinker по каналах і собівартість останньої партії (tablo_prices, лише читання).
  window.__tabloPriceList = function () {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_prices', {
      method: 'POST', headers: hdr(), body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) { if (res.ok && body && body.rows) return body; throw new Error('prices'); });
    });
  };

  window.__tabloSocial = function (from, to) {
    return fetch(CFG.base + '/rest/v1/rpc/tablo_social', {
      method: 'POST',
      headers: hdr(),
      body: JSON.stringify({ p_password: lastPw, p_from: from || null, p_to: to || null })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.meta) return body;
        throw new Error('social');
      });
    });
  };

  window.__tabloAudience = function (from, to) { return rpcJ('tablo_ad_audience', { p_password: lastPw, p_from: from || null, p_to: to || null }); };
  window.__tabloRetention = function (from, to) { return rpcJ('tablo_ad_retention', { p_password: lastPw, p_from: from || null, p_to: to || null }); };
  window.__tabloSocialAccount = function (from, to) { return rpcJ('tablo_social_account', { p_password: lastPw, p_from: from || null, p_to: to || null }); };
  window.__tabloSocialBuyers = function (from, to) { return rpcJ('tablo_social_buyers', { p_password: lastPw, p_from: from || null, p_to: to || null }); };
  window.__tabloAudienceCreative = function (key, platform, from, to) { return rpcJ('tablo_ad_audience_creative', { p_password: lastPw, p_key: key, p_platform: platform || null, p_from: from || null, p_to: to || null }); };
  window.__tabloCreatives = function (from, to) {
    return fetch(API_CRE, {
      method: 'POST',
      headers: hdr(),
      body: JSON.stringify({ p_password: lastPw, p_from: from || null, p_to: to || null })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.meta) return body;
        throw new Error('creatives');
      });
    });
  };

  function saved() { try { return localStorage.getItem(STORE); } catch (e) { return null; } }
  function save(v) { try { v ? localStorage.setItem(STORE, v) : localStorage.removeItem(STORE); } catch (e) {} }

  var box;
  function overlay(message) {
    if (!box) {
      box = document.createElement('div');
      box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0b0d12;display:flex;align-items:center;justify-content:center;font-family:Onest,system-ui,sans-serif;color:#e8eaf2';
      box.innerHTML =
        '<form id="tablo-login" style="background:#14171f;border:1px solid #262b38;border-radius:14px;padding:28px 28px 24px;width:320px;max-width:90vw;box-sizing:border-box">' +
        '<div style="font-size:20px;font-weight:700">' + CFG.company + '</div>' +
        '<div style="font-size:14px;color:#9aa1b5;margin:2px 0 18px">Платформа</div>' +
        '<input type="text" name="username" autocomplete="username" value="tablo" style="display:none">' +
        '<label for="tablo-pw" style="font-size:13px;color:#9aa1b5">Пароль</label>' +
        '<input id="tablo-pw" type="password" name="password" autocomplete="current-password" style="display:block;width:100%;box-sizing:border-box;margin:6px 0 12px;padding:10px 12px;border:1px solid #262b38;border-radius:8px;font-size:15px;background:#0b0d12;color:#e8eaf2">' +
        '<div id="tablo-msg" style="min-height:18px;font-size:13px;color:#f87171;margin-bottom:10px"></div>' +
        '<button id="tablo-go" type="submit" style="width:100%;padding:10px 12px;border:0;border-radius:8px;background:#3b82f6;color:#fff;font-size:15px;font-weight:600;cursor:pointer">Увійти</button>' +
        '</form>';
      (document.body || document.documentElement).appendChild(box);
      box.querySelector('#tablo-login').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var v = box.querySelector('#tablo-pw').value;
        if (v) load(v);
      });
    }
    box.style.display = 'flex';
    box.querySelector('#tablo-msg').textContent = message || '';
    var go = box.querySelector('#tablo-go');
    go.disabled = false; go.textContent = 'Увійти';
    var pw = box.querySelector('#tablo-pw');
    setTimeout(function () { pw.focus(); }, 50);
  }
  function busy() {
    if (!box) return;
    var go = box.querySelector('#tablo-go');
    go.disabled = true; go.textContent = 'Завантаження…';
    box.querySelector('#tablo-msg').textContent = '';
  }
  function hide() { if (box) box.style.display = 'none'; }

  // Збій бази чи зв'язку: людина вже ввійшла, тому пароля не просимо, лише даємо спробувати ще раз.
  function fail(m) { if (LOGIN_ON) { hide(); lview('fail', m); } else overlay(m); }
  function load(password) {
    busy();
    fetch(API, {
      method: 'POST',
      headers: hdr(),
      body: JSON.stringify({ p_password: password })
    }).then(function (res) {
      return res.json().then(function (body) { return { ok: res.ok, body: body }; });
    }).then(function (r) {
      if (r.ok && r.body && r.body.meta) {
        save(password);
        lastPw = password;
        window.LUMPURINI_SOURCE = 'db';
        window.LUMPURINI_DATA = r.body;
        hide(); if (lbox) lbox.style.display = 'none';
        try { window.dispatchEvent(new Event('tablo-data')); } catch (e) {}
      } else if (r.body && r.body.code === '28P01') {
        save(null);
        if (LOGIN_ON) { sSet(null); hide(); lview('mail', 'Увійдіть, щоб побачити платформу.'); return; }
        overlay(password ? 'Невірний пароль.' : '');
      } else {
        fail('Не вдалося отримати дані. Спробуйте ще раз за хвилину.');
      }
    }).catch(function () {
      fail('Немає зв’язку з базою. Перевірте інтернет і спробуйте ще раз.');
    });
  }

  // Спершу пробуємо без вікна входу: якщо табло відкрите (режим тестування) або пароль уже збережено,
  // цифри з'являться одразу. Вікно входу показуємо лише тоді, коли база просить пароль.

  // ---------- Вхід кодом на пошту (Supabase Auth). Вмикається прапорцем LOGIN_ON або посиланням ?login=1 (для перевірки). ----------
  // Поки вхід вимкнено, табло працює як раніше (спільний пароль). Ключів і паролів тут немає: лише відкритий ключ вище.
  var BASE = CFG.base, SESS = 'tabloSession', LOGIN_ON = true;
  try { localStorage.removeItem('tabloLoginTest'); } catch (e) {}
  // Токен живе годину: оновлюємо заздалегідь, щоб розділи, які довантажуються пізніше, не впиралися у прострочений вхід.
  setInterval(function () { if (sGet()) fresh(); }, 5 * 60 * 1000);
  function sGet() { try { return JSON.parse(localStorage.getItem(SESS) || 'null'); } catch (e) { return null; } }
  function sSet(v) { try { v ? localStorage.setItem(SESS, JSON.stringify(v)) : localStorage.removeItem(SESS); } catch (e) {} }
  function aPost(path, body, token) {
    var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
    if (token) h['Authorization'] = 'Bearer ' + token;
    return fetch(BASE + path, { method: 'POST', headers: h, body: JSON.stringify(body || {}) }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (b) {
        if (res.ok) return b;
        var m = (b && (b.msg || b.error_description || b.message || b.error)) || ('помилка ' + res.status);
        var er = new Error(m); er.status = res.status; er.code = b && (b.error_code || b.code); throw er;
      });
    });
  }
  function keep(b) { var s = { access_token: b.access_token, refresh_token: b.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (+b.expires_in || 3600) - 60 }; sSet(s); return s; }
  function fresh() {
    var s = sGet(); if (!s || !s.refresh_token) return Promise.resolve(null);
    if (s.expires_at > Date.now() / 1000) return Promise.resolve(s);
    return aPost('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(keep).catch(function () { sSet(null); return null; });
  }
  function me(s) { return aPost('/rest/v1/rpc/access_me', {}, s.access_token); }

  var lbox;
  function lview(step, msg) {
    if (!lbox) {
      lbox = document.createElement('div');
      lbox.style.cssText = 'position:fixed;inset:0;z-index:100000;background:var(--bg,#fdfaf7);display:flex;align-items:center;justify-content:center;font-family:inherit;color:var(--fg,#3f342e)';
      (document.body || document.documentElement).appendChild(lbox);
      lbox.addEventListener('submit', function (ev) {
        ev.preventDefault(); var f = ev.target, inp = f.querySelector('input'), v = inp ? inp.value.trim() : '';
        if (f.id === 'lg-mail' && v) sendCode(v.toLowerCase());
        if (f.id === 'lg-code' && v) checkCode(v.replace(/\D/g, ''));
      });
      lbox.addEventListener('click', function (ev) {
        var t = ev.target.closest && ev.target.closest('[data-lg]'); if (!t) return; ev.preventDefault();
        if (t.dataset.lg === 'retry') { lview('busy', 'Завантаження…'); start0(); } if (t.dataset.lg === 'back') lview('mail'); if (t.dataset.lg === 'again') sendCode(lbox.dataset.mail); if (t.dataset.lg === 'out') logout();
      });
    }
    var card = 'background:var(--panel,#fff);border:1px solid var(--line,#eadfd6);border-radius:16px;padding:30px 28px 26px;width:360px;max-width:92vw;box-sizing:border-box;box-shadow:0 10px 40px rgba(0,0,0,.08)';
    var inp = 'display:block;width:100%;box-sizing:border-box;margin:6px 0 12px;padding:12px 13px;border:1px solid var(--line,#eadfd6);border-radius:10px;font:inherit;font-size:16px;background:var(--bg,#fdfaf7);color:var(--fg,#3f342e)';
    var btn = 'width:100%;padding:12px;border:0;border-radius:10px;background:var(--c-sales,#4f8f8f);color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer';
    var lnk = 'background:none;border:0;padding:0;color:var(--c-sales,#4f8f8f);font:inherit;font-size:13px;cursor:pointer;text-decoration:underline';
    var head = '<div style="font-size:22px;font-weight:800">' + CFG.company + '</div><div style="font-size:14px;color:var(--mute,#8a7d74);margin:2px 0 20px">Платформа</div>';
    var err = '<div id="lg-msg" style="min-height:18px;font-size:13px;color:var(--bad,#d14343);margin-bottom:10px">' + (msg || '') + '</div>';
    var h;
    if (step === 'mail') h = '<form id="lg-mail" style="' + card + '">' + head + '<label for="lg-in" style="font-size:13px;color:var(--mute,#8a7d74)">Робоча пошта</label><input id="lg-in" type="email" autocomplete="email" required style="' + inp + '" value="' + (lbox.dataset.mail || '') + '">' + err + '<button type="submit" style="' + btn + '">Отримати код</button><div style="font-size:12.5px;color:var(--mute,#8a7d74);margin-top:12px">Надішлемо на пошту 6 цифр. Пароль не потрібен.</div></form>';
    else if (step === 'code') h = '<form id="lg-code" style="' + card + '">' + head + '<div style="font-size:14px;margin-bottom:8px">Код надіслано на <b>' + esc(lbox.dataset.mail) + '</b></div><label for="lg-in" style="font-size:13px;color:var(--mute,#8a7d74)">6 цифр із листа</label><input id="lg-in" inputmode="numeric" autocomplete="one-time-code" maxlength="8" required style="' + inp + ';letter-spacing:.3em;font-size:22px;text-align:center">' + err + '<button type="submit" style="' + btn + '">Увійти</button><div style="display:flex;justify-content:space-between;margin-top:12px"><button style="' + lnk + '" data-lg="back">Інша пошта</button><button style="' + lnk + '" data-lg="again">Надіслати ще раз</button></div></form>';
    else if (step === 'fail') h = '<div style="' + card + '">' + head + '<div role="alert" style="font-size:15px;line-height:1.5;margin-bottom:16px">' + (msg || '') + '</div><button type="button" data-lg="retry" style="' + btn + '">Спробувати ще раз</button></div>';
    else if (step === 'busy') h = '<div style="' + card + '">' + head + '<div style="color:var(--mute,#8a7d74)">' + (msg || 'Зачекайте…') + '</div></div>';
    else h = '<div style="' + card + '">' + head + '<div style="font-size:15px;line-height:1.5">' + (msg || '') + '</div><div style="margin-top:16px"><button style="' + lnk + '" data-lg="out">Увійти з іншою поштою</button></div></div>';
    lbox.innerHTML = h; lbox.style.display = 'flex';
    var f = lbox.querySelector('#lg-in'); if (f) setTimeout(function () { f.focus(); }, 50);
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sendCode(mail) {
    lbox.dataset.mail = mail; lview('busy', 'Надсилаємо код…');
    aPost('/auth/v1/otp', { email: mail, create_user: true }).then(function () { lview('code'); })
      .catch(function (er) { lview('mail', er.status === 429 ? 'Забагато спроб. Зачекайте хвилину й спробуйте ще раз.' : esc(er.message)); });
  }
  function checkCode(code) {
    lview('busy', 'Перевіряємо код…');
    aPost('/auth/v1/verify', { type: 'email', email: lbox.dataset.mail, token: code }).then(function (b) { var s = keep(b); return afterSignIn(s); })
      .catch(function () { lview('code', 'Код не підійшов або застарів. Спробуйте ще раз або надішліть новий.'); });
  }
  function afterSignIn(s) {
    return me(s).then(function (u) {
      if (!u || !u.enabled) { lview('denied', 'Для пошти <b>' + esc(u && u.email) + '</b> доступ до платформи не відкрито. Увійдіть із робочою поштою або зверніться до Ігоря.'); return; }
      window.TABLO_USER = u; if (lbox) lbox.style.display = 'none';
      try { window.dispatchEvent(new Event('tablo-user')); } catch (e) {}
      start0();
    });
  }
  function logout() {
    var s = sGet(); sSet(null); window.TABLO_USER = null;
    if (s && s.access_token) aPost('/auth/v1/logout', {}, s.access_token).catch(function () {});
    if (LOGIN_ON) { lview('mail'); } else location.reload();
  }
  window.__tabloAuth = { logout: logout, on: function () { return LOGIN_ON; } };

  function start0() { load(saved() || ''); }
  function start() {
    if (!LOGIN_ON) { start0(); return; }
    lview('busy', 'Завантаження…');
    fresh().then(function (s) { if (!s) { lview('mail'); return; } return afterSignIn(s); })
      .catch(function () { lview('mail', 'Немає зв’язку з базою. Перевірте інтернет і спробуйте ще раз.'); });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
