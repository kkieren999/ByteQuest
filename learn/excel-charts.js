// Charts retain cell references. The preview, inserted chart and accessible
// source table are redrawn from the same calculated values after every edit.
(() => {
  const types = {
    column: "Column", bar: "Bar", pie: "Pie", scatter: "Scatter",
  };
  const colours = ["#117454", "#3164ac", "#ea9828", "#815ac4", "#c0426b", "#188496"];
  const number = new Intl.NumberFormat("en-AU", { maximumSignificantDigits: 5 });
  const format = n => Math.abs(n) >= 100000 || (n && Math.abs(n) < .001)
    ? n.toExponential(1) : number.format(n);
  const safe = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const clip = (s,n) => String(s).length > n ? String(s).slice(0, n-1) + "…" : s;
  const text = (x,y,label,anchor="middle",weight=400) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="${weight}">${safe(label)}</text>`;
  const line = (x,y,u,v,stroke="#dce2e8") =>
    `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${stroke}"/>`;

  // Select whole rows from one column or a single row across several columns.
  function range(input, pair=false) {
    const s = String(input).replace(/[\s$]/g, "").toUpperCase().replace(/^=/, "");
    const m = /^([A-H])([1-9]|1\d|2[0-4]):([A-H])([1-9]|1\d|2[0-4])$/.exec(s);
    if (!m || (!pair && m[1] !== m[3] && m[2] !== m[4])) return null;
    const a = m[1] < m[3] ? m[1] : m[3], b = m[1] < m[3] ? m[3] : m[1];
    const first = Math.min(+m[2],+m[4]), last = Math.max(+m[2],+m[4]);
    if (a === b && first === last) return null;
    return {a,b,first,last,ref: a + first + ":" + b + last};
  }

  function read(book, chart) {
    if (!Object.hasOwn(types, chart.type)) return "Choose a chart type.";
    const x = range(chart.labels), y = range(chart.values);
    if (!x || !y) return "Choose two ranges, each with at least two cells in one row or column. Leave out headings and totals.";
    if (x.ref === y.ref) return "Choose a different range for each field.";
    chart.labels = x.ref;
    chart.values = y.ref;
    if (ExcelEngine.refs(x.ref).length !== ExcelEngine.refs(y.ref).length)
      return "Both ranges need the same number of cells.";
    const {labels,values} = ExcelEngine.chartData({...book, chart});
    if (!labels.length) return "Clear the filter to show the rows in your chart.";
    if (labels.some(v => String(v).trim() === "" || String(v).startsWith("#")))
      return "Check your first range for empty cells or errors.";
    if (values.some(v => !Number.isFinite(v)))
      return "Select numbers only for the values. Check for headings, blank cells or formula errors.";
    if (chart.type === "scatter" && labels.some(v => !Number.isFinite(v)))
      return "A scatter chart needs pairs of numbers. Choose numbers for both axes.";
    if ((chart.type === "scatter" ? [...values, ...labels] : values)
        .some(v => Math.abs(v) > 1e100 || (v !== 0 && Math.abs(v) < 1e-100)))
      return "These numbers are outside the chart scale. Check the units and formulas.";
    if (chart.type === "pie" && (values.some(v => v < 0) || !values.some(v => v > 0)))
      return "Use positive values for a pie chart. Each slice represents part of a whole.";
    return {labels,values};
  }

  // Start at zero so that the relative lengths of the bars remain meaningful.
  function scale(values, start, end) {
    const lo = Math.min(0,...values), hi = Math.max(0,...values);
    const target = hi/4 - lo/4 || 1, factor = 10 ** Math.floor(Math.log10(target)) || target;
    const step = [1,2,2.5,5,10].find(n => n * factor >= target) * factor;
    const first = Math.floor(lo / step), count = Math.ceil(hi / step) - first || 4;
    const point = v => start + (end-start) * (v/step - first) / count;
    const ticks = Array.from({length: count+1}, (_,i) => (i+first) * step);
    return {point, ticks};
  }

  function columns({labels,values}, scatter) {
    const y = scale(values,144,15), x = scatter && scale(labels,48,264);
    const w = 224/values.length, base = y.point(0);
    let svg = y.ticks.map(v => line(43,y.point(v),270,y.point(v),v === 0 ? "#8c9aab" : undefined)
      + text(38,y.point(v)+3,format(v),"end")).join("");
    if (scatter) {
      svg += x.ticks.map(v => text(x.point(v),161,format(v))).join("");
      svg += line(x.point(0),15,x.point(0),144,"#8c9aab");
    }
    values.forEach((v,i) => {
      const cx = scatter ? x.point(labels[i]) : 44 + (i+.5)*w, cy = y.point(v);
      svg += `<g><title>${safe(labels[i])} · ${safe(v)}</title>`;
      if (scatter) {
        svg += `<circle cx="${cx}" cy="${cy}" r="4.6" stroke="white" fill="#1569ad"/>`;
      } else {
        const bw = Math.min(55,w*.62);
        svg += `<rect x="${cx-bw/2}" width="${bw}" y="${Math.min(cy,base)}" height="${Math.abs(base-cy)}" fill="${colours[0]}"/>`;
        if (values.length <= 8) svg += text(cx,cy+(v<0 ? 11 : -4),format(v),"middle",600);
        if (values.length <= 10 || i % Math.ceil(values.length/10) === 0)
          svg += text(cx,167,values.length > 8 ? i+1 : clip(labels[i], Math.floor(w/5.5)));
      }
      svg += "</g>";
    });
    return svg;
  }

  function bars({labels,values}) {
    const x = scale(values,88,243), base = x.point(0), h = 146/values.length;
    let svg = x.ticks.map(v => line(x.point(v),5,x.point(v),151,v === 0 ? "#8c9aab" : undefined)
      + text(x.point(v),167,format(v))).join("");
    values.forEach((v,i) => {
      const cx = x.point(v), cy = 5 + (i+.5)*h;
      svg += `<g><title>${safe(labels[i])} · ${safe(v)}</title>
        <rect x="${Math.min(cx,base)}" width="${Math.abs(base-cx)}" y="${cy-h*.30}" height="${h*.60}" fill="${colours[0]}"/>`;
      if (values.length <= 11) {
        svg += text(55,cy+3,clip(labels[i],10),"end");
        svg += text(cx + (v<0 ? -4 : 4),cy+3,format(v),v<0 ? "end" : "start",600);
      } else if (!(i % 3)) svg += text(55,cy+3,i+1,"end");
      svg += "</g>";
    });
    return svg;
  }

  function pie({labels,values}) {
    const total = values.reduce((a,b) => a+b,0);
    const point = a => (68 + 63*Math.sin(a)) + " " + (87 - 63*Math.cos(a));
    let a = 0, svg = "";
    values.forEach((v,i) => {
      const portion = v/total, b = a + Math.PI*2*portion;
      const colour = colours[i%colours.length];
      svg += `<g fill="${colour}" stroke="white"><title>${safe(labels[i])} · ${safe(v)}</title>`;
      if (portion === 1) svg += '<circle cx="68" cy="87" r="63"/>';
      else if (v) svg += `<path d="M68 87 L${point(a)} A63 63 0 ${portion > .5 ? 1 : 0} 1 ${point(b)} Z"/>`;
      svg += "</g>";
      if (i<8) {
        const y = 90 + 18*(i-(Math.min(values.length,8)-1)/2);
        svg += `<rect x="145" y="${y-8}" width="9" height="9" rx="2" fill="${colour}"/>`;
        svg += text(160,y,clip(labels[i],12),"start") + text(273,y,Math.round(1000*portion)/10+"%","end",600);
      }
      a = b;
    });
    if (values.length > 8) svg += text(210,169,"+" + (values.length-8) + " more in chart data");
    return svg;
  }

  function draw(plot, data, chart) {
    const {labels, values} = data;
    const summary = labels.map((label,i) => label + " · " + values[i]).join(", ");
    const svg = chart.type === "pie" ? pie(data) : chart.type === "bar" ? bars(data)
      : columns(data,chart.type === "scatter");
    plot.innerHTML = `<div class="xc-heading">${safe(chart.title || "Chart title")}</div>
      <svg viewBox="0 0 280 178" role="img" aria-label="${safe(types[chart.type] + " chart. " + summary)}">${svg}</svg>`;
  }

  let current;
  function render(host, book, { editing, selection, onApply, onCancel, onEdit, onClose }) {
    const prior = book.chart;
    const label = editing ? (prior ? "Edit chart" : "Insert chart") : (types[prior?.type] || "") + " chart";
    host.innerHTML = `<div class="xc-panel">
      <div class="xc-head"><strong>${label}</strong>
        <button type="button" id="xc-close" aria-label="${editing ? "Cancel chart" : "Hide chart"}">×</button>
      </div>
      <div class="xc-plot"></div>
      <div class="xc-note" role="status"></div>
    </div>`;
    const get = s => host.querySelector(s);
    const panel = get(".xc-panel"), plot = get(".xc-plot"), note = get(".xc-note");
    get("#xc-close").onclick = editing ? onCancel : onClose;
    if (!editing) {
      panel.insertAdjacentHTML("beforeend", `
        <details class="xc-data"><summary>Chart data</summary><table></table></details>
        <button id="xc-edit" type="button">Edit chart</button>`);
      get("#xc-edit").onclick = onEdit;
      function update() {
        const chart = {...book.chart};
        const data = read(book,chart);
        if (typeof data === "string") {
          plot.replaceChildren();
          get(".xc-data").hidden = true;
          note.textContent = data;
          return;
        }
        draw(plot,data,chart);
        note.textContent = "";
        get(".xc-data").hidden = false;
        get("table").innerHTML = `<thead><tr><th>${chart.labels}</th><th>${chart.values}</th></tr></thead>
          <tbody>${data.labels.map((v,i) => `<tr><td>${safe(v)}</td><td>${safe(data.values[i])}</td></tr>`).join("")}</tbody>`;
      }
      current = {panel, update};
      update();
      return;
    }

    const field = id => `<div class="xc-range">
      <label for="xc-${id}"></label>
      <input id="xc-${id}" spellcheck="false" autocomplete="off" maxlength="18" placeholder="e.g. ${id === "labels" ? "A2:A5" : "C2:C5"}">
      <button type="button" id="xc-use-${id}">Use selection</button>
    </div>`;
    plot.insertAdjacentHTML("beforebegin", `<form novalidate>
      <label for="xc-type">Chart type</label>
      <select id="xc-type">${Object.entries(types).map(([v,t])=>`<option value="${v}">${t}</option>`).join("")}</select>
      ${field("labels")}${field("values")}
      <label for="xc-title">Chart title</label>
      <input id="xc-title" spellcheck="true" maxlength="70" autocomplete="off" placeholder="What does the chart show?">
      <div class="xc-actions">
        <button type="button" id="xc-cancel">Cancel</button>
        <button type="submit" id="xc-apply">${prior ? "Update chart" : "Insert chart"}</button>
      </div>
    </form>`);
    const type = get("#xc-type"), labels = get("#xc-labels"), values = get("#xc-values"), title = get("#xc-title");
    const chosen = range(selection || "", true);
    if (prior) {
      type.value = prior.type;
      labels.value = prior.labels;
      values.value = prior.values;
      title.value = prior.title;
    } else if (chosen) {
      const {a,b,first,last} = chosen;
      labels.value = a === b || first === last ? chosen.ref : a + first + ":" + a + last;
      if (a !== b && first !== last) values.value = b + first + ":" + b + last;
    }
    function update(submitting=false) {
      const scatter = type.value === "scatter";
      get('[for="xc-labels"]').textContent = scatter ? "X values" : "Labels";
      get('[for="xc-values"]').textContent = scatter ? "Y values" : "Values";
      const chart = { type:type.value, labels:labels.value, values:values.value, title:title.value.trim() };
      const data = read(book,chart);
      const valid = typeof data !== "string";
      if (valid) draw(plot,data,chart);
      else plot.replaceChildren();
      note.textContent = !valid ? data : !chart.title && submitting ? "Give your chart a title." : "";
      if (submitting && valid && chart.title) onApply(chart);
      else if (submitting) note.scrollIntoView({block:"nearest"});
    }
    get("#xc-cancel").onclick = onCancel;
    get("form").oninput = () => update();
    get("form").onsubmit = e => { e.preventDefault(); update(true); };
    function select(s) {
      selection = s;
      for (const field of ["labels", "values"]) {
        const use = get("#xc-use-" + field);
        use.title = "Use " + s + " for " + field;
        use.setAttribute("aria-label", use.title);
      }
    }
    for (const input of [labels,values]) {
      get("#xc-use-" + input.id.slice(3)).onclick = () => {
        const picked = range(selection || "");
        if (!picked) {
          note.textContent = "Select two or more cells in a single row or column, then choose Use selection.";
          return;
        }
        input.value = picked.ref;
        update();
      };
    }
    current = {panel,select,update};
    select(selection || "selection");
    update();
    type.focus({preventScroll:true});
  }

  window.ExcelCharts = {
    render,
    select(range) { if (current?.panel.isConnected) current.select?.(range); },
    refresh() { if (current?.panel.isConnected) current.update(); },
  };
})();
