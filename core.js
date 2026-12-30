(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Business = api;
})(globalThis, function () {
  "use strict";
  function num(value, label, min = -Infinity, max = Infinity) {
    if (value === null || value === undefined || String(value).trim() === "")
      throw Error("请填写" + label);
    const n = Number(String(value).replace(/,/g, ""));
    if (!Number.isFinite(n) || n < min || n > max)
      throw Error(label + "不是有效数字");
    return n;
  }
  const round = (n) => {
    if (!Number.isFinite(n) || Math.abs(n) > Number.MAX_SAFE_INTEGER / 100)
      throw Error("数值超出可计算范围");
    return Math.round((n + Number.EPSILON) * 100) / 100;
  };
  function profit(row) {
    const price = num(row.price, "售价", 0),
      quantity = num(row.quantity, "数量", 0.000001),
      purchase = num(row.purchase, "采购成本", 0),
      exchange = num(row.exchange, "汇率", 0.000001),
      shipping = num(row.shipping, "物流成本", 0),
      other = num(row.other, "其他单件成本", 0),
      feeRate = num(row.feeRate, "平台费率", 0, 100),
      ads = num(row.ads, "广告费用", 0),
      fixed = num(row.fixed, "固定费用", 0);
    const revenue = price * quantity,
      cost = (purchase * exchange + shipping + other) * quantity,
      fees = (revenue * feeRate) / 100;
    const result = revenue - cost - fees - ads - fixed;
    const margin = revenue ? (result / revenue) * 100 : null;
    const unitContribution =
      price * (1 - feeRate / 100) - purchase * exchange - shipping - other;
    return {
      revenue: round(revenue),
      cost: round(cost),
      fees: round(fees),
      ads: round(ads),
      fixed: round(fixed),
      profit: round(result),
      margin: margin === null ? null : round(margin),
      unitProfit: round(result / quantity),
      breakEvenQuantity:
        unitContribution > 0
          ? Math.ceil((ads + fixed) / unitContribution)
          : null,
    };
  }
  function quote(items, discount, tax) {
    if (!items.length) throw Error("请添加报价项目");
    discount = num(discount, "折扣", 0, 100);
    tax = num(tax, "税率", 0, 100);
    const lines = items.map((i) => {
      const name = String(i.name || "").trim();
      if (!name) throw Error("请填写项目名称");
      const qty = num(i.quantity, "数量", 0.000001),
        price = num(i.price, "单价", 0);
      return { ...i, name, quantity: qty, price, amount: round(qty * price) };
    });
    const subtotal = round(lines.reduce((s, i) => s + i.amount, 0)),
      deduction = round((subtotal * discount) / 100),
      net = round(subtotal - deduction),
      taxAmount = round((net * tax) / 100);
    return {
      lines,
      subtotal,
      discount: deduction,
      net,
      tax: taxAmount,
      total: round(net + taxAmount),
    };
  }
  function inventory(row) {
    const sku = String(row.sku || "").trim();
    if (!sku) throw Error("请填写商品编号");
    const daily = num(row.daily, "日均销量", 0),
      stock = num(row.stock, "现有库存", 0),
      inbound = num(row.inbound, "在途库存", 0),
      committed = num(row.committed, "已占用库存", 0),
      lead = num(row.lead, "采购周期", 0),
      safety = num(row.safety, "安全库存天数", 0),
      review = num(row.review, "补货间隔", 0),
      pack = num(row.pack, "包装数量", 0.000001),
      moq = num(row.moq, "起订量", 0);
    const position = stock + inbound - committed,
      reorder = daily * (lead + safety),
      target = daily * (lead + safety + review),
      gap = Math.max(target - position, 0),
      suggestion = gap > 0 ? Math.ceil(Math.max(gap, moq) / pack) * pack : 0;
    return {
      sku,
      position: round(position),
      reorder: round(reorder),
      target: round(target),
      suggestion: round(suggestion),
      coverage:
        daily > 0 ? round(Math.max(stock - committed, 0) / daily) : null,
      status:
        daily === 0
          ? "无销量参考"
          : position <= reorder
            ? "需要补货"
            : "库存充足",
    };
  }
  function resolveDate(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
    if (typeof value === "string" && value.trim()) {
      const parsed = new Date(value.trim() + "T12:00:00");
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }
  const RISK_ORDER = [
    "现货断货",
    "现货告急",
    "需要补货",
    "无销量参考",
    "库存充足",
  ];
  function riskRank(risk) {
    const index = RISK_ORDER.indexOf(risk);
    return index < 0 ? RISK_ORDER.length : index;
  }
  function sortByRisk(rows, key = "stockoutRisk") {
    return (rows || [])
      .slice()
      .sort((a, b) => riskRank(a && a[key]) - riskRank(b && b[key]));
  }
  // v1.1.0: 穿透在途库存遮蔽，暴露现货断货与现货告急，并给出预计断货日与整箱建议。
  function inventoryAnalysis(row, today) {
    const base = inventory(row);
    const daily = num(row.daily, "日均销量", 0),
      stock = num(row.stock, "现有库存", 0),
      inbound = num(row.inbound, "在途库存", 0),
      committed = num(row.committed, "已占用库存", 0),
      lead = num(row.lead, "采购周期", 0),
      pack = num(row.pack, "包装数量", 0.000001);
    const available = round(Math.max(stock - committed, 0));
    const coverage = base.coverage;
    let stockoutRisk, tone;
    if (daily === 0) {
      stockoutRisk = "无销量参考";
      tone = "healthy";
    } else if (available <= 0) {
      stockoutRisk = "现货断货";
      tone = "loss";
    } else if (coverage !== null && coverage < lead) {
      stockoutRisk = "现货告急";
      tone = "loss";
    } else if (base.status === "需要补货") {
      stockoutRisk = "需要补货";
      tone = "thin";
    } else {
      stockoutRisk = "库存充足";
      tone = "healthy";
    }
    const cartons = base.suggestion > 0 ? Math.ceil(base.suggestion / pack) : 0;
    const days = coverage === null ? null : Math.floor(coverage);
    return {
      sku: base.sku,
      available,
      inbound: round(inbound),
      committed: round(committed),
      daily: round(daily),
      lead: round(lead),
      pack: round(pack),
      position: base.position,
      reorder: base.reorder,
      target: base.target,
      suggestion: base.suggestion,
      coverage,
      status: base.status,
      stockoutRisk,
      tone,
      cartons,
      orderInDays: days === null ? null : days - lead,
      stockoutDate: days === null ? "" : dateString(resolveDate(today), days),
      masked: inbound > 0 && available <= 0,
    };
  }
  const ACTIONABLE_RISKS = ["现货断货", "现货告急", "需要补货"];
  function formatPurchaseOrder(rows, options = {}) {
    const list = (rows || []).filter(
      (r) =>
        r &&
        (ACTIONABLE_RISKS.includes(r.stockoutRisk) ||
          (options.all === true && r.suggestion > 0)),
    );
    if (!list.length) return "";
    const title = options.title || "采购催货单";
    const lines = [title + "（共 " + list.length + " 个商品）"];
    list.forEach((r, index) => {
      const coverage =
        r.coverage === null || r.coverage === undefined ? "—" : r.coverage;
      const suggestion = r.suggestion === undefined ? 0 : r.suggestion;
      const cartons = r.cartons === undefined ? 0 : r.cartons;
      const inbound = r.inbound === undefined || r.inbound === null ? 0 : r.inbound;
      lines.push(
        index +
          1 +
          ". " +
          r.sku +
          "｜" +
          r.stockoutRisk +
          "｜现货可售 " +
          coverage +
          " 天｜建议补货 " +
          suggestion +
          " 件（" +
          cartons +
          " 箱）｜在途 " +
          inbound +
          " 件",
      );
    });
    return lines.join("\n");
  }
  function normalize(value, fold = true) {
    const s = String(value ?? "")
      .normalize("NFKC")
      .trim();
    return fold ? s.toLocaleLowerCase() : s;
  }
  const CURRENCY_SYMBOLS = /[₩$¥￥€£₹₽₺₴₦฿₫₱₲₵₸원]/g;
  const CURRENCY_CODES =
    /^(?:KRW|USD|CNY|RMB|EUR|JPY|GBP|HKD|SGD|TWD|AUD|CAD)(?=[-+(\d])/i;
  const CURRENCY_CODES_TAIL =
    /(?:KRW|USD|CNY|RMB|EUR|JPY|GBP|HKD|SGD|TWD|AUD|CAD)$/i;
  // v1.1.0: 默认保持旧行为（只去千分位）；stripCurrency 时额外识别币种符号与会计括号。
  function parseAmount(value, options = {}) {
    const strip = !!(options && options.stripCurrency === true);
    if (typeof value === "number")
      return Number.isFinite(value) ? value : null;
    if (value === null || value === undefined) return null;
    let text = String(value).normalize("NFKC").trim();
    if (!text) return null;
    if (!strip) {
      const plain = Number(text.replace(/,/g, ""));
      return Number.isFinite(plain) ? plain : null;
    }
    let negative = false;
    const paren = /^\(([\s\S]*)\)$/.exec(text);
    if (paren) {
      negative = true;
      text = paren[1].trim();
    }
    text = text.replace(/[\s\u00a0\u202f\u2007]/g, "");
    text = text.replace(CURRENCY_SYMBOLS, "");
    text = text.replace(CURRENCY_CODES, "");
    text = text.replace(CURRENCY_CODES_TAIL, "");
    if (/-$/.test(text) && /\d/.test(text.slice(0, -1))) {
      negative = !negative;
      text = text.slice(0, -1);
    }
    const cleaned = text.replace(/,/g, "");
    if (!cleaned || !/\d/.test(cleaned) || /[^\d.+\-eE]/.test(cleaned))
      return null;
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed)) return null;
    return negative ? -Math.abs(parsed) : parsed;
  }
  const AMOUNT_HEADER_STRONG =
    /(金额|到账|实收|应收|应付|结算|收款|付款|合计|总计|amount|total|settlement|payment|paid|value|금액|정산|결제|입금|출금|매출|합계)/i;
  const AMOUNT_HEADER_WEAK =
    /(单价|价格|售价|费用|运费|price|fee|cost|단가|가격|요금|운임)/i;
  function detectAmountHeader(headers) {
    const list = (headers || []).map((name) => String(name ?? ""));
    return (
      list.find((name) => AMOUNT_HEADER_STRONG.test(name)) ||
      list.find((name) => AMOUNT_HEADER_WEAK.test(name)) ||
      ""
    );
  }
  const OK_STATUS = ["一致", "匹配成功"];
  function isException(result) {
    return !!result && !OK_STATUS.includes(result.status);
  }
  function exceptionResults(results) {
    return (results || []).filter(isException);
  }
  function exportRows(results, options = {}) {
    const list = options.exceptionsOnly
      ? exceptionResults(results)
      : (results || []).slice();
    return list.map((r) => ({
      匹配值: r.key,
      结果: r.status,
      左表行数: r.leftCount,
      右表行数: r.rightCount,
      左表金额: r.leftAmount,
      右表金额: r.rightAmount,
      差额: r.difference,
    }));
  }
  function reconcileSummary(results) {
    const list = results || [];
    const total = list.length;
    const ok = list.filter((r) => OK_STATUS.includes(r.status)).length;
    let sumLeft = 0,
      sumRight = 0,
      absDiff = 0,
      amountGroups = 0,
      invalidAmounts = 0;
    const counts = {};
    for (const r of list) {
      counts[r.status] = (counts[r.status] || 0) + 1;
      const la = typeof r.leftAmount === "number" ? r.leftAmount : null;
      const ra = typeof r.rightAmount === "number" ? r.rightAmount : null;
      if (la !== null) sumLeft += la;
      if (ra !== null) sumRight += ra;
      if (la !== null && ra !== null) amountGroups++;
      if (typeof r.difference === "number") absDiff += Math.abs(r.difference);
      if (r.status === "金额无效") invalidAmounts++;
    }
    return {
      total,
      ok,
      exceptions: total - ok,
      sumLeft: round(sumLeft),
      sumRight: round(sumRight),
      netDiff: round(sumLeft - sumRight),
      absDiff: round(absDiff),
      matchRate: total ? round((ok / total) * 100) : 0,
      amountGroups,
      invalidAmounts,
      counts,
    };
  }
  function reconcile(left, right, config) {
    if (!config.keys || !config.keys.length)
      throw Error("请选择至少一个匹配列");
    const tolerance = num(config.tolerance, "允许差额", 0);
    const folds = config.ignoreCase !== false;
    const stripCurrency = config.stripCurrency === true;
    const aggregate = config.aggregateDuplicates === true;
    const parse = (value) => parseAmount(value, { stripCurrency });
    const sumAmounts = (rows, column) => {
      let total = 0;
      for (const row of rows) {
        const value = parse(row[column]);
        if (value === null) return null;
        total += value;
      }
      return total;
    };
    const maps = [new Map(), new Map()],
      invalid = [];
    [left, right].forEach((rows, side) =>
      rows.forEach((r, index) => {
        const parts = config.keys.map((k) => normalize(r[k[side]], folds));
        if (parts.some((v) => !v)) {
          invalid.push({
            key: "第" + (index + 2) + "行",
            status: "缺少匹配值",
            leftCount: side === 0 ? 1 : 0,
            rightCount: side === 1 ? 1 : 0,
            leftAmount: side === 0 ? r[config.leftAmount] : "",
            rightAmount: side === 1 ? r[config.rightAmount] : "",
            difference: "",
            left: side === 0 ? r : null,
            right: side === 1 ? r : null,
          });
          return;
        }
        const key = JSON.stringify(parts);
        if (!maps[side].has(key)) maps[side].set(key, []);
        maps[side].get(key).push(r);
      }),
    );
    const results = [...invalid];
    for (const key of new Set([...maps[0].keys(), ...maps[1].keys()])) {
      const a = maps[0].get(key) || [],
        b = maps[1].get(key) || [];
      let status,
        difference = "",
        la = "",
        ra = "";
      const duplicated = a.length > 1 || b.length > 1;
      if (duplicated && !aggregate) status = "匹配值重复";
      else if (!a.length) status = "仅右表存在";
      else if (!b.length) status = "仅左表存在";
      else if (config.leftAmount && config.rightAmount) {
        const rawLeft = aggregate
          ? a.map((row) => row[config.leftAmount]).join(" + ")
          : a[0][config.leftAmount];
        const rawRight = aggregate
          ? b.map((row) => row[config.rightAmount]).join(" + ")
          : b[0][config.rightAmount];
        const leftValue = aggregate
          ? sumAmounts(a, config.leftAmount)
          : parse(a[0][config.leftAmount]);
        const rightValue = aggregate
          ? sumAmounts(b, config.rightAmount)
          : parse(b[0][config.rightAmount]);
        if (leftValue === null || rightValue === null) {
          status = "金额无效";
          la = rawLeft;
          ra = rawRight;
        } else {
          try {
            la = leftValue;
            ra = rightValue;
            difference = round(la - ra);
            status =
              Math.abs(la - ra) <= tolerance + 1e-9 ? "一致" : "金额不同";
          } catch (e) {
            status = "金额无效";
            la = rawLeft;
            ra = rawRight;
            difference = "";
          }
        }
      } else status = "匹配成功";
      results.push({
        key: JSON.parse(key).join(" / "),
        status,
        leftCount: a.length,
        rightCount: b.length,
        leftAmount: la,
        rightAmount: ra,
        difference,
        left: a.length === 1 ? a[0] : null,
        right: b.length === 1 ? b[0] : null,
      });
    }
    return results;
  }
  function cleanRows(rows) {
    const seen = new Set(),
      result = [];
    let duplicates = 0;
    for (const row of rows) {
      const clean = Object.fromEntries(
        Object.entries(row).map(([k, v]) => [
          k,
          typeof v === "string" ? v.normalize("NFKC").trim() : v,
        ]),
      );
      const signature = JSON.stringify(clean);
      if (seen.has(signature)) {
        duplicates++;
        continue;
      }
      seen.add(signature);
      result.push(clean);
    }
    return { rows: result, duplicates };
  }
  function dateString(date, offsetDays = 0) {
    if (offsetDays) {
      date = new Date(date.getTime());
      date.setDate(date.getDate() + offsetDays);
    }
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }
  function dateIn(text, base) {
    const valid = (s) => {
      const d = new Date(s + "T12:00:00");
      return Number.isNaN(d.getTime()) || dateString(d) !== s ? "" : s;
    };
    let m = text.match(/(20\d{2})[年\/.\-](\d{1,2})[月\/.\-](\d{1,2})日?/);
    if (m)
      return valid(`${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`);
    const d = new Date(base + "T12:00:00");
    if (Number.isNaN(d.getTime())) throw Error("请选择有效会议日期");
    m = text.match(/(\d{1,2})月(\d{1,2})日/);
    if (m) {
      // Compare calendar days without daylight saving adjustments.
      const year = d.getFullYear();
      const meeting = Date.UTC(year, d.getMonth(), d.getDate());
      const candidate = Date.UTC(year, Number(m[1]) - 1, Number(m[2]));
      const dueYear = meeting - candidate > 180 * 86400000 ? year + 1 : year;
      return valid(
        String(dueYear) + "-" + m[1].padStart(2, "0") + "-" + m[2].padStart(2, "0"),
      );
    }
    if (/后天|明天|今天/.test(text)) {
      d.setDate(
        d.getDate() + (/后天/.test(text) ? 2 : /明天/.test(text) ? 1 : 0),
      );
      return dateString(d);
    }
    m = text.match(/(本周|这周|下周|周|星期)([一二三四五六日天])/);
    if (m) {
      const target = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 0, 天: 0 }[
          m[2]
        ],
        current = d.getDay(),
        monday = (current + 6) % 7,
        targetMonday = (target + 6) % 7;
      let delta = targetMonday - monday;
      if (m[1] === "下周") delta += 7;
      else if ((m[1] === "周" || m[1] === "星期") && delta < 0) delta += 7;
      d.setDate(d.getDate() + delta);
      return dateString(d);
    }
    return "";
  }
  function tasks(text, base) {
    if (!String(text).trim()) throw Error("请粘贴会议内容");
    const out = [];
    const lines = String(text)
      .replace(/\r/g, "")
      .split(/\n|[；;]/)
      .map((x) => x.trim())
      .filter(Boolean);
    for (const [index, line] of lines.entries()) {
      if (
        /^(?:(?:本次|此次|这次)?讨论|(?:会议|话题|主题|议题)(?:内容|主题)?)/.test(
          line,
        ) &&
        !/负责|待办|需要|请|安排|TODO|行动项/i.test(line)
      )
        continue;
      if (
        !/负责|待办|需要|请|安排|跟进|提交|完成|确认|处理|制作|检查|整理|采购|联系|更新|TODO|行动项/i.test(
          line,
        )
      )
        continue;
      if (/^(已经|已)(完成|处理)|^(没有|无需|不需要)(任务|处理)/.test(line))
        continue;
      const ownerMatch =
        line.match(/负责人[：:]\s*([^，,。；;\s]+)/) ||
        line.match(/(?:^|[，,。\s])@([\p{L}\p{N}_-]+)/u) ||
        line.match(/(?:^|[：:，,\s])(?:由|请)?([\p{L}]{2,12})负责/u);
      let owner = ownerMatch ? ownerMatch[1] : "";
      if (/^(需要|请|我们|大家|本周|下周|今天|明天)$/.test(owner)) owner = "";
      const deadlineText = (line.match(
        /20\d{2}[年\/.\-]\d{1,2}[月\/.\-]\d{1,2}日?|\d{1,2}月\d{1,2}日|(?:本周|这周|下周|周|星期)[一二三四五六日天]|后天|明天|今天/,
      ) || [""])[0];
      out.push({
        id: out.length + 1,
        task: line.replace(/^[-*\d、.)\s]+/, ""),
        owner,
        due: dateIn(line, base),
        deadlineText,
        status: "待处理",
        source: line,
        line: index + 1,
      });
    }
    return out;
  }
  // v1.1.0: 韩文助词剥离 + 英文复数/词形回退，提升召回且保持旧检索结果兼容。
  const KO_SUFFIXES = [
    "에서는",
    "에게서",
    "으로는",
    "이라고",
    "라고서",
    "했습니다",
    "합니다",
    "습니다",
    "입니다",
    "됩니다",
    "해요",
    "해서",
    "하며",
    "하고",
    "하지만",
    "까지",
    "부터",
    "에게",
    "한테",
    "에서",
    "으로",
    "처럼",
    "보다",
    "마다",
    "밖에",
    "조차",
    "마저",
    "만큼",
    "이나",
    "거나",
    "라도",
    "든지",
    "이랑",
    "라고",
    "은",
    "는",
    "이",
    "가",
    "을",
    "를",
    "의",
    "에",
    "로",
    "과",
    "와",
    "도",
    "만",
    "랑",
    "서",
  ].sort((a, b) => b.length - a.length);
  function koreanStems(word) {
    const out = [];
    if (word.length < 3) return out;
    for (const suffix of KO_SUFFIXES) {
      if (word.length - suffix.length >= 2 && word.endsWith(suffix)) {
        out.push(word.slice(0, word.length - suffix.length));
        break;
      }
    }
    if (!out.length) out.push(word.slice(0, 2));
    return out.filter((stem) => stem && stem !== word);
  }
  function englishStems(word) {
    const out = [];
    if (word.length <= 3) return out;
    if (word.endsWith("ies")) out.push(word.slice(0, -3) + "y");
    if (word.endsWith("es")) out.push(word.slice(0, -2));
    if (word.endsWith("s") && !word.endsWith("ss")) out.push(word.slice(0, -1));
    if (word.endsWith("ing")) {
      const base = word.slice(0, -3);
      out.push(base);
      if (base.length > 2 && base[base.length - 1] === base[base.length - 2])
        out.push(base.slice(0, -1));
      out.push(base + "e");
    }
    if (word.endsWith("ed")) {
      const base = word.slice(0, -2);
      out.push(base);
      if (base.length > 2 && base[base.length - 1] === base[base.length - 2])
        out.push(base.slice(0, -1));
    }
    return out.filter((stem) => stem.length >= 3 && stem !== word);
  }
  function expandTerm(token) {
    if (/^[\uac00-\ud7af]+$/.test(token))
      return [token, ...koreanStems(token)];
    if (/^[a-z0-9]+$/.test(token))
      return [token, ...englishStems(token)];
    return [token];
  }
  function tokenize(text) {
    const norm = String(text).normalize("NFKC").toLocaleLowerCase();
    const words =
      norm.match(/[a-z0-9]+|[\uac00-\ud7af]{2,}|[\u4e00-\u9fff]+/g) || [];
    const tokens = [];
    for (const word of words) {
      if (/^[\u4e00-\u9fff]+$/.test(word)) {
        if (word.length === 1) tokens.push(word);
        else
          for (let i = 0; i < word.length - 1; i++)
            tokens.push(word.slice(i, i + 2));
      } else if (/^[\uac00-\ud7af]+$/.test(word)) {
        tokens.push(word);
        for (const stem of koreanStems(word)) tokens.push(stem);
      } else {
        tokens.push(word);
        for (const stem of englishStems(word)) tokens.push(stem);
      }
    }
    return tokens;
  }
  function chunks(documents) {
    const result = [];
    for (const doc of documents) {
      const lines = String(doc.text).replace(/\r/g, "").split("\n");
      let text = "",
        start = 1,
        endLine = 1;
      const flush = () => {
        if (text.trim())
          result.push({
            name: doc.name,
            start,
            end: Math.max(start, endLine),
            text: text.trim(),
            tokens: tokenize(text),
            docId: doc.docId,
            versionId: doc.versionId,
            version: doc.version,
            versionLabel: doc.versionLabel,
            versionDate: doc.versionDate,
            isLatest: doc.isLatest === true,
          });
        text = "";
      };
      for (let i = 0; i < lines.length; i++) {
        const fragments = lines[i].match(/[\s\S]{1,1000}/g) || [""];
        for (const fragment of fragments) {
          if (text.length + fragment.length > 1100 && text) flush();
          if (!text) start = i + 1;
          endLine = i + 1;
          text += fragment + "\n";
        }
        if (!lines[i].trim() && text.length > 180) flush();
      }
      flush();
    }
    return result;
  }
  function search(documents, query, limit = 10) {
    const terms = [...new Set(tokenize(query))];
    if (!terms.length) throw Error("请输入至少一个文字或数字关键词");
    const corpus = chunks(documents);
    if (!corpus.length) return [];
    const variants = terms.map((term) => expandTerm(term));
    const sets = corpus.map((chunk) => new Set(chunk.tokens));
    const average =
      corpus.reduce((s, c) => s + c.tokens.length, 0) / corpus.length || 1;
    const frequency = new Map(
      terms.map((term, index) => [
        term,
        sets.filter((set) => variants[index].some((v) => set.has(v))).length,
      ]),
    );
    const phrase = normalize(query);
    return corpus
      .map((c) => {
        let score = 0,
          matched = 0;
        const counts = new Map();
        for (const t of c.tokens) counts.set(t, (counts.get(t) || 0) + 1);
        for (const [index, term] of terms.entries()) {
          let count = 0;
          for (const variant of variants[index])
            count = Math.max(count, counts.get(variant) || 0);
          if (count) {
            matched++;
            const df = frequency.get(term);
            const idf = Math.log(1 + (corpus.length - df + 0.5) / (df + 0.5));
            score +=
              (idf * count * 2.2) /
              (count + 1.2 * (0.25 + (0.75 * c.tokens.length) / average));
          }
        }
        if (phrase && normalize(c.text).includes(phrase)) score += 2;
        return { ...c, score, matched };
      })
      .filter((c) => c.score > 0)
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
      .slice(0, limit);
  }
  function searchSummary(results, documents = []) {
    const list = results || [];
    const files = new Map();
    for (const result of list)
      files.set(result.name, (files.get(result.name) || 0) + 1);
    const distribution = [...files.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const totalFiles = Array.isArray(documents)
      ? documents.length
      : distribution.length;
    return {
      hits: list.length,
      matchedFiles: distribution.length,
      totalFiles,
      files: distribution,
      coverage: totalFiles ? round((distribution.length / totalFiles) * 100) : 0,
    };
  }
  function formatCitation(result, withCitation = true) {
    const text = String(result && result.text !== undefined ? result.text : "");
    if (!withCitation) return text;
    const name = result && result.name ? String(result.name) : "";
    const start = result && result.start !== undefined ? result.start : "";
    const end = result && result.end !== undefined ? result.end : "";
    return text + "\n—— " + name + " 第" + start + "至" + end + "行";
  }

  // ------------------------------------------------------------------
  // v2 深度版：内容摘要去重、同名异文版本保留、逐段差异、引用导出、资料包
  // ------------------------------------------------------------------
  function normalizeText(value) {
    return String(value ?? "")
      .replace(/^\uFEFF/, "")
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((line) => line.replace(/[ \t\u3000]+$/g, ""))
      .join("\n")
      .replace(/\n+$/, "");
  }
  function hex8(n) {
    return (n >>> 0).toString(16).padStart(8, "0");
  }
  // 内容摘要：换行与行尾空白归一后做三路 32 位散列，再拼上长度，用于判定「完全重复」。
  function contentDigest(value) {
    const text = normalizeText(value);
    let a = 0x811c9dc5,
      b = 0x9e3779b9,
      c = 0x85ebca6b;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      a = Math.imul(a ^ code, 0x01000193) >>> 0;
      b = Math.imul((b ^ (code + (i & 0xff))) >>> 0, 0x85ebca6b) >>> 0;
      b = ((b << 13) | (b >>> 19)) >>> 0;
      c = Math.imul((c ^ (code * 31 + i)) >>> 0, 0xc2b2ae35) >>> 0;
      c = ((c << 7) | (c >>> 25)) >>> 0;
    }
    return hex8(a) + hex8(b) + hex8(c) + "-" + text.length.toString(36);
  }
  // 按原文行切分，行号与文件行号一一对应。
  function splitLines(value) {
    const lines = String(value ?? "")
      .replace(/^\uFEFF/, "")
      .replace(/\r\n?/g, "\n")
      .split("\n");
    while (lines.length && lines[lines.length - 1] === "") lines.pop();
    return lines;
  }
  const DIFF_CELL_LIMIT = 400000;
  function lcsOps(a, b) {
    const n = a.length,
      m = b.length;
    if (!n) return b.map((_, j) => ({ type: "add", ai: -1, bi: j }));
    if (!m) return a.map((_, i) => ({ type: "del", ai: i, bi: -1 }));
    if (n * m > DIFF_CELL_LIMIT) {
      const ops = [];
      const size = Math.max(n, m);
      for (let k = 0; k < size; k++) {
        if (k < n && k < m) ops.push({ type: "change", ai: k, bi: k });
        else if (k < n) ops.push({ type: "del", ai: k, bi: -1 });
        else ops.push({ type: "add", ai: -1, bi: k });
      }
      return ops;
    }
    const width = m + 1;
    const table = new Int32Array((n + 1) * width);
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        table[i * width + j] =
          a[i] === b[j]
            ? table[(i + 1) * width + j + 1] + 1
            : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    const ops = [];
    let i = 0,
      j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) {
        ops.push({ type: "equal", ai: i, bi: j });
        i++;
        j++;
      } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) {
        ops.push({ type: "del", ai: i, bi: -1 });
        i++;
      } else {
        ops.push({ type: "add", ai: -1, bi: j });
        j++;
      }
    }
    while (i < n) ops.push({ type: "del", ai: i++, bi: -1 });
    while (j < m) ops.push({ type: "add", ai: -1, bi: j++ });
    return ops;
  }
  // 逐段差异：新增、删除、改动分行标注，两侧都带原文行号。
  function diffLines(oldText, newText) {
    const a = splitLines(oldText),
      b = splitLines(newText);
    let head = 0;
    while (head < a.length && head < b.length && a[head] === b[head]) head++;
    let tailA = a.length,
      tailB = b.length;
    while (
      tailA > head &&
      tailB > head &&
      a[tailA - 1] === b[tailB - 1]
    ) {
      tailA--;
      tailB--;
    }
    const rows = [];
    for (let i = 0; i < head; i++)
      rows.push({
        type: "equal",
        oldLine: i + 1,
        newLine: i + 1,
        oldText: a[i],
        newText: b[i],
      });
    const ops = lcsOps(a.slice(head, tailA), b.slice(head, tailB));
    let index = 0;
    while (index < ops.length) {
      if (ops[index].type === "equal") {
        const op = ops[index++];
        rows.push({
          type: "equal",
          oldLine: op.ai + head + 1,
          newLine: op.bi + head + 1,
          oldText: a[op.ai + head],
          newText: b[op.bi + head],
        });
        continue;
      }
      const dels = [],
        adds = [];
      while (index < ops.length && ops[index].type !== "equal") {
        const op = ops[index++];
        if (op.type === "del") dels.push(op);
        else adds.push(op);
      }
      const size = Math.max(dels.length, adds.length);
      for (let k = 0; k < size; k++) {
        const del = dels[k],
          add = adds[k];
        if (del && add)
          rows.push({
            type: "change",
            oldLine: del.ai + head + 1,
            newLine: add.bi + head + 1,
            oldText: a[del.ai + head],
            newText: b[add.bi + head],
          });
        else if (del)
          rows.push({
            type: "del",
            oldLine: del.ai + head + 1,
            newLine: null,
            oldText: a[del.ai + head],
            newText: "",
          });
        else
          rows.push({
            type: "add",
            oldLine: null,
            newLine: add.bi + head + 1,
            oldText: "",
            newText: b[add.bi + head],
          });
      }
    }
    for (let i = tailA; i < a.length; i++)
      rows.push({
        type: "equal",
        oldLine: i + 1,
        newLine: i - tailA + tailB + 1,
        oldText: a[i],
        newText: b[i - tailA + tailB],
      });
    const summary = { added: 0, removed: 0, changed: 0, unchanged: 0, blank: 0 };
    for (const row of rows) {
      if (row.type === "equal") {
        summary.unchanged++;
        continue;
      }
      if (!String(row.oldText).trim() && !String(row.newText).trim()) {
        summary.blank++;
        continue;
      }
      if (row.type === "add") summary.added++;
      else if (row.type === "del") summary.removed++;
      else summary.changed++;
    }
    summary.changedSegments = summary.added + summary.removed + summary.changed;
    summary.total = rows.length;
    return { rows, summary };
  }
  // 改动行的公共前后缀，供页面在行内标出真正变化的那一段。
  function changeSpan(oldText, newText) {
    const a = String(oldText ?? ""),
      b = String(newText ?? "");
    const max = Math.min(a.length, b.length);
    let prefix = 0;
    while (prefix < max && a[prefix] === b[prefix]) prefix++;
    let suffix = 0;
    while (
      suffix < max - prefix &&
      a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
    )
      suffix++;
    return {
      prefix: a.slice(0, prefix),
      oldMid: a.slice(prefix, a.length - suffix),
      newMid: b.slice(prefix, b.length - suffix),
      suffix: a.slice(a.length - suffix),
    };
  }

  // ---------- 资料库：文档 + 版本 ----------
  function cloneLibrary(library) {
    return (library || []).map((doc) => ({
      id: doc.id,
      name: doc.name,
      versions: (doc.versions || []).map((v) => ({ ...v })),
    }));
  }
  function uniqueDocId(library, base) {
    const used = new Set((library || []).map((d) => d.id));
    let id = base,
      n = 2;
    while (used.has(id)) id = base + "-" + n++;
    return id;
  }
  // 由 [{name, versions:[{date,text}]}] 或扁平 [{name,text}] 生成标准资料库。
  function makeLibrary(entries) {
    const library = [];
    for (const entry of entries || []) {
      const name = String(entry && entry.name ? entry.name : "").trim();
      if (!name) throw Error("资料缺少名称");
      const raw = Array.isArray(entry.versions)
        ? entry.versions
        : [{ date: entry.date, text: entry.text }];
      const wanted = String((entry && entry.id) || "").trim();
      const id = wanted
        ? uniqueDocId(library, wanted)
        : uniqueDocId(library, "d" + (library.length + 1));
      const versions = raw.map((v, index) => {
        const text = String((v && v.text) ?? "");
        const version = index + 1;
        return {
          id: id + "-v" + version,
          version,
          label: String((v && v.label) || "v" + version),
          date: String((v && v.date) || ""),
          text,
          digest: contentDigest(text),
        };
      });
      if (!versions.length) throw Error("资料没有内容：" + name);
      library.push({ id, name, versions });
    }
    return library;
  }
  function flattenLibrary(library) {
    const out = [];
    for (const doc of library || []) {
      const total = (doc.versions || []).length;
      (doc.versions || []).forEach((v, index) =>
        out.push({
          name: doc.name,
          text: v.text,
          docId: doc.id,
          versionId: v.id,
          version: v.version,
          versionLabel: v.label,
          versionDate: v.date,
          isLatest: index === total - 1,
        }),
      );
    }
    return out;
  }
  // 导入：先比对内容摘要，完全重复的跳过；同名异文保留为新版本。
  function ingestLibrary(library, files, options = {}) {
    const today = options.today || new Date().toISOString().slice(0, 10);
    const next = cloneLibrary(library);
    const added = [],
      versioned = [],
      skipped = [];
    for (const file of files || []) {
      const name = String((file && file.name) || "").trim();
      if (!name) throw Error("文件缺少名称");
      const text = String((file && file.text) ?? "");
      const digest = contentDigest(text);
      let hit = null;
      for (const doc of next) {
        for (const version of doc.versions)
          if (version.digest === digest) {
            hit = { doc, version };
            break;
          }
        if (hit) break;
      }
      if (hit) {
        skipped.push({
          name,
          digest,
          docName: hit.doc.name,
          versionLabel: hit.version.label,
          reason: "duplicate",
        });
        continue;
      }
      const doc = next.find((d) => d.name === name);
      if (doc) {
        const version = doc.versions.length + 1;
        const previous = doc.versions[version - 2];
        const entry = {
          id: doc.id + "-v" + version,
          version,
          label: "v" + version,
          date: today,
          text,
          digest,
        };
        doc.versions.push(entry);
        versioned.push({
          name,
          docId: doc.id,
          versionId: entry.id,
          version,
          label: entry.label,
          date: today,
          previous: previous ? previous.label : "",
        });
      } else {
        const id = uniqueDocId(next, "d" + (next.length + 1));
        const entry = {
          id: id + "-v1",
          version: 1,
          label: "v1",
          date: today,
          text,
          digest,
        };
        next.push({ id, name, versions: [entry] });
        added.push({
          name,
          docId: id,
          versionId: entry.id,
          version: 1,
          label: entry.label,
          date: today,
        });
      }
    }
    return { library: next, added, versioned, skipped };
  }
  const DIFF_CACHE = new Map();
  function cachedDiff(oldText, newText) {
    const key = contentDigest(oldText) + ">" + contentDigest(newText);
    let diff = DIFF_CACHE.get(key);
    if (!diff) {
      diff = diffLines(oldText, newText);
      if (DIFF_CACHE.size > 300) DIFF_CACHE.clear();
      DIFF_CACHE.set(key, diff);
    }
    return diff;
  }
  function versionPairs(library) {
    const pairs = [];
    for (const doc of library || []) {
      const list = doc.versions || [];
      for (let i = 1; i < list.length; i++) {
        const from = list[i - 1],
          to = list[i];
        const diff = cachedDiff(from.text, to.text);
        pairs.push({
          key: doc.id + ":" + from.id + ">" + to.id,
          docId: doc.id,
          docName: doc.name,
          from: { id: from.id, label: from.label, date: from.date },
          to: { id: to.id, label: to.label, date: to.date },
          diff,
          summary: diff.summary,
        });
      }
    }
    return pairs;
  }
  function versionChanges(library) {
    const map = {};
    for (const pair of versionPairs(library)) map[pair.to.id] = pair.summary;
    return map;
  }
  function libraryStats(library) {
    const list = library || [];
    const changes = versionChanges(list);
    const stats = {
      documents: list.length,
      versions: 0,
      pairs: 0,
      added: 0,
      removed: 0,
      changed: 0,
      unchanged: 0,
      changedSegments: 0,
      latestDate: "",
      characters: 0,
    };
    for (const doc of list) {
      for (const version of doc.versions || []) {
        stats.versions++;
        stats.characters += String(version.text || "").length;
        if (String(version.date || "") > stats.latestDate)
          stats.latestDate = String(version.date || "");
      }
      for (const version of (doc.versions || []).slice(1)) {
        const summary = changes[version.id];
        if (!summary) continue;
        stats.pairs++;
        stats.added += summary.added;
        stats.removed += summary.removed;
        stats.changed += summary.changed;
        stats.unchanged += summary.unchanged;
      }
    }
    stats.changedSegments = stats.added + stats.removed + stats.changed;
    return stats;
  }
  function monthOf(date) {
    const text = String(date || "");
    return /^\d{4}-\d{2}/.test(text) ? text.slice(0, 7) : "";
  }
  function nextMonth(month) {
    const [year, mon] = month.split("-").map(Number);
    const date = new Date(Date.UTC(year, mon, 1));
    return (
      date.getUTCFullYear() + "-" + String(date.getUTCMonth() + 1).padStart(2, "0")
    );
  }
  // 按月聚合：修订文档数、变动段数、命中数，供首屏折线图使用。
  function timeline(library, hits) {
    const changes = versionChanges(library);
    const months = new Map();
    const ensure = (month) => {
      if (!months.has(month))
        months.set(month, {
          month,
          revised: 0,
          revisions: 0,
          changed: 0,
          hits: 0,
          docs: [],
          pairs: [],
        });
      return months.get(month);
    };
    for (const doc of library || [])
      (doc.versions || []).forEach((version, index) => {
        const month = monthOf(version.date);
        if (!month) return;
        const row = ensure(month);
        row.revisions++;
        if (!row.docs.includes(doc.name)) {
          row.docs.push(doc.name);
          row.revised = row.docs.length;
        }
        const summary = changes[version.id];
        if (summary && index > 0) {
          const previous = doc.versions[index - 1];
          row.changed += summary.changedSegments;
          row.pairs.push({
            key: doc.id + ":" + previous.id + ">" + version.id,
            docId: doc.id,
            docName: doc.name,
            versionId: version.id,
            fromLabel: previous.label,
            label: version.label,
            summary,
          });
        }
      });
    for (const hit of hits || []) {
      const month = monthOf(hit && hit.versionDate);
      if (month && months.has(month)) months.get(month).hits++;
    }
    const keys = [...months.keys()].sort();
    if (!keys.length) return [];
    const rows = [];
    for (let month = keys[0]; month <= keys[keys.length - 1]; month = nextMonth(month))
      rows.push(months.get(month) || ensure(month));
    return rows;
  }

  // ---------- 引用清单 ----------
  function citationRow(result) {
    return {
      docId: (result && result.docId) || "",
      versionId: (result && result.versionId) || "",
      docName: String((result && result.name) || ""),
      version: String((result && result.versionLabel) || ""),
      versionDate: String((result && result.versionDate) || ""),
      start: result && result.start !== undefined ? result.start : "",
      end: result && result.end !== undefined ? result.end : "",
      text: String((result && result.text) ?? ""),
    };
  }
  function citationKey(row) {
    return [
      row.docName,
      row.version,
      row.start,
      row.end,
    ].join("|");
  }
  function citationLabel(row) {
    const version = row.version ? " " + row.version : "";
    const date = row.versionDate ? "（" + row.versionDate + "）" : "";
    return row.docName + version + date + " 第" + row.start + "至" + row.end + "行";
  }
  function formatCitationV2(result, withCitation = true) {
    const row = citationRow(result);
    if (!withCitation) return row.text;
    return row.text + "\n—— " + citationLabel(row);
  }
  function citationsMarkdown(rows, options = {}) {
    const list = rows || [];
    const lines = ["# " + (options.title || "引用清单"), ""];
    lines.push("共 " + list.length + " 条" + (options.stamp ? " · " + options.stamp : ""));
    lines.push("");
    list.forEach((row, index) => {
      lines.push(index + 1 + ". " + citationLabel(row));
      lines.push("");
      for (const line of String(row.text).split("\n")) lines.push("> " + line);
      lines.push("");
    });
    return lines.join("\n").replace(/\n+$/, "\n");
  }
  function citationsCsv(rows) {
    const head = [
      "序号",
      "文档名",
      "版本号",
      "版本日期",
      "起始行",
      "结束行",
      "原文摘录",
    ];
    const cell = (value) => {
      const text = String(value ?? "");
      return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    };
    const lines = [head.map(cell).join(",")];
    (rows || []).forEach((row, index) =>
      lines.push(
        [
          index + 1,
          row.docName,
          row.version,
          row.versionDate,
          row.start,
          row.end,
          row.text,
        ]
          .map(cell)
          .join(","),
      ),
    );
    return "\uFEFF" + lines.join("\r\n");
  }

  // ---------- 本机资料包 ----------
  const PACK_FORMAT = "pandao-knowledge-v2";
  function packLibrary(state) {
    const payload = {
      format: PACK_FORMAT,
      version: 2,
      savedAt: String((state && state.savedAt) || ""),
      documents: ((state && state.library) || []).map((doc) => ({
        id: doc.id,
        name: doc.name,
        versions: (doc.versions || []).map((v) => ({
          version: v.version,
          label: v.label,
          date: v.date,
          text: v.text,
          digest: v.digest,
        })),
      })),
      query: String((state && state.query) || ""),
      expanded: ((state && state.expanded) || []).map((key) => String(key)),
      citations: ((state && state.citations) || []).map((row) => ({
        docId: row.docId || "",
        versionId: row.versionId || "",
        docName: row.docName,
        version: row.version,
        versionDate: row.versionDate,
        start: row.start,
        end: row.end,
        text: row.text,
      })),
    };
    return JSON.stringify(payload, null, 2);
  }
  function parsePack(text) {
    let data;
    try {
      data = JSON.parse(String(text));
    } catch (error) {
      throw Error("资料包不是有效JSON，请选择本工具导出的资料包");
    }
    if (!data || typeof data !== "object" || !Array.isArray(data.documents))
      throw Error("资料包格式无效");
    if (data.format !== PACK_FORMAT && data.format !== "pandao-knowledge-v1")
      throw Error("资料包格式无效");
    if (data.documents.length > 100) throw Error("资料库最多100个文件");
    const names = new Set();
    let total = 0;
    const entries = data.documents.map((doc) => {
      if (!doc || typeof doc.name !== "string" || !doc.name.trim())
        throw Error("资料包格式无效");
      if (names.has(doc.name)) throw Error("资料包含重复文件名");
      names.add(doc.name);
      const versions = Array.isArray(doc.versions)
        ? doc.versions
        : [{ date: data.savedAt || "", text: doc.text }];
      if (!versions.length) throw Error("资料包格式无效");
      for (const version of versions) {
        if (!version || typeof version.text !== "string")
          throw Error("资料包格式无效");
        total += version.text.length;
      }
      return { id: doc.id, name: doc.name, versions };
    });
    if (total > 5 * 1024 * 1024) throw Error("资料总量超过5 MB");
    const library = makeLibrary(entries);
    const citations = [];
    for (const row of Array.isArray(data.citations) ? data.citations : []) {
      if (!row || typeof row.docName !== "string" || typeof row.text !== "string")
        continue;
      citations.push({
        docId: String(row.docId || ""),
        versionId: String(row.versionId || ""),
        docName: row.docName,
        version: String(row.version || ""),
        versionDate: String(row.versionDate || ""),
        start: row.start,
        end: row.end,
        text: row.text,
      });
    }
    return {
      format: data.format,
      library,
      query: typeof data.query === "string" ? data.query : "",
      expanded: (Array.isArray(data.expanded) ? data.expanded : [])
        .filter((key) => typeof key === "string")
        .map((key) => key),
      citations,
    };
  }
  return {
    num,
    round,
    profit,
    quote,
    inventory,
    inventoryAnalysis,
    riskRank,
    sortByRisk,
    formatPurchaseOrder,
    normalize,
    parseAmount,
    detectAmountHeader,
    reconcile,
    reconcileSummary,
    isException,
    exceptionResults,
    exportRows,
    cleanRows,
    dateString,
    dateIn,
    tasks,
    tokenize,
    chunks,
    search,
    searchSummary,
    formatCitation,
    normalizeText,
    contentDigest,
    splitLines,
    diffLines,
    changeSpan,
    cloneLibrary,
    makeLibrary,
    flattenLibrary,
    ingestLibrary,
    versionPairs,
    versionChanges,
    libraryStats,
    timeline,
    citationRow,
    citationKey,
    citationLabel,
    formatCitationV2,
    citationsMarkdown,
    citationsCsv,
    packLibrary,
    parsePack,
  };
});
