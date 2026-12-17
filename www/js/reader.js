(function(){
  var CARDS=[], INFO=[], LEC=null, cur=1, kind='classic';
  var $={sel:null,badge:null,gua:null,trigram:null,xu:null,theme:null,symptom:null,scenes:null,pivot:null,quote:null,body:null,tabs:null};

  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function lab(v){return v===1?'<span class="rd-lab ji">吉</span>':(v===-1?'<span class="rd-lab xiong">凶</span>':'<span class="rd-lab">中</span>');}
  function para(title,text){return '<div class="rd-block"><h4>'+title+'</h4><div class="rd-text">'+esc(text||'（无）')+'</div></div>';}
  function note(title,text){return '<div class="rd-block"><h4>'+title+'</h4><div class="rd-note">'+esc(text||'')+'</div></div>';}

  var TRI_NAT={乾:'天',坤:'地',震:'雷',艮:'山',离:'火',坎:'水',兑:'泽',巽:'风'};
  function comboName(r){
    if(!r) return '';
    var up=r.up, lo=r.lo, a=TRI_NAT[up]||up, b=TRI_NAT[lo]||lo;
    return up===lo ? (up+'为'+a) : (a+b+r.name);
  }
  function triKV(k,v){return '<span class="k">'+esc(k)+'</span><span class="v">'+esc(v)+'</span>';}
  function triBlock(label,name){
    var i=YJ.TRI.indexOf(name);
    if(i<0) return '';
    return '<div class="tri-row"><b>'+esc(label+' '+name+'（'+YJ.TRI_XIANG[i]+'）')+'</b>'+
      '<div>'+triKV('性',YJ.TRI_XING[i])+' · '+triKV('家',YJ.TRI_JIA[i])+' · '+triKV('身',YJ.TRI_BODY[i])+'</div>'+
      '<div>'+triKV('兽',YJ.TRI_ANIMAL[i])+' · '+triKV('五行',YJ.TRI_EL[i])+'</div>'+
      '<div>'+triKV('先天',YJ.TRI_XT_DIR[i])+' · '+triKV('后天',YJ.TRI_HT_DIR[i])+'</div></div>';
  }
  function trigramPanel(r){
    return '<div class="tri-cap">八卦象性 · 说卦传</div>'+triBlock('上卦',r.up)+triBlock('下卦',r.lo);
  }
  function xuStrip(r){
    var prev=cur===1?'':GUA[cur-2].name+' → 受之以 → ';
    var phrase=YJ.XUGUA[cur-1]||'';
    var de=YJ.KEY[r.name]||'—';
    var jing=cur<=30?'上经 · 天道':'下经 · 人事';
    return '<b>因果相受 · 序卦传</b>'+
      '<span class="chain">'+esc(prev+r.name)+'</span>'+
      '<span class="phrase">'+esc(phrase)+'</span>'+
      '<span class="meta">卦德 '+esc(de)+' · '+esc(jing)+'</span>';
  }
  function renderHeader(){
    var c=CARDS[cur-1], r=GUA[cur-1], it=INFO[cur-1], lec=LEC&&LEC.rows[cur-1];
    var upTag=r.up+'（'+(TRI_NAT[r.up]||'')+'）';
    var loTag=r.lo+'（'+(TRI_NAT[r.lo]||'')+'）';
    $.gua.innerHTML=guaHtml(r.lines,{w:84,h:9,gap:6,up:upTag,lo:loTag})+'<div class="gua-name">'+esc(comboName(r))+'</div>';
    $.trigram.innerHTML=trigramPanel(r);
    $.xu.innerHTML=xuStrip(r);
    $.theme.textContent=c.theme;
    $.symptom.textContent='现实症状 · '+c.symptom;
    $.scenes.innerHTML=c.scenes.map(function(s){return '<div class="rd-scene">'+esc(s)+'</div>';}).join('');
    $.pivot.textContent='行动主线 · '+c.pivot;
    $.quote.textContent=c.quote;
    var nh=(lec&&lec.nh&&lec.nh.length)||0, rj=(lec&&lec.rj&&lec.rj.length)||0, mg=(lec&&lec.mg&&lec.mg.length)||0;
    $.badge.textContent='解读卡 '+cur+'/64 · 讲义：南怀瑾 '+nh+' 节 / 人间道 '+rj+' 讲 / 四柱命卦 '+mg+' 讲 / 正义 '+(it.zy?'有':'无');
  }

  function renderClassic(){
    var r=GUA[cur-1], it=INFO[cur-1];
    var s=para('卦辞 · 经文',r.gua);
    s+=para('爻辞 · 六爻',r.yao.map(function(x){return x;}).join('\n'));
    s+=para('彖曰',r.tuan);
    s+=para('象曰 · 大象',it.xiang||'');
    if(it.xiao_raw&&it.xiao_raw.length) s+=para('象曰 · 小象',it.xiao_raw.join('\n'));
    return s;
  }

  function lectureBlock(title,list,emptyMsg){
    if(!list||!list.length) return note(title,emptyMsg||'本卦在此讲义中没有专节，可到「来源与边界」查看总论入口。');
    var s='<div class="rd-block"><h4>'+title+'</h4>';
    list.forEach(function(item,idx){
      s+='<details'+(idx===0?' open':'')+'><summary>'+esc(item.t)+'</summary>';
      var secs=item.s||[];
      if(!secs.length&&item.x) secs=[{t:item.t,x:item.x}];
      if(!secs.length) s+='<div class="rd-text">（无正文）</div>';
      secs.forEach(function(sec){
        s+='<div class="rd-text" style="margin-top:10px">'+esc(sec.x)+'</div>';
      });
      s+='</details>';
    });
    return s+'</div>';
  }

  function trimGuaSymbol(s){return String(s||'').replace(/[\u4dc0-\u4dff]/g,'').trim();}
  function fullGuaName(){return comboName(GUA[cur-1]);}

  function lecturePage(title,list,emptyMsg){
    var s='<div class="ni-title">'+esc(title)+'</div>';
    if(!list||!list.length) return s+note('讲义','　'+(emptyMsg||'本卦无对应讲义。'));
    list.forEach(function(item){
      s+='<div class="ni-sec"><h4>'+esc(trimGuaSymbol(item.t))+'</h4>';
      var secs=item.s||[];
      if(!secs.length&&item.x) secs=[{t:item.t,x:item.x}];
      secs.forEach(function(sec){
        s+='<div class="rd-text">'+esc(sec.x||'（无正文）')+'</div>';
      });
      s+='</div>';
    });
    return s;
  }

  function renderNan(){
    var lec=LEC&&LEC.rows[cur-1];
    var s=note('读法','南怀瑾《易经杂说》为讲记，转自劝学网。乾、坤、屯、蒙、需五卦有专节，其余卦多散见于通识与「杂说其它卦」中，可在页尾展开总论目录。文本为简体显示。');
    s+=lectureBlock('《易经杂说》· 本卦专节',lec&&lec.nh,'本卦在《易经杂说》中没有专节。');
    var g=LEC&&LEC.general;
    if(g&&g.length){
      s+='<div class="rd-block"><h4>通识总论 · '+g.length+' 节</h4><details><summary>展开总论目录</summary>';
      g.forEach(function(item){s+='<div class="rd-text" style="margin-top:8px"><b>'+esc(item.t)+'</b>'+(item.s&&item.s[0]?'　'+esc(item.s[0].x.slice(0,220))+'…':'')+'</div>';});
      s+='</details></div>';
    }
    return s;
  }

  function renderRenjian(){
    var lec=LEC&&LEC.rows[cur-1];
    return lecturePage('第'+cur+'卦 · '+fullGuaName()+'　倪师《人间道》',lec&&lec.rj,'本卦无「人间道」讲课文稿。');
  }

  function renderMinggua(){
    var lec=LEC&&LEC.rows[cur-1];
    return lecturePage('四柱命卦 · '+fullGuaName(),lec&&lec.mg,'本卦无四柱命卦讲义。');
  }

  function renderZheng(){
    var it=INFO[cur-1];
    return note('来源',it.zySrc||'')+para('孔颖达《周易正义》· '+GUA[cur-1].name, it.zy||'');
  }

  function renderSource(){
    var it=INFO[cur-1];
    return '<div class="rd-note" style="line-height:2">'+
      '<b>一、命题卡（现代解读）</b><br>一句话命题、现实症状、三个场景、行动主线为本项目按《易说新语·归妹卦》的叙事结构整理的现代演绎，非古籍原文，标注为「现代解读」。它以卦德、卦体结构与经文为骨架，不宣称占断，也不把吉凶当定数。<br><br>'+
      '<b>二、经文与注疏</b><br>卦辞、爻辞、彖辞沿用本项目原有 64 卦数据；大象、小象、周易正义整理自维基文库（古籍公版），由繁体经 OpenCC 转为简体显示，条目原名保留在本页。伊川易传已移除。<br><br>'+
      '<b>三、南怀瑾《易经杂说》</b><br>取自 big-dollar/YiJingZaShuo（转自劝学网）。乾、坤、屯、蒙、需五卦有专节，其余内容归入通识总论。该文本为现代讲记，版权归原作者与劝学网所有；本仓库不含讲义正文，仅说明数据来源。<br><br>'+
      '<b>四、倪师《人间道》与《四柱命卦》</b><br>取自讲课转录稿（yijing / yijing_minggua，共 64 卦人间道与 64 卦命卦讲义），分别置于两个独立标签页。源文件残留的 HTML 表格已清理；版权归原权利人，本仓库不含讲义正文。<br><br>'+
      '<b>五、吉凶标签</b><br>来自 decoding-iching 对 384 爻的机器标注（吉 133 / 中 187 / 凶 64），是判词统计，不是预测结论。<br><br>'+
      '<b>六、许可</b><br>维基文库文本依 CC BY-SA 4.0 发布；南怀瑾、倪海厦讲稿版权归各自权利人，本仓库不随附其正文，仅保留出处说明。详见仓库 THIRD-PARTY-NOTICES.md。<br><br>'+
      '<b>七、本卦条目</b><br>'+esc(it.src||'')+'　正义条目：'+esc(it.zySrc||'无')+
      '</div>';
  }

  function renderBody(){
    if(!LEC && (kind==='nan'||kind==='renjian'||kind==='minggua')){
      $.body.innerHTML='<div class="rd-note">未安装本地讲义包：本仓库不包含南怀瑾、倪海厦讲稿正文。如需启用，请将自备的合法授权数据整理为 <code>www/data/lectures.json</code> 后刷新页面（字段结构见 <code>build_lectures.py</code>）。</div>';
      return;
    }
    $.body.innerHTML = kind==='classic'?renderClassic()
      : kind==='nan'?renderNan()
      : kind==='renjian'?renderRenjian()
      : kind==='minggua'?renderMinggua()
      : kind==='zheng'?renderZheng()
      : renderSource();
  }

  function bind(){
    document.querySelectorAll('.rd-tab').forEach(function(b){
      b.onclick=function(){
        document.querySelectorAll('.rd-tab').forEach(function(x){x.classList.remove('on');});
        b.classList.add('on'); kind=b.dataset.k; renderBody();
      };
    });
    $.sel.onchange=function(){cur=parseInt($.sel.value,10);renderHeader();renderBody();};
  }

  window.Reader={
    init:function(){
      $.sel=document.getElementById('rdSel');$.badge=document.getElementById('rdBadge');
      $.gua=document.getElementById('rdGua');$.trigram=document.getElementById('rdTrigram');
      $.xu=document.getElementById('rdXu');$.theme=document.getElementById('rdTheme');
      $.symptom=document.getElementById('rdSymptom');$.scenes=document.getElementById('rdScenes');
      $.pivot=document.getElementById('rdPivot');$.quote=document.getElementById('rdQuote');
      $.body=document.getElementById('rdBody');
      function optionalJson(u){
        return fetch(u).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});
      }
      Promise.all([
        fetch('data/cards64.json').then(function(r){return r.json();}),
        fetch('data/interpretations.json').then(function(r){return r.json();}),
        optionalJson('data/lectures.json')
      ]).then(function(ds){
        CARDS=ds[0];INFO=ds[1].rows;LEC=ds[2];
        $.sel.innerHTML=GUA.map(function(g){return '<option value="'+g.kw+'">'+g.kw+' · '+esc(g.name)+'</option>';}).join('');
        $.sel.value='1';bind();renderHeader();renderBody();
        var h=(location.hash||'').replace(/^#/,'');
        if(h){var b=document.querySelector('.rd-tab[data-k="'+h+'"]');if(b)b.click();}
      }).catch(function(e){$.badge.textContent='解读数据载入失败：'+e.message;});
    }
  };
})();
