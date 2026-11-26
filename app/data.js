// 示例家庭数据：虚构的“林家”三口之家 2026 年 11 月月度预算。
// 所有数字均为演示用的虚构数字，各项收支加总自洽，可在页面上验算。
// 收入合计 18000.00；预算合计 18000.00；11 月已记支出合计 8865.50。

export const HOUSEHOLD = {
  name: '林家',
  members: '夫妻 + 1 个孩子',
  month: '2026 年 11 月',
  currency: '¥',
  note: '示例数据 · 虚构家庭，仅用于演示',
};

export const INCOME = [
  { id: 'inc-salary', label: '工资收入', amount: 15000, note: '夫妻两人税后工资' },
  { id: 'inc-side', label: '副业收入', amount: 2500, note: '周末兼职与接单' },
  { id: 'inc-other', label: '其他收入', amount: 500, note: '利息与红包等' },
];

export const CATEGORIES = [
  { id: 'housing', label: '住房', budget: 4500, color: '#2f6f6a', icon: '⌂' },
  { id: 'food', label: '餐饮', budget: 3000, color: '#c96f2e', icon: '◍' },
  { id: 'transport', label: '交通', budget: 800, color: '#4a7fb5', icon: '➤' },
  { id: 'daily', label: '日用', budget: 1200, color: '#7a9a4d', icon: '✿' },
  { id: 'education', label: '教育', budget: 1500, color: '#8a6fb8', icon: '✎' },
  { id: 'fun', label: '娱乐', budget: 600, color: '#c25b7a', icon: '♪' },
  { id: 'health', label: '医疗', budget: 500, color: '#3f8f8a', icon: '+' },
  { id: 'saving', label: '储蓄', budget: 3500, color: '#b8862e', icon: '◆' },
  { id: 'other', label: '其他', budget: 900, color: '#8a8f98', icon: '•' },
  { id: 'flex', label: '机动', budget: 1500, color: '#a89a7a', icon: '∼' },
];

// 11 月已记支出（截至 11 月 26 日）。分类小计：
// 住房 4500.00 / 餐饮 1858.70 / 交通 512.00 / 日用 320.30 / 教育 1227.00
// 娱乐 269.00 / 医疗 86.50 / 其他 92.00 / 储蓄 3500.00 / 机动 0.00
// 支出合计（不含储蓄划转）8865.50；含储蓄划转 12365.50。
export const EXPENSES = [
  { id: 'e01', date: '2026-11-01', category: 'housing', label: '11 月房租', amount: 4500 },
  { id: 'e02', date: '2026-11-02', category: 'transport', label: '地铁月卡充值', amount: 100 },
  { id: 'e03', date: '2026-11-03', category: 'food', label: '超市周采购', amount: 486.2 },
  { id: 'e04', date: '2026-11-04', category: 'education', label: '孩子网课一期', amount: 299 },
  { id: 'e05', date: '2026-11-05', category: 'daily', label: '日用品补货', amount: 156.8 },
  { id: 'e06', date: '2026-11-05', category: 'saving', label: '定投转入储蓄账户', amount: 3500 },
  { id: 'e07', date: '2026-11-06', category: 'food', label: '菜市场买菜', amount: 132.5 },
  { id: 'e08', date: '2026-11-07', category: 'fun', label: '音乐会员月费', amount: 15 },
  { id: 'e09', date: '2026-11-08', category: 'food', label: '外卖晚餐', amount: 58 },
  { id: 'e10', date: '2026-11-09', category: 'transport', label: '雨天打车', amount: 32 },
  { id: 'e11', date: '2026-11-10', category: 'fun', label: '周末看电影', amount: 96 },
  { id: 'e12', date: '2026-11-11', category: 'education', label: '儿童绘本两册', amount: 128 },
  { id: 'e13', date: '2026-11-12', category: 'food', label: '超市周采购', amount: 412.8 },
  { id: 'e14', date: '2026-11-13', category: 'health', label: '药店买感冒药', amount: 86.5 },
  { id: 'e15', date: '2026-11-14', category: 'daily', label: '洗衣液与纸巾', amount: 89 },
  { id: 'e16', date: '2026-11-15', category: 'food', label: '家庭聚餐', amount: 268 },
  { id: 'e17', date: '2026-11-16', category: 'transport', label: '地铁月卡充值', amount: 100 },
  { id: 'e18', date: '2026-11-17', category: 'other', label: '理发', amount: 68 },
  { id: 'e19', date: '2026-11-18', category: 'education', label: '兴趣班学费', amount: 800 },
  { id: 'e20', date: '2026-11-19', category: 'food', label: '外卖午餐', amount: 46.5 },
  { id: 'e21', date: '2026-11-20', category: 'transport', label: '汽车加油', amount: 280 },
  { id: 'e22', date: '2026-11-21', category: 'daily', label: '清洁用品', amount: 74.5 },
  { id: 'e23', date: '2026-11-22', category: 'food', label: '菜市场买菜', amount: 98.3 },
  { id: 'e24', date: '2026-11-23', category: 'fun', label: '桌游一盒', amount: 158 },
  { id: 'e25', date: '2026-11-24', category: 'other', label: '快递寄件', amount: 24 },
  { id: 'e26', date: '2026-11-25', category: 'food', label: '超市周采购', amount: 356.4 },
];

export const GOALS = [
  { id: 'g1', label: '应急基金', target: 30000, saved: 18600, note: '够全家 3 个月开销' },
  { id: 'g2', label: '家庭旅行', target: 8000, saved: 5200, note: '明年春天去海边' },
  { id: 'g3', label: '换车基金', target: 60000, saved: 12400, note: '两年内存够首付' },
  { id: 'g4', label: '孩子教育金', target: 50000, saved: 21000, note: '每年固定存一笔' },
];

export const BILLS = [
  { id: 'b1', label: '房租', amount: 4500, dueDay: 1, paid: true, note: '每月 1 日' },
  { id: 'b2', label: '物业费', amount: 210, dueDay: 5, paid: true, note: '每月 5 日' },
  { id: 'b3', label: '宽带费', amount: 129, dueDay: 10, paid: true, note: '每月 10 日' },
  { id: 'b4', label: '水电燃气', amount: 320, dueDay: 15, paid: true, note: '每月 15 日，按表计费' },
  { id: 'b5', label: '兴趣班学费', amount: 800, dueDay: 18, paid: true, note: '每月 18 日' },
  { id: 'b6', label: '手机话费', amount: 158, dueDay: 20, paid: true, note: '每月 20 日，两人套餐' },
  { id: 'b7', label: '家庭保险', amount: 486, dueDay: 28, paid: false, note: '每月 28 日，别忘了' },
];

export const MONTHS = [
  { month: '6 月', income: 17500, spent: 13240 },
  { month: '7 月', income: 18000, spent: 14105 },
  { month: '8 月', income: 18000, spent: 12860 },
  { month: '9 月', income: 18500, spent: 13980 },
  { month: '10 月', income: 18000, spent: 14320 },
  { month: '11 月', income: 18000, spent: 8865.5, partial: true },
];
