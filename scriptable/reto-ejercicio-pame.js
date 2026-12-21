// Reto de ejercicio en pareja — versión para Scriptable (iPhone de Pame)
// Cada día que entrenas lo sellas con una huella, tu gato persa se hace más fuerte,
// y al final del mes quien tenga más días gana una salida a comer.
//
// Cómo usarlo:
//  - Toca el widget: se abre un menú para sellar hoy, sellar otro día, sumar o quitar
//    días al rival, compartir por WhatsApp o ver el widget.
//  - Los datos se guardan solo en este iPhone.

// ======== AJUSTES: cambia estos nombres si quieres ========
const YO = "Yo";                  // quien usa este iPhone (Pame)
const RIVAL = "Are";              // el rival que se muestra
const PREMIO = "una salida a comer";
// ==========================================================

const LEVELS = ["Novato", "Calentando", "En forma", "Fuerte", "Bestia", "Leyenda"];
const COL = {
  bg: new Color("#F9DCE4"),
  well: new Color("#F3C6D3"),
  ink: new Color("#4A0F24"),
  gray: new Color("#4A0F24", 0.75),
  muted: new Color("#4A0F24", 0.5),
  accent: new Color("#7B1E3E"),
  cream: new Color("#F6E7C1"),
};

// ---------- Datos ----------
const fm = FileManager.local();
const FILE = fm.joinPath(fm.documentsDirectory(), "reto-ejercicio-pame.json");
function loadState() {
  if (fm.fileExists(FILE)) {
    try { return JSON.parse(fm.readString(FILE)); } catch (e) { /* archivo dañado: empieza de nuevo */ }
  }
  return { days: {}, rival: {} };
}
function keepLast3(o) {
  return Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-3));
}
function saveState(s) {
  s.days = keepLast3(s.days);
  s.rival = keepLast3(s.rival);
  fm.writeString(FILE, JSON.stringify(s));
}

const now = new Date();
const Y = now.getFullYear(), M = now.getMonth() + 1, D = now.getDate();
const KEY = Y + "-" + String(M).padStart(2, "0");
const TOTAL = new Date(Y, M, 0).getDate();
const MES = now.toLocaleDateString("es-EC", { month: "long" });

function info(s) {
  const mine = (s.days[KEY] || []).filter(n => n <= D);
  const me = mine.length, her = Math.min(s.rival[KEY] || 0, D);
  const lvl = me <= 0 ? 0 : Math.min(5, 1 + Math.floor((me - 1) / 5));
  const diff = me - her;
  const lead = diff > 0 ? "Ganas por " + diff : diff < 0 ? RIVAL + " gana por " + -diff : "Empate";
  const left = TOTAL - D;
  const leftLine = left === 0 ? "Hoy se define" : "Quedan " + dias(left);
  return { mine, me, her, lvl, lead, leftLine, done: mine.includes(D) };
}
function dias(n) { return n + (n === 1 ? " día" : " días"); }

// ---------- Dibujos ----------
// Sello redondo con el gato persa; el gato crece con el nivel.
function addCat(stack, size, lvl) {
  const stamp = stack.addStack();
  stamp.size = new Size(size, size);
  stamp.backgroundColor = COL.accent;
  stamp.cornerRadius = size / 2;
  stamp.centerAlignContent();
  const sym = SFSymbol.named("cat.fill") || SFSymbol.named("pawprint.fill");
  sym.applyFont(Font.boldSystemFont(size));
  const img = stamp.addImage(sym.image);
  const k = 0.45 + 0.05 * lvl; // de 45 % a 70 % del sello
  img.imageSize = new Size(size * k, size * k);
  img.tintColor = COL.cream;
  return stamp;
}

// La tarjeta del mes: huella en los días entrenados, número en los que faltan.
function monthImage(st, cell) {
  const first = (new Date(Y, M - 1, 1).getDay() + 6) % 7; // semana desde el lunes
  const rows = Math.ceil((first + TOTAL) / 7), gap = Math.round(cell * 0.22);
  const ctx = new DrawContext();
  ctx.size = new Size(7 * cell + 6 * gap, rows * cell + (rows - 1) * gap);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  for (let n = 1; n <= TOTAL; n++) {
    const i = first + n - 1, x = (i % 7) * (cell + gap), y = Math.floor(i / 7) * (cell + gap);
    const done = st.mine.includes(n), future = n > D;
    if (!future) { ctx.setFillColor(done ? COL.accent : COL.well); ctx.fillEllipse(new Rect(x, y, cell, cell)); }
    if (n === D) { ctx.setStrokeColor(COL.accent); ctx.setLineWidth(Math.max(1.5, cell * 0.08)); ctx.strokeEllipse(new Rect(x + 1, y + 1, cell - 2, cell - 2)); }
    if (done) {
      // huella: almohadilla grande y 3 deditos
      ctx.setFillColor(COL.bg);
      const c = cell;
      ctx.fillEllipse(new Rect(x + c * 0.32, y + c * 0.46, c * 0.36, c * 0.3));
      ctx.fillEllipse(new Rect(x + c * 0.2, y + c * 0.26, c * 0.16, c * 0.18));
      ctx.fillEllipse(new Rect(x + c * 0.42, y + c * 0.18, c * 0.16, c * 0.18));
      ctx.fillEllipse(new Rect(x + c * 0.64, y + c * 0.26, c * 0.16, c * 0.18));
    } else {
      ctx.setFont(Font.semiboldRoundedSystemFont(cell * 0.4));
      ctx.setTextColor(future ? COL.muted : COL.ink);
      ctx.setTextAlignedCenter();
      ctx.drawTextInRect(String(n), new Rect(x, y + cell * 0.26, cell, cell * 0.55));
    }
  }
  return ctx.getImage();
}

function text(stack, s, font, color = COL.ink) {
  const t = stack.addText(s);
  t.font = font;
  t.textColor = color;
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.7;
  return t;
}

// ---------- Widget ----------
function buildWidget(s, family) {
  const st = info(s);
  const w = new ListWidget();
  w.url = URLScheme.forRunningScript(); // al tocar el widget se abre el menú, no solo la app
  const next = new Date(now.getTime() + 30 * 60 * 1000);
  const midnight = new Date(Y, M - 1, D + 1, 0, 0, 5);
  w.refreshAfterDate = next < midnight ? next : midnight;

  if (family === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    const v = w.addStack(); v.layoutVertically(); v.centerAlignContent();
    text(v, String(st.me), Font.boldRoundedSystemFont(22)).centerAlignText();
    text(v, "días", Font.regularRoundedSystemFont(11)).centerAlignText();
    return w;
  }
  if (family === "accessoryRectangular") {
    text(w, "Reto de ejercicio", Font.semiboldRoundedSystemFont(14));
    text(w, YO + " " + st.me + " · " + RIVAL + " " + st.her, Font.regularRoundedSystemFont(14));
    text(w, st.me > st.her ? "Vas ganando" : st.me < st.her ? RIVAL + " gana" : "Empate", Font.regularRoundedSystemFont(14));
    return w;
  }
  if (family === "accessoryInline") {
    text(w, "Ejercicio: " + dias(st.me), Font.regularRoundedSystemFont(14));
    return w;
  }

  w.backgroundColor = COL.bg;
  w.setPadding(16, 16, 16, 16);

  if (family === "small") {
    const row = w.addStack(); row.topAlignContent();
    const v = row.addStack(); v.layoutVertically();
    text(v, "Mis días", Font.regularRoundedSystemFont(13), COL.gray);
    text(v, String(st.me), Font.boldRoundedSystemFont(34));
    text(v, RIVAL + " " + st.her, Font.regularRoundedSystemFont(13), COL.gray);
    row.addSpacer();
    addCat(row, 52, st.lvl);
    w.addSpacer();
    text(w, st.lead, Font.semiboldRoundedSystemFont(13));
    text(w, LEVELS[st.lvl] + " · " + (st.done ? "hoy sellado" : "toca para sellar"), Font.regularRoundedSystemFont(12), COL.gray);
    return w;
  }

  // Cabecera común de mediano y grande
  const head = w.addStack(); head.centerAlignContent();
  addCat(head, family === "medium" ? 56 : 64, st.lvl);
  head.addSpacer(12);
  const v = head.addStack(); v.layoutVertically();
  text(v, YO + " · " + LEVELS[st.lvl], Font.regularRoundedSystemFont(13), COL.gray);
  text(v, dias(st.me), Font.boldRoundedSystemFont(28));
  head.addSpacer();
  const r = head.addStack(); r.layoutVertically();
  text(r, RIVAL, Font.regularRoundedSystemFont(13), COL.gray).rightAlignText();
  text(r, String(st.her), Font.boldRoundedSystemFont(28)).rightAlignText();

  w.addSpacer(8);
  if (family === "medium") {
    const row = w.addStack(); row.centerAlignContent();
    const s2 = row.addStack(); s2.layoutVertically();
    text(s2, st.lead, Font.semiboldRoundedSystemFont(13));
    text(s2, st.leftLine, Font.regularRoundedSystemFont(13), COL.gray);
    row.addSpacer();
    row.addImage(monthImage(st, 9));
    return w;
  }

  // Grande (y extra grande): la tarjeta completa del mes
  const s2 = w.addStack();
  text(s2, st.lead, Font.semiboldRoundedSystemFont(13));
  s2.addSpacer();
  text(s2, st.leftLine, Font.regularRoundedSystemFont(13), COL.gray);
  w.addSpacer(10);
  const g = w.addStack(); g.addSpacer();
  g.addImage(monthImage(st, 32));
  g.addSpacer();
  w.addSpacer();
  text(w, "🍽 Premio: " + PREMIO + " · cierre el " + TOTAL + " de " + MES, Font.regularRoundedSystemFont(12), COL.gray);
  return w;
}

// ---------- Menú al tocar el widget ----------
async function menu(s) {
  const st = info(s);
  const a = new Alert();
  a.title = "Reto de ejercicio";
  a.message = YO + ": " + dias(st.me) + " · " + RIVAL + ": " + dias(st.her) + "\n" + st.lead + " · " + st.leftLine;
  const opts = [
    st.done ? "Quitar el sello de hoy" : "🐾 Sellar hoy",
    "Sellar o quitar otro día",
    "+1 día a " + RIVAL,
    "−1 día a " + RIVAL,
    "Compartir por WhatsApp",
    "Ver widget",
  ];
  opts.forEach(o => a.addAction(o));
  a.addCancelAction("Cerrar");
  const pick = await a.presentSheet();
  const list = new Set(s.days[KEY] || []);
  if (pick === 0) { list.has(D) ? list.delete(D) : list.add(D); s.days[KEY] = [...list].sort((x, y) => x - y); saveState(s); }
  if (pick === 1) {
    const q = new Alert();
    q.title = "¿Qué día de " + MES + "?";
    q.addTextField("Día (1 a " + D + ")", "");
    q.addAction("Listo"); q.addCancelAction("Cancelar");
    if ((await q.present()) === 0) {
      const n = parseInt(q.textFieldValue(0), 10);
      if (n >= 1 && n <= D) { list.has(n) ? list.delete(n) : list.add(n); s.days[KEY] = [...list].sort((x, y) => x - y); saveState(s); }
    }
  }
  if (pick === 2) { s.rival[KEY] = Math.min(D, st.her + 1); saveState(s); }
  if (pick === 3) { s.rival[KEY] = Math.max(0, st.her - 1); saveState(s); }
  if (pick === 4) {
    const msg = (st.done ? "🐱💪 ¡Hoy entrené, mi amor!\nLlevo " : "🐱💪 Mi amor, llevo ") + dias(st.me) + " de ejercicio en " + MES + ".";
    Safari.open("whatsapp://send?text=" + encodeURIComponent(msg));
  }
  if (pick === 5) await buildWidget(s, "large").presentLarge();
  if (pick >= 0 && pick <= 3) {
    // Confirma lo que quedó guardado; el widget de la pantalla se pone al día cuando iOS lo recarga.
    const now2 = info(loadState());
    const ok = new Alert();
    ok.title = "Guardado";
    ok.message = YO + ": " + dias(now2.me) + " · " + RIVAL + ": " + dias(now2.her) + "\n" + (now2.done ? "Hoy está sellado 🐾" : "Hoy aún sin sellar");
    ok.addAction("OK");
    await ok.present();
  }
}

// ---------- Arranque ----------
const state = loadState();
if (config.runsInWidget || config.runsInAccessoryWidget) {
  Script.setWidget(buildWidget(state, config.widgetFamily));
} else {
  await menu(state);
}
Script.complete();
