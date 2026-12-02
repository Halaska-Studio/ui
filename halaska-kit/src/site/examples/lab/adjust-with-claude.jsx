import { useEffect, useMemo, useRef, useState } from "react";
import { AgentGlyph, Card, Text, ThinkingIndicator, usePal, useThemeContext, tokens } from "../../kit";

export const usage = `import { AdjustWithClaude } from "./adjust-with-claude";

// A chart card with a prompt. Ask for a range, a grain or a comparison,
// and the chart morphs to the answer.
<AdjustWithClaude />`;

// ── Data: 120 days of revenue, the same on every load ──
const DAYS = 120;
const DAILY = Array.from({ length: DAYS }, (_, i) => {
  const trend = 1800 + i * 14;
  const week = [0.78, 1.04, 1.1, 1.08, 1.12, 0.96, 0.7][i % 7];
  const wobble = Math.sin(i * 1.7) * 160 + Math.cos(i * 0.6) * 120;
  return Math.round((trend + wobble) * week);
});
const LAST_YEAR = DAILY.map((v, i) => Math.round(v * (0.7 + Math.sin(i * 0.9) * 0.05)));
const MAX_BARS = 30;

function view({ days, grain, compare }) {
  const take = (src) => src.slice(DAYS - days);
  const group = (arr) => {
    const size = grain === "week" ? 7 : grain === "month" ? 30 : 1;
    const out = [];
    for (let i = arr.length; i > 0; i -= size) out.unshift(arr.slice(Math.max(0, i - size), i).reduce((a, b) => a + b, 0));
    return out;
  };
  const bars = group(take(DAILY));
  return { bars, ghost: compare ? group(take(LAST_YEAR)) : null, total: take(DAILY).reduce((a, b) => a + b, 0) };
}

// Reads a request in plain words. A real product would send it to Claude and
// get the same three settings back as a tool call.
function interpret(text, current) {
  const t = text.toLowerCase();
  const next = { ...current, compare: /compar|last year|vs|yoy/.test(t) ? true : /no compar|hide/.test(t) ? false : current.compare };
  const n = t.match(/(\d+)\s*(day|week|month)/);
  if (n) next.days = Math.min(DAYS, Number(n[1]) * (n[2] === "week" ? 7 : n[2] === "month" ? 30 : 1));
  else if (/quarter/.test(t)) next.days = 90;
  else if (/this week|7 days/.test(t)) next.days = 7;
  if (/week/.test(t) && !/this week/.test(t)) next.grain = "week";
  if (/daily|by day|per day/.test(t)) next.grain = "day";
  if (/month/.test(t) && !n) next.grain = "month";
  if (next.days / (next.grain === "week" ? 7 : next.grain === "month" ? 30 : 1) > MAX_BARS) next.grain = "week";
  if (next.grain === "week" && next.days <= 28) next.grain = "day";
  return next;
}

const describe = ({ days, grain, compare }) =>
  `Last ${days} days · ${grain === "day" ? "daily" : grain === "week" ? "weekly" : "monthly"}${compare ? " · vs last year" : ""}`;
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");

// Counts a number to its new value.
function useTween(value, ms = 700) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = performance.now(); const a = from.current;
    let raf;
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

// The script the demo plays on its own, for recording. Typing in the box stops it.
const SCRIPT = ["last 90 days, weekly", "compare to last year", "just the last 14 days, daily"];

// @example Adjust with Claude | Ask the chart for a range, a grain or a comparison, and it morphs to the answer.
export function AdjustWithClaude() {
  const pal = usePal(useThemeContext());
  const [settings, setSettings] = useState({ days: 30, grain: "day", compare: false });
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [auto, setAuto] = useState(true);
  const [round, setRound] = useState(0);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ask = (text) => {
    if (!text.trim()) return;
    setThinking(true);
    later(() => { setSettings((s) => interpret(text, s)); setThinking(false); setDraft(""); }, 1100);
  };

  // Autoplay: type each line, send it, hold, then the next.
  useEffect(() => {
    if (!auto) return;
    let at = 1200;
    SCRIPT.forEach((line) => {
      for (let i = 1; i <= line.length; i++) { const s = line.slice(0, i); later(() => setDraft(s), at); at += 55; }
      at += 450; later(() => ask(line), at);
      at += 3600;
    });
    later(() => { setSettings({ days: 30, grain: "day", compare: false }); }, at);
    later(() => setRound((r) => r + 1), at + 2400);
  }, [auto, round]);

  const { bars, ghost, total } = useMemo(() => view(settings), [settings]);
  const shownTotal = useTween(total);
  const peak = Math.max(...bars, ...(ghost || [0])) * 1.08;
  const stop = () => { if (auto) { timers.current.forEach(clearTimeout); timers.current = []; setAuto(false); setDraft(""); setThinking(false); } };
  const spring = "cubic-bezier(0.34, 1.4, 0.64, 1)";

  return (
    <Card padding={20} style={{ width: 440, maxWidth: "100%" }}>
      <style>{`@media (prefers-reduced-motion: reduce) { .awc * { transition: none !important } }`}</style>
      <div className="awc">
        <Text size="sm" secondary>Revenue</Text>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginTop: 2 }}>
          <span style={{ ...tokens.type.xxl, fontWeight: tokens.weight.semibold, color: pal.text, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>{money(shownTotal)}</span>
          <span key={describe(settings)} style={{ ...tokens.type.xs, fontFamily: tokens.font.mono, color: pal.textTertiary, whiteSpace: "nowrap", animation: "halaska-blur-in 0.4s ease-out both" }}>{describe(settings)}</span>
        </div>

        {/* Bars: always 30 slots. Slots past the current count shrink to nothing, so a change of range morphs instead of redrawing. */}
        <div style={{ position: "relative", height: 150, display: "flex", alignItems: "flex-end", margin: "18px -1.5px 0" }} aria-label={`Revenue chart, ${describe(settings)}`} role="img">
          {Array.from({ length: MAX_BARS }, (_, i) => {
            const on = i < bars.length;
            const h = on ? (bars[i] / peak) * 100 : 0;
            const g = ghost && on ? (ghost[i] / peak) * 100 : 0;
            return (
              <div key={i} style={{ position: "relative", flexGrow: on ? 1 : 0, flexBasis: 0, height: "100%", transition: `flex-grow 0.6s ${spring}`, minWidth: 0 }}>
                <div style={{ position: "absolute", inset: "0 1.5px" }}>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${g}%`, borderRadius: 4, background: pal.border, opacity: ghost && on ? 1 : 0, transition: `height 0.6s ${spring} ${i * 12}ms, opacity 0.4s` }} />
                <div style={{
                  position: "absolute", left: ghost ? "30%" : 0, right: 0, bottom: 0, height: `${h}%`, borderRadius: 4,
                  background: i === bars.length - 1 ? pal.accent : pal.text, opacity: on ? (i === bars.length - 1 ? 1 : 0.85) : 0,
                  transition: `height 0.6s ${spring} ${i * 12}ms, left 0.5s ${spring}, opacity 0.3s, background 0.3s`,
                }} />
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, ...tokens.type.xs, color: pal.textTertiary, fontFamily: tokens.font.mono }}>
          <span>{settings.days} days ago</span><span>Today</span>
        </div>

        {/* The prompt */}
        <form onSubmit={(e) => { e.preventDefault(); stop(); ask(draft); }} style={{
          marginTop: 16, display: "flex", alignItems: "center", gap: 10, height: 42, padding: "0 6px 0 10px", borderRadius: 21,
          background: pal.bgSubtle, boxShadow: `inset 0 0 0 1px ${thinking ? pal.accent : pal.borderSubtle}`, transition: "box-shadow 0.3s",
        }}>
          <AgentGlyph size={22} />
          {thinking
            ? <div style={{ flex: 1, animation: "halaska-fade-in 0.2s both" }}><ThinkingIndicator label="Adjusting the chart" size="sm" /></div>
            : <input value={draft} onChange={(e) => { stop(); setDraft(e.target.value); }} onFocus={stop} placeholder="Ask Claude to adjust this chart" aria-label="Ask Claude to adjust this chart"
                style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", ...tokens.type.sm, color: pal.text, fontFamily: tokens.font.sans }} />}
          <button type="submit" aria-label="Send" disabled={thinking || !draft.trim()} style={{
            width: 30, height: 30, borderRadius: 15, border: "none", cursor: draft.trim() ? "pointer" : "default", display: "inline-flex", alignItems: "center", justifyContent: "center",
            background: draft.trim() && !thinking ? pal.text : pal.bgMuted, color: draft.trim() && !thinking ? pal.bg : pal.textTertiary, transition: "background 0.2s, color 0.2s",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
          </button>
        </form>
      </div>
    </Card>
  );
}
