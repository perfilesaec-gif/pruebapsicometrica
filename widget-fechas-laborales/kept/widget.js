// Fechas laborales Ecuador: el próximo pago de ley (décimos, utilidades, aportes IESS), feriados que no se trasladan y fechas de igualdad de género.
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

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, ES = "es-EC";
const { t, second, hero, pair, chip, box, well, accent, ground, ink, gray, root: base } = system({ ground: P("#FFC79B", "#3C1E01"), well: P("#FFB06E", "#512A01"), ink: P("#321800", "#FEEFE3"), gray: P("#321800BF", "#FEEFE3B8"), accent: P("#6B3900", "#FFB578"), muted: P("#321800B8", "#FEEFE39E") });

// Domingo de Pascua (algoritmo gregoriano), para Carnaval y Viernes Santo.
const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return dayAt(y, Math.floor(n / 31), (n % 31) + 1); };
const month = (m, y) => sayDay(dayAt(y, m, 1), ES, { month: "long" });
const PAGO = "Pago de ley", FER = "Feriado", CONM = "Igualdad";
const yearOf = y => {
  const e = easter(y), out = [
    { name: "Año Nuevo", short: "Año Nuevo", day: dayAt(y, 1, 1), kind: FER },
    { name: "Carnaval", short: "Carnaval", day: e - 48, kind: FER, note: "lunes y martes" },
    { name: "Día Internacional de la Mujer", short: "Día 8M", day: dayAt(y, 3, 8), kind: CONM },
    { name: "Décimo cuarto · Costa", short: "14.º Costa", day: dayAt(y, 3, 15), kind: PAGO, note: "Costa y Galápagos" },
    { name: "Viernes Santo", short: "Viernes Santo", day: e - 2, kind: FER },
    { name: "Pago de utilidades", short: "Utilidades", day: dayAt(y, 4, 15), kind: PAGO, note: "reparto del 15 %" },
    { name: "Décimo cuarto · Sierra", short: "14.º Sierra", day: dayAt(y, 8, 15), kind: PAGO, note: "Sierra y Amazonía" },
    { name: "No violencia contra la mujer", short: "Día 25N", day: dayAt(y, 11, 25), kind: CONM },
    { name: "Décimo tercer sueldo", short: "13.º sueldo", day: dayAt(y, 12, 24), kind: PAGO },
    { name: "Navidad", short: "Navidad", day: dayAt(y, 12, 25), kind: FER }];
  for (let m = 1; m <= 12; m++) out.push({ name: "Aportes al IESS", short: "Aportes IESS", day: dayAt(y, m, 15), kind: PAGO, note: "planilla de " + (m === 1 ? month(12, y - 1) : month(m - 1, y)) });
  return out;
};
const listOf = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), y = partsOf(today).year;
  return [...yearOf(y), ...yearOf(y + 1)].filter(h => h.day >= today && h.day - today <= 366).sort((a, b) => a.day - b.day).slice(0, 24).map(h => ({ ...h, left: h.day - today }));
};
const left = h => (h.left === 0 ? "Hoy" : h.left === 1 ? "Mañana" : h.left + " días");
const date = h => sayDay(h.day, ES, { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
const short = h => sayDay(h.day, ES, { day: "numeric", month: "short" }).replace(/\./g, "");
const meta = h => h.kind + " · " + (h.note || sayDay(h.day, ES, { weekday: "long" }));
const on = { color: ink, minScale: 0.6 };
// El motivo: una hoja de calendario, franja oscura con la fecha sobre la hoja.
const leaf = (head, o, ...page) => VStack({ spacing: 0, background: well, cornerRadius: 16, ...o }, t(head, 15, "bold", { color: ground, height: 30, maxWidth: "infinity", background: accent }), VStack({ spacing: 2, ...FULL }, page));
const days = (h, o) => leaf(date(h), o, second(h.short, 15), t(left(h), 28, "bold", { ...on, contentTransition: "numericText" }));
const stamp = (text, font, o) => chip(text, font, { color: ink, background: well, padding: 0, ...o });
const dates = (ctx, title, font, rows) => List({ id: "fechas", spacing: 0 }, Header({ height: 32, padding: { leading: ctx.family === "medium" || ctx.family === "extraWide" ? 0 : 4 } }, t(title, font, "semibold", { ...LEFT, minScale: 0.8 })), rows);
const top = (next, w) => HStack({ spacing: 16, height: 112, frameAlign: "top", width: w },
  leaf(sayDay(next.day, ES, { month: "short" }).replace(".", ""), { width: 96, height: 96 }, t(partsOf(next.day).n, 34, "bold", on)),
  VStack({ align: "leading", spacing: 6, ...LEFT },
    VStack({ align: "leading", spacing: 2 }, t(next.name, 15, "regular", { color: gray, lineLimit: 2 }), t(left(next), 34, "bold", { contentTransition: "numericText", accentable: true })),
    second(meta(next), 15, { minScale: 0.8 })));
const weeks = (list, w) => { const d = (w - 24) * 4 / 13; return box({ spacing: 8, height: d + 50, width: w }, second("Próximas 52 semanas"), Dots({ data: Array.from({ length: 52 }, (_, i) => (list.some(h => h.kind === PAGO && h.short !== "Aportes IESS" && Math.floor(h.left / 7) === i) ? 1 : list.some(h => Math.floor(h.left / 7) === i && h.kind !== PAGO) ? 0.5 : 0)), columns: 13, gap: 0.6, color: accent, height: d, width: w - 24, label: "Semanas con décimos, utilidades o feriados" })); };

widget = {
  layout: 2,
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, list = listOf(ctx), next = list[0], rest = list.slice(1);
    const root = { ...base, spacing: 0, align: "leading", padding: 0 }, num = { monospacedDigit: true };
    if (f === "small") return VStack(root, dates(ctx, "Próximo", 15, list.map(h => days(h, { height: H - 64 }))));
    if (f === "medium")
      return HStack({ ...root, spacing: 14, align: "top" }, days(next, { width: 130 }),
        dates(ctx, "Luego", 15, rest.map(h => HStack({ spacing: 10, height: (H - 64) / 2, frameAlign: "bottom" }, stamp(short(h).replace(" ", "\n"), 13, { width: 46, height: 42, lineLimit: 2, lineGap: 0, textAlign: "center" }), pair(h.short, left(h), 13, num)))));
    const rowsOf = (w, room) => { const rh = room / Math.min(7, Math.floor(room / 36)); return rest.map(h => HStack({ spacing: 12, height: rh, frameAlign: "bottom", padding: { trailing: 4 }, width: w }, stamp(short(h), 15, { width: 76, height: 28 }), pair(h.short, null, 15), t(left(h), 15, "semibold", num))); };
    if (f === "extraWide") {
      const cw = (W - 64) / 2;
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ spacing: 16, align: "leading", width: cw, maxHeight: "infinity", frameAlign: "top" }, top(next, cw), weeks(list, cw)),
        VStack({ spacing: 0, width: cw, maxHeight: "infinity" }, dates(ctx, "Luego, en días", 17, rowsOf(cw, H - 32 - 32))));
    }
    const xl = f === "extraLarge", wk = xl ? (W - 56) * 4 / 13 + 58 : 0, room = H - 32 - 112 - wk - 32;
    return VStack(root, top(next),
      xl ? VStack({ spacing: 0, margin: { bottom: 8 } }, weeks(list, W - 32)) : null,
      dates(ctx, "Luego, en días", 17, rowsOf(undefined, room)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const h = listOf(ctx)[0]; return VStack({ spacing: 0 }, Icon("calendar", { font: 17 }), Text(h.left === 0 ? "Hoy" : String(h.left), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 }), Text(h.left === 0 ? "" : "días", { font: 13, color: "secondary" })); },
    rectangular: ctx => { const h = listOf(ctx)[0]; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Próxima fecha", { font: 15, weight: "semibold", lineLimit: 1 }), Text(h.name, { font: 15, lineLimit: 1, minScale: 0.6 }), Text(left(h) + " · " + short(h), { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => { const h = listOf(ctx)[0]; return Text(h.short + " · " + (h.left === 0 ? "hoy" : h.left === 1 ? "mañana" : h.left + " d"), { lineLimit: 1 }); },
  },
};
