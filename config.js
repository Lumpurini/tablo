/* НАЛАШТУВАННЯ ТАБЛО. Єдиний файл, який заповнює компанія, що ставить собі Табло. Код сторінки правити не треба. */
window.CFG = {
  company: 'Lumpurini',                       // назва компанії
  title: 'Scrooge McDuck · Платформа заробітку грошей',
  brand: { word: 'Scrooge', word2: 'McDuck', logo: 'scrooge.png' },
  // база: адреса й відкритий ключ (не секрет, доступ дає лише вхід людини)
  base: 'https://uenhibrpjssbbewbwdoy.supabase.co',
  key: 'sb_publishable_9I_7JlSOJ67bfE-HgQh5yg_3px6bAft',
  currency: { sign: 'zł', code: 'PLN' },      // валюта обліку
  currency2: { sign: '€', code: 'EUR' },      // друга валюта перемикача
  tz: 'Europe/Warsaw',                        // пояс даних
  home: { code: 'PL', nom: 'Польща', gen: 'Польщі', ins: 'Польщею', acc: 'Польщу' }, // свій ринок
  ops: 'BaseLinker',                          // система замовлень, куди йдуть ціни
  site: 'lumpurini.com',                      // свій сайт
  family: 'Lumpurini Family',                 // клуб покупців, як він зветься в даних
  who: { owner: 'Ігор', ask: 'Ігоря', access: 'дають Ігор і Тетяна Чубар' }, // до кого звертатися
  // канали: key = назва в даних; type: site (свій сайт), market (майданчик), direct (повідомлення), other; main = у головному списку
  shop: 'Інтернет-магазин',                   // який канал є своїм сайтом
  channels: [
    { key: 'Allegro', type: 'market', color: 'var(--c-allegro)', main: 1 },
    { key: 'Інтернет-магазин', short: 'Shopify', type: 'site', color: 'var(--c-site)', main: 1, also: ['Магазин Shopify', 'Shopify', 'Сайт', 'lumpurini.com'] },
    { key: 'Amazon', type: 'market', color: 'var(--c-amazon)', main: 1, also: ['Amazon DE', 'Amazon.de'] },
    { key: 'TikTok Shop', type: 'other', color: 'var(--c-ttshop)', main: 1 },
    { key: 'Instagram Direct', type: 'direct', color: 'var(--c-igd)', main: 1 },
    { key: 'TikTok Direct', type: 'direct', color: 'var(--c-ttd)', main: 1 },
    { key: 'Kaufland', type: 'market', color: '#b5484f' }, { key: 'eMAG', type: 'market', color: '#8a8f2a' }, { key: 'Empik', type: 'market', color: '#2e9a6e' },
    { key: 'Temu', type: 'market', color: '#1f5f4a' }, { key: 'Etsy', type: 'market', color: '#8a5a3c' }, { key: 'Інше', type: 'other', color: '#a89b8f' }
  ],
  adSources: ['Meta', 'TikTok', 'Пошук', 'AI-помічники'], // платні джерела реклами
  businesses: [],                             // кілька бізнесів: [{ key, name, hide: [розділи], channels: [канали] }]; порожньо = один
  hide: [],                                   // вимкнені розділи, наприклад ['europe', 'thr']
  groups: [],                                 // власні пункти меню: [{ key, title, first: розділ, що відкривається }]
  extra: []                                   // власні розділи компанії: [{ key, title, group, page: function () { return html } }]
};
window.CUR = CFG.currency.sign;
document.title = CFG.title;
