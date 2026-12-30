# 企业资料检索工具

简体中文 · [English](README.en.md)

检索本机资料，显示原文、文件名和行号。

浏览器本机运行，无需注册，也无需配置付费接口。演示资料均为虚构示例。

[在线使用](https://tianchaodaxing-beep.github.io/pandao-knowledge/) · [下载版本](https://github.com/tianchaodaxing-beep/pandao-knowledge/releases/latest) · [全部工具](https://github.com/tianchaodaxing-beep/pandao-open-tools)

![界面预览](docs/preview.png)


## 深度版 v2 更新（2026-12-30）

- 首屏升级为资料检索仪表盘：4 枚实时联动指标加按月折线趋势图，悬停出十字标尺与浮窗，点击节点定位到该版差异。
- 导入多文件先比对内容摘要：完全重复自动跳过并提示来源版本；同名异文保留为旧版与新版，可一键展开并排逐段差异（新增标蓝、删改标红、带原文行号）。
- 检索结果可多选勾选，一键导出带文档名、版本号、原行号和原文摘录的引用清单（Markdown、CSV、白底 A4 打印汇编）。
- 资料包升级为 v2 格式，断网 100% 还原；旧版 v1 资料包仍可恢复。

## 1.1.0 更新

- 增强韩文助词与英文词形召回：`반품 신청` 可命中「반품은 … 신청합니다」，`return ship` 可命中「Returns … shipping」。
- 新增搜索结果卡片一键复制正文，以及带出处引用（文件名与行号）复制。
- 新增页内快速粘贴建档和按文件来源筛选命中结果。
- 新增 3 套多语言预设与一步撤销；界面升级为明净白瓷旗舰风格；增删资料后自动隐藏「演示数据」。

## 开始使用

从版本页面下载工具压缩包，解压后双击 `index.html`。Windows 也可以双击 `启动工具.cmd`。需要保留整个目录，不能只复制HTML文件。

1. 导入TXT、Markdown、CSV或JSON文字资料，可以多选；完全重复的文件会自动跳过，同名但内容不同的文件会保留为新版本。
2. 输入关键词或问题，检索相关原文；命中结果标注现行版与旧版，可在「新旧版本对照」里展开逐段差异。
3. 勾选需要的段落，一键导出引用清单（Markdown、CSV 或白底 A4 打印汇编）。
4. 导出资料包并在下次恢复，资料包连同版本、引用清单一起还原。

## 文件与数据

表格支持 `.xlsx`、`.xls`、`.csv`、`.tsv`；只读取第一个工作表。单表最多20,000行、10 MB。文字文件的支持范围以工具说明为准。

输入资料在浏览器本机处理，不会通过本工具上传到服务器；点击外部反馈链接时会打开GitHub。导出文件由使用者保管。当前版本不自动保存输入，关闭前请导出需要的结果。

## 使用范围

提供文字检索，不生成语言模型答案。不读取PDF和Word，不进行文字识别。资料保留在当前页面内存，关闭前请按需导出资料包。

## 开发与许可

使用 Node.js 20 或更新版本运行 `npm test`。运行网页无需安装Node.js或其他依赖。

1.0.5 修复了跨年日期识别问题。从这个版本起，个人与非商用免费，商用须联系 [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com) 单独取得书面授权。详见 [许可全文](LICENSE)。

1.0.4 及以前的版本仍按发布时的 MIT 协议使用。第三方表格库的许可见 [第三方声明](THIRD_PARTY_NOTICES.md)。

## 反馈与定制需求

请通过[项目问题区](https://github.com/tianchaodaxing-beep/pandao-knowledge/issues)描述使用场景、遇到的问题或希望增加的功能。公开反馈请使用演示资料，避免提交客户资料和账号凭据。

## 界面语言

保留中文使用方式，英文说明见 README.en.md。有网页的工具可点击页面上的 English 切换语言，点击“中文”返回。语言切换不会改写已有输入。

## Contact

Project enquiries and collaboration: [tianchaodaxing@gmail.com](mailto:tianchaodaxing@gmail.com)
