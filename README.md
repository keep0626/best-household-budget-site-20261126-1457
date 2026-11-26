# 家计本 · 家庭预算

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/keep0626/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/keep0626/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

一个家庭的月度预算工具站：纯静态文件，没有构建步骤，用任意静态服务器把 `app/` 当根目录 serve 起来就能打开，桌面和手机都行，零网络请求。

## 能干什么

- **总览**：月度收入、已支出、已储蓄、还剩可支配四张卡片，支出环形图、最近记账、储蓄进度与待付账单一眼看完。
- **预算**：十个分类的预算表，直接改金额就实时重算合计、占比与结余，还能加分类、恢复示例数据。
- **记账**：记一笔支出（日期、分类、事项、金额），按分类筛选、按日期或金额排序、能删除，分类汇总跟着变。
- **储蓄目标**：四个目标各有进度条，可以存入一笔、调整目标金额，还能立新目标。
- **账单与对比**：本月固定账单按到期日排，能逐个标记已付；近六个月收入 vs 支出柱状图与每月结余。

页面里的家庭与数字是虚构示例（林家三口，2026 年 11 月，月收入 ¥18,000），各项收支加总自洽；改动只存在你自己的浏览器里（localStorage），不上传、不跨设备同步。

## 怎么打开

```sh
cd app && python3 -m http.server 8080
```

然后打开 `http://localhost:8080/`。也可以直接用任意静态服务器托管 `app/`。

## 文件

- `app/index.html` — 页面骨架与导航
- `app/app.js` — 路由、渲染与全部交互逻辑
- `app/data.js` — 示例家庭数据（收入、预算分类、支出、储蓄目标、账单、六个月对比）
- `app/charts.js` — 手写 SVG 图表（环形图、柱状图）
- `app/format.js` — 金额与日期格式化
- `app/style.css` — 全部样式
- `main.ts` — 交卷程序：复制 `app/` 与 `screenshots/` 到输出目录并写 `dossier.json`
- `vendor/makefun-frontend.ts` — kit 自带的 dossier 库，原样未改

## 参赛

比赛：[best-household-budget-site-20261126-1457](https://make.fun/c/best-household-budget-site-20261126-1457)（make.fun，做最好的家庭预算网站）。

本地验证交卷程序：

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT，见 [LICENSE](LICENSE)。
