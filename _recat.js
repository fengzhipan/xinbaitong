/* 用最新分类规则重算 data/quotes.json 与 quotes.js 里的 cat（不改价格与时间） */
const fs = require('fs')
const path = require('path')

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

const dir = __dirname
const jf = path.join(dir, 'data', 'quotes.json')
const d = JSON.parse(fs.readFileSync(jf, 'utf8'))

const before = {}
let changed = 0
const samples = []
d.items.forEach((x) => {
  before[x.cat] = (before[x.cat] || 0) + 1
  const c = guessCat(x.name)
  if (c !== x.cat) {
    changed++
    if (samples.length < 15) samples.push(x.cat + ' → ' + c + '  ' + x.name)
    x.cat = c
  }
})

const after = {}
d.items.forEach((x) => { after[x.cat] = (after[x.cat] || 0) + 1 })

console.log('改动条数：' + changed)
console.log('分类前：' + JSON.stringify(before))
console.log('分类后：' + JSON.stringify(after))
samples.forEach((s) => console.log('  ' + s))

const brandPhone = {}
d.items.filter((x) => x.cat === '手机').forEach((x) => { brandPhone[x.brand] = (brandPhone[x.brand] || 0) + 1 })
console.log('各品牌手机数：' + JSON.stringify(brandPhone))

if (changed > 0) {
  fs.writeFileSync(jf, JSON.stringify(d), 'utf8')
  const js = 'window.QUOTES_DATA = ' + JSON.stringify(d, null, 0) + ';\n'
  fs.writeFileSync(path.join(dir, 'data', 'quotes.js'), js, 'utf8')
  console.log('已写回 data/quotes.json 与 data/quotes.js')
}
