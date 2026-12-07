(function () {
  'use strict';
if (typeof Element !== 'undefined' && !Element.prototype.closest) {  Element.prototype.closest = function (s) {    var el = this;    while (el && el.nodeType === 1) { if (el.matches ? el.matches(s) : (el.msMatchesSelector ? el.msMatchesSelector(s) : false)) return el; el = el.parentElement || el.parentNode; }    return null;  };}if (typeof window !== 'undefined' && !window.requestAnimationFrame) {  window.requestAnimationFrame = window.webkitRequestAnimationFrame || function (cb) { return setTimeout(cb, 16); };}


  if (window.plugin_modern_ui_ready) return;
  window.plugin_modern_ui_ready = true;

  var CORE_SETTINGS = {
    interface: 1, player: 1, parser: 1, server: 1, tmdb: 1,
    plugins: 1, extensions: 1, account: 1, sync: 1, cloud: 1,
    parental_control: 1, more: 1, about: 1,
    modern_ui: 1, modern_ui_plugins: 1
  };

  var PLUGIN_GROUPS = [
    { id: 'tv', title: '📺 Телевидение и IPTV', rx: /iptv|tv|тв|эфир|канал|guide|телегид/i },
    { id: 'vod', title: '🎬 Онлайн-кинотеатры и Балансеры', rx: /online|онлайн|rezka|filmix|kinopub|bazon|alloha|kodik|videocdn|collaps|hdvb|balancer|балансер|kinobase|seasonvar/i },
    { id: 'torrent', title: '🧲 Торренты и Парсеры', rx: /torrent|торрент|torrserver|jackett|parser|парсер|rutracker|rutor|kinozal/i },
    { id: 'ui', title: '🎨 Интерфейс, Рейтинги и Подборки', rx: /ui|theme|тема|интерфейс|rating|рейтинг|kp|imdb|card|карточ|подбор|porborki|multi_menu|tweak|row|menu|меню|logo|лого/i },
    { id: 'other', title: '⚙️ Прочие плагины', rx: /.*/ }
  ];

  function isTV() {
    try {
      if (Lampa.Platform) {
        if (typeof Lampa.Platform.screen === 'function' && Lampa.Platform.screen() === 'tv') return true;
        if (typeof Lampa.Platform.is === 'function' && Lampa.Platform.is('tv')) return true;
      }
    } catch (e) {}
    return /Tizen|Web0S|WebOS|SMART-TV|SmartTV|Android ?TV|Apple ?TV|CrKey|HbbTV|NETTV|VESTEL/i.test(navigator.userAgent || '');
  }

  function getField(key, def) {
    try {
      if (Lampa.Storage && typeof Lampa.Storage.field === 'function') {
        var f = Lampa.Storage.field(key, def);
        if (f !== undefined) return f;
      }
      var v = Lampa.Storage.get(key, def);
      return v === undefined ? def : v;
    } catch (e) { return def; }
  }

  function setField(key, val) {
    try { Lampa.Storage.set(key, val); } catch (e) {}
  }

  function colorizeVotes(root) {
    
    var scope = (root && root !== document) ? root : (document.querySelector('.activity--active') || document);
    var nodes = scope.querySelectorAll('.card__vote');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var rawTxt = (el.textContent || '').trim();
      if (el._muiVoteTxt === rawTxt) continue;
      el._muiVoteTxt = rawTxt;
      el.classList.remove('mui-vote-high', 'mui-vote-mid', 'mui-vote-low');
      var num = parseFloat(rawTxt.replace(',', '.'));
      if (!isNaN(num) && num > 0) {
        if (num >= 7.0) el.classList.add('mui-vote-high');
        else if (num >= 5.5) el.classList.add('mui-vote-mid');
        else el.classList.add('mui-vote-low');
      }
    }
  }

  function applyTweaks() {
    if (!document.body) return;
    document.body.classList.toggle('mui-color-votes', !!getField('modern_ui_color_votes', true));
    document.body.classList.toggle('mui-color-buttons', !!getField('modern_ui_color_buttons', true));
    document.body.classList.toggle('mui-hide-trailers', !!getField('modern_ui_hide_trailers', false));
    document.body.classList.toggle('mui-hide-ss-clock', !!getField('modern_ui_hide_ss_clock', false));

    var reloadBtn = document.getElementById('mui-reload-btn');
    if (reloadBtn) reloadBtn.style.display = getField('modern_ui_reload_btn', true) ? '' : 'none';
    var backBtn = document.getElementById('mui-back-btn');
    if (backBtn) {
      var bMode = getField('modern_ui_back_btn', 'auto');
      var hasNavBar = !!document.querySelector('.navigation-bar');
      var inOverlay = document.body.classList.contains('settings--open') || document.body.classList.contains('selectbox--open') || document.body.classList.contains('modal--open'); var showBack = bMode === true || bMode === 'on' || (bMode === 'auto' && (!hasNavBar || inOverlay) && !isTV() && window.innerWidth <= 1180 && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
      backBtn.style.display = showBack ? 'flex' : 'none';
    }

    var tbEl = document.getElementById('mui-top-btn');
    if (tbEl && document.querySelector('.player')) tbEl.classList.remove('visible');
    if (getField('keyboard_default_lang', '') !== 'ru') setField('keyboard_default_lang', 'ru');
  }

  function applyTheme() {
    if (!document.body) return;
    var mode = getField('modern_ui_mode', 'lite');
    var accent = getField('modern_ui_accent', 'ice');
    var ae = document.activeElement;
    var isTyping = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA');
    var isLand = isTyping ? document.body.classList.contains('mui-landscape') : (window.matchMedia ? window.matchMedia('(orientation: landscape)').matches : (window.innerWidth > window.innerHeight));
    document.body.classList.remove('mui-mode-lite', 'mui-mode-pro', 'mui-accent-ice', 'mui-accent-gold', 'mui-accent-emerald', 'mui-accent-rose');
    document.body.classList.add('mui-mode-' + mode);
    document.body.classList.add('mui-accent-' + accent);
    var tv = isTV();
    var hasTouch = ('ontouchstart' in window || navigator.maxTouchPoints > 0);
    var mob = !tv && (window.innerWidth < 768 || (hasTouch && window.innerWidth <= 960));
    var tab = !tv && !mob && window.innerWidth <= 1180 && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
    document.body.classList.toggle('mui-tv', tv);
    document.body.classList.toggle('mui-mobile', mob);
    document.body.classList.toggle('mui-tablet', tab);
    document.body.classList.toggle('mui-desktop', !tv && !mob && !tab);
    document.body.classList.toggle('mui-portrait', !isLand);
    document.body.classList.toggle('mui-landscape', isLand);
    colorizeVotes();
    applyTweaks();
  }

  function collectGroupedPlugins() {
    var raw = [];
    try {
      var all = (Lampa.SettingsApi && typeof Lampa.SettingsApi.allComponents === 'function')
        ? Lampa.SettingsApi.allComponents()
        : (Lampa.SettingsApi && Lampa.SettingsApi.components ? Lampa.SettingsApi.components : {});
      if (Array.isArray(all)) {
        for (var i = 0; i < all.length; i++) {
          if (all[i] && all[i].component && !CORE_SETTINGS[all[i].component]) raw.push(all[i]);
        }
      } else if (all && typeof all === 'object') {
        for (var k in all) {
          if (Object.prototype.hasOwnProperty.call(all, k) && !CORE_SETTINGS[k]) {
            raw.push({ component: k, name: (all[k] && all[k].name) || k });
          }
        }
      }
    } catch (e) {}

    var map = {};
    for (var g = 0; g < PLUGIN_GROUPS.length; g++) map[PLUGIN_GROUPS[g].id] = [];
    for (var j = 0; j < raw.length; j++) {
      var p = raw[j];
      var text = (p.component || '') + ' ' + (p.name || '');
      for (var r = 0; r < PLUGIN_GROUPS.length; r++) {
        if (PLUGIN_GROUPS[r].rx.test(text)) {
          map[PLUGIN_GROUPS[r].id].push(p);
          break;
        }
      }
    }
    return map;
  }

  function openPluginsFolder(backTo) {
    var grouped = collectGroupedPlugins();
    var folders = [];
    for (var i = 0; i < PLUGIN_GROUPS.length; i++) {
      var grp = PLUGIN_GROUPS[i];
      var list = grouped[grp.id];
      if (list && list.length) {
        folders.push({
          title: grp.title,
          subtitle: 'Плагинов в папке: ' + list.length,
          list: list
        });
      }
    }
    if (!folders.length) {
      if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Сторонних плагинов с настройками не найдено');
      return;
    }
    Lampa.Select.show({
      title: 'Папки плагинов',
      items: folders,
      onSelect: function (folder) {
        var subItems = folder.list.map(function (p) {
          return { title: p.name || p.component, subtitle: 'Открыть настройки', component: p.component };
        });
        Lampa.Select.show({
          title: folder.title,
          items: subItems,
          onSelect: function (sel) {
            Lampa.Settings.create(sel.component);
          },
          onBack: function () { openPluginsFolder(backTo); }
        });
      },
      onBack: function () {
        if (backTo) Lampa.Settings.create(backTo);
        else { Lampa.Controller.toggle('menu'); var mb = document.querySelector('.mui-plugins-menu-btn'); if (mb && Lampa.Controller.collectionFocus) Lampa.Controller.collectionFocus(mb, document.querySelector('.menu')); }
      }
    });
  }
  function copyText(str) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(str);
      else {
        var ta = document.createElement('textarea'); ta.value = str; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      }
      if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Скопировано в буфер обмена');
    } catch (e) {}
  }

  function openPluginLinksManager(onReturn) {
    var list = [];
    try {
      var raw = Lampa.Storage.get('plugins', '[]');
      list = Array.isArray(raw) ? raw : (typeof raw === 'string' ? JSON.parse(raw) : []);
    } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    var items = [{ title: '➕ Добавить новый плагин по ссылке', subtitle: 'Вставить URL (.js файла)', act: 'add' }];
    for (var i = 0; i < list.length; i++) {
      var pl = list[i], u = typeof pl === 'string' ? pl : (pl && pl.url ? pl.url : '');
      var active = typeof pl === 'object' ? (pl.status !== 0 && pl.status !== false) : true;
      var rawFn = u.split('/').pop().split('?')[0] || ('Плагин #' + (i + 1)); var fname = rawFn.replace(/\.js$/i, '').replace(/[_-]+v?\d+(\.\d+)*/gi, '').replace(/[_-]+/g, ' ').trim() || rawFn;
      if (typeof pl === 'object' && pl.name) fname = pl.name + ' (' + fname + ')';
      items.push({ title: (active ? '✅ ' : '🚫 ') + fname, subtitle: u || 'Нет ссылки', idx: i, url: u, name: (typeof pl === 'object' && pl.name) ? pl.name : '', active: active });
    }
    if (list.length) items.push({ title: '📤 Экспорт всех ссылок (копировать список)', subtitle: 'Скопировать все URL плагинов в буфер', act: 'export' });
    items.push({ title: '📥 Импорт ссылок (вставить списком)', subtitle: 'Добавить сразу несколько URL без дублей', act: 'import' });
    items.push({ title: '🔄 Перезагрузить Lampa сейчас', subtitle: 'Применить изменения плагинов', act: 'reload' });
    Lampa.Select.show({
      title: 'Ссылки установленных плагинов (' + list.length + ')', items: items,
      onSelect: function (sel) {
        if (sel.act === 'add') {
          Lampa.Input.edit({ title: 'Введите URL плагина', value: 'https://', free: true, nosave: true }, function (val) {
            if (val && val.trim().length > 8) { list.push({ url: val.trim(), status: 1 }); setField('plugins', list); if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Плагин добавлен'); }
            openPluginLinksManager(onReturn);
          }); return;
        }
        if (sel.act === 'export') {
          var urls = [];
          for (var j = 0; j < list.length; j++) { var iu = typeof list[j] === 'string' ? list[j] : (list[j] && list[j].url ? list[j].url : ''); if (iu) urls.push(iu); }
          copyText(urls.join(String.fromCharCode(10))); openPluginLinksManager(onReturn); return;
        }
        if (sel.act === 'import') {
          Lampa.Input.edit({ title: 'Вставьте ссылки (через пробел или новую строку)', value: '', free: true, nosave: true }, function (txt) {
            if (txt) {
              var found = txt.match(/https?:\/\/[^\s,;]+/g) || [], added = 0;
              for (var k = 0; k < found.length; k++) {
                var exists = list.some(function (x) { return (typeof x === 'string' ? x : x.url) === found[k]; });
                if (!exists) { list.push({ url: found[k], status: 1 }); added++; }
              }
              if (added) setField('plugins', list);
              if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Добавлено новых плагинов: ' + added);
            }
            openPluginLinksManager(onReturn);
          }); return;
        }
        if (sel.act === 'reload') { location.reload(); return; }
        var actions = [
          { title: '📋 Копировать ссылку', act: 'copy' }, { title: '✏️ Изменить ссылку (URL)', act: 'edit' },
          { title: '📝 Задать название плагина', act: 'rename' }, { title: sel.active ? '🚫 Выключить плагин' : '✅ Включить плагин', act: 'toggle' }
        ];
        if (sel.idx > 0) actions.push({ title: '⬆️ Переместить выше', act: 'up' });
        if (sel.idx < list.length - 1) actions.push({ title: '⬇️ Переместить ниже', act: 'down' });
        actions.push({ title: '🗑 Удалить плагин', act: 'del' });
        Lampa.Select.show({
          title: sel.title, items: actions,
          onSelect: function (a) {
            if (typeof list[sel.idx] === 'string') list[sel.idx] = { url: list[sel.idx], status: 1 };
            if (a.act === 'copy') { copyText(sel.url); openPluginLinksManager(onReturn); }
            else if (a.act === 'edit') { Lampa.Input.edit({ title: 'Редактировать ссылку', value: sel.url, free: true, nosave: true }, function (nu) { if (nu && nu.trim()) { list[sel.idx].url = nu.trim(); setField('plugins', list); if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Ссылка обновлена'); } openPluginLinksManager(onReturn); }); }
            else if (a.act === 'rename') { Lampa.Input.edit({ title: 'Название плагина', value: sel.name, free: true, nosave: true }, function (nn) { list[sel.idx].name = (nn || '').trim(); setField('plugins', list); if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Название сохранено'); openPluginLinksManager(onReturn); }); }
            else if (a.act === 'toggle') { list[sel.idx].status = sel.active ? 0 : 1; setField('plugins', list); if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(sel.active ? 'Плагин выключен' : 'Плагин включён'); openPluginLinksManager(onReturn); }
            else if (a.act === 'up' && sel.idx > 0) { var tu = list[sel.idx - 1]; list[sel.idx - 1] = list[sel.idx]; list[sel.idx] = tu; setField('plugins', list); openPluginLinksManager(onReturn); }
            else if (a.act === 'down' && sel.idx < list.length - 1) { var td = list[sel.idx + 1]; list[sel.idx + 1] = list[sel.idx]; list[sel.idx] = td; setField('plugins', list); openPluginLinksManager(onReturn); }
            else if (a.act === 'del') { list.splice(sel.idx, 1); setField('plugins', list); if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Плагин удалён'); openPluginLinksManager(onReturn); }
          },
          onBack: function () { openPluginLinksManager(onReturn); }
        });
      },
      onBack: function () { if (typeof onReturn === 'function') onReturn(); else Lampa.Settings.create('modern_ui_plugins'); }
    });
  }

  function searchRutubeTrailer(movie) {
    var title = (movie && (movie.title || movie.name || movie.original_title || movie.original_name)) || '';
    var q = encodeURIComponent((title + ' трейлер').trim());
    var apiUrl = 'https://' + 'rutube.ru' + '/api/search/video/?query=' + q + '&format=json';
    var webSearchUrl = 'https://' + 'rutube.ru' + '/search/?query=' + q;
    if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Поиск трейлера на RuTube...');

    function openRtFrame(srcUrl) {
      var prevCtrl = (Lampa.Controller && Lampa.Controller.enabled) ? Lampa.Controller.enabled().name : 'content';
      var iframe = $('<div style="position:fixed;top:0;left:0;right:0;bottom:0;z-index:999;background:#000"><iframe src="' + srcUrl + '" style="width:100%;height:100%;border:0" allow="autoplay; fullscreen" allowfullscreen></iframe><div id="mui-rt-close" class="selector" style="position:fixed;top:1em;right:1em;z-index:1000;padding:0.6em 1.1em;background:rgba(255,255,255,0.9);color:#000;border-radius:0.7em;font-weight:700;cursor:pointer">✕ Закрыть</div></div>');
      function onRtKey(ev) {
        if (ev.keyCode === 27 || ev.keyCode === 8 || ev.keyCode === 461 || ev.keyCode === 10009) {
          ev.preventDefault(); ev.stopPropagation(); closeRt();
        }
      }
      function closeRt() {
        window.removeEventListener('keydown', onRtKey, true);
        iframe.remove();
        if (Lampa.Controller) {
          Lampa.Controller.toggle(prevCtrl);
          var trFocus = document.querySelector('.full-start .view--trailer, .full-start-new .view--trailer');
          if (trFocus && Lampa.Controller.collectionFocus) Lampa.Controller.collectionFocus(trFocus, document);
        }
      }
      window.addEventListener('keydown', onRtKey, true);
      iframe.find('#mui-rt-close').on('click hover:enter', closeRt);
      $(document.body).append(iframe);
      if (Lampa.Controller) {
        Lampa.Controller.add('mui_rutube', {
          toggle: function () { Lampa.Controller.collectionSet(iframe); Lampa.Controller.collectionFocus(iframe.find('#mui-rt-close')[0], iframe); },
          back: closeRt
        });
        Lampa.Controller.toggle('mui_rutube');
      }
    }

    function handleData(raw) {
      var res = (typeof raw === 'string') ? JSON.parse(raw || '{}') : (raw || {});
      if (res && typeof res.contents === 'string') res = JSON.parse(res.contents || '{}');
      var list = (res && res.results) ? res.results.slice(0, 10) : [];
      if (!list.length) return false;
      var items = list.map(function (v) {
        return { title: v.title || 'Трейлер', subtitle: 'RuTube • ' + (v.duration ? Math.round(v.duration / 60) + ' мин' : 'видео'), embed: (v.embed_url || ('https://' + 'rutube.ru' + '/play/embed/' + v.id)) + '?autoplay=1' };
      });
      Lampa.Select.show({
        title: 'Трейлеры RuTube: ' + title, items: items,
        onSelect: function (sel) { openRtFrame(sel.embed); },
        onBack: function () { Lampa.Controller.toggle('content'); }
      });
      return true;
    }

    var urls = [
      apiUrl,
      'https://codetabs.com' + '/v1/proxy?quest=' + encodeURIComponent(apiUrl),
      'https://' + 'thingproxy.freeboard.io' + '/fetch/' + apiUrl,
      'https://' + 'api.allorigins.win' + '/get?url=' + encodeURIComponent(apiUrl)
    ];

    function tryNext(idx) {
      if (idx >= urls.length) {
        if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Открываем поиск трейлера на RuTube...');
        try { window.open(webSearchUrl, '_blank'); } catch (e) { location.href = webSearchUrl; }
        return;
      }
      var x = new XMLHttpRequest();
      x.open('GET', urls[idx], true);
      x.timeout = 4500;
      x.onload = function () {
        try { if (!handleData(x.responseText)) tryNext(idx + 1); }
        catch (e) { tryNext(idx + 1); }
      };
      x.onerror = x.ontimeout = function () { tryNext(idx + 1); };
      x.send();
    }

    if (Lampa.Reguest) {
      var net = new Lampa.Reguest();
      net.timeout(4500);
      net.native(apiUrl, function (data) {
        try { if (!handleData(data)) tryNext(1); } catch (e) { tryNext(1); }
      }, function () { tryNext(0); }, false, { dataType: 'text' });
    } else {
      tryNext(0);
    }
  }

  function initSettings() {
    if (!Lampa.SettingsApi) return;

    Lampa.SettingsApi.addComponent({
      component: 'modern_ui',
      icon: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
      name: 'Современный интерфейс'
    });

    Lampa.SettingsApi.addParam({ component: 'modern_ui', param: { type: 'title' }, field: { name: 'Внешний вид и тема' } });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: {
        name: 'modern_ui_mode',
        type: 'select',
        values: {
          lite: 'Простой (по умолчанию — для слабых ТВ)',
          pro: 'Премиум (Apple TV+ / Кинопоиск / Netflix)'
        },
        'default': 'lite'
      },
      field: { name: 'Стиль интерфейса', description: 'Простой работает везде; Премиум добавляет стекло и объем' },
      onChange: applyTheme
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: {
        name: 'modern_ui_accent',
        type: 'select',
        values: {
          ice: 'Apple TV+ (Ледяной синий)',
          gold: 'Кинопоиск (Золотой)',
          emerald: 'Изумрудный',
          rose: 'Netflix (Рубиновый)'
        },
        'default': 'ice'
      },
      field: { name: 'Цветовой акцент' },
      onChange: applyTheme
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_color_votes', type: 'trigger', 'default': true },
      field: { name: 'Цветные бейджи рейтингов (KP / IMDb)' },
      onChange: applyTheme
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_color_buttons', type: 'trigger', 'default': true },
      field: { name: 'Цветные кнопки на экране фильма (Смотреть / Торренты)' },
      onChange: applyTheme
    });

    Lampa.SettingsApi.addParam({ component: 'modern_ui', param: { type: 'title' }, field: { name: 'Плеер и полезные функции' } });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_player_clock', type: 'trigger', 'default': false },
      field: { name: 'Часы во встроенном плеере' }
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: {
        name: 'modern_ui_clock_pos',
        type: 'select',
        values: {
          tr: 'Справа сверху',
          tl: 'Слева сверху',
          tc: 'По центру сверху',
          br: 'Справа снизу',
          bl: 'Слева снизу'
        },
        'default': 'tr'
      },
      field: { name: 'Положение часов в плеере' }
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_reload_btn', type: 'trigger', 'default': true },
      field: { name: 'Кнопка перезагрузки в шапке' },
      onChange: applyTweaks
    });
    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_back_btn', type: 'select', values: { auto: 'Авто (на телефонах и планшетах)', on: 'Всегда включена', off: 'Выключена' }, 'default': 'auto' },
      field: { name: 'Кнопка «Назад» у правого края экрана', description: 'На ТВ с пультом автоматически скрывается' },
      onChange: applyTweaks
    });

    Lampa.SettingsApi.addParam({ component: 'modern_ui', param: { type: 'title' }, field: { name: 'Меню, Главная и Папки плагинов' } });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_trailer_source', type: 'select', values: { ask: 'Спрашивать (RuTube или YouTube)', rutube: 'Всегда RuTube (без VPN)', 'default': 'Всегда YouTube (штатный)' }, 'default': 'ask' },
      field: { name: 'Источник трейлеров для фильмов' }
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_hide_trailers', type: 'trigger', 'default': false },
      field: { name: 'Скрыть ленту трейлеров на главной' },
      onChange: applyTweaks
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_hide_ss_clock', type: 'trigger', 'default': false },
      field: { name: 'Скрыть часы на заставке (защита OLED)' },
      onChange: applyTweaks
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { name: 'modern_ui_hide_dups', type: 'trigger', 'default': true },
      field: { name: 'Скрывать плагины из общего списка настроек', description: 'Собирает их в единую папку «Настройки плагинов»' }
    });

    Lampa.SettingsApi.addParam({
      component: 'modern_ui',
      param: { type: 'button' },
      field: { name: 'Сбросить настройки интерфейса по умолчанию' },
      onChange: function () {
        setField('modern_ui_mode', 'lite');
        setField('modern_ui_accent', 'ice');
        setField('modern_ui_color_votes', true);
        setField('modern_ui_color_buttons', true);
        setField('modern_ui_player_clock', false);
        setField('modern_ui_reload_btn', true);
        setField('modern_ui_hide_trailers', false);
        setField('modern_ui_hide_ss_clock', false);
        setField('modern_ui_hide_dups', true);
        setField('modern_ui_clock_pos', 'tr');
        setField('modern_ui_back_btn', 'auto');
        setField('modern_ui_trailer_source', 'ask');
        applyTheme();
        if (Lampa.Settings && typeof Lampa.Settings.update === 'function') Lampa.Settings.update();
        if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Настройки интерфейса сброшены');
      }
    });

    Lampa.SettingsApi.addComponent({
      component: 'modern_ui_plugins',
      icon: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
      name: 'Настройки плагинов'
    });

    Lampa.Settings.listener.follow('open', function (e) {
      if (e.name === 'main') {
        var hideDups = !!getField('modern_ui_hide_dups', true);
        var gCheck = collectGroupedPlugins();
        var hasAnyPlg = false;
        for (var gk in gCheck) { if (gCheck[gk] && gCheck[gk].length) { hasAnyPlg = true; break; } }
        var root = e.body.find('.scroll__body > div');
        if (root && root.length) {
          root.find('.settings-folder, .settings-param').each(function () {
            var comp = this.getAttribute('data-component');
            if (comp && !CORE_SETTINGS[comp]) this.style.display = (hideDups && hasAnyPlg) ? 'none' : '';
          });
        }
      }
      if (e.name === 'modern_ui_plugins') {
        var body = e.body.find('.scroll__body > div');
        if (!body || !body.length) return;
        body.empty();
        body.append('<div class="settings-param-title"><span>🔗 Пиратские плагины и ссылки</span></div>');
        var linkMgrRow = $('<div class="settings-param selector" data-type="button"><div class="settings-param__name">Управление ссылками плагинов</div><div class="settings-param__descr">Копировать, изменять URL, включать, удалять и экспортировать</div></div>');
        linkMgrRow.on('hover:enter', function () { openPluginLinksManager(function () { Lampa.Settings.create('modern_ui_plugins'); }); });
        body.append(linkMgrRow);
        var grouped = collectGroupedPlugins();
        var hasAny = false;
        PLUGIN_GROUPS.forEach(function (grp) {
          var list = grouped[grp.id];
          if (!list || !list.length) return;
          hasAny = true;
          body.append('<div class="settings-param-title"><span>' + grp.title + '</span></div>');
          list.forEach(function (p) {
            var row = $('<div class="settings-param selector" data-type="button"><div class="settings-param__name">' + (p.name || p.component) + '</div><div class="settings-param__descr">Открыть настройки плагина</div></div>');
            row.on('hover:enter', function () { Lampa.Settings.create(p.component, { onBack: function () { Lampa.Settings.create('modern_ui_plugins'); } }); });
            body.append(row);
          });
        });
        if (!hasAny) body.append('<div class="settings-param"><div class="settings-param__name">Сторонних плагинов с настройками не найдено</div></div>');
      }
    });
  }
  function injectStyles() {
    if (document.getElementById('modern-ui-styles')) return;
    var css = [
      ':root{--mui-accent:#38bdf8;--mui-accent-glow:rgba(56,189,248,0.45)}',
      'body.mui-accent-gold{--mui-accent:#ff6b00;--mui-accent-glow:rgba(255,107,0,0.45)}',
      'body.mui-accent-emerald{--mui-accent:#10b981;--mui-accent-glow:rgba(16,185,129,0.45)}',
      'body.mui-accent-rose{--mui-accent:#e50914;--mui-accent-glow:rgba(229,9,20,0.45)}',
      '.card__view,.card__img{border-radius:0.9em !important}',
      '.card__vote{border-radius:0.5em !important;font-weight:800 !important;padding:0.22em 0.55em !important}',
      'body.mui-color-votes .card__vote.mui-vote-high{background:#22c55e !important;color:#052e16 !important}',
      'body.mui-color-votes .card__vote.mui-vote-mid{background:rgba(30,41,59,0.88) !important;color:#f8fafc !important}',
      'body.mui-color-votes .card__vote.mui-vote-low{background:rgba(239,68,68,0.85) !important;color:#ffffff !important}',
      '.full-start__button,.simple-button{border-radius:0.85em !important;font-weight:600 !important}',
      '.menu__item{border-radius:0.8em !important;margin:0.18em 0.5em !important}',
      '.settings-param,.selectbox-item,.torrent-item{border-radius:0.8em !important}',
      'body.mui-color-buttons .view--online svg,body.mui-color-buttons .view--onlines_v1 svg,body.mui-color-buttons .open--menu svg{color:#38bdf8 !important}',
      'body.mui-color-buttons .view--torrent svg{color:#22c55e !important}',
      'body.mui-color-buttons .view--trailer svg,.button--trailer svg{color:#f43f5e !important}',
      'body.mui-hide-trailers .items-line--type-trailer{display:none !important}',
      'body.mui-hide-trailers .items-line:has(.card--trailer){display:none !important}',
      'body.mui-hide-ss-clock .screensaver__datetime{display:none !important}',
      '#mui-player-clock{position:fixed;z-index:51;font-size:1.45em;font-weight:600;padding:0.25em 0.65em;border-radius:0.5em;background:rgba(0,0,0,0.45);color:#fff;pointer-events:none;transition:opacity 0.25s ease}',
      '#mui-player-clock.is-hidden{opacity:0}',
      '#mui-back-btn{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:105;width:2.6em;height:5.2em;border-radius:1.2em 0 0 1.2em;background:rgba(255,255,255,0.88);color:#000;display:none;align-items:center;justify-content:center;box-shadow:-4px 0 16px rgba(0,0,0,0.35);cursor:pointer}',
      'body.mui-mode-pro #mui-back-btn{background:rgba(15,20,32,0.78);color:#fff;border:1px solid rgba(255,255,255,0.2);border-right:none;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}',
      'body.mui-mode-lite .card.focus .card__view::after,body.mui-mode-lite .card.hover .card__view::after{border-color:#fff !important;border-width:2px !important;border-radius:1em !important}',
      'body.mui-mode-lite .menu__item.focus,body.mui-mode-lite .menu__item.hover,body.mui-mode-lite .full-start__button.focus,body.mui-mode-lite .simple-button.focus,body.mui-mode-lite .torrent-item.focus{background:#fff !important;color:#000 !important}',
      'body.mui-mode-lite .head__action.focus{background:#fff !important;color:#000 !important;border-radius:50% !important}',
      'body.mui-mode-pro{background-color:#07090e !important}',
      'body.mui-mode-pro .background::after{content:"";position:fixed;top:0;left:0;right:0;bottom:0;background:radial-gradient(circle at 75% 20%,rgba(7,9,14,0.2) 0%,rgba(7,9,14,0.94) 85%);pointer-events:none}',
      'body.mui-mode-pro .head{background:linear-gradient(180deg,rgba(7,9,14,0.92) 0%,rgba(7,9,14,0) 100%) !important}',
      'body.mui-mode-pro .head__action{background:rgba(255,255,255,0.08) !important;border:1px solid rgba(255,255,255,0.14) !important;border-radius:50% !important}',
      'body.mui-mode-pro .head__action.focus,body.mui-mode-pro .head__action.hover{background:var(--mui-accent) !important;color:#fff !important;box-shadow:0 0 20px var(--mui-accent-glow) !important}',
      'body.mui-mode-pro .menu{background:rgba(11,14,22,0.72) !important;border-right:1px solid rgba(255,255,255,0.08) !important;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}',
      'body.mui-mode-pro .menu__item.active{background:rgba(255,255,255,0.1) !important;border-left:3px solid var(--mui-accent) !important}',
      'body.mui-mode-pro .menu__item.focus,body.mui-mode-pro .menu__item.hover{background:linear-gradient(135deg,#fff 0%,#e2e8f0 100%) !important;color:#07090e !important}',
      'body.mui-mode-pro .card__view{border:1px solid rgba(255,255,255,0.13) !important;box-shadow:0 10px 26px rgba(0,0,0,0.5) !important;transition:transform 0.25s ease,box-shadow 0.25s ease !important}',
      'body.mui-mode-pro .card.focus .card__view{transform:translateY(-5px) scale(1.035) !important;box-shadow:0 18px 38px rgba(0,0,0,0.7),0 0 0 2px var(--mui-accent),0 0 24px var(--mui-accent-glow) !important}',
      'body.mui-mode-pro .card.focus .card__view::after,body.mui-mode-pro .card.hover .card__view::after{display:none !important}',
      'body.mui-mode-pro .full-start__button,body.mui-mode-pro .simple-button{background:rgba(255,255,255,0.1) !important;border:1px solid rgba(255,255,255,0.18) !important;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}',
      'body.mui-mode-pro .full-start__button.focus,body.mui-mode-pro .simple-button.focus{background:var(--mui-accent) !important;color:#fff !important;border-color:var(--mui-accent) !important;box-shadow:0 12px 28px var(--mui-accent-glow) !important}',
      'body.mui-mode-pro .torrent-item{background:rgba(255,255,255,0.06) !important;border:1px solid rgba(255,255,255,0.08) !important;margin-bottom:0.5em !important}',
      'body.mui-mode-pro .torrent-item.focus{background:linear-gradient(135deg,#fff 0%,#eef2ff 100%) !important;color:#07090e !important}',
      'body.mui-mode-pro .modal__content,body.mui-mode-pro .selectbox__content,body.mui-mode-pro .settings__content,body.mui-mode-pro .player-panel{background:rgba(12,15,24,0.86) !important;border:1px solid rgba(255,255,255,0.12) !important;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}',
      'body.mui-mode-pro .player-panel__line-progress{background:var(--mui-accent) !important}',
      'body.mui-mode-pro .settings-param.focus,body.mui-mode-pro .selectbox-item.focus{background:linear-gradient(135deg,#fff 0%,#e2e8f0 100%) !important;color:#07090e !important}',
      'body.mui-tv.mui-mode-pro .menu,body.mui-tv.mui-mode-pro .full-start__button,body.mui-tv.mui-mode-pro .modal__content,body.mui-tv.mui-mode-pro .selectbox__content,body.mui-tv.mui-mode-pro .settings__content,body.mui-tv.mui-mode-pro .player-panel{-webkit-backdrop-filter:none !important;backdrop-filter:none !important;background-color:rgba(12,15,24,0.96) !important}',
      'body.mui-tv.mui-mode-pro *{transition:none !important}',
      'body.mui-mobile .head__body{padding:0.35em 0.7em !important}','body.mui-mobile .head__actions{gap:0.3em !important}','body.mui-mobile .navigation-bar,body.mui-tablet .navigation-bar{left:0 !important;right:0 !important;bottom:0 !important;width:100% !important;max-width:100% !important;margin:0 !important;border-radius:0 !important;background:rgba(11,14,22,0.96) !important;border-top:1px solid rgba(255,255,255,0.12) !important;box-shadow:0 -6px 24px rgba(0,0,0,0.5) !important;padding:0 env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px) !important;box-sizing:border-box !important}','body.mui-mode-pro.mui-mobile .navigation-bar,body.mui-mode-pro.mui-tablet .navigation-bar{background:rgba(11,14,22,0.82) !important;-webkit-backdrop-filter:blur(18px) !important;backdrop-filter:blur(18px) !important}','body.mui-mobile .navigation-bar__body,body.mui-tablet .navigation-bar__body{width:100% !important;max-width:100% !important;margin:0 !important;padding:0.25em 0.5em !important;background:transparent !important;border-radius:0 !important;display:flex !important;justify-content:space-around !important;align-items:center !important;box-sizing:border-box !important}','body.mui-mobile .navigation-bar__item,body.mui-tablet .navigation-bar__item{flex:1 1 0 !important;min-width:0 !important;border-radius:0.75em !important;padding:0.35em 0.2em !important;transition:background 0.2s ease,color 0.2s ease !important}','body.mui-mobile .navigation-bar__item.active,body.mui-mobile .navigation-bar__item.focus{background:rgba(255,255,255,0.1) !important;color:var(--mui-accent) !important}','body.mui-mobile.mui-portrait .full-start,body.mui-mobile.mui-portrait .full-start-new{padding:0 0.7em !important;margin-top:0 !important}','body.mui-mobile.mui-portrait .full-start__poster img,body.mui-mobile.mui-portrait .full-start-new__poster img{max-height:36vh !important;object-fit:cover !important}','body.mui-mobile.mui-portrait .full-start__buttons,body.mui-mobile.mui-portrait .full-start-new__buttons{display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:0.45em !important;width:100% !important}','body.mui-mobile.mui-portrait .full-start__button,body.mui-mobile.mui-portrait .full-start-new__button{width:100% !important;min-width:0 !important;padding:0.65em 0.5em !important;justify-content:center !important;margin:0 !important;overflow:hidden !important;text-overflow:ellipsis !important;white-space:nowrap !important;box-sizing:border-box !important}','body.mui-mobile.mui-landscape .head{padding:0.4em 1em !important}','body.mui-mobile.mui-landscape .full-start{padding-top:0.5em !important}','body.mui-mobile.mui-landscape .full-start__poster{width:11em !important}','body.mui-mobile.mui-landscape .full-start__title{font-size:1.7em !important}','body.mui-mobile.mui-landscape .full-start__buttons{display:flex !important;flex-wrap:wrap !important;gap:0.5em !important}','body.mui-mobile.mui-landscape .wrap__left,body.mui-mobile.mui-landscape .activity__body{padding-left:env(safe-area-inset-left,0px) !important;padding-right:env(safe-area-inset-right,0px) !important}','body.mui-tablet .full-start__poster{width:14em !important}',
      'body.mui-tablet .full-start__buttons{gap:0.65em !important}','#mui-top-btn{position:fixed;right:0.85em;bottom:calc(4.9em + env(safe-area-inset-bottom,0px));z-index:48;width:2.5em;height:2.5em;border-radius:50%;background:rgba(255,255,255,0.9);color:#000;font-size:1.15em;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,0.45);opacity:0;pointer-events:none;transform:translateY(10px);transition:opacity 0.2s ease,transform 0.2s ease;cursor:pointer}','body.mui-mode-pro #mui-top-btn{background:rgba(15,20,32,0.85);color:#fff;border:1px solid rgba(255,255,255,0.22);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}','#mui-top-btn.visible{opacity:1;pointer-events:auto;transform:translateY(0)}','body.settings--open #mui-top-btn,body.selectbox--open #mui-top-btn,body.modal--open #mui-top-btn,body:has(.player) #mui-top-btn{opacity:0 !important;pointer-events:none !important}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'modern-ui-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }
  function initPlayerClock() {
    if (window._muiClockTimer) clearInterval(window._muiClockTimer);
    window._muiClockTimer = setInterval(function () {
      if (document.hidden) return;
      var player = document.querySelector('.player');
      var clockEl = document.getElementById('mui-player-clock');
      if (!player || !getField('modern_ui_player_clock', false)) { if (clockEl) clockEl.remove(); return; }
      if (!clockEl) { clockEl = document.createElement('div'); clockEl.id = 'mui-player-clock'; player.appendChild(clockEl); }
      var panel = player.querySelector('.player-panel');
      clockEl.classList.toggle('is-hidden', !!(panel && panel.classList.contains('panel--visible')));
      var pos = getField('modern_ui_clock_pos', 'tr');
      clockEl.style.top = (pos === 'tl' || pos === 'tr' || pos === 'tc') ? '1.2em' : 'auto';
      clockEl.style.bottom = (pos === 'bl' || pos === 'br') ? '1.2em' : 'auto';
      clockEl.style.left = (pos === 'tl' || pos === 'bl') ? '1.5em' : (pos === 'tc' ? '50%' : 'auto');
      clockEl.style.right = (pos === 'tr' || pos === 'br') ? '1.5em' : 'auto';
      clockEl.style.transform = pos === 'tc' ? 'translateX(-50%)' : 'none';
      var hc = document.querySelector('.head__time-now');
      if (hc && hc.textContent) clockEl.textContent = hc.textContent.trim();
      else { var d = new Date(); clockEl.textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
    }, 3000);
  }

  function addHeaderAndMenuButtons() {
    var headActions = document.querySelector('.head__actions');
    if (headActions && !document.getElementById('mui-reload-btn')) {
      var rel = $('<div id="mui-reload-btn" class="head__action selector" title="Перезагрузить"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg></div>');
      rel.on('hover:enter', function () { location.reload(); });
      $(headActions).append(rel);
    }
    if (document.body && !document.getElementById('mui-back-btn')) {
      var back = $('<div id="mui-back-btn" title="Назад"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></div>');
      back.on('click hover:enter', function () {
        if (document.querySelector('.player') && Lampa.Player && typeof Lampa.Player.close === 'function') Lampa.Player.close();
        else if (document.body.classList.contains('settings--open') || document.body.classList.contains('selectbox--open') || document.body.classList.contains('modal--open')) { if (Lampa.Controller && typeof Lampa.Controller.back === 'function') Lampa.Controller.back(); else Lampa.Activity.back(); } else Lampa.Activity.back();
      });
      $(document.body).append(back);
    }
    var list = document.querySelector('.menu .menu__list');
    if (list && !list.querySelector('.mui-plugins-menu-btn')) {
      var btn = $('<li class="menu__item selector mui-plugins-menu-btn"><div class="menu__ico"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg></div><div class="menu__text">Плагины</div></li>');
      btn.on('hover:enter', function () { openPluginsFolder(null); });
      $(list).append(btn);
    }
  }

  function start() {
    if (Lampa.Manifest && Array.isArray(Lampa.Manifest.plugins)) {
      Lampa.Manifest.plugins = Lampa.Manifest.plugins.filter(function (p) { return !(p && p.component === 'modern_ui'); });
      Lampa.Manifest.plugins.push({ type: 'other', version: '1.0.0', name: 'Modern UI', description: 'Современный интерфейс и папки плагинов', component: 'modern_ui' });
    }
    injectStyles();
    initSettings();
    addHeaderAndMenuButtons();
    applyTheme();
    initPlayerClock();
    setTimeout(function () { addHeaderAndMenuButtons(); applyTweaks(); }, 1200);
    function bindTrailerBtn(root, mv) {
      var scope = (root && root !== document) ? root : (document.querySelector('.activity--active') || document);
      var trBtn = scope.querySelector('.full-start .view--trailer, .full-start .button--trailer, .full-start-new .view--trailer, .full-start-new .button--trailer');
      if (!trBtn) {
        var btns = scope.querySelector('.full-start__buttons, .full-start-new__buttons');
        if (btns && !btns.querySelector('.mui-custom-trailer')) {
          var customTr = $('<div class="full-start__button selector view--trailer button--trailer mui-custom-trailer"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg></div>');
          var moreBtn = btns.querySelector('.button--options');
          if (moreBtn) $(moreBtn).before(customTr); else $(btns).append(customTr);
          trBtn = customTr[0];
          if (Lampa.Controller && typeof Lampa.Controller.collectionAppend === 'function') Lampa.Controller.collectionAppend(trBtn);
        }
      }
      var btnsBox = scope.querySelector('.full-start__buttons, .full-start-new__buttons');
      if (btnsBox && !btnsBox.querySelector('.mui-copy-title-btn') && mv) {
        var cpBtn = $('<div class="full-start__button selector mui-copy-title-btn" title="Скопировать название"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>' + (document.body.classList.contains('mui-mobile') ? 'Копия' : 'Копировать') + '</span></div>');
        cpBtn.on('hover:enter', function () {
          var nm = mv.title || mv.name || '';
          var yr = (mv.release_date || mv.first_air_date || '').slice(0, 4);
          copyText(yr ? (nm + ' (' + yr + ')') : nm);
        });
        $(btnsBox).append(cpBtn);
        if (Lampa.Controller && typeof Lampa.Controller.collectionAppend === 'function') Lampa.Controller.collectionAppend(cpBtn[0]);
      }
      if (trBtn && !trBtn._muiTrHooked) {
        trBtn._muiTrHooked = true;
        $(trBtn).on('hover:enter', function (e) {
          if (trBtn._muiBypass) { trBtn._muiBypass = false; return; }
          var src = getField('modern_ui_trailer_source', 'ask');
          if (src === 'rutube') { e.stopImmediatePropagation(); searchRutubeTrailer(mv); }
          else if (src === 'ask') {
            e.stopImmediatePropagation();
            Lampa.Select.show({
              title: 'Где смотреть трейлер?',
              items: [{ title: '🇷🇺 RuTube (без VPN)', act: 'rt' }, { title: '▶️ YouTube (штатный)', act: 'yt' }],
              onSelect: function (s) {
                if (s.act === 'rt') searchRutubeTrailer(mv);
                else if (trBtn.classList.contains('mui-custom-trailer')) { if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('В TMDB нет YouTube-трейлера для этого фильма'); }
                else { trBtn._muiBypass = true; $(trBtn).trigger('hover:enter'); }
              }
            });
          }
        });
      }
    }

    if (Lampa.Listener && typeof Lampa.Listener.follow === 'function') {
      Lampa.Listener.follow('full', function (e) {
        if (e && e.type === 'complite' && e.data && e.data.movie) {
          var r = (e.object && typeof e.object.render === 'function') ? e.object.render()[0] : document;
          bindTrailerBtn(r, e.data.movie);
        }
      });
      Lampa.Listener.follow('activity', function (ev) {
        setTimeout(function () { colorizeVotes(); applyTweaks(); }, 150);
        if (ev && ev.type === 'start' && ev.component === 'full' && ev.object && ev.object.movie) {
          setTimeout(function () { bindTrailerBtn(document, ev.object.movie); }, 800);
        }
      });
      var _vTimer = null;
      if (typeof MutationObserver !== 'undefined' && document.body) {
        var _mo = new MutationObserver(function (muts) {
          var need = false;
          for (var i = 0; i < muts.length; i++) { if (muts[i].addedNodes && muts[i].addedNodes.length) { need = true; break; } }
          if (!need) return;
          if (_vTimer) clearTimeout(_vTimer);
          _vTimer = setTimeout(colorizeVotes, 120);
        });
        _mo.observe(document.body, { childList: true, subtree: true });
      }
      document.addEventListener('scroll', function (ev) {
        var tb = document.getElementById('mui-top-btn');
        if (tb && document.body.classList.contains('mui-mobile') && !document.querySelector('.iptv-mobile')) {
          var t = ev.target;
          if (t && t.scrollTop !== undefined && t.classList && t.classList.contains('scroll')) tb.classList.toggle('visible', t.scrollTop > 450);
        }
      }, true);
      document.addEventListener('wheel', function (we) {
        if (!document.body.classList.contains('mui-desktop')) return;
        var line = we.target && we.target.closest ? we.target.closest('.items-line__body .scroll') : null;
        if (line && Math.abs(we.deltaY) > Math.abs(we.deltaX) && line.scrollWidth > line.clientWidth) {
          line.scrollLeft += we.deltaY;
        }
      }, { passive: true });
    }
    try { window.addEventListener('resize', applyTheme); window.addEventListener('orientationchange', function () { setTimeout(applyTheme, 200); }); } catch (e) {}
  }

  if (window.appready) start();
  else if (Lampa.Listener && typeof Lampa.Listener.follow === 'function') Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
  else start();
})();
