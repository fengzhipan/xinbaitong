# 兰州市新佰通通讯 · 手机渠道报价网站

- 域名：**xinbaitong.cn**（也可访问 www.xinbaitong.cn；阿里云购买，Cloudflare 解析 + Cloudflare Pages 托管）
- 代码仓库：GitHub `fengzhipan/xinbaitong`（`main` 分支）→ 已连接 Cloudflare Pages，提交后自动部署
- 技术：纯静态 HTML + CSS + 原生 JavaScript，**不用 WordPress**，无后端、无构建步骤

## 目录结构

```
index.html          首页（今日报价：筛选、搜索、报价卡片、联系我们）
rules.html          报价规则页
404.html            404 页面
robots.txt          搜索引擎抓取允许
assets/style.css    样式
assets/app.js       前端渲染逻辑（读 data/quotes.js）
data/quotes.js      ★ 每日报价数据（日常只改这一个文件）
```

## 每天怎么更新报价（推荐：脚本自动，勿手改）

每天 11:00 由定时任务自动执行：读会员会话 → 抓八方全量 → 清洗归一 → 写 `data/quotes.js` + `data/quotes.json` → 推送 GitHub → Cloudflare Pages 1 分钟内生效。

### 手动补跑（异常时）

```
node _bftx_login.js --check          # 判断会话是否还是会员态
node _bftx_login.js --start          # 拉会话 + 下载验证码图，读图后
node _bftx_login.js --sign 1234      # 提交验证码完成登录
node _scrape_bftx.js                 # 抓取并写数据（非会员态会直接中止）
node _push.js data/quotes.js         # 推送（自动带上 quotes.json）
```

### 方式 C：应急直接改数据文件

1. 打开 `data/quotes.js`，点铅笔图标 **Edit**。
2. 改 `updatedAt` 为当天日期时间，例如 `"2026-12-19 11:05"`。
3. 按格式增删改报价，例如：

   ```js
   {"brand":"苹果","cat":"手机","name":"苹果18Pro 256GB 黑色","price":9340,"tag":"原封"},
   ```

4. 点右上角 **Commit changes…** 保存（直接提交到 `main`）。
5. Cloudflare Pages 监听到 `main` 有新提交会自动重新发布，约 1 分钟后生效。

### 方式 D：本地改完再上传

自己用编辑器改 `data/quotes.js` 后，在 GitHub 页面 `Add file → Upload files` 上传同名文件覆盖，提交即可。

## 字段说明（`data/quotes.js`）

| 字段 | 说明 |
| --- | --- |
| `updatedAt` | 报价更新时间，显示在顶部「报价更新：…」 |
| `sample` | `true` 时页面顶部显示「示例数据」提示；真实报价为 `false` |
| `site.contact` | 联系人：`冯治攀` |
| `site.phone` | 联系电话：`18194303339`（显示在「联系我们」，卡片「电话咨询」自动拨号） |
| `site.wechat` | 微信号；与 `site.phone` 相同时页面显示「微信同号」，卡片「微信咨询」复制该号 |
| `site.address` | 地址：兰州市城关区华德大厦2楼B03 |
| `site.hours` | 营业时间：09:00 - 21:00 |
| `items[].brand` | 品牌：苹果 / 华为 / 荣耀 / 小米 / vivo / OPPO / 摩托罗拉 / 三星 / 大疆 / 小度 … |
| `items[].cat` | 分类：手机 / 平板 / 手表/穿戴 / 耳机/音响 / 配件 / 电脑 / 智能/生态 |
| `items[].name` | 型号全称（容量、颜色、版本写清楚） |
| `items[].price` | 纯数字价格（不要带 ￥ 和逗号） |
| `items[].tag` | 渠道：`原封` / `激活` / `国补`，可留空 `""` |
| `items[].isNew` / `items[].hot` | 可选，`true` 时卡片显示「新款」/「热销」标记 |

> 注意：每条报价用 `{ }` 包住，条目之间用英文逗号 `,` 隔开，最后一条后面不要逗号；引号必须是英文双引号 `"`。

## 当前数据

- 数据源：**兰州八方**（`http://www.lzbftx.vip/quoteList.action`），以**会员账号**登录后抓取会员价（比游客价低约 80 元）。脚本：`_bftx_login.js`（两段式登录，验证码读图）+ `_scrape_bftx.js`（全量抓取并归一品牌/分类/渠道，剔除带 `*` 的缺货停报）。
- 更新节奏：每天 **11:00** 抓价并推送（定时任务），**12:00** 生成苹果 / 华为两张 xlsx 发到微信「文件传输助手」。
- 当前量级：约 2270+ 条在售型号（苹果约 234、华为约 659、荣耀约 274、小米约 682 等）。
- 联系方式：兰州市新佰通通讯，联系人 冯治攀，电话 18194303339，微信同号。

## 部署（Cloudflare Pages）

- 仓库 `main` 分支已连接到 Cloudflare Pages 项目 `xinbaitong`，提交代码后自动部署。
- 自定义域名：`xinbaitong.cn`（主）、`www.xinbaitong.cn`；Cloudflare 账户 `742909357@qq.com`，zone `xinbaitong.cn`。

## 本地预览

直接用浏览器双击打开 `index.html` 即可（无需服务器）。