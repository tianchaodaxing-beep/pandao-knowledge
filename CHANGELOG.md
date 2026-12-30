# 深度版 v2（2026-12-30）

## 简体中文

- 首屏升级为资料检索仪表盘：4 枚实时联动指标（已载入文档与版本数、发现新旧变动条款数、当前命中段落数、已勾选待引用条数），加按月折线趋势图「制度修订频次与关键词命中分布」。鼠标悬停出十字标尺与浮窗，点击节点直接定位到该版差异。
- 导入多文件先比对内容摘要：完全重复的文件自动跳过并写明来源版本；同名异文自动保留为旧版与新版，可一键展开并排逐段差异，新增标蓝、删改标红，两侧都带原文行号。
- 检索结果支持多选勾选，一键导出带文档名、版本号、原行号和原文摘录的引用清单（Markdown、CSV、白底 A4 打印汇编）。
- 资料包升级为 v2 格式，断网可 100% 还原文档、版本、查询、引用清单与已展开的差异；旧版 v1 资料包仍可恢复。
- 命中结果标注现行版与旧版，默认现行版优先，避免误引旧规定。

## English

- The first screen is now a knowledge dashboard: four live metrics (loaded documents and versions, changed clauses found between versions, matched passages, citations picked) plus a monthly line chart of revision frequency and keyword hits. Hovering shows a crosshair and tooltip; clicking a node jumps to that version's diff.
- Importing several files compares content digests first: identical files are skipped with a note naming the version they match, and a same-named file with different content is kept as an old and a new version. One click expands a side-by-side paragraph diff with additions in blue, deletions and edits in red, and original line numbers on both sides.
- Search results can be ticked in bulk and exported as a citation list carrying document name, version, original line range and the quoted text (Markdown, CSV, or a white A4 print compilation).
- The document bundle is now v2 and restores documents, versions, query, citations and opened diffs 100% offline. v1 bundles still load.
- Results are tagged as current or old version, with current versions ranked first, so old rules are not cited by mistake.

# 1.1.0

## 简体中文

- 增强韩文助词与英文词形召回：`반품 신청` 可命中「반품은 … 신청합니다」，`return ship` 可命中「Returns … shipping」。
- 新增搜索结果卡片一键复制正文，以及带出处引用（文件名与行号）复制。
- 新增页内快速粘贴建档和按文件来源筛选命中结果。
- 新增 3 套多语言预设与一步撤销；界面升级为明净白瓷旗舰风格；增删资料后自动隐藏「演示数据」。

## English

- Improves recall for Korean particles and English word forms: `반품 신청` now matches “반품은 … 신청합니다”, and `return ship` matches “Returns … shipping”.
- Adds one-click copy of the passage and of a cited quote (file name plus line range) on every result card.
- Adds an inline quick-paste note builder and per-file filtering of search results.
- Adds three multilingual presets with one-step undo, the bright porcelain flagship interface, and an auto-hiding “Demo data” badge.

# 1.0.5

Version 1.0.5 fixes year-end date handling. Only the shared date parser changed. The calculations in this tool are unchanged.

Starting with version 1.0.5, the tool is free for personal and non-commercial use. Commercial use requires a separate written license. Contact [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com).

Version 1.0.4 and earlier releases retain their original MIT license.

# 1.0.4

Add a contact email for project enquiries and collaboration: [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com).

# 1.0.3

## 简体中文

补齐中文和英文说明、安装与使用方法。网页增加中英文切换，表格模板和导出标题跟随界面语言。保留已有中文入口、数据内容和原始许可证。

## English

Added Chinese and English documentation, installation and usage guides. Web pages support language switching; spreadsheet template and export headers follow the selected language. Existing Chinese entry points, user data and original license notices are retained.

Project: Local document search.
