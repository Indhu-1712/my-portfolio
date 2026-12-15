const $ = (s) => document.querySelector(s);
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; return e; };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

$("#name").textContent = DATA.name; $("#tagline").textContent = DATA.tagline;
$("#about-text").textContent = DATA.about; $("#objective").textContent = DATA.objective;
$("#photo").src = DATA.photo; $("#year").textContent = new Date().getFullYear();

// Rotating role text
(function () {
  const out = $("#role"); let i = 0, j = 0, del = false;
  if (reduce) { out.textContent = DATA.roles[0]; $(".caret").hidden = true; return; }
  (function tick() {
    const w = DATA.roles[i];
    out.textContent = w.slice(0, j += del ? -1 : 1);
    let d = del ? 35 : 70;
    if (!del && j === w.length) { del = true; d = 1400; }
    else if (del && j === 0) { del = false; i = (i + 1) % DATA.roles.length; d = 300; }
    setTimeout(tick, d);
  })();
})();

// Skills with category tabs
(function () {
  const cats = ["All", ...Object.keys(DATA.skills)], tabs = $("#skill-tabs"), list = $("#skill-list");
  const show = (c) => {
    list.replaceChildren();
    const items = c === "All" ? [...new Set(Object.values(DATA.skills).flat())] : DATA.skills[c];
    items.forEach((s) => list.append(el("span", "chip", s)));
    tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.textContent === c));
  };
  cats.forEach((c) => { const b = el("button", "tab", c); b.role = "tab"; b.onclick = () => show(c); tabs.append(b); });
  show("All");
})();

// Projects (expandable)
DATA.projects.forEach((p, n) => {
  const a = el("article", "project"), id = "p" + n;
  const head = el("button", "p-head"); head.setAttribute("aria-expanded", "false"); head.setAttribute("aria-controls", id);
  head.append(el("span", "p-date", p.date), el("h3", "", p.title), el("span", "p-kind", p.kind), el("span", "p-more", "Details"));
  const body = el("div", "p-body"); body.id = id; body.hidden = true;
  const ul = el("ul", "plain"); p.points.forEach((t) => ul.append(el("li", "", t)));
  const tech = el("div", "chips"); p.tech.forEach((t) => tech.append(el("span", "chip small", t)));
  body.append(ul, tech);
  [["Source code", p.code], ["Live demo", p.demo]].forEach(([l, u]) => { if (u) { const x = el("a", "btn", l); x.href = u; x.target = "_blank"; x.rel = "noopener"; body.append(x); } });
  head.onclick = () => { const o = body.hidden; body.hidden = !o; head.setAttribute("aria-expanded", o); head.querySelector(".p-more").textContent = o ? "Hide" : "Details"; };
  a.append(head, body); $("#project-list").append(a);
});
$("#project-list .p-head")?.click();

// Education, certs, achievements
DATA.education.forEach((e) => { const li = el("li"); li.append(el("b", "", e.school), el("span", "", e.detail), el("em", "", e.status)); $("#edu-list").append(li); });
DATA.certs.forEach((c) => $("#cert-list").append(el("li", "", c)));
DATA.achievements.forEach((c) => $("#ach-list").append(el("li", "", c)));

// Contact
const L = DATA.links;
[["LinkedIn", L.linkedin], ["GitHub", L.github], ["Email", L.email && "mailto:" + L.email]].forEach(([l, u]) => { if (u) { const a = el("a", "btn", l); a.href = u; if (!u.startsWith("mailto")) { a.target = "_blank"; a.rel = "noopener"; } $("#links").append(a); } });
$("#form").onsubmit = (e) => {
  e.preventDefault();
  if (!L.email) { $("#form-note").textContent = "Messaging is not set up yet. Please try LinkedIn or GitHub."; return; }
  const f = new FormData(e.target);
  location.href = `mailto:${L.email}?subject=${encodeURIComponent("Portfolio message from " + f.get("n"))}&body=${encodeURIComponent(f.get("m") + "\n\n" + f.get("n") + " (" + f.get("e") + ")")}`;
  $("#form-note").textContent = "Your email app should open with the message ready to send.";
};

// Theme
const root = document.documentElement, tb = $("#theme");
const setTheme = (t) => { root.dataset.theme = t; tb.textContent = t === "dark" ? "Light" : "Dark"; try { localStorage.setItem("theme", t); } catch (e) {} };
let saved = null; try { saved = localStorage.getItem("theme"); } catch (e) {}
setTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
tb.onclick = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");

// Active nav link on scroll
const links = [...document.querySelectorAll("#menu a")];
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.hash === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));
