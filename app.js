import { buildTrip, getTransfer } from './model.js';

async function main() {
  const [entities, config] = await Promise.all(['entities', 'itinerary'].map(async name => {
    const response = await fetch(`./data/${name}.json`);
    if (!response.ok) throw new Error(`${name}.json：HTTP ${response.status}`);
    return response.json();
  }));
  const { hotel: HOTEL, days: DAYS } = buildTrip(entities, config);
  document.title = config.title;
  document.querySelector('meta[name="description"]').content = config.subtitle;

function overviewContent() {
  return `
<div class="hero"><h1>${escapeHtmlAttr(config.title)}</h1><p class="subtitle">${escapeHtmlAttr(config.subtitle)}</p></div>
<div class="info-grid">
  <div class="info-card"><div class="label">住宿基地</div><div class="value">${escapeHtmlAttr(HOTEL.name)}<br><span style="font-weight:400;font-size:12px;color:var(--text-secondary)">${escapeHtmlAttr(HOTEL.desc)}</span></div></div>
  ${config.overview.cards.map(card => `<div class="info-card"><div class="label">${escapeHtmlAttr(card.label)}</div><div class="value">${escapeHtmlAttr(card.text)}<br><span style="font-weight:400;font-size:12px;color:var(--text-secondary)">${escapeHtmlAttr(card.detail)}</span></div></div>`).join('')}
</div>
<div class="section-head">每日行程与动线点击切换</div>
<div class="day-list">${DAYS.slice(1).map(d=>`<div class="card" onclick="go(${d.id})"><div class="name"><span class="dot" style="background:${d.color}"></span>${d.label}</div><div class="desc">${d.date}</div></div>`).join('')}</div>

<div class="section-head">行前核对与角标说明</div>
<div class="pay-summary">
  <div>• <span class="card-corner-badge corner-must" style="font-size:11px;padding:1px 6px">🚨 必须预约 · ⚠️ 排队预警</span> / <span class="card-corner-badge corner-rsv" style="font-size:11px;padding:1px 6px">📅 建议预约 · ⏱️ 排队提示</span> / <span class="card-corner-badge corner-free" style="font-size:11px;padding:1px 6px">🟢 无需预约 · ✨ 无需排队</span>：全行程卡片右上角已合成双项合一角标，接受现场等位的餐厅统一标为“建议预约”，鼠标悬停（或轻触）可同时查看<b>预约与排队两项详情</b>。</div>
  ${config.overview.notes.map(note => `<div>• ${escapeHtmlAttr(note)}</div>`).join('')}

</div>
<div class="section-head">地图图例</div>
<div class="legend">
  <div class="legend-item"><div class="legend-dot" style="background:var(--tint-red)"></div>餐厅 / 晚宴</div>
  <div class="legend-item"><div class="legend-dot" style="background:var(--tint-blue)"></div>景点 / 购物 / 会场</div>
  <div class="legend-item"><div class="legend-dot" style="background:var(--tint-purple)"></div>精品咖啡</div>
  <div class="legend-item"><div class="legend-dot" style="background:var(--tint-orange)"></div>住宿酒店</div>
  <div class="legend-item"><div class="legend-dot" style="background:var(--text-tertiary)"></div>交通枢纽</div>
</div>
<div class="section-head" style="margin-top:16px">卡片右上角标说明（悬停同时查看预约与排队详情）</div>
<div style="display:flex;flex-wrap:wrap;gap:10px;padding:12px 14px;background:var(--bg-elevated);border-radius:var(--radius-md);box-shadow:var(--shadow-sm);margin-top:8px">
  <div class="card-corner-host">
    <div class="card-corner-badge corner-must" tabindex="0"><span class="corner-rsv-text">🚨 必须预约</span><span class="combo-sep">·</span><span class="corner-que-text">⚠️ 排队预警</span></div>
    <div class="corner-tip-box">
      <div class="corner-tip-section"><div class="corner-tip-header">🚨 预约详情（高优先）</div><div class="corner-tip-body">必须提前预约或持参会邀请凭证，未预约可能无法入场。</div></div>
      <div class="corner-tip-section"><div class="corner-tip-header">⚠️ 排队详情（预警）</div><div class="corner-tip-body">高峰期排队时间较长或有严格班次时间约束。</div></div>
    </div>
  </div>
  <div class="card-corner-host">
    <div class="card-corner-badge corner-rsv" tabindex="0"><span class="corner-rsv-text">📅 建议预约</span><span class="combo-sep">·</span><span class="corner-que-text">⏱️ 排队提示</span></div>
    <div class="corner-tip-box">
      <div class="corner-tip-section"><div class="corner-tip-header">📅 预约详情（建议）</div><div class="corner-tip-body">热门餐厅或接受现场等位的餐厅，提前订座可省去等待时间。</div></div>
      <div class="corner-tip-section"><div class="corner-tip-header">⏱️ 排队详情（提示）</div><div class="corner-tip-body">正餐高峰或点单翻台通常需等候 10–25 分钟。</div></div>
    </div>
  </div>
  <div class="card-corner-host">
    <div class="card-corner-badge corner-free" tabindex="0"><span class="corner-rsv-text">🟢 无需预约</span><span class="combo-sep">·</span><span class="corner-que-text">✨ 无需排队</span></div>
    <div class="corner-tip-box">
      <div class="corner-tip-section"><div class="corner-tip-header">🟢 预约详情（免预约）</div><div class="corner-tip-body">公共开放景观或自由档口，随到随入。</div></div>
      <div class="corner-tip-section"><div class="corner-tip-header">✨ 排队详情（畅行）</div><div class="corner-tip-body">自然开阔地带或常态快速通行，基本无排队阻滞。</div></div>
    </div>
  </div>
</div>`;
}

// ║  ENGINE                                                        ║
// ╚════════════════════════════════════════════════════════════════╝

// Optional: if you ever register a free MapTiler / Stadia / Mapbox API key, paste it here
const MAPTILER_KEY = '';

const map = L.map('map', { center: [HOTEL.lat, HOTEL.lng], zoom: 13, zoomControl: false, attributionControl: true });
const layout = document.querySelector('.app-layout');
const handle = document.querySelector('.drawer-handle');
const sheet = document.querySelector('.left-pane');
let lastOpen = 'half';
let drag = null;
let draggingSheet = false;

function setSheet(state) {
  layout.style.removeProperty('--sheet-size');
  layout.dataset.sheet = state;
  if (state !== 'peek') lastOpen = state;
  handle.setAttribute('aria-expanded', String(state !== 'peek'));
  handle.setAttribute('aria-label', state === 'peek' ? '展开行程' : '折叠行程');
}
function toggleSheet() {
  setSheet(layout.dataset.sheet === 'peek' ? lastOpen : 'peek');
}
handle.addEventListener('click', e => {
  if (e.detail === 0) toggleSheet();
});
// The handle moves on release. Suppress the synthetic click at its old position.
handle.addEventListener('touchend', e => e.preventDefault(), {passive: false});
handle.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  draggingSheet = false;
  drag = { id: e.pointerId, y: e.clientY, height: sheet.offsetHeight };
  handle.setPointerCapture(e.pointerId);
});
handle.addEventListener('pointermove', e => {
  if (drag?.id !== e.pointerId) return;
  const delta = drag.y - e.clientY;
  if (Math.abs(delta) < 5 && !draggingSheet) return;
  draggingSheet = true;
  const height = Math.min(layout.clientHeight * 0.83, Math.max(handle.offsetHeight, drag.height + delta));
  layout.style.setProperty('--sheet-size', height + 'px');
});
handle.addEventListener('pointerup', e => {
  if (drag?.id !== e.pointerId) return;
  if (draggingSheet) {
    const delta = drag.y - e.clientY;
    const stops = ['peek', 'half', 'full'];
    const current = stops.indexOf(layout.dataset.sheet || 'half');
    const height = sheet.offsetHeight / layout.clientHeight;
    let next = height < 0.33 ? 0 : height < 0.735 ? 1 : 2;
    if (next === current && Math.abs(delta) > 40) next += Math.sign(delta);
    setSheet(stops[Math.max(0, Math.min(2, next))]);
  } else {
    toggleSheet();
  }
  drag = null;
});
handle.addEventListener('pointercancel', () => {
  drag = null;
  draggingSheet = false;
  layout.style.removeProperty('--sheet-size');
});
new ResizeObserver(() => map.invalidateSize({pan: false})).observe(map.getContainer());

L.control.zoom({ position: 'topright' }).addTo(map);

const previewPane = map.createPane('regionPreview');
previewPane.style.zIndex = '190';
previewPane.style.pointerEvents = 'none';
L.imageOverlay('sydney-region.jpg', [[-36.5978891331, 149.765625], [-31.9521622380, 153.984375]], {
  pane: 'regionPreview',
  attribution: 'Tiles © Esri'
}).addTo(map);

const baseLayers = {
  clean: MAPTILER_KEY
    ? L.tileLayer(`https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`, { maxZoom: 19, attribution: '© MapTiler © OpenStreetMap' })
    : L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Tiles © Esri' }),
  osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }),
  sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Tiles © Esri' })
};
let currentBase = baseLayers.clean.addTo(map);

document.getElementById('bm-switcher').addEventListener('click', e => {
  const btn = e.target.closest('.bm-btn');
  if (!btn) return;
  const key = btn.dataset.layer;
  if (baseLayers[key] && baseLayers[key] !== currentBase) {
    map.removeLayer(currentBase);
    currentBase = baseLayers[key].addTo(map);
    document.querySelectorAll('.bm-btn').forEach(b => b.classList.toggle('active', b === btn));
  }
});

/* ── Geolocation ── */
const LocateControl = L.Control.extend({
  options: { position: 'bottomright' },
  onAdd() {
    const btn = L.DomUtil.create('button', 'locate-btn');
    btn.innerHTML = '📍';
    btn.title = '我的位置';
    L.DomEvent.disableClickPropagation(btn);
    btn.addEventListener('click', () => {
      btn.classList.add('active');
      map.locate({ setView: true, maxZoom: 15 });
    });
    this._btn = btn;
    return btn;
  }
});
new LocateControl().addTo(map);
let locMarker, locCircle;
map.on('locationfound', e => {
  const r = e.accuracy / 2;
  if (locMarker) { locMarker.setLatLng(e.latlng); locCircle.setLatLng(e.latlng).setRadius(r); }
  else {
    locMarker = L.marker(e.latlng, {
      icon: L.divIcon({ className:'', html:'<div style="width:14px;height:14px;border-radius:50%;background:#007aff;border:2.5px solid #fff;box-shadow:0 0 6px rgba(0,122,255,.5)"></div><div class="loc-pulse" style="position:absolute;top:0;left:0"></div>', iconSize:[14,14], iconAnchor:[7,7] }),
      zIndexOffset: 2000
    }).addTo(map);
    locCircle = L.circle(e.latlng, { radius: r, color: '#007aff', fillColor: '#007aff', fillOpacity: .08, weight: 1 }).addTo(map);
  }
});
map.on('locationerror', () => {});

function icon(color, emoji) {
  return L.divIcon({ className: '', html: `<div style="width:28px;height:28px;border-radius:50%;background:${color};border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;font-size:13px;box-shadow:0 2px 8px rgba(0,0,0,.18)">${emoji||''}</div>`, iconSize: [28,28], iconAnchor: [14,14], popupAnchor: [0,-16] });
}

if (HOTEL.lat) L.marker([HOTEL.lat, HOTEL.lng], { icon: icon('#ff9500','🏨'), zIndexOffset: 1000 }).addTo(map).bindPopup(`<b>${HOTEL.name}</b><br><span style="color:#86868b">${escapeHtmlAttr(HOTEL.desc)}</span>`);

let markers = [], polylines = [], markerByKey = {};
const emojis = { food:'🍽️', spot:'📍', hotel:'🏨', transport:'🚉', drink:'☕' };

function clearMap() { markers.forEach(m=>map.removeLayer(m)); polylines.forEach(p=>map.removeLayer(p)); markers=[]; polylines=[]; markerByKey={}; }

function showDay(idx) {
  clearMap();
  const alternativeMarkers = new Map();
  DAYS.slice(1).forEach(d => d.locations.filter(l => l.time === '—').forEach(l => {
    if (alternativeMarkers.has(l.entityId)) {
      markerByKey[d.id + '::' + l.nodeId] = alternativeMarkers.get(l.entityId);
      return;
    }
    const m = L.circleMarker([l.lat, l.lng], {radius: 4, color: '#777', weight: 1, fillOpacity: 0.4}).addTo(map);
    m.bindPopup(`<b>${l.name}</b><br>${l.desc}<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}">地图导航</a>`);
    markers.push(m);
    markerByKey[d.id + '::' + l.nodeId] = m;
    alternativeMarkers.set(l.entityId, m);
  }));
  if (idx === 0) {
    const pts = [[HOTEL.lat, HOTEL.lng]];
    DAYS.forEach(d => d.locations.forEach(l => { if(l.lat && l.time !== '—') pts.push([l.lat,l.lng]); }));
    if(pts.length) map.fitBounds(pts, {padding:[30,30]});
    DAYS.slice(1).forEach(d => {
      d.locations.filter(l=>l.time!=='—').forEach(l => {
        const m = L.circleMarker([l.lat,l.lng], { radius:5, fillColor:d.color, color:'#fff', weight:1.5, fillOpacity:.92 }).addTo(map).bindPopup(`<b>${l.name}</b><br><span style="color:#86868b">${d.label} · ${l.time}</span>`);
        markers.push(m);
      });
    });
    return;
  }
  const day = DAYS.find(d=>d.id===idx);
  if(!day) return;
  const coords = [];
  day.locations.forEach((l, i) => {
    if(!l.lat || l.time === '—') return;
    const isAlt = l.time === '—';
    const m = L.marker([l.lat,l.lng], {
      icon: icon(isAlt ? '#8e8e93' : day.color, emojis[l.type]||'📌'),
      opacity: isAlt ? 0.78 : 1
    }).addTo(map);
    const gmapQ = (l.gmap || encodeURIComponent(l.name+' Sydney')).replace(/'/g, '%27');
    const badge = getCombinedCornerBadgeInfo(l);
    let tipHtml = '';
    if (badge && badge.rsvTip) {
      tipHtml += `<div style="margin-top:4px;font-size:11px">${badge.rsvIcon} <b>${badge.rsvLabel}</b>：${escapeHtmlAttr(badge.rsvTip)}</div>`;
    }
    if (badge && badge.queTip) {
      tipHtml += `<div style="margin-top:3px;font-size:11px">${badge.queIcon} <b>${badge.queLabel}</b>：${escapeHtmlAttr(badge.queTip)}</div>`;
    }
    m.bindPopup(`<b>${l.name}</b>${!isAlt?'<br><span style="color:#86868b">'+l.time+'</span>':'<br><span style="color:#86868b">备选候选</span>'}<br>${l.desc}${l.budget?'<br><span style="color:#ff9500">'+l.budget+'</span>':''}${tipHtml}<br><a href="#" onclick="event.preventDefault();openAS('${l.name.replace(/'/g,"\\'")}',${l.lat},${l.lng},'${gmapQ}')">📍 导航</a>`);
    markers.push(m);
    markerByKey[`${day.id}::${l.nodeId}`] = m;
    if(!isAlt) coords.push([l.lat,l.lng]);
  });
  const route = day.locations.filter(l => l.time !== '—');
  route.slice(1).forEach((to, i) => {
    const from = route[i];
    const transfer = getTransfer(day, from.nodeId, to.nodeId);
    const line = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], {
      color: transfer ? day.color : '#86868b', weight: 3, opacity: .6, dashArray: '7,6'
    }).addTo(map).bindPopup(transferCard(day, from, to));
    polylines.push(line);
  });
  if(coords.length) map.fitBounds(coords, { padding:[40,40], maxZoom:14 });
}

function payChips(pay) {
  if(!pay) return '';
  let h = '<div class="pays">';
  const m = { card:'💳 Visa/Master/ApplePay', cash:'💵 现金', alipay:'支付宝', wechat:'微信' };
  for(const [k,label] of Object.entries(m)) {
    if(pay[k]!==undefined) { const c = pay[k]===1?'ok':pay[k]===0.5?'idk':'no'; h += `<span class="pay ${c}">${label}</span>`; }
  }
  return h+'</div>';
}

const IN_APP_WEBVIEW = (() => {
  const ua = (navigator.userAgent || '').toLowerCase();
  return /micromessenger|xhs|xhsdiscover|discover\/|tiktok|aweme|weibo|qq\/|qqbrowser|alipayclient|dingtalk|lark|feishu|ucbrowser|baiduboxapp|toutiao|newsarticle/.test(ua);
})();

function xhsKeyword(loc) {
  if(loc.xhsKeyword) return loc.xhsKeyword.trim();
  return (loc.name||'').replace(/⭐.*$/g,'').replace(/（.*?）/g,'').replace(/\(.*?\)/g,'').replace(/\s+/g,' ').trim();
}
function xhsAppUrl(loc) { return `xhsdiscover://search/result?keyword=${encodeURIComponent(xhsKeyword(loc))}&target_search=notes&source=deeplink`; }
function xhsWebUrl(loc) { return `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(xhsKeyword(loc))}&source=web_explore_feed`; }

function dpKeyword(loc) {
  if(loc.dianpingKeyword) return loc.dianpingKeyword.trim();
  return (loc.name||'').replace(/⭐.*$/g,'').replace(/（.*?）/g,'').replace(/\(.*?\)/g,'').replace(/\s+/g,' ').trim();
}
function dpAppUrl(loc) { return `dianping://searchshoplist?keyword=${encodeURIComponent(dpKeyword(loc))}`; }
function dpWebUrl(loc) { return `https://m.dianping.com/searchshop?keyword=${encodeURIComponent(dpKeyword(loc))}`; }

window._extLocs = {};
DAYS.forEach(d => d.locations.forEach(l => { window._extLocs[`${d.id}::${l.nodeId}`] = l; }));
window._xhsLocs = window._extLocs;

function openExt(key, kind) {
  const loc = window._extLocs[key]; if(!loc) return false;
  if (IN_APP_WEBVIEW) {
    window.open(kind==='dp' ? dpWebUrl(loc) : xhsWebUrl(loc), '_blank');
  } else {
    window.location.href = kind==='dp' ? dpAppUrl(loc) : xhsAppUrl(loc);
  }
  return false;
}
function openXhs(key) { return openExt(key, 'xhs'); }
function openDp(key)  { return openExt(key, 'dp'); }

function focusMap(lat, lng, key) {
  if(!lat) return;
  if (handle.offsetHeight) {
    setSheet('peek');
    map.invalidateSize({pan: false});
  }
  map.flyTo([lat, lng], 15, { duration: 0.6 });
  if (key && markerByKey[key]) {
    setTimeout(() => markerByKey[key]?.openPopup(), 350);
  }
}

function escapeHtmlAttr(str) {
  return (str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function getCombinedCornerBadgeInfo(loc) {
  const rsvTip = loc.reserveTip || '';
  const queTip = loc.queueTip || '';
  if (!rsvTip && !queTip) return null;

  const isFood = (loc.type === 'food');
  const allTips = `${rsvTip} ${queTip}`;
  const acceptsWalkin = isFood && (allTips.includes('现场') || allTips.includes('等位') || allTips.toLowerCase().includes('walk'));

  let rsvCls = 'badge-rsv';
  let rsvLabel = '建议预约';
  let rsvIcon = '📅';

  if (rsvTip.includes('必须') || rsvTip.includes('凭参会') || rsvTip.includes('参会证') || rsvTip.includes('凭大会') || rsvTip.includes('航班硬约束')) {
    rsvCls = 'badge-must';
    if (rsvTip.includes('参会') || rsvTip.includes('大会')) {
      rsvLabel = '必须凭证';
      rsvIcon = '🎟️';
    } else if (rsvTip.includes('航班')) {
      rsvLabel = '必须核验';
      rsvIcon = '✈️';
    } else {
      rsvLabel = '必须预约';
      rsvIcon = '🚨';
    }
  } else if (rsvTip.includes('免预约') || rsvTip.includes('无需预约') || rsvTip.includes('全天开放') || rsvTip.includes('已预订') || rsvTip.includes('直接进入') || rsvTip.includes('免费参观')) {
    if (acceptsWalkin) {
      rsvCls = 'badge-rsv';
      rsvLabel = '建议预约';
      rsvIcon = '📅';
    } else {
      rsvCls = 'badge-free';
      rsvLabel = rsvTip.includes('已预订') ? '已订住宿' : '无需预约';
      rsvIcon = rsvTip.includes('已预订') ? '🏨' : '🟢';
    }
  } else {
    rsvCls = 'badge-rsv';
    rsvLabel = '建议预约';
    rsvIcon = '📅';
  }

  let queCls = 'badge-queue';
  let queLabel = '排队提示';
  let queIcon = '⏱️';

  if (queTip.includes('必须') || queTip.includes('硬约束') || queTip.includes('60–90') || queTip.includes('45–75') || queTip.includes('20–40') || queTip.includes('限流') || queTip.includes('特别提醒') || queTip.includes('翻台极慢') || queTip.includes('高峰排队')) {
    queCls = 'badge-queue-must';
    queLabel = '排队预警';
    queIcon = '⚠️';
  } else if (queTip.includes('无排队') || queTip.includes('免排队') || queTip.includes('无需排队') || queTip.includes('顺畅无阻') || queTip.includes('无任何排队') || queTip.includes('基本无排队')) {
    queCls = 'badge-queue-free';
    queLabel = '无需排队';
    queIcon = '✨';
  } else {
    queCls = 'badge-queue';
    queLabel = '排队提示';
    queIcon = '⏱️';
  }

  let comboCls = 'corner-rsv';
  if (rsvCls === 'badge-must' || queCls === 'badge-queue-must') {
    comboCls = 'corner-must';
  } else if (rsvCls === 'badge-free' && queCls === 'badge-queue-free') {
    comboCls = 'corner-free';
  } else {
    comboCls = 'corner-rsv';
  }

  return {
    comboCls,
    rsvLabel,
    rsvIcon,
    rsvTip,
    queLabel,
    queIcon,
    queTip
  };
}

function locCard(loc, dayIdx) {
  const dot = loc.type==='food'?'food':loc.type==='spot'?'spot':loc.type==='drink'?'drink':loc.type==='hotel'?'hotel':'transport';
  const bdg = loc.type==='food'?'<span class="badge food">餐</span>':loc.type==='spot'?'<span class="badge spot">景/购</span>':loc.type==='drink'?'<span class="badge drink">咖啡</span>':loc.type==='hotel'?'<span class="badge hotel">住</span>':'<span class="badge transport">行</span>';
  
  let cornerBadgeHtml = '';
  const combo = getCombinedCornerBadgeInfo(loc);
  if (combo) {
    cornerBadgeHtml = `<div class="card-corner-host"><div class="card-corner-badge ${combo.comboCls}" tabindex="0"><span class="corner-rsv-text">${combo.rsvIcon} ${combo.rsvLabel}</span><span class="combo-sep">·</span><span class="corner-que-text">${combo.queIcon} ${combo.queLabel}</span></div><div class="corner-tip-box"><div class="corner-tip-section"><div class="corner-tip-header">${combo.rsvIcon} 预约详情（${combo.rsvLabel}）</div><div class="corner-tip-body">${escapeHtmlAttr(combo.rsvTip || '无特定预约约束')}</div></div><div class="corner-tip-section"><div class="corner-tip-header">${combo.queIcon} 排队详情（${combo.queLabel}）</div><div class="corner-tip-body">${escapeHtmlAttr(combo.queTip || '无特定排队说明')}</div></div></div></div>`;
  }

  const uid = `d${dayIdx}-${loc.nodeId}`;
  const locKey = `${dayIdx}::${loc.nodeId}`;
  const gmapQ = (loc.gmap || encodeURIComponent(loc.name+' Sydney')).replace(/'/g, '%27');
  let lnk = `<button class="btn nav" onclick="openAS('${loc.name.replace(/'/g,"\\'")}',${loc.lat},${loc.lng},'${gmapQ}')">📍 导航</button>`;
  if(loc.xhs||loc.xhsKeyword) {
    const xhsHref = xhsWebUrl(loc);
    lnk += `<a href="${xhsHref}" target="_blank" class="btn xhs">📕 小红书</a>`;
  }
  const dpEnabled = loc.dianping !== false &&
    (loc.dianping || loc.dianpingKeyword || loc.type==='food' || loc.type==='drink');
  if(dpEnabled) {
    const dpHref = dpWebUrl(loc);
    lnk += `<a href="${dpHref}" target="_blank" class="btn dp">🍜 大众点评</a>`;
  }
  if(loc.reserve) lnk += `<a href="${loc.reserve}" target="_blank" class="btn rsv">📅 官网/预订</a>`;

  const timeLabel = loc.time!=='—'?loc.time:'周边备选';

  return `<div class="tl-item"><div class="tl-dot ${dot}"></div><div class="card" onclick="if(!event.target.closest('.btn,.links,.card-corner-host')){focusMap(${loc.lat},${loc.lng},'${locKey.replace(/'/g,"\\\'")}');}"><div class="card-header-row"><div class="time">${timeLabel}</div>${cornerBadgeHtml}</div><div class="name">${bdg} ${loc.name}</div><div class="desc">${loc.desc}</div>${loc.note ? `<div class="details">${escapeHtmlAttr(loc.note).replace(/\n/g, "<br>")}</div>` : ""}${loc.budget?'<div class="budget">'+loc.budget+'</div>':''}${payChips(loc.pay)}<div class="links">${lnk}</div>${loc.detail?'<div class="details" id="'+uid+'">'+loc.detail.replace(/\n/g,'<br>')+'</div>':''}</div></div>`;
}

function transferCard(day, from, to) {
  const transfer = getTransfer(day, from.nodeId, to.nodeId);
  const heading = `${escapeHtmlAttr(from.name)} → ${escapeHtmlAttr(to.name)}`;
  if (!transfer) return `<div class="commute-pill">🚏 ${heading}<br>交通待维护</div>`;
  return `<div class="commute-pill">🚏 ${heading}<br>${escapeHtmlAttr(transfer.mode)}：${escapeHtmlAttr(transfer.description || '')}${transfer.cost ? `<span class="cost">${escapeHtmlAttr(transfer.cost)}</span>` : ''}</div>`;
}

function renderDay(idx) {
  const d = DAYS.find(x => x.id === idx); if (!d) return '';
  const main = d.locations.filter(l => l.time !== '—');
  const alt = d.locations.filter(l => l.time === '—');
  let h = `<div class="day-head"><h2>${escapeHtmlAttr(d.title)}</h2><p>${escapeHtmlAttr(d.date)}</p></div>`;
  if (d.routeSummary) h += `<div class="route-bar">${escapeHtmlAttr(d.routeSummary)}</div>`;
  if (main.length) {
    h += '<div class="section-head">主线时间轴 & 逐段通勤</div>';
    let section;
    main.forEach((loc, i) => {
      if (i === 0 || loc.section !== section) {
        if (i) h += '</div>';
        if (loc.section) h += `<div class="sub-section-head">${escapeHtmlAttr(loc.section)}</div>`;
        h += '<div class="timeline">';
        section = loc.section;
      }
      h += locCard(loc, idx);
      if (main[i + 1]) h += transferCard(d, loc, main[i + 1]);
    });
    h += '</div>';
  }
  if (alt.length) h += '<div class="section-head">周边景点与餐厅备选</div><div class="timeline">' + alt.map(l => locCard(l, idx)).join('') + '</div>';
  return h;
}

let cur = 0;
const tabsEl = document.getElementById('tabs');
const contentEl = document.getElementById('content');

DAYS.forEach(d => {
  const btn = document.createElement('button');
  btn.className = 'tab' + (d.id===0?' active':'');
  btn.dataset.day = d.id;
  const full = document.createElement('span');
  full.className = 'tab-full';
  full.textContent = d.label;
  const short = document.createElement('span');
  short.className = 'tab-short';
  short.textContent = d.label.match(/周[一二三四五六日]/)?.[0] || d.label;
  btn.setAttribute('aria-label', d.label);
  btn.append(full, short);
  tabsEl.appendChild(btn);
});

function go(idx) {
  cur = idx;
  tabsEl.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', +t.dataset.day===idx));
  contentEl.innerHTML = idx===0 ? overviewContent() : renderDay(idx);
  showDay(idx);
  contentEl.scrollTo({top:0, behavior:'smooth'});
  const tab = tabsEl.querySelector(`[data-day="${idx}"]`);
  if(tab) tab.scrollIntoView({behavior:'smooth', inline:'center', block:'nearest'});
}

function toggle(id) { const el=document.getElementById(id); if(el) el.classList.toggle('closed'); }

tabsEl.addEventListener('click', e => { const t=e.target.closest('.tab'); if(t) go(+t.dataset.day); });

document.addEventListener('click', event => {
  if (!matchMedia('(hover: none)').matches) return;
  const badge = event.target.closest('.card-corner-badge');
  const host = badge?.closest('.card-corner-host');
  const wasOpen = host?.classList.contains('tip-open');
  document.querySelector('.card-corner-host.tip-open')?.classList.remove('tip-open');
  if (host && !wasOpen) host.classList.add('tip-open');
});

Object.assign(window, { go, focusMap, openAS, closeAS, toggle, openXhs, openDp });
go(0);

/* ── Action Sheet for Navigation ── */
const asOverlay = document.createElement('div');
asOverlay.className = 'as-overlay';
asOverlay.innerHTML = `<div class="as-sheet">
  <div class="as-group" id="as-opts"></div>
  <div class="as-group"><button class="as-item as-cancel" onclick="closeAS()">取消</button></div>
</div>`;
document.body.appendChild(asOverlay);
asOverlay.addEventListener('click', e => { if (e.target === asOverlay) closeAS(); });

const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
function amapAppUrl(name, lat, lng) {
  const scheme = IS_IOS ? 'iosamap' : 'androidamap';
  return `${scheme}://viewMap?sourceApplication=trip&poiname=${encodeURIComponent(name)}&lat=${lat}&lon=${lng}&dev=0`;
}
function amapWebUrl(name, lat, lng) {
  return `https://uri.amap.com/marker?position=${lng},${lat}&name=${encodeURIComponent(name)}&src=trip&coordinate=wgs84&callnative=1`;
}
function openAmap(name, lat, lng) {
  if (IN_APP_WEBVIEW) { window.open(amapWebUrl(name, lat, lng)); return; }
  window.location.href = amapAppUrl(name, lat, lng);
}

function openAS(name, lat, lng, gmap) {
  const q = gmap || encodeURIComponent(name + ' Sydney');
  const encName = encodeURIComponent(name);
  const safeName = name.replace(/'/g,"\\'");
  const appleUrl = IN_APP_WEBVIEW
    ? `https://maps.apple.com/?q=${lat},${lng}&ll=${lat},${lng}&name=${encName}`
    : `maps://maps.apple.com/?q=${lat},${lng}&name=${encName}`;
  const googleUrl = `https://www.google.com/maps/search/?api=1&query=${q}`;
  document.getElementById('as-opts').innerHTML =
    `<button class="as-item" onclick="window.open('${appleUrl}');closeAS()">🍎 Apple Maps</button>` +
    `<button class="as-item" onclick="window.open('${googleUrl}');closeAS()">🗺️ Google Maps</button>` +
    `<button class="as-item" onclick="openAmap('${safeName}',${lat},${lng});closeAS()">🧭 高德地图 App</button>`;
  asOverlay.classList.add('show');
}
function closeAS() { asOverlay.classList.remove('show'); }

}

main().catch(error => {
  console.error(error);
  document.getElementById('content').textContent = `行程加载失败：${error.message}`;
});
