/* 爻辞库 · 源自 muyen/decoding-iching 离线研究台（384 爻机器可读标签）
   移植到解读版：原生 JS，复用解读版配色与 GUA 数据，无外部依赖。 */
(function(){
'use strict';

var ROWS=[], labFilter=null, uiReady=false;
function $(s){return document.querySelector(s);}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function labName(v){return v===1?'吉':v===-1?'凶':'中';}
function labCls(v){return v===1?'ji':v===-1?'xiong':'zhong';}
function labTag(v){return '<span class="rd-lab '+labCls(v)+'">'+labName(v)+'</span>';}

function initUI(){
  var sel=$('#yaociGua');
  (window.GUA||[]).forEach(function(g){
    var o=document.createElement('option');
    o.value=g.kw; o.textContent=g.kw+' · '+g.name;
    sel.appendChild(o);
  });
  document.querySelectorAll('#yaociLab .tag').forEach(function(t){
    t.onclick=function(){
      var v=+t.getAttribute('data-v');
      labFilter=(labFilter===v)?null:v;
      document.querySelectorAll('#yaociLab .tag').forEach(function(x){x.classList.toggle('on',+x.getAttribute('data-v')===labFilter);});
      render();
    };
  });
  ['#yaociQ','#yaociGua','#yaociPos'].forEach(function(id){$(id).addEventListener('input',render);});
  uiReady=true;
}

function render(){
  var q=$('#yaociQ').value.trim();
  var gn=+$('#yaociGua').value||0;
  var pos=$('#yaociPos').value;
  var POS=['初','二','三','四','五','上'];
  var rows=ROWS.filter(function(x){
    if(labFilter!==null && x.lab!==labFilter) return false;
    if(gn && x.n!==gn) return false;
    if(pos && POS[x.p-1]!==pos) return false;
    if(q && x.t.indexOf(q)<0 && (x.jk||[]).join('').indexOf(q)<0 && (x.xk||[]).join('').indexOf(q)<0) return false;
    return true;
  });
  $('#yaociCount').textContent='命中 '+rows.length+' / 384 爻';
  $('#yaociList').innerHTML=rows.slice(0,300).map(function(x){
    var yao=POS[x.p-1]||'';
    return '<div class="yaoci-row">'+
      '<div class="yaoci-head">'+labTag(x.lab)+
        '<b>'+x.n+' · '+esc(x.name)+'</b> · '+yao+'爻 · '+esc(x.b)+'</div>'+
      '<div class="yaoci-text">'+esc(x.t)+'</div>'+
      ((x.jk||[]).length||(x.xk||[]).length
        ? '<div class="mini">吉：'+esc((x.jk||[]).join(' '))+'　凶：'+esc((x.xk||[]).join(' '))+'</div>' : '')+
    '</div>';
  }).join('')||'<div class="mini">无命中</div>';
}

function init(){
  initUI();
  fetch('data/yaoci.json').then(function(r){return r.json();}).then(function(d){
    ROWS=d||[];
    if(uiReady) render();
  }).catch(function(){
    $('#yaociList').innerHTML='<div class="mini">爻辞库数据加载失败，请检查 data/yaoci.json。</div>';
  });
}

window.Yaoci={init:init};
})();
