/* Заміна data.js для перевірок: усі цифри й назви вигадані, жодного звернення до бази. */
window.LUMPURINI_DATA = window.__FIX.data; window.LUMPURINI_SOURCE = 'check';
window.TABLO_USER = { email: 'test@example.com', full_name: 'Тест', admin: true, actions: ['newfin'] };
window.__calcRpc = function () { return Promise.resolve({ batches: [], rows: [] }); };
window.__tabloAuth = { logout: function () {}, on: function () { return true; } };
Object.keys(window.__FIX.calls).forEach(function (k) {
  var p = k.split('.'), o = window; if (p.length > 1) o = window[p[0]] = window[p[0]] || {};
  o[p[p.length - 1]] = function () { return Promise.resolve(JSON.parse(JSON.stringify(window.__FIX.calls[k]))); };
});
window.__tabloFeedback = { list: function () { return Promise.resolve({ rows: [] }); }, create: function () { return Promise.resolve({ id: 1 }); }, createBatch: function () { return Promise.resolve({ ok: true }); }, reply: function () { return Promise.resolve({}); }, file: function () { return Promise.resolve({}); } };
