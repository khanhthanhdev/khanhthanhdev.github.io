// Interactive figures for the blood donation reflection post.
// Plain DOM and SVG, no framework. Each figure mounts lazily when it nears the viewport.
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const TYPES = ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"];
  const RED = "#d1344a";
  const RED_DARK = "#8f1d2e";

  function h(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    }
    node.append(...children);
    return node;
  }

  function s(tag, props = {}, ...children) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === "text") node.textContent = value;
      else node.setAttribute(key, value);
    }
    node.append(...children);
    return node;
  }

  const parse = (t) => ({ A: t.includes("A"), B: t.includes("B"), Rh: t.endsWith("+") });
  const name = (a, b, rh) => (a && b ? "AB" : a ? "A" : b ? "B" : "O") + (rh ? "+" : "−");

  // A donor's red cells are safe when they carry no marker the recipient lacks.
  function compatible(donor, recipient) {
    const d = parse(donor);
    const r = parse(recipient);
    return (!d.A || r.A) && (!d.B || r.B) && (!d.Rh || r.Rh);
  }

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // A small marker shape: A is a triangle, B a square, Rh a dot.
  function marker(kind, x, y) {
    if (kind === "A") return s("path", { d: `M${x} ${y - 9} L${x + 9} ${y + 7} L${x - 9} ${y + 7} Z`, fill: "#2f6df0" });
    if (kind === "B") return s("rect", { x: x - 8, y: y - 8, width: 16, height: 16, fill: "#f2a516" });
    return s("circle", { cx: x, cy: y, r: 6, fill: "#1e8e4e" });
  }

  // A red cell is a biconcave disc: a circle with a darker dimple.
  function cell(cx, cy, r, a, b, rh) {
    const g = s("g");
    g.append(s("circle", { cx, cy, r, fill: RED }), s("circle", { cx, cy, r: r * 0.5, fill: RED_DARK, opacity: 0.35 }));
    const spots = [];
    if (a) spots.push("A");
    if (b) spots.push("B");
    if (rh) spots.push("Rh");
    const total = spots.length;
    spots.forEach((kind, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(total, 1) + (total === 1 ? 0 : 0.3);
      g.append(marker(kind, cx + Math.cos(ang) * (r + 12), cy + Math.sin(ang) * (r + 12)));
    });
    return g;
  }

  // A Y-shaped antibody, tinted by the marker it attacks.
  function antibody(kind, x, y, delay) {
    const color = kind === "A" ? "#2f6df0" : kind === "B" ? "#f2a516" : "#1e8e4e";
    const g = s("g", { class: "blood-anti", style: `animation-delay:${delay}s`, transform: `translate(${x} ${y})` });
    g.append(s("path", { d: "M0 10 V0 M0 0 L-8 -10 M0 0 L8 -10", stroke: color, "stroke-width": 3, "stroke-linecap": "round", fill: "none" }));
    return g;
  }

  // Figure 1: toggle antigens on one cell, read off the type and antibodies.
  function mountCell(root) {
    const state = { A: false, B: false, Rh: true };
    const svg = s("svg", {
      class: "blood-svg",
      viewBox: "0 0 640 220",
      role: "img",
      "aria-label": "Red blood cell with antigens, plasma antibodies",
    });
    const result = h("p", { class: "blood-result", "aria-live": "polite" });
    const buttons = {};
    const row = h("div", { class: "blood-row" }, h("span", { class: "blood-label", text: "antigens on the cell:" }));

    for (const key of ["A", "B", "Rh"]) {
      buttons[key] = h("button", { class: "blood-btn", type: "button", "aria-pressed": String(state[key]), text: key });
      buttons[key].addEventListener("click", () => {
        state[key] = !state[key];
        draw();
      });
      row.append(buttons[key]);
    }

    function draw() {
      svg.replaceChildren();
      for (const key of ["A", "B", "Rh"]) buttons[key].setAttribute("aria-pressed", String(state[key]));
      svg.append(
        s("text", { x: 150, y: 24, "text-anchor": "middle", "font-size": 13, text: "red blood cell" }),
        cell(150, 120, 52, state.A, state.B, state.Rh),
        s("text", { x: 450, y: 24, "text-anchor": "middle", "font-size": 13, text: "plasma antibodies" })
      );
      const anti = [];
      if (!state.A) anti.push("A");
      if (!state.B) anti.push("B");
      anti.forEach((kind, i) => {
        for (let n = 0; n < 3; n++) svg.append(antibody(kind, 330 + n * 60 + i * 0, 80 + i * 60 + (n % 2) * 12, n * 0.5 + i * 0.3));
      });
      if (!anti.length) svg.append(s("text", { x: 450, y: 120, "text-anchor": "middle", "font-size": 13, text: "no anti-A or anti-B" }));
      const type = name(state.A, state.B, state.Rh);
      const list = anti.length ? anti.map((k) => "anti-" + k).join(" and ") : "no anti-A or anti-B";
      result.replaceChildren(
        "Blood type: ",
        h("b", { text: type }),
        `. Plasma carries ${list}` + (state.Rh ? "." : ", and would make anti-Rh if exposed to Rh+ blood.")
      );
    }

    root.replaceChildren(row, svg, result);
    draw();
  }

  // Figure 2: pick a recipient, compatible donors light up and drops flow.
  function mountMatch(root) {
    let recipient = "O+";
    const svg = s("svg", { class: "blood-svg", viewBox: "0 0 640 240", role: "img", "aria-label": "Donors flowing to a recipient" });
    const result = h("p", { class: "blood-result", "aria-live": "polite" });
    const row = h("div", { class: "blood-row" }, h("span", { class: "blood-label", text: "recipient:" }));
    const buttons = TYPES.map((t) => {
      const b = h("button", { class: "blood-btn", type: "button", text: t });
      b.addEventListener("click", () => {
        recipient = t;
        draw();
      });
      row.append(b);
      return b;
    });

    let raf = 0;
    function draw() {
      cancelAnimationFrame(raf);
      buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(TYPES[i] === recipient)));
      svg.replaceChildren();
      const ok = TYPES.filter((t) => compatible(t, recipient));
      const rx = 540;
      const ry = 120;
      const pos = TYPES.map((t, i) => ({ t, x: 70, y: 20 + i * 28 }));
      const drops = [];
      pos.forEach(({ t, x, y }) => {
        const good = ok.includes(t);
        svg.append(
          s("rect", {
            x: x - 40,
            y: y - 11,
            width: 80,
            height: 22,
            rx: 11,
            fill: "none",
            stroke: good ? "#1e8e4e" : "#8d919a",
            "stroke-width": good ? 2 : 1,
            opacity: good ? 1 : 0.5,
          }),
          s("text", { x: x, y: y + 4, "text-anchor": "middle", "font-size": 13, opacity: good ? 1 : 0.5, text: t })
        );
        if (good) {
          const d = s("circle", { r: 5, fill: RED, class: "blood-drop" });
          svg.append(d);
          drops.push({ node: d, x0: x + 42, y0: y, offset: Math.random() });
        }
      });
      svg.append(cell(rx, ry, 42, recipient.includes("A"), recipient.includes("B"), recipient.endsWith("+")));
      svg.append(s("text", { x: rx, y: ry + 5, "text-anchor": "middle", "font-size": 14, fill: "#fff", style: "fill:#fff", text: recipient }));

      function frame(now) {
        const t = reduced() ? 0.5 : (now / 2200) % 1;
        for (const d of drops) {
          const p = (t + d.offset) % 1;
          d.node.setAttribute("cx", d.x0 + (rx - 50 - d.x0) * p);
          d.node.setAttribute("cy", d.y0 + (ry - d.y0) * p);
          d.node.setAttribute("opacity", String(Math.sin(Math.PI * p)));
        }
        if (!reduced()) raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      buttons.forEach((b, i) => b.classList.toggle("is-ok", ok.includes(TYPES[i])));
      result.replaceChildren(
        h("b", { text: recipient }),
        ` can receive red cells from ${ok.join(", ")} (${ok.length} of 8).`,
        recipient === "O+" ? " O+ is my type: I can give to O+, A+, B+ and AB+." : ""
      );
    }

    root.replaceChildren(row, svg, result);
    draw();
  }

  // Figure 3: mix donor cells into a recipient, clump them if incompatible.
  function mountClump(root) {
    let donor = "A+";
    let recipient = "O+";
    const svg = s("svg", { class: "blood-svg", viewBox: "0 0 640 240", role: "img", "aria-label": "Donor cells mixing with a recipient's blood" });
    const result = h("p", { class: "blood-result", "aria-live": "polite" });
    const mkSelect = (label, get, set) => {
      const sel = h("select", { class: "blood-btn", "aria-label": label });
      TYPES.forEach((t) => sel.append(h("option", { value: t, text: t })));
      sel.value = get();
      sel.addEventListener("change", () => set(sel.value));
      return sel;
    };
    const play = h("button", { class: "blood-btn", type: "button", text: "▶ mix" });
    const row = h(
      "div",
      { class: "blood-row" },
      h("span", { class: "blood-label", text: "donor:" }),
      mkSelect(
        "donor",
        () => donor,
        (v) => ((donor = v), reset())
      ),
      h("span", { class: "blood-label", text: "recipient:" }),
      mkSelect(
        "recipient",
        () => recipient,
        (v) => ((recipient = v), reset())
      ),
      play
    );

    const N = 16;
    let cells = [];
    let timer = 0;

    function reset() {
      clearTimeout(timer);
      svg.replaceChildren(
        s("rect", { x: 20, y: 20, width: 600, height: 200, rx: 12, fill: "none", stroke: "#8d919a" }),
        s("text", { x: 320, y: 40, "text-anchor": "middle", "font-size": 13, text: "blood vessel" })
      );
      const d = parse(donor);
      cells = [];
      for (let i = 0; i < N; i++) {
        const x = 60 + (i % 8) * 70 + (Math.random() * 20 - 10);
        const y = 90 + Math.floor(i / 8) * 80 + (Math.random() * 20 - 10);
        const g = s("g", { class: "blood-cell", style: "transform:translate(0px,0px)" });
        g.append(cell(x, y, 17, d.A, d.B, d.Rh));
        svg.append(g);
        cells.push({ node: g, x, y });
      }
      result.replaceChildren(`Donor ${donor} cells in a ${recipient} recipient. Press mix.`);
    }

    function run() {
      reset();
      const ok = compatible(donor, recipient);
      cells.forEach((c, i) => {
        let dx;
        let dy;
        if (ok) {
          dx = 120 + Math.random() * 40 - 20;
          dy = Math.random() * 30 - 15;
        } else {
          const col = i % 4;
          const row2 = Math.floor(i / 4) % 2;
          dx = 320 + (col - 1.5) * 20 - c.x;
          dy = 130 + (row2 - 0.5) * 20 - c.y;
        }
        requestAnimationFrame(() => (c.node.style.transform = `translate(${dx}px,${dy}px)`));
      });
      timer = setTimeout(
        () => {
          result.replaceChildren(
            h("b", { class: ok ? "blood-ok" : "blood-bad", text: ok ? "Compatible." : "Agglutination!" }),
            ok
              ? ` ${donor} cells carry nothing that ${recipient} antibodies attack.`
              : ` ${recipient} plasma has antibodies against a marker on ${donor} cells, so they clump.`
          );
        },
        reduced() ? 0 : 1700
      );
    }

    play.addEventListener("click", run);
    root.replaceChildren(row, svg, result);
    reset();
  }

  const MOUNTS = { cell: mountCell, match: mountMatch, clump: mountClump };

  function init() {
    const nodes = document.querySelectorAll("[data-blood-figure]");
    const mount = (n) => MOUNTS[n.dataset.bloodFigure]?.(n);
    if (!("IntersectionObserver" in window)) return nodes.forEach(mount);
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            io.unobserve(e.target);
            mount(e.target);
          }
        }),
      { rootMargin: "200px" }
    );
    nodes.forEach((n) => io.observe(n));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
