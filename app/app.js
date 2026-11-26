// 家计本：页面逻辑。hash 路由切换五个栏目，所有数字实时重算，
// 改动存在本机 localStorage（仅演示用，不跨设备同步）。

import { HOUSEHOLD, INCOME, CATEGORIES, EXPENSES, GOALS, BILLS, MONTHS } from './data.js';
import { money, money0, pct, clamp, shortDate, uid } from './format.js';
import { donut, bars } from './charts.js';

const STORE_KEY = 'jiajiben-state-v1';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function defaultState() {
  return {
    income: INCOME.map((x) => ({ ...x })),
    categories: CATEGORIES.map((x) => ({ ...x })),
    expenses: EXPENSES.map((x) => ({ ...x })),
    goals: GOALS.map((x) => ({ ...x })),
    bills: BILLS.map((x) => ({ ...x })),
    months: MONTHS.map((x) => ({ ...x })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.expenses) || !Array.isArray(s.categories)) return defaultState();
    return s;
  } catch (e) {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    // 本机存不下也不影响页面使用。
  }
}

let state = loadState();

// ---- 计算（所有数字都在这里算，页面只负责显示） ----

function totalIncome() {
  return state.income.reduce((s, x) => s + x.amount, 0);
}

function totalBudget() {
  return state.categories.reduce((s, x) => s + x.budget, 0);
}

function spentByCategory() {
  const out = {};
  for (const c of state.categories) out[c.id] = 0;
  for (const e of state.expenses) {
    if (out[e.category] === undefined) out[e.category] = 0;
    out[e.category] += e.amount;
  }
  return out;
}

function totalSpent() {
  return state.expenses
    .filter((e) => e.category !== 'saving')
    .reduce((s, e) => s + e.amount, 0);
}

function totalSaved() {
  return state.expenses
    .filter((e) => e.category === 'saving')
    .reduce((s, e) => s + e.amount, 0);
}

function categoryOf(id) {
  return state.categories.find((c) => c.id === id) || { label: '未分类', color: '#8a8f98', icon: '•' };
}

function monthLabel() {
  return HOUSEHOLD.month;
}

// ---- 视图 ----

const app = document.getElementById('app');
const navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

function setActiveNav(route) {
  for (const a of navLinks) {
    a.classList.toggle('active', a.dataset.route === route);
  }
}

function card(title, value, sub) {
  return '<section class="card"><h2>' + esc(title) + '</h2>' +
    '<p class="big">' + value + '</p>' +
    '<p class="muted">' + sub + '</p></section>';
}

function viewOverview() {
  const income = totalIncome();
  const spent = totalSpent();
  const saved = totalSaved();
  const left = income - spent - saved;
  const byCat = spentByCategory();
  const segs = state.categories
    .filter((c) => c.id !== 'saving' && (byCat[c.id] || 0) > 0)
    .map((c) => ({ label: c.label, value: byCat[c.id], color: c.color }));
  const topCats = state.categories
    .filter((c) => c.id !== 'saving')
    .map((c) => ({ ...c, spent: byCat[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);
  const recent = state.expenses.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid);
  const goalRows = state.goals.map((g) => {
    const p = pct(g.saved, g.target);
    return '<li><span>' + esc(g.label) + '</span><span class="bar"><i style="width:' + clamp(p, 0, 100) + '%"></i></span><b>' + p + '%</b></li>';
  }).join('');

  let html = '<h1>' + esc(monthLabel()) + ' · 月度总览</h1>' +
    '<p class="lede">示例家庭「' + esc(HOUSEHOLD.name) + '」' + esc(HOUSEHOLD.members) + '的月度预算。' +
    '所有数字互相勾稽：收入 = 支出 + 储蓄 + 剩余。</p>' +
    '<div class="grid-cards">' +
    card('本月收入', money(income), '工资 + 副业 + 其他，共 ' + state.income.length + ' 笔') +
    card('本月已支出', money(spent), '不含储蓄划转 · 占收入 ' + pct(spent, income) + '%') +
    card('本月已储蓄', money(saved), '定投划转 · 占收入 ' + pct(saved, income) + '%') +
    card('还剩可支配', money(left), left >= 0 ? '月底前还能花这么多' : '已经超支了，要注意') +
    '</div>' +
    '<div class="grid-2">' +
    '<section class="card"><h2>支出去哪了</h2>' + donut(segs, 230) +
    '<ul class="legend">' + topCats.map((c) =>
      '<li><i style="background:' + c.color + '"></i>' + esc(c.label) + ' <b>' + money(c.spent) + '</b> <span class="muted">/ 预算 ' + money(c.budget) + '</span></li>').join('') +
    '</ul><p class="muted">点「预算」可以改每个分类的金额。</p></section>' +
    '<section class="card"><h2>最近记账</h2><ul class="rows">' + recent.map((e) =>
      '<li><span>' + shortDate(e.date) + ' · ' + esc(e.label) + '</span><span class="tag" style="background:' + categoryOf(e.category).color + '">' + esc(categoryOf(e.category).label) + '</span><b>' + money(e.amount) + '</b></li>').join('') +
    '</ul><p><a class="btn" href="#/expenses">去记账 →</a></p></section>' +
    '</div>' +
    '<div class="grid-2">' +
    '<section class="card"><h2>储蓄目标进度</h2><ul class="goals-mini">' + goalRows + '</ul><p><a class="btn" href="#/savings">管理储蓄目标 →</a></p></section>' +
    '<section class="card"><h2>待付账单</h2>' +
    (unpaid.length === 0
      ? '<p>本月账单都付清了，真棒。</p>'
      : '<ul class="rows">' + unpaid.map((b) =>
        '<li><span>' + esc(b.label) + ' · 每月 ' + b.dueDay + ' 日</span><b>' + money(b.amount) + '</b></li>').join('') + '</ul>') +
    '<p><a class="btn" href="#/bills">查看全部账单 →</a></p></section>' +
    '</div>';
  return html;
}

function viewBudget() {
  const income = totalIncome();
  const budget = totalBudget();
  const byCat = spentByCategory();
  const rows = state.categories.map((c) => {
    const spent = byCat[c.id] || 0;
    const used = pct(spent, c.budget);
    const over = spent > c.budget;
    const left = c.budget - spent;
    return '<tr>' +
      '<td><span class="dot" style="background:' + c.color + '"></span>' + esc(c.label) + '</td>' +
      '<td><label class="sr" for="bud-' + c.id + '">' + esc(c.label) + '预算</label>' +
      '<input id="bud-' + c.id + '" class="num" type="number" min="0" step="10" value="' + c.budget + '" data-budget="' + c.id + '"></td>' +
      '<td>' + money(spent) + '</td>' +
      '<td><span class="bar"><i style="width:' + clamp(used, 0, 100) + '%;background:' + (over ? '#b23a2e' : c.color) + '"></i></span> ' + used + '%</td>' +
      '<td class="' + (over ? 'over' : '') + '">' + (over ? '超支 ' : '剩余 ') + money(Math.abs(left)) + '</td>' +
      '</tr>';
  }).join('');
  return '<h1>预算表 · ' + esc(monthLabel()) + '</h1>' +
    '<p class="lede">改任意一个分类的预算金额，合计与占比立刻重算。预算合计 ' + money(budget) +
    '，月收入 ' + money(income) + '，' + (budget <= income ? '还剩 ' + money(income - budget) + ' 未分配。' : '比收入多 ' + money(budget - income) + '，超了，要调一调。') + '</p>' +
    '<section class="card"><table class="tbl"><thead><tr><th>分类</th><th>月预算</th><th>已花</th><th>用了多少</th><th>结余</th></tr></thead>' +
    '<tbody>' + rows + '</tbody>' +
    '<tfoot><tr><td>合计</td><td>' + money(budget) + '</td><td>' + money(totalSpent() + totalSaved()) + '</td><td>' + pct(totalSpent() + totalSaved(), budget) + '%</td><td>' + money(budget - totalSpent() - totalSaved()) + '</td></tr></tfoot></table>' +
    '<p class="muted">提示：直接在“月预算”那一列改数字，改完点页面其他地方就保存了。</p>' +
    '<p><button class="btn" id="add-cat">+ 加一个分类</button> <button class="btn ghost" id="reset-data">恢复示例数据</button></p></section>';
}

function viewExpenses() {
  const filter = state._filter || 'all';
  const sort = state._sort || 'date-desc';
  const byCat = spentByCategory();
  const cats = state.categories;
  let list = state.expenses.slice();
  if (filter !== 'all') list = list.filter((e) => e.category === filter);
  if (sort === 'date-desc') list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.amount - a.amount));
  if (sort === 'date-asc') list.sort((a, b) => (a.date > b.date ? 1 : a.date < b.date ? -1 : b.amount - a.amount));
  if (sort === 'amount-desc') list.sort((a, b) => b.amount - a.amount);
  if (sort === 'amount-asc') list.sort((a, b) => a.amount - b.amount);
  const shown = list.reduce((s, e) => s + e.amount, 0);
  const opt = cats.map((c) =>
    '<option value="' + c.id + '"' + (filter === c.id ? ' selected' : '') + '>' + esc(c.label) + '（已花 ' + money(byCat[c.id] || 0) + '）</option>').join('');
  const rows = list.map((e) =>
    '<li><span>' + shortDate(e.date) + ' · ' + esc(e.label) + '</span>' +
    '<span class="tag" style="background:' + categoryOf(e.category).color + '">' + esc(categoryOf(e.category).label) + '</span>' +
    '<b>' + money(e.amount) + '</b>' +
    '<button class="del" data-del="' + e.id + '" aria-label="删除这笔">删除</button></li>').join('');
  return '<h1>支出记账</h1>' +
    '<p class="lede">本月共记 ' + state.expenses.length + ' 笔。筛选后合计 ' + money(shown) + '。</p>' +
    '<section class="card"><h2>记一笔</h2>' +
    '<form id="add-form" class="form">' +
    '<label>日期<input type="date" id="f-date" value="2026-11-26" required></label>' +
    '<label>分类<select id="f-cat">' + cats.map((c) => '<option value="' + c.id + '">' + esc(c.label) + '</option>').join('') + '</select></label>' +
    '<label>事项<input type="text" id="f-label" maxlength="30" placeholder="比如：超市买菜" required></label>' +
    '<label>金额（元）<input type="number" id="f-amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<button class="btn" type="submit">记上</button></form>' +
    '<p class="muted" id="form-msg"></p></section>' +
    '<section class="card"><h2>账本</h2>' +
    '<div class="toolbar"><label>分类 <select id="f-filter"><option value="all">全部</option>' + opt + '</select></label>' +
    '<label>排序 <select id="f-sort">' +
    '<option value="date-desc"' + (sort === 'date-desc' ? ' selected' : '') + '>日期从新到旧</option>' +
    '<option value="date-asc"' + (sort === 'date-asc' ? ' selected' : '') + '>日期从旧到新</option>' +
    '<option value="amount-desc"' + (sort === 'amount-desc' ? ' selected' : '') + '>金额从大到小</option>' +
    '<option value="amount-asc"' + (sort === 'amount-asc' ? ' selected' : '') + '>金额从小到大</option>' +
    '</select></label></div>' +
    (rows ? '<ul class="rows">' + rows + '</ul>' : '<p>这个分类下还没有记录。</p>') +
    '</section>';
}

function viewSavings() {
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSavedNow = state.goals.reduce((s, g) => s + g.saved, 0);
  const cards = state.goals.map((g) => {
    const p = pct(g.saved, g.target);
    return '<section class="card"><h2>' + esc(g.label) + '</h2>' +
      '<p class="big">' + money(g.saved) + ' <span class="muted">/ ' + money(g.target) + '</span></p>' +
      '<p><span class="bar big-bar"><i style="width:' + clamp(p, 0, 100) + '%"></i></span></p>' +
      '<p class="muted">' + p + '% · 还差 ' + money(Math.max(0, g.target - g.saved)) + ' · ' + esc(g.note) + '</p>' +
      '<form class="form inline" data-goal="' + g.id + '">' +
      '<label>存入<input type="number" min="1" step="1" placeholder="金额" required></label>' +
      '<button class="btn" type="submit">存入</button></form>' +
      '<p><label>调整目标 <input class="num" type="number" min="100" step="100" value="' + g.target + '" data-goal-target="' + g.id + '"> 元</label></p>' +
      '</section>';
  }).join('');
  return '<h1>储蓄目标</h1>' +
    '<p class="lede">四个目标一共要存 ' + money(totalTarget) + '，已经存了 ' + money(totalSavedNow) + '（' + pct(totalSavedNow, totalTarget) + '%）。每月定投 ' + money(totalSaved()) + '，按这个速度，离目标越来越近。</p>' +
    '<div class="grid-2">' + cards + '</div>' +
    '<section class="card"><h2>加一个新目标</h2>' +
    '<form id="goal-form" class="form">' +
    '<label>目标名字<input type="text" id="g-label" maxlength="20" placeholder="比如：装修基金" required></label>' +
    '<label>目标金额（元）<input type="number" id="g-target" min="100" step="100" placeholder="10000" required></label>' +
    '<label>已存（元）<input type="number" id="g-saved" min="0" step="1" value="0"></label>' +
    '<button class="btn" type="submit">加上</button></form>' +
    '<p class="muted" id="goal-msg"></p></section>';
}

function viewBills() {
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const paidSum = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const rows = state.bills.slice().sort((a, b) => a.dueDay - b.dueDay).map((b) =>
    '<li><span>' + esc(b.label) + ' · 每月 ' + b.dueDay + ' 日 <span class="muted">' + esc(b.note) + '</span></span>' +
    '<b>' + money(b.amount) + '</b>' +
    '<button class="btn small ' + (b.paid ? 'ghost' : '') + '" data-bill="' + b.id + '">' + (b.paid ? '已付 ✓' : '标记已付') + '</button></li>').join('');
  const surplus = state.months.map((m) => m.income - m.spent);
  const avgSurplus = Math.round(surplus.reduce((s, x) => s + x, 0) / surplus.length);
  return '<h1>账单提醒 · 月度对比</h1>' +
    '<p class="lede">本月固定账单 ' + state.bills.length + ' 笔，共 ' + money(total) + '，已付 ' + money(paidSum) + '，待付 ' + money(total - paidSum) + '。</p>' +
    '<section class="card"><h2>本月账单（按到期日排）</h2><ul class="rows">' + rows + '</ul>' +
    '<p class="muted">点“标记已付”会把账单打勾，刷新页面还在——存在你自己的浏览器里。</p></section>' +
    '<section class="card"><h2>近六个月收入 vs 支出</h2>' + bars(state.months, 560, 260) +
    '<p class="legend-line"><i style="background:#2f6f6a"></i>收入 <i style="background:#c96f2e"></i>支出 <span class="muted">* 11 月截至 26 日，未满月；支出不含储蓄划转</span></p>' +
    '<ul class="rows">' + state.months.map((m, i) =>
      '<li><span>' + esc(m.month) + (m.partial ? '（未满月）' : '') + '</span><span>收入 ' + money(m.income) + '</span><span>支出 ' + money(m.spent) + '</span><b>结余 ' + money(surplus[i]) + '</b></li>').join('') + '</ul>' +
    '<p>六个月平均每月结余 <b>' + money(avgSurplus) + '</b>。花得最少的是 8 月（' + money(12860) + '），花得最多的是 10 月（' + money(14320) + '）。</p></section>';
}

const VIEWS = {
  '/overview': viewOverview,
  '/budget': viewBudget,
  '/expenses': viewExpenses,
  '/savings': viewSavings,
  '/bills': viewBills,
};

function render() {
  const hash = location.hash || '#/overview';
  const route = hash.replace(/^#/, '') || '/overview';
  const view = VIEWS[route] || VIEWS['/overview'];
  setActiveNav(VIEWS[route] ? route : '/overview');
  app.innerHTML = view();
  window.scrollTo(0, 0);
}

// ---- 交互 ----

document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.matches('[data-budget]')) {
    const cat = state.categories.find((c) => c.id === t.dataset.budget);
    if (cat) {
      cat.budget = Math.max(0, Math.round(Number(t.value) || 0));
      saveState();
      render();
    }
  }
  if (t.matches('[data-goal-target]')) {
    const g = state.goals.find((x) => x.id === t.dataset.goalTarget);
    if (g) {
      g.target = Math.max(100, Math.round(Number(t.value) || g.target));
      saveState();
      render();
    }
  }
  if (t.id === 'f-filter') {
    state._filter = t.value;
    saveState();
    render();
  }
  if (t.id === 'f-sort') {
    state._sort = t.value;
    saveState();
    render();
  }
});

document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const form = ev.target;
  if (form.id === 'add-form') {
    const date = document.getElementById('f-date').value;
    const category = document.getElementById('f-cat').value;
    const label = document.getElementById('f-label').value.trim();
    const amount = Number(document.getElementById('f-amount').value);
    const msg = document.getElementById('form-msg');
    if (!date || !label || !(amount > 0)) {
      msg.textContent = '日期、事项和金额都要填，金额要大于 0。';
      return;
    }
    state.expenses.push({ id: uid('e'), date, category, label, amount: Math.round(amount * 100) / 100 });
    saveState();
    render();
    const after = document.getElementById('form-msg');
    if (after) after.textContent = '记好了：' + label + ' ' + money(amount) + '。';
  }
  if (form.id === 'goal-form') {
    const label = document.getElementById('g-label').value.trim();
    const target = Number(document.getElementById('g-target').value);
    const saved = Number(document.getElementById('g-saved').value) || 0;
    const msg = document.getElementById('goal-msg');
    if (!label || !(target > 0)) {
      msg.textContent = '目标名字和金额都要填，金额要大于 0。';
      return;
    }
    state.goals.push({ id: uid('g'), label, target: Math.round(target), saved: Math.round(saved), note: '刚立的目标' });
    saveState();
    render();
    const after = document.getElementById('goal-msg');
    if (after) after.textContent = '新目标「' + label + '」加上了。';
  }
  if (form.dataset.goal) {
    const g = state.goals.find((x) => x.id === form.dataset.goal);
    const input = form.querySelector('input');
    const amount = Number(input.value);
    if (g && amount > 0) {
      g.saved = Math.round((g.saved + amount) * 100) / 100;
      saveState();
      render();
    }
  }
});

document.addEventListener('click', (ev) => {
  const t = ev.target;
  if (t.matches('[data-del]')) {
    state.expenses = state.expenses.filter((e) => e.id !== t.dataset.del);
    saveState();
    render();
  }
  if (t.matches('[data-bill]')) {
    const b = state.bills.find((x) => x.id === t.dataset.bill);
    if (b) {
      b.paid = !b.paid;
      saveState();
      render();
    }
  }
  if (t.id === 'add-cat') {
    const name = window.prompt('新分类叫什么？（比如：宠物）');
    if (!name || !name.trim()) return;
    const budget = Number(window.prompt('这个分类每月预算多少元？', '500')) || 0;
    const colors = ['#5b7fa6', '#a05a7a', '#6a8f5f', '#b07a2e', '#7a6fb0'];
    state.categories.push({
      id: uid('c'),
      label: name.trim().slice(0, 8),
      budget: Math.max(0, Math.round(budget)),
      color: colors[state.categories.length % colors.length],
      icon: '•',
    });
    saveState();
    render();
  }
  if (t.id === 'reset-data') {
    if (window.confirm('确定恢复成最初的示例数据吗？你的改动会丢掉。')) {
      try {
        localStorage.removeItem(STORE_KEY);
      } catch (e) {
        // 忽略
      }
      state = defaultState();
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
