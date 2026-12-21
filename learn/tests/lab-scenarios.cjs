// Run with node tests/lab-scenarios.cjs. Exercises the actual event handlers.
// This control stub covers task logic only. Browser tests still need to check
// layout, focus movement and the enclosing dialogue's recheck policy.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class Control {
  constructor(tag) {
    Object.assign(this, { tag, children: [], dataset: {}, style: {}, value: "", checked: false });
  }
  replaceChildren(...items) { this.children = []; this.append(...items); }
  append(...items) {
    for (const item of items) {
      if (item instanceof Control) item.parent = this;
      this.children.push(item);
    }
  }
  add(option) { this.append(option); }
  remove() { this.parent.children = this.parent.children.filter(c => c !== this); }
  findAll(tag) {
    return this.children.flatMap(c => c instanceof Control
      ? [...(c.tag === tag ? [c] : []), ...c.findAll(tag)] : []);
  }
  querySelector(selector) {
    assert.equal(selector, ".bqp-body");
    assert.match(this.innerHTML, /class="bqp-body"/);
    const body = new Control("div");
    this.append(body);
    return body;
  }
  get lastElementChild() { return this.children.at(-1); }
  setAttribute(name, value) { this[name] = value; }
  getAttribute(name) { return this[name]; }
  addEventListener(name, callback) { this["on" + name] = callback; }
  focus() {}
  select() { this.selected = true; }
  check(value = true) { this.checked = value; this.onchange(); }
  choose(value) {
    assert.ok(this.children.some(o => o.value === value), "Missing choice " + value);
    this.value = value;
    this.onchange?.();
  }
}

const ctx = vm.createContext({
  window: {},
  document: { createElement: tag => new Control(tag) },
  Option: class { constructor(label, value) { this.value = value; } },
});
for (const file of ["practical-lab.js", "portal-lab.js"])
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), ctx, { filename: file });
const tasks = [...ctx.window.practicalTasks, ...ctx.window.portalTasks];
assert.equal(new Set(tasks.map(t => t.id)).size, 10);

let passes = 0, failures = 0;
function exercise(task, variant) {
  const host = new Control("div"), responses = [];
  const label = task.id + " example " + variant;
  for (const field of ["title", "goal", "hint", "demo"]) assert.ok(task[field]?.trim(), label);
  task.render(host, variant, (ok, feedback) => {
    assert.ok(feedback.trim(), label);
    responses.push(ok);
  });
  const inputs = host.findAll("input"), selects = host.findAll("select");
  const buttons = () => host.findAll("button");
  const submit = () => buttons().at(-1).onclick();
  function result(expected, action = submit) {
    action();
    assert.deepEqual(responses.splice(0), [expected], label);
    if (expected) passes++;
    else failures++;
  }
  // Once the rest of a task is correct, change one choice at a time.
  function choices(...answers) {
    assert.equal(selects.length, answers.length, label);
    selects.forEach((field, i) => field.choose(answers[i]));
    selects.forEach((field, i) => {
      for (const option of field.children) {
        if (option.value === answers[i]) continue;
        field.choose(option.value);
        result(false);
      }
      field.choose(answers[i]);
    });
  }

  if (task.id === "portal-brief" || task.id === "portal-file") {
    const target = task.id === "portal-brief"
      ? ["Science · Water survey", "Humanities · Local history", "Mathematics · Class poll"]
      : ["Download River report.docx", "Download Town hall.png", "Download Vote counts.xlsx"];
    buttons()[0].onclick();
    assert.equal(buttons().length, 3);
    for (const btn of buttons()) if (btn.textContent !== target[variant]) result(false, btn.onclick);
    result(true, buttons().find(btn => btn.textContent === target[variant]).onclick);
    return;
  }
  result(false);
  switch (task.id) {
    case "edit-shortcuts": {
      const heading = inputs[0];
      function ctrl(key) {
        let prevented = false;
        heading.onkeydown({ key, ctrlKey: true, preventDefault() { prevented = true; } });
        assert.ok(prevented, "Simulation must intercept Ctrl+" + key);
      }
      if (variant === 0) buttons()[0].onclick();
      else ctrl("a");
      assert.ok(heading.selected);
      result(false);
      heading.value = ["Science club meeting", "Drama rehearsal moved", "Sports carnival results"][variant];
      result(true, variant === 0 ? submit : () => ctrl("s"));
      return;
    }
    case "snip": {
      const cells = buttons();
      selects[0].choose("Rectangle");
      cells[0].onclick();
      cells[5].onclick();
      result(false); // Includes a private identifier.
      const offset = variant === 1 ? 2 : 0;
      if (variant === 2) {
        cells[offset].onmousedown({ button: 0 });
        cells[offset + 3].onmouseup({ button: 0 });
      } else {
        cells[offset].onclick();
        cells[offset + 3].onclick();
      }
      choices("Rectangle");
      break;
    }
    case "print-pdf":
      choices(["Habitat.docx", "Rainfall.xlsx", "Robotics.pptx"][variant],
        "Microsoft Print to PDF", ["2", "3", "1"][variant]);
      break;
    case "access":
      choices(["150%", "125%", "175%"][variant], variant === 1 ? "Light" : "Dark");
      break;
    case "focus":
      inputs[0].check();
      inputs[2].check();
      choices(["20", "15", "25"][variant]);
      for (const input of inputs) {
        input.check(!input.checked);
        result(false);
        input.check(!input.checked);
      }
      break;
    case "source-check": {
      const wording = ["Students added a dozen native shrubs in May.", "June borrowing totalled forty books.",
        "On Monday, eight students arrived by bike."][variant];
      const correct = inputs.find(c => c.parent.children.includes(wording));
      correct.check();
      choices(["Garden club · Garden diary", "Library team · Library report",
        "Student council · Travel survey"][variant], "Use my own drawing");
      for (const input of inputs) {
        if (input === correct) continue;
        input.check();
        result(false);
      }
      correct.check();
      break;
    }
    case "portal-calendar":
      choices(["Add axis labels", "Add a photo credit", "Add the vote total"][variant],
        ["Thursday 14 May · 2 pm", "Tuesday 19 May · 11 am", "Friday 22 May · 3 pm"][variant]);
      break;
    case "portal-safety":
      choices("Reject and report", "Only intended recipients", "Screenshots can remain", "Pause while studying");
      break;
    default: assert.fail("Missing scenario " + label);
  }
  result(true);
}

for (const task of tasks) for (let v = 0; v < 3; v++) exercise(task, v);
assert.equal(passes, 30);
console.log(passes + " practice variants passed and " + failures + " incorrect attempts rejected.");
