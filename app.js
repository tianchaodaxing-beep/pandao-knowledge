(function () {
  "use strict";
  const U = Pandao,
    B = Business;
  const app = U.mount({
    id: "knowledge",
    title: "企业资料检索工具",
    category: "资料与知识",
    eyebrow: "PANDAO // AI 资料雷达",
    repo: "https://github.com/tianchaodaxing-beep/pandao-knowledge",
  });
  const SVG_NS = "http://www.w3.org/2000/svg";
  const SERIES = [
    { key: "revised", label: "修订文档数", color: "#2563eb", area: true },
    { key: "changed", label: "变动段数", color: "#d97706" },
    { key: "hits", label: "命中数", color: "#475569" },
  ];
  const PRESETS = [
    {
      label: "中文客服 SOP",
      query: "退货退款流程",
      documents: [
        {
          name: "售后流程.md",
          versions: [
            {
              date: "2026-02-10",
              text: "# 售后流程\n\n客户提出退货申请后，客服在 24 小时内核对订单与商品状态。\n\n退款金额以实际付款记录为依据，运费按订单约定处理。\n\n收到退货后，仓库记录商品数量、外观和配件，并在售后台账登记。\n\n客服确认仓库记录后处理退款，并在台账写明处理日期与结果。",
            },
            {
              date: "2026-05-18",
              text: "# 售后流程\n\n客户提出退货申请后，客服在 12 小时内核对订单与商品状态。\n\n退款金额以实际付款记录为依据，运费按订单约定处理。\n\n收到退货后，仓库记录商品数量、外观和配件，并在售后台账登记。\n\n客服确认仓库记录后处理退款，并在台账写明处理日期与结果。\n\n超过 7 天的退货申请需由售后主管复核后处理。",
            },
            {
              date: "2026-09-22",
              text: "# 售后流程\n\n客户提出退货申请后，客服在 12 小时内核对订单与商品状态。\n\n退款金额以实际付款记录为依据，运费按订单约定处理。\n\n收到退货后，仓库记录商品数量、外观和配件，并在售后台账登记。\n\n客服确认仓库记录后处理退款，并在台账写明处理日期与结果。\n\n超过 7 天的退货申请需由售后主管复核后处理。\n\n退款原路退回，处理完成后向客户发送结果通知。",
            },
          ],
        },
        {
          name: "采购流程.md",
          versions: [
            {
              date: "2026-01-15",
              text: "# 采购流程\n\n补货前核对现有库存、在途库存与近期销量。\n\n报价需要包含单价、包装数量、起订量、运输费用和有效期。\n\n供应方变更材料或交付日期时，采购人员需要更新记录并通知相关人员。",
            },
            {
              date: "2026-06-08",
              text: "# 采购流程\n\n补货前核对现有库存、在途库存与近期销量。\n\n报价需要包含单价、包装数量、起订量、运输费用和有效期。\n\n供应方变更材料或交付日期时，采购人员需要更新记录并通知相关人员。\n\n采购周期以供应方实际交付记录为依据，超过约定周期需重新评估。",
            },
          ],
        },
        {
          name: "库存管理.md",
          versions: [
            {
              date: "2026-03-04",
              text: "# 库存管理\n\n每日记录现货数量、在途数量与已占用数量。\n\n盘点差异需在两个工作日内查明原因并登记。\n\n安全库存按近 30 天日均销量计算。",
            },
            {
              date: "2026-07-19",
              text: "# 库存管理\n\n每日记录现货数量、在途数量与已占用数量。\n\n盘点差异需在两个工作日内查明原因并登记。\n\n安全库存按近 30 天日均销量计算。\n\n现货可售天数低于采购周期时，标记为现货告急并当天处理。",
            },
            {
              date: "2026-11-05",
              text: "# 库存管理\n\n每日记录现货数量、在途数量与已占用数量。\n\n盘点差异需在两个工作日内查明原因并登记。\n\n安全库存按近 30 天日均销量计算。\n\n现货可售天数低于采购周期时，标记为现货告急并当天处理。\n\n季度盘点结果需由仓库负责人复核后归档。",
            },
          ],
        },
        {
          name: "配送说明.md",
          versions: [
            {
              date: "2026-04-12",
              text: "# 配送说明\n\n订单确认后 1 至 2 个工作日内出库。\n\n配送进度可凭订单号查询。\n\n收货地址变更需在出库前提出。",
            },
            {
              date: "2026-08-26",
              text: "# 配送说明\n\n订单确认后 1 至 2 个工作日内出库。\n\n配送进度可凭订单号查询。\n\n收货地址变更需在出库前提出。\n\n超过 5 天未签收的订单需主动联系客户确认。",
            },
          ],
        },
        {
          name: "退款规则.md",
          versions: [
            {
              date: "2026-05-06",
              text: "# 退款规则\n\n退款申请受理后，按原支付方式退回。\n\n退款金额以实际付款记录为依据。\n\n部分退款需写明计算方式与依据。",
            },
            {
              date: "2026-10-14",
              text: "# 退款规则\n\n退款申请受理后，按原支付方式退回。\n\n退款金额以实际付款记录为依据。\n\n部分退款需写明计算方式与依据。\n\n退款处理完成后在台账登记处理日期与结果。",
            },
          ],
        },
        {
          name: "客服话术.md",
          versions: [
            {
              date: "2026-06-21",
              text: "# 客服话术\n\n客户咨询退货时，先确认订单号与商品状态。\n\n说明处理时限与退款方式，避免承诺未约定的补偿。\n\n处理完成后记录客户反馈。",
            },
            {
              date: "2026-12-02",
              text: "# 客服话术\n\n客户咨询退货时，先确认订单号与商品状态。\n\n说明处理时限与退款方式，避免承诺未约定的补偿。\n\n处理完成后记录客户反馈。\n\n涉及退款金额的答复以退款规则为准，不引用旧版表述。",
            },
          ],
        },
      ],
    },
    {
      label: "한국어 고객지원 SOP",
      query: "반품 신청",
      documents: [
        {
          name: "반품-정책.md",
          versions: [
            {
              date: "2026-02-14",
              text: "# 반품 정책\n\n반품은 수령 후 7일 이내에 신청합니다. 상품 상태를 확인한 뒤 환불을 진행합니다.\n\n교환은 재고가 있을 때만 가능합니다.",
            },
            {
              date: "2026-07-09",
              text: "# 반품 정책\n\n반품은 수령 후 7일 이내에 신청합니다. 상품 상태를 확인한 뒤 환불을 진행합니다.\n\n교환은 재고가 있을 때만 가능합니다.\n\n배송비는 고객 부담입니다.",
            },
          ],
        },
        {
          name: "배송-안내.md",
          versions: [
            {
              date: "2026-03-21",
              text: "# 배송 안내\n\n주문 확인 후 1~2일 안에 출고합니다.\n\n배송 조회는 주문번호로 확인합니다.",
            },
            {
              date: "2026-09-30",
              text: "# 배송 안내\n\n주문 확인 후 1~2일 안에 출고합니다.\n\n배송 조회는 주문번호로 확인합니다.\n\n5일 이상 미수령 시 고객에게 연락합니다.",
            },
          ],
        },
      ],
    },
    {
      label: "English ops handbook",
      query: "return ship",
      documents: [
        {
          name: "returns-sop.md",
          versions: [
            {
              date: "2026-01-22",
              text: "# Returns\n\nReturns are accepted within 7 days after shipping.\n\nRefunds are issued after the warehouse checks the item.",
            },
            {
              date: "2026-06-16",
              text: "# Returns\n\nReturns are accepted within 7 days after shipping.\n\nRefunds are issued after the warehouse checks the item.\n\nExchanges require available stock.",
            },
          ],
        },
        {
          name: "shipping-policy.md",
          versions: [
            {
              date: "2026-04-08",
              text: "# Shipping\n\nOrders ship within 2 business days.\n\nTracking is sent by email.",
            },
            {
              date: "2026-10-27",
              text: "# Shipping\n\nOrders ship within 2 business days.\n\nTracking is sent by email.\n\nAddress changes must be requested before dispatch.",
            },
          ],
        },
      ],
    },
  ];

  let library = [],
    flat = [],
    results = [],
    allHits = [],
    summary = B.searchSummary([], []),
    fileFilter = "all",
    selected = new Map(),
    expanded = new Set(),
    activeMonth = "",
    importLog = [],
    chartData = [];

  function today() {
    const d = new Date();
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }
  function stamp() {
    const d = new Date();
    return (
      today() +
      " " +
      String(d.getHours()).padStart(2, "0") +
      ":" +
      String(d.getMinutes()).padStart(2, "0")
    );
  }
  function svg(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") node.textContent = String(v);
      else if (v !== null && v !== undefined) node.setAttribute(k, String(v));
    }
    for (const child of [].concat(children))
      if (child !== null && child !== undefined) node.append(child);
    return node;
  }
  function fileField(label, onRead, multiple, accept, id) {
    const input = U.h("input", {
      type: "file",
      accept,
      id: id || null,
      multiple: multiple ? "multiple" : null,
    });
    input.addEventListener(
      "change",
      U.run(async () => {
        const files = Array.from(input.files || []);
        if (!files.length) return;
        try {
          await onRead(multiple ? files : files[0]);
        } finally {
          input.value = "";
        }
      }),
    );
    const wrap = U.h("label", { class: "field filedrop" }, [
      U.h("span", { text: label }),
      input,
    ]);
    return { wrap, input };
  }

  // ---------------- 资料库面板 ----------------
  const p = U.panel("资料库");
  const list = U.h("ul", { class: "file-list" });
  const logBox = U.h("ul", { class: "import-log" });
  const importPack = fileField(
    "恢复资料包",
    async (file) => {
      if (file.size > 6 * 1024 * 1024) throw Error("资料包超过6 MB");
      const pack = B.parsePack(await file.text());
      loadState(pack.library, pack.query, pack.citations, pack.expanded);
      U.source("资料包：" + file.name);
      U.notice("资料包已恢复：" + pack.library.length + "个文件");
    },
    false,
    ".json",
    "pack-import",
  );
  p.append(
    fileField(
      "添加文字资料（可多选）",
      async (files) => {
        const batch = [];
        for (const f of files) {
          if (!/\.(txt|md|csv|json)$/i.test(f.name))
            throw Error("支持 TXT、Markdown、CSV 和 JSON 文字文件");
          if (f.size > 2 * 1024 * 1024)
            throw Error(f.name + "超过2 MB，请拆分文件");
          batch.push({ name: f.name, text: await f.text() });
        }
        ingest(batch);
      },
      true,
      ".txt,.md,.csv,.json",
      "files-import",
    ).wrap,
    logBox,
    list,
    U.actions(
      U.button("清空资料", U.run(clearLibrary)),
      U.button("导出资料包", U.run(exportPack)),
    ),
    importPack.wrap,
  );
  app.input.append(p);

  const quick = U.panel("快速粘贴建档");
  const noteName = U.field("资料名称", "note-name", "快速粘贴笔记.txt");
  const noteText = U.field("粘贴正文", "note-text", "", "textarea");
  quick.append(
    noteName.wrap,
    noteText.wrap,
    U.h("p", {
      class: "hint",
      text: "粘贴一段文字即可建档，不需要先存成文件。",
    }),
    U.actions(U.button("加入资料库", U.run(addNote), true)),
  );
  app.input.append(quick);

  const q = U.panel("检索");
  const query = U.field("关键词或问题", "query", PRESETS[0].query);
  const count = U.field("结果数量", "limit", 10, "number");
  q.append(
    query.wrap,
    count.wrap,
    U.actions(U.button("检索资料", U.run(search), true)),
  );
  query.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      U.run(search)();
    }
  });
  app.input.append(q);

  const out = U.panel("检索结果");
  const citePanel = U.panel("引用清单");
  const diffPanel = U.panel("新旧版本对照");
  out.id = "results-panel";
  citePanel.id = "citation-panel";
  diffPanel.id = "diff-panel";
  diffPanel.classList.add("no-print");
  app.output.append(out, citePanel, diffPanel);

  // ---------------- 首屏仪表盘 ----------------
  const dashboard = U.h("section", {
    id: "dashboard",
    class: "dashboard",
    "aria-label": "资料检索仪表盘",
  });
  const kpiRow = U.h("div", { class: "kpi-row" });
  const chartPanel = U.h("section", { class: "panel chart-panel" });
  const chartRange = U.h("span", { class: "tag", text: "" });
  const legend = U.h("div", { class: "chart-legend" });
  for (const s of SERIES)
    legend.append(
      U.h("span", { class: "legend-item" }, [
        U.h("i", { class: "swatch", style: "background:" + s.color }),
        U.h("span", { text: s.label }),
      ]),
    );
  const chartWrap = U.h("div", { class: "chart-wrap" });
  const tip = U.h("div", { class: "chart-tip", hidden: true });
  chartWrap.append(tip);
  chartPanel.append(
    U.h("div", { class: "panel-heading" }, [
      U.h("h2", { text: "制度修订频次与关键词命中分布" }),
      chartRange,
    ]),
    legend,
    chartWrap,
  );
  dashboard.append(kpiRow, chartPanel);
  const workspace = document.querySelector(".workspace");
  if (workspace) workspace.before(dashboard);
  const printSheet = U.h("section", { id: "print-sheet", class: "print-sheet" });
  document.body.append(printSheet);

  // ---------------- 状态变更 ----------------
  function describe(result) {
    const rows = [];
    for (const item of result.skipped)
      rows.push({
        kind: "skip",
        text:
          "已跳过 " +
          item.name +
          "：与 " +
          item.docName +
          " " +
          item.versionLabel +
          " 内容完全相同",
      });
    for (const item of result.versioned)
      rows.push({
        kind: "version",
        text:
          "新增版本 " +
          item.name +
          " " +
          item.label +
          "（旧版 " +
          item.previous +
          " 已保留）",
      });
    for (const item of result.added)
      rows.push({ kind: "add", text: "新增文档 " + item.name + " " + item.label });
    return rows;
  }
  function summarize(result) {
    const parts = [];
    if (result.added.length) parts.push("新增文档 " + result.added.length + " 个");
    if (result.versioned.length)
      parts.push("新增版本 " + result.versioned.length + " 个");
    if (result.skipped.length)
      parts.push("跳过完全重复 " + result.skipped.length + " 个");
    return parts.length ? "导入完成：" + parts.join("，") : "导入完成：没有新增内容";
  }
  function ingest(batch) {
    const result = B.ingestLibrary(library, batch, { today: today() });
    importLog = describe(result);
    applyLibrary(result.library, "本机资料库：" + result.library.length + "个文件");
    U.notice(summarize(result));
  }
  function applyLibrary(next, sourceText) {
    if (next.length > 100) throw Error("资料库最多100个文件");
    const total = next.reduce(
      (s, d) => s + d.versions.reduce((x, v) => x + v.text.length, 0),
      0,
    );
    if (total > 5 * 1024 * 1024) throw Error("资料总量超过5 MB，请移除部分文件");
    library = next;
    flat = B.flattenLibrary(library);
    results = [];
    allHits = [];
    fileFilter = "all";
    expanded = new Set();
    activeMonth = "";
    selected = new Map();
    drawList();
    refresh();
    if (sourceText) U.source(sourceText);
  }
  function loadState(nextLibrary, nextQuery, citations, expandedKeys) {
    library = nextLibrary;
    flat = B.flattenLibrary(library);
    if (typeof nextQuery === "string" && nextQuery) query.input.value = nextQuery;
    selected = new Map(
      (citations || []).map((row) => [B.citationKey(row), row]),
    );
    const valid = new Set(B.versionPairs(library).map((pair) => pair.key));
    expanded = new Set((expandedKeys || []).filter((key) => valid.has(key)));
    results = [];
    allHits = [];
    fileFilter = "all";
    activeMonth = "";
    importLog = [];
    drawList();
    refresh();
  }
  function clearLibrary() {
    importLog = [];
    applyLibrary([], "资料库为空");
  }
  function exportPack() {
    if (!library.length) throw Error("资料库为空");
    U.download(
      "资料库.json",
      B.packLibrary({
        library,
        query: query.input.value,
        citations: [...selected.values()],
        expanded: [...expanded],
        savedAt: stamp(),
      }),
      "application/json",
    );
  }
  function addNote() {
    const name = noteName.input.value.trim();
    const text = noteText.input.value;
    if (!name) throw Error("请填写资料名称");
    if (!text.trim()) throw Error("请粘贴正文内容");
    const result = B.ingestLibrary(library, [{ name, text }], { today: today() });
    importLog = describe(result);
    U.markEdited();
    applyLibrary(result.library, "本机资料库：" + result.library.length + "个文件");
    noteText.input.value = "";
    U.notice(summarize(result));
  }
  function drawList() {
    U.clear(list);
    U.clear(logBox);
    for (const row of importLog)
      logBox.append(U.h("li", { class: row.kind, text: row.text }));
    if (!library.length) {
      list.append(
        U.h("li", {}, U.h("span", { text: "请选择文字资料、粘贴正文或读取预设。" })),
      );
      return;
    }
    for (const [index, doc] of library.entries()) {
      const latest = doc.versions[doc.versions.length - 1];
      const chars = doc.versions.reduce((s, v) => s + v.text.length, 0);
      const row = U.h("li", { class: doc.versions.length > 1 ? "has-versions" : "" }, [
        U.h("span", {
          text:
            doc.name +
            " · " +
            doc.versions.length +
            " 个版本 · 最新 " +
            (latest.date || "—") +
            " · " +
            chars +
            "字",
        }),
        U.h("div", { class: "row-actions" }, [
          doc.versions.length > 1
            ? U.button(
                "对照差异",
                U.run(() => {
                  for (const pair of B.versionPairs([doc]))
                    expanded.add(pair.key);
                  render();
                  diffPanel.scrollIntoView({ behavior: "smooth", block: "start" });
                }),
              )
            : null,
          U.button(
            "移除",
            U.run(() => {
              const next = library.filter((_, i) => i !== index);
              U.markEdited();
              importLog = [];
              applyLibrary(next, "本机资料库：" + next.length + "个文件");
            }),
          ),
        ]),
      ]);
      list.append(row);
    }
  }

  // ---------------- 检索 ----------------
  function sortHits(list) {
    return list
      .slice()
      .sort(
        (a, b) =>
          (b.isLatest ? 1 : 0) - (a.isLatest ? 1 : 0) ||
          b.score - a.score ||
          a.name.localeCompare(b.name) ||
          a.start - b.start,
      );
  }
  function compute() {
    const limit = Math.floor(B.num(count.input.value, "结果数量", 1, 50));
    allHits = B.search(flat, query.input.value, 200);
    results = sortHits(allHits).slice(0, limit);
  }
  function search() {
    if (!library.length) throw Error("请先添加资料");
    compute();
    fileFilter = "all";
    render();
  }
  function refresh() {
    results = [];
    allHits = [];
    try {
      if (library.length && String(query.input.value).trim()) compute();
    } catch (error) {
      /* 自动刷新时保留空结果，由检索按钮给出提示 */
    }
    render();
  }
  function highlighted(text) {
    const parts =
      String(query.input.value)
        .normalize("NFKC")
        .toLowerCase()
        .match(/[a-z0-9]+|[\u4e00-\u9fff]{2,}|[\uac00-\ud7af]+/g) || [];
    const tokens = [
      ...new Set([...parts, ...B.tokenize(query.input.value)]),
    ].sort((a, b) => b.length - a.length);
    const frag = document.createDocumentFragment();
    if (!tokens.length) {
      frag.append(text);
      return frag;
    }
    const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const re = new RegExp("(" + escaped.join("|") + ")", "gi");
    for (const part of text.split(re)) {
      if (tokens.includes(part.toLowerCase()))
        frag.append(U.h("mark", { text: part }));
      else frag.append(part);
    }
    return frag;
  }
  function visible() {
    if (fileFilter === "all") return results;
    return results.filter((r) => r.name === fileFilter);
  }
  async function copy(text, message) {
    await U.copyText(text);
    U.notice(message);
  }

  // ---------------- 顶部状态卡 ----------------
  function renderHud() {
    const chars = library.reduce(
      (s, d) => s + d.versions.reduce((x, v) => x + v.text.length, 0),
      0,
    );
    U.hud({
      eyebrow: "PANDAO // AI 资料雷达",
      kpi: results.length,
      unit: "段命中",
      badge: results.length ? "已命中" : "无命中",
      metrics: [
        ["已载入文档", library.length + " 个 · " + chars + " 字"],
        ["覆盖文档数", summary.matchedFiles + " / " + library.length],
      ],
      status: results.length ? "已按相关度排序" : "请换关键词再试",
      tone: results.length ? "healthy" : "thin",
    });
  }

  // ---------------- 仪表盘 ----------------
  function kpi(label, value, unit, sub) {
    return U.h("article", { class: "kpi" }, [
      U.h("p", { class: "kpi-label", text: label }),
      U.h("p", { class: "kpi-value" }, [
        U.h("strong", { text: String(value) }),
        U.h("span", { text: unit }),
      ]),
      U.h("p", { class: "kpi-sub", text: sub }),
    ]);
  }
  function renderDashboard() {
    const stats = B.libraryStats(library);
    chartData = B.timeline(library, allHits);
    const picked = [...selected.values()];
    const pickedDocs = new Set(picked.map((r) => r.docName)).size;
    const pickedVersions = new Set(picked.map((r) => r.docName + r.version)).size;
    U.clear(kpiRow).append(
      kpi(
        "已载入文档与版本数",
        stats.documents,
        "篇 · " + stats.versions + " 个版本",
        stats.latestDate ? "最近修订 " + stats.latestDate : "暂无修订记录",
      ),
      kpi(
        "发现新旧变动条款数",
        stats.changedSegments,
        "段",
        stats.pairs ? "涉及 " + stats.pairs + " 组新旧版本" : "暂无新旧版本",
      ),
      kpi(
        "当前命中段落数",
        results.length,
        "段",
        "共命中 " + allHits.length + " 段 · 覆盖 " + summary.matchedFiles + " 个文件",
      ),
      kpi(
        "已勾选待引用条数",
        picked.length,
        "条",
        picked.length
          ? "涉及 " + pickedDocs + " 个文档 · " + pickedVersions + " 个版本"
          : "尚未勾选段落",
      ),
    );
    chartRange.textContent = chartData.length
      ? chartData[0].month + " 至 " + chartData[chartData.length - 1].month
      : "暂无版本数据";
    renderChart();
  }
  function renderChart() {
    const data = chartData;
    const old = chartWrap.querySelector("svg");
    if (old) old.remove();
    const width = Math.max(280, chartWrap.clientWidth || 900);
    const height = width < 560 ? 236 : 292;
    const pad = { left: 42, right: 16, top: 16, bottom: 32 };
    const plotW = Math.max(40, width - pad.left - pad.right);
    const plotH = Math.max(40, height - pad.top - pad.bottom);
    const maxValue = Math.max(
      1,
      ...data.flatMap((row) => SERIES.map((s) => row[s.key] || 0)),
    );
    const step = maxValue > 4 ? Math.ceil(maxValue / 4) : 1;
    const max = Math.max(2, Math.ceil(maxValue / step) * step);
    const ticks = Math.round(max / step);
    const xAt = (i) =>
      pad.left + (data.length < 2 ? plotW / 2 : (i / (data.length - 1)) * plotW);
    const yAt = (v) => pad.top + plotH - (v / max) * plotH;
    const root = svg("svg", {
      class: "chart",
      viewBox: "0 0 " + width + " " + height,
      width,
      height,
      role: "group",
      tabindex: "0",
      "aria-label": "制度修订频次与关键词命中分布折线图",
    });
    for (let t = 0; t <= ticks; t++) {
      const value = step * t;
      const y = yAt(value);
      root.append(
        svg("line", {
          x1: pad.left,
          x2: pad.left + plotW,
          y1: y,
          y2: y,
          class: t === 0 ? "grid base" : "grid",
        }),
        svg("text", { x: pad.left - 8, y: y + 4, class: "axis", "text-anchor": "end", text: value }),
      );
    }
    const labelStep = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(plotW / 62))));
    data.forEach((row, index) => {
      if (index % labelStep) return;
      root.append(
        svg("text", {
          x: xAt(index),
          y: height - 10,
          class: "axis" + (row.month === activeMonth ? " active" : ""),
          "text-anchor": "middle",
          text: row.month,
        }),
      );
    });
    for (const s of [...SERIES].reverse()) {
      if (!data.length) continue;
      const points = data.map((row, i) => [xAt(i), yAt(row[s.key] || 0)]);
      const line = points
        .map((pt, i) => (i ? "L" : "M") + pt[0].toFixed(1) + " " + pt[1].toFixed(1))
        .join(" ");
      if (s.area && points.length > 1)
        root.append(
          svg("path", {
            d:
              line +
              " L" +
              points[points.length - 1][0].toFixed(1) +
              " " +
              yAt(0).toFixed(1) +
              " L" +
              points[0][0].toFixed(1) +
              " " +
              yAt(0).toFixed(1) +
              " Z",
            class: "area",
            fill: s.color,
          }),
        );
      if (points.length > 1)
        root.append(svg("path", { d: line, class: "line", stroke: s.color }));
      points.forEach((pt, i) =>
        root.append(
          svg("circle", {
            cx: pt[0],
            cy: pt[1],
            r: 3.4,
            class: "point",
            fill: "#fff",
            stroke: s.color,
            "data-month": data[i].month,
          }),
        ),
      );
    }
    const marker = svg("line", {
      x1: 0,
      x2: 0,
      y1: pad.top,
      y2: pad.top + plotH,
      class: "marker",
      visibility: "hidden",
    });
    const focus = svg("line", {
      x1: 0,
      x2: 0,
      y1: pad.top,
      y2: pad.top + plotH,
      class: "active-line",
      visibility: activeMonth ? "visible" : "hidden",
    });
    if (activeMonth) {
      const index = data.findIndex((row) => row.month === activeMonth);
      if (index >= 0) {
        focus.setAttribute("x1", xAt(index));
        focus.setAttribute("x2", xAt(index));
      } else focus.setAttribute("visibility", "hidden");
    }
    const dots = SERIES.map((s) =>
      svg("circle", { r: 5.2, class: "hover-dot", fill: s.color, visibility: "hidden" }),
    );
    const hit = svg("rect", {
      x: pad.left,
      y: pad.top,
      width: plotW,
      height: plotH,
      class: "hit",
    });
    root.append(focus, marker, ...dots, hit);
    chartWrap.append(root);

    const indexAt = (event) => {
      const box = root.getBoundingClientRect();
      const x = event.clientX - box.left;
      if (!data.length) return -1;
      let best = 0;
      let distance = Infinity;
      data.forEach((_, i) => {
        const d = Math.abs(xAt(i) - x);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      return best;
    };
    const show = (index) => {
      const row = data[index];
      if (!row) return;
      const x = xAt(index);
      marker.setAttribute("x1", x);
      marker.setAttribute("x2", x);
      marker.setAttribute("visibility", "visible");
      SERIES.forEach((s, i) => {
        dots[i].setAttribute("cx", x);
        dots[i].setAttribute("cy", yAt(row[s.key] || 0));
        dots[i].setAttribute("visibility", "visible");
      });
      tip.hidden = false;
      U.clear(tip).append(
        U.h("p", { class: "tip-month", text: row.month }),
        ...SERIES.map((s) =>
          U.h("p", { class: "tip-row" }, [
            U.h("i", { class: "swatch", style: "background:" + s.color }),
            U.h("span", { text: s.label }),
            U.h("b", { text: String(row[s.key] || 0) }),
          ]),
        ),
        row.docs.length
          ? U.h("p", {
              class: "tip-docs",
              raw: true,
              text: row.docs.join(" · "),
            })
          : null,
      );
      const wrapWidth = chartWrap.clientWidth;
      const tipWidth = tip.offsetWidth || 190;
      let left = x + 14;
      if (left + tipWidth > wrapWidth) left = Math.max(0, x - 14 - tipWidth);
      tip.style.left = Math.round(left) + "px";
      tip.style.top = Math.round(Math.max(0, yAt(Math.max(...SERIES.map((s) => row[s.key] || 0))) - 12)) + "px";
    };
    const hide = () => {
      marker.setAttribute("visibility", "hidden");
      dots.forEach((dot) => dot.setAttribute("visibility", "hidden"));
      tip.hidden = true;
    };
    hit.addEventListener("pointermove", (event) => show(indexAt(event)));
    hit.addEventListener("pointerdown", (event) => show(indexAt(event)));
    hit.addEventListener("pointerleave", hide);
    hit.addEventListener("click", (event) => {
      const index = indexAt(event);
      if (index >= 0) focusMonth(data[index].month);
    });
    let cursor = data.findIndex((row) => row.month === activeMonth);
    root.addEventListener("keydown", (event) => {
      if (!data.length) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        cursor = Math.min(
          data.length - 1,
          Math.max(0, (cursor < 0 ? 0 : cursor) + (event.key === "ArrowRight" ? 1 : -1)),
        );
        show(cursor);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (cursor >= 0) focusMonth(data[cursor].month);
      } else if (event.key === "Escape") hide();
    });
    root.addEventListener("blur", hide);
  }
  function focusMonth(month) {
    const row = chartData.find((r) => r.month === month);
    if (!row) return;
    activeMonth = month;
    for (const pair of row.pairs) expanded.add(pair.key);
    render();
    const target = row.pairs.length ? diffPanel : p;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!row.pairs.length)
      U.notice(month + " 只有首次载入的文档，没有可对照的新旧版本");
  }

  // ---------------- 检索结果 ----------------
  function toggleCitation(row, checked) {
    const key = B.citationKey(row);
    if (checked) selected.set(key, row);
    else selected.delete(key);
  }
  function renderResults() {
    U.clear(out).append(
      U.h("div", { class: "panel-heading" }, [
        U.h("h2", { text: "检索结果" }),
        U.h("span", { class: "tag", text: results.length + "条" }),
      ]),
    );
    if (!results.length) {
      out.append(
        U.h("p", { class: "empty", text: "没有匹配内容。请换用资料中的关键词。" }),
      );
      return;
    }
    const pills = U.h("div", { class: "pills" });
    pills.append(
      U.h(
        "button",
        {
          type: "button",
          class: "pill",
          "aria-pressed": String(fileFilter === "all"),
          onclick: U.run(() => {
            fileFilter = "all";
            render();
          }),
        },
        [U.h("span", { text: "全部文件" }), U.h("b", { text: String(results.length) })],
      ),
    );
    for (const file of summary.files)
      pills.append(
        U.h(
          "button",
          {
            type: "button",
            class: "pill",
            "aria-pressed": String(fileFilter === file.name),
            onclick: U.run(() => {
              fileFilter = file.name;
              render();
            }),
          },
          [U.h("span", { text: file.name }), U.h("b", { text: String(file.count) })],
        ),
      );
    out.append(pills);
    for (const r of visible()) {
      const row = B.citationRow(r);
      const key = B.citationKey(row);
      const checked = selected.has(key);
      const box = U.h("input", {
        type: "checkbox",
        class: "pick",
        "aria-label": "加入引用清单",
      });
      box.checked = checked;
      box.addEventListener("change", () => {
        toggleCitation(row, box.checked);
        render();
      });
      out.append(
        U.h("article", { class: "result-card" + (checked ? " picked" : "") }, [
          U.h("div", { class: "meta" }, [
            U.h("span", { class: "meta-name", text: r.name }),
            U.h("span", {
              class: "ver",
              text: r.versionLabel + (r.versionDate ? "（" + r.versionDate + "）" : ""),
            }),
            U.h("span", { class: "lines", text: "第" + r.start + "至" + r.end + "行" }),
            r.isLatest
              ? U.h("span", { class: "chip new", text: "现行版" })
              : U.h("span", { class: "chip old", text: "旧版" }),
          ]),
          U.h("div", { class: "excerpt" }, highlighted(r.text)),
          U.h("div", { class: "actions" }, [
            U.h("label", { class: "check" }, [box, U.h("span", { text: "加入引用清单" })]),
            U.button("复制正文", U.run(() => copy(B.formatCitationV2(r, false), "正文已复制"))),
            U.button(
              "复制带出处引用",
              U.run(() => copy(B.formatCitationV2(r, true), "带出处引用已复制")),
            ),
            U.button(
              "下载原文文件",
              U.run(() => {
                const doc = library.find((d) => d.id === r.docId);
                const version = doc && doc.versions.find((v) => v.id === r.versionId);
                if (version) U.download(doc.name, version.text);
              }),
            ),
          ]),
        ]),
      );
    }
    out.append(
      U.actions(
        U.button(
          "全选当前结果",
          U.run(() => {
            for (const r of visible()) selected.set(B.citationKey(B.citationRow(r)), B.citationRow(r));
            render();
          }),
        ),
        U.button("导出检索结果", U.run(exportResults)),
        U.button("打印检索报告", U.run(() => window.print())),
      ),
    );
  }
  function exportRows() {
    return visible().map((r) => ({
      文件: r.name,
      版本: r.versionLabel || "",
      版本日期: r.versionDate || "",
      起始行: r.start,
      结束行: r.end,
      原文: r.text,
    }));
  }
  function exportResults() {
    U.exportRows("资料检索.xlsx", exportRows());
  }

  // ---------------- 引用清单 ----------------
  function renderCitations() {
    U.clear(citePanel).append(
      U.h("div", { class: "panel-heading" }, [
        U.h("h2", { text: "引用清单" }),
        U.h("span", { class: "tag", text: "已选 " + selected.size + " 条" }),
      ]),
    );
    const rows = [...selected.values()];
    if (!rows.length) {
      citePanel.append(
        U.h("p", {
          class: "empty",
          text: "在检索结果里勾选段落，这里会汇总成带文档名、版本号和原行号的引用清单。",
        }),
      );
      return;
    }
    const ol = U.h("ol", { class: "cite-list" });
    rows.forEach((row, index) => {
      ol.append(
        U.h("li", {}, [
          U.h("div", { class: "cite-head" }, [
            U.h("span", { class: "cite-index", text: String(index + 1) }),
            U.h("span", { class: "cite-label", text: B.citationLabel(row) }),
            U.button(
              "移除",
              U.run(() => {
                selected.delete(B.citationKey(row));
                render();
              }),
            ),
          ]),
          U.h("p", { class: "cite-text", raw: true, text: row.text.split("\n")[0] }),
        ]),
      );
    });
    citePanel.append(
      ol,
      U.actions(
        U.button(
          "导出 Markdown",
          U.run(() =>
            U.download(
              "引用清单.md",
              B.citationsMarkdown(rows, { stamp: stamp() }),
              "text/markdown;charset=utf-8",
            ),
          ),
        ),
        U.button(
          "导出 CSV",
          U.run(() =>
            U.download("引用清单.csv", B.citationsCsv(rows), "text/csv;charset=utf-8"),
          ),
        ),
        U.button("打印 A4 引用汇编", U.run(printCitations)),
        U.button("清空清单", U.run(() => {
          selected = new Map();
          render();
        })),
      ),
    );
  }
  function refreshPrintSheet() {
    U.clear(printSheet).append(
      U.h("h1", { text: "引用汇编" }),
      U.h("p", { class: "print-meta", text: "共 " + selected.size + " 条" }),
    );
    const rows = [...selected.values()];
    rows.forEach((row, index) => {
      printSheet.append(
        U.h("article", { class: "print-item" }, [
          U.h("h2", { text: index + 1 + ". " + row.docName }),
          U.h("p", {
            class: "print-meta",
            text:
              (row.version ? "版本 " + row.version : "") +
              (row.versionDate ? " · " + row.versionDate : "") +
              " · 第" +
              row.start +
              "至" +
              row.end +
              "行",
          }),
          U.h("pre", { class: "print-text", raw: true, text: row.text }),
        ]),
      );
    });
  }
  function printCitations() {
    if (!selected.size) throw Error("请先勾选要引用的段落");
    refreshPrintSheet();
    document.body.classList.add("print-citations");
    const done = () => {
      document.body.classList.remove("print-citations");
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    setTimeout(() => {
      try {
        window.print();
      } finally {
        setTimeout(done, 400);
      }
    }, 0);
  }

  // ---------------- 新旧版本对照 ----------------
  function diffCell(type, side, text, span, blank) {
    const empty =
      (type === "add" && side === "old") || (type === "del" && side === "new");
    const tag = empty
      ? ""
      : blank
        ? "空白行"
        : type === "add"
          ? "新增"
          : type === "del"
            ? "删除"
            : type === "change"
              ? "改动"
              : "";
    const cell = U.h("div", { class: "diff-cell " + side + " " + type });
    if (tag) cell.setAttribute("data-tag", tag);
    const body = U.h("span", { class: "diff-text", raw: true });
    if (type === "change" && span) {
      if (span.prefix) body.append(span.prefix);
      if (side === "old" && span.oldMid)
        body.append(U.h("mark", { class: "chg", raw: true, text: span.oldMid }));
      if (side === "new" && span.newMid)
        body.append(U.h("mark", { class: "chg", raw: true, text: span.newMid }));
      if (span.suffix) body.append(span.suffix);
    } else body.append(text);
    cell.append(body);
    return cell;
  }
  function diffNo(side, line) {
    return U.h("span", { class: "diff-no" }, [
      U.h("i", { class: "side", text: side }),
      U.h("span", { text: line === null || line === undefined ? "" : String(line) }),
    ]);
  }
  function renderDiff(pair) {
    const wrap = U.h("div", { class: "diff" });
    wrap.append(
      U.h("div", { class: "diff-head" }, [
        U.h("span", { text: "行号" }),
        U.h("span", { text: "旧版 " + pair.from.label + " 原文" }),
        U.h("span", { text: "行号" }),
        U.h("span", { text: "新版 " + pair.to.label + " 原文" }),
      ]),
    );
    for (const row of pair.diff.rows) {
      const span = row.type === "change" ? B.changeSpan(row.oldText, row.newText) : null;
      const blank =
        row.type !== "equal" &&
        !String(row.oldText).trim() &&
        !String(row.newText).trim();
      wrap.append(
        U.h("div", { class: "diff-row " + row.type }, [
          diffNo("旧", row.oldLine),
          diffCell(row.type, "old", row.oldText, span, blank),
          diffNo("新", row.newLine),
          diffCell(row.type, "new", row.newText, span, blank),
        ]),
      );
    }
    return wrap;
  }
  function renderVersions() {
    U.clear(diffPanel).append(
      U.h("div", { class: "panel-heading" }, [
        U.h("h2", { text: "新旧版本对照" }),
        U.h("span", { class: "tag", text: versionPairs().length + " 组" }),
      ]),
    );
    const pairs = versionPairs();
    if (!pairs.length) {
      diffPanel.append(
        U.h("p", {
          class: "empty",
          text: "当前没有同名异文的新旧版本。导入同名但内容不同的文件后，这里会逐段对照。",
        }),
      );
      return;
    }
    const allOpen = pairs.every((pair) => expanded.has(pair.key));
    diffPanel.append(
      U.actions(
        U.button(allOpen ? "收起全部差异" : "展开全部差异", U.run(() => {
          if (allOpen) expanded = new Set();
          else for (const pair of pairs) expanded.add(pair.key);
          render();
        })),
      ),
    );
    for (const pair of pairs) {
      const open = expanded.has(pair.key);
      const s = pair.summary;
      const row = U.h("article", { class: "pair-card" + (open ? " open" : "") }, [
        U.h("div", { class: "pair-head" }, [
          U.h("div", { class: "pair-title" }, [
            U.h("strong", { text: pair.docName }),
            U.h("span", {
              class: "pair-ver",
              text: pair.from.label + " → " + pair.to.label,
            }),
            U.h("span", { class: "pair-date", text: pair.to.date || "" }),
          ]),
          U.h("div", { class: "pair-chips" }, [
            U.h("span", { class: "chip add", text: "新增 " + s.added }),
            U.h("span", { class: "chip del", text: "删除 " + s.removed }),
            U.h("span", { class: "chip chg", text: "改动 " + s.changed }),
            U.button(open ? "收起差异" : "展开差异", U.run(() => {
              if (open) expanded.delete(pair.key);
              else expanded.add(pair.key);
              render();
            })),
          ]),
        ]),
      ]);
      if (open) row.append(renderDiff(pair));
      diffPanel.append(row);
    }
  }
  function versionPairs() {
    return B.versionPairs(library);
  }

  function render() {
    summary = B.searchSummary(results, flat);
    renderHud();
    renderDashboard();
    renderResults();
    renderCitations();
    renderVersions();
    refreshPrintSheet();
  }

  // ---------------- 预设与撤销 ----------------
  function applyPreset(preset) {
    library = B.makeLibrary(preset.documents);
    flat = B.flattenLibrary(library);
    query.input.value = preset.query;
    results = [];
    allHits = [];
    fileFilter = "all";
    expanded = new Set();
    activeMonth = "";
    selected = new Map();
    importLog = [];
    drawList();
    search();
    U.source("预设：" + preset.label, { isDemo: true });
  }
  function snapshot() {
    return {
      library: B.cloneLibrary(library),
      query: query.input.value,
      citations: [...selected.values()],
      expanded: [...expanded],
    };
  }
  function restore(state) {
    if (!state) return;
    loadState(state.library, state.query, state.citations, state.expanded);
  }
  U.presets(
    PRESETS.map((preset) => ({
      label: preset.label,
      apply: () => applyPreset(preset),
    })),
    { active: 0, capture: snapshot, restore },
  );

  const topActions = document.querySelector("#top-actions");
  const printButton = U.button("打印", U.run(() => window.print()));
  printButton.prepend(U.icon("print"));
  const exportButton = U.button("导出结果", U.run(exportResults));
  exportButton.prepend(U.icon("save"));
  topActions.append(exportButton, printButton);

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderChart, 120);
  });

  applyPreset(PRESETS[0]);
})();
