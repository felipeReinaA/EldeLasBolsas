(function () {
"use strict";
var PHONE = "573000000000", VALVE = 180;
var COLORS = {
  Blanca: {file: "Blanco", dot: "#FFFFFF"},
  Dorada: {file: "Dorado", dot: "linear-gradient(135deg,#E8CB7C,#B88A2A)"},
  Negra: {file: "Negro", dot: "#151515"},
  Azul: {file: "Azul", dot: "#1F4E9C"},
  Roja: {file: "Rojo", dot: "#B3261E"},
  Kraft: {file: "Kraft", dot: "#B58A5C"}
};
/* Para cambiar precios, colores o ejemplos, edita solo este bloque */
var PRODUCTS = {
  flow: {name: "Bolsa Flow Pack", file: "Flow-Pack", zipper: false, colors: ["Blanca", "Dorada", "Negra", "Azul", "Roja", "Kraft"], sizes: [["250 g", 1000], ["500 g", 1200]], examples: {d: 5, s: 5}},
  doy: {name: "Bolsa Doy Pack", file: "Doy-Pack", zipper: true, colors: ["Blanca", "Dorada", "Negra", "Kraft"], sizes: [["250 g", 1000], ["500 g", 1200]], examples: {d: 5, s: 5}},
  "4pro": {name: "Bolsa 4PRO", file: "4PRO", zipper: false, colors: ["Blanca", "Dorada", "Negra", "Azul", "Roja"], sizes: [["250 g", 1100], ["500 g", 1500], ["1000 g", 1800]], examples: {d: 5, s: 5}}
};

function wa(msg) { return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg); }
function money(n) { return "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

document.querySelectorAll("[data-wa]").forEach(function (a) {
  a.href = wa(a.getAttribute("data-wa") || "Hola, quiero cotizar bolsas para café");
  a.target = "_blank";
  a.rel = "noopener noreferrer";
});

/* Preguntas frecuentes: una abierta a la vez */
var det = document.querySelectorAll(".faq details");
det.forEach(function (d) {
  d.addEventListener("toggle", function () {
    if (d.open) det.forEach(function (o) { if (o !== d) o.open = false; });
  });
});

var root = document.querySelector("[data-prod]");
if (!root) return;
var P = PRODUCTS[root.getAttribute("data-prod")];
var cfg = root.querySelector(".cfg");
var view = root.querySelector(".view");
var img = view.querySelector("img");
var cap = root.querySelector(".cap");
var seg = root.querySelector(".seg");
var mode = "info";
var infoOk = true;

/* Configurador */
var h = '<div class="step"><b><i>1</i>Tamaño</b><div class="chips" role="radiogroup" aria-label="Tamaño de la bolsa">';
P.sizes.forEach(function (s, i) {
  h += '<label><input type="radio" name="s" value="' + i + '"' + (i ? "" : " checked") + "><span>" + s[0] + "</span></label>";
});
h += '</div></div><div class="step"><b><i>2</i>Color</b><div class="dots" role="radiogroup" aria-label="Color de la bolsa">';
P.colors.forEach(function (c, i) {
  h += '<label><input type="radio" name="c" value="' + c + '"' + (i ? "" : " checked") + '><span style="background:' + COLORS[c].dot + '" title="' + c + '"></span></label>';
});
h += '</div></div><div class="step"><b><i>3</i>Aditamento</b><label class="opt-row"><input type="checkbox" class="vl"> <span class="vt">Sin válvula desgasificadora</span> <em>+' + money(VALVE) + "</em></label>";
if (P.zipper) h += '<small class="note">El zipper resellable ya viene instalado, sin costo adicional.</small>';
h += '</div><div class="step"><b><i>4</i>Impresión</b><select class="pt" aria-label="Tipo de impresión"><option>Genérica (sin impresión)</option><option>Serigrafía (se cotiza)</option><option>Impresión digital (se cotiza)</option></select></div>';
cfg.innerHTML = h;

/* Imágenes: ficha, colores sin válvula y colores con válvula */
function slides() {
  var out = [];
  if (infoOk) out.push({k: "i", src: "imag/" + P.file + "-Ficha.webp", alt: "Ficha técnica de la " + P.name.toLowerCase(), cap: "Ficha técnica"});
  [false, true].forEach(function (v) {
    P.colors.forEach(function (c) {
      out.push({k: "b", c: c, v: v, src: "imag/" + P.file + "-" + COLORS[c].file + (v ? "_valvula" : "") + ".webp", alt: P.name + " " + c.toLowerCase() + (v ? " con válvula" : ""), cap: c + (v ? " + válvula" : "")});
    });
  });
  return out;
}
function cur(list) {
  if (mode === "info" && infoOk) return 0;
  var c = root.querySelector('input[name="c"]:checked').value, v = root.querySelector(".vl").checked;
  for (var i = 0; i < list.length; i++) if (list[i].k === "b" && list[i].c === c && list[i].v === v) return i;
  return 0;
}
function go(n) {
  var list = slides(), e;
  n = (n % list.length + list.length) % list.length;
  e = list[n];
  if (e.k === "i") mode = "info";
  else {
    mode = "bag";
    root.querySelector('input[name="c"][value="' + e.c + '"]').checked = true;
    root.querySelector(".vl").checked = e.v;
  }
  update();
}
root.querySelector(".nav.p").addEventListener("click", function () { go(cur(slides()) - 1); });
root.querySelector(".nav.n").addEventListener("click", function () { go(cur(slides()) + 1); });
seg.addEventListener("click", function (e) {
  var b = e.target.closest("[data-m]");
  if (!b) return;
  mode = b.getAttribute("data-m");
  update();
});

/* Visor ampliado con anterior / siguiente */
var dlg = document.getElementById("zm");
var di = dlg.querySelector("img");
var dc = dlg.querySelector(".dc");
var bp = dlg.querySelector(".dn.p"), bn = dlg.querySelector(".dn.n");
var items = [], at = 0, after = null;
function show(n) {
  at = (n + items.length) % items.length;
  di.src = items[at].src; di.alt = items[at].alt; dc.textContent = items[at].cap;
  if (after) after(at);
}
function open(list, start, fn) {
  items = list; after = null;
  bp.hidden = bn.hidden = list.length < 2;
  show(start); after = fn || null;
  if (!dlg.open) dlg.showModal();
}
bp.addEventListener("click", function (e) { e.stopPropagation(); show(at - 1); });
bn.addEventListener("click", function (e) { e.stopPropagation(); show(at + 1); });
dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.classList.contains("x")) dlg.close(); });
dlg.addEventListener("keydown", function (e) {
  if (e.key === "ArrowLeft") show(at - 1);
  if (e.key === "ArrowRight") show(at + 1);
});
view.addEventListener("click", function () {
  var list = slides();
  open(list, cur(list), go);
});

/* Ejemplos de personalización */
var gal = [];
var KIND = {d: ["Impresión digital", "Digital"], s: ["Serigrafía · 1 o 2 tintas", "Serigrafia"]};
var ex = root.querySelector(".exlist");
["d", "s"].forEach(function (t) {
  var n = P.examples[t];
  if (!n) return;
  var html = '<div class="exg"><h3>' + KIND[t][0] + '</h3><div class="thumbs">';
  for (var i = 1; i <= n; i++) {
    var full = "imag/" + P.file + "-Ejemplo-" + KIND[t][1] + "-" + i + ".webp";
    gal.push({src: full, alt: "Ejemplo de " + KIND[t][0].toLowerCase() + " " + i, cap: KIND[t][0] + " · ejemplo " + i + " de " + n});
    html += '<button type="button" class="tb" data-n="' + (gal.length - 1) + '" aria-label="Ver ejemplo ' + i + " de " + KIND[t][0].toLowerCase() + '"><img src="' + full.replace(".webp", "_mini.webp") + '" alt="" width="160" height="200" loading="lazy"></button>';
  }
  ex.insertAdjacentHTML("beforeend", html + "</div></div>");
});
ex.addEventListener("click", function (e) {
  var b = e.target.closest(".tb");
  if (b) open(gal, +b.getAttribute("data-n"));
});

img.addEventListener("error", function () {
  if (mode === "info") {
    infoOk = false;
    seg.querySelector('[data-m="info"]').hidden = true;
    mode = "bag";
    update();
  }
});

function update() {
  var s = P.sizes[+root.querySelector('input[name="s"]:checked').value];
  var c = root.querySelector('input[name="c"]:checked').value;
  var v = root.querySelector(".vl").checked;
  var pt = root.querySelector(".pt").value;
  var total = s[1] + (v ? VALVE : 0);
  var list = slides(), e = list[cur(list)];
  root.querySelector(".pv").textContent = money(total);
  root.querySelector(".pl").textContent = v ? "Con válvula" : "Sin válvula";
  root.querySelector(".vt").textContent = v ? "Con válvula desgasificadora" : "Sin válvula desgasificadora";
  root.querySelector(".ps").textContent = s[0] + " · " + c;
  view.classList.toggle("fi", e.k === "i");
  cap.textContent = e.cap;
  cap.hidden = e.k === "i";
  seg.querySelectorAll("[data-m]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-m") === mode ? "true" : "false"); });
  img.alt = e.alt;
  if (img.getAttribute("src") !== e.src) img.src = e.src;
  [list[(cur(list) + 1) % list.length], list[(cur(list) - 1 + list.length) % list.length]].forEach(function (x) { new Image().src = x.src; });
  root.querySelector(".buy [data-wa]").href = wa("Hola, quiero cotizar: " + P.name + " de " + s[0] + ", color " + c.toLowerCase() + (v ? ", con válvula" : ", sin válvula") + (P.zipper ? " (zipper incluido)" : "") + ". Impresión: " + pt.toLowerCase() + ". Precio de referencia de la bolsa genérica: " + money(total) + " COP por unidad desde 100 bolsas. ¿Me ayudan con la cotización?");
}
cfg.querySelectorAll('input[name="s"], .pt').forEach(function (x) { x.addEventListener("change", update); });
cfg.querySelectorAll('input[name="c"], .vl').forEach(function (x) {
  x.addEventListener("change", function () { mode = "bag"; update(); });
});
update();
})();
