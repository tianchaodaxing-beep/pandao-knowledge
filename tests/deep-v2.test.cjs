const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const B = require("../core.js");

const read = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

const OLD = "# 售后流程\n\n客服在 24 小时内核对订单。\n\n退款金额以实际付款记录为依据。";
const NEW =
  "# 售后流程\n\n客服在 12 小时内核对订单。\n\n退款金额以实际付款记录为依据。\n\n超过 7 天的退货申请需主管复核。";

test("导入去重：内容摘要相同则完全跳过并说明来源版本", () => {
  const library = B.makeLibrary([{ name: "售后流程.md", versions: [{ date: "2026-02-10", text: OLD }] }]);
  const result = B.ingestLibrary(
    library,
    [
      { name: "售后流程.md", text: OLD },
      { name: "售后流程-副本.md", text: OLD.replace(/\n/g, "\r\n") },
      { name: "采购流程.md", text: "补货前核对库存。" },
    ],
    { today: "2026-06-01" },
  );
  assert.equal(result.skipped.length, 2);
  assert.equal(result.skipped[0].docName, "售后流程.md");
  assert.equal(result.skipped[0].versionLabel, "v1");
  assert.equal(result.skipped[0].reason, "duplicate");
  assert.equal(result.added.length, 1);
  assert.equal(result.added[0].name, "采购流程.md");
  assert.equal(result.library.length, 2);
  assert.equal(result.library[0].versions.length, 1);
  assert.equal(B.contentDigest(OLD), B.contentDigest(OLD.replace(/\n/g, "\r\n")));
  assert.notEqual(B.contentDigest(OLD), B.contentDigest(NEW));
});

test("同名异文保留为新旧版本，并给出逐段差异计数", () => {
  const library = B.makeLibrary([{ name: "售后流程.md", versions: [{ date: "2026-02-10", text: OLD }] }]);
  const result = B.ingestLibrary(library, [{ name: "售后流程.md", text: NEW }], { today: "2026-05-18" });
  assert.equal(result.versioned.length, 1);
  assert.equal(result.versioned[0].label, "v2");
  assert.equal(result.versioned[0].previous, "v1");
  const doc = result.library[0];
  assert.equal(doc.versions.length, 2);
  assert.equal(doc.versions[1].date, "2026-05-18");
  const pairs = B.versionPairs(result.library);
  assert.equal(pairs.length, 1);
  assert.equal(pairs[0].from.label, "v1");
  assert.equal(pairs[0].to.label, "v2");
  const s = pairs[0].summary;
  assert.equal(s.changed, 1);
  assert.equal(s.added, 1);
  assert.equal(s.removed, 0);
  assert.equal(s.changedSegments, 2);
  const types = pairs[0].diff.rows.map((r) => r.type);
  assert.ok(types.includes("change") && types.includes("add") && types.includes("equal"));
});

test("逐段差异保留原文行号，两侧行号与原文一致", () => {
  const diff = B.diffLines(OLD, NEW);
  const changed = diff.rows.find((r) => r.type === "change");
  assert.equal(changed.oldLine, 3);
  assert.equal(changed.newLine, 3);
  assert.equal(changed.oldText, "客服在 24 小时内核对订单。");
  assert.equal(changed.newText, "客服在 12 小时内核对订单。");
  const added = diff.rows.find((r) => r.type === "add" && r.newText.includes("超过 7 天"));
  assert.equal(added.oldLine, null);
  assert.equal(added.newLine, 7);
  assert.equal(added.newText, "超过 7 天的退货申请需主管复核。");
  const equal = diff.rows.filter((r) => r.type === "equal");
  assert.equal(equal[0].oldLine, 1);
  assert.equal(equal[0].newLine, 1);
  const span = B.changeSpan(changed.oldText, changed.newText);
  assert.equal(span.prefix + span.oldMid + span.suffix, changed.oldText);
  assert.equal(span.prefix + span.newMid + span.suffix, changed.newText);
  assert.equal(span.oldMid, "24");
  assert.equal(span.newMid, "12");
  const removed = B.diffLines("甲\n乙\n丙", "甲\n丙");
  assert.equal(removed.summary.removed, 1);
  assert.equal(removed.rows.find((r) => r.type === "del").oldLine, 2);
});

test("批量引用导出：Markdown 与 CSV 带文档名、版本号、原行号和原文摘录", () => {
  const library = B.makeLibrary([
    { name: "售后流程.md", versions: [{ date: "2026-02-10", text: OLD }, { date: "2026-05-18", text: NEW }] },
  ]);
  const hits = B.search(B.flattenLibrary(library), "退款金额");
  assert.ok(hits.length >= 1);
  const rows = hits.slice(0, 2).map(B.citationRow);
  assert.ok(rows.every((r) => r.docName === "售后流程.md"));
  assert.ok(rows.every((r) => r.version === "v1" || r.version === "v2"));
  assert.ok(rows.every((r) => Number(r.start) >= 1 && Number(r.end) >= Number(r.start)));
  const md = B.citationsMarkdown(rows, { stamp: "2026-06-01 09:00" });
  assert.match(md, /^# 引用清单/m);
  assert.ok(md.includes("售后流程.md"));
  assert.ok(/第\d+至\d+行/.test(md));
  assert.ok(md.includes("退款金额以实际付款记录为依据。"));
  assert.ok(md.includes("2026-06-01 09:00"));
  const csv = B.citationsCsv(rows);
  assert.ok(csv.startsWith("\uFEFF序号,文档名,版本号,版本日期,起始行,结束行,原文摘录"));
  const lines = csv.replace(/^\uFEFF/, "").split("\r\n");
  assert.equal(lines.length, rows.length + 1);
  assert.ok(lines[1].startsWith("1,售后流程.md,v"));
  const tricky = B.citationsCsv([
    { docName: "含,逗号.md", version: "v1", versionDate: "", start: 1, end: 1, text: '他说"要退货"\n第二行' },
  ]);
  assert.ok(tricky.includes('"含,逗号.md"'));
  assert.ok(tricky.includes('"他说""要退货""\n第二行"'));
  assert.equal(B.formatCitationV2(hits[0], true).includes("售后流程.md"), true);
  assert.equal(B.formatCitationV2(hits[0], false), hits[0].text);
});

test("本机资料包断网 100% 还原：文档、版本、摘要、查询与引用清单一致", () => {
  const library = B.makeLibrary([
    { name: "售后流程.md", versions: [{ date: "2026-02-10", text: OLD }, { date: "2026-05-18", text: NEW }] },
    { name: "采购流程.md", versions: [{ date: "2026-01-15", text: "补货前核对库存。" }] },
  ]);
  const hits = B.search(B.flattenLibrary(library), "退货");
  const citations = hits.slice(0, 2).map(B.citationRow);
  const expanded = B.versionPairs(library).map((pair) => pair.key);
  const pack = B.packLibrary({ library, query: "退货", citations, expanded, savedAt: "2026-06-01 09:00" });
  const back = B.parsePack(pack);
  assert.equal(back.format, "pandao-knowledge-v2");
  assert.equal(back.query, "退货");
  assert.deepEqual(back.expanded, expanded);
  assert.deepEqual(
    back.library.map((d) => ({ id: d.id, name: d.name, versions: d.versions.map((v) => [v.label, v.date, v.text, v.digest]) })),
    library.map((d) => ({ id: d.id, name: d.name, versions: d.versions.map((v) => [v.label, v.date, v.text, v.digest]) })),
  );
  assert.deepEqual(back.citations, citations);
  assert.deepEqual(
    B.search(B.flattenLibrary(back.library), back.query).map(B.citationKey),
    B.search(B.flattenLibrary(library), "退货").map(B.citationKey),
  );
  const again = B.parsePack(B.packLibrary({ library: back.library, query: back.query, citations: back.citations, savedAt: "2026-06-01 09:00" }));
  assert.deepEqual(again.library, back.library);
  assert.throws(() => B.parsePack("{不是JSON"), /资料包不是有效JSON/);
  assert.throws(() => B.parsePack(JSON.stringify({ format: "别的", documents: [] })), /资料包格式无效/);
  const legacy = B.parsePack(
    JSON.stringify({ format: "pandao-knowledge-v1", documents: [{ name: "旧包.md", text: "旧包正文" }] }),
  );
  assert.equal(legacy.library.length, 1);
  assert.equal(legacy.library[0].versions[0].label, "v1");
});

test("仪表盘数据：按月聚合并给出修订文档数、变动段数与命中数", () => {
  const library = B.makeLibrary([
    { name: "售后流程.md", versions: [{ date: "2026-02-10", text: OLD }, { date: "2026-05-18", text: NEW }] },
    { name: "退款规则.md", versions: [{ date: "2026-05-06", text: "退款申请受理后按原支付方式退回。" }] },
  ]);
  const hits = B.search(B.flattenLibrary(library), "退款");
  const rows = B.timeline(library, hits);
  assert.deepEqual(rows.map((r) => r.month), ["2026-02", "2026-03", "2026-04", "2026-05"]);
  const may = rows[rows.length - 1];
  assert.equal(may.revised, 2);
  assert.equal(may.changed, 2);
  assert.equal(may.hits, hits.filter((h) => String(h.versionDate).slice(0, 7) === "2026-05").length);
  assert.equal(rows[1].revised, 0);
  assert.equal(rows[1].changed, 0);
  assert.ok(may.pairs.length === 1 && may.pairs[0].key.includes(">"));
  const stats = B.libraryStats(library);
  assert.equal(stats.documents, 2);
  assert.equal(stats.versions, 3);
  assert.equal(stats.pairs, 1);
  assert.equal(stats.changedSegments, 2);
  assert.equal(stats.latestDate, "2026-05-18");
  assert.equal(B.timeline([], []).length, 0);
});

test("零外链、零联网调用、零多余备注与零深绿", () => {
  const files = ["index.html", "app.js", "ui.js", "style.css", "core.js"];
  const all = files.map((f) => read(f)).join("\n");
  assert.doesNotMatch(
    all,
    /(?:src\s*[:=]\s*["']https?:|<link[^>]+href\s*=\s*["']https?:|url\(\s*["']?https?:|@import|fonts\.googleapis|cdn\.)/i,
  );
  assert.doesNotMatch(read("app.js") + read("ui.js") + read("core.js"), /fetch\(|XMLHttpRequest|WebSocket|sendBeacon|importScripts/);
  const ui = read("app.js") + read("style.css") + read("index.html");
  for (const note of ["内容由 AI 生成", "请仔细甄别", "假设示例", "不是真实截图", "演示数据", "虚构示例", "仅供参考"])
    assert.equal(ui.includes(note), false, "页面出现多余备注：" + note);
  assert.equal(read("style.css").includes("#059669"), false);
  assert.equal(read("style.css").includes("--green"), false);
  assert.match(read("style.css"), /@media print/);
  assert.match(read("style.css"), /#f6f7f9/i);
  assert.match(read("style.css"), /body\.print-citations #print-sheet/);
});

test("首屏仪表盘、版本对照、批量引用与打印汇编的结构都在页面代码里", () => {
  const app = read("app.js");
  assert.ok(app.includes('id: "dashboard"'));
  assert.ok(app.includes("kpi-row"));
  assert.ok(app.includes("renderChart"));
  assert.ok(app.includes("pointermove"));
  assert.ok(app.includes("focusMonth"));
  assert.ok(app.includes("新旧版本对照"));
  assert.ok(app.includes("加入引用清单"));
  assert.ok(app.includes("引用清单.md"));
  assert.ok(app.includes("引用清单.csv"));
  assert.ok(app.includes("print-citations"));
  assert.ok(app.includes('id: "print-sheet"'));
  assert.ok(app.includes("ingestLibrary"));
  assert.ok(app.includes("packLibrary"));
  assert.ok(app.includes("parsePack"));
});
