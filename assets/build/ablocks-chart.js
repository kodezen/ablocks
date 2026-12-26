"use strict";
(globalThis["webpackChunkacademy_blocks"] = globalThis["webpackChunkacademy_blocks"] || []).push([["ablocks-chart"],{

/***/ "./src/blocks/chart/chart.js"
/*!***********************************!*\
  !*** ./src/blocks/chart/chart.js ***!
  \***********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var chart_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! chart.js */ "./node_modules/chart.js/dist/chart.js");


// Register the required chart types and elements
chart_js__WEBPACK_IMPORTED_MODULE_0__.Chart.register(chart_js__WEBPACK_IMPORTED_MODULE_0__.CategoryScale, chart_js__WEBPACK_IMPORTED_MODULE_0__.LinearScale, chart_js__WEBPACK_IMPORTED_MODULE_0__.BarElement, chart_js__WEBPACK_IMPORTED_MODULE_0__.BarController, chart_js__WEBPACK_IMPORTED_MODULE_0__.PointElement, chart_js__WEBPACK_IMPORTED_MODULE_0__.LineElement,
// PolarAreaElement,
chart_js__WEBPACK_IMPORTED_MODULE_0__.LineController, chart_js__WEBPACK_IMPORTED_MODULE_0__.PieController, chart_js__WEBPACK_IMPORTED_MODULE_0__.RadarController, chart_js__WEBPACK_IMPORTED_MODULE_0__.PolarAreaController, chart_js__WEBPACK_IMPORTED_MODULE_0__.RadialLinearScale, chart_js__WEBPACK_IMPORTED_MODULE_0__.ArcElement, chart_js__WEBPACK_IMPORTED_MODULE_0__.Filler, chart_js__WEBPACK_IMPORTED_MODULE_0__.Title, chart_js__WEBPACK_IMPORTED_MODULE_0__.SubTitle, chart_js__WEBPACK_IMPORTED_MODULE_0__.Tooltip, chart_js__WEBPACK_IMPORTED_MODULE_0__.Legend);
function Chart(element, attributes, ctx) {
  if (!element) {
    return null;
  }
  const newChart = new chart_js__WEBPACK_IMPORTED_MODULE_0__.Chart(ctx, {
    type: attributes.chartType || 'bar',
    // Default to bar if not specified
    data: attributes.data,
    options: {
      ...attributes.options,
      maintainAspectRatio: false
    }
  });
  return newChart;
}
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Chart);

/***/ }

}]);
//# sourceMappingURL=ablocks-chart.js.map?ver=d8dfbaa7a9070c2d3ac7