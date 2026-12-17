"""把南怀瑾《易经杂说》与倪海厦讲义整理成解读页数据。

南怀瑾来源：big-dollar/YiJingZaShuo（GitHub，转自劝学网）
倪海厦来源：讲课转录稿（yijing / yijing_minggua，需使用者自备合法授权素材）
输出：www/data/lectures.json

注意：本脚本仅记录数据生成过程，依赖本机自备素材路径，不保证可复现；
受版权保护的讲义正文不随仓库分发。
"""
import os, re, json, html, urllib.parse

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'www', 'data', 'lectures.json')
# 素材路径因机器而异：请改成你本机自备素材的实际位置（环境变量优先）。
NH_ROOT = os.environ.get('NH_ROOT', r'/path/to/self-provided/YiJingZaShuo-master')
NHX_ROOT = os.environ.get('NHX_ROOT', r'/path/to/self-provided/lecture-assets')

TRAD = "乾 坤 屯 蒙 需 訟 師 比 小畜 履 泰 否 同人 大有 謙 豫 隨 蠱 臨 觀 噬嗑 賁 剝 復 无妄 大畜 頤 大過 坎 離 咸 恒 遯 大壯 晉 明夷 家人 睽 蹇 解 損 益 夬 姤 萃 升 困 井 革 鼎 震 艮 漸 歸妹 豐 旅 巽 兌 渙 節 中孚 小過 既濟 未濟".split()


def strip_html(text):
    """去掉源讲义里残留的 HTML 表格/标签，避免 <table> 被当作正文显示。"""
    text = re.sub(r'(?is)<table\b.*?</table>', '', text)
    text = re.sub(r'(?i)<br\s*/?>', '\n', text)
    text = re.sub(r'(?s)<[^>]+>', '', text)
    return html.unescape(text)


def clean(text):
    text = strip_html(text)
    text = re.sub(r'^---[\s\S]*?---', '', text)
    text = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', text)
    text = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', text)
    text = re.sub(r'^\s*#+\s*', '', text, flags=re.M)
    text = re.sub(r'[ \t\u3000]+', ' ', text)
    text = re.sub(r'\n\s*\n+', '\n', text)
    return text.strip()


def split_sections(text):
    """按四级标题切分，返回 [(标题, 正文)]。"""
    parts = re.split(r'(?m)^####\s+', text)
    out = []
    for p in parts[1:]:
        lines = p.split('\n', 1)
        title = lines[0].strip()
        body = clean(lines[1] if len(lines) > 1 else '')
        if len(body) >= 20:
            out.append({'t': title, 'x': body})
    if not out:
        body = clean(text)
        if len(body) >= 20:
            out.append({'t': '全文', 'x': body})
    return out


# ---------- 南怀瑾《易经杂说》 ----------
# 逐卦部分：乾、坤、屯、蒙、需；其余归为总论
GUA_DIR = {'三、乾卦杂说': 1, '四、坤卦杂说': 2, '五、屯卦杂说': 3,
           '六、蒙卦杂说': 4, '七、需卦杂说': 5}

nan_gua = {i: [] for i in range(1, 65)}
nan_general = []

for root, dirs, files in os.walk(NH_ROOT):
        rel = os.path.relpath(root, NH_ROOT).replace('\\', '/')
        cat = rel.split('/')[0]
        def chapter_no(name):
            m = re.match(r'(\d+)', name)
            return int(m.group(1)) if m else 999

        for f in sorted(files, key=chapter_no):
            if not f.endswith('.md') or f == 'README.md':
                continue
            p = os.path.join(root, f)
            try:
                raw = open(p, encoding='utf-8').read()
            except Exception:
                continue
            secs = split_sections(raw)
            title = re.sub(r'^\d+、', '', urllib.parse.unquote(f)[:-3])
            item = {'t': title, 's': secs}
            target = nan_gua.get(GUA_DIR.get(cat, 0))
            if target is not None:
                target.append(item)
            else:
                nan_general.append(item)

# ---------- 倪海厦《天纪》讲义 ----------
# yijing/      = 人间道讲课文稿（64卦，口语逐卦讲）
# yijing_minggua/ = 四柱命理讲义（64卦，先天/后天/流年卦）
renjian = {}
minggua = {}

for f in os.listdir(os.path.join(NHX_ROOT, 'yijing')):
    if not f.endswith('.md'):
        continue
    m = re.match(r'(\d+)\.', urllib.parse.unquote(f))
    if not m:
        continue
    no = int(m.group(1))
    if 1 <= no <= 64:
        raw = open(os.path.join(NHX_ROOT, 'yijing', f), encoding='utf-8', errors='replace').read()
        renjian[no] = [{'t': s['t'], 'x': s['x']} for s in split_sections(raw)]

for f in os.listdir(os.path.join(NHX_ROOT, 'yijing_minggua')):
    if not f.endswith('.md'):
        continue
    m = re.match(r'(\d+)\.', urllib.parse.unquote(f))
    if not m:
        continue
    no = int(m.group(1))
    if 1 <= no <= 64:
        raw = open(os.path.join(NHX_ROOT, 'yijing_minggua', f), encoding='utf-8', errors='replace').read()
        minggua[no] = [{'t': s['t'], 'x': s['x']} for s in split_sections(raw)]

rows = []
for i in range(1, 65):
    rows.append({
        'kw': i,
        'nh': nan_gua[i],
        'rj': renjian.get(i, []),
        'mg': minggua.get(i, []),
    })

data = {
    'stat': {
        'nan_general': len(nan_general),
        'nan_gua': {str(k): len(v) for k, v in nan_gua.items() if v},
        'renjian': len(renjian),
        'minggua': len(minggua),
    },
    'general': nan_general,
    'rows': rows,
}

with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'))

print('WROTE', OUT, os.path.getsize(OUT))
print('stat', json.dumps(data['stat'], ensure_ascii=False))
for i in [1, 54]:
    r = rows[i - 1]
    print(i, TRAD[i-1], '南', len(r['nh']), '人间道', len(r['rj']), '命卦', len(r['mg']))
    if r['nh']: print('  南首:', r['nh'][0]['t'], r['nh'][0]['s'][0]['t'] if r['nh'][0]['s'] else '')
    if r['rj']: print('  倪首:', r['rj'][0]['t'], len(r['rj'][0]['x']))
    if r['mg']: print('  命首:', r['mg'][0]['t'], len(r['mg'][0]['x']))
