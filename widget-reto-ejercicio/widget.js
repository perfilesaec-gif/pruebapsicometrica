// Reto de ejercicio en pareja: raspa cada día que entrenas, tu personaje se hace más fuerte, y al final del mes quien tenga más días gana una salida a comer.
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

const P = (light, dark) => ({ light, dark }), ES = "es-EC", RIVAL = "Ella", PRIZE = "una salida a comer";
const { t, second, main, round, box, accent, ground, well, ink, gray, muted, root: base } = system({ ground: P("#03642B", "#01421A"), well: P("#015122", "#003011"), ink: "#FFFFFF", gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: "#EFDD71", muted: P("#FFFFFFBF", "#FFFFFF9E") });
const FOIL = P("#BFD0C4", "#9DB3A5"), DEEP = "#023A19";
const LEVELS = ["Novato", "Calentando", "En forma", "Fuerte", "Bestia", "Leyenda"];
const levelOf = n => (n <= 0 ? 0 : Math.min(5, 1 + Math.floor((n - 1) / 5)));
const mkey = day => { const p = partsOf(day); return p.year + "-" + String(p.month).padStart(2, "0"); };
const monthName = (y, m) => sayDay(dayAt(y, m, 1), ES, { month: "long" });
const info = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), p = partsOf(today), k = mkey(today), s = ctx.state;
  const mine = (s.days?.[k] ?? []).filter(d => d <= p.n), me = mine.length, her = Math.min(s.rival?.[k] ?? 0, p.n), total = daysInMonth(p.year, p.month);
  const prevDay = dayAt(p.year, p.month, 0), pp = partsOf(prevDay), pk = mkey(prevDay), pme = (s.days?.[pk] ?? []).length, pher = s.rival?.[pk] ?? 0;
  const had = pk in (s.days ?? {}) || pk in (s.rival ?? {});
  const past = !had ? null : monthName(pp.year, pp.month) + ": " + (pme > pher ? "ganaste " + pme + " a " + pher : pme < pher ? RIVAL.toLowerCase() + " ganó " + pher + " a " + pme : "empate " + pme + " a " + pher);
  return { today, p, k, mine, me, her, total, left: total - p.n, lvl: levelOf(me), done: mine.includes(p.n), past };
};
const verdict = i => { const d = i.me - i.her, last = i.left === 0 ? "Hoy se define" : "Quedan " + i.left + (i.left === 1 ? " día" : " días");
  return (d > 0 ? "Vas ganando por " + d : d < 0 ? RIVAL + " gana por " + -d : "Empate") + " · " + last; };
const days = n => n + (n === 1 ? " día" : " días");

// El personaje: un gato persa crema, cabeza redonda y peluda, que saca músculo; brazos y bíceps crecen con cada nivel.
const figure = (d, lvl) => { const u = d * (0.8 + 0.04 * lvl), th = u * (0.07 + 0.018 * lvl), b = th * 1.5 + u * 0.02 * lvl, Y = "#F6E7C1";
  const arm = side => [Capsule({ fill: Y, width: u * 0.24, height: th, offset: { x: side * u * 0.27, y: u * 0.08 } }), Capsule({ fill: Y, width: th, height: u * 0.24, offset: { x: side * u * 0.37, y: -u * 0.02 } }),
    Circle({ fill: Y, width: b, height: b, offset: { x: side * u * 0.26, y: u * 0.08 - th * 0.45 } })];
  const ear = side => Path({ d: side < 0 ? [["M", 0, 1], ["L", 0.25, 0], ["L", 1, 0.7], ["Z"]] : [["M", 1, 1], ["L", 0.75, 0], ["L", 0, 0.7], ["Z"]], fill: Y, width: u * 0.14, height: u * 0.13, offset: { x: side * u * 0.13, y: -u * 0.29 } });
  const eye = side => Circle({ fill: DEEP, width: u * 0.06, height: u * 0.06, offset: { x: side * u * 0.08, y: -u * 0.13 } });
  return ZStack({ width: d, height: d, label: "Tu gato persa, nivel " + LEVELS[lvl] },
    Path({ d: [["M", 0.1, 0.9], ["Q", 0.95, 0.95, 0.8, 0.15]], stroke: Y, lineWidth: u * 0.08, lineCap: "round", width: u * 0.26, height: u * 0.3, offset: { x: u * 0.27, y: u * 0.27 } }),
    Ellipse({ fill: Y, width: u * (0.44 + 0.03 * lvl), height: u * 0.4, offset: { y: u * 0.24 } }),
    Capsule({ fill: Y, width: u * 0.13, height: u * 0.08, offset: { x: -u * 0.1, y: u * 0.44 } }), Capsule({ fill: Y, width: u * 0.13, height: u * 0.08, offset: { x: u * 0.1, y: u * 0.44 } }),
    arm(-1), arm(1), ear(-1), ear(1), Circle({ fill: Y, width: u * 0.42, height: u * 0.38, offset: { y: -u * 0.11 } }),
    eye(-1), eye(1), Circle({ fill: "#C97A86", width: u * 0.045, height: u * 0.035, offset: { y: -u * 0.06 } })); };
// Las casillas: plateadas por raspar, amarillas con estrella cuando ya entrenaste, tenues las que vienen.
const scratch = (c, sz, i) => {
  if (!c.inMonth) return Rectangle({ fill: "clear", width: sz, height: sz });
  const isDone = i.mine.includes(c.n), future = c.n > i.p.n, now = c.n === i.p.n;
  if (future) return ZStack({ width: sz, height: sz }, RoundedRectangle({ radius: 8, fill: { color: "#FFFFFF", opacity: 0.12 } }), t(c.n, 13, "regular", { color: muted, monospacedDigit: true }));
  return Button({ action: "scratch", args: { m: i.k, d: c.n } }, ZStack({ width: sz, height: sz, border: now ? { color: "#FFFFFF", width: 2 } : undefined, cornerRadius: 8 },
    RoundedRectangle({ radius: 8, fill: isDone ? accent : FOIL }),
    isDone ? Icon("star", { font: 17, style: "fill", color: DEEP, label: "Día " + c.n + ", entrenado" }) : t(c.n, 13, "semibold", { color: DEEP, monospacedDigit: true, label: "Día " + c.n + ", por raspar" })));
};
const grid = (i, w, h) => { const rows = monthGrid(i.p.year, i.p.month, 1), gap = 8, sz = Math.floor(Math.min((w - 6 * gap) / 7, (h - (rows.length - 1) * gap) / rows.length));
  return VStack({ spacing: gap, width: w, height: h, frameAlign: "center" }, rows.map(r => HStack({ spacing: gap }, r.map(c => scratch(c, sz, i))))); };
const todayBtn = (i, o = {}) => main(i.done ? "Hoy, hecho" : "Raspar hoy", "today", {}, { icon: i.done ? "check" : "barbell", height: 36, padding: { horizontal: 12 }, maxWidth: "infinity", ...o });
const stepper = i => VStack({ align: "trailing", spacing: 4 }, t(RIVAL + " " + i.her, 20, "semibold", { contentTransition: "numericText", monospacedDigit: true }),
  HStack({ spacing: 8 }, round("minus", "Quitar un día a " + RIVAL, "rival", { by: -1 }, { color: ink, border: { color: { color: "#FFFFFF", opacity: 0.35 }, width: 1 }, clip: "circle", hidden: i.her === 0 }),
    round("plus", "Sumar un día a " + RIVAL, "rival", { by: 1 }, { color: ink, border: { color: { color: "#FFFFFF", opacity: 0.35 }, width: 1 }, clip: "circle", hidden: i.her >= i.p.n })));
const top = (i, w) => HStack({ spacing: 12, height: 60, width: w, align: "center" }, figure(60, i.lvl),
  VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second("Yo · " + LEVELS[i.lvl]), t(days(i.me), 28, "bold", { contentTransition: "numericText", accentable: true })), stepper(i));
const prize = (i, w) => box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ spacing: 12 }, Icon("fork-knife", { font: 20, color: accent, width: 36, height: 36, background: ground, cornerRadius: 12 }),
  VStack({ align: "leading", spacing: 8, maxWidth: "infinity", frameAlign: "leading" }, t("Premio: " + PRIZE, 15, "semibold", { lineLimit: 2 }), second("Gana quien tenga más días el " + i.total + " de " + monthName(i.p.year, i.p.month), 13, { lineLimit: 2 }))),
  i.past ? second(i.past[0].toUpperCase() + i.past.slice(1), 13) : null);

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
    if (f === "small") return VStack(root, HStack({ spacing: 4, align: "top" }, VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second("Mis días"), t(i.me, 34, "bold", { contentTransition: "numericText", accentable: true })),
      HStack({ margin: { top: -4, trailing: -4 } }, figure(60, i.lvl))), Spacer({ minLength: 8 }), HStack({ margin: { horizontal: -4, bottom: -4 } }, todayBtn(i, { icon: undefined })));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "center" }, HStack({ margin: { vertical: -4, leading: -4 } }, figure(H - 40, i.lvl)),
      VStack({ spacing: 0, ...FULL, align: "leading" }, HStack({ spacing: 8, align: "top" }, VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second(LEVELS[i.lvl]), t(days(i.me), 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8 })), stepper(i)),
        Spacer({ minLength: 8 }), HStack({ margin: { trailing: -4, bottom: -4 } }, todayBtn(i))));
    const line = (w) => second(i.p.n <= 3 && i.past ? i.past[0].toUpperCase() + i.past.slice(1) : verdict(i), 13, { width: w, frameAlign: "leading", height: 18 });
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ spacing: 12, align: "leading", width: cw, maxHeight: "infinity", frameAlign: "top" }, top(i, cw), line(cw), Spacer({ minLength: 0 }), prize(i, cw)), grid(i, cw, H - 40)); }
    const xl = f === "extraLarge", gh = xl ? 256 : H - 40 - 60 - 8 - 18 - 8;
    return VStack(root, top(i, W - 40), Spacer({ minLength: 8 }), line(W - 40), Spacer({ minLength: 8 }), grid(i, W - 40, gh), xl ? Spacer({ minLength: 16 }) : null, xl ? prize(i, W - 40) : null);
  },
  extraWide: ctx => widget.render(ctx),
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
