// 手写 SVG 图表：环形图（分类支出占比）与分组柱状图（月度收支对比）。
// 不依赖任何外部库，所有图形都由这里的函数算出坐标后生成。

import { money0, pct } from './format.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 环形图：segments 为 [{label, value, color}]，返回 SVG 字符串。
export function donut(segments, size) {
  const w = size || 220;
  const cx = w / 2;
  const cy = w / 2;
  const r = w / 2 - 14;
  const inner = r * 0.62;
  const total = segments.reduce((s, x) => s + x.value, 0);
  let html = '<svg viewBox="0 0 ' + w + ' ' + w + '" role="img" aria-label="分类支出占比环形图" class="chart-svg">';
  if (total <= 0) {
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e3ddd2" stroke-width="26"/>';
    html += '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" class="donut-center">暂无支出</text></svg>';
    return html;
  }
  let a0 = -Math.PI / 2;
  for (const seg of segments) {
    if (seg.value <= 0) continue;
    const frac = seg.value / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    html += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
      ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) +
      ' Z" fill="' + seg.color + '"><title>' + esc(seg.label) + ' ' + money0(seg.value) +
      '（' + pct(seg.value, total) + '%）</title></path>';
    a0 = a1;
  }
  html += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" class="donut-center">本月已花</text>';
  html += '<text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" class="donut-total">' + money0(total) + '</text>';
  html += '</svg>';
  return html;
}

// 分组柱状图：rows 为 [{label, income, spent}]，返回 SVG 字符串。
export function bars(rows, width, height) {
  const w = width || 560;
  const h = height || 260;
  const padL = 52;
  const padB = 30;
  const padT = 14;
  const maxV = Math.max(1, ...rows.flatMap((r) => [r.income, r.spent]));
  const top = Math.ceil(maxV / 5000) * 5000;
  const plotH = h - padT - padB;
  const plotW = w - padL - 12;
  const n = rows.length;
  const slot = plotW / n;
  const barW = Math.min(30, slot * 0.28);
  const y = (v) => padT + plotH - (v / top) * plotH;
  let html = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="近六个月收支对比柱状图" class="chart-svg">';
  for (let g = 0; g <= 4; g++) {
    const v = (top / 4) * g;
    const gy = y(v);
    html += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (w - 12) + '" y2="' + gy.toFixed(1) + '" class="grid-line"/>';
    html += '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" class="axis-label">' + money0(v) + '</text>';
  }
  rows.forEach((row, i) => {
    const cx = padL + slot * i + slot / 2;
    const xi = cx - barW - 3;
    const xs = cx + 3;
    html += '<rect x="' + xi.toFixed(1) + '" y="' + y(row.income).toFixed(1) + '" width="' + barW + '" height="' + (y(0) - y(row.income)).toFixed(1) + '" rx="3" fill="#2f6f6a"><title>' + esc(row.label) + '收入 ' + money0(row.income) + '</title></rect>';
    html += '<rect x="' + xs.toFixed(1) + '" y="' + y(row.spent).toFixed(1) + '" width="' + barW + '" height="' + (y(0) - y(row.spent)).toFixed(1) + '" rx="3" fill="#c96f2e"><title>' + esc(row.label) + '支出 ' + money0(row.spent) + (row.partial ? '（截至 11 月 26 日）' : '') + '</title></rect>';
    html += '<text x="' + cx.toFixed(1) + '" y="' + (h - 10) + '" text-anchor="middle" class="axis-label">' + esc(row.label) + (row.partial ? '*' : '') + '</text>';
  });
  html += '<line x1="' + padL + '" y1="' + y(0).toFixed(1) + '" x2="' + (w - 12) + '" y2="' + y(0).toFixed(1) + '" class="axis-line"/>';
  html += '</svg>';
  return html;
}
