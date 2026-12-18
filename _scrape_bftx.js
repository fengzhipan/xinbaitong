/* =====================================================================
 * 新佰通报价站 · 直接监测「兰州八方」(lzbftx.vip) 报价
 * 用法：node _scrape_bftx.js           → 抓全量并写回 data/quotes.js + data/quotes.json
 *      node _scrape_bftx.js --dry     → 只统计不写盘
 * 原理：八方前台游客可见价格；首页 quoteList.action 500 条，
 *      其余走 fetchNextList.action（POST start=已加载条数），需带 JSESSIONID，
 *      且要先走完 /goShopping.action 的重定向链才会给数据。
 * ===================================================================== */
const http = require('http')
const fs = require('fs')
const path = require('path')

const ROOT = __dirname
const HOST = 'www.lzbftx.vip'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'

let cookie = ''
/* 登录态（由 _bftx_login.js 维护）：有会话就用会员价，没有就只能拿游客价 */
const SESSION_FILE = 'C:\\Users\\Administrator\\.xinbaitong\\bftx_session.json'
try {
  const s = JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'))
  if (s && s.cookie) cookie = s.cookie
} catch (e) {}

function once(p, method, body, extra, retry) {
  retry = retry === undefined ? 3 : retry
  return new Promise((resolve, reject) => {
    const h = Object.assign({
      'User-Agent': UA,
      'Accept': 'text/html, */*; q=0.01',
      'Accept-Language': 'zh-CN,zh;q=0.9',
      'Connection': 'close'
    }, extra || {})
    if (cookie) h['Cookie'] = cookie
    if (body) h['Content-Length'] = Buffer.byteLength(body)
    const r = http.request({ host: HOST, path: p, method: method || 'GET', headers: h, timeout: 45000, agent: false }, (x) => {
      const sc = x.headers['set-cookie']
      if (sc) cookie = sc.map((c) => c.split(';')[0]).join('; ')
      const c = []
      x.on('data', (d) => c.push(d))
      x.on('end', () => resolve({ status: x.statusCode, loc: x.headers.location || '', body: Buffer.concat(c).toString('utf8') }))
    })
    r.on('timeout', () => r.destroy(new Error('timeout ' + p)))
    r.on('error', (err) => {
      if (retry > 0) {
        setTimeout(() => { once(p, method, body, extra, retry - 1).then(resolve, reject) }, 1500)
      } else {
        reject(err)
      }
    })
    if (body) r.write(body)
    r.end()
  })
}

/* 走完重定向链，拿到真正的报价页 */
async function openSession() {
  let p = '/quoteList.action'
  let r
  for (let i = 0; i < 8; i++) {
    r = await once(p)
    if (r.status >= 300 && r.status < 400 && r.loc) {
      p = r.loc.replace(/^https?:\/\/[^/]+/, '') || '/'
      continue
    }
    break
  }
  if (!r || r.status !== 200) throw new Error('报价页打开失败 ' + (r && r.status))
  return r.body
}

async function nextPage(start, lastpp, lastcnt) {
  const body = 'start=' + start + '&km=&pp=&arg_name=&s_jg=0&e_jg=0&lastpp=' + encodeURIComponent(lastpp || '') +
    '&lastcnt=' + (lastcnt || 1) + '&type=&tykhgsdm=&network=&isqh=0&cksxname='
  return once('/fetchNextList.action', 'POST', body, {
    'X-Requested-With': 'XMLHttpRequest',
    'Origin': 'http://www.lzbftx.vip',
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
    'Referer': 'http://www.lzbftx.vip/quoteList.action'
  })
}

/* 品牌分组名 → 站内统一品牌（八方分组很细：苹果手表/苹果平板/华为融合/小米生态链…） */
const BRAND_KEYS = [
  ['苹果', '苹果'], ['Apple', '苹果'], ['iPhone', '苹果'], ['iPad', '苹果'],
  ['华为', '华为'], ['HUAWEI', '华为'], ['荣耀', '荣耀'], ['HONOR', '荣耀'],
  ['小米', '小米'], ['米家', '小米'], ['红米', '小米'], ['Redmi', '小米'],
  ['VIVO', 'vivo'], ['vivo', 'vivo'], ['iQOO', 'vivo'],
  ['OPPO', 'OPPO'], ['一加', 'OPPO'], ['realme', 'OPPO'],
  ['三星', '三星'], ['摩托罗拉', '摩托罗拉'], ['moto', '摩托罗拉'],
  ['大疆', '大疆'], ['DJI', '大疆'], ['小度', '小度'], ['诺基亚', '诺基亚'],
  ['SKG', 'SKG'], ['百合', '百合'], ['安盾', '安盾'], ['安顿', '安盾']
]

function brandOf(group, name) {
  const g = String(group || '').trim()
  if (g) {
    for (const [k, v] of BRAND_KEYS) if (g.indexOf(k) === 0) return v
  }
  /* 名称可能以“26款”“2026款”开头，先去掉再判断 */
  const n = String(name || '').replace(/^\d{2,4}\s*款\s*/, '')
  for (const [k, v] of BRAND_KEYS) if (n.indexOf(k) === 0) return v
  if (/^米家/.test(n)) return '小米'
  return '其他'
}

/* 名称 → 分类（与站内 7 个分类一致） */
function guessCat(n) {
  if (/表壳|表带|手表|Watch|腕表|手环/i.test(n)) return '手表/穿戴'
  if (/平板|iPad|MatePad|Tab\d|Pad\b|荣耀平板/i.test(n)) return '平板'
  if (/耳机|AirPods|音箱|FreeBuds|耳麦|音响|Buds|Sound|哈曼/i.test(n)) return '耳机/音响'
  if (/笔记本|MateBook|MacBook|电脑|一体机|主机|显示器/i.test(n)) return '电脑'
  if (/^适配|刷头/.test(n)) return '配件'
  if (/空调|冰箱|洗衣机|热水器|油烟机|灶|锅|壶|新风|体脂秤|秤|麦克风|牙刷|推车|净化|消毒|蒸烤|餐具|保温|刀具|窗帘|门铃|摄像头|看护|摄像机|吹风|净水|电饭煲|空气净化|加湿|风扇|吸尘|微波|饮水|取暖|烤箱|剃须|扫地|门锁|智慧屏|电视|生态/i.test(n)) return '智能/生态'
  if (/无人机|相机|云台|路由器|眼镜/i.test(n)) return '智能/生态'
  if (/Pencil|AirTag|追踪器|原装|配件|保护壳|手机壳|壳|贴膜|膜|数据线|快充线|线|转接|适配器|充电器|充电|氮化镓|电源|插头|插座|排插|座充|支架|保护|键盘|鼠标|触控笔|手写笔|笔$|灯$|放大镜|自拍杆|挂绳|绑带|收纳|清洁|防尘/i.test(n)) return '配件'
  return '手机'
}

function pickTag(n) {
  if (/国补/.test(n)) return '国补'
  if (/激活/.test(n)) return '激活'
  if (/原封/.test(n)) return '原封'
  return ''
}

function cleanName(n) {
  return String(n)
    .replace(/\((兰州)?(原封|激活|国补)\)\s*$/g, '')
    .replace(/（(兰州)?(原封|激活|国补)）\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function parsePage(html) {
  const heads = []
  const reHead = /class=['"]text-center['"][^>]*>\s*([^<]{1,12}?)\s*<\/th>/g
  let m
  while ((m = reHead.exec(html))) heads.push({ i: m.index, name: m[1].trim() })

  const items = []
  const reItem = /goodsdetails\.action[^>]*>[\s\S]{0,400}?<span style="font-size:14px;">([^<]+)<\/span>[\s\S]{0,700}?￥\s*([\d,]+(?:\.\d+)?)/g
  while ((m = reItem.exec(html))) {
    items.push({ i: m.index, name: m[1].trim(), price: Number(m[2].replace(/,/g, '')) })
  }

  const out = []
  let hi = -1
  for (const it of items) {
    while (hi + 1 < heads.length && heads[hi + 1].i < it.i) hi++
    out.push({ group: hi >= 0 ? heads[hi].name : '', name: it.name, price: it.price })
  }
  return { rows: out, lastHead: heads.length ? heads[heads.length - 1].name : '' }
}

async function main() {
  const dry = process.argv.indexOf('--dry') >= 0
  const allowGuest = process.argv.indexOf('--guest') >= 0
  const first = await openSession()

  /* 登录态校验：游客视图的价格比会员价高（实测同一机型高 80 元），不能拿来当渠道价 */
  const guest = /欢迎您[\s\S]{0,120}?游客/.test(first)
  const who = (first.match(/欢迎您，\s*<b>([^<]{0,60})<\/b>/) || [])[1] || ''
  if (guest && !allowGuest) {
    throw new Error('NOT_LOGGED_IN 当前是游客视图，价格会比会员价高；请先执行 node _bftx_login.js --start 登录后再抓')
  }
  console.log('登录身份：' + (guest ? '游客（--guest 强制放行）' : (who || '已登录')))

  let parsed = parsePage(first)
  console.log('第 1 页 ' + parsed.rows.length + ' 条（末尾分组：' + parsed.lastHead + '）')
  const all = parsed.rows.slice()
  let lastpp = parsed.lastHead

  for (let start = 500; start <= 4500; start += 500) {
    const r = await nextPage(start, lastpp, 1)
    if (r.status !== 200) { console.log('start=' + start + ' HTTP ' + r.status + '，停止'); break }
    parsed = parsePage(r.body)
    console.log('start=' + start + ' → ' + parsed.rows.length + ' 条')
    if (!parsed.rows.length) break
    parsed.rows.forEach((x) => all.push(x))
    if (parsed.lastHead) lastpp = parsed.lastHead
    if (parsed.rows.length < 100) break
  }

  const groups = {}
  all.forEach((r) => { const g = r.group || '(空)'; groups[g] = (groups[g] || 0) + 1 })
  console.log('原始分组：' + JSON.stringify(groups))

  /* 清洗 + 去重 */
  const seen = new Set()
  const clean = []
  let dropped = 0
  for (const r of all) {
    /* 八方在名称后加 * 表示缺货/停报，先剔除 */
    const star = /\*\s*$/.test(r.name)
    const rawName = r.name.replace(/\*+\s*$/, '').trim()
    const price = Math.round(r.price)
    if (star || !price || price < 10) { dropped++; continue }
    const key = rawName + '|' + price
    if (seen.has(key)) continue
    seen.add(key)
    const brand = brandOf(r.group, rawName)
    const name = cleanName(rawName)
    clean.push({ brand: brand, cat: guessCat(name), name: name, price: price, tag: pickTag(rawName) })
  }

  const brands = {}
  const cats = {}
  clean.forEach((x) => {
    brands[x.brand || '(未归类)'] = (brands[x.brand || '(未归类)'] || 0) + 1
    cats[x.cat] = (cats[x.cat] || 0) + 1
  })
  console.log('\n抓取 ' + all.length + ' 条，清洗后 ' + clean.length + ' 条（剔除缺货/无价 ' + dropped + ' 条）')
  console.log('品牌：' + JSON.stringify(brands))
  console.log('分类：' + JSON.stringify(cats))
  console.log('样例：' + JSON.stringify(clean.slice(0, 3)))
  console.log('样例：' + JSON.stringify(clean.slice(-3)))
  const unk = clean.filter((x) => !x.brand).slice(0, 15).map((x) => x.name)
  if (unk.length) console.log('未归类示例：' + JSON.stringify(unk))

  if (dry) return
  if (clean.length < 300) throw new Error('条数异常（' + clean.length + '），不写文件')

  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const updatedAt = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) +
    ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes())

  const DATA_FILE = path.join(ROOT, 'data', 'quotes.js')
  const prev = fs.readFileSync(DATA_FILE, 'utf8')
  const siteMatch = prev.match(/"site"\s*:\s*(\{[\s\S]*?\})\s*,\s*"items"/)
  const site = siteMatch ? JSON.parse(siteMatch[1]) : {
    contact: '冯治攀', phone: '18194303339', wechat: '18194303339',
    address: '兰州市城关区华德大厦2楼B03', hours: '09:00 - 21:00'
  }

  const header = '/* 新佰通通讯 · 每日渠道报价单\n' +
    ' * 数据来源：兰州八方渠道报价（lzbftx.vip）实时抓取\n' +
    ' * 更新时间：' + updatedAt + '\n' +
    ' * 说明：价格为渠道参考价，现货与最终成交价以门店当日确认为准。\n' +
    ' */\n'
  const bodyJs = 'window.QUOTES_DATA = {\n' +
    '  "updatedAt": ' + JSON.stringify(updatedAt) + ',\n' +
    '  "sample": false,\n' +
    '  "site": ' + JSON.stringify(site) + ',\n' +
    '  "items": [\n' + clean.map((x) => '    ' + JSON.stringify(x)).join(',\n') + '\n  ]\n};\n'
  fs.writeFileSync(DATA_FILE, header + bodyJs, 'utf8')
  fs.writeFileSync(path.join(ROOT, 'data', 'quotes.json'),
    JSON.stringify({ updatedAt: updatedAt, sample: false, site: site, count: clean.length, items: clean }), 'utf8')

  console.log('\nOK 已写入 ' + clean.length + ' 条，数据时间 ' + updatedAt)
}

main().catch((e) => {
  console.error('FAIL ' + e.message)
  process.exit(1)
})
