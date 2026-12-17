/* 变卦 · 易经64卦 —— 原生 JS 实现
 * 交互：点任一爻翻转阴阳 → 即时得到新卦；悬停看该爻爻辞。
 * 数据 data/bian_gua.json 由本项目 gua64.json 派生（见 build_bian_data.py），
 * 经文为古籍公版，不依赖任何第三方数据或外链。
 */
(function () {
  var NAT = ['地', '雷', '水', '泽', '山', '火', '风', '天']; // 索引=下卦/上卦的二进制值(0..7)
  var YAO_NAME = ['初', '二', '三', '四', '五', '上'];
  var GUA = null;          // 本项目派生的 64 卦数据
  var bits = '111111';     // 当前卦象：索引 0=初爻(最下), 5=上爻(最最上)
  var el = {};

  function byXiang(x) {
    if (!GUA) return null;
    for (var i = 0; i < GUA.length; i++) if (GUA[i]['gua-xiang'] === x) return { i: i, g: GUA[i] };
    return null;
  }

  // 组合名：与解读版 comboName 一致的算法（下卦二进制 + 上卦二进制）
  function comboName(x, name) {
    var last = parseInt(x[0]) + parseInt(x[1]) * 2 + parseInt(x[2]) * 4;      // 下卦
    var first = parseInt(x[3]) + parseInt(x[4]) * 2 + parseInt(x[5]) * 4;     // 上卦
    return first === last ? (name + '为' + NAT[first]) : (NAT[first] + NAT[last] + name);
  }

  // yao-detail[0] 对应初爻。显示时自上而下：上爻(5) → 初爻(0)
  function yaoNameFor(i, yang) {
    var n = yang ? '九' : '六';
    return (i === 0 || i === 5) ? (YAO_NAME[i] + n) : (n + YAO_NAME[i]);
  }

  function render() {
    var rec = byXiang(bits);
    if (!rec) return;
    var g = rec.g;

    // 卦象：自上而下画，点击第 i 爻（i 为 bits 索引，0=初爻）
    var html = '<div class="bian-gua" aria-label="可点击翻转的六爻卦象">';
    for (var disp = 5; disp >= 0; disp--) {
      var yang = bits[disp] === '1';
      html += '<div class="bian-yao' + (yang ? ' yang' : ' yin') + '" data-i="' + disp + '" title="点击翻转这一爻">' +
        '<span class="bian-ylabel">' + YAO_NAME[disp] + '</span>' +
        '<span class="bian-line">' + (yang ? '<i></i>' : '<i></i><i></i>') + '</span>' +
        '</div>';
    }
    html += '</div>';
    el.gua.innerHTML = html;

    el.name.textContent = comboName(bits, g['gua-name']);
    el.num.textContent = (rec.i + 1) + ' / 64';
    el.detail.textContent = g['gua-detail'];
    el.xiang.textContent = bits;

    // 六爻爻辞列表：自上而下
    var rows = '';
    for (var d = 5; d >= 0; d--) {
      var y = bits[d] === '1';
      rows += '<div class="bian-yao-row"><span class="bian-tag">' + yaoNameFor(d, y) + '</span>' +
        '<span class="bian-txt">' + esc(g['yao-detail'][d]) + '</span></div>';
    }
    el.yaos.innerHTML = rows;
    el.hint.textContent = '点左侧任一爻翻转阴阳，即时得到新的卦；下表随卦象同步更新。';

    try { location.hash = bits; } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function flip(i) {
    var c = bits[i] === '1' ? '0' : '1';
    bits = bits.substr(0, i) + c + bits.substr(i + 1);
    render();
  }

  function bind() {
    el.gua.addEventListener('click', function (e) {
      var t = e.target.closest('.bian-yao');
      if (t) flip(parseInt(t.dataset.i, 10));
    });
    el.gua.addEventListener('mouseover', function (e) {
      var t = e.target.closest('.bian-yao');
      if (!t) return;
      var i = parseInt(t.dataset.i, 10), rec = byXiang(bits);
      if (!rec) return;
      el.peek.textContent = yaoNameFor(i, bits[i] === '1') + '：' + rec.g['yao-detail'][i];
    });
    el.gua.addEventListener('mouseout', function (e) {
      if (e.target.closest('.bian-yao')) el.peek.textContent = '';
    });
    window.addEventListener('hashchange', function () {
      var h = location.hash.replace('#', '');
      if (/^[01]{6}$/.test(h) && h !== bits && byXiang(h)) { bits = h; render(); }
    });
  }

  function init() {
    el.gua = document.getElementById('bianGua');
    el.name = document.getElementById('bianName');
    el.num = document.getElementById('bianNum');
    el.detail = document.getElementById('bianDetail');
    el.yaos = document.getElementById('bianYaos');
    el.peek = document.getElementById('bianPeek');
    el.xiang = document.getElementById('bianXiang');
    el.hint = document.getElementById('bianHint');
    if (!el.gua) return;
    bind();
    fetch('data/bian_gua.json').then(function (r) { return r.json(); }).then(function (d) {
      GUA = d.gua;
      var h = location.hash.replace('#', '');
      if (/^[01]{6}$/.test(h) && byXiang(h)) bits = h;
      render();
    }).catch(function () {
      el.hint.textContent = '变卦数据载入失败，请刷新重试。';
    });
  }

  window.Bian = { init: init };
})();
