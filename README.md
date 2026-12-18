# 兰州市新佰通通讯 · 手机渠道报价网站

- 域名：**xinbaitong.cn**（阿里云购买，Cloudflare 解析 + Cloudflare Pages 托管）
- 代码仓库：GitHub `fengzhipan/xinbaitong`（`main` 分支）
- 技术：纯静态 HTML + CSS + 原生 JavaScript，**不用 WordPress**，无后端、无构建步骤

## 目录结构

```
index.html         首页（今日报价：筛选、搜索、报价卡片、联系我们）
rules.html         报价规则页
assets/style.css   样式
assets/app.js      前端渲染逻辑（读 data/quotes.js）
data/quotes.js     ★ 每日报价数据（日常只改这一个文件）
```

## 每天怎么更新报价（两种方式任选）

### 方式 A：直接在 GitHub 网页上改（最简单）

1. 打开 `data/quotes.js`，点右上角铅笔图标 **Edit**。
2. 改 `updatedAt` 为当天日期时间，例如 `"2026-12-19 09:30"`。
3. 在 `items` 里按格式增删改报价，例如：

   ```js
   { "brand": "苹果", "cat": "手机", "name": "苹果18Pro 256GB 黑色", "price": 9340, "tag": "原封", "isNew": true },
   ```

4. 点右上角 **Commit changes…** 保存（直接提交到 `main`）。
5. Cloudflare Pages 监听到 `main` 有新提交会自动重新发布，约 1 分钟后生效。

### 方式 B：本地改完再上传

自己用编辑器改 `data/quotes.js` 后，在 GitHub 页面 `Add file → Upload files` 上传同名文件覆盖，提交即可。

## 字段说明（`data/quotes.js`）

| 字段 | 说明 |
| --- | --- |
| `updatedAt` | 报价更新时间，显示在顶部「报价更新：…」 |
| `sample` | `true` 时页面顶部显示「示例数据」提示；换成真实报价后改成 `false` |
| `site.phone` | 联系电话（显示在「联系我们」，卡片「电话咨询」自动拨号） |
| `site.wechat` | 微信号（卡片「复制微信」、联系我们「复制微信号」） |
| `site.address` | 地址（例如：兰州市城关区 xx 路 xx 号） |
| `site.hours` | 营业时间（例如：09:00 - 19:00） |
| `items[].brand` | 品牌：苹果 / 华为 / 荣耀 / 小米 / vivo / OPPO / 一加 / 三星 / 大疆 / 其他 |
| `items[].cat` | 分类：手机 / 平板 / 手表/穿戴 / 耳机/音响 / 配件 |
| `items[].name` | 型号全称（容量、颜色、版本写清楚） |
| `items[].price` | 纯数字价格（不要带 ￥ 和逗号） |
| `items[].tag` | 渠道：`原封` 或 `激活`（可省略） |
| `items[].isNew` / `items[].hot` | 可选，`true` 时卡片会显示「新款」/「热销」标记 |

> 注意：每条报价用 `{ }` 包住，条目之间用英文逗号 `,` 隔开，最后一条后面不要加逗号；引号必须是英文双引号 `"`。

## 部署（Cloudflare Pages）

- 仓库 `main` 分支已连接到 Cloudflare Pages 项目，提交代码后自动部署。
- 自定义域名：`xinbaitong.cn`（在 Cloudflare 账户 `742909357@qq.com` 的 zone `xinbaitong.cn` 下）。

## 本地预览

直接用浏览器双击打开 `index.html` 即可（无需服务器）。

修改 `assets/app.js` / `assets/style.css` 后建议在浏览器按 `Ctrl + F5` 强制刷新。