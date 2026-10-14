/**
 * Market PRO — переключение парсера на форме редактирования товара.
 *
 * Файл:    modules/market/js/market.edit.parser.js
 * Форма:   market.edit.tpl (m=edit&id=...)
 * Логика:  .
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