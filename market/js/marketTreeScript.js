/**
 * market tree: active category + раскрытие родителей
 * ориентируется НЕ на href, а на параметр ?c= и data-id
 */
///modules/market/js/marketTreeScript.js
/**
 * market tree: active category + раскрытие родителей + память открытых.
 * Работает с НЕСКОЛЬКИМИ деревьями на странице (сайдбар темы + список товаров).
 * Ориентируется на ?c= и data-id, а не на href.
 * Раскрытые категории хранятся в localStorage (ключ market-tree-open).
 */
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
      // Парсим JSON; если пусто — пустой массив
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      // Битый JSON — возвращаем пустой массив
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

    // Текущая категория из URL (?c=...) — для не-ЧПУ режима
    var currentCat = new URLSearchParams(window.location.search).get('c');

    // Раскрыть один collapse-блок
    function showCollapse(container, collapseEl) {
      // Если элемента нет — ничего не делаем
      if (!collapseEl) return;

      try {
        // Если Bootstrap загружен — используем его API
        if (typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
          bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false }).show();
        } else {
          // Иначе — просто вешаем класс show
          collapseEl.classList.add('show');
        }
      } catch (e) {
        // На любой ошибке — принудительно вешаем класс show
        collapseEl.classList.add('show');
      }

      // Получаем id раскрываемого блока
      var id = collapseEl.id;

      // Без id не сможем найти кнопку-шеврон — выходим
      if (!id) return;

      // Находим кнопку, которая управляет этим блоком
      var btn = container.querySelector('[data-bs-target="#' + id + '"]');

      // Если кнопки нет — выходим
      if (!btn) return;

      // Помечаем кнопку как раскрытую.
      // Поворот иконки — на стороне CSS (по aria-expanded).
      btn.setAttribute('aria-expanded', 'true');
    }

    // Обходим каждое дерево независимо
    containers.forEach(function (container) {

      // 1) Восстанавливаем ранее раскрытые категории из localStorage
      readOpen().forEach(function (catId) {
        // Ищем элемент с нужным data-id
        var item = container.querySelector('.list-group-item[data-id="' + CSS.escape(catId) + '"]');

        // Если в этом дереве такого нет — пропускаем
        if (!item) return;

        // Находим его родительский .collapse
        var collapse = item.closest('.collapse');

        // Если есть — раскрываем
        if (collapse) showCollapse(container, collapse);
      });

      // 2) Подсветка и раскрытие пути текущей категории (?c=)
      if (currentCat) {
        // Ищем активный элемент по data-id
        var activeItem = container.querySelector('.list-group-item[data-id="' + CSS.escape(currentCat) + '"]');

        if (activeItem) {
          // Подсвечиваем ссылку внутри активного элемента.
          // Класс active — только он; стили (цвет, жирность) задаёт CSS темы:
          // .market-tree a.active { color: var(--accent); font-weight: 600 !important; }
          var activeLink = activeItem.querySelector('a[href]');
          if (activeLink) {
            activeLink.classList.add('active');
          }

          // Поднимаемся вверх по дереву и раскрываем каждого предка
          var collapse = activeItem.closest('.collapse');
          while (collapse && container.contains(collapse)) {
            // Раскрываем текущий уровень
            showCollapse(container, collapse);

            // Ищем .list-group-item родителя и поднимаемся ещё выше
            var parentItem = collapse.closest('.list-group-item');
            collapse = parentItem ? parentItem.closest('.collapse') : null;
          }
        }
      }

      // 3) Синхронизация иконок + запись состояния в localStorage
      container.querySelectorAll('.toggle-subcats').forEach(function (btn) {
        // Целевой селектор из data-bs-target
        var targetSel = btn.getAttribute('data-bs-target');
        if (!targetSel) return;

        // Находим сам collapse-блок
        var collapseEl = container.querySelector(targetSel);
        if (!collapseEl) return;



        // Функция синхронизации состояния кнопки и localStorage
        function sync() {
          // Открыт ли сейчас collapse
          var shown = collapseEl.classList.contains('show');


          // aria-expanded для доступности.
          // Иконку поворачивает CSS по этому атрибуту.
          btn.setAttribute('aria-expanded', shown ? 'true' : 'false');

          // Родительский .list-group-item — источник data-id
          var item = collapseEl.closest('.list-group-item');
          if (!item) return;

          // Код категории
          var catId = item.dataset.id;
          if (!catId) return;

          // Текущий список раскрытых
          var arr = readOpen();

          if (shown) {
            // Добавляем id, если ещё не в списке
            if (arr.indexOf(catId) === -1) {
              arr.push(catId);
              writeOpen(arr);
            }
          } else {
            // Удаляем id из списка
            writeOpen(arr.filter(function (id) { return id !== catId; }));
          }
        }

        // Слушаем события Bootstrap collapse
        collapseEl.addEventListener('shown.bs.collapse', sync);
        collapseEl.addEventListener('hidden.bs.collapse', sync);

        // Первичный вызов для синхронизации текущего состояния
        sync();
      });
    });
  });
})();