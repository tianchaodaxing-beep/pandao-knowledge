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
  const PRESETS = [
    {
      label: "中文客服 SOP",
      query: "退货退款流程",
      documents: [
        {
          name: "演示-售后流程.md",
          text: "# 售后流程\n\n客户申请退货后，客服核对订单与商品状态。退款金额以实际付款记录为依据。\n\n收到退货后，仓库记录商品数量、外观和配件。客服确认记录后处理退款。\n\n退货问题应在售后台账中记录，包括订单、原因、处理日期与结果。",
        },
        {
          name: "演示-采购流程.md",
          text: "# 采购流程\n\n补货前核对现有库存、在途库存与近期销量。采购周期以供应方实际交付记录为依据。\n\n报价需要包含单价、包装数量、起订量、运输费用和有效期。\n\n供应方变更材料或交付日期时，采购人员需要更新记录并通知相关人员。",
        },
      ],
    },
    {
      label: "한국어 고객지원 SOP",
      query: "반품 신청",
      documents: [
        {
          name: "반품-정책.md",
          text: "# 반품 정책\n\n반품은 수령 후 7일 이내에 신청합니다. 상품 상태를 확인한 뒤 환불을 진행합니다.\n\n교환은 재고가 있을 때만 가능합니다. 배송비는 고객 부담입니다.",
        },
        {
          name: "배송-안내.md",
          text: "# 배송 안내\n\n주문 확인 후 1~2일 안에 출고합니다. 배송 조회는 주문번호로 확인합니다.",
        },
      ],
    },
    {
      label: "English ops handbook",
      query: "return ship",
      documents: [
        {
          name: "returns-sop.md",
          text: "# Returns\n\nReturns are accepted within 7 days after shipping. Refunds are issued after the warehouse checks the item.\n\nExchanges require available stock.",
        },
        {
          name: "shipping-policy.md",
          text: "# Shipping\n\nOrders ship within 2 business days. Tracking is sent by email.",
        },
      ],
    },
  ];
  let docs = PRESETS[0].documents.map((d) => ({ ...d })),
    results = [],
    summary = B.searchSummary([], docs),
    fileFilter = "all";

  const p = U.panel("资料库");
  const list = U.h("ul", { class: "file-list" });
  p.append(
    U.fileInput(
      "添加文字资料（可多选）",
      async (files) => {
        let staged = docs.slice();
        for (const f of files) {
          if (!/\.(txt|md|csv|json)$/i.test(f.name))
            throw Error("支持 TXT、Markdown、CSV 和 JSON 文字文件");
          if (f.size > 2 * 1024 * 1024)
            throw Error(f.name + "超过2 MB，请拆分文件");
          const text = await f.text();
          staged = staged.filter((d) => d.name !== f.name);
          staged.push({ name: f.name, text });
        }
        commit(staged, "本机资料库：" + staged.length + "个文件");
        U.notice("资料已添加");
      },
      true,
      ".txt,.md,.csv,.json",
    ),
    list,
    U.actions(
      U.button("清空资料", U.run(() => commit([], "资料库为空"))),
      U.button("导出资料包", U.run(() =>
        U.download(
          "资料库.json",
          JSON.stringify(
            { format: "pandao-knowledge-v1", documents: docs },
            null,
            2,
          ),
          "application/json",
        ),
      )),
    ),
  );
  const importPack = U.fileInput(
    "恢复资料包",
    async (file) => {
      if (file.size > 6 * 1024 * 1024) throw Error("资料包超过6 MB");
      let data;
      try {
        data = JSON.parse(await file.text());
      } catch (error) {
        if (error instanceof SyntaxError)
          throw Error("资料包不是有效JSON，请选择本工具导出的资料包");
        throw error;
      }
      if (
        !data ||
        data.format !== "pandao-knowledge-v1" ||
        !Array.isArray(data.documents) ||
        data.documents.length > 100 ||
        data.documents.some(
          (d) =>
            !d ||
            typeof d.name !== "string" ||
            !d.name.trim() ||
            typeof d.text !== "string",
        )
      )
        throw Error("资料包格式无效");
      if (
        new Set(data.documents.map((d) => d.name)).size !==
        data.documents.length
      )
        throw Error("资料包含重复文件名");
      if (
        data.documents.reduce((s, d) => s + d.text.length, 0) >
        5 * 1024 * 1024
      )
        throw Error("资料总量超过5 MB");
      commit(data.documents, "资料包：" + file.name);
    },
    false,
    ".json",
  );
  p.append(importPack);
  app.input.append(p);

  const quick = U.panel("快速粘贴建档");
  const noteName = U.field("资料名称", "note-name", "快速粘贴笔记.txt");
  const noteText = U.field("粘贴正文", "note-text", "", "textarea");
  quick.append(
    noteName.wrap,
    noteText.wrap,
    U.h("p", { class: "hint", text: "粘贴一段文字即可建档，不需要先存成文件。" }),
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
  app.output.append(out);

  function commit(next, sourceText) {
    if (next.length > 100) throw Error("资料库最多100个文件");
    if (next.reduce((s, d) => s + d.text.length, 0) > 5 * 1024 * 1024)
      throw Error("资料总量超过5 MB，请移除部分文件");
    docs = next;
    results = [];
    fileFilter = "all";
    drawList();
    render();
    U.source(sourceText);
  }
  function addNote() {
    const name = noteName.input.value.trim();
    const text = noteText.input.value;
    if (!name) throw Error("请填写资料名称");
    if (!text.trim()) throw Error("请粘贴正文内容");
    const staged = docs.filter((d) => d.name !== name);
    staged.push({ name, text });
    U.markEdited();
    commit(staged, "本机资料库：" + staged.length + "个文件");
    noteText.input.value = "";
    U.notice("已加入资料库：" + name);
  }
  function drawList() {
    U.clear(list);
    for (const [i, d] of docs.entries())
      list.append(
        U.h("li", {}, [
          U.h("span", { text: d.name + " · " + d.text.length + "字" }),
          U.button("移除", U.run(() => {
            const next = docs.filter((_, index) => index !== i);
            U.markEdited();
            commit(next, "本机资料库：" + next.length + "个文件");
          })),
        ]),
      );
    if (!docs.length)
      list.append(U.h("li", {}, U.h("span", { text: "请选择文字资料、粘贴正文或读取预设。" })));
  }
  function search() {
    if (!docs.length) throw Error("请先添加资料");
    const limit = B.num(count.input.value, "结果数量", 1, 50);
    results = B.search(docs, query.input.value, Math.floor(limit));
    fileFilter = "all";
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
  function renderHud() {
    const chars = docs.reduce((s, d) => s + d.text.length, 0);
    U.hud({
      eyebrow: "PANDAO // AI 资料雷达",
      kpi: results.length,
      unit: "段命中",
      badge: results.length ? "已命中" : "无命中",
      metrics: [
        ["已载入文档", docs.length + " 个 · " + chars + " 字"],
        ["覆盖文档数", summary.matchedFiles + " / " + docs.length],
      ],
      status: results.length ? "已按相关度排序" : "请换关键词再试",
      tone: results.length ? "healthy" : "thin",
    });
  }
  function render() {
    summary = B.searchSummary(results, docs);
    renderHud();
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
    for (const r of visible())
      out.append(
        U.h("article", { class: "result-card" }, [
          U.h("div", {
            class: "meta",
            text: r.name + " · 第" + r.start + "至" + r.end + "行",
          }),
          U.h("div", { class: "excerpt" }, highlighted(r.text)),
          U.actions(
            U.button("复制正文", U.run(() => copy(B.formatCitation(r, false), "正文已复制"))),
            U.button("复制带出处引用", U.run(() => copy(B.formatCitation(r, true), "带出处引用已复制"))),
            U.button("下载原文文件", U.run(() => {
              const doc = docs.find((d) => d.name === r.name);
              if (doc) U.download(doc.name, doc.text);
            })),
          ),
        ]),
      );
    out.append(
      U.actions(
        U.button("导出检索结果", U.run(() =>
          U.exportRows(
            "资料检索.xlsx",
            visible().map((r) => ({
              文件: r.name,
              起始行: r.start,
              结束行: r.end,
              原文: r.text,
            })),
          ),
        )),
        U.button("打印检索报告", U.run(() => window.print())),
      ),
    );
  }

  function applyPreset(preset) {
    docs = preset.documents.map((d) => ({ ...d }));
    query.input.value = preset.query;
    results = [];
    fileFilter = "all";
    drawList();
    search();
    U.source("预设：" + preset.label, { isDemo: true });
  }
  function snapshot() {
    return {
      documents: docs.map((d) => ({ ...d })),
      query: query.input.value,
    };
  }
  function restore(state) {
    if (!state) return;
    docs = state.documents.map((d) => ({ ...d }));
    query.input.value = state.query;
    results = [];
    fileFilter = "all";
    drawList();
    search();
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
  const exportButton = U.button(
    "导出结果",
    U.run(() =>
      U.exportRows(
        "资料检索.xlsx",
        visible().map((r) => ({
          文件: r.name,
          起始行: r.start,
          结束行: r.end,
          原文: r.text,
        })),
      ),
    ),
  );
  exportButton.prepend(U.icon("save"));
  topActions.append(exportButton, printButton);

  drawList();
  search();
  U.source("演示数据", { isDemo: true });
})();
