# -*- coding: utf-8 -*-
"""从本项目自有的 gua64.json 派生变卦模块数据 bian_gua.json。

背景：早期版本的 data/bian_gua.json 取自第三方项目，许可状态不明。
本脚本改用本项目已校正的 gua64.json（经文取自维基文库，古籍公版），
仅做繁转简与格式整理，输出结构保持不变，避免任何第三方数据依赖。

用法：python build_bian_data.py
依赖：opencc（仅数据生成时需要，运行时站点不依赖）
"""
import json
import re
from pathlib import Path
from opencc import OpenCC

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'www' / 'data' / 'gua64.json'
OUT = ROOT / 'www' / 'data' / 'bian_gua.json'
CC = OpenCC('t2s')

YAO_LABEL = re.compile(r'^(初九|初六|九[二三四五]|六[二三四五]|上九|上六)[：:]\s*')
YONG = re.compile(r'用[九六][：:].*$', re.S)


def simp(s):
    """繁体转简体，统一空白与句读。"""
    s = CC.convert(s)
    s = s.replace('\n', '').replace('\r', '')
    s = re.sub(r'[ \t\u3000]+', '', s)
    s = s.replace('；', '，')
    return s.strip(' ，。:：')


def gua_detail(s):
    """卦辞：转简体，去掉用九/用六附辞。"""
    s = YONG.sub('', s)
    return simp(s)


def yao_detail(s):
    """爻辞：转简体，去掉「初九：」等标签与用九/用六附辞。"""
    s = YAO_LABEL.sub('', s.strip())
    s = YONG.sub('', s)
    return simp(s)


def main():
    rows = json.loads(SRC.read_text(encoding='utf-8'))['rows']
    data = {'gua': []}
    for r in rows:
        data['gua'].append({
            'gua-name': r['name'],
            'gua-xiang': ''.join(str(b) for b in r['lines']),
            'gua-detail': gua_detail(r['gua']),
            'yao-detail': [yao_detail(y) for y in r['yao']],
        })
    assert len(data['gua']) == 64
    assert all(len(g['yao-detail']) == 6 for g in data['gua'])
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('WROTE', OUT, OUT.stat().st_size, 'bytes,', len(data['gua']), 'guas')


if __name__ == '__main__':
    main()
