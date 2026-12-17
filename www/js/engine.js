/* 易经六十四卦关系引擎 —— 移植自 jianxinss/iching-64-motion src/g/data.ts */
(function (global) {
  'use strict';

  var TRI = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
  var TRI_LINES = [[1,1,1],[1,1,0],[1,0,1],[1,0,0],[0,1,1],[0,1,0],[0,0,1],[0,0,0]];
  var TRI_XIANG = ['天','泽','火','雷','风','水','山','地'];
  var TRI_XING = ['健','说','丽','动','入','陷','止','顺'];
  var TRI_JIA = ['父','少女','中女','长男','长女','中男','少男','母'];
  var TRI_XT_DIR = ['南','东南','东','东北','西南','西','西北','北'];
  var TRI_HT_DIR = ['西北','西','南','东','东南','北','东北','西南'];
  var TRI_BODY = ['首','口','目','足','股','耳','手','腹'];
  var TRI_ANIMAL = ['马','羊','雉','龙','鸡','豕','狗','牛'];
  var TRI_EL = ['金','金','火','木','木','水','土','土'];
  var EL_C = {金:'#e9eef7',木:'#4cd38a',水:'#3d9bff',火:'#ff5a3c',土:'#e8b84a'};

  var KW_RAW = [
    ['乾','乾','乾'],['坤','坤','坤'],['屯','坎','震'],['蒙','艮','坎'],['需','坎','乾'],['讼','乾','坎'],['师','坤','坎'],['比','坎','坤'],
    ['小畜','巽','乾'],['履','乾','兑'],['泰','坤','乾'],['否','乾','坤'],['同人','乾','离'],['大有','离','乾'],['谦','坤','艮'],['豫','震','坤'],
    ['随','兑','震'],['蛊','艮','巽'],['临','坤','兑'],['观','巽','坤'],['噬嗑','离','震'],['贲','艮','离'],['剥','艮','坤'],['复','坤','震'],
    ['无妄','乾','震'],['大畜','艮','乾'],['颐','艮','震'],['大过','兑','巽'],['坎','坎','坎'],['离','离','离'],['咸','兑','艮'],['恒','震','巽'],
    ['遯','乾','艮'],['大壮','震','乾'],['晋','离','坤'],['明夷','坤','离'],['家人','巽','离'],['睽','离','兑'],['蹇','坎','艮'],['解','震','坎'],
    ['损','艮','兑'],['益','巽','震'],['夬','兑','乾'],['姤','乾','巽'],['萃','兑','坤'],['升','坤','巽'],['困','兑','坎'],['井','坎','巽'],
    ['革','兑','离'],['鼎','离','巽'],['震','震','震'],['艮','艮','艮'],['渐','巽','艮'],['归妹','震','兑'],['丰','震','离'],['旅','离','艮'],
    ['巽','巽','巽'],['兑','兑','兑'],['涣','巽','坎'],['节','坎','兑'],['中孚','巽','兑'],['小过','震','艮'],['既济','坎','离'],['未济','离','坎']
  ];

  var toV = function (l) { return l.reduce(function (a, b) { return a * 2 + b; }, 0); };
  var triIdx = function (l) {
    return TRI_LINES.findIndex(function (t) { return t[0] === l[0] && t[1] === l[1] && t[2] === l[2]; });
  };

  var KW = KW_RAW.map(function (item, i) {
    var name = item[0], uname = item[1], dname = item[2];
    var up = TRI.indexOf(uname), lo = TRI.indexOf(dname);
    var lines = TRI_LINES[lo].concat(TRI_LINES[up]);
    return {kw: i + 1, name: name, up: up, lo: lo, lines: lines, v: toV(lines)};
  });
  var BY_V = [];
  KW.forEach(function (g) { BY_V[g.v] = g; });
  var gv = function (l) { return BY_V[toV(l)]; };
  var byName = function (n) { return KW.find(function (g) { return g.name === n; }); };
  var XT = Array.from({length: 64}, function (_, i) { return BY_V[63 - i]; });

  // 关系：全为纯函数，输入爻数组（自下而上，index0=初爻，1阳0阴）
  var cuo = function (l) { return l.map(function (x) { return 1 - x; }); };
  var zong = function (l) { return l.slice().reverse(); };
  var hu = function (l) { return [l[1], l[2], l[3], l[2], l[3], l[4]]; };
  var bian = function (l, k) { return l.map(function (x, i) { return i === k ? 1 - x : x; }); };
  var yangN = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); };
  var same = function (a, b) { return a.every(function (x, i) { return x === b[i]; }); };

  var KEY = {
    乾:'刚',坤:'柔',屯:'难',蒙:'稚',需:'待',讼:'争',师:'众',比:'亲',小畜:'蓄',履:'礼',泰:'通',否:'塞',同人:'同',大有:'丰',谦:'卑',豫:'乐',
    随:'从',蛊:'事',临:'临',观:'观',噬嗑:'合',贲:'饰',剥:'落',复:'返',无妄:'诚',大畜:'积',颐:'养',大过:'越',坎:'险',离:'丽',咸:'感',恒:'久',
    遯:'退',大壮:'盛',晋:'进',明夷:'伤',家人:'家',睽:'乖',蹇:'阻',解:'缓',损:'减',益:'增',夬:'决',姤:'遇',萃:'聚',升:'升',困:'穷',井:'养',
    革:'去故',鼎:'取新',震:'动',艮:'止',渐:'渐进',归妹:'归',丰:'大',旅:'客',巽:'入',兑:'悦',涣:'散',节:'止',中孚:'信',小过:'过',既济:'定',未济:'续'
  };

  var XUGUA = [
    '乾为天','有天地然后万物生焉','屯者盈也 · 物之始生','物生必蒙','物稚不可不养','饮食必有讼','讼必有众起','众必有所比',
    '比必有所畜','物畜然后有礼','履而泰然后安','物不可以终通','物不可以终否','与人同者物必归焉','有大者不可以盈','有大而能谦必豫',
    '豫必有随','以喜随人者必有事','有事而后可大','物大然后可观','可观而后有所合','物不可以苟合 · 饰也','致饰然后亨则尽','物不可以终尽 · 剥穷上反下',
    '复则不妄矣','有无妄然后可畜','物畜然后可养','不养则不可动','物不可以终过 · 陷也','陷必有所丽','有天地万物 · 然后有男女夫妇','夫妇之道不可以不久',
    '物不可以久居其所','物不可以终遯','物不可以终壮 · 进也','进必有所伤','伤于外者必反其家','家道穷必乖','乖必有难','物不可以终难 · 缓也',
    '缓必有所失','损而不已必益','益而不已必决','决必有所遇','物相遇而后聚','聚而上者谓之升','升而不已必困','困乎上者必反下',
    '井道不可不革','革物者莫若鼎','主器者莫若长子','物不可以终动 · 止之','物不可以终止','进必有所归','得其所归者必大','穷大者必失其居',
    '旅而无所容 · 巽者入也','入而后说之','说而后散之','物不可以终离','节而信之','有其信者必行之','有过物者必济','物不可穷也 · 终焉'
  ];

  var XIAOXI = ['复','临','泰','大壮','夬','乾','姤','遯','否','观','剥','坤'];
  var XX_ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');
  var XX_MON = ['十一月','十二月','正月','二月','三月','四月','五月','六月','七月','八月','九月','十月'];
  var XX_QI = ['冬至','大寒','雨水','春分','谷雨','小满','夏至','大暑','处暑','秋分','霜降','小雪'];

  var GONG = ['乾','震','坎','艮','坤','巽','离','兑'];
  var GEN = ['本宫','一世','二世','三世','四世','五世','游魂','归魂'];
  var SHI = [5,0,1,2,3,4,3,2];
  var palace = function (p) {
    var base = TRI_LINES[TRI.indexOf(GONG[p])].concat(TRI_LINES[TRI.indexOf(GONG[p])]);
    var out = [base], cur = base;
    for (var k = 0; k < 5; k++) { cur = bian(cur, k); out.push(cur); }
    var you = bian(cur, 3); out.push(you);
    out.push(base.slice(0, 3).concat(you.slice(3)));
    return out;
  };
  var PALACES = GONG.map(function (_, p) { return palace(p); });

  // 自检：与原始 selfCheck 一致
  var selfCheck = function () {
    var errs = [];
    if (new Set(KW.map(function (g) { return g.v; })).size !== 64) errs.push('KW not 64 unique');
    for (var i = 0; i < 64; i += 2) {
      var a = KW[i].lines, b = KW[i + 1].lines;
      if (!same(zong(a), b) && !same(cuo(a), b)) errs.push('pair ' + (i + 1) + ' broken');
    }
    var all = new Set(PALACES.flat().map(toV));
    if (all.size !== 64) errs.push('palaces not cover 64: ' + all.size);
    return errs;
  };

  var YJ = {
    TRI:TRI, TRI_LINES:TRI_LINES, TRI_XIANG:TRI_XIANG, TRI_XING:TRI_XING, TRI_JIA:TRI_JIA,
    TRI_XT_DIR:TRI_XT_DIR, TRI_HT_DIR:TRI_HT_DIR, TRI_BODY:TRI_BODY, TRI_ANIMAL:TRI_ANIMAL,
    TRI_EL:TRI_EL, EL_C:EL_C, KW:KW, BY_V:BY_V, XT:XT, KEY:KEY,
    XUGUA:XUGUA, XIAOXI:XIAOXI, XX_ZHI:XX_ZHI, XX_MON:XX_MON, XX_QI:XX_QI,
    GONG:GONG, GEN:GEN, SHI:SHI, PALACES:PALACES,
    toV:toV, triIdx:triIdx, gv:gv, byName:byName,
    cuo:cuo, zong:zong, hu:hu, bian:bian, yangN:yangN, same:same, palace:palace,
    selfCheck:selfCheck
  };

  global.YJ = YJ;
  if (typeof module !== 'undefined' && module.exports) module.exports = YJ;
})(typeof window !== 'undefined' ? window : globalThis);
