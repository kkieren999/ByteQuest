// Excel practice grid. All durable changes pass through the studio's edit and
// command callbacks so direct edits, paste and ribbon actions share one history.
(() => {
  const columns = [..."ABCDEFGH"];
  const rows = 24;
  const address = ({ x, y }) => columns[x] + y;
  const point = ref => ({ x: columns.indexOf(ref[0]), y: Number(ref.slice(1)) });
  const between = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  const plain = new Intl.NumberFormat("en-AU", { useGrouping: false, maximumFractionDigits: 8 });
  const number = new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const currency = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", currencyDisplay: "narrowSymbol" });
  const percent = new Intl.NumberFormat("en-AU", { style: "percent", maximumFractionDigits: 2 });
  let serial = 0;

  function range(a, b) {
    const first = { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y) };
    const last = { x: Math.max(a.x, b.x), y: Math.max(a.y, b.y) };
    return { first, last, name: address(first) + (address(first) === address(last) ? "" : ":" + address(last)) };
  }
  function parse(text) {
    const refs = String(text).trim().toUpperCase().split(":");
    if (refs.length > 2 || refs.some(s => !/^[A-H]([1-9]|1\d|2[0-4])$/.test(s))) return null;
    return range(point(refs[0]), point(refs.at(-1)));
  }
  function display(value, format) {
    if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
    if (typeof value !== "number") return String(value ?? "");
    const formatter = { number, currency, percent }[format];
    return (formatter instanceof Intl.NumberFormat ? formatter : plain).format(value);
  }

  function mount(host, { book, selection, onSelect = () => {}, onEdit = () => {}, onCommand = () => {}, readOnly = false }) {
    const engine = window.ExcelEngine;
    const id = "xg-" + (++serial) + "-";
    const initial = parse(selection) || parse("A1");
    let anchor = initial.first, cursor = initial.last, selected = initial.name;
    let editor, drag, copied, handle, alive = true;
    const raw = ref => String(book.cells[ref] ?? "");
    const error = detail => onCommand("error", detail);
    const focus = () => table.focus({ preventScroll: true });
    const lifetime = new AbortController();
    const listen = (el, event, fn) => el.addEventListener(event, fn, { signal: lifetime.signal });
    host.classList.add("xg-host");
    // Only fixed grid coordinates go into markup. Cell values are always text.
    host.innerHTML = `
      <div class="xg-fx">
        <input class="xg-name" aria-label="Name box" title="Type a cell or range and press Enter" spellcheck="false" autocomplete="off" maxlength="12">
        <div class="xg-confirm">
          <button type="button" data-xg-action="cancel" aria-label="Cancel edit" title="Cancel (Esc)" disabled>×</button>
          <button type="button" data-xg-action="accept" aria-label="Accept edit" title="Accept (Enter)" disabled>✓</button>
          <i aria-hidden="true">ƒx</i>
        </div>
        <input class="xg-formula" aria-label="Formula bar" spellcheck="false" autocomplete="off">
      </div>
      <div class="xg-view" tabindex="-1">
        <table class="xg-table" role="grid" aria-label="Worksheet" aria-multiselectable="true"
          aria-readonly="${readOnly}" tabindex="0" aria-describedby="${id}usage">
          <colgroup><col style="width:40px">${columns.map(() => "<col>").join("")}</colgroup>
          <thead><tr>
            <th class="xg-all" aria-label="Select all" title="Select all"></th>
            ${columns.map(c => `<th scope="col" data-column="${c}">${c}<span class="xg-edge" title="Double-click to fit column ${c}"></span></th>`).join("")}
          </tr></thead>
          <tbody>${Array.from({ length: rows }, (_, i) => `
            <tr><th scope="row" data-row="${i+1}">${i+1}</th>
            ${columns.map(c => `<td id="${id+c+(i+1)}" role="gridcell" data-cell="${c+(i+1)}"><span></span></td>`).join("")}
            </tr>`).join("")}</tbody>
        </table>
      </div>
      <div class="xg-sr" id="${id}usage">Use the arrow keys to move. Hold Shift to select a range. Type to replace or press F2 to edit. Enter accepts changes. Tab leaves the grid when you are not editing.</div>`;
    const viewport = host.querySelector(".xg-view");
    const table = host.querySelector(".xg-table");
    const name = host.querySelector(".xg-name");
    const formula = host.querySelector(".xg-formula");
    const actions = host.querySelectorAll("[data-xg-action]");
    const header = table.rows[0];
    const cells = Object.fromEntries([...table.querySelectorAll("td")].map(td => [td.dataset.cell, td]));
    const cols = table.querySelectorAll("col");
    formula.readOnly = readOnly;

    function reveal(ref) {
      const cell = cells[ref];
      if (!cell.offsetHeight) return;
      const view = viewport.getBoundingClientRect(), rect = cell.getBoundingClientRect();
      const left = view.left + header.cells[0].offsetWidth, top = view.top + header.offsetHeight;
      const right = view.left + viewport.clientWidth, bottom = view.top + viewport.clientHeight;
      if (rect.left < left) viewport.scrollLeft -= left - rect.left;
      else if (rect.right > right) viewport.scrollLeft += rect.right - right;
      if (rect.top < top) viewport.scrollTop -= top - rect.top;
      else if (rect.bottom > bottom) viewport.scrollTop += rect.bottom - bottom;
    }

    function paint() {
      const { first, last, name: ref } = range(anchor, cursor);
      selected = name.value = ref;
      table.setAttribute("aria-activedescendant", cells[address(anchor)].id);
      if (!editor) formula.value = raw(address(anchor));
      for (let x = 0; x < columns.length; x++)
        header.cells[x+1].classList.toggle("xg-headed", x >= first.x && x <= last.x);
      const visible = [...table.rows].slice(first.y, last.y+1).filter(tr => !tr.hidden);
      for (let y = 1; y <= rows; y++) {
        const tr = table.rows[y];
        const within = y >= first.y && y <= last.y;
        tr.cells[0].classList.toggle("xg-headed", within);
        for (let x = 0; x < columns.length; x++) {
          const td = tr.cells[x+1], active = x === anchor.x && y === anchor.y;
          const chosen = within && x >= first.x && x <= last.x;
          td.setAttribute("aria-selected", String(chosen));
          td.classList.toggle("xg-current", active);
          td.classList.toggle("xg-top", chosen && tr === visible[0]);
          td.classList.toggle("xg-bottom", chosen && tr === visible.at(-1));
          td.classList.toggle("xg-left", chosen && x === first.x);
          td.classList.toggle("xg-right", chosen && x === last.x);
        }
      }
      handle?.remove();
      if (!readOnly && visible.length && !editor) {
        handle ??= document.createElement("span");
        handle.className = "xg-handle";
        handle.title = "Drag to fill";
        visible.at(-1).cells[last.x+1].append(handle);
      }
    }

    function choose(a, b = a, scroll = true) {
      anchor = a;
      cursor = b;
      paint();
      if (scroll) reveal(address(b));
      onSelect(selected);
    }

    function select(text) {
      const target = parse(text);
      if (!target) {
        error("Enter a cell or range between A1 and H24. Try B4 or A2:C6.");
        return false;
      }
      if (!commit()) return false;
      choose(target.first, target.last, false);
      reveal(address(target.first));
      return true;
    }

    function refresh() {
      if (!alive) return;
      let total = 40;
      columns.forEach((c, x) => {
        const width = between(Number(book.widths?.[c]) || (x ? 102 : 128), 40, 380);
        total += width;
        cols[x+1].style.width = width + "px";
      });
      table.style.width = total + "px";
      table.setAttribute("aria-label", book.sheetName || "Worksheet");
      const highlighted = new Set(book.conditional ? engine.refs(book.conditional.range) : []);
      const validated = new Set(book.validation ? engine.refs(book.validation.range) : []);
      for (let y = 1; y <= rows; y++) table.rows[y].hidden = engine.hidden(book, y);
      for (const [ref, td] of Object.entries(cells)) {
        const val = engine.value(book, ref), style = book.formats?.[ref] || {};
        const numeric = typeof val === "number", text = display(val, style.format);
        const warning = typeof val === "string" && val.startsWith("#") ? engine.explain(val) : "";
        td.firstElementChild.textContent = text;
        td.title = warning || text;
        td.setAttribute("aria-label", [ref, text || "blank", warning].filter(Boolean).join(", "));
        td.classList.toggle("xg-numeric", numeric);
        td.classList.toggle("xg-bold", !!style.bold);
        td.classList.toggle("xg-highlight", highlighted.has(ref) && numeric && val >= book.conditional.threshold);
        td.classList.toggle("xg-error", !!warning);
        let list = td.querySelector("select");
        if (!validated.has(ref)) { list?.remove(); continue; }
        if (!list) {
          list = document.createElement("select");
          list.setAttribute("aria-label", "Choose a value for " + ref);
          list.disabled = readOnly;
          td.append(list);
        }
        const options = book.validation.options.map(String);
        const current = raw(ref).trim();
        const matched = options.find(item => item.toLowerCase() === current.toLowerCase());
        // A newly applied rule can surround existing content outside the list.
        // Keep that value visible until the learner replaces it.
        if (current && !matched) options.unshift(current);
        list.replaceChildren(new Option("Choose…", ""), ...options.map(v => new Option(v, v)));
        list.value = matched || current;
      }
      paint();
    }

    function apply(updates) {
      if (readOnly) return false;
      const ok = onEdit(updates) !== false;
      refresh();
      return ok;
    }

    function setEditing(active) {
      actions.forEach(button => { button.disabled = !active; });
      host.classList.toggle("xg-editing", active);
    }
    function commit(cancel = false) {
      if (!editor) return true;
      const ref = address(anchor), field = editor, value = field.value;
      editor = null;
      if (field !== formula) field.remove();
      setEditing(false);
      if (!cancel && raw(ref) !== value) {
        if (!cells[ref].parentElement.hidden) return apply({ [ref]: value });
        error("Clear the filter before editing a hidden row.");
        paint();
        return false;
      }
      paint();
      return true;
    }
    function begin(replacement) {
      if (editor || readOnly) return;
      const ref = address(anchor);
      if (cells[ref].parentElement.hidden) return error("Clear the filter before editing a hidden row.");
      const field = document.createElement("input");
      field.className = "xg-editor";
      field.setAttribute("aria-label", "Edit " + ref);
      field.spellcheck = false;
      field.autocomplete = "off";
      field.value = formula.value = replacement ?? raw(ref);
      editor = field;
      setEditing(true);
      cells[ref].append(field);
      field.focus({ preventScroll: true });
      field.setSelectionRange(field.value.length, field.value.length);
    }
    function move(dx, dy, extend = false) {
      const from = extend ? cursor : anchor;
      let y = from.y + dy;
      if (dy) while (table.rows[y]?.hidden) y += dy;
      if (y < 1 || y > rows) y = from.y;
      const next = { x: between(from.x + dx, 0, columns.length-1), y };
      choose(extend ? anchor : next, next);
    }

    listen(name, "focus", () => name.select());
    listen(name, "blur", () => { name.value = selected; });
    listen(formula, "input", () => {
      if (readOnly) return;
      editor = formula;
      setEditing(true);
    });
    listen(table, "input", e => {
      if (e.target === editor) formula.value = editor.value;
    });
    listen(host, "focusout", e => {
      if (e.target === editor) commit();
    });
    for (const button of actions) {
      listen(button, "pointerdown", e => e.preventDefault());
      listen(button, "click", () => { commit(button.dataset.xgAction === "cancel"); focus(); });
    }
    listen(table, "change", e => {
      if (e.target.matches("select")) {
        const ref = e.target.closest("td").dataset.cell;
        apply({ [ref]: e.target.value });
        focus();
      }
    });
    listen(table, "focusin", e => {
      if (e.target.matches("select")) choose(point(e.target.closest("td").dataset.cell));
    });

    // Pointer capture keeps a drag intact even as the pointer crosses inputs,
    // the fill handle, sticky headers or the edge of a scrolling worksheet.
    listen(table, "pointerdown", e => {
      if (e.button !== 0 || e.target.closest("input,select")) return;
      const cell = e.target.closest("td,th");
      if (!cell) return;
      e.preventDefault();
      // Keep the double-click target on the resize handle. Capturing on
      // its parent would retarget the click to the column header in Chrome.
      if (e.target.closest(".xg-edge")) return;
      const { cell: ref, column, row } = cell.dataset;
      const value = editor?.value || "";
      if (ref && /^\s*=/.test(value) && /[=+\-*/(,:<>]\s*$/.test(value)) {
        // Build a reference by pointing at a cell while entering a formula.
        editor.value = formula.value = value + ref;
        drag = { mode: "reference", start: point(ref), prefix: value };
      } else {
        if (!commit()) return;
        focus();
        if (e.target === handle) {
          drag = { mode: "fill", start: range(anchor, cursor).first, original: selected };
        } else if (ref) {
          const target = point(ref);
          choose(e.shiftKey ? anchor : target, target);
          drag = { mode: "cells", start: anchor };
        } else if (column) {
          const x = columns.indexOf(column);
          choose({x, y:1}, {x, y:rows}, false);
          drag = { mode: "columns", start: anchor };
        } else if (row) {
          choose({x:0, y:+row}, {x:columns.length-1, y:+row}, false);
          drag = { mode: "rows", start: anchor };
        } else choose({x:0, y:1}, {x:columns.length-1, y:rows}, false);
      }
      if (drag && e.isTrusted) cell.setPointerCapture(e.pointerId);
    });
    listen(table, "pointermove", e => {
      if (!drag || !e.buttons) return;
      const over = document.elementFromPoint(e.clientX, e.clientY)?.closest("td,th");
      if (!over || !table.contains(over)) return;
      const end = { x: over.cellIndex - 1, y: over.parentElement.rowIndex };
      if (drag.mode === "columns") end.y = rows;
      if (drag.mode === "rows") end.x = columns.length-1;
      if (end.x < 0 || end.y < 1) return;
      if (drag.mode === "reference" && editor) {
        editor.value = formula.value = drag.prefix + range(drag.start, end).name;
        return;
      }
      if (drag.mode === "fill") {
        if (Math.abs(end.y-drag.start.y) >= Math.abs(end.x-drag.start.x)) end.x = drag.start.x;
        else end.y = drag.start.y;
      }
      if (end.x !== cursor.x || end.y !== cursor.y)
        choose(drag.start, end, drag.mode === "cells" || drag.mode === "fill");
    });
    listen(table, "pointerup", () => {
      if (drag?.mode === "fill" && drag.original !== selected) onCommand("fill", selected);
      drag = null;
    });
    listen(table, "lostpointercapture", () => { drag = null; });
    listen(table, "dblclick", e => {
      if (e.target.closest("input,select")) return;
      const col = e.target.closest("th")?.dataset.column;
      if (!readOnly && col && e.target.closest(".xg-edge")) onCommand("autofit", col);
      else if (e.target.closest("td")) begin();
    });

    listen(host, "keydown", e => {
      if (e.isComposing || e.defaultPrevented) return;
      const ctrl = e.ctrlKey || e.metaKey, key = e.key.toLowerCase();
      function consume() { e.preventDefault(); e.stopPropagation(); }
      if (ctrl && ["s","z"].includes(key) && !e.shiftKey) {
        if (key === "z" && (editor || e.target === name)) return e.stopPropagation();
        consume();
        if (!readOnly && commit()) onCommand(key === "s" ? "save" : "undo");
        return;
      }
      if (e.target === name) {
        if (key === "enter" || key === "escape") {
          consume();
          if (key === "escape" || select(name.value)) focus();
          else name.select();
        }
        return;
      }
      if (e.target === editor || e.target === formula) {
        if (key === "escape") { consume(); commit(true); focus(); }
        if (key === "enter" || (editor && key === "tab")) {
          consume();
          const ok = commit(), delta = e.shiftKey ? -1 : 1;
          if (ok) move(key === "tab" ? delta : 0, key === "enter" ? delta : 0);
          focus();
        }
        return;
      }
      if (e.target !== table) return;
      if (ctrl) {
        if (key === "a") { consume(); select("A1:H24"); }
        if (key === "d" && !readOnly) { consume(); onCommand("fill", selected); }
        return;
      }
      if (e.altKey) {
        const list = cells[address(anchor)].querySelector("select");
        if (list && key === "arrowdown") { consume(); list.focus(); }
        return;
      }
      const delta = { arrowup:[0,-1], arrowdown:[0,1], arrowleft:[-1,0], arrowright:[1,0] }[key];
      if (delta) { consume(); move(...delta, e.shiftKey); }
      else if (key === "enter") { consume(); move(0, e.shiftKey ? -1 : 1); }
      else if (key === "home") { consume(); move(-columns.length, 0, e.shiftKey); }
      else if (!readOnly && (key === "delete" || key === "backspace")) {
        consume();
        apply(Object.fromEntries(engine.refs(selected).filter(ref => !cells[ref].parentElement.hidden).map(ref => [ref, ""])));
      } else if (!readOnly && (key === "f2" || e.key.length === 1)) {
        consume();
        begin(key === "f2" ? undefined : e.key);
      }
    });

    // Some browsers dispatch clipboard events to the document body when a
    // non-editable grid has focus. Do not intercept copying within a text field.
    listen(document, "copy", e => {
      if (document.activeElement !== table || !e.clipboardData) return;
      const { first, last } = range(anchor, cursor);
      const refs = [];
      for (let y = first.y; y <= last.y; y++)
        if (!table.rows[y].hidden) refs.push(columns.slice(first.x, last.x+1).map(c => c+y));
      const text = refs.map(line => line.map(ref => engine.value(book, ref)).join("\t")).join("\n");
      copied = { text, refs, raw: refs.map(line => line.map(raw)) };
      e.preventDefault();
      e.clipboardData.setData("text/plain", text);
      e.clipboardData.setData("application/x-bytequest-range", id);
    });
    listen(document, "paste", e => {
      if (document.activeElement !== table || !e.clipboardData || readOnly) return;
      e.preventDefault();
      const text = e.clipboardData.getData("text/plain").replace(/\r\n?/g, "\n");
      if (!text) return;
      if (text.length > 65536) return error("Try pasting a smaller set of values.");
      const fromGrid = copied?.text === text && e.clipboardData.getData("application/x-bytequest-range") === id;
      const lines = fromGrid ? copied.raw : text.replace(/\n$/, "").split("\n").map(line => line.split("\t"));
      const {first} = range(anchor, cursor), updates = {};
      for (let y = 0; y < lines.length; y++) {
        if (first.y+y > rows || first.x+lines[y].length > columns.length)
          return error("The pasted data would go outside A1:H24. Choose a smaller range.");
        if (table.rows[first.y+y].hidden) return error("Clear the filter before pasting into hidden rows.");
        for (let x = 0; x < lines[y].length; x++) {
          let value = lines[y][x];
          if (fromGrid && value.startsWith("=")) {
            const from = point(copied.refs[y][x]);
            value = engine.shift(value, first.y+y-from.y, first.x+x-from.x);
          }
          updates[columns[first.x+x]+(first.y+y)] = value;
        }
      }
      apply(updates);
    });

    refresh();
    window.requestAnimationFrame?.(() => { if (alive) reveal(address(anchor)); });
    return {
      select, refresh, focus, commit: () => commit(),
      destroy() {
        lifetime.abort();
        alive = false;
        host.classList.remove("xg-host", "xg-editing");
        host.replaceChildren();
      }
    };
  }

  window.ExcelGrid = { mount };
})();
