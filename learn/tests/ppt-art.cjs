// No browser, Microsoft account or image files are needed.
const assert = require("node:assert/strict");
const art = require("../ppt-art.js");
global.window = global;
require("../excel-engine.js");
require("../excel-tasks.js");
require("../ppt-source.js");
require("../ppt-tasks.js");

function check(svg, width=960, height=540) {
  assert.ok(svg.startsWith("<svg ") && svg.endsWith("</svg>"));
  assert.ok(svg.includes(`viewBox="0 0 ${width} ${height}"`));
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<foreignObject|\sid=|\shref=|\sonload=/);
}
const contents = svg => Array.from(svg.matchAll(/<text [^>]*>([^<]*)<\/text>/g),m=>m[1]);
const gallery = ["lunch","sport","coding","music","drama"];
assert.equal(new Set(gallery.map(art.picture)).size, gallery.length);
for (const key of gallery) {
  check(art.picture(key),480,360);
  for (const [crop, box] of [["original","0 0 480 360"],["wide","0 45 480 270"],["square","60 0 360 360"]]) {
    const slide = {layout:"action",title:"Our recommendation",image:{key,crop,alt:"A & B",size:50}};
    const svg = art.render(slide);
    check(svg);
    assert.ok(svg.includes(`viewBox="${box}"`));
    assert.ok(svg.includes('aria-label="A &amp; B"'));
    assert.ok(contents(svg).includes("recommendation"));
  }
}
for (const alt of [false,true]) {
  const [current, prior] = PptSource.sample(alt);
  for(let i=0;i<15;i++) {
    const deck = PptTasks.start(i,alt,current);
    const before = JSON.stringify(deck);
    for(const slide of deck.slides) check(art.render(slide,deck));
    assert.equal(JSON.stringify(deck),before);
  }
  for (const type of ["column","bar"]) {
    const chartSVG = chart=>art.render({layout:"evidence",title:"Club choices",chart:{...chart,type}});
    const oldSVG = chartSVG(prior), newSVG = chartSVG(current);
    check(newSVG);
    assert.notEqual(oldSVG,newSVG);
    const shown = contents(newSVG);
    for(const [i,label] of current.labels.entries()){
      const labelPosition=shown.indexOf(label);
      assert.ok(labelPosition >= 0);
      assert.equal(shown[labelPosition+(type==="bar"?1:-1)],String(current.values[i]));
    }
    assert.ok(shown.includes("0"),"The chart has a zero baseline.");
  }
}
const slide = {layout:"title",title:"Q".repeat(48),text:"W".repeat(170),link:{label:"Vote comparison",target:1}};
for(const layout of ["title","action","evidence"]) {
  const svg=art.render({...slide,layout},{theme:"plum",size:32});
  check(svg);
  const lines=contents(svg).join("");
  assert.ok(lines.includes(slide.title) && lines.includes(slide.text) && lines.includes(slide.link.label));
}
assert.notEqual(art.render(slide,{theme:"mist"}),art.render(slide,{theme:"ocean"}));
const input = '"><script>alert(1)</script><img src=x>';
const shapes = ["Ask","Vote","Launch"].map((label,i)=>PptTasks.box(i,label));
const diagram = art.render({layout:"diagram",title:input,shapes});
check(diagram);
assert.match(diagram,/&lt;script&gt;/);
for(const shape of shapes) assert.ok(contents(diagram).includes(shape.text));
check(art.render({layout:"action",title:input,text:input,image:{key:"__proto__",alt:input,size:input}}));
check(art.render({layout:"evidence",chart:{type:"bar",labels:[input],values:[6],title:input}}));
console.log("Passed 30 deck checkpoints, source updates, chart labels, five illustrations, crops, text wrapping, diagram and escaping.");
