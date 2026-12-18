/* 兰州市新佰通通讯 · 手机渠道报价 前端渲染
 * 数据来源：data/quotes.js（window.QUOTES_DATA）
 * 修改报价只需要改 data/quotes.js，不需要动这里的代码。
 */
(function () {
  'use strict';

  var DATA = window.QUOTES_DATA || {};
  var SITE = DATA.site || {};
  var ITEMS = Array.isArray(DATA.items) ? DATA.items.slice() : [];

  var PAGE = 60;

  var state = {
    brand: '全部',
    sub: '全部',
    min: null,
    max: null,
    q: '',
    sort: 'default',
    lowestOnly: false,
    limit: PAGE
  };

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function money(n) {
    var num = Number(n);
    if (!isFinite(num)) return esc(n);
    return num.toLocaleString('zh-CN');
  }

  /* ---------- 同款归组：去掉颜色与渠道后缀，得到“同款”键 ---------- */
  var COLORS = ['曜石黑', '冰川蓝', '勃艮第酒红', '酒红色', '竹韵青', '月影白', '朱砂红', '星宇橙',
    '午夜色', '星光色', '原色钛', '沙漠色', '深空黑', '玫瑰金', '薰衣草紫', '青雾蓝', '鼠尾草绿',
    '晴空', '冷白', '蓝调', '粉雾', '钛色', '银色', '金色', '灰色', '黑色', '白色', '蓝色', '红色',
    '绿色', '紫色', '粉色', '青色', '米色', '棕色', '橙色', '黄色', '深蓝', '浅金', '雅川青', '亮黑',
    '瓷白', '极光绿', '远山灰', '云杉绿', '晨曦金'];

  function modelKey(name) {
    var s = String(name || '');
    s = s.replace(/\((原封|激活|国补|全国|官网机|港版|国行)[^)]*\)\s*$/g, '');
    s = s.replace(/(原封|激活|国补)\s*$/g, '');
    var changed = true;
    while (changed) {
      changed = false;
      for (var i = 0; i < COLORS.length; i++) {
        if (s.length > COLORS[i].length && s.slice(-COLORS[i].length) === COLORS[i]) {
          s = s.slice(0, -COLORS[i].length);
          changed = true;
        }
      }
    }
    return s.replace(/[\s\-_·]+$/g, '');
  }

  var minByKey = {};
  var min2ByKey = {};   /* 次低渠道价，用于算“同款里便宜多少” */
  var countByKey = {};

  function prepareKeys() {
    ITEMS.forEach(function (it) {
      it.__mk = modelKey(it.name);
      var p = Number(it.price);
      if (!isFinite(p)) return;
      if (minByKey[it.__mk] === undefined || p < minByKey[it.__mk]) minByKey[it.__mk] = p;
      countByKey[it.__mk] = (countByKey[it.__mk] || 0) + 1;
    });
    /* 第二遍：找严格高于最低价的次低价 */
    ITEMS.forEach(function (it) {
      var p = Number(it.price);
      if (!isFinite(p)) return;
      if (p <= minByKey[it.__mk]) return;
      if (min2ByKey[it.__mk] === undefined || p < min2ByKey[it.__mk]) min2ByKey[it.__mk] = p;
    });
  }

  function isLowestOfModel(it) {
    var p = Number(it.price);
    if (!isFinite(p)) return false;
    if ((countByKey[it.__mk] || 0) < 2) return false;
    return p === minByKey[it.__mk];
  }

  /* 同款里比其它渠道省下多少钱（不足 50 元不展示，避免满屏标签） */
  function savingOf(it) {
    if (!isLowestOfModel(it)) return 0;
    var p = Number(it.price);
    var m2 = min2ByKey[it.__mk];
    if (m2 === undefined) return 0;
    var d = Math.round(m2 - p);
    return d >= 50 ? d : 0;
  }

  /* ---------- 联系方式 ---------- */
  function telHref(phone) {
    return phone ? 'tel:' + String(phone).replace(/[^0-9+]/g, '') : '#contact';
  }

  function fillContact() {
    var phone = (SITE.phone || '').trim();
    var wechat = (SITE.wechat || '').trim();

    if ($('contactName')) $('contactName').textContent = SITE.contact || '待填写';
    $('contactPhone').textContent = phone || '待填写';
    $('contactWechat').textContent = wechat ? (wechat === phone ? wechat + '（微信同号）' : wechat) : '待填写';
    $('contactAddress').textContent = SITE.address || '待填写';
    $('contactHours').textContent = SITE.hours || '待填写';

    var callBtn = $('callBtn');
    if (callBtn) { callBtn.href = telHref(phone); if (!phone) callBtn.textContent = '去联系我们'; }
    var headCall = $('headCall');
    if (headCall) {
      headCall.href = telHref(phone);
      headCall.textContent = phone ? '电话 ' + phone : '电话询价';
    }
    var cw = $('copyWechat');
    if (cw && !wechat) cw.disabled = true;
  }

  /* ---------- 头部 ---------- */
  function dateLabel() {
    var u = String(DATA.updatedAt || '');
    var m = u.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    var d = new Date();
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mm + '-' + dd;
  }

  function fillHeader() {
    $('sheetDate').textContent = dateLabel() + ' ';
    $('updatedAt').textContent = '更新 ' + (DATA.updatedAt || '待更新');
    $('totalCount').textContent = '共 ' + ITEMS.length + ' 个型号';
    $('year').textContent = String(new Date().getFullYear());
    if (DATA.sample) {
      var n = $('sampleNotice');
      n.hidden = false;
      n.textContent = '示例数据：请在 data/quotes.js 中替换为今日实盘报价';
    }
  }

  /* ---------- 品牌 / 二级分类 ---------- */
  var BRAND_ORDER = ['苹果', '华为', '荣耀', '小米', 'vivo', 'OPPO', '摩托罗拉', '三星',
    '大疆', '小度', '诺基亚', 'SKG', '百合', '安盾'];
  var CAT_ORDER = ['手机', '平板', '手表/穿戴', '电脑', '耳机/音响', '智能/生态', '配件'];

  function catRank(c) {
    var i = CAT_ORDER.indexOf(c);
    return i === -1 ? 90 : i;
  }

  function brandRank(list) {
    var counts = countBy(list, 'brand');
    var rank = {};
    BRAND_ORDER.forEach(function (b, i) { rank[b] = i; });
    Object.keys(counts).forEach(function (b) {
      if (rank[b] === undefined) rank[b] = 100 - counts[b] / 100000;
    });
    return { counts: counts, rank: rank };
  }

  function sortedBrands(list) {
    var br = brandRank(list);
    return Object.keys(br.counts).sort(function (a, b) { return br.rank[a] - br.rank[b]; });
  }

  function uniq(arr) { return arr.filter(function (v, i, a) { return v && a.indexOf(v) === i; }); }

  function countBy(list, key) {
    var m = {};
    list.forEach(function (it) { var v = it[key]; if (v) m[v] = (m[v] || 0) + 1; });
    return m;
  }

  function buildBrands() {
    var box = $('brandFilters');
    var counts = countBy(ITEMS, 'brand');
    var values = sortedBrands(ITEMS);
    var html = '';
    html += chip('全部', ITEMS.length, state.brand === '全部');
    values.forEach(function (v) { html += chip(v, counts[v], state.brand === v); });
    box.innerHTML = html;
  }

  function chip(v, cnt, on) {
    return '<button type="button" class="chip' + (on ? ' active' : '') + '" data-brand="' + esc(v) + '">' +
      esc(v) + '<span class="cnt">' + cnt + '</span></button>';
  }

  function buildSubs() {
    var box = $('subFilters');
    var pool = state.brand === '全部' ? ITEMS : ITEMS.filter(function (it) { return it.brand === state.brand; });
    var counts = countBy(pool, 'cat');
    var order = ['手机', '平板', '手表/穿戴', '耳机/音响', '配件', '电脑', '智能/生态'];
    var values = Object.keys(counts).sort(function (a, b) {
      var ia = order.indexOf(a), ib = order.indexOf(b);
      if (ia === -1) ia = 99;
      if (ib === -1) ib = 99;
      return ia - ib || counts[b] - counts[a];
    });
    var html = '';
    html += '<button type="button" class="chip sub' + (state.sub === '全部' ? ' active' : '') +
      '" data-sub="全部">全部<span class="cnt">' + pool.length + '</span></button>';
    values.forEach(function (v) {
      html += '<button type="button" class="chip sub' + (state.sub === v ? ' active' : '') +
        '" data-sub="' + esc(v) + '">' + esc(v) + '<span class="cnt">' + counts[v] + '</span></button>';
    });
    box.innerHTML = html;
  }

  /* ---------- 过滤 ---------- */
  function filtered() {
    var q = state.q.trim().toLowerCase();
    var words = q ? q.split(/\s+/) : [];

    var out = ITEMS.filter(function (it) {
      if (state.brand !== '全部' && it.brand !== state.brand) return false;
      if (state.sub !== '全部' && it.cat !== state.sub) return false;
      var p = Number(it.price);
      if (state.min !== null && (!isFinite(p) || p < state.min)) return false;
      if (state.max !== null && (!isFinite(p) || p > state.max)) return false;
      if (words.length) {
        var hay = [it.name, it.brand, it.cat, it.tag, it.spec].join(' ').toLowerCase();
        for (var i = 0; i < words.length; i++) {
          if (words[i] && hay.indexOf(words[i]) === -1) return false;
        }
      }
      return true;
    });

    if (state.lowestOnly) out = out.filter(isLowestOfModel);

    if (state.sort === 'priceAsc') {
      out.sort(function (a, b) { return Number(a.price) - Number(b.price); });
    } else if (state.sort === 'priceDesc') {
      out.sort(function (a, b) { return Number(b.price) - Number(a.price); });
    } else if (state.sort === 'nameAsc') {
      out.sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'zh-CN'); });
    } else {
      var br = brandRank(ITEMS);
      out.sort(function (a, b) {
        var ra = br.rank[a.brand] === undefined ? 999 : br.rank[a.brand];
        var rb = br.rank[b.brand] === undefined ? 999 : br.rank[b.brand];
        if (ra !== rb) return ra - rb;
        var ca = catRank(a.cat), cb = catRank(b.cat);
        if (ca !== cb) return ca - cb;
        var pa = Number(a.price), pb = Number(b.price);
        if (pa !== pb) return pb - pa;
        return String(a.__mk || a.name).localeCompare(String(b.__mk || b.name), 'zh-CN');
      });
    }
    return out;
  }

  /* ---------- 行 ---------- */
  function tagClass(tag) {
    if (tag === '原封') return 'tag feng';
    if (tag === '激活') return 'tag ji';
    if (tag === '国补') return 'tag guo';
    return 'tag other';
  }

  function rowHTML(it) {
    var phone = (SITE.phone || '').trim();
    var tag = it.tag || '';
    var lowest = isLowestOfModel(it);
    var save = savingOf(it);
    var flags = '';
    if (it.isNew) flags += '<i class="flag new">新款</i>';
    if (it.hot) flags += '<i class="flag hot">热销</i>';
    if (it.prev && Number(it.prev) > Number(it.price)) {
      flags += '<i class="flag down">↓' + money(Number(it.prev) - Number(it.price)) + '</i>';
    }
    var price = Number(it.price);
    var metaParts = [];
    if (state.sort !== 'default' && it.brand) metaParts.push(it.brand);
    if (it.cat) metaParts.push(it.cat);
    return '' +
      '<div class="q-row" data-k="' + it.__k + '">' +
        '<div class="c-name">' +
          '<span class="n">' + esc(it.name) + '</span>' +
          '<span class="m">' + esc(metaParts.join(' · ')) + flags + '</span>' +
        '</div>' +
        '<div class="c-tag">' + (tag ? '<span class="' + tagClass(tag) + '">' + esc(tag) + '</span>' : '<span class="tag none">—</span>') + '</div>' +
        '<div class="c-price">' +
          '<b>¥' + money(price) + '</b>' +
          (save ? '<i class="lowest">同款省 ¥' + money(save) + '</i>' : (lowest && state.lowestOnly ? '<i class="lowest">同款最低</i>' : '')) +
        '</div>' +
        '<div class="c-act">' +
          '<a class="act" href="' + telHref(phone) + '">询价</a>' +
          '<button class="copy" type="button" data-copy="' + esc(it.name + '  ¥' + money(price) + (tag ? '（' + tag + '）' : '')) + '">复制</button>' +
        '</div>' +
      '</div>';
  }

  function brandHeader(brand, count) {
    return '<div class="brand-head"><span>' + esc(brand) + '</span><em>' + count + ' 个型号</em></div>';
  }

  var currentList = [];
  var lastBrandRendered = null;
  var shownCount = 0;

  function htmlFor(list, from, to, startBrand) {
    var html = '';
    var lastBrand = startBrand;
    var counts = {};
    list.forEach(function (it) { counts[it.brand] = (counts[it.brand] || 0) + 1; });

    for (var i = from; i < to; i++) {
      var it = list[i];
      if (state.sort === 'default') {
        var b = it.brand || '其他';
        if (b !== lastBrand) {
          html += brandHeader(b, counts[b]);
          lastBrand = b;
        }
      }
      html += rowHTML(it);
    }
    return { html: html, lastBrand: lastBrand };
  }

  function render() {
    currentList = filtered();
    var shown = Math.min(state.limit, currentList.length);
    var host = $('quoteList');

    var r = htmlFor(currentList, 0, shown, null);
    host.innerHTML = r.html;
    lastBrandRendered = r.lastBrand;
    shownCount = shown;

    updateStatus();
    syncChips();
  }

  function appendMore() {
    if (shownCount >= currentList.length) return false;
    var to = Math.min(shownCount + PAGE, currentList.length);
    var host = $('quoteList');
    var r = htmlFor(currentList, shownCount, to, lastBrandRendered);
    host.insertAdjacentHTML('beforeend', r.html);
    lastBrandRendered = r.lastBrand;
    shownCount = to;
    state.limit = to;
    updateStatus();
    return true;
  }

  function updateStatus() {
    var total = currentList.length;
    $('resultInfo').textContent = total === 0
      ? '没有匹配结果'
      : '筛选结果 ' + total + ' 个型号' + (total > shownCount ? '（已列出 ' + shownCount + ' 个，继续下拉自动加载）' : '（已全部列出）');

    $('empty').hidden = total !== 0;
    var more = $('loadMore');
    more.hidden = total <= shownCount;
    if (!more.hidden) more.textContent = '加载更多（还有 ' + (total - shownCount) + ' 个）↓';
  }

  function syncChips() {
    Array.prototype.forEach.call(document.querySelectorAll('#brandFilters .chip'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-brand') === state.brand);
    });
    Array.prototype.forEach.call(document.querySelectorAll('#subFilters .chip'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-sub') === state.sub);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.pchip'), function (b) {
      var mn = Number(b.getAttribute('data-min'));
      var mx = Number(b.getAttribute('data-max'));
      b.classList.toggle('active', state.min === mn && state.max === mx);
    });
    var lo = $('lowestOnly');
    if (lo) lo.classList.toggle('active', state.lowestOnly);
  }

  /* ---------- 事件 ---------- */
  function resetLimit() { state.limit = PAGE; }

  function bind() {
    var input = $('search');
    var clear = $('clearSearch');
    input.addEventListener('input', function () {
      state.q = input.value;
      resetLimit();
      clear.hidden = !input.value;
      render();
    });
    clear.addEventListener('click', function () {
      input.value = ''; state.q = ''; clear.hidden = true; resetLimit(); render(); input.focus();
    });

    $('brandFilters').addEventListener('click', function (e) {
      var b = e.target.closest('[data-brand]');
      if (!b) return;
      state.brand = b.getAttribute('data-brand');
      state.sub = '全部';
      resetLimit();
      buildBrands();
      buildSubs();
      render();
    });

    $('subFilters').addEventListener('click', function (e) {
      var b = e.target.closest('[data-sub]');
      if (!b) return;
      state.sub = b.getAttribute('data-sub');
      resetLimit();
      render();
    });

    document.querySelector('.price-range').addEventListener('click', function (e) {
      var b = e.target.closest('.pchip');
      if (!b) return;
      var mn = Number(b.getAttribute('data-min'));
      var mx = Number(b.getAttribute('data-max'));
      if (state.min === mn && state.max === mx) {
        state.min = null; state.max = null;
        $('minPrice').value = ''; $('maxPrice').value = '';
      } else {
        state.min = mn; state.max = mx;
        $('minPrice').value = mn; $('maxPrice').value = mx === 999999 ? '' : mx;
      }
      resetLimit();
      render();
    });

    function readRange() {
      var a = $('minPrice').value, b = $('maxPrice').value;
      state.min = a === '' ? null : Number(a);
      state.max = b === '' ? null : Number(b);
      resetLimit();
      render();
    }
    $('minPrice').addEventListener('change', readRange);
    $('maxPrice').addEventListener('change', readRange);

    $('sortBy').addEventListener('change', function (e) {
      state.sort = e.target.value;
      resetLimit();
      render();
    });

    $('lowestOnly').addEventListener('click', function () {
      state.lowestOnly = !state.lowestOnly;
      resetLimit();
      render();
    });

    $('resetAll').addEventListener('click', function () {
      state.brand = '全部'; state.sub = '全部'; state.min = null; state.max = null;
      state.q = ''; state.sort = 'default'; state.lowestOnly = false;
      $('search').value = ''; $('clearSearch').hidden = true;
      $('minPrice').value = ''; $('maxPrice').value = '';
      $('sortBy').value = 'default';
      resetLimit();
      buildBrands();
      buildSubs();
      render();
    });

    $('loadMore').addEventListener('click', function () {
      appendMore();
    });

    document.addEventListener('click', function (e) {
      var cp = e.target.closest('[data-copy]');
      if (!cp) return;
      var text = cp.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('已复制：' + text); },
          function () { toast(text); });
      } else {
        toast(text);
      }
    });

    var copyWx = $('copyWechat');
    if (copyWx) {
      copyWx.addEventListener('click', function () {
        var wx = (SITE.wechat || '').trim();
        if (!wx) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(wx).then(function () { toast('微信号已复制：' + wx); });
        } else {
          toast('微信号：' + wx);
        }
      });
    }

    // 触底自动加载
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          appendMore();
        });
      }, { rootMargin: '400px' });
      io.observe($('sentinel'));
    }

    // 工具栏吸顶阴影
    var tb = $('toolbar');
    var onScroll = function () {
      var top = tb.getBoundingClientRect().top;
      tb.classList.toggle('stuck', top <= 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('xb-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'xb-toast';
      t.className = 'xb-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ---------- 启动 ---------- */
  ITEMS.forEach(function (it, i) { it.__k = i; });
  prepareKeys();
  fillContact();
  fillHeader();
  buildBrands();
  buildSubs();
  bind();
  render();
})();
