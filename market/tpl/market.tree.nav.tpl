<!--
	* Market PRO Module for CMF Cotonti, PHP v.8.5+, MySQL v.8.4
	*
	* Filename: _ _ _ _ _ _ _ _ _ _ _ _ _ market.tree.nav.tpl
	* Base path to the file: _ _ _ _ _ _ _ modules/market/tpl/market.tree.nav.tpl
	* Recommended path to the file: _ _ _ _ themes/your-theme-name/modules/market/market.tree.nav.tpl
	*
	* Назначение:
	*   Иерархическое дерево категорий (структуры) товаров модуля Market.
	*   Разметка — <ul class="nav"> / <li class="nav-item"> — совместима
	*   с темами, где сайдбар построен на классах Bootstrap nav, а не list-group.
	*
	* Пример вызова:
	*   {PHP|cot_build_structure_market_tree('', '', 0, 'nav')}
	*
	* Структура и теги ROW_* — идентичны market.tree.sidebar.tpl.
	* Отличие только в разметке-обёртке и в клиентских классах.
	*
	* @package market
	* @version 5.7.9
	* @author webitproff
	* @copyright (c) 2026 webitproff | https://github.com/webitproff
	* @license BSD
-->

<!-- BEGIN: MAIN -->
<ul<!-- IF {LEVEL} == 0 --> id="market-tree-list"<!-- ENDIF --> class="nav flex-column market-tree" data-tree="desktop">
	<!-- BEGIN: CATS -->
	<li class="nav-item" data-level="{ROW_LEVEL}" data-id="{ROW_ID}">

		<!-- IF {ROW_SUBCAT} -->
		<div class="d-flex align-items-center">
			<a href="{ROW_HREF}" class="nav-link flex-grow-1 d-flex align-items-center text-decoration-none">
				<span>{ROW_TITLE}</span>
				<!-- IF {PHP.usr.maingrp} == 5 -->
					<span class="ms-auto small">{ROW_PARENT_COUNT}</span>
				<!-- ENDIF -->
			</a>

			<button class="my-0 toggle-subcats btn btn-link p-0"
					type="button"
					data-bs-toggle="collapse"
					data-bs-target="#sub-{ROW_LEVEL}-{ROW_JJ}-{ROW_ID}"
					aria-expanded="false"
					aria-controls="sub-{ROW_LEVEL}-{ROW_JJ}-{ROW_ID}"
					aria-label="{ROW_TITLE}">
				<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
			</button>
		</div>

		<div id="sub-{ROW_LEVEL}-{ROW_JJ}-{ROW_ID}" class="collapse">
			{ROW_SUBCAT}
		</div>

		<!-- ELSE -->
		<a href="{ROW_HREF}" class="nav-link d-flex align-items-center text-decoration-none">
			<span>{ROW_TITLE}</span>
			<!-- IF {PHP.usr.maingrp} == 5 -->
				<span class="ms-auto small">{ROW_COUNT}</span>
			<!-- ENDIF -->
		</a>
		<!-- ENDIF -->

	</li>
	<!-- END: CATS -->
</ul>
<!-- END: MAIN -->