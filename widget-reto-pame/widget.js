// Reto de ejercicio en pareja: sella cada día que entrenas en tu tarjeta, tu gato persa se hace más fuerte, y al final del mes quien tenga más días gana una salida a comer.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };

const P = (light, dark) => ({ light, dark }), ES = "es-EC", RIVAL = "Pame", PRIZE = "una salida a comer";
const { t, second, main, round, box, accent, ground, well, ink, gray, muted, root: base } = system({ ground: P("#F9DCE4", "#33101C"), well: P("#F3C6D3", "#4A1A2B"), ink: P("#4A0F24", "#FBE7ED"), gray: P("#4A0F24BF", "#FBE7EDB8"), accent: P("#7B1E3E", "#F4AFC4"), muted: P("#4A0F24B8", "#FBE7ED9E") });
const STAMP = P("#7B1E3E", "#8E2B4E"), CREAM = "#F6E7C1", CHEST = "#FFF8EA", PINK = "#EC9DB0", AMBER = "#E39A3B", EYE = "#2A0A14";
const LEVELS = ["Novato", "Calentando", "En forma", "Fuerte", "Bestia", "Leyenda"];
const levelOf = n => (n <= 0 ? 0 : Math.min(5, 1 + Math.floor((n - 1) / 5)));
const mkey = day => { const p = partsOf(day); return p.year + "-" + String(p.month).padStart(2, "0"); };
const monthName = (y, m) => sayDay(dayAt(y, m, 1), ES, { month: "long" });
const info = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), p = partsOf(today), k = mkey(today), s = ctx.state;
  const mine = (s.days?.[k] ?? []).filter(d => d <= p.n), me = mine.length, her = Math.min(s.rival?.[k] ?? 0, p.n), total = daysInMonth(p.year, p.month);
  const prevDay = dayAt(p.year, p.month, 0), pp = partsOf(prevDay), pk = mkey(prevDay), pme = (s.days?.[pk] ?? []).length, pher = s.rival?.[pk] ?? 0;
  const had = pk in (s.days ?? {}) || pk in (s.rival ?? {});
  const past = !had ? null : monthName(pp.year, pp.month) + ": " + (pme > pher ? "ganaste " + pme + " a " + pher : pme < pher ? RIVAL + " ganó " + pher + " a " + pme : "empate " + pme + " a " + pher);
  return { today, p, k, mine, me, her, total, left: total - p.n, lvl: levelOf(me), done: mine.includes(p.n), past };
};
const lead = i => { const d = i.me - i.her; return d > 0 ? "Ganas por " + d : d < 0 ? RIVAL + " gana por " + -d : "Empate"; };
const leftLine = i => (i.left === 0 ? "Hoy se define" : "Quedan " + days(i.left));
// Dos líneas: quién va adelante y cuántos días quedan.
const status = (i, o = {}) => VStack({ align: "leading", spacing: 6, maxWidth: "infinity", frameAlign: "leading", ...o }, t(lead(i), 13, "semibold", { contentTransition: "numericText" }), second(leftLine(i), 13));
// El duelo: 2 barras sobre los días del mes, yo en vino, Pame en tinta tenue.
const duel = (i, w) => { const bw = w - 56 - 32 - 16, bar = (name, n, fill) => HStack({ spacing: 8, height: 18 }, t(name, 13, "semibold", { width: 56, frameAlign: "leading" }),
  ZStack({ align: "leading", width: bw, height: 10 }, Capsule({ fill: { color: ink, opacity: 0.15 } }), n > 0 ? Capsule({ fill, width: Math.max(10, bw * n / i.total), accentable: true }) : null),
  t(n, 13, "semibold", { width: 32, textAlign: "trailing", frameAlign: "trailing", monospacedDigit: true, contentTransition: "numericText" }));
  return VStack({ spacing: 8, width: w, align: "leading" }, bar("Yo", i.me, accent), bar(RIVAL, i.her, { color: ink, opacity: 0.45 })); };
const verdict = i => lead(i) + " · " + (i.left === 0 ? "hoy se define" : "quedan " + days(i.left));
const days = n => n + (n === 1 ? " día" : " días");
const cap = s => s[0].toUpperCase() + s.slice(1);

// El personaje: un gato persa crema dentro de un sello redondo; brazos y bíceps crecen con cada nivel.
const figure = (d, lvl) => { const u = d * (0.8 + 0.04 * lvl), th = u * (0.07 + 0.018 * lvl), b = th * 1.5 + u * 0.02 * lvl, Y = CREAM;
  const arm = side => [Capsule({ fill: Y, width: u * 0.24, height: th, offset: { x: side * u * 0.27, y: u * 0.08 } }), Capsule({ fill: Y, width: th, height: u * 0.24, offset: { x: side * u * 0.37, y: -u * 0.02 } }),
    Circle({ fill: Y, width: b, height: b, offset: { x: side * u * 0.26, y: u * 0.08 - th * 0.45 } })];
  const tri = (side, w, h, fill, dy) => Path({ d: side < 0 ? [["M", 0, 1], ["L", 0.2, 0], ["L", 1, 0.75], ["Z"]] : [["M", 1, 1], ["L", 0.8, 0], ["L", 0, 0.75], ["Z"]], fill, width: w, height: h, offset: { x: side * u * 0.155, y: dy } });
  const ear = side => [tri(side, u * 0.15, u * 0.14, Y, -u * 0.3), tri(side, u * 0.08, u * 0.075, PINK, -u * 0.29)];
  const eye = side => [Circle({ fill: AMBER, width: u * 0.1, height: u * 0.1, offset: { x: side * u * 0.09, y: -u * 0.13 } }), Circle({ fill: EYE, width: u * 0.06, height: u * 0.06, offset: { x: side * u * 0.09, y: -u * 0.125 } }),
    Circle({ fill: "#FFFFFF", width: u * 0.024, height: u * 0.024, offset: { x: side * u * 0.09 - u * 0.014, y: -u * 0.145 } })];
  const cheek = side => Circle({ fill: Y, width: u * 0.2, height: u * 0.18, offset: { x: side * u * 0.17, y: -u * 0.05 } });
  const blush = side => Ellipse({ fill: { color: PINK, opacity: 0.55 }, width: u * 0.07, height: u * 0.035, offset: { x: side * u * 0.165, y: -u * 0.07 } });
  return ZStack({ width: d, height: d },
    Path({ d: [["M", 0.1, 0.9], ["Q", 0.95, 0.95, 0.8, 0.15]], stroke: Y, lineWidth: u * 0.12, lineCap: "round", width: u * 0.26, height: u * 0.3, offset: { x: u * 0.27, y: u * 0.26 } }),
    Ellipse({ fill: Y, width: u * (0.46 + 0.03 * lvl), height: u * 0.42, offset: { y: u * 0.23 } }),
    Ellipse({ fill: CHEST, width: u * 0.22, height: u * 0.2, offset: { y: u * 0.2 } }),
    Capsule({ fill: Y, width: u * 0.14, height: u * 0.09, offset: { x: -u * 0.11, y: u * 0.44 } }), Capsule({ fill: Y, width: u * 0.14, height: u * 0.09, offset: { x: u * 0.11, y: u * 0.44 } }),
    arm(-1), arm(1), ear(-1), ear(1), cheek(-1), cheek(1), Circle({ fill: Y, width: u * 0.44, height: u * 0.38, offset: { y: -u * 0.12 } }),
    Ellipse({ fill: CHEST, width: u * 0.16, height: u * 0.09, offset: { y: -u * 0.045 } }),
    eye(-1), eye(1), blush(-1), blush(1),
    Path({ d: [["M", 0, 0], ["L", 1, 0], ["L", 0.5, 1], ["Z"]], fill: PINK, width: u * 0.05, height: u * 0.032, offset: { y: -u * 0.07 } }),
    Path({ d: [["M", 0, 0], ["Q", 0.25, 1, 0.5, 0.1], ["Q", 0.75, 1, 1, 0]], stroke: EYE, lineWidth: Math.max(1, u * 0.012), lineCap: "round", width: u * 0.08, height: u * 0.03, offset: { y: -u * 0.035 } })); };
const cat = (d, lvl, o = {}) => ZStack({ width: d, height: d, clip: "circle", label: "Tu gato persa, nivel " + LEVELS[lvl], ...o }, Circle({ fill: STAMP }), ZStack({ offset: { y: -d * 0.02 } }, figure(d * 0.94, lvl)));

// La tarjeta de sellos: huella cuando ya entrenaste, círculo con el número por sellar, solo el número en los días que vienen.
const stamp = (c, sz, i) => {
  if (!c.inMonth) return Rectangle({ fill: "clear", width: sz, height: sz });
  const isDone = i.mine.includes(c.n), future = c.n > i.p.n, now = c.n === i.p.n;
  if (future) return ZStack({ width: sz, height: sz }, Circle({ fill: { color: "#FFFFFF", opacity: 0.0 } }), t(c.n, 13, "regular", { color: muted, monospacedDigit: true }));
  return Button({ action: "scratch", args: { m: i.k, d: c.n } }, ZStack({ width: sz, height: sz },
    Circle({ fill: isDone ? accent : well }),
    now ? Circle({ stroke: accent, lineWidth: 2.5, width: sz - 2.5, height: sz - 2.5 }) : null,
    isDone ? Icon("paw-print", { font: sz >= 30 ? 17 : 13, style: "fill", color: ground, label: "Día " + c.n + ", entrenado" }) : t(c.n, 13, "semibold", { monospacedDigit: true, label: "Día " + c.n + ", por sellar" })));
};
const card = (i, w, h) => { const rows = monthGrid(i.p.year, i.p.month, 1), vg = rows.length > 5 ? 6 : 8, hg = 8, sz = Math.floor(Math.min((w - 6 * hg) / 7, (h - (rows.length - 1) * vg) / rows.length));
  return VStack({ spacing: vg, width: w, height: h, frameAlign: "center" }, rows.map(r => HStack({ spacing: hg }, r.map(c => stamp(c, sz, i))))); };
const todayBtn = (i, o = {}) => main(i.done ? "Hoy, hecho" : "Sellar hoy", "today", {}, { icon: i.done ? "check" : "paw-print", height: 36, padding: { horizontal: 12 }, ...o });
// Compartir por WhatsApp: abre WhatsApp con el mensaje listo; la persona elige el chat y lo envía.
const shareUrl = i => "https://wa.me/?text=" + encodeURIComponent((i.done ? "🐱💪 ¡Hoy entrené, mi amor!\nLlevo " : "🐱💪 Mi amor, llevo ") + days(i.me) + " de ejercicio en " + monthName(i.p.year, i.p.month) + ".");
const shareRound = (i, side = 40) => Link(shareUrl(i), Icon("export", { label: "Compartir mis días por WhatsApp", font: 17, weight: "semibold", color: ink, width: side, height: side, border: { color: { color: ink, opacity: 0.3 }, width: 1 }, clip: "circle" }));
const sharePill = i => Link(shareUrl(i), HStack({ spacing: 6, height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.3 }, width: 1 }, clip: "capsule" }, Icon("export", { font: 17, weight: "semibold", color: ink }), t("Compartir", 15, "semibold", { padding: { trailing: 4 } })));
const ring = { color: ink, border: { color: { color: ink, opacity: 0.3 }, width: 1 }, clip: "circle" };
const stepper = i => VStack({ align: "trailing", spacing: 4 }, t(RIVAL + " " + i.her, 20, "semibold", { contentTransition: "numericText", monospacedDigit: true }),
  HStack({ spacing: 8 }, round("minus", "Quitar un día a " + RIVAL, "rival", { by: -1 }, { ...ring, hidden: i.her === 0 }), round("plus", "Sumar un día a " + RIVAL, "rival", { by: 1 }, { ...ring, hidden: i.her >= i.p.n })));
const top = (i, w, d = 60) => HStack({ spacing: 12, height: 60, width: w, align: "center" }, cat(d, i.lvl),
  VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second("Yo · " + LEVELS[i.lvl]), t(days(i.me), 28, "bold", { contentTransition: "numericText", accentable: true })), stepper(i));
const prize = (i, w) => box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ spacing: 12 }, Icon("fork-knife", { font: 20, color: ground, width: 36, height: 36, background: accent, cornerRadius: 12 }),
  VStack({ align: "leading", spacing: 8, maxWidth: "infinity", frameAlign: "leading" }, t("Premio: " + PRIZE, 15, "semibold", { lineLimit: 2 }), second(i.p.n <= 3 && i.past ? cap(i.past) : "Cierre: " + i.total + " de " + monthName(i.p.year, i.p.month), 13))),
  null);

widget = {
  layout: 2,
  initialState: { days: {}, rival: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    today(ctx) { const i = info(ctx), s = ctx.state, l = new Set(s.days[i.k] ?? []); l.has(i.p.n) ? l.delete(i.p.n) : l.add(i.p.n); s.days = keep({ ...s.days, [i.k]: [...l].sort((a, b) => a - b) }); },
    log(ctx) { const i = info(ctx), s = ctx.state, l = new Set(s.days[i.k] ?? []); l.add(i.p.n); s.days = keep({ ...s.days, [i.k]: [...l].sort((a, b) => a - b) }); },
    scratch(ctx, a) { const i = info(ctx), s = ctx.state; if (a?.m !== i.k || !(a.d >= 1 && a.d <= i.p.n)) return; const l = new Set(s.days[i.k] ?? []); l.has(a.d) ? l.delete(a.d) : l.add(a.d); s.days = keep({ ...s.days, [i.k]: [...l].sort((x, y) => x - y) }); },
    rival(ctx, a) { const i = info(ctx), s = ctx.state; s.rival = keep({ ...s.rival, [i.k]: Math.max(0, Math.min(i.p.n, i.her + (a?.by ?? 1))) }); },
  },
  leftOut: { small: ["scratch", "rival"], medium: ["scratch"], large: ["today"], extraLarge: ["today"] },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, i = info(ctx), root = { ...base, spacing: 0, align: "leading", design: "rounded" };
    if (f === "small") return VStack(root, HStack({ spacing: 4, align: "top" }, VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second("Mis días"), t(i.me, 34, "bold", { contentTransition: "numericText", accentable: true }), second(RIVAL + " " + i.her, 13)),
      cat(52, i.lvl, { margin: { top: -4, trailing: -4 } })), Spacer({ minLength: 8 }), HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, main(i.done ? "Hecho" : "Sellar", "today", {}, { height: 36, padding: { horizontal: 8 }, maxWidth: "infinity" }), shareRound(i, 36)));
    if (f === "medium") return VStack(root, top(i, W - 40, 56), Spacer({ minLength: 8 }),
      HStack({ spacing: 8, align: "center", margin: { trailing: -4, bottom: -4 } }, status(i, { padding: { trailing: 4, bottom: 4 } }), shareRound(i, 36), todayBtn(i, { width: 124, icon: undefined })));
    const line = w => HStack({ spacing: 8, width: w, height: 40 }, status(i), sharePill(i));
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ spacing: 12, align: "leading", width: cw, maxHeight: "infinity", frameAlign: "top" }, top(i, cw), line(cw), duel(i, cw), Spacer({ minLength: 0 }), prize(i, cw)), card(i, cw, H - 40)); }
    if (f === "extraLarge") { const gh = H - 40 - 60 - 12 - 40 - 16 - 44 - 16 - 16 - 84;
      return VStack({ ...root, spacing: 0 }, top(i, W - 40), Spacer({ minLength: 12 }), line(W - 40), Spacer({ minLength: 16 }), duel(i, W - 40), Spacer({ minLength: 16 }), card(i, W - 40, gh), Spacer({ minLength: 16 }), prize(i, W - 40)); }
    return VStack(root, top(i, W - 40), Spacer({ minLength: 6 }), line(W - 40), Spacer({ minLength: 6 }), card(i, W - 40, H - 40 - 60 - 6 - 40 - 6));
  },
  extraWide: ctx => widget.render(ctx),
  // Pantalla bloqueada: encima de la hora (inline), el rectángulo y el círculo debajo de la hora.
  lockScreen: {
    circular: ctx => { const i = info(ctx); return Gauge({ value: i.me, min: 0, max: i.total, valueLabel: String(i.me), label: "Días", style: "circularCapacity" }); },
    rectangular: ctx => { const i = info(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Reto de ejercicio", { font: 15, weight: "semibold", lineLimit: 1 }), Text("Yo " + i.me + " · " + RIVAL + " " + i.her, { font: 15, lineLimit: 1, minScale: 0.6 }), Text(i.me > i.her ? "Vas ganando" : i.me < i.her ? RIVAL + " gana" : "Empate", { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => { const i = info(ctx); return Text("Ejercicio: " + days(i.me), { lineLimit: 1 }); },
  },
  control: ctx => { const i = info(ctx); return { title: "Hice ejercicio", value: days(i.me), icon: "barbell", action: "log" }; },
};
// Guarda solo los últimos 3 meses.
const keep = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-3));
