// modules/market/js/marketTreeScriptURLEditor.js
// independent multi-instance market tree
/**
 * market tree (ЧПУ / urleditor): active category + раскрытие родителей + память.
 * Работает с НЕСКОЛЬКИМИ деревьями на странице.
 * Текущая категория — последний сегмент URL.
 * Раскрытые категории хранятся в localStorage (ключ market-tree-open).
 */
document.addEventListener('DOMContentLoaded', function () {

  // Все деревья на странице
  var containers = document.querySelectorAll('.market-tree');

  // Если нет ни одного дерева — выходим
  if (!containers.length) return;

  // Ключ localStorage для списка раскрытых категорий
  var STORAGE_KEY = 'market-tree-open';

  // Прочитать список раскрытых категорий
  function readOpen() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  // Записать список раскрытых категорий
  function writeOpen(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  // Путь без хвостовых слэшей
  var path = window.location.pathname.replace(/\/+$/, '');

  // Разбиваем на сегменты
  var parts = path.split('/');

  // Последний сегмент = код текущей категории в ЧПУ
  var currentCat = parts[parts.length - 1] || '';

  // Раскрыть один collapse-блок
  function showCollapse(container, collapseEl) {
    if (!collapseEl) return;

    try {
      // Через Bootstrap API, если доступно
      if (typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
        bootstrap.Collapse.getOrCreateInstance(collapseEl, { toggle: false }).show();
      } else {
        // Иначе — вручную классом
        collapseEl.classList.add('show');
      }
    } catch (e) {
      // На ошибке — тоже классом
      collapseEl.classList.add('show');
    }

    // id раскрытого блока
    var id = collapseEl.id;
    if (!id) return;

    // Кнопка-шеврон, управляющая этим блоком
    var btn = container.querySelector('[data-bs-target="#' + id + '"]');
    if (!btn) return;

    // Помечаем раскрытой.
    // Поворот иконки выполняет CSS:
    // .market-tree .toggle-subcats[aria-expanded="true"] i { transform: rotate(-90deg); }
    btn.setAttribute('aria-expanded', 'true');
  }

  // Обрабатываем каждое дерево независимо
  containers.forEach(function (container) {

    // 1) Восстановление раскрытых категорий из localStorage
    readOpen().forEach(function (catId) {
      var item = container.querySelector('.list-group-item[data-id="' + CSS.escape(catId) + '"]');
      if (!item) return;
      var collapse = item.closest('.collapse');
      if (collapse) showCollapse(container, collapse);
    });

    // 2) Активная категория из ЧПУ-пути
    if (currentCat) {
      var activeItem = container.querySelector('.list-group-item[data-id="' + CSS.escape(currentCat) + '"]');

      if (activeItem) {
        // Подсветка ссылки
		  // Подсветку задаёт CSS темы (.market-tree a.active)
		  var activeLink = activeItem.querySelector('a[href]');
		  if (activeLink) activeLink.classList.add('active');

        // Раскрытие всех предков
        var collapse = activeItem.closest('.collapse');
        while (collapse && container.contains(collapse)) {
          showCollapse(container, collapse);
          var parentItem = collapse.closest('.list-group-item');
          collapse = parentItem ? parentItem.closest('.collapse') : null;
        }
      }
    }

    // 3) Синхронизация иконок и запись в localStorage
    container.querySelectorAll('.toggle-subcats').forEach(function (btn) {
      var targetSel = btn.getAttribute('data-bs-target');
      if (!targetSel) return;

      var collapseEl = container.querySelector(targetSel);
      if (!collapseEl) return;

      function sync() {
        var shown = collapseEl.classList.contains('show');

        // Обновляем только aria-expanded.
        // Иконку крутит CSS по этому атрибуту.
        btn.setAttribute('aria-expanded', shown ? 'true' : 'false');
		
        // Родительский item — источник data-id
        var item = collapseEl.closest('.list-group-item');
        if (!item) return;

        var catId = item.dataset.id;
        if (!catId) return;

        var arr = readOpen();
        if (shown) {
          // Добавляем id
          if (arr.indexOf(catId) === -1) {
            arr.push(catId);
            writeOpen(arr);
          }
        } else {
          // Убираем id
          writeOpen(arr.filter(function (id) { return id !== catId; }));
        }
      }

      // Слушаем события Bootstrap collapse
      collapseEl.addEventListener('shown.bs.collapse', sync);
      collapseEl.addEventListener('hidden.bs.collapse', sync);

      // Первичная синхронизация
      sync();
    });
  });
});