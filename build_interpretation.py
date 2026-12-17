# -*- coding: utf-8 -*-
"""从本地 ZIM 抽取易学注疏，转简体，生成解读版数据底座。

注意：本脚本仅记录数据生成过程，依赖本机自备素材路径，不保证可复现；
所需 ZIM 与 decoding-iching 数据请使用者自行准备并设置环境变量。
"""
import json, re, os, html as H
from pathlib import Path
from lxml import html as LH
from libzim.reader import Archive
from opencc import OpenCC

ROOT = Path(__file__).resolve().parent
# 素材路径因机器而异：请设为你的维基文库 ZIM 与 decoding-iching 数据实际位置。
ZIM = Path(os.environ.get('WIKI_ZIM', r'/path/to/self-provided/维基文库.zim'))
BASE = ROOT / 'www' / 'data'
CC = OpenCC('t2s')

TRAD = """乾 坤 屯 蒙 需 訟 師 比 小畜 履 泰 否 同人 大有 謙 豫 隨 蠱 臨 觀 噬嗑 賁 剝 復 无妄 大畜 頤 大過 坎 離 咸 恒 遯 大壯 晉 明夷 家人 睽 蹇 解 損 益 夬 姤 萃 升 困 井 革 鼎 震 艮 漸 歸妹 豐 旅 巽 兌 渙 節 中孚 小過 既濟 未濟""".split()
assert len(TRAD) == 64

def clean_entry(a, title):
    e = a.get_entry_by_title(title)
    s = bytes(e.get_item().content).decode('utf-8', 'replace')
    root = LH.fromstring(s)
    for bad in root.xpath('//style|//script|//sup'):
        bad.getparent().remove(bad)
    t = H.unescape(root.text_content())
    t = re.sub(r'[ \t\u3000]+', ' ', t)
    t = re.sub(r'\n\s*\n+', '\n', t)
    return t.strip()

def simp(s):
    s = CC.convert(s)
    s = s.replace('说以动', '悦以动').replace('女说', '女悦')
    return s

def yao_names(lines):
    out = []
    for i, v in enumerate(lines):
        w = '九' if v == 1 else '六'
        if i == 0: out.append('初' + w)
        elif i == 5: out.append('上' + w)
        else: out.append(w + '一二三四五'[i])
    return out

def parse_ws(t, lines):
    """从维基文库《周易/<卦>》页解析卦辞、六爻、彖、象。"""
    i = t.find('易經：')
    s = t[i + 3:] if i >= 0 else t
    j = s.find('彖曰')
    body = s[:j] if j >= 0 else s
    m = re.search(r'(.*?)(?=初九|初六)', body, re.S)
    gua = m.group(1).strip() if m else ''
    gua = re.sub(r'^[^：:]{1,8}[：:]\s*', '', gua)
    labels = r'(初九|初六|九二|六二|九三|六三|九四|六四|九五|六五|上九|上六)'
    parts = re.split(labels, body)
    ymap = {}
    for k in range(1, len(parts) - 1, 2):
        ymap[parts[k]] = parts[k + 1].strip(' ：:')
    yao = [ymap.get(n, '') for n in yao_names(lines)]
    tuan = ''
    m = re.search(r'彖曰[：:](.*?)(?=象曰[：:]|This article|$)', s, re.S)
    if m: tuan = m.group(1).strip()
    xiang = [x.strip() for x in re.findall(r'象曰[：:](.*?)(?=象曰[：:]|This article|$)', s, re.S)]
    return {'gua': gua, 'yao': yao, 'tuan': tuan, 'xiang': xiang[0] if xiang else '', 'xiao': xiang[1:7]}

def main():
    a = Archive(str(ZIM))
    rows = json.load(open(BASE / 'gua64.json', encoding='utf-8'))['rows']
    dec_root = Path(os.environ.get('DECODING_ICHING_ROOT', r'/path/to/self-provided/decoding-iching'))
    labels = json.load(open(dec_root / 'www' / 'data' / 'yaoci.json', encoding='utf-8'))
    modern = json.load(open(dec_root / 'raw' / 'data__hexagram_modern_interpretations.json', encoding='utf-8'))['hexagrams']
    zheng_titles = [e.title for e in a.iter_by_title() if e.title.startswith('周易正義/')]
    result = []
    stat = {'ws': 0, 'zy': 0}
    for r in rows:
        n = r['kw']; tr = TRAD[n - 1]
        item = {'n': n, 'name': r['name'], 'lines': r['lines']}
        # 1. 维基文库经文页：补大象、小象
        try:
            w = clean_entry(a, '周易/' + tr)
            stat['ws'] += 1
            jing = parse_ws(w, r['lines'])
            item['jing'] = {k: (simp(v) if isinstance(v, str) else [simp(x) for x in v]) for k, v in jing.items()}
            item['xiang'] = item['jing']['xiang']
            item['xiao_raw'] = item['jing']['xiao']
            # 用维基文库经文修正原有 gua64.json 的错位文本
            r['gua'] = jing['gua']
            if n == 1: r['gua'] += ' 用九：見群龍无首，吉。'
            if n == 2: r['gua'] += ' 用六：利永貞。'
            r['yao'] = ['%s：%s' % (yao_names(r['lines'])[i], jing['yao'][i]) for i in range(6)]
            r['tuan'] = jing['tuan']
        except Exception as ex:
            print('WS FAIL', n, r['name'], ex)
            item['xiang'] = ''; item['xiao_raw'] = []
        # 3. 周易正义
        alias = {'无妄': '無妄'}.get(tr, tr)
        zt = next((t for t in zheng_titles if t.endswith(alias) and len(t) < 16), None)
        if zt:
            stat['zy'] += 1
            z = clean_entry(a, zt)
            z = re.sub(r'^.*?周易\s*第[一二三四五六七八九十百]+卦\s*\S+\s*', '', z, flags=re.S)
            item['zy'] = simp(z[:5000])
            item['zySrc'] = zt
        else:
            item['zy'] = ''; item['zySrc'] = ''
        # 4. 白话与标签
        md = modern[n - 1]
        item['core'] = CC.convert(md.get('core_meaning', ''))
        item['plain'] = CC.convert(md.get('modern_explanation', ''))
        item['advice'] = CC.convert(md.get('decision_advice', ''))
        item['timing'] = CC.convert(md.get('timing', ''))
        item['labs'] = [next((x['lab'] for x in labels if x['n'] == n and x['p'] == i + 1), 0) for i in range(6)]
        item['src'] = '維基文库 '+tr+' / 周易正義'
        result.append(item)
        print(n, r['name'], 'ws', bool(item.get('xiang')), 'zy', bool(item['zy']))
    out = BASE / 'interpretations.json'
    json.dump({'total': 64, 'stat': stat, 'rows': result}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    gpath = BASE / 'gua64.json'
    gd = json.load(open(gpath, encoding='utf-8'))
    gd['rows'] = rows
    json.dump(gd, open(gpath, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('DONE', out, out.stat().st_size, stat, '| gua64 fixed')

if __name__ == '__main__':
    main()
