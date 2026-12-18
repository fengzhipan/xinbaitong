/* =====================================================================
 * 新佰通报价站 · 每日抓价脚本（Node 18+，无需安装依赖）
 * 用法：node _update_quotes.js
 * 作用：从渠道接口 https://wnsm.store/api/products 拉当日全量报价，
 *       重新生成 data/quotes.js（保留原文件头注释与 site 联系方式）。
 * 说明：兰州八方（lzbftx.vip）前台价格需会员登录才显示，游客只能看到型号，
 *       所以这里用与之同源的渠道接口取价；若有八方账号可再切换。
 * ===================================================================== */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, 'data', 'quotes.js');
const API = 'https://wnsm.store/api/products';

const CAT = {
  phone: '手机',
  tablet: '平板',
  watch: '手表/穿戴',
  audio: '耳机/音响',
  accessory: '配件',
  computer: '电脑',
  smart: '智能/生态',
};

/* 接口的 brand 是英文代码，category 是上游细分叫法（华为融合 / 苹果手表…），
   站上按统一品牌名归组，避免品牌惨不齐。 */
const BRAND = {
  apple: '苹果',
  huawei: '华为',
  honor: '荣耀',
  xiaomi: '小米',
  vivo: 'vivo',
  oppo: 'OPPO',
  motorola: '摩托罗拉',
  samsung: '三星',
  dji: '大疆',
  xiaodu: '小度',
  nokia: '诺基亚',
  skg: 'SKG',
  baihe: '百合',
  andun: '安盾',
};

function readSite(text) {
  const start = text.indexOf('window.QUOTES_DATA');
  const braceAt = text.indexOf('{', start);
  const endAt = text.lastIndexOf('}');
  try {
    const obj = JSON.parse(text.slice(braceAt, endAt + 1));
    return obj.site || {};
  } catch (e) {
    return null;
  }
}

async function main() {
  const old = fs.readFileSync(DATA_FILE, 'utf8');
  const headEnd = old.indexOf('window.QUOTES_DATA');
  const header = old.slice(0, headEnd);
  const site = readSite(old) || {
    contact: '冯治攀',
    phone: '18194303339',
    wechat: '18194303339',
    address: '兰州市城关区华德大厦2楼B03',
    hours: '09:00 - 21:00',
  };

  const res = await fetch(API, { headers: { 'User-Agent': 'xinbaitong-site/1.0' } });
  if (!res.ok) throw new Error('接口返回 ' + res.status);
  const json = await res.json();
  if (!json || !Array.isArray(json.products)) throw new Error('接口数据结构异常');

  const items = [];
  for (const p of json.products) {
    if (p.outStock) continue;
    const tags = Array.isArray(p.tags) ? p.tags : [];
    if (tags.indexOf('缺货') >= 0) continue;
    const price = Number(p.displayPrice);
    if (!isFinite(price) || price <= 0) continue;
    const tag = tags.filter((t) => t === '原封' || t === '激活' || t === '国补')[0] || '';
    items.push({
      brand: BRAND[p.brand] || p.category || '',
      cat: CAT[p.ptype] || '配件',
      name: p.name || '',
      price: Math.round(price),
      tag,
    });
  }
  if (items.length < 100) throw new Error('抓到的报价只有 ' + items.length + ' 条，疑似接口异常，已中止写入');

  const updatedAt = json.updateTime || new Date().toISOString().slice(0, 16).replace('T', ' ');
  const body =
    'window.QUOTES_DATA = {\n' +
    '  "updatedAt": ' + JSON.stringify(updatedAt) + ',\n' +
    '  "sample": false,\n' +
    '  "site": ' + JSON.stringify(site, null, 2).replace(/\n/g, '\n  ') + ',\n' +
    '  "items": [\n' +
    items.map((it) => JSON.stringify(it)).join(',\n') +
    '\n  ]\n};\n';

  fs.writeFileSync(DATA_FILE, header + body, 'utf8');

  /* 同一份数据再输出一份静态 JSON，给小程序启动时拉取（发版一次，长期自动同步） */
  const jsonFile = path.join(ROOT, 'data', 'quotes.json');
  fs.writeFileSync(
    jsonFile,
    JSON.stringify({ updatedAt: updatedAt, sample: false, site: site, count: items.length, items: items }),
    'utf8'
  );

  console.log('OK 报价已更新：' + items.length + ' 条，数据时间 ' + updatedAt + '（已同步 data/quotes.json）');
}

main().catch((e) => {
  console.error('FAIL ' + e.message);
  process.exit(1);
});
