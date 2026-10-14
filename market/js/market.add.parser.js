/**
 * Market PRO — переключение парсера на форме добавления товара.
 *
 * Файл:    modules/market/js/market.add.parser.js
 * Форма:   market.add.tpl (m=add)
 * Логика:  при смене селектора ritemmarketparser перезагружает страницу
 *          с параметром ?rparser=<значение>, чтобы PHP до рендера формы
 *          знал парсер и не подключал CKEditor для parsedown.
 */
(function () {
    document.addEventListener('DOMContentLoaded', function () {
        var sel = document.querySelector('select[name="ritemmarketparser"]');
        if (!sel) return;
        sel.addEventListener('change', function () {
            var url = new URL(window.location.href);
            url.searchParams.set('rparser', sel.value);
            window.location.href = url.toString();
        });
    });
})();