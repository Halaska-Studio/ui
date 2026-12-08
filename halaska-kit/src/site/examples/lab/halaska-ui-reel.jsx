import { useEffect, useRef, useState } from "react";
import {
  ThemeProvider, BrandProvider, useThemeContext, usePal, tokens,
  ChatInput, ReasoningSteps, TaskList, TraceWaterfall, QuestionCard,
  Card, Heading, Badge, Button, ConfidenceBar, KIT_TYPE_STYLES,
} from "../../kit";

export const usage = `import { HalaskaUIReel } from "./halaska-ui-reel";

// A 30 second tour of the kit for the launch post: five live AI components,
// then one card run through the corners, colours, headline faces and modes.
<HalaskaUIReel />`;

// ── The styles, counted ──
// Corners x colours x headline faces x modes. The colour can be any hex code,
// or none for the greyscale default.
const CORNERS = ["sharp", "tight", "soft", "round"];
const COLORS = [null, "#8b5cf6", "#3b82f6", "#10b981"];
const FACES = Object.keys(KIT_TYPE_STYLES); // clean, editorial, technical
const MODES = ["light", "dark"];
const PRESETS = CORNERS.length * COLORS.length * FACES.length * MODES.length; // 96
const ANY_COLOUR = (16 ** 6 + 1) * CORNERS.length * FACES.length * MODES.length; // 402,653,208

// ── The script, in milliseconds ──
const SCENES = [
  { id: "chat", ms: 3600 },
  { id: "reason", ms: 4600 },
  { id: "tasks", ms: 4400 },
  { id: "trace", ms: 3200 },
  { id: "question", ms: 3000 },
  { id: "styles", ms: 8600 },
  { id: "end", ms: 3200 },
];
const PROMPT = "Refund Acme's duplicate charges";
const W = 360, H = 400;
const fmt = (n) => Math.round(n).toLocaleString("en-US");

function useClock(running = true) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!running) return;
    const start = performance.now(); let raf;
    const step = (now) => { setT(now - start); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running]);
  return t;
}

function ChatScene() {
  const t = useClock();
  // Starts part typed, so the first frame (the thumbnail) is never empty.
  const typed = PROMPT.slice(0, 7 + Math.max(0, Math.floor((t - 200) / 60)));
  return (
    <div style={{ width: W }}>
      <ChatInput value={typed} onChange={() => {}} suggestions={["What's open with Acme?", "Close tickets idle over 30 days"]} placeholder="Ask Alpha about your inbox…" />
    </div>
  );
}

function StylesScene({ setLook }) {
  const pal = usePal(useThemeContext());
  const t = useClock();
  // Four beats of about 1.6s, one per axis, then the count runs up.
  const beat = (from, list, each = 400) => list[Math.min(list.length - 1, Math.max(0, Math.floor((t - from) / each)))];
  const look = {
    radius: beat(300, CORNERS),
    color: t < 1900 ? null : beat(1900, COLORS),
    type: t < 3500 ? "clean" : beat(3500, FACES, 530),
    mode: t < 5100 ? "light" : beat(5100, MODES, 500),
  };
  useEffect(() => { setLook(look); }, [look.radius, look.color, look.type, look.mode]);
  // What the line under the count names: the axis that is changing.
  const axis = t < 1900 ? "4 corner styles" : t < 3500 ? "× 4 colours" : t < 5100 ? "× 3 headline faces" : t < 6000 ? "× 2 modes = 96 styles" : "styles, with any brand colour";
  const p = Math.min(1, Math.max(0, (t - 6000) / 1600));
  // The count multiplies up as each axis is shown: 4, 16, 48, 96.
  const idx = (list, v) => list.indexOf(v) + 1;
  const count = t < 1900 ? Math.max(1, idx(CORNERS, look.radius))
    : t < 3500 ? 4 * idx(COLORS, look.color)
    : t < 5100 ? 16 * idx(FACES, look.type)
    : t < 6000 ? 48 * idx(MODES, look.mode)
    : PRESETS + (ANY_COLOUR - PRESETS) * (1 - Math.pow(1 - p, 3));
  return (
    <div style={{ width: W, display: "flex", flexDirection: "column", gap: 20 }}>
      <Card padding={20}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Badge variant="accent">Needs review</Badge><span style={{ ...tokens.type.sm, color: pal.textSecondary }}>Ticket 4821</span></div>
          <Heading level={4}>Refund request from Acme</Heading>
          <ConfidenceBar value={92} label="Duplicate of #4790" />
          <div style={{ display: "flex", gap: 8 }}><Button variant="primary">Approve refund</Button><Button variant="secondary">Edit reply</Button></div>
        </div>
      </Card>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: tokens.font.sans, fontSize: 40, fontWeight: 500, letterSpacing: "-0.03em", color: pal.text, fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}>{fmt(count)}</div>
        <div key={axis} style={{ ...tokens.type.sm, color: pal.textSecondary, marginTop: 6, animation: "halaska-blur-in 0.4s ease-out both" }}>{axis}</div>
      </div>
    </div>
  );
}

function EndScene() {
  const pal = usePal(useThemeContext());
  return (
    <div style={{ width: W, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ fontFamily: tokens.font.sans, fontSize: 40, fontWeight: 500, letterSpacing: "-0.03em", color: pal.text }}>Halaska UI</div>
      <div style={{ ...tokens.type.md, color: pal.textSecondary, lineHeight: 1.5 }}>90 components and 40 patterns<br />for AI products. Free.</div>
      <div style={{ ...tokens.type.sm, fontFamily: tokens.font.mono, color: pal.textTertiary, marginTop: 8 }}>ui.halaska.com</div>
    </div>
  );
}

// ── The cuts ──
// Each cut has its own camera move, kept small: the outgoing scene leaves one
// way, the next arrives from the other. A few scenes also push in slowly while
// they hold. t: transform, b: blur. "in" is where a scene arrives from,
// "out" where the scene before it leaves to. d: a short wait before a scene
// arrives, so a big change (into or out of dark) reads as two beats.
const CUTS = {
  chat: { in: { t: "scale(1.06)", b: 8 }, out: { t: "scale(0.94)", b: 8 } }, // zoom through, on the loop
  reason: { in: { t: "translateY(36px)", b: 6 }, out: { t: "translateY(-36px)", b: 6 } }, // pan up
  tasks: { in: { t: "translateX(70px)", b: 6 }, out: { t: "translateX(-70px)", b: 6 } }, // pan left
  trace: { in: { t: "scale(0.9)", b: 10 }, out: { t: "scale(1.12)", b: 10 } }, // zoom in through
  question: { in: { t: "scale(1.08)", b: 10 }, out: { t: "scale(0.94)", b: 6 } }, // pull back
  styles: { in: { t: "none", b: 14, d: 150 }, out: { t: "none", b: 14 } }, // plain blur
  end: { in: { t: "translateY(40px)", b: 8, d: 300 }, out: { t: "translateY(-40px)", b: 8 } }, // pan up
};
const DRIFT = { trace: 1.02, question: 1.035, end: 1.05 }; // slow push-in while the scene holds
const CUT_MS = 520;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const REEL_CSS = `
@keyframes reel-in { from { transform: var(--reel-t); filter: blur(var(--reel-b)); opacity: 0 } to { transform: none; filter: blur(0); opacity: 1 } }
@keyframes reel-out { from { transform: none; filter: blur(0); opacity: 1 } to { transform: var(--reel-t); filter: blur(var(--reel-b)); opacity: 0 } }
@keyframes reel-drift { from { transform: scale(1) } to { transform: scale(var(--reel-z)) } }`;
const LOOK = { radius: "tight", color: null, type: "clean" };

function SceneBody({ id, setLook }) {
  if (id === "chat") return <ChatScene />;
  if (id === "reason") return <div style={{ width: W }}><ReasoningSteps stepMs={650} collapsed={false} /></div>;
  if (id === "tasks") return <div style={{ width: W }}><TaskList stepMs={650} /></div>;
  if (id === "trace") return <div style={{ width: 400 }}><TraceWaterfall /></div>;
  if (id === "question") return <div style={{ width: W }}><QuestionCard /></div>;
  if (id === "styles") return <StylesScene setLook={setLook} />;
  return <EndScene />;
}

// @example Halaska UI in 30 seconds | Five live AI components, then one card through every corner, colour, headline face and mode, with the styles counted.
export function HalaskaUIReel() {
  const base = useThemeContext() || "light";
  const [round, setRound] = useState(0);
  const [i, setI] = useState(0);
  const [look, setLook] = useState({ ...LOOK, mode: base });
  const [leaving, setLeaving] = useState(null); // the scene on its way out, frozen in its last look
  const lookRef = useRef(look); lookRef.current = look;
  useEffect(() => {
    const t = setTimeout(() => {
      const id = SCENES[i].id;
      setLeaving({ key: `${round}-${id}`, id, look: id === "styles" ? lookRef.current : { ...LOOK, mode: base }, next: SCENES[(i + 1) % SCENES.length].id });
      if (i === SCENES.length - 1) { setI(0); setRound((r) => r + 1); } else setI(i + 1);
    }, SCENES[i].ms);
    return () => clearTimeout(t);
  }, [i, round]);
  useEffect(() => { if (!leaving) return; const t = setTimeout(() => setLeaving(null), CUT_MS); return () => clearTimeout(t); }, [leaving]);
  const scene = SCENES[i].id;
  const styled = scene === "styles";
  useEffect(() => { if (!styled) setLook({ ...LOOK, mode: base }); }, [styled, base]);
  const current = { key: `${round}-${scene}`, id: scene, look: styled ? look : { ...LOOK, mode: base } };
  const mode = current.look.mode;
  const layers = leaving ? [leaving, current] : [current];

  return (
    <div style={{
      // Fills the stage, so the field can turn dark with the card.
      alignSelf: "stretch", flex: 1, margin: "calc(-1 * min(48px, 6vw))", display: "grid", placeItems: "center", overflow: "hidden",
      background: mode === "dark" ? "#141414" : "#FCFCFC", borderRadius: "0 0 11px 11px", transition: "background 0.45s ease",
    }}>
      <style>{REEL_CSS}</style>
      {layers.map((l) => {
        const out = l === leaving;
        const cut = out ? CUTS[l.next].out : CUTS[l.id].in;
        const first = round === 0 && i === 0 && !out;
        return (
          <div key={l.key} style={{
            gridArea: "1 / 1", height: H, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: out ? "none" : undefined,
            "--reel-t": cut.t, "--reel-b": `${cut.b}px`,
            animation: first ? "none" : `${out ? "reel-out" : "reel-in"} ${CUT_MS}ms ${EASE} ${out ? 0 : cut.d || 0}ms both`,
          }}>
            <div style={DRIFT[l.id] ? { "--reel-z": DRIFT[l.id], animation: `reel-drift ${SCENES.find((x) => x.id === l.id).ms + CUT_MS}ms linear both` } : undefined}>
              <ThemeProvider theme={l.look.mode}>
                <BrandProvider radius={l.look.radius} color={l.look.color ?? undefined} type={l.look.type}>
                  <SceneBody id={l.id} setLook={out ? () => {} : setLook} />
                </BrandProvider>
              </ThemeProvider>
            </div>
          </div>
        );
      })}
    </div>
  );
}
