/* NusaStat charts — hand-rolled SVG, no libraries. Every chart is drawn
   from the dataset in data.js and labelled with its source and year. */

const CHART = {
  teal: '#0e4f4a',
  tealLight: '#2a7a72',
  amber: '#e9a319',
  amberDark: '#c07f0a',
  coral: '#c25e3a',
  slate: '#5b6b6a',
  grid: '#dfe6e3',
  ink: '#12211f',
};

function fmtNum(n, decimals) {
  return n.toFixed(decimals === undefined ? 2 : decimals);
}

function svgOpen(w, h, label) {
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" role="img" aria-label="' + label + '">';
}

/* Vertical bar chart. points: [{label, value}], valueLabel formats the value. */
function barChart(points, opts) {
  const o = opts || {};
  const w = o.width || 640;
  const h = o.height || 300;
  const padL = 46, padR = 12, padT = 18, padB = 34;
  const min = Math.min(0, Math.min.apply(null, points.map(function (p) { return p.value; })));
  const max = Math.max.apply(null, points.map(function (p) { return p.value; }));
  const span = (max - min) || 1;
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const bw = iw / points.length;
  const y = function (v) { return padT + ih - ((v - min) / span) * ih; };
  let s = svgOpen(w, h, o.label || 'Bar chart');
  s += '<line x1="' + padL + '" y1="' + y(0) + '" x2="' + (w - padR) + '" y2="' + y(0) + '" stroke="' + CHART.ink + '" stroke-width="1.5"/>';
  s += '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (h - padB) + '" stroke="' + CHART.grid + '" stroke-width="1"/>';
  s += '<line x1="' + padL + '" y1="' + y(max) + '" x2="' + (w - padR) + '" y2="' + y(max) + '" stroke="' + CHART.grid + '" stroke-width="1"/>';
  s += '<text x="' + (padL - 6) + '" y="' + (y(max) + 4) + '" text-anchor="end" font-size="11" fill="' + CHART.slate + '">' + fmtNum(max, 1) + '</text>';
  s += '<text x="' + (padL - 6) + '" y="' + (y(0) + 4) + '" text-anchor="end" font-size="11" fill="' + CHART.slate + '">' + fmtNum(min, 1) + '</text>';
  points.forEach(function (p, i) {
    const x = padL + i * bw + bw * 0.18;
    const barW = bw * 0.64;
    const top = y(Math.max(p.value, 0));
    const bot = y(Math.min(p.value, 0));
    const color = p.value < 0 ? CHART.coral : (i === points.length - 1 ? CHART.amber : CHART.teal);
    s += '<rect x="' + x.toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(bot - top, 1).toFixed(1) + '" rx="3" fill="' + color + '"/>';
    const vLabel = o.format ? o.format(p.value) : fmtNum(p.value, 2);
    s += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (top - 6).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + CHART.ink + '">' + vLabel + '</text>';
    s += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (h - 12) + '" text-anchor="middle" font-size="11" fill="' + CHART.slate + '">' + p.label + '</text>';
  });
  s += '</svg>';
  return s;
}

/* Line chart with dots and value labels. points: [{label, value}]. */
function lineChart(points, opts) {
  const o = opts || {};
  const w = o.width || 640;
  const h = o.height || 300;
  const padL = 48, padR = 18, padT = 24, padB = 34;
  const min = Math.min.apply(null, points.map(function (p) { return p.value; }));
  const max = Math.max.apply(null, points.map(function (p) { return p.value; }));
  const lo = o.floor !== undefined ? o.floor : Math.min(0, min - (max - min) * 0.15);
  const hi = max + (max - min) * 0.15;
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const x = function (i) { return padL + (i / (points.length - 1)) * iw; };
  const y = function (v) { return padT + ih - ((v - lo) / (hi - lo)) * ih; };
  let s = svgOpen(w, h, o.label || 'Line chart');
  [0.25, 0.5, 0.75, 1].forEach(function (f) {
    const gy = padT + ih * (1 - f);
    s += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - padR) + '" y2="' + gy.toFixed(1) + '" stroke="' + CHART.grid + '" stroke-width="1"/>';
  });
  s += '<line x1="' + padL + '" y1="' + (h - padB) + '" x2="' + (w - padR) + '" y2="' + (h - padB) + '" stroke="' + CHART.ink + '" stroke-width="1.5"/>';
  const path = points.map(function (p, i) {
    return (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(p.value).toFixed(1);
  }).join(' ');
  s += '<path d="' + path + '" fill="none" stroke="' + CHART.teal + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  points.forEach(function (p, i) {
    const vLabel = o.format ? o.format(p.value) : fmtNum(p.value, 2);
    s += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(p.value).toFixed(1) + '" r="5" fill="' + CHART.amber + '" stroke="#ffffff" stroke-width="2"/>';
    const lx = i === points.length - 1 ? (w - 4) : x(i);
    const anchor = i === points.length - 1 ? 'end' : 'middle';
    s += '<text x="' + lx.toFixed(1) + '" y="' + (y(p.value) - 11).toFixed(1) + '" text-anchor="' + anchor + '" font-size="12" font-weight="700" fill="' + CHART.ink + '">' + vLabel + '</text>';
    const ax = i === points.length - 1 ? (w - 4) : x(i);
    const aanchor = i === points.length - 1 ? 'end' : 'middle';
    s += '<text x="' + ax.toFixed(1) + '" y="' + (h - 12) + '" text-anchor="' + aanchor + '" font-size="11" fill="' + CHART.slate + '">' + p.label + '</text>';
  });
  s += '</svg>';
  return s;
}

/* Donut chart. slices: [{name, value}], centre label shown in the middle. */
function donutChart(slices, opts) {
  const o = opts || {};
  const size = o.size || 300;
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r * 0.62;
  const total = slices.reduce(function (a, s) { return a + s.value; }, 0);
  const palette = [CHART.teal, CHART.amber, CHART.tealLight, CHART.coral, '#8fae9f', '#d9c27a', '#476f6a', '#b98a2e', '#7d9b8f', '#e5d9b0'];
  let s = svgOpen(size, size, o.label || 'Donut chart');
  let angle = -Math.PI / 2;
  slices.forEach(function (sl, i) {
    const frac = sl.value / total;
    const a2 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const x3 = cx + inner * Math.cos(a2), y3 = cy + inner * Math.sin(a2);
    const x4 = cx + inner * Math.cos(angle), y4 = cy + inner * Math.sin(angle);
    s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' L' + x3.toFixed(1) + ' ' + y3.toFixed(1) + ' A' + inner.toFixed(1) + ' ' + inner.toFixed(1) + ' 0 ' + large + ' 0 ' + x4.toFixed(1) + ' ' + y4.toFixed(1) + ' Z" fill="' + palette[i % palette.length] + '"/>';
    angle = a2;
  });
  s += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="26" font-weight="800" fill="' + CHART.ink + '">' + (o.centre || '') + '</text>';
  s += '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="12" fill="' + CHART.slate + '">' + (o.centreSub || '') + '</text>';
  s += '</svg>';
  return s;
}

/* Horizontal bar chart with labels. rows: [{name, value}]. */
function hBarChart(rows, opts) {
  const o = opts || {};
  const rowH = 34;
  const w = o.width || 640;
  const h = rowH * rows.length + 14;
  const labelW = o.labelWidth || 190;
  const max = Math.max.apply(null, rows.map(function (r) { return r.value; }));
  const barMax = w - labelW - 64;
  let s = svgOpen(w, h, o.label || 'Horizontal bar chart');
  rows.forEach(function (r, i) {
    const y = 8 + i * rowH;
    const bw = Math.max((r.value / max) * barMax, 2);
    const color = i === 0 ? CHART.amber : CHART.teal;
    s += '<text x="0" y="' + (y + 15) + '" font-size="12.5" fill="' + CHART.ink + '">' + r.name + '</text>';
    s += '<rect x="' + labelW + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="20" rx="3" fill="' + color + '"/>';
    const vLabel = o.format ? o.format(r.value) : fmtNum(r.value, 1) + '%';
    s += '<text x="' + (labelW + bw + 8).toFixed(1) + '" y="' + (y + 15) + '" font-size="12" font-weight="700" fill="' + CHART.ink + '">' + vLabel + '</text>';
  });
  s += '</svg>';
  return s;
}

/* Legend list for a donut: coloured dot, name, value. */
function donutLegend(slices, format) {
  const palette = [CHART.teal, CHART.amber, CHART.tealLight, CHART.coral, '#8fae9f', '#d9c27a', '#476f6a', '#b98a2e', '#7d9b8f', '#e5d9b0'];
  return slices.map(function (sl, i) {
    const v = format ? format(sl) : fmtNum(sl.value, 1) + '%';
    return '<li><span class="dot" style="background:' + palette[i % palette.length] + '"></span><span class="lg-name">' + sl.name + '</span><span class="lg-val">' + v + '</span></li>';
  }).join('');
}
