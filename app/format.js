// 金额与日期格式化：页面上所有数字都经过这里，保持一致。

export function money(n) {
  const v = Number(n) || 0;
  return '¥' + v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  const v = Number(n) || 0;
  return '¥' + Math.round(v).toLocaleString('zh-CN');
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

export function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

export function shortDate(iso) {
  const parts = String(iso).split('-');
  if (parts.length !== 3) return String(iso);
  return parts[1] + '月' + Number(parts[2]) + '日';
}

export function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}
