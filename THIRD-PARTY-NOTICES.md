# 第三方内容与许可声明

本项目采用「代码 MIT + 数据沿用各自来源许可」的分层方式。主仓库的 MIT LICENSE 仅覆盖本项目的原创代码；`www/data/` 下的数据文件按下列来源分别许可。使用数据前请阅读对应条款。

| 内容 / 文件 | 来源 | 许可与要求 |
|---|---|---|
| 关系算法 `www/js/engine.js`（六十四卦生成、错综互、八宫等纯函数） | 移植自 `jianxinss/iching-64-motion` 的 `src/g/data.ts`，© voidJan / @voidJan | **MIT**。已保留移植出处；MIT 全文见下。 |
| 经文、彖象、大象小象、周易正义整理文本（`gua64.json`、`interpretations.json` 的 `jing`/`zy` 字段） | 维基文库（古籍本身为公版）的整理文本 | **CC BY-SA 4.0**：需署名、相同方式共享。 |
| 爻辞库 `www/data/yaoci.json` 及 `interpretations.json` 的 `core`/`plain`/`advice`/`timing`/`labs` 字段 | `muyen/decoding-iching` 的 384 爻机器可读标签 | **CC BY-NC-SA 4.0**：仅非商业使用，需署名、相同方式共享。吉凶标签为判词关键词统计，不是预测结论。 |
| 命题卡 `www/data/cards64.json` | 本项目原创；叙事结构参考《易说新语·归妹卦》 | 随本项目 MIT 许可；为现代演绎，非古籍原文。 |
| 变卦数据 `www/data/bian_gua.json` | 本项目由 `gua64.json` 派生（见 `build_bian_data.py`），经文为古籍公版 | 随本项目 MIT 许可；不含任何第三方项目数据。 |
| 本地讲义包 `www/data/lectures.json` | 南怀瑾《易经杂说》、倪海厦《人间道》《四柱命卦》 | 版权归各自权利人。**本仓库不包含其正文**，由使用者自备合法授权数据。 |

## engine.js 上游 MIT 许可全文

```
MIT License

Copyright (c) voidJan (@voidJan)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 说明

- `bian_gua.json` 已于本次开源改造中改为项目自有派生数据，不再依赖 `Ovilia/biangua`；故不再列为风险项。
- 讲义正文受版权保护，未随仓库分发；`reader.js` 在缺失讲义包时以空态提示，不影响其余模块。
- 本项目为结构探索与学习工具，不是占卜工具；所有解读与标签均不构成对未来的预测。
