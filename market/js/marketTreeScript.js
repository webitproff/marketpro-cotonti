/**
 * market tree: active category + раскрытие родителей + память открытых.
 * Работает с НЕСКОЛЬКИМИ деревьями на странице (сайдбар темы + список товаров).
 * Ориентируется на ?c= и data-id, а не на href.
 * Раскрытые категории хранятся в localStorage (ключ market-tree-open).
 */
///modules/market/js/marketTreeScript.js
(function () {
  // Защита от повторного подключения скрипта на одной странице
  if (window.__marketTreeScriptLoadedlist) return;
  // Флаг, что скрипт уже инициализирован
  window.__marketTreeScriptLoadedlist = true;

  // Ключ localStorage со списком раскрытых data-id категорий
  var STORAGE_KEY = 'market-tree-open';

  // Прочитать массив раскрытых категорий из localStorage
  function readOpen() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  // Записать массив раскрытых категорий в localStorage
  function writeOpen(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  document.addEventListener('DOMContentLoaded', function () {

    // Все деревья на странице — их может быть несколько
    var containers = document.querySelectorAll('.market-tree');

    // Если деревьев нет — выходим
    if (!containers.length) return;

    // Кандидаты на код категории из параметра c текущего URL.
    // Параметр может содержать:
    //   • простой код: "news"
    //   • вложенный путь через точку: "cotonti.authorial-plugins"
    // Разбиваем по точке и по слэшу — берём список в обратном порядке,
    // чтобы первым проверить самую глубокую категорию.
    // На странице товара (?e=market&c=cat&id=... или &al=alias) c —
    // это как раз код категории-родителя, поэтому алиас товара не мешает.
    var currentCatCandidates = (function () {
      var raw = new URLSearchParams(window.location.search).get('c') || '';
      if (raw === '') return [];
      return raw.split(/[.\/]/).filter(function (s) { return s !== ''; }).reverse();
    })();

    // Раскрыть один collapse-блок
    function showCollapse(container, collapseEl) {
      if (!collapseEl) return;

      try {
        if (typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
          bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false }).show();
        } else {
          collapseEl.classList.add('show');
        }
      } catch (e) {
        collapseEl.classList.add('show');
      }

      var id = collapseEl.id;
      if (!id) return;

      var btn = container.querySelector('[data-bs-target="#' + id + '"]');
      if (!btn) return;

      btn.setAttribute('aria-expanded', 'true');
    }

    // Обходим каждое дерево независимо
    containers.forEach(function (container) {

      // 1) Восстанавливаем ранее раскрытые категории из localStorage
      readOpen().forEach(function (catId) {
        // Ищем элемент с нужным data-id (без привязки к .list-group-item,
        // чтобы работать и с .nav-item из market.tree.nav.tpl)
        var item = container.querySelector('[data-id="' + CSS.escape(catId) + '"]');
        if (!item) return;

        var collapse = item.closest('.collapse');
        if (collapse) showCollapse(container, collapse);
      });

      // 2) Подсветка и раскрытие пути текущей категории.
      //    Ищем самый глубокий кандидат из c, который есть в дереве.
      var currentCat = '';
      for (var i = 0; i < currentCatCandidates.length; i++) {
        if (container.querySelector('[data-id="' + CSS.escape(currentCatCandidates[i]) + '"]')) {
          currentCat = currentCatCandidates[i];
          break;
        }
      }

      if (currentCat) {
        var activeItem = container.querySelector('[data-id="' + CSS.escape(currentCat) + '"]');

        if (activeItem) {
          // Подсвечиваем ссылку внутри активного элемента.
          // Класс active — только он; стили задаёт CSS темы:
          // .market-tree a.active { color: var(--accent); font-weight: 600 !important; }
          var activeLink = activeItem.querySelector('a[href]');
          if (activeLink) {
            activeLink.classList.add('active');
          }

          // Поднимаемся вверх по дереву и раскрываем каждого предка
          var collapse = activeItem.closest('.collapse');
          while (collapse && container.contains(collapse)) {
            showCollapse(container, collapse);
            var parentItem = collapse.closest('[data-id]');
            collapse = parentItem ? parentItem.closest('.collapse') : null;
          }
        }
      }

      // 3) Синхронизация иконок + запись состояния в localStorage
      container.querySelectorAll('.toggle-subcats').forEach(function (btn) {
        var targetSel = btn.getAttribute('data-bs-target');
        if (!targetSel) return;

        var collapseEl = container.querySelector(targetSel);
        if (!collapseEl) return;

        function sync() {
          var shown = collapseEl.classList.contains('show');

          btn.setAttribute('aria-expanded', shown ? 'true' : 'false');

          // Ближайший элемент с data-id — источник кода категории
          var item = collapseEl.closest('[data-id]');
          if (!item) return;

          var catId = item.dataset.id;
          if (!catId) return;

          var arr = readOpen();

          if (shown) {
            if (arr.indexOf(catId) === -1) {
              arr.push(catId);
              writeOpen(arr);
            }
          } else {
            writeOpen(arr.filter(function (id) { return id !== catId; }));
          }
        }

        collapseEl.addEventListener('shown.bs.collapse', sync);
        collapseEl.addEventListener('hidden.bs.collapse', sync);

        sync();
      });
    });
  });
})();