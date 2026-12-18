/* =====================================================================
 * 兰州市新佰通通讯 · 手机渠道报价数据
 * ---------------------------------------------------------------------
 * 【每天怎么改报价】
 *   1. 打开 GitHub 仓库里的这个文件（data/quotes.js），点右上角铅笔「Edit」。
 *   2. 把 updatedAt 改成今天的日期时间（例如 "2026-12-19 09:30"）。
 *   3. 在 items 里按同样格式增 / 删 / 改每一行报价。
 *   4. 点右上角「Commit changes」保存，等 1 分钟左右 Cloudflare 自动重新发布。
 *
 * 【字段说明】（每条用大括号 { } 包起来，条目之间用英文逗号 , 隔开）
 *   brand  品牌：苹果 / 华为 / 荣耀 / 小米 / vivo / OPPO / 一加 / 三星 / 大疆 / 其他
 *   cat    分类：手机 / 平板 / 手表/穿戴 / 耳机/音响 / 配件
 *   name   型号全称（写清楚容量、颜色、版本，例如：苹果18Pro(3715) 256GB 黑色）
 *   price  价格：纯数字，不要带 ￥ 和逗号（例如 9340）
 *   tag    渠道：原封 / 激活 （不写则只显示品牌与分类）
 *   isNew  可选：新款写 true（会在卡片上标「新款」）
 *   hot    可选：热销写 true（会在卡片上标「热销」）
 *
 * 【联系方式】
 *   phone / wechat / address / hours 填好之后，页面上的「联系我们」、
 *   卡片上的「电话咨询 / 复制微信」按钮会自动生效。
 * ===================================================================== */

window.QUOTES_DATA = {
  "updatedAt": "2026-12-18 16:30",
  "sample": true,

  "site": {
    "phone": "",
    "wechat": "",
    "address": "甘肃 · 兰州",
    "hours": ""
  },

  "items": [
    { "brand": "苹果", "cat": "手机", "name": "苹果17(3521) 256G 白色", "price": 5650, "tag": "原封", "isNew": true, "hot": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果17(3521) 256G 黑色", "price": 5640, "tag": "原封", "isNew": true, "hot": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果17(3521) 256G 青雾蓝色", "price": 5650, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果17(3521) 256G 薰衣草紫色", "price": 5650, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果17(3521) 256G 鼠尾草绿色", "price": 5650, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果17(3521) 256G 白色 兰州激活", "price": 5480, "tag": "激活" },
    { "brand": "苹果", "cat": "手机", "name": "苹果17(3521) 512G 黑色", "price": 7730, "tag": "原封" },
    { "brand": "苹果", "cat": "手机", "name": "苹果17(3521) 512G 白色", "price": 7730, "tag": "原封" },
    { "brand": "苹果", "cat": "手机", "name": "苹果17Pro(3524) 256G 银色 兰州激活", "price": 7810, "tag": "激活" },
    { "brand": "苹果", "cat": "手机", "name": "苹果18Pro(3715) 256GB 黑色", "price": 9340, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果18Pro(3715) 256GB 银色", "price": 9390, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果18Pro(3715) 256GB 酒红色", "price": 9280, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果18Pro(3715) 256GB 冰川蓝色", "price": 9360, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果18Pro(3715) 512GB 黑色", "price": 11250, "tag": "原封" },
    { "brand": "苹果", "cat": "手机", "name": "苹果18Pro(3715) 512GB 银色", "price": 11260, "tag": "原封" },
    { "brand": "苹果", "cat": "手机", "name": "苹果18Pro(3715) 1TB 黑色", "price": 14730, "tag": "原封" },
    { "brand": "苹果", "cat": "手机", "name": "苹果18ProMax(3718) 1TB 酒红色", "price": 15830, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果18ProMax(3718) 1TB 冰川蓝色", "price": 15600, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果18ProMax(3718) 2TB 黑色", "price": 18560, "tag": "原封" },
    { "brand": "苹果", "cat": "手机", "name": "苹果18ProMax(3718) 2TB 银色", "price": 18560, "tag": "原封" },
    { "brand": "苹果", "cat": "手机", "name": "苹果18ProMax(3718) 2TB 酒红色 兰州激活", "price": 19230, "tag": "激活" },
    { "brand": "苹果", "cat": "手机", "name": "苹果Duo(3721) 256GB 黑色", "price": 15400, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果Duo(3721) 256GB 白色", "price": 15480, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手机", "name": "苹果Duo(3721) 512GB 黑色", "price": 17030, "tag": "原封" },
    { "brand": "苹果", "cat": "手机", "name": "苹果Duo(3721) 1TB 黑色", "price": 21180, "tag": "原封" },

    { "brand": "苹果", "cat": "手表/穿戴", "name": "26款苹果手表SE3 40毫米午夜色 海军蓝运动表带", "price": 1760, "tag": "原封" },
    { "brand": "苹果", "cat": "手表/穿戴", "name": "26款苹果手表SE3 44毫米星光色 沙砾色运动表带", "price": 1990, "tag": "原封" },
    { "brand": "苹果", "cat": "手表/穿戴", "name": "25款苹果手表S11 42毫米亮黑色 黑色运动表带", "price": 2200, "tag": "激活" },
    { "brand": "苹果", "cat": "手表/穿戴", "name": "26款苹果手表S12 42毫米深空灰色 海军蓝运动表带", "price": 2500, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "手表/穿戴", "name": "26款苹果手表S12 46毫米黑色 黑色运动表带", "price": 2880, "tag": "原封", "isNew": true },

    { "brand": "苹果", "cat": "耳机/音响", "name": "24款苹果AirPods 四代无线耳机(P63)", "price": 695, "tag": "原封" },
    { "brand": "苹果", "cat": "耳机/音响", "name": "26款苹果AirPods 五代蓝牙耳机(FW4)", "price": 885, "tag": "原封", "isNew": true },
    { "brand": "苹果", "cat": "耳机/音响", "name": "25款苹果AirPods 3代Pro无线耳机(HP4)", "price": 1295, "tag": "原封" },
    { "brand": "苹果", "cat": "耳机/音响", "name": "26款苹果AirPods Max 2代 午夜色(WN4)", "price": 3220, "tag": "原封", "isNew": true },

    { "brand": "苹果", "cat": "配件", "name": "苹果原装EarPods耳机 USB-C(JY3)", "price": 125, "tag": "原封" },
    { "brand": "苹果", "cat": "配件", "name": "苹果原装追踪器 AirTag 单件(532)", "price": 220, "tag": "原封" },
    { "brand": "苹果", "cat": "配件", "name": "苹果40W动态电源适配器 USB-C", "price": 310, "tag": "原封" },
    { "brand": "苹果", "cat": "配件", "name": "苹果35W双USB-C小型电源适配器", "price": 380, "tag": "原封" },
    { "brand": "苹果", "cat": "配件", "name": "苹果70W USB-C电源适配器", "price": 380, "tag": "原封" },
    { "brand": "苹果", "cat": "配件", "name": "苹果国行妙控鼠标 白色 三代 原封", "price": 460, "tag": "原封" },

    { "brand": "华为", "cat": "手机", "name": "华为 Mate 70 12+512 曜金黑", "price": 5899, "tag": "原封", "hot": true },
    { "brand": "华为", "cat": "手机", "name": "华为 Mate 70 Pro 12+512 墨玉黑", "price": 6999, "tag": "原封", "isNew": true },
    { "brand": "华为", "cat": "手机", "name": "华为 Mate X6 12+512 羽砂黑", "price": 11999, "tag": "原封" },
    { "brand": "华为", "cat": "手机", "name": "华为 nova 13 12+256 星河紫", "price": 2599, "tag": "原封" },
    { "brand": "华为", "cat": "平板", "name": "华为 MatePad Pro 13.2 12+512 雅川青", "price": 5199, "tag": "原封" },
    { "brand": "华为", "cat": "耳机/音响", "name": "华为 FreeBuds Pro 4 真无线耳机 釉白", "price": 1299, "tag": "原封" },

    { "brand": "荣耀", "cat": "手机", "name": "荣耀 Magic7 12+256 绒黑色", "price": 4499, "tag": "原封", "isNew": true },
    { "brand": "荣耀", "cat": "手机", "name": "荣耀 Magic7 Pro 12+512 天际蓝", "price": 5699, "tag": "原封" },
    { "brand": "荣耀", "cat": "手机", "name": "荣耀 300 12+256 墨玉青", "price": 2299, "tag": "原封" },
    { "brand": "荣耀", "cat": "平板", "name": "荣耀 MagicPad 2 12+256 苍苔绿", "price": 2999, "tag": "原封" },

    { "brand": "小米", "cat": "手机", "name": "小米 15 12+256 黑色", "price": 4299, "tag": "原封", "isNew": true },
    { "brand": "小米", "cat": "手机", "name": "小米 15 Pro 12+512 白色", "price": 5499, "tag": "原封" },
    { "brand": "小米", "cat": "手机", "name": "小米 14 12+256 岩灰", "price": 3299, "tag": "原封" },
    { "brand": "小米", "cat": "手机", "name": "红米 K80 12+256 雪岩白", "price": 2499, "tag": "原封", "hot": true },

    { "brand": "vivo", "cat": "手机", "name": "vivo X200 12+256 钛色", "price": 3999, "tag": "原封" },
    { "brand": "vivo", "cat": "手机", "name": "vivo X200 Pro 16+512 辰夜黑", "price": 5499, "tag": "原封", "isNew": true },
    { "brand": "vivo", "cat": "手机", "name": "vivo S20 12+256 凤羽金", "price": 2299, "tag": "原封" },

    { "brand": "OPPO", "cat": "手机", "name": "OPPO Find X8 12+256 浮光白", "price": 3999, "tag": "原封" },
    { "brand": "OPPO", "cat": "手机", "name": "OPPO Find X8 Pro 16+512 星野黑", "price": 5999, "tag": "原封" },
    { "brand": "OPPO", "cat": "手机", "name": "OPPO A5 Pro 12+256 松翠绿", "price": 1699, "tag": "原封" },

    { "brand": "一加", "cat": "手机", "name": "一加 13 12+256 黑曜星辰", "price": 4299, "tag": "原封" },
    { "brand": "三星", "cat": "手机", "name": "三星 Galaxy S25 Ultra 12+512 钛银蓝", "price": 8999, "tag": "原封", "isNew": true },
    { "brand": "大疆", "cat": "配件", "name": "大疆 Osmo Pocket 3 全能套装", "price": 3499, "tag": "原封" }
  ]
};