/* 七个交互模块 */
(function(){
'use strict';

window.Modules = {};

/* ---------- 1 生成树 ---------- */
function buildTree(){
  var host=document.getElementById('tree');
  var levels=[
    {bits:0,label:'太极',names:['太极']},
    {bits:1,label:'两仪',names:['阴','阳']},
    {bits:2,label:'四象',names:['老阴','少阳','少阴','老阳']},
    {bits:3,label:'八卦',names:YJ.TRI},
    {bits:4,label:'十六',names:null},
    {bits:5,label:'三十二',names:null},
    {bits:6,label:'六十四',names:null}
  ];
  levels.forEach(function(lv,li){
    var row=document.createElement('div'); row.className='tlevel';
    var n=Math.pow(2,lv.bits);
    for(var i=0;i<n;i++){
      var bits=lv.bits===0?'':i.toString(2).padStart(lv.bits,'0');
      var name=lv.names?lv.names[i]:(lv.bits>=4?bits:bits);
      var el=document.createElement('div'); el.className='tnode';
      el.innerHTML='<div>'+esc(name)+'</div><div class="n">'+(bits||'—')+'</div>';
      el.onclick=(function(b,l,nm){
        return function(){
          document.querySelectorAll('.tnode').forEach(function(x){x.classList.remove('hot');});
          this.classList.add('hot');
          var info=document.getElementById('treeInfo');
          if(l>=3){
            var lines=l===3?YJ.TRI_LINES[parseInt(b,2)]:Array.from({length:6},function(_,k){return +(b[k]||'0');});
            var g=l===6?YJ.BY_V[parseInt(b,2)]:null;
            info.innerHTML='<b style="color:var(--gold)">'+esc(nm)+'</b> · 二进制 '+esc(b)+'<br>'+
              (g?('第 '+g.kw+' 卦 · '+esc(g.name)+'<br>上卦'+YJ.TRI[g.up]+' 下卦'+YJ.TRI[g.lo]):'这是一个 '+Math.pow(2,l)+' 层的组合')+
              '<br><span class="mini">爻序自下而上，1 阳 0 阴</span>';
          }else{
            info.innerHTML='<b style="color:var(--gold)">'+esc(nm)+'</b> · '+(b||'无爻')+'<br><span class="mini">这是加一倍法的第 '+(l+1)+' 层，共 '+Math.pow(2,l)+' 个节点</span>';
          }
        };
      })(bits,lv.bits,name);
      row.appendChild(el);
    }
    host.appendChild(row);
  });
  // 默认选中太极
  host.querySelector('.tnode').click();
}

/* ---------- 2 方圆图 ---------- */
var fySel=null;
function buildFangyuan(){
  var svg=document.getElementById('circleSvg');
  var cx=220,cy=220,rOuter=205,rInner=118;
  var NS='http://www.w3.org/2000/svg';
  // 外圈 64 卦：先天序绕圆
  for(var i=0;i<64;i++){
    var g=YJ.XT[i];
    var a0=(i/64)*2*Math.PI-Math.PI/2, a1=((i+1)/64)*2*Math.PI-Math.PI/2;
    var x0=cx+rInner*Math.cos(a0), y0=cy+rInner*Math.sin(a0);
    var x1=cx+rOuter*Math.cos(a0), y1=cy+rOuter*Math.sin(a0);
    var x2=cx+rOuter*Math.cos(a1), y2=cy+rOuter*Math.sin(a1);
    var x3=cx+rInner*Math.cos(a1), y3=cy+rInner*Math.sin(a1);
    var p=document.createElementNS(NS,'polygon');
    p.setAttribute('points',[x0,y0,x1,y1,x2,y2,x3,y3].join(','));
    p.setAttribute('fill',YJ.yangN(g.lines)>3?'#1a2635':'#2a2118');
    p.setAttribute('stroke','#2a2a34'); p.setAttribute('stroke-width','0.5');
    p.setAttribute('class','circle-cell');
    p.setAttribute('data-kw',g.kw);
    p.onclick=function(){selectFY(+this.getAttribute('data-kw'));};
    var t=document.createElementNS(NS,'title'); t.textContent=g.kw+' '+g.name; p.appendChild(t);
    svg.appendChild(p);
  }
  // 内圈 8 卦
  for(var j=0;j<8;j++){
    var a=(j/8)*2*Math.PI-Math.PI/2;
    var t2=document.createElementNS(NS,'text');
    t2.setAttribute('x',cx+95*Math.cos(a)); t2.setAttribute('y',cy+95*Math.sin(a)+4);
    t2.setAttribute('text-anchor','middle'); t2.setAttribute('fill','#d4af77'); t2.setAttribute('font-size','15');
    t2.textContent=YJ.TRI[j]; svg.appendChild(t2);
  }
  var c=document.createElementNS(NS,'circle');
  c.setAttribute('cx',cx);c.setAttribute('cy',cy);c.setAttribute('r','52');c.setAttribute('fill','#121217');c.setAttribute('stroke','#2a2a34');
  svg.insertBefore(c,svg.firstChild);
  var ta=document.createElementNS(NS,'text');ta.setAttribute('x',cx);ta.setAttribute('y',cy-4);ta.setAttribute('text-anchor','middle');ta.setAttribute('fill','#8d7651');ta.setAttribute('font-size','12');ta.textContent='太极';svg.appendChild(ta);
  var tb=document.createElementNS(NS,'text');tb.setAttribute('x',cx);tb.setAttribute('y',cy+14);tb.setAttribute('text-anchor','middle');tb.setAttribute('fill','#8d7651');tb.setAttribute('font-size','11');tb.textContent='先天';svg.appendChild(tb);

  // 方图：8x8，按先天序，外乾内坤
  var grid=document.getElementById('squareGrid');
  for(var r=0;r<8;r++){
    for(var col=0;col<8;col++){
      var idx=r*8+col; var g2=YJ.XT[idx];
      var d=document.createElement('div'); d.className='sqcell'; d.setAttribute('data-kw',g2.kw);
      d.title=g2.kw+' '+g2.name;
      d.innerHTML='<div style="display:flex;flex-direction:column;align-items:center"><div style="transform:scale(.42);transform-origin:center;height:44px;overflow:hidden">'+guaHtml(g2.lines,{w:80,h:8,gap:3})+'</div></div>';
      d.onclick=function(){selectFY(+this.getAttribute('data-kw'));};
      grid.appendChild(d);
    }
  }
  selectFY(1);
}
function selectFY(kw){
  fySel=kw;
  document.querySelectorAll('.circle-cell,.sqcell').forEach(function(x){
    x.classList.toggle('sel',+x.getAttribute('data-kw')===kw);
  });
  var g=YJ.KW[kw-1];
  var cuoG=YJ.gv(YJ.cuo(g.lines));
  var zongG=YJ.gv(YJ.zong(g.lines));
  var texts=GUA[kw-1];
  document.getElementById('fyInfo').innerHTML=
    '<b style="color:var(--gold);font-size:16px">'+esc(g.name)+'</b> · 第 '+kw+' 卦 · '+esc(YJ.TRI_XIANG[g.up])+'上'+esc(YJ.TRI_XIANG[g.lo])+'下'+
    '<div style="margin:8px 0">'+guaHtml(g.lines,{w:100,h:9,gap:4})+'</div>'+
    '<div>错卦（六爻全翻 / 圆图对径）：<b style="color:var(--blue)">'+esc(cuoG.name)+'</b></div>'+
    '<div>综卦（倒过来读）：<b style="color:var(--green)">'+esc(zongG.name)+'</b></div>'+
    (texts?('<div class="lbl">卦辞</div><div style="font-size:12px">'+esc(texts.gua)+'</div>'):'');
}

/* ---------- 3 错综 ---------- */
function buildCuo(){
  var sel=document.getElementById('cxSelect');
  YJ.KW.forEach(function(g){var o=document.createElement('option');o.value=g.kw;o.textContent=g.kw+' '+g.name;sel.appendChild(o);});
  sel.value=3; sel.onchange=function(){renderCuo(+this.value);};
  renderCuo(3);
}
function renderCuo(kw){
  var g=YJ.KW[kw-1];
  var list=[
    {label:'本卦',g:g,lines:g.lines,cls:'gold'},
    {label:'错卦 · 全翻',g:YJ.gv(YJ.cuo(g.lines)),lines:YJ.cuo(g.lines),cls:''},
    {label:'综卦 · 倒转',g:YJ.gv(YJ.zong(g.lines)),lines:YJ.zong(g.lines),cls:''},
    {label:'互卦 · 中四爻',g:YJ.gv(YJ.hu(g.lines)),lines:YJ.hu(g.lines),cls:''}
  ];
  var host=document.getElementById('cxCards'); host.innerHTML='';
  list.forEach(function(x){
    var d=document.createElement('div');d.className='gua-card';
    d.innerHTML=guaHtml(x.lines,{w:66,h:8,gap:4})+'<div class="gua-name">'+esc(x.g.name)+'</div><div class="meta">'+esc(x.label)+'</div>';
    host.appendChild(d);
  });
  var cuoG=YJ.gv(YJ.cuo(g.lines)), zongG=YJ.gv(YJ.zong(g.lines));
  var texts=GUA[kw-1];
  document.getElementById('cxInfo').innerHTML=
    '<div>本卦 <b style="color:var(--gold)">'+esc(g.name)+'</b> = '+g.lines.join('')+'（初爻→上爻）</div>'+
    '<div>错卦 <b style="color:var(--blue)">'+esc(cuoG.name)+'</b> = '+YJ.cuo(g.lines).join('')+'</div>'+
    '<div>综卦 <b style="color:var(--green)">'+esc(zongG.name)+'</b> = '+YJ.zong(g.lines).join('')+'</div>'+
    '<div>互卦 <b style="color:var(--purple)">'+esc(YJ.gv(YJ.hu(g.lines)).name)+'</b> = '+YJ.hu(g.lines).join('')+'（取二三四五爻）</div>'+
    '<div>相承 上「'+esc(YJ.TRI[g.up])+'·'+esc(YJ.TRI_JIA[g.up])+'」下「'+esc(YJ.TRI[g.lo])+'·'+esc(YJ.TRI_JIA[g.lo])+'」= <b style="color:var(--amber)">'+esc(chengRel(g).name)+'</b></div>'+
    '<div style="margin-top:8px;color:var(--muted);font-size:12px">'+
      (YJ.same(YJ.zong(g.lines),YJ.KW[kw%64]&&YJ.KW[kw%64].lines)?'此卦与序卦下一卦互为综卦（非覆即变）。':'')+
    '</div>'+
    (texts?('<div class="lbl">卦辞</div><div style="font-size:12px">'+esc(texts.gua)+'</div>'):'');
  var huG=YJ.gv(YJ.hu(g.lines));
  renderCuoTeach(g,cuoG,zongG,huG,YJ.cuo(g.lines),YJ.zong(g.lines),YJ.hu(g.lines));
  // 方向推演（趋吉/避凶/关键下一步）用户暂缓：函数 renderCuoStep 保留但不调用，研究后恢复只需加回容器与这一行。
}

/* 错综：上下相承（家庭身份 + 五行生克） */
var WX_SHENG={金:'水',水:'木',木:'火',火:'土',土:'金'};
var WX_KE={金:'木',木:'土',土:'水',水:'火',火:'金'};
var JIA_RANK={'父':4,'母':4,'长男':3,'长女':3,'中男':2,'中女':2,'少男':1,'少女':1};
function chengRel(g){
  var u=g.up, l=g.lo;
  var eu=YJ.TRI_EL[u], el=YJ.TRI_EL[l];
  var ju=YJ.TRI_JIA[u], jl=YJ.TRI_JIA[l];
  var k;
  if(eu===el) k='比和';
  else if(WX_SHENG[eu]===el) k='上生下';
  else if(WX_SHENG[el]===eu) k='下生上';
  else if(WX_KE[eu]===el) k='上克下';
  else k='下克上';
  var five={
    '比和':'上卦'+YJ.TRI[u]+'与下卦'+YJ.TRI[l]+'同属'+eu+'，内外同气、力量同向。',
    '上生下':'上卦'+YJ.TRI[u]+'（'+eu+'）生下卦'+YJ.TRI[l]+'（'+el+'），外部资生内部——自上而下的继承，顺势而养。',
    '下生上':'下卦'+YJ.TRI[l]+'（'+el+'）生上卦'+YJ.TRI[u]+'（'+eu+'），内部资生外部——自下而上的承进，积厚而上。',
    '上克下':'上卦'+YJ.TRI[u]+'（'+eu+'）克下卦'+YJ.TRI[l]+'（'+el+'），外部压制内部——承中有逆，宜守不宜进。',
    '下克上':'下卦'+YJ.TRI[l]+'（'+el+'）克上卦'+YJ.TRI[u]+'（'+eu+'），内部冲撞外部——承中有抗，宜缓不宜骤。'
  }[k];
  var ru=JIA_RANK[ju]||0, rl=JIA_RANK[jl]||0, fam;
  if(ru>rl) fam='上「'+ju+'」下「'+jl+'」：尊者在上、卑者居下，承序而顺。';
  else if(ru<rl) fam='上「'+ju+'」下「'+jl+'」：幼者居上，承序逆转，宜以德配位、不可恃位。';
  else fam='上「'+ju+'」下「'+jl+'」：同辈相匹，宜协同而非相争。';
  return {k:k,name:{'比和':'内外比和','上生下':'上生下 · 外养内','下生上':'下生上 · 内养外','上克下':'上克下 · 外制内','下克上':'下克上 · 内抗外'}[k],five:five,fam:fam,ju:ju,jl:jl,eu:eu,el:el};
}
var STEP_RULE={
  '上生下':{do:'承接外部送来的资源与机会，先把内部养厚',dont:'急着向外证明或扩张',cut:'先受后施'},
  '下生上':{do:'先把内部根基做实，再顺势向上递出成果',dont:'内里不足却抢先出头',cut:'先固本再上'},
  '比和':{do:'守住本位、稳住现有节奏，等同气者先动',dont:'主动改换赛道或翻脸',cut:'守正待时'},
  '上克下':{do:'先避锋守静，把外部压力转成内部秩序',dont:'硬碰硬、正面顶撞',cut:'避锋自守'},
  '下克上':{do:'以柔化刚、缓一步再推进，给对方留余地',dont:'躁进冲撞、想一步到位',cut:'以柔化刚'}
};

/* 错综：逻辑与理解应用（随卦更新；文案据视频讲解，属现代解读，非占断） */
function renderCuoTeach(g,cuoG,zongG,huG,cuoL,zongL,huL){
  var host=document.getElementById('cxTeach');
  if(!host) return;
  var key=function(n){return YJ.KEY[n]||'—';};
  var sameCuoZong=YJ.same(cuoL,zongL);   // 既错又综
  var zongSelf=YJ.same(zongL,g.lines);   // 倒转仍是自己（8 卦）
  var huCycle=YJ.same(YJ.hu(huL),g.lines); // 互卦反复回到自身

  var zongLogic=zongSelf
    ? '把卦上下倒过来读，仍是「'+zongG.name+'」自身。这类「反复不衰者」共 8 卦（乾、坤、坎、离、大过、小过、颐、中孚），倒转不变，所以改用错卦来配对。'
    : '把整卦上下颠倒过来读（初↔上、二↔五、三↔四），得到「'+zongG.name+'」。文王卦序「二二相耦，非覆即变」，64 卦中有 28 对是这样的倒转关系。';

  var cuoUse='读法：问一句「完全反过来会怎样」。「'+g.name+'」卦德 '+key(g.name)+'，错卦「'+cuoG.name+'」卦德 '+key(cuoG.name)+'；把处境掉转一个方向，常能看到同一件事的另一条出路。适合看清对立面、找反向思路。';
  var zongUse='读法：同一件事，换个立场看就是另一个卦。「'+g.name+'」↔「'+zongG.name+'」，像从对方或反面看同一段关系。争执不下时把视角翻到对面——「综卦本是一卦两读」。';
  var huUse='读法：看「内部真正在发生什么」。「'+g.name+'」的互卦是「'+huG.name+'」（卦德 '+key(huG.name)+'）——抽掉开头与结尾的外象，剩下的结构就是内核。'
    +(huCycle?'此卦反复取互又回到自身，内外互为因果，事情在循环里推进（如既济↔未济）。':'')+'适合看事物的内在驱动与中间走向。';

  var blocks=[
    {tag:'错 · 旁通',cls:'cuo',pair:g.name+' → '+cuoG.name,
     logic:'六爻阴阳逐爻全翻，得到「'+cuoG.name+'」。阴阳全变＝整件事翻到对立面，所以错卦又叫「旁通」，是本卦的对照面。'
       +(sameCuoZong?' 本卦错、综同归一卦（'+cuoG.name+'），属「既错又综」的 4 对之一（泰否、随蛊、渐归妹、既济未济）。':''),
     use:cuoUse},
    {tag:'综 · 反对',cls:'zong',pair:g.name+' → '+zongG.name,
     logic:zongLogic, use:zongUse},
    {tag:'互 · 中四爻',cls:'hu',pair:g.name+' → '+huG.name,
     logic:'取二、三、四、五爻：二三四作下卦、三四五作上卦，得到「'+huG.name+'」。抽掉初爻（始）与上爻（终），只看中间。64 卦取互只剩 16 个，再取一次只剩乾、坤、既济、未济 4 个。',
     use:huUse},
    (function(){var r=chengRel(g);return {tag:'承 · 上下卦',cls:'cheng',pair:YJ.TRI[g.up]+'上'+YJ.TRI[g.lo]+'下',
     logic:r.five+' '+r.fam,
     use:'读法：上卦看外部环境与上位者，下卦看自身与下位。此卦'+r.name+'——看承序是顺是逆，就知道力量往哪流、谁该承接、谁该退让。'};})()
  ];
  host.innerHTML='<div class="cuo-teach">'+blocks.map(function(b){
    return '<div class="ct-item">'+
      '<div class="ct-head"><span class="ct-tag '+b.cls+'">'+esc(b.tag)+'</span><b>'+esc(b.pair)+'</b></div>'+
      '<div class="ct-sec"><span class="ct-k">逻辑</span><div class="ct-v">'+esc(b.logic)+'</div></div>'+
      '<div class="ct-sec"><span class="ct-k">理解应用</span><div class="ct-v">'+esc(b.use)+'</div></div>'+
    '</div>';
  }).join('')+'</div><div class="ct-foot">「理解应用」是现代解读方法，帮助读懂关系，不构成占断或预测结论。</div>';
}

/* 错综 → 方向推演：趋吉 / 避凶 / 辩证合参，落到一个可执行的下一步 */
function renderCuoStep(kw,g,cuoG,zongG,huG){
  var host=document.getElementById('cxStep');
  if(!host) return;
  var key=function(n){return YJ.KEY[n]||'—';};
  var rel=chengRel(g), rule=STEP_RULE[rel.k];
  var next=kw<64?YJ.KW[kw]:null;
  var ji=kw<64
    ? '本卦之后「受之以 '+next.name+'」（'+(YJ.XUGUA[kw]||'')+'），卦德由「'+key(g.name)+'」转向「'+key(next.name)+'」。趋吉方向：往「'+key(next.name)+'」上用功，把眼下的「'+key(g.name)+'」接成下一环。'
    : '第 64 卦「物不可穷也 · 终焉」——未济之后复归乾，卦德「刚」。趋吉方向：不把终局当终点，从头再立一环。';
  var xiong='错卦「'+cuoG.name+'」是「'+g.name+'」的全然反面（卦德「'+key(cuoG.name)+'」）。若沿「'+key(cuoG.name)+'」一路推到极端，便是本卦之凶。避凶方向：守本卦「'+key(g.name)+'」，不落到反面极端。';
  var he='关键下一步：宜'+rule.do+'；不宜'+rule.dont+'。切入点——互卦「'+huG.name+'」（卦德'+key(huG.name)+'）看内部真因，综卦「'+zongG.name+'」看对面立场；上下相承为「'+rel.name+'」，落点在一个字：「'+rule.cut+'」。';
  host.innerHTML=
    '<div class="cx-step">'+
      '<div class="cxs-col"><div class="cxs-h ji">趋吉 · 顺势往哪走</div><div class="cxs-v">'+esc(ji)+'</div></div>'+
      '<div class="cxs-col"><div class="cxs-h xiong">避凶 · 不往哪走</div><div class="cxs-v">'+esc(xiong)+'</div></div>'+
      '<div class="cxs-col"><div class="cxs-h he">辩证合参 · 关键下一步</div><div class="cxs-v">'+esc(he)+'</div></div>'+
    '</div>'+
    '<div class="cxs-foot">由错（反面）、综（换立场）、互（内部）、承（上下）四层关系推演出的行动指向，属现代解读，不是占断或吉凶预测。</div>';
}

/* ---------- 4 互变 + 立方体 ---------- */
var hbSelKw=1;
function buildHuanBian(){
  var sel=document.getElementById('hbSelect');
  YJ.KW.forEach(function(g){var o=document.createElement('option');o.value=g.kw;o.textContent=g.kw+' '+g.name;sel.appendChild(o);});
  sel.value=1; sel.onchange=function(){renderHB(+this.value);};
  renderHB(1);
}
function renderHB(kw){
  hbSelKw=kw;
  var g=YJ.KW[kw-1], lines=g.lines;
  // 互卦收缩链
  var chain=[g], cur=lines.slice(), seen={}; seen[YJ.toV(cur)]=1;
  for(var i=0;i<8;i++){
    var nx=YJ.hu(cur); var ng=YJ.gv(nx);
    if(seen[YJ.toV(nx)]){chain.push(ng);break;}
    seen[YJ.toV(nx)]=1; chain.push(ng); cur=nx;
  }
  document.getElementById('huChain').innerHTML=chain.map(function(x){return '<span class="tag">'+esc(x.name)+'</span>';}).join(' <span style="color:var(--muted)">→</span> ');
  // 变卦列表
  var names=['初','二','三','四','五','上'];
  var s='';
  for(var k=0;k<6;k++){
    var ng=YJ.gv(YJ.bian(lines,k));
    s+='<div style="padding:3px 0">变'+names[k]+'爻 → <b style="color:var(--gold)">'+esc(ng.name)+'</b> <span class="mini">'+YJ.bian(lines,k).join('')+'</span></div>';
  }
  document.getElementById('bianList').innerHTML=s;
  drawCube();
}
function drawCube(){
  var svg=document.getElementById('cube'); svg.innerHTML='';
  var NS='http://www.w3.org/2000/svg';
  var cx=280,cy=220;
  // 六维超立方体投影：把 6 位二进制映射到伪 3D 再投影到 2D
  function proj(v){
    var b=v.toString(2).padStart(6,'0').split('').map(Number);
    var x=b[0]*1.6+b[2]*1.1+b[4]*0.7-2.2;
    var y=b[1]*1.4+b[3]*1.0+b[5]*0.6-1.8;
    var depth=b[2]+b[4];
    return {x:cx+x*95+depth*14, y:cy+y*82-depth*10};
  }
  // 边：只画汉明距离 1 的
  for(var v=0;v<64;v++){
    for(var k=0;k<6;k++){
      var nv=v^(1<<k);
      if(nv>v){
        var a=proj(v),b=proj(nv);
        var ln=document.createElementNS(NS,'line');
        ln.setAttribute('x1',a.x);ln.setAttribute('y1',a.y);ln.setAttribute('x2',b.x);ln.setAttribute('y2',b.y);
        ln.setAttribute('stroke','#2a2a34');ln.setAttribute('stroke-width','0.5');
        svg.appendChild(ln);
      }
    }
  }
  var selV=YJ.KW[hbSelKw-1].v;
  for(var v2=0;v2<64;v2++){
    var p=proj(v2), g=YJ.BY_V[v2];
    var c=document.createElementNS(NS,'circle');
    c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);
    c.setAttribute('r',v2===selV?7:YJ.yangN(g.lines)>3?4:3.5);
    c.setAttribute('fill',v2===selV?'#d4af77':(YJ.yangN(g.lines)>3?'#e9eef7':'#3d9bff'));
    c.setAttribute('class','cube-node');
    var t=document.createElementNS(NS,'title');t.textContent=g.kw+' '+g.name+' ('+v2+')';c.appendChild(t);
    c.onclick=(function(kw){return function(){document.getElementById('hbSelect').value=kw;renderHB(kw);};})(g.kw);
    svg.appendChild(c);
  }
}

/* ---------- 5 序卦 ---------- */
var xuSel=1;
function buildXu(){
  var host=document.getElementById('xuTrack');
  for(var i=1;i<=64;i++){
    var g=YJ.KW[i-1];
    var d=document.createElement('div');d.className='xu-cell '+(i<=30?'up':'dn');d.textContent=g.name;d.title='第'+i+'卦 '+g.name;
    d.onclick=function(){selectXu(+this.getAttribute('data-kw'));};
    d.setAttribute('data-kw',i);
    host.appendChild(d);
  }
  selectXu(1);
}
function selectXu(kw){
  xuSel=kw;
  document.querySelectorAll('.xu-cell').forEach(function(x){x.classList.toggle('on',+x.getAttribute('data-kw')===kw);});
  var g=YJ.KW[kw-1], texts=GUA[kw-1];
  document.getElementById('xuGua').innerHTML=guaHtml(g.lines,{w:80,h:9,gap:4});
  document.getElementById('xuName').innerHTML='第 '+kw+' 卦 · '+esc(g.name)+' · '+(kw<=30?'上经 天道':'下经 人事');
  document.getElementById('xuText').innerHTML=
    '<div><b style="color:var(--gold)">序卦传：</b>'+esc(YJ.XUGUA[kw-1])+'</div>'+
    '<div class="lbl">卦德</div><div>'+esc(YJ.KEY[g.name]||'—')+'</div>'+
    (texts?('<div class="lbl">卦辞</div><div style="font-size:12px">'+esc(texts.gua)+'</div>'):'');
}

/* ---------- 6 消息卦 ---------- */
var xxSel=0;
function buildXiaoxi(){
  var host=document.getElementById('xxBar');
  YJ.XIAOXI.forEach(function(name,i){
    var g=guaByName(name);
    var d=document.createElement('div');d.className='xx-cell';d.setAttribute('data-i',i);
    var yang=g?YJ.yangN(g.lines):0;
    d.innerHTML='<div style="color:var(--muted)">'+YJ.XX_ZHI[i]+'月</div><div style="margin:3px 0">'+esc(name)+'</div><div class="mini">'+YJ.XX_MON[i]+' · '+YJ.XX_QI[i]+'</div>';
    d.onclick=function(){selectXX(+this.getAttribute('data-i'));};
    host.appendChild(d);
  });
  selectXX(0);
}
function selectXX(i){
  xxSel=i;
  document.querySelectorAll('.xx-cell').forEach(function(x){x.classList.toggle('on',+x.getAttribute('data-i')===i);});
  var name=YJ.XIAOXI[i], g=guaByName(name);
  document.getElementById('xxGua').innerHTML=g?guaHtml(g.lines,{w:80,h:9,gap:4}):'';
  document.getElementById('xxName').innerHTML=esc(name)+' · '+YJ.XX_MON[i]+' · '+YJ.XX_QI[i];
  var yang=g?YJ.yangN(g.lines):0;
  document.getElementById('xxInfo').innerHTML=
    '<div class="k">地支</div><div class="v">'+YJ.XX_ZHI[i]+'月</div>'+
    '<div class="k">节气</div><div class="v">'+YJ.XX_QI[i]+'</div>'+
    '<div class="k">阴阳</div><div class="v">'+yang+' 阳 / '+(6-yang)+' 阴</div>'+
    '<div class="k">卦序</div><div class="v">文王第 '+(g?g.kw:'—')+' 卦</div>'+
    (g?('<div class="k">二进制</div><div class="v">'+g.lines.join('')+'</div>'):'');
}

/* ---------- 7 八宫 ---------- */
var palSel=null;
function buildPalace(){
  var tbl=document.getElementById('palaceTable');
  var h='<tr><th>宫 / 五行</th>';
  YJ.GEN.forEach(function(x){h+='<th>'+x+'</th>';});h+='</tr>';
  for(var p=0;p<8;p++){
    h+='<tr><th style="color:var(--gold)">'+YJ.GONG[p]+' · '+YJ.TRI_EL[YJ.TRI.indexOf(YJ.GONG[p])]+'</th>';
    for(var k=0;k<8;k++){
      var lines=YJ.PALACES[p][k], g=YJ.gv(lines);
      h+='<td data-name="'+g.name+'" data-shi="'+YJ.SHI[k]+'">'+esc(g.name)+'</td>';
    }
    h+='</tr>';
  }
  tbl.innerHTML=h;
  tbl.querySelectorAll('td').forEach(function(td){
    td.onclick=function(){
      tbl.querySelectorAll('td').forEach(function(x){x.classList.remove('sel');});
      this.classList.add('sel');selectPalace(this.getAttribute('data-name'),+this.getAttribute('data-shi'));
    };
  });
  selectPalace('乾',5);
}
function selectPalace(name,shi){
  var g=guaByName(name), texts=GUA[g?g.kw-1:0];
  var shiNames=['初','二','三','四','五','上'];
  document.getElementById('palGua').innerHTML=g?guaHtml(g.lines,{w:80,h:9,gap:4}):'';
  document.getElementById('palName').innerHTML=esc(name)+(g?(' · 第 '+g.kw+' 卦'):'')+' · 世爻在'+shiNames[shi]+'爻';
  document.getElementById('palText').innerHTML=
    '<div class="kv"><div class="k">世爻</div><div class="v">'+shiNames[shi]+'爻（阳顺阴逆，由本宫初爻起）</div>'+
    '<div class="k">应爻</div><div class="v">'+shiNames[(shi+3)%6]+'爻（与世相隔三位）</div>'+
    '<div class="k">二进制</div><div class="v">'+(g?g.lines.join(''):'—')+'</div></div>'+
    (texts?('<div class="lbl">卦辞</div><div style="font-size:12px">'+esc(texts.gua)+'</div><div class="lbl">爻辞</div><div style="font-size:12px">'+texts.yao.map(function(y,i){return '<div>'+esc(y)+(i===shi?' <span style="color:var(--gold)">← 世爻</span>':'')+'</div>';}).join('')+'</div>'):'');
}

window.Modules.buildTree=buildTree;
window.Modules.buildFangyuan=buildFangyuan;
window.Modules.buildCuo=buildCuo;
window.Modules.buildHuanBian=buildHuanBian;
window.Modules.buildXu=buildXu;
window.Modules.buildXiaoxi=buildXiaoxi;
window.Modules.buildPalace=buildPalace;
})();
