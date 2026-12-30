const test=require('node:test'); const assert=require('node:assert/strict'); const B=require('../core.js');
const docs=[{name:'售后.md',text:'退货申请审核后处理退款。'},{name:'采购.md',text:'采购需要核对库存。'}];
test("中文检索返回原始出处",()=>{const r=B.search(docs,'退货退款');assert.equal(r[0].name,'售后.md');assert.ok(r[0].text.includes('退款'));assert.ok(r[0].start>=1);});
test("英文检索忽略大小写",()=>{assert.equal(B.search([{name:'a',text:'Inventory management'}],'INVENTORY')[0].name,'a');});
test("韩文单词可以检索",()=>{assert.equal(B.search([{name:'韩文.txt',text:'상품 재고 관리'}],'재고')[0].name,'韩文.txt');});
test("无匹配不编造答案",()=>{assert.equal(B.search(docs,'完全不相关的火星航空技术').length,0);});
test("保留原文标记不执行内容",()=>{assert.ok(B.search([{name:'危险示例',text:'<img onerror=alert(1)>退货退款'}],'退款')[0].text.includes('<img'));});
test("结果数量受限制",()=>{assert.equal(B.search([{name:'a',text:'库存'},{name:'b',text:'库存'}],'库存',1).length,1);});
test("空资料没有结果",()=>{assert.deepEqual(B.search([],'退款'),[]);});
test("空查询被拒绝",()=>{assert.throws(()=>B.search(docs,'  '));});
test("行号与来源一致",()=>{const r=B.chunks([{name:'a',text:'# 标题\n\n退货流程'}]);assert.equal(r[0].start,1);assert.equal(r[0].end,3);});
test("超长单行按段返回并保留行号",()=>{const r=B.chunks([{name:'a',text:'库存'.repeat(2000)}]);assert.ok(r.length>=4);assert.ok(r.every(x=>x.text.length<=1100&&x.start===1&&x.end===1));});

// v1.1.0：韩文助词与英文词形召回
test("韩文助词多词检索",()=>{
  const r=B.search([{name:'kr.txt',text:'반품은 수령 후 7일 이내에 신청합니다.'}],'반품 신청');
  assert.ok(r.length>=1);
  assert.ok(r[0].matched>=2);
  assert.equal(r[0].name,'kr.txt');
});
test("英文复数与词形回退",()=>{
  const r=B.search([{name:'en.txt',text:'Returns are accepted within 7 days after shipping.'}],'return ship');
  assert.ok(r.length>=1);
  assert.ok(r[0].matched>=2);
  assert.equal(r[0].name,'en.txt');
});
test("检索汇总命中文件分布",()=>{
  const files=[{name:'a.txt',text:'退货退款流程'},{name:'b.txt',text:'采购库存'},{name:'c.txt',text:'退货申请'}];
  const results=B.search(files,'退货');
  const summary=B.searchSummary(results,files);
  assert.equal(summary.matchedFiles,2);
  assert.equal(summary.totalFiles,3);
  assert.equal(summary.files.reduce((s,f)=>s+f.count,0),results.length);
  assert.equal(summary.hits,results.length);
  assert.equal(B.searchSummary([],files).matchedFiles,0);
});
test("带出处引用与原文保留",()=>{
  const result={name:'a.txt',start:1,end:3,text:'<img onerror=alert(1)>退货'};
  const cited=B.formatCitation(result,true);
  assert.ok(cited.includes('a.txt'));
  assert.ok(cited.includes('第1至3行'));
  assert.ok(cited.includes('<img'));
  assert.equal(B.formatCitation(result,false),result.text);
  assert.ok(!B.formatCitation(result,false).includes('a.txt'));
});

const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const read=file=>fs.readFileSync(path.join(__dirname,"..",file),"utf8");
test("个人与非商用授权、双语页脚及版本",()=>{
  assert.match(read("LICENSE"),/Personal & Non-Commercial License/);
  assert.ok(read("LICENSE").includes("tianchaodaxing@gmail.com"));
  assert.ok(read("ui.js").includes("个人与非商用免费 · 商用授权联系 "));
  assert.ok(read("ui.js").includes("mailto:tianchaodaxing@gmail.com"));
  assert.ok(read("i18n.js").includes("Free noncommercial use · Licensing"));
  assert.equal(JSON.parse(read("package.json")).version,"1.1.0");
});
test("离线熊猫与本地脚本",()=>{
  const html=read("index.html"),avatar=html.match(/data:image\/png;base64,([^"]+)/)[1];
  assert.equal(crypto.createHash("sha256").update(Buffer.from(avatar,"base64")).digest("hex"),"fd8d593e7527d7b0e12e492ad7e389a3257b41caca16b1ee7453a062fd3971b2");
  assert.doesNotMatch(html+read("app.js")+read("ui.js")+read("style.css"),/(?:src\s*[:=]\s*["']https?:|<link[^>]+href\s*=\s*["']https?:|url\(\s*["']?https?:|@import|fonts\.googleapis|cdn\.)/i);
  assert.match(read("style.css"),/@media print/);
  assert.match(read("style.css"),/#f6f7f9/i);
});
test("界面无演示数据徽标，编辑后来源标签更新",()=>{
  assert.equal(read("ui.js").includes('id: "demo-badge"'),false);
  assert.ok(read("ui.js").includes('id: "source"'));
  assert.ok(read("ui.js").includes("markEdited"));
  assert.ok(read("app.js").includes("isDemo: true"));
});
