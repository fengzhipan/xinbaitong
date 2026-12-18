/* 兰州市新佰通通讯 · 手机渠道报价 前端渲染
 * 数据来源：data/quotes.js（window.QUOTES_DATA）
 * 修改报价只需要改 data/quotes.js，不需要动这里的代码。
 */
(function () {
  'use strict';

  var DATA = window.QUOTES_DATA || {};
  var SITE = DATA.site || {};
  var ITEMS = Array.isArray(DATA.items) ? DATA.items.slice() : [];

  var state = { brand: '全部', cat: '全部', tag: '全部', q: '', limit: 24 };

  var $ = function (id) { return document.getElementById(id); };

  // ---------- 联系方式 ----------
  function fillContact() {
    var phone = (SITE.phone || '').trim();
    var wechat = (SITE.wechat || '').trim();
    if ($('contactName')) { $('contactName').textContent = SITE.contact || '待填写'; }
    $('contactPhone').textContent = phone || '待填写';
    $('contactWechat').textContent = wechat ? (wechat === phone ? wechat + '（微信同号）' : wechat) : '待填写';
    $('contactAddress').textContent = SITE.address || '待填写';
    $('contactHours').textContent = SITE.hours || '待填写';

    if (phone) {
      $('callBtn').href = 'tel:' + phone.replace(/[^0-9+]/g, '');
      $('heroCall').href = 'tel:' + phone.replace(/[^0-9+]/g, '');
      $('heroCall').textContent = '电话咨询 ' + phone;
    } else {
      $('callBtn').href = '#contact';
      $('heroCall').href = '#contact';
    }
    var cw = $('copyWechat');
    if (cw && !wechat) { cw.disabled = true; }
  }

  // ---------- 顶部信息 ----------
  function fillHeader() {
    $('updatedAt').textContent = '报价更新：' + (DATA.updatedAt || '待更新');
    $('totalCount').textContent = '共 ' + ITEMS.length + ' 个型号';
    $('year').textContent = String(new Date().getFullYear());
    if (DATA.sample) {
      var n = $('sampleNotice');
      n.hidden = false;
      n.textContent = '示例数据：请在 data/quotes.js 中替换为今日实盘报价';
    }
  }

  // ---------- 筛选 ----------
  function uniq(arr) { return arr.filter(function (v, i, a) { return v && a.indexOf(v) === i; }); }

  function buildChips(containerId, key, allLabel) {
    var box = $(containerId);
    var values = uniq(ITEMS.map(function (it) { return it[key]; }));
    // 品牌按数量从多到少排序，其他保持出现顺序
    if (key === 'brand') {
      var count = {};
      ITEMS.forEach(function (it) { count[it.brand] = (count[it.brand] || 0) + 1; });
      values.sort(function (a, b) { return (count[b] || 0) - (count[a] || 0); });
    }
    box.innerHTML = '';
    var list = ['全部'].concat(values);
    list.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + ((v === '全部' ? state[key] === '全部' : state[key] === v) ? ' active' : '');
      var label = v === '全部' ? '全部' : v;
      var cnt = v === '全部' ? ITEMS.length : ITEMS.filter(function (it) { return it[key] === v; }).length;
      b.innerHTML = label + '<span class="cnt">' + cnt + '</span>';
      b.addEventListener('click', function () {
        state[key] = v;
        state.limit = 24;
        if (key === 'brand') buildChips('brandFilters', 'brand', true);
        if (key === 'cat') buildChips('catFilters', 'cat', true);
        if (key === 'tag') buildChips('tagFilters', 'tag', true);
        render();
      });
      box.appendChild(b);
    });
  }

  // ---------- 过滤 ----------
  function filtered() {
    var q = state.q.trim().toLowerCase();
    return ITEMS.filter(function (it) {
      if (state.brand !== '全部' && it.brand !== state.brand) return false;
      if (state.cat !== '全部' && it.cat !== state.cat) return false;
      if (state.tag !== '全部' && (it.tag || '其他') !== state.tag) return false;
      if (q) {
        var hay = [it.name, it.brand, it.cat, it.spec, it.tag].join(' ').toLowerCase();
        // 支持空格分词：每个词都要命中
        var words = q.split(/\s+/);
        for (var i = 0; i < words.length; i++) {
          if (words[i] && hay.indexOf(words[i]) === -1) return false;
        }
      }
      return true;
    });
  }

  // ---------- 渲染 ----------
  function fmtPrice(n) {
    var num = Number(n);
    if (!isFinite(num)) return String(n);
    return num.toLocaleString('zh-CN');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function card(it) {
    var phone = (SITE.phone || '').trim();
    var tel = phone ? 'tel:' + phone.replace(/[^0-9+]/g, '') : '#contact';
    var tags = '';
    if (it.tag === '原封') tags += '<span class="badge tag-feng">原封</span>';
    else if (it.tag === '激活') tags += '<span class="badge tag-ji">激活</span>';
    else if (it.tag) tags += '<span class="badge cat">' + esc(it.tag) + '</span>';
    if (it.isNew) tags += '<span class="badge flag">新款</span>';
    if (it.hot) tags += '<span class="badge flag">热销</span>';

    var el = document.createElement('article');
    el.className = 'q-card';
    el.innerHTML =
      '<div class="q-top">' +
        '<span class="badge brand">' + esc(it.brand || '其他') + '</span>' +
        '<span class="badge cat">' + esc(it.cat || '手机') + '</span>' +
        tags +
      '</div>' +
      '<h3 class="q-name">' + esc(it.name) + '</h3>' +
      '<div class="q-price-row">' +
        '<div class="q-price">￥' + fmtPrice(it.price) + '<small>公开价</small></div>' +
        '<span class="q-price-note">报价当日有效</span>' +
      '</div>' +
      '<div class="q-meta"><span>更新 ' + esc(DATA.updatedAt || '') + '</span><span>1 台起询</span><span>报价不含税</span></div>' +
      '<div class="q-actions">' +
        '<a class="ask" href="' + tel + '">电话咨询</a>' +
        '<button type="button" data-wechat="' + esc(SITE.wechat || '') + '">微信咨询</button>' +
      '</div>';
    return el;
  }

  function render() {
    var list = filtered();
    var grid = $('quoteGrid');
    var shown = list.slice(0, state.limit);

    grid.innerHTML = '';
    var frag = document.createDocumentFragment();
    shown.forEach(function (it) { frag.appendChild(card(it)); });
    grid.appendChild(frag);

    $('resultInfo').textContent = '共 ' + list.length + ' 个型号，已显示 ' + shown.length + ' 个';
    $('empty').hidden = list.length !== 0;
    var more = $('loadMore');
    if (list.length > shown.length) {
      more.hidden = false;
      more.textContent = '加载更多（还有 ' + (list.length - shown.length) + ' 个）↓';
    } else {
      more.hidden = true;
    }
  }

  // ---------- 事件 ----------
  function bind() {
    var input = $('search');
    var clear = $('clearSearch');
    input.addEventListener('input', function () {
      state.q = input.value;
      state.limit = 24;
      clear.hidden = !input.value;
      render();
    });
    clear.addEventListener('click', function () {
      input.value = ''; state.q = ''; clear.hidden = true; state.limit = 24; render(); input.focus();
    });

    $('loadMore').addEventListener('click', function () {
      state.limit += 24;
      render();
    });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-wechat]') : null;
      if (!btn) return;
      var wx = btn.getAttribute('data-wechat') || '';
      if (!wx || wx.indexOf('扫码') !== -1) {
        // 没有微信号（用二维码）：跳到页面底部「联系我们」看二维码
        var c = document.getElementById('contact');
        if (c) { c.scrollIntoView({ behavior: 'smooth' }); }
        toast('请扫描页面底部「联系我们」里的微信二维码');
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(wx).then(function () { toast('微信号已复制：' + wx); }, function () { toast('微信号：' + wx); });
      } else {
        toast('微信号：' + wx);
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
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('xb-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'xb-toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:36px;transform:translateX(-50%);background:rgba(18,56,79,.94);color:#fff;padding:10px 16px;border-radius:10px;font-size:14px;z-index:99;max-width:90vw;text-align:center;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.style.display = 'none'; }, 2200);
  }

  // ---------- 启动 ----------
  fillContact();
  fillHeader();
  buildChips('brandFilters', 'brand', true);
  buildChips('catFilters', 'cat', true);
  buildChips('tagFilters', 'tag', true);
  bind();
  render();
})();