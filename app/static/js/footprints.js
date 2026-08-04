/* 足迹页：平铺于星空背景的中国地图（已取消倾转）+ 到访城市标注 + 跟随光标的正立 tooltip */
(function () {
  "use strict";

  var dataEl = document.getElementById("footprintData");
  var mapEl = document.getElementById("footprintMap");
  var tip = document.getElementById("footprintTip");
  if (!mapEl) return;

  var DATA = {};
  try { DATA = JSON.parse(dataEl ? dataEl.textContent : "{}"); } catch (e) { DATA = {}; }
  var cities = DATA.cities || [];

  /* 按省份（GeoJSON 全名）分组，用于省份 tooltip 与侧栏统计 */
  var provMap = {};
  cities.forEach(function (c) {
    var p = c.province || "其他";
    if (!provMap[p]) provMap[p] = [];
    provMap[p].push(c);
  });
  var visited = Object.keys(provMap);

  var fpProv = document.getElementById("fpProv");
  var fpCity = document.getElementById("fpCity");
  if (fpProv) fpProv.textContent = visited.length;
  if (fpCity) fpCity.textContent = cities.length;

  /* 侧栏省份图例 */
  var legend = document.getElementById("fpLegend");
  if (legend) {
    visited.forEach(function (p) {
      var li = document.createElement("li");
      li.className = "footprint__legend-item";
      li.innerHTML =
        '<span class="footprint__legend-dot"></span>' +
        '<span class="footprint__legend-name">' + p + "</span>" +
        '<span class="footprint__legend-count">' + provMap[p].length + " 城</span>";
      legend.appendChild(li);
    });
  }

  if (typeof echarts === "undefined" || !mapEl.dataset.geo) {
    mapEl.innerHTML =
      '<p style="color:#cbd2ee;padding:40px;text-align:center">地图组件加载失败（需要联网加载 ECharts 与中国地图数据）。</p>';
    return;
  }

  var points = cities.map(function (c) {
    return {
      name: c.name,
      value: [parseFloat(c.lng), parseFloat(c.lat)],
      prov: c.province,
      tag: c.tag || ""
    };
  });

  var chart = echarts.init(mapEl, null, { renderer: "canvas" });

  function buildOption() {
    return {
      tooltip: { show: false },
      geo: {
        map: "china",
        roam: false,
        zoom: 1.0,
        aspectScale: 0.7,
        top: 0, left: "2%", right: "2%", bottom: 0,
        itemStyle: {
          areaColor: "rgba(36,46,82,0.22)",
          borderColor: "rgba(150,170,230,0.40)",
          borderWidth: 0.8,
          shadowColor: "rgba(70,100,200,0.45)",
          shadowBlur: 10
        },
        emphasis: {
          itemStyle: { areaColor: "rgba(130,160,255,0.92)" },
          label: { show: false }
        },
        label: { show: false },
        /* 到访省份用紫色微微点亮，未到访保持冷蓝 */
        regions: visited.map(function (p) {
          return {
            name: p,
            itemStyle: { areaColor: "rgba(124,92,255,0.42)" },
            emphasis: { itemStyle: { areaColor: "rgba(165,135,255,0.95)" } }
          };
        })
      },
      series: [
        {
          name: "足迹",
          type: "effectScatter",
          coordinateSystem: "geo",
          data: points,
          showEffectOn: "render",
          rippleEffect: { brushType: "stroke", scale: 3.2, period: 4 },
          symbolSize: 16,
          itemStyle: {
            color: "#ffd9a0",
            shadowBlur: 12,
            shadowColor: "rgba(255,184,102,0.9)"
          },
          zlevel: 2,
          label: { show: false }
        },
        /* 透明放大层：让光标不必精确对准小光点就能看到城市 tooltip */
        {
          name: "footprint-hit",
          type: "scatter",
          coordinateSystem: "geo",
          data: points,
          symbolSize: 28,
          itemStyle: { color: "rgba(0,0,0,0)", borderWidth: 0 },
          emphasis: { scale: 1, itemStyle: { color: "rgba(0,0,0,0)" } },
          zlevel: 3,
          silent: false,
          label: { show: false }
        }
      ]
    };
  }

  fetch(mapEl.dataset.geo)
    .then(function (r) { return r.json(); })
    .then(function (geo) {
      echarts.registerMap("china", geo);
      chart.setOption(buildOption());
    })
    .catch(function () {
      mapEl.innerHTML =
        '<p style="color:#cbd2ee;padding:40px;text-align:center">中国地图数据加载失败。</p>';
    });

  /* ---------- 自定义 tooltip：正立、跟随光标 ---------- */
  var current = null;

  function renderTip(d) {
    if (!tip) return;
    if (d.type === "prov") {
      if (d.cities && d.cities.length) {
        var names = d.cities.map(function (c) { return c.name; }).join(" · ");
        tip.innerHTML =
          '<div class="fp-tip__title">' + d.name + "</div>" +
          '<div class="fp-tip__sub">已到访 ' + d.cities.length + " 城</div>" +
          '<div class="fp-tip__body">' + names + "</div>";
        tip.className = "footprint__tip footprint__tip--on footprint__tip--prov";
      } else {
        tip.innerHTML =
          '<div class="fp-tip__title">' + d.name + "</div>" +
          '<div class="fp-tip__sub fp-tip__sub--muted">尚未到访</div>';
        tip.className = "footprint__tip footprint__tip--on footprint__tip--muted";
      }
    } else {
      tip.innerHTML =
        '<div class="fp-tip__title">' + d.name + "</div>" +
        '<div class="fp-tip__sub">' + d.prov + "</div>" +
        (d.tag ? '<div class="fp-tip__body">' + d.tag + "</div>" : "");
      tip.className = "footprint__tip footprint__tip--on footprint__tip--city";
    }
  }

  function hideTip() { if (tip) tip.className = "footprint__tip"; }

  chart.on("mouseover", function (params) {
    if (params.componentType === "geo") {
      var p = params.name;
      current = { type: "prov", name: p, cities: provMap[p] || [] };
      renderTip(current);
    } else if (params.componentType === "series" && params.data) {
      var d = params.data;
      current = { type: "city", name: d.name, prov: d.prov, tag: d.tag };
      renderTip(current);
    }
  });
  chart.on("mouseout", function () { current = null; hideTip(); });

  if (mapEl) {
    mapEl.addEventListener("mousemove", function (e) {
      if (!current || !tip) return;
      var x = e.clientX, y = e.clientY;
      var w = tip.offsetWidth, h = tip.offsetHeight;
      var left = x + 16, top = y + 16;
      if (left + w > window.innerWidth - 8) left = x - w - 16;
      if (top + h > window.innerHeight - 8) top = y - h - 16;
      tip.style.left = left + "px";
      tip.style.top = top + "px";
    });
  }

  window.addEventListener("resize", function () { try { chart.resize(); } catch (e) {} });
})();
