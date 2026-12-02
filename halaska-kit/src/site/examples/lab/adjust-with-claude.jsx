import { useEffect, useRef, useState } from "react";
import { ThinkingIndicator, usePal, useThemeContext, tokens } from "../../kit";

export const usage = `import { AdjustWithClaude } from "./adjust-with-claude";

// A customer rating card you change by asking. Compare with competitors,
// ask why a day dipped, or widen the range, and the chart answers in place.
<AdjustWithClaude />`;

// ── Data: 30 days of CSAT, the same on every load. Today is a Wednesday. ──
const DAYS = 30;
const WEEKDAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];
const DIP = DAYS - 3; // this week's Monday: a checkout outage
const YOU = Array.from({ length: DAYS }, (_, i) => (i === DIP ? 2.1 : +(4.15 + Math.sin(i * 1.3) * 0.35 + (i / DAYS) * 0.4).toFixed(2)));
const RIVALS = [
  { name: "Northwind", scores: Array.from({ length: DAYS }, (_, i) => +(4.05 + Math.sin(i * 0.7 + 1) * 0.18).toFixed(2)) },
  { name: "Acme", scores: Array.from({ length: DAYS }, (_, i) => +(3.55 + Math.cos(i * 0.5) * 0.22).toFixed(2)) },
];
const RESPONSES = Array.from({ length: DAYS }, (_, i) => 24 + ((i * 7) % 13));
const SLOTS = 10; // dots per day: one per half star
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;

// Reads a request in plain words. A real product sends it to Claude and gets
// these settings back as a tool call.
function interpret(text, s) {
  const t = text.toLowerCase();
  const next = { ...s, explain: false };
  if (/competitor|compare|benchmark|vs/.test(t)) next.rivals = !/hide|remove|without/.test(t);
  if (/why|dip|drop|low|monday/.test(t)) next.explain = true;
  const n = t.match(/(\d+)\s*day/);
  if (n) next.days = Math.max(7, Math.min(DAYS, Number(n[1])));
  else if (/month/.test(t)) next.days = 30;
  else if (/week/.test(t)) next.days = 7;
  return next;
}
const thinkingLabel = (text) => {
  const t = text.toLowerCase();
  if (/competitor|compare|benchmark/.test(t)) return "Pulling competitor benchmarks";
  if (/why|dip|drop/.test(t)) return "Reading Monday's 40 responses";
  return "Updating the range";
};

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

// The script the demo plays by itself, for recording. Clicking the box stops it.
const SCRIPT = ["Compare to my competitors", "Why did Monday dip?", "Show the last 30 days"];
const START = { days: 7, rivals: false, explain: false };

// @example Adjust with Claude | A CSAT card you change by asking: compare with competitors, ask why a day dipped, or widen the range.
export function AdjustWithClaude() {
  const pal = usePal(useThemeContext());
  const [s, setS] = useState(START);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(null);
  const [auto, setAuto] = useState(true);
  const [round, setRound] = useState(0);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ask = (text) => {
    if (!text.trim()) return;
    setThinking(thinkingLabel(text));
    later(() => { setS((x) => interpret(text, x)); setThinking(null); setDraft(""); }, 1300);
  };
  useEffect(() => {
    if (!auto) return;
    let at = 1400;
    SCRIPT.forEach((line) => {
      for (let i = 1; i <= line.length; i++) { const v = line.slice(0, i); later(() => setDraft(v), at); at += 48; }
      at += 500; later(() => ask(line), at); at += 4200;
    });
    later(() => setS(START), at);
    later(() => setRound((r) => r + 1), at + 2200);
  }, [auto, round]);
  const stop = () => { if (auto) { timers.current.forEach(clearTimeout); timers.current = []; setAuto(false); setDraft(""); setThinking(null); } };

  // ── What is on screen ──
  const from = DAYS - s.days;
  const days = YOU.slice(from);
  const score = avg(days);
  const prior = YOU.slice(Math.max(0, from - s.days), from);
  const before = avg(prior.length ? prior : YOU.slice(0, 7));
  const responses = RESPONSES.slice(from).reduce((a, b) => a + b, 0);
  const shown = useTween(score);

  // Chart geometry, in SVG units.
  const W = 560, H = 176, top = 6, bottom = 146, padX = 14;
  const x = (i) => padX + (i * (W - padX * 2)) / (s.days - 1);
  const slotY = (k) => bottom - (k / (SLOTS - 1)) * (bottom - top);
  const y = (v) => slotY(v * 2 - 1);
  const r = s.days > 14 ? 2.4 : 3.6;
  const label = (i) => {
    const d = from + i;
    if (s.days <= 7) return WEEKDAYS[(d + 70 - (DAYS - 1) + 6) % 7];
    const ago = DAYS - 1 - d;
    return ago % 7 === 0 ? (ago === 0 ? "Today" : `${ago}d`) : "";
  };
  const ease = "cubic-bezier(0.2, 0, 0, 1)";
  const focus = s.explain && DIP >= from;

  return (
    <div style={{ width: 600, maxWidth: "100%", padding: "28px 28px 20px", boxSizing: "border-box", borderRadius: 10, background: pal.bgElevated, boxShadow: `0 0 0 1px ${pal.borderSubtle}`, fontFamily: tokens.font.sans }}>
      <style>{`@media (prefers-reduced-motion: reduce) { .awc * { transition: none !important; animation: none !important } }`}</style>
      <div className="awc">
        {/* Score */}
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <span style={{ fontSize: 76, lineHeight: 0.9, fontWeight: 300, letterSpacing: "-0.045em", color: pal.text, fontVariantNumeric: "tabular-nums" }}>{shown.toFixed(1)}</span>
          <div>
            <div style={{ display: "flex", gap: 6 }} role="img" aria-label={`${score.toFixed(1)} out of 5`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} style={{ width: 14, height: 14, borderRadius: 7, background: shown >= n - 0.25 ? pal.text : pal.bgMuted, transition: "background 0.3s" }} />
              ))}
            </div>
            <div key={s.days} style={{ ...tokens.type.sm, color: pal.textSecondary, marginTop: 8, animation: "halaska-blur-in 0.4s ease-out both" }}>
              {score >= before ? "Up" : "Down"} from {before.toFixed(1)} · {responses} responses · last {s.days} days
            </div>
          </div>
        </div>

        {/* Legend, once there is something to tell apart */}
        <div style={{ display: "flex", gap: 18, height: s.rivals ? 18 : 0, marginTop: s.rivals ? 22 : 0, opacity: s.rivals ? 1 : 0, overflow: "hidden", transition: `all 0.45s ${ease}`, ...tokens.type.xs, color: pal.textSecondary }}>
          {[{ name: "You", color: pal.text, solid: true }, { name: "Northwind", color: pal.accent }, { name: "Acme", color: pal.textTertiary }].map((l) => (
            <span key={l.name} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {l.solid
                ? <span style={{ width: 6, height: 6, borderRadius: 3, background: l.color }} />
                : <svg width="18" height="6" aria-hidden="true"><line x1="3" y1="3" x2="15" y2="3" stroke={l.color} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0 6" /></svg>}
              {l.name}
            </span>
          ))}
        </div>

        {/* Chart: one column of dots per day, filled to the day's score */}
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", marginTop: 22, overflow: "visible" }} role="img"
          aria-label={`Daily customer rating, last ${s.days} days${s.rivals ? ", with Northwind and Acme" : ""}`}>
          {Array.from({ length: DAYS }, (_, i) => {
            const on = i < s.days;
            const v = on ? days[i] : 0;
            const filled = Math.round(v * 2);
            const low = on && v < 3;
            const cx = on ? x(i) : W - padX;
            return (
              <g key={i} style={{ opacity: on ? (focus && !low ? 0.3 : 1) : 0, transition: "opacity 0.4s" }}>
                {Array.from({ length: SLOTS }, (_, k) => (
                  <circle key={k} cx={cx} cy={slotY(k)} r={r}
                    fill={k < filled ? (low ? pal.danger : pal.text) : pal.bgMuted}
                    style={{ transition: `cx 0.7s ${ease} ${i * 8}ms, r 0.5s ${ease}, fill 0.35s ${k * 25}ms` }} />
                ))}
                <text x={cx} y={H - 4} textAnchor="middle" fill={pal.textTertiary} fontSize={12}
                  style={{ transition: `x 0.7s ${ease} ${i * 8}ms` }}>{on ? label(i) : ""}</text>
              </g>
            );
          })}
          {/* Competitors: dotted lines drawn left to right */}
          <defs>
            <clipPath id="awc-reveal">
              <rect x="0" y="-20" height={H + 40} width={W} style={{ transform: `scaleX(${s.rivals ? 1 : 0})`, transformOrigin: "0 0", transition: `transform 1.2s ${ease}` }} />
            </clipPath>
          </defs>
          <g clipPath="url(#awc-reveal)" style={{ opacity: focus ? 0.3 : 1, transition: "opacity 0.4s" }}>
            {RIVALS.map((rv, n) => {
              const color = n ? pal.textTertiary : pal.accent;
              const pts = rv.scores.slice(from);
              return (
                <g key={rv.name}>
                  <polyline fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeDasharray="0 6.5"
                    points={pts.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
                </g>
              );
            })}
          </g>
        </svg>

        {/* Claude's answer to "why" */}
        <div style={{ display: "grid", gridTemplateRows: focus ? "1fr" : "0fr", transition: `grid-template-rows 0.45s ${ease}` }}>
          <div style={{ overflow: "hidden" }}>
            <div style={{ display: "flex", gap: 10, alignItems: "baseline", padding: "16px 0 2px", ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.5 }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: pal.danger, flexShrink: 0, transform: "translateY(-1px)" }} />
              <span><span style={{ color: pal.text, fontWeight: tokens.weight.medium }}>Monday, 2.1.</span> Checkout was down for 3 hours. 31 of the 40 low scores mention payment failing.</span>
            </div>
          </div>
        </div>

        {/* Ask */}
        <form onSubmit={(e) => { e.preventDefault(); stop(); ask(draft); }} style={{
          marginTop: 18, display: "flex", alignItems: "center", gap: 12, height: 40, padding: "0 6px 0 12px", borderRadius: 8,
          background: pal.bg, boxShadow: `inset 0 0 0 1px ${thinking ? pal.textTertiary : pal.border}`, transition: "box-shadow 0.3s",
        }}>
          <span aria-hidden="true" style={{ ...tokens.type.xs, fontFamily: tokens.font.mono, color: pal.textTertiary, letterSpacing: "0.06em" }}>ASK</span>
          {thinking
            ? <div key={thinking} style={{ flex: 1, animation: "halaska-fade-in 0.2s both" }}><ThinkingIndicator label={thinking} size="sm" /></div>
            : <input value={draft} onChange={(e) => { stop(); setDraft(e.target.value); }} onFocus={stop} placeholder="Compare, explain or change the range" aria-label="Ask Claude about this chart"
                style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", ...tokens.type.sm, color: pal.text, fontFamily: tokens.font.sans }} />}
          <button type="submit" aria-label="Send" disabled={!!thinking || !draft.trim()} style={{
            height: 28, minWidth: 32, padding: "0 10px", borderRadius: 6, border: "none", cursor: draft.trim() ? "pointer" : "default",
            ...tokens.type.xs, fontFamily: tokens.font.mono,
            background: draft.trim() && !thinking ? pal.text : "transparent", color: draft.trim() && !thinking ? pal.bg : pal.textTertiary,
            transition: "background 0.2s, color 0.2s",
          }}>↵</button>
        </form>
      </div>
    </div>
  );
}
