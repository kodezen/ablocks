"use strict";
(globalThis["webpackChunkacademy_blocks"] = globalThis["webpackChunkacademy_blocks"] || []).push([["ablocks-leaflet"],{

/***/ "./src/blocks/map/render.js"
/*!**********************************!*\
  !*** ./src/blocks/map/render.js ***!
  \**********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ Render)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _block_json__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./block.json */ "./src/blocks/map/block.json");
/* harmony import */ var react_leaflet__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react-leaflet */ "./node_modules/react-leaflet/lib/MapContainer.js");
/* harmony import */ var react_leaflet__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react-leaflet */ "./node_modules/react-leaflet/lib/Marker.js");
/* harmony import */ var react_leaflet__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react-leaflet */ "./node_modules/react-leaflet/lib/Popup.js");
/* harmony import */ var react_leaflet__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react-leaflet */ "./node_modules/react-leaflet/lib/TileLayer.js");
/* harmony import */ var react_leaflet__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react-leaflet */ "./node_modules/react-leaflet/lib/ZoomControl.js");
/* harmony import */ var leaflet__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! leaflet */ "./node_modules/leaflet/dist/leaflet-src.js");
/* harmony import */ var leaflet__WEBPACK_IMPORTED_MODULE_7___default = /*#__PURE__*/__webpack_require__.n(leaflet__WEBPACK_IMPORTED_MODULE_7__);
/* harmony import */ var leaflet_fullscreen_dist_Leaflet_fullscreen_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! leaflet-fullscreen/dist/Leaflet.fullscreen.js */ "./node_modules/leaflet-fullscreen/dist/Leaflet.fullscreen.js");
/* harmony import */ var leaflet_fullscreen_dist_Leaflet_fullscreen_js__WEBPACK_IMPORTED_MODULE_8___default = /*#__PURE__*/__webpack_require__.n(leaflet_fullscreen_dist_Leaflet_fullscreen_js__WEBPACK_IMPORTED_MODULE_8__);
/* harmony import */ var _helper__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./helper */ "./src/blocks/map/helper.js");
/* harmony import */ var _Components_block_container_render2__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @Components/block-container/render2 */ "./src/components/block-container/render2.js");
/* harmony import */ var _Utils_helper__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @Utils/helper */ "./src/utils/helper.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! react/jsx-runtime */ "react/jsx-runtime");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12___default = /*#__PURE__*/__webpack_require__.n(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__);









const propTypes = {};
function Render(props) {
  const {
    attributes
  } = props;
  const {
    block_id
  } = attributes;
  const tileLayerRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  const mapRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
  const {
    mapWidth,
    mapHeight,
    mapMarkerList,
    centerIndex,
    mapType,
    mapZoom,
    scrollWheelZoom,
    iconHeight,
    iconWidth
  } = attributes;
  const customIconImageUrl = attributes?.iconImageUrl;
  const GMType = mapType === 'GM' ? _helper__WEBPACK_IMPORTED_MODULE_9__.GM : _helper__WEBPACK_IMPORTED_MODULE_9__.OSM;
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (mapRef.current) {
      mapRef.current.invalidateSize();
    }
  }, [mapWidth?.value, mapHeight?.value]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (tileLayerRef.current) {
      tileLayerRef.current.setUrl(mapType === 'GM_SATELLITE' ? _helper__WEBPACK_IMPORTED_MODULE_9__.GM_SATELLITE : GMType);
    }
  }, [mapType]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (mapRef.current) {
      mapRef.current.setView((0,_helper__WEBPACK_IMPORTED_MODULE_9__.getMapPosition)(mapMarkerList, centerIndex));
      mapRef.current.setZoom(mapZoom);
    }
  }, [centerIndex, mapZoom, mapMarkerList]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    mapMarkerList.forEach(item => {
      const markerIndex = mapMarkerList?.findIndex(marker => marker.id === item.id);
      if (markerIndex !== -1) {
        mapMarkerList[markerIndex].customIconHeight = iconHeight;
        mapMarkerList[markerIndex].customIconWidth = iconWidth;
      }
    });
  }, [iconHeight, iconWidth]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsx)((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsx)(_Components_block_container_render2__WEBPACK_IMPORTED_MODULE_10__["default"], {
      blockId: block_id,
      name: _block_json__WEBPACK_IMPORTED_MODULE_1__.name,
      attributes: attributes,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsx)("div", {
        className: "ablocks-block-map-base-editor",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsxs)(react_leaflet__WEBPACK_IMPORTED_MODULE_2__.MapContainer, {
          id: block_id,
          className: "ablocks-block-map-base-editor__map-container",
          center: (0,_helper__WEBPACK_IMPORTED_MODULE_9__.getMapPosition)(mapMarkerList, centerIndex),
          zoom: mapZoom,
          scrollWheelZoom: scrollWheelZoom,
          zoomControl: false,
          dragging: false,
          fullscreenControl: false,
          ref: mapRef,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsx)(react_leaflet__WEBPACK_IMPORTED_MODULE_6__.ZoomControl, {
            position: "topright"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsx)(react_leaflet__WEBPACK_IMPORTED_MODULE_5__.TileLayer, {
            ref: tileLayerRef,
            url: mapType === 'GM_SATELLITE' ? _helper__WEBPACK_IMPORTED_MODULE_9__.GM_SATELLITE : GMType
          }), mapMarkerList.map((item, index) => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsx)(react_leaflet__WEBPACK_IMPORTED_MODULE_3__.Marker, {
            position: {
              lat: item.lat,
              lng: item.lng,
              zoom: 10
            },
            icon: new (leaflet__WEBPACK_IMPORTED_MODULE_7___default().Icon)({
              iconUrl: item.customIconUrl || customIconImageUrl || _Utils_helper__WEBPACK_IMPORTED_MODULE_11__.plugin_root_url + 'assets/images/marker-icon.png',
              iconSize: [item.customIconWidth, item.customIconHeight],
              popupAnchor: [0, -15]
            }),
            children: item.title !== '' || item.content !== '' ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsxs)(react_leaflet__WEBPACK_IMPORTED_MODULE_4__.Popup, {
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsx)("h6", {
                children: item.title
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_12__.jsx)("p", {
                dangerouslySetInnerHTML: {
                  __html: item.content
                }
              })]
            }) : null
          }, index))]
        })
      })
    })
  });
}
Render.propTypes = propTypes;

/***/ },

/***/ "./node_modules/react-leaflet/lib/Popup.js"
/*!*************************************************!*\
  !*** ./node_modules/react-leaflet/lib/Popup.js ***!
  \*************************************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Popup: () => (/* binding */ Popup)
/* harmony export */ });
/* harmony import */ var _react_leaflet_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @react-leaflet/core */ "./node_modules/@react-leaflet/core/lib/element.js");
/* harmony import */ var _react_leaflet_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @react-leaflet/core */ "./node_modules/@react-leaflet/core/lib/generic.js");
/* harmony import */ var leaflet__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! leaflet */ "./node_modules/leaflet/dist/leaflet-src.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react */ "react");



const Popup = (0,_react_leaflet_core__WEBPACK_IMPORTED_MODULE_1__.createOverlayComponent)(function createPopup(props, context) {
    const popup = new leaflet__WEBPACK_IMPORTED_MODULE_2__.Popup(props, context.overlayContainer);
    return (0,_react_leaflet_core__WEBPACK_IMPORTED_MODULE_0__.createElementObject)(popup, context);
}, function usePopupLifecycle(element, context, { position  }, setOpen) {
    (0,react__WEBPACK_IMPORTED_MODULE_3__.useEffect)(function addPopup() {
        const { instance  } = element;
        function onPopupOpen(event) {
            if (event.popup === instance) {
                instance.update();
                setOpen(true);
            }
        }
        function onPopupClose(event) {
            if (event.popup === instance) {
                setOpen(false);
            }
        }
        context.map.on({
            popupopen: onPopupOpen,
            popupclose: onPopupClose
        });
        if (context.overlayContainer == null) {
            // Attach to a Map
            if (position != null) {
                instance.setLatLng(position);
            }
            instance.openOn(context.map);
        } else {
            // Attach to container component
            context.overlayContainer.bindPopup(instance);
        }
        return function removePopup() {
            context.map.off({
                popupopen: onPopupOpen,
                popupclose: onPopupClose
            });
            context.overlayContainer?.unbindPopup();
            context.map.removeLayer(instance);
        };
    }, [
        element,
        context,
        setOpen,
        position
    ]);
});


/***/ },

/***/ "./node_modules/react-leaflet/lib/ZoomControl.js"
/*!*******************************************************!*\
  !*** ./node_modules/react-leaflet/lib/ZoomControl.js ***!
  \*******************************************************/
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ZoomControl: () => (/* binding */ ZoomControl)
/* harmony export */ });
/* harmony import */ var _react_leaflet_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @react-leaflet/core */ "./node_modules/@react-leaflet/core/lib/generic.js");
/* harmony import */ var leaflet__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! leaflet */ "./node_modules/leaflet/dist/leaflet-src.js");


const ZoomControl = (0,_react_leaflet_core__WEBPACK_IMPORTED_MODULE_0__.createControlComponent)(function createZoomControl(props) {
    return new leaflet__WEBPACK_IMPORTED_MODULE_1__.Control.Zoom(props);
});


/***/ }

}]);
//# sourceMappingURL=ablocks-leaflet.js.map?ver=f320690f3480c33690bb