import { useEffect, useRef, useState } from "react";
import { ThinkingIndicator, usePal, useThemeContext, tokens } from "../../kit";

export const usage = `import { AdjustWithClaude } from "./adjust-with-claude";

// A customer satisfaction card you change by talking to it. Ask for a range or a
// segment, or to compare segments, and the chart answers in place.
<AdjustWithClaude />`;

// ── Data: 90 days of CSAT for paid and free plans, the same on every load ──
const DAYS = 90;
const TODAY = new Date(2026, 11, 2);
const PAID = Array.from({ length: DAYS }, (_, i) => +(4.35 + Math.sin(i * 1.3) * 0.3 + (i / DAYS) * 0.25).toFixed(2));
const FREE = Array.from({ length: DAYS }, (_, i) => +(3.6 + Math.cos(i * 0.9) * 0.45 + (i / DAYS) * 0.15 - (i === DAYS - 3 ? 1.4 : 0)).toFixed(2));
const PAID_N = Array.from({ length: DAYS }, (_, i) => 9 + ((i * 5) % 7));
const FREE_N = Array.from({ length: DAYS }, (_, i) => 14 + ((i * 3) % 9));
const SLOTS = 10; // dots per column: one per 10% of customers satisfied
// CSAT: the share of responses rated 4 or 5 out of 5, from 0 to 1.
const satisfied = (avg) => Math.min(0.98, Math.max(0.2, (avg - 2.2) / 2.6));
const MAX_COLS = 30;
const sum = (a) => a.reduce((x, y) => x + y, 0);

// The columns for a range: daily up to 30 days, weekly beyond.
function columns(days) {
  const from = DAYS - days, step = days > 30 ? 7 : 1, out = [];
  for (let end = DAYS; end > from; end -= step) {
    const start = Math.max(from, end - step), idx = Array.from({ length: end - start }, (_, k) => start + k);
    const pn = sum(idx.map((i) => PAID_N[i])), fn = sum(idx.map((i) => FREE_N[i]));
    const paid = satisfied(sum(idx.map((i) => PAID[i] * PAID_N[i])) / pn), free = satisfied(sum(idx.map((i) => FREE[i] * FREE_N[i])) / fn);
    const date = new Date(TODAY); date.setDate(date.getDate() - (DAYS - end));
    out.unshift({ paid, free, all: (paid * pn + free * fn) / (pn + fn), pn, fn, date });
  }
  return out;
}

// Reads a request in plain words. A real product sends it to Claude and gets
// these settings back as a tool call.
function interpret(text, s) {
  const t = text.toLowerCase(), next = { ...s };
  const n = t.match(/(\d+|three|two|one|six)\s*(day|week|month)/);
  if (n) {
    const num = { one: 1, two: 2, three: 3, six: 6 }[n[1]] || Number(n[1]);
    next.days = Math.max(7, Math.min(DAYS, num * (n[2] === "month" ? 30 : n[2] === "week" ? 7 : 1)));
  } else if (/quarter/.test(t)) next.days = 90;
  if (/compar|versus|vs\.?|against/.test(t) && /free|paid/.test(t)) next.segment = "compare";
  else if (/paid|paying/.test(t)) next.segment = "paid";
  else if (/free/.test(t)) next.segment = "free";
  else if (/everyone|all customers|reset/.test(t)) next.segment = "all";
  return next;
}

function useTween(value, ms = 700) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now(); const a = from.current; let raf;
    const step = (now) => {
      const p = Math.min(1, (now - start) / ms); const e = 1 - Math.pow(1 - p, 3);
      const v = a + (value - a) * e; setShown(v); from.current = v;
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}

function Wave({ color }) {
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", gap: 2, height: 16 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} style={{ width: 2, height: 14, borderRadius: 1, background: color, transformOrigin: "center", animation: `awc-wave 0.9s ease-in-out ${i * 0.12}s infinite` }} />
      ))}
    </span>
  );
}

// A quiet outline chip: it labels, it is not a control. Its text blurs in when it changes.
function Chip({ pal, k, icon, children }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 20, padding: "0 7px", borderRadius: 5, boxShadow: `inset 0 0 0 1px ${pal.border}`, color: pal.textSecondary, ...tokens.type.xs, lineHeight: "20px", whiteSpace: "nowrap" }}>
      {icon}<span key={k} style={{ animation: "halaska-blur-in 0.4s ease-out both" }}>{children}</span>
    </span>
  );
}

// What the demo says by itself, for recording. Clicking the box or the mic stops it.
const SCRIPT = ["Show me the past 3 months", "Just the customers on paid plans", "Compare that to the free plan"];
const START = { days: 14, segment: "all" };
const SEGMENT_LABEL = { all: "All customers", paid: "Paid plans", free: "Free plan" };

// @example Adjust with Claude | A customer satisfaction card you change by talking to it: a range, a segment, or paid against free.
export function AdjustWithClaude() {
  const pal = usePal(useThemeContext());
  const [s, setS] = useState(START);
  const [draft, setDraft] = useState("");
  const [mode, setMode] = useState("idle"); // idle | listening | thinking
  const [auto, setAuto] = useState(true);
  const [round, setRound] = useState(0);
  const timers = useRef([]);
  const speech = useRef(null);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => { timers.current.forEach(clearTimeout); speech.current?.abort?.(); }, []);

  const ask = (text) => {
    if (!text.trim()) { setMode("idle"); return; }
    setMode("thinking");
    later(() => { setS((x) => interpret(text, x)); setMode("idle"); setDraft(""); }, 1000);
  };
  useEffect(() => {
    if (!auto) return;
    let at = 1400;
    SCRIPT.forEach((line) => {
      later(() => { setDraft(""); setMode("listening"); }, at); at += 600;
      const words = line.split(" ");
      words.forEach((_, i) => { const v = words.slice(0, i + 1).join(" "); later(() => setDraft(v), at); at += 230; });
      at += 600; later(() => ask(line), at); at += 4200;
    });
    later(() => setS(START), at);
    later(() => setRound((r) => r + 1), at + 2000);
  }, [auto, round]);
  const stop = () => { if (auto) { timers.current.forEach(clearTimeout); timers.current = []; setAuto(false); setDraft(""); setMode("idle"); } };

  // The mic uses the browser's speech recognition where there is one.
  const listen = () => {
    stop();
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) { setMode("idle"); return; }
    const rec = new SR(); speech.current = rec;
    rec.interimResults = true; rec.lang = "en-US";
    let said = "";
    rec.onresult = (e) => { said = Array.from(e.results).map((r) => r[0].transcript).join(""); setDraft(said); };
    rec.onend = () => ask(said);
    rec.onerror = () => setMode("idle");
    setDraft(""); setMode("listening"); rec.start();
  };

  // ── What is on screen ──
  const cols = columns(s.days);
  const n = cols.length;
  const key = s.segment === "free" ? "free" : s.segment === "all" ? "all" : "paid";
  const score = sum(cols.map((c) => c[key] * (key === "free" ? c.fn : key === "paid" ? c.pn : c.pn + c.fn))) / sum(cols.map((c) => (key === "free" ? c.fn : key === "paid" ? c.pn : c.pn + c.fn)));
  const freeScore = sum(cols.map((c) => c.free * c.fn)) / sum(cols.map((c) => c.fn));
  const responses = sum(cols.map((c) => (key === "free" ? c.fn : key === "paid" ? c.pn : c.pn + c.fn)));
  const shown = useTween(score);
  const shownFree = useTween(freeScore);
  const compare = s.segment === "compare";

  // Chart geometry, in SVG units. The card never changes height.
  const W = 320, H = 140, top = 4, bottom = 118, padX = 8;
  const colX = (i) => padX + (n === 1 ? 0 : (i * (W - padX * 2)) / (n - 1));
  const gap = Math.min(5, ((W - padX * 2) / Math.max(1, n - 1)) * 0.22);
  const slotY = (k) => bottom - (k / (SLOTS - 1)) * (bottom - top);
  const r = n > 14 ? 1.9 : 2.7;
  const label = (i) => {
    const d = cols[i].date;
    if (s.days <= 14) return i % 2 === n % 2 ? "" : d.toLocaleDateString("en-US", { weekday: "short" });
    return d.getDate() <= 7 || i === n - 1 ? (i === n - 1 ? "Now" : d.toLocaleDateString("en-US", { month: "short" })) : "";
  };
  const ease = "cubic-bezier(0.2, 0, 0, 1)";
  const freeColor = pal.accent;

  // When the data changes, the new fill sweeps across as a wave: left to right, bottom dot first.
  const dotColumn = (cx, v, color, visible, i, show) => {
    const filled = Math.round(v * SLOTS);
    return Array.from({ length: SLOTS }, (_, k) => (
      <circle key={k} cx={cx} cy={slotY(k)} r={r}
        fill={k < filled ? color : pal.bgMuted}
        style={{ opacity: visible ? 1 : 0, transition: `cx 0.6s ${ease} ${i * 10}ms, r 0.5s ${ease}, fill 0.4s ${ease} ${show ? i * 16 + k * 14 : 0}ms, opacity 0.35s ${ease} ${i * 12}ms` }} />
    ));
  };

  return (
    <div style={{ width: 360, maxWidth: "100%", height: 368, padding: "34px 24px 18px", boxSizing: "border-box", borderRadius: 10, background: pal.bgElevated, boxShadow: `0 0 0 1px ${pal.borderSubtle}, 0 8px 24px rgba(0,0,0,0.04)`, fontFamily: tokens.font.sans, display: "flex", flexDirection: "column" }}>
      <style>{`
        @keyframes awc-wave { 0%, 100% { transform: scaleY(0.25) } 50% { transform: scaleY(1) } }
        @media (prefers-reduced-motion: reduce) { .awc * { transition: none !important; animation: none !important } }
      `}</style>
      <div className="awc" style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
        {/* Score */}
        <div style={{ display: "flex", alignItems: "center", gap: 20, height: 56 }}>
          <span style={{ fontSize: 44, lineHeight: 0.9, fontWeight: 300, letterSpacing: "-0.045em", color: pal.text, fontVariantNumeric: "tabular-nums" }}>{Math.round(shown * 100)}<span style={{ fontSize: 22, marginLeft: 2, letterSpacing: 0 }}>%</span></span>
          <div style={{ minWidth: 0 }}>
            <div style={{ ...tokens.type.sm, fontWeight: tokens.weight.medium, color: pal.text }}>Customer satisfaction</div>
            {/* What the number covers: who, and over what time */}
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <Chip pal={pal} k={s.segment}>{compare ? "Paid vs free" : SEGMENT_LABEL[s.segment]}</Chip>
              <Chip pal={pal} k={s.days} icon={
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" />
                </svg>}>{s.days > 30 ? `${Math.round(s.days / 30)} months` : `${s.days} days`}</Chip>
            </div>
          </div>
        </div>

        {/* Key: always the same height, so nothing below moves */}
        <div style={{ display: "flex", gap: 14, height: 16, marginTop: 26, ...tokens.type.xs, color: pal.textTertiary }}>
          {[{ name: s.segment === "free" ? "Free plan" : compare || s.segment === "paid" ? "Paid plans" : "All customers", color: s.segment === "free" ? freeColor : pal.text, on: true },
            { name: "Free plan", color: freeColor, on: compare, score: compare ? Math.round(shownFree * 100) : null }].map((l, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6, opacity: l.on ? 1 : 0, transform: l.on ? "none" : "translateX(-4px)", transition: `all 0.4s ${ease}` }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: l.color, transition: "background 0.3s" }} />{l.name}
              {l.score != null && <span style={{ color: l.color, fontVariantNumeric: "tabular-nums" }}>{l.score}%</span>}
            </span>
          ))}
          <span key={`${s.days}-${s.segment}`} style={{ marginLeft: "auto", fontVariantNumeric: "tabular-nums", animation: "halaska-fade-in 0.4s ease-out both" }}>
            {(compare ? sum(cols.map((c) => c.pn + c.fn)) : responses).toLocaleString("en-US")} responses
          </span>
        </div>

        {/* Chart: a column of dots per day or week. Compared, each splits into paid and free. */}
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", marginTop: 12, overflow: "visible" }} role="img"
          aria-label={`Customer satisfaction, ${SEGMENT_LABEL[s.segment] || "paid against free"}, last ${s.days} days`}>
          {Array.from({ length: MAX_COLS }, (_, i) => {
            const on = i < n, c = cols[Math.min(i, n - 1)];
            const cx = on ? colX(i) : W - padX;
            const mainV = on ? c[key] : 0;
            const low = on && !compare && mainV < 0.6;
            const mainColor = s.segment === "free" ? freeColor : low ? pal.danger : pal.text;
            return (
              <g key={i}>
                {dotColumn(compare ? cx - gap : cx, mainV, mainColor, on, i, true)}
                {dotColumn(compare ? cx + gap : cx, on ? c.free : 0, freeColor, on && compare, i, compare)}
                <text x={cx} y={H - 2} textAnchor="middle" fill={pal.textTertiary} fontSize={10.5}
                  style={{ transition: `x 0.6s ${ease} ${i * 10}ms` }}>{on ? label(i) : ""}</text>
              </g>
            );
          })}
        </svg>

        <div style={{ flex: 1 }} />

        {/* Ask: talk or type */}
        <form onSubmit={(e) => { e.preventDefault(); stop(); ask(draft); }} style={{
          display: "flex", alignItems: "center", gap: 10, height: 38, padding: "0 4px 0 12px", borderRadius: 8,
          background: pal.bg, boxShadow: `inset 0 0 0 1px ${mode === "idle" ? pal.border : pal.textTertiary}`, transition: "box-shadow 0.3s",
        }}>
          {mode === "thinking"
            ? <div style={{ flex: 1, animation: "halaska-fade-in 0.2s both" }}><ThinkingIndicator label="Updating the chart" size="sm" /></div>
            : mode === "listening"
              ? <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, ...tokens.type.sm, color: pal.text, whiteSpace: "nowrap", overflow: "hidden" }} aria-live="polite">
                  {draft ? <span>{draft}</span> : <span style={{ color: pal.textTertiary }}>Listening…</span>}
                </div>
              : <input value={draft} onChange={(e) => { stop(); setDraft(e.target.value); }} onFocus={stop} placeholder="Say or type “Show me…”" aria-label="Ask Claude about this chart"
                  style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", ...tokens.type.sm, color: pal.text, fontFamily: tokens.font.sans }} />}
          <button type="button" onClick={mode === "listening" && !auto ? () => speech.current?.stop() : listen} aria-label={mode === "listening" ? "Stop listening" : "Talk"} aria-pressed={mode === "listening"} style={{
            width: mode === "listening" ? 40 : 30, height: 30, borderRadius: 6, border: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center",
            background: mode === "listening" ? pal.text : "transparent", color: mode === "listening" ? pal.bg : pal.textSecondary, transition: "background 0.2s, color 0.2s, width 0.25s",
          }}>
            {/* While it listens, the button itself shows the voice coming in */}
            {mode === "listening" ? <Wave color={pal.bg} /> : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
              </svg>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
