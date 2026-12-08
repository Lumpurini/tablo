// Табло продажів Lumpurini: завантаження живих даних із бази.
// Цифри беруться лише з бази. Якщо база не відповіла, сторінка показує повідомлення, а не приклад.
// Якщо база просить пароль, сторінка питає його й передає в базу.
// У цьому файлі немає ні цифр, ні пароля. Ключ нижче — відкритий (publishable), сам по собі доступу до даних не дає.
(function () {
  if (window.__tabloLoader) return;
  window.__tabloLoader = true;
  var API = 'https://uenhibrpjssbbewbwdoy.supabase.co/rest/v1/rpc/tablo_data';
  var KEY = 'sb_publishable_9I_7JlSOJ67bfE-HgQh5yg_3px6bAft';
  var STORE = 'lumpurini_tablo_password';
  var API_CRE = 'https://uenhibrpjssbbewbwdoy.supabase.co/rest/v1/rpc/tablo_creatives';
  var lastPw = '';

  // Розділ «Креативи»: окрема функція бази. Без дат база сама бере останні 7 днів по вчора.
  // Розділ «Запаси»: окрема функція бази.
  window.__tabloStock = function () {
    return fetch('https://uenhibrpjssbbewbwdoy.supabase.co/rest/v1/rpc/tablo_stock', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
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
    return fetch('https://uenhibrpjssbbewbwdoy.supabase.co/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(b)
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (body) {
        if (res.ok) return body;
        throw new Error((body && body.message) || ('база відповіла ' + res.status));
      });
    });
  };

  // Агент-аналізатор запасів (тестова версія): серверна функція stock-agent. Код тесту вводить людина, у коді сторінки його немає.
  var AGENT_URL = 'https://uenhibrpjssbbewbwdoy.supabase.co/functions/v1/stock-agent';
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
    return fetch('https://uenhibrpjssbbewbwdoy.supabase.co/rest/v1/rpc/tablo_funnel', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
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
    return fetch('https://uenhibrpjssbbewbwdoy.supabase.co/rest/v1/rpc/tablo_cost', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_password: lastPw })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.items) return body;
        throw new Error('cost');
      });
    });
  };

  window.__tabloSocial = function (from, to) {
    return fetch('https://uenhibrpjssbbewbwdoy.supabase.co/rest/v1/rpc/tablo_social', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_password: lastPw, p_from: from || null, p_to: to || null })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.meta) return body;
        throw new Error('social');
      });
    });
  };

  window.__tabloCreatives = function (from, to) {
    return fetch(API_CRE, {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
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
        '<div style="font-size:20px;font-weight:700">Lumpurini</div>' +
        '<div style="font-size:14px;color:#9aa1b5;margin:2px 0 18px">Табло показників</div>' +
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

  function load(password) {
    busy();
    fetch(API, {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_password: password })
    }).then(function (res) {
      return res.json().then(function (body) { return { ok: res.ok, body: body }; });
    }).then(function (r) {
      if (r.ok && r.body && r.body.meta) {
        save(password);
        lastPw = password;
        window.LUMPURINI_SOURCE = 'db';
        window.LUMPURINI_DATA = r.body;
        hide();
        try { window.dispatchEvent(new Event('tablo-data')); } catch (e) {}
      } else if (r.body && r.body.code === '28P01') {
        save(null);
        overlay(password ? 'Невірний пароль.' : '');
      } else {
        overlay('Не вдалося отримати дані. Спробуйте ще раз за хвилину.');
      }
    }).catch(function () {
      overlay('Немає зв’язку з базою. Перевірте інтернет і спробуйте ще раз.');
    });
  }

  // Спершу пробуємо без вікна входу: якщо табло відкрите (режим тестування) або пароль уже збережено,
  // цифри з'являться одразу. Вікно входу показуємо лише тоді, коли база просить пароль.
  function start() {
    load(saved() || '');
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
