import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ThemeProvider, BrandProvider, useThemeContext, usePal, tokens, KIT_TYPE_STYLES,
  Card, Heading, Badge, Button, ConfidenceBar, ReasoningSteps, ChatInput, Stepper, InputOTP, AISuggestionBadge, StreamingText,
  TextInput, Select, Checkbox, SwitchToggle, Tabs, SubtleTabs, Stat, Sparkline, Avatar, AvatarGroup,
  Orb, StatusDot, StatusBadge, Calendar, Table, Progress, ProgressCircle, AlertBanner, Toast,
  Slider, SegmentedControl, Rating, Snippet, Kbd, SearchInput, ListItem,
} from "../../kit";

export const usage = `import { HalaskaUIReel } from "./halaska-ui-reel";

// A 21 second tour of the kit, one camera move: an agent thinking, out to a
// canvas of components, into one card as it takes on every colour, corner and
// headline face, then out to the screen it lives in, and into dark mode.
<HalaskaUIReel />`;

// ── The styles, counted ──
// Corners x colours x headline faces x modes. The colour can be any hex code,
// or none for the greyscale default.
const ANY_COLOUR = (16 ** 6 + 1) * 4 * Object.keys(KIT_TYPE_STYLES).length * 2; // 402,653,208

// ── The world: a canvas of tiles, in world pixels ──
const TW = 400, TH = 340, GAP = 40;
const cell = (c, r) => ({ x: c * (TW + GAP), y: r * (TH + GAP) });
const THINK = cell(2, 1), REFUND = cell(3, 2);
const CARD = { x: REFUND.x + 20, y: REFUND.y + 80, w: 360 }; // the refund card
const REFUND_H = 196; // fixed, so restyling never moves anything
// The support screen the card belongs to, drawn around it.
const SCREEN = { x: 700, y: 600, w: 1040, h: 580 };

// ── The script ──
const LOOP = 21000;
// Camera stops: time, the world point in the middle of the frame, and zoom.
const CAMERA = [
  { t: 0, x: THINK.x + TW / 2, y: THINK.y + TH / 2, s: 1.25 },
  { t: 2900, x: THINK.x + TW / 2, y: THINK.y + TH / 2, s: 1.29 },
  { t: 4500, x: 1080, y: 740, s: 0.4 },
  { t: 6000, x: 1200, y: 790, s: 0.38 },
  { t: 7400, x: CARD.x + 180, y: CARD.y + 135, s: 1.08 },
  { t: 14100, x: CARD.x + 180, y: CARD.y + 135, s: 1.12 },
  { t: 15700, x: SCREEN.x + SCREEN.w / 2, y: SCREEN.y + SCREEN.h / 2, s: 0.62 },
  { t: 20300, x: SCREEN.x + SCREEN.w / 2, y: SCREEN.y + SCREEN.h / 2, s: 0.65 },
];
// The card's look over time. Starts on the kit default (greyscale, Tight, Clean).
const clamp = (v) => Math.min(1, Math.max(0, v));
// A quick run of combinations: colour, corners and headline face change
// together every 280ms, ending on violet, Soft and Clean to match the screen.
const COMBOS = [
  ["#10b981", "sharp", "technical"], ["#f43f5e", "round", "editorial"], ["#3b82f6", "soft", "clean"],
  ["#f59e0b", "tight", "technical"], ["#0ea5e9", "round", "clean"], ["#ef4444", "sharp", "editorial"],
  ["#14b8a6", "soft", "technical"], ["#6366f1", "round", "editorial"], ["#f97316", "tight", "clean"],
  ["#ec4899", "sharp", "technical"], [null, "round", "editorial"], ["#84cc16", "soft", "clean"],
  ["#0f766e", "tight", "editorial"], ["#e11d48", "round", "technical"], ["#2563eb", "sharp", "clean"],
  ["#8b5cf6", "soft", "clean"],
].map(([color, radius, type]) => ({ color, radius, type }));
const CYCLE_AT = 7700, CYCLE_MS = 280, CYCLE_END = CYCLE_AT + COMBOS.length * CYCLE_MS;
function lookAt(t) {
  if (t >= 20300) return { color: null, radius: "tight", type: "clean", mode: "light" };
  const combo = t < CYCLE_AT ? { color: null, radius: "tight", type: "clean" } : COMBOS[Math.min(COMBOS.length - 1, Math.floor((t - CYCLE_AT) / CYCLE_MS))];
  return { ...combo, mode: t >= 16800 ? "dark" : "light" };
}
// The count climbs to the 96 built-in styles while the card cycles, then on
// to every brand colour.
function countAt(t) {
  if (t < CYCLE_END) return [Math.max(1, Math.round(96 * clamp((t - CYCLE_AT) / (CYCLE_END - CYCLE_AT)))), "styles"];
  const p = Math.min(1, (t - CYCLE_END - 300) / 1500);
  if (p <= 0) return [96, "styles"];
  return [96 + (ANY_COLOUR - 96) * (1 - Math.pow(1 - p, 3)), "styles, with any brand colour"];
}

const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
function cameraAt(t) {
  const i = CAMERA.findIndex((k) => k.t > t);
  if (i === -1) return CAMERA[CAMERA.length - 1];
  if (i === 0) return CAMERA[0];
  const a = CAMERA[i - 1], b = CAMERA[i], p = ease((t - a.t) / (b.t - a.t));
  // Zoom moves in log space, so zooming in and out feel the same speed.
  return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * p), moving: Math.abs(b.s / a.s - 1) > 0.1 };
}
const fmt = (n) => Math.round(n).toLocaleString("en-US");

// ── Tiles ──
const col = (gap = 14) => ({ display: "flex", flexDirection: "column", gap });
const row = (gap = 8) => ({ display: "flex", alignItems: "center", gap, flexWrap: "wrap" });
function Buttons() {
  return <div style={row()}><Button variant="primary">Approve refund</Button><Button variant="secondary">Edit reply</Button><Button variant="outline">Assign</Button><Button variant="ghost">Skip</Button><Button variant="danger" size="sm">Stop agent</Button></div>;
}
function Switches() {
  const [s, set] = useState({ a: true, b: false, c: true });
  return <div style={col()}><SwitchToggle checked={s.a} onChange={(v) => set({ ...s, a: v })} label="Draft replies automatically" /><SwitchToggle checked={s.b} onChange={(v) => set({ ...s, b: v })} label="Refund without approval" /><Checkbox checked={s.c} onChange={(v) => set({ ...s, c: v })} label="Notify Sam on escalation" /></div>;
}
function People() {
  return <div style={col(16)}><div style={row(12)}><Avatar name="Sam Keller" size={36} /><AvatarGroup names={["Dana Ruiz", "Priya Nair", "Sam Keller", "Alpha Agent"]} max={3} /></div><div style={row(6)}><Badge>Draft</Badge><Badge variant="accent">Alpha</Badge><Badge variant="success">Resolved</Badge><Badge variant="warning">Waiting</Badge><Badge variant="danger">Overdue</Badge></div></div>;
}
function TabsTile() {
  const pal = usePal(useThemeContext()); const [v, set] = useState("Inbox");
  return <div><Tabs tabs={["Inbox", "Issues", "Billing"]} value={v} onChange={set} /><p style={{ ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.6, margin: "14px 0 0" }}>12 open conversations. Three are waiting on a reply from Alpha.</p></div>;
}
function StatTile() {
  return <Card padding={20}><div style={col(12)}><Stat label="Resolved by Alpha" value="184" change="+12%" /><Sparkline data={[12, 18, 15, 22, 19, 27, 31, 28, 36]} width={300} height={56} /></div></Card>;
}
function Confidence() {
  return <div style={col()}><ConfidenceBar value={92} label="Duplicate of #4790" /><ConfidenceBar value={68} label="Billing issue" /><ConfidenceBar value={34} label="Churn risk" /></div>;
}
function Status() {
  return <div style={col(12)}><div><Orb variant="pulse" pill label="Reading ticket #4821" /></div><div><Orb variant="orbit" pill label="Searching Notion runbooks" /></div><div style={row(16)}><StatusDot status="online" label="Alpha online" /><StatusBadge status="success">Synced</StatusBadge></div></div>;
}
function Cal() {
  const [d, set] = useState(() => new Date(2026, 11, 8));
  return <Calendar value={d} onChange={set} />;
}
function TableTile() {
  return <Table columns={["Ticket", "Customer", "Status"]} rows={[["#4821", "Acme", <Badge key="a" variant="warning">Waiting</Badge>], ["#4822", "Lumen Labs", <Badge key="b" variant="accent">Drafted</Badge>], ["#4823", "Fjord Health", <Badge key="c" variant="success">Resolved</Badge>]]} />;
}
function ProgressTile() {
  const pal = usePal(useThemeContext());
  return <div style={{ display: "flex", alignItems: "center", gap: 16 }}><ProgressCircle value={60} size={56} label="60%" /><div style={{ flex: 1, ...col(8) }}><span style={{ ...tokens.type.sm, color: pal.textSecondary }}>Backlog sweep, step 3 of 5</span><Progress value={60} /></div></div>;
}
function Alerts() {
  return <div style={col()}><AlertBanner variant="warning" title="Refund over the cap" description="Brightline asked for $340. Alpha can approve up to $200." /><div><Toast variant="success" icon="✓" message="Sent to Dana for approval" /></div></div>;
}
function Controls() {
  const [v, set] = useState(64); const [m, setM] = useState("Balanced"); const [r, setR] = useState(4);
  return <div style={col(18)}><Slider value={v} onChange={set} label="Autonomy" /><SegmentedControl options={["Careful", "Balanced", "Fast"]} value={m} onChange={setM} /><Rating value={r} onChange={setR} /></div>;
}
function SnippetTile() {
  const pal = usePal(useThemeContext());
  return <div style={col()}><Snippet text="curl -O https://ui.halaska.com/halaska-kit.jsx" style={{ maxWidth: "100%" }} /><div style={{ ...row(6), ...tokens.type.sm, color: pal.textSecondary }}><Kbd>⌘</Kbd><Kbd>K</Kbd><span>opens search</span></div></div>;
}
function Verify() {
  const [code, setCode] = useState("4821");
  return <div style={col(18)}><Stepper steps={["Connect", "Review", "Go live"]} current={1} /><InputOTP length={6} value={code} onChange={setCode} /></div>;
}
function Suggest() {
  return <div style={col(12)}><div><AISuggestionBadge /></div><StreamingText text="Refund the two duplicate charges and send Acme the drafted reply. Both are under the $50 cap." speed={40} /></div>;
}
function Fields() {
  const [n, setN] = useState("Alpha"); const [i, setI] = useState("Intercom");
  return <div style={col(16)}><TextInput label="Agent name" value={n} onChange={setN} /><Select label="Inbox" value={i} onChange={setI} options={["Intercom", "Linear", "Stripe"]} /></div>;
}
function SearchTile() {
  const [q, setQ] = useState("");
  return <div style={col(8)}><SearchInput value={q} onChange={setQ} placeholder="Search tickets" /><ListItem title="Acme" subtitle="Duplicate charge" left={<Avatar name="Acme" size={28} />} /><ListItem title="Lumen Labs" subtitle="Plan downgrade" left={<Avatar name="Lumen Labs" size={28} />} divider={false} /></div>;
}
const THINK_STEPS = [
  { id: "r1", kind: "thought", label: "Three refund requests point at the same invoice run", durationMs: 700 },
  { id: "r2", kind: "search", label: "Searched Stripe for charges on 14 October", detail: "3 duplicates, all under $50", durationMs: 1100 },
  // Runs longer than the reel, so the trace stays in its thinking state: the
  // header never flips to "Thought for…", nothing moves when it would finish.
  { id: "r3", kind: "read", label: "Read the refunds runbook", detail: "Notion · Refunds under the cap", durationMs: 60000 },
];
const TILES = [
  [0, 0, Buttons], [1, 0, Switches], [2, 0, People], [3, 0, TabsTile], [4, 0, StatTile],
  [0, 1, () => <ChatInput suggestions={["What's open with Acme?"]} />], [1, 1, Confidence], [3, 1, Status], [4, 1, Cal],
  [0, 2, TableTile], [1, 2, ProgressTile], [2, 2, Alerts], [4, 2, Controls],
  [0, 3, SnippetTile], [1, 3, Verify], [2, 3, Suggest], [3, 3, SearchTile], [4, 3, Fields],
];

// White tiles on the grey field.
function Frame({ x, y }) {
  const pal = usePal(useThemeContext());
  return <div style={{ position: "absolute", left: x, top: y, width: TW, height: TH, borderRadius: 18, background: pal.bgElevated, boxShadow: `inset 0 0 0 1px ${pal.borderSubtle}` }} />;
}
function Tile({ c, r, Body }) {
  const { x, y } = cell(c, r);
  return (
    <div style={{ opacity: "var(--reel-tiles)" }}>
      <Frame x={x} y={y} />
      <div style={{ position: "absolute", left: x + 20, top: y, width: TW - 40, height: TH, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "100%" }}><Body /></div>
      </div>
    </div>
  );
}

function RefundCard() {
  const pal = usePal(useThemeContext());
  return (
    <Card padding={20} style={{ height: REFUND_H, boxSizing: "border-box" }}>
      <div style={col(14)}>
        <div style={{ ...row(8), height: 22 }}><Badge variant="accent">Needs review</Badge><span style={{ ...tokens.type.sm, color: pal.textSecondary }}>Ticket 4821</span></div>
        {/* A fixed line for the headline, so the card keeps its height and every
            position as the face changes. */}
        <div style={{ height: 30, display: "flex", alignItems: "center", whiteSpace: "nowrap", overflow: "visible" }}><Heading level={4} style={{ margin: 0, whiteSpace: "nowrap" }}>Refund request from Acme</Heading></div>
        <ConfidenceBar value={92} label="Duplicate of #4790" />
        <div style={row(8)}><Button variant="primary">Approve refund</Button><Button variant="secondary">Edit reply</Button></div>
      </div>
    </Card>
  );
}

function Count({ clock }) {
  const pal = usePal(useThemeContext());
  const [[n, label], set] = useState(countAt(0));
  useEffect(() => {
    let raf;
    const tick = () => { set(countAt(clock())); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div style={{ position: "absolute", left: CARD.x, top: CARD.y + 210, width: CARD.w, textAlign: "center", opacity: "var(--reel-count)" }}>
      <div style={{ fontFamily: tokens.font.sans, fontSize: 40, fontWeight: 500, letterSpacing: "-0.03em", color: pal.text, fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}>{fmt(n)}</div>
      <div key={label} style={{ ...tokens.type.sm, color: pal.textSecondary, marginTop: 6, animation: "halaska-blur-in 0.4s ease-out both" }}>{label}</div>
    </div>
  );
}

// The support screen around the card: navigation, the ticket list and the
// ticket itself, with a reply box under the card.
function Screen() {
  const pal = usePal(useThemeContext());
  const [tab, setTab] = useState("Open"); const [q, setQ] = useState("");
  const { x, y, w, h } = SCREEN;
  const nav = [["Inbox", "12"], ["Assigned to me", "4"], ["Refunds", "3"], ["Escalations", null], ["Closed", null]];
  const tickets = [["Acme", "Duplicate charge on 14 Oct", <Badge key="a" variant="accent">Drafted</Badge>], ["Lumen Labs", "Same invoice run, charged twice", <Badge key="b" variant="accent">Drafted</Badge>], ["Fjord Health", "Can we move to annual?", <Badge key="c" variant="warning">Waiting</Badge>], ["Cobalt Dental", "Charged twice this month", <Badge key="d">New</Badge>], ["Brightline", "Refund of $340", <Badge key="e" variant="danger">Over cap</Badge>]];
  const line = `1px solid ${pal.borderSubtle}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 20, background: pal.bgElevated, boxShadow: `inset 0 0 0 1px ${pal.borderSubtle}, 0 30px 80px -40px rgba(0,0,0,0.25)`, overflow: "hidden", opacity: "var(--reel-screen)", display: "grid", gridTemplateColumns: "200px 400px 1fr", gridTemplateRows: "56px 1fr" }}>
      <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", borderBottom: line }}>
        <div style={row(16)}><span style={{ ...tokens.type.md, fontWeight: 600, color: pal.text }}>Support</span><div style={{ width: 280 }}><SearchInput value={q} onChange={setQ} placeholder="Search tickets" /></div></div>
        <div style={row(12)}><StatusDot status="online" label="Alpha online" /><AvatarGroup names={["Dana Ruiz", "Sam Keller", "Priya Nair"]} max={3} /></div>
      </div>
      <div style={{ borderRight: line, padding: 12, ...col(2) }}>
        {nav.map(([name, n], i) => (
          <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, background: i === 2 ? pal.bgSubtle : "transparent", ...tokens.type.sm, color: i === 2 ? pal.text : pal.textSecondary, fontWeight: i === 2 ? 500 : 400 }}>
            <span>{name}</span>{n && <Badge variant={i === 2 ? "accent" : undefined}>{n}</Badge>}
          </div>
        ))}
        <div style={{ marginTop: "auto" }}><Orb variant="pulse" pill label="Alpha is working" /></div>
      </div>
      <div style={{ borderRight: line, padding: "12px 16px", ...col(8) }}>
        <SubtleTabs tabs={["Open", "Waiting", "Closed"]} value={tab} onChange={setTab} />
        <div>
          {tickets.map(([who, what, badge], i) => (
            <div key={who} style={{ borderRadius: 10, background: i === 0 ? pal.bgSubtle : "transparent", padding: "0 8px" }}>
              <ListItem title={who} subtitle={what} left={<Avatar name={who} size={30} />} right={badge} divider={false} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "relative" }}>
        <div style={{ position: "absolute", left: 20, right: 20, top: 24, ...col(8) }}>
          <div style={row(10)}><Avatar name="Acme" size={32} /><div style={col(2)}><span style={{ ...tokens.type.md, fontWeight: 600, color: pal.text }}>Acme</span><span style={{ ...tokens.type.xs, color: pal.textSecondary }}>Duplicate charge on 14 Oct · 3 messages</span></div></div>
          <p style={{ ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.6, margin: "6px 0 0" }}>"We were charged twice for the October invoice. Can you refund the second one?"</p>
        </div>
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 16 }}><ChatInput suggestions={[]} placeholder="Reply to Acme…" models={[]} /></div>
      </div>
    </div>
  );
}

// @example Halaska UI in 21 seconds | One camera move: an agent thinking, out to a canvas of the kit, into one card as it changes colour, corners and headline face, then out to its screen and into dark mode.
export function HalaskaUIReel() {
  const base = useThemeContext() || "light";
  const field = useRef(null), world = useRef(null);
  const start = useRef(performance.now());
  const [round, setRound] = useState(0);
  const [look, setLook] = useState(() => lookAt(0));
  const [fit, setFit] = useState(1);
  const clock = () => (performance.now() - start.current) % LOOP;

  useLayoutEffect(() => {
    const el = field.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setFit(Math.min(e.contentRect.width / 760, e.contentRect.height / 570)));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf, lastKey = "", lastRound = 0;
    const tick = () => {
      const elapsed = performance.now() - start.current;
      const r = Math.floor(elapsed / LOOP), t = elapsed % LOOP;
      if (r !== lastRound) { lastRound = r; setRound(r); }
      const cam = cameraAt(t);
      const w = world.current;
      if (w) {
        w.style.transform = `scale(${cam.s * fit}) translate(${-cam.x}px, ${-cam.y}px)`;
        // Composite while the camera moves, so it stays smooth; re-render sharp when it holds.
        w.style.willChange = cam.moving ? "transform" : "auto";
        const screen = clamp((t - 14200) / 1000);
        w.style.setProperty("--reel-tiles", String(clamp((1 - cam.s) / 0.3) * (1 - screen)));
        w.style.setProperty("--reel-frame", String(clamp((0.9 - cam.s) / 0.3) * (1 - screen)));
        w.style.setProperty("--reel-count", String(clamp((t - 7500) / 400) * (1 - clamp((t - 14000) / 400))));
        w.style.setProperty("--reel-screen", String(screen));
        w.style.setProperty("--reel-canvas", String(1 - screen));
        // Fade out at the end, fade back in at the top of the loop.
        const out = clamp((t - 20300) / 600), back = r > 0 ? clamp(t / 400) : 1;
        // A soft blur dip as the screen turns dark, so the switch reads as one move.
        const dip = clamp(1 - Math.abs(t - 16950) / 320);
        const blur = (out + (1 - back)) * 8 + dip * 5;
        w.style.opacity = String((1 - out) * back * (1 - dip * 0.25));
        w.style.filter = blur > 0.01 ? `blur(${blur}px)` : "none";
      }
      // The field fades to dark with the screen, and back to light at the end.
      if (field.current) {
        const d = clamp((t - 16800) / 600) * (1 - clamp((t - 20300) / 600));
        const c = (a, b) => Math.round(a + (b - a) * d);
        field.current.style.background = base === "dark" ? "#141414" : `rgb(${c(252, 20)}, ${c(252, 20)}, ${c(252, 20)})`;
      }
      const l = lookAt(t), key = JSON.stringify(l);
      if (key !== lastKey) { lastKey = key; setLook(l); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fit]);

  const mode = look.mode === "dark" ? "dark" : base;
  return (
    <div ref={field} style={{
      // Fills the stage, so the field can turn dark with the screen.
      alignSelf: "stretch", flex: 1, margin: "calc(-1 * min(48px, 6vw))", position: "relative", overflow: "hidden",
      background: base === "dark" ? "#141414" : "#FCFCFC", borderRadius: "0 0 11px 11px",
    }}>
      <ThemeProvider theme={mode}>
        <BrandProvider color={look.color ?? undefined} radius={look.radius} type={look.type}>
          <div ref={world} key={round} style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transformOrigin: "0 0" }}>
            {TILES.map(([c, r, Body]) => <Tile key={`${c}-${r}`} c={c} r={r} Body={Body} />)}
            <div style={{ opacity: "var(--reel-canvas)" }}>
              <Frame x={THINK.x} y={THINK.y} />
              <div style={{ position: "absolute", left: THINK.x + 24, top: THINK.y, width: TW - 48, height: TH, display: "flex", alignItems: "center" }}>
                <div style={{ width: "100%" }}><ReasoningSteps steps={THINK_STEPS} collapsed={false} /></div>
              </div>
            </div>
            <Screen />
            <div style={{ opacity: "var(--reel-frame)" }}><Frame x={REFUND.x} y={REFUND.y} /></div>
            <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w }}><RefundCard /></div>
            <Count clock={clock} />
          </div>
        </BrandProvider>
      </ThemeProvider>
    </div>
  );
}
