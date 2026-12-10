import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ThemeProvider, BrandProvider, useThemeContext, usePal, tokens, KIT_TYPE_STYLES,
  Card, Heading, Badge, Button, ConfidenceBar, ReasoningSteps, ChatInput, Stepper, InputOTP, AISuggestionBadge, StreamingText,
  TextInput, Select, Checkbox, SwitchToggle, Tabs, SubtleTabs, Stat, Sparkline, Avatar, AvatarGroup,
  Orb, StatusDot, StatusBadge, Calendar, Table, Progress, ProgressCircle, AlertBanner, Toast,
  Slider, SegmentedControl, Rating, Snippet, Kbd, SearchInput, ListItem,
} from "../../kit";

export const usage = `import { HalaskaUIReel } from "./halaska-ui-reel";

// A 14 second tour of the kit, one camera move: an agent thinking, out to a
// canvas of components, into one card as it takes on every colour, corner and
// headline face, then out to the screen it lives in, and into dark mode.
<HalaskaUIReel />`;

// ── The styles, counted ──
// Corners x colours x headline faces x modes. The colour can be any hex code,
// or none for the greyscale default.
const ANY_COLOUR = (16 ** 6 + 1) * 4 * Object.keys(KIT_TYPE_STYLES).length * 2; // 402,653,208

// ── Logos ──
// Well-known companies as the workspace and its customers, so the screen reads
// like a real product. Marks from Simple Icons (CC0); the brands belong to
// their owners, and none of them use or endorse the kit.
const LOGOS = {
  anthropic: { hex: "#191919", path: "M17.3041 3.541h-3.6718l6.696 16.918H24Zm-10.6082 0L0 20.459h3.7442l1.3693-3.5527h7.0052l1.3693 3.5528h3.7442L10.5363 3.5409Zm-.3712 10.2232 2.2914-5.9456 2.2914 5.9456Z" },
  linear: { hex: "#5E6AD2", path: "M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z" },
  vercel: { hex: "#000000", path: "m12 1.608 12 20.784H0Z" },
  raycast: { hex: "#FF6363", path: "M6.004 15.492v2.504L0 11.992l1.258-1.249Zm2.504 2.504H6.004L12.008 24l1.253-1.253zm14.24-4.747L24 11.997 12.003 0 10.75 1.251 15.491 6h-2.865L9.317 2.692 8.065 3.944l2.06 2.06H8.691v9.31H18v-1.432l2.06 2.06 1.252-1.252-3.312-3.32V8.506ZM6.63 5.372 5.38 6.625l1.342 1.343 1.251-1.253Zm10.655 10.655-1.247 1.251 1.342 1.343 1.253-1.251zM3.944 8.059 2.692 9.31l3.312 3.314v-2.506zm9.936 9.937h-2.504l3.314 3.312 1.25-1.252z" },
  notion: { hex: "#000000", path: "M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z" },
  supabase: { hex: "#3FCF8E", path: "M11.9 1.036c-.015-.986-1.26-1.41-1.874-.637L.764 12.05C-.33 13.427.65 15.455 2.409 15.455h9.579l.113 7.51c.014.985 1.259 1.408 1.873.636l9.262-11.653c1.093-1.375.113-3.403-1.645-3.403h-9.642z" },
};
function Logo({ id, size = 30, radius }) {
  const { hex, path } = LOGOS[id];
  return (
    <span aria-label={id} style={{ width: size, height: size, flexShrink: 0, borderRadius: radius ?? Math.round(size * 0.28), background: hex, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox="0 0 24 24" width={Math.round(size * 0.56)} height={Math.round(size * 0.56)} fill="#fff" aria-hidden="true"><path d={path} /></svg>
    </span>
  );
}
const WORKSPACE = "anthropic";
function WorkspaceName() {
  const pal = usePal(useThemeContext());
  return <><Logo id={WORKSPACE} size={22} radius={6} /><span style={{ ...tokens.type.sm, fontWeight: 500, color: pal.text }}>Anthropic</span></>;
}
const CUSTOMERS = [["linear", "Linear"], ["raycast", "Raycast"], ["notion", "Notion"], ["supabase", "Supabase"], ["vercel", "Vercel"]];

// ── The world: a canvas of tiles, in world pixels ──
const TW = 400, TH = 340, GAP = 40;
const cell = (c, r) => ({ x: c * (TW + GAP), y: r * (TH + GAP) });
const THINK = cell(2, 1), REFUND = cell(3, 2);
const CARD = { x: REFUND.x + 20, y: REFUND.y + 80, w: 360 }; // the refund card
const REFUND_H = 196; // fixed, so restyling never moves anything
const BTN_SLOT = 137; // "Approve refund" (127px in every face) plus a 10px gap
// The support screen the card belongs to, drawn around it.
const SCREEN = { x: 700, y: 600, w: 1040, h: 580 };

// ── The script ──
const LOOP = 14200;
// Camera stops: time, the world point in the middle of the frame, and zoom.
const CAMERA = [
  { t: 0, x: THINK.x + TW / 2, y: THINK.y + TH / 2, s: 1.25 },
  { t: 2400, x: THINK.x + TW / 2, y: THINK.y + TH / 2, s: 1.28 },
  { t: 3400, x: 1080, y: 740, s: 0.4 },
  { t: 4300, x: 1200, y: 790, s: 0.38 },
  { t: 5300, x: CARD.x + 180, y: CARD.y + 135, s: 1.08 },
  { t: 9400, x: CARD.x + 180, y: CARD.y + 135, s: 1.12 },
  { t: 10500, x: SCREEN.x + SCREEN.w / 2, y: SCREEN.y + SCREEN.h / 2, s: 0.62 },
  { t: 13500, x: SCREEN.x + SCREEN.w / 2, y: SCREEN.y + SCREEN.h / 2, s: 0.64 },
];
// The card's look over time. Starts on the kit default (greyscale, Tight, Clean).
const clamp = (v) => Math.min(1, Math.max(0, v));
// A quick run of combinations: colour, corners and headline face change
// together every 160ms, ending on violet, Soft and Clean to match the screen.
const COMBOS = [
  ["#10b981", "sharp", "technical"], ["#f43f5e", "round", "editorial"], ["#3b82f6", "soft", "clean"],
  ["#f59e0b", "tight", "technical"], ["#0ea5e9", "round", "clean"], ["#ef4444", "sharp", "editorial"],
  ["#14b8a6", "soft", "technical"], ["#6366f1", "round", "editorial"], ["#f97316", "tight", "clean"],
  ["#ec4899", "sharp", "technical"], [null, "round", "editorial"], ["#84cc16", "soft", "clean"],
  ["#0f766e", "tight", "editorial"], ["#e11d48", "round", "technical"], ["#2563eb", "sharp", "clean"],
  ["#8b5cf6", "soft", "clean"],
].map(([color, radius, type]) => ({ color, radius, type }));
const CYCLE_AT = 5500, CYCLE_MS = 160, CYCLE_END = CYCLE_AT + COMBOS.length * CYCLE_MS;
function lookAt(t) {
  return t < CYCLE_AT ? { color: null, radius: "tight", type: "clean" } : COMBOS[Math.min(COMBOS.length - 1, Math.floor((t - CYCLE_AT) / CYCLE_MS))];
}
// Dark mode is one crossfade of the whole frame, and the loop ends on a fade
// to the grey field, so nothing ever switches on its own.
const DARK_AT = 11100, DARK_MS = 600, OUT_AT = 13500, OUT_MS = 550, IN_MS = 400;
const darkAt = (t) => ease(clamp((t - DARK_AT) / DARK_MS));
// The count climbs to the 96 built-in styles while the card cycles, then on
// to every brand colour.
function countAt(t) {
  if (t < CYCLE_END) return [Math.max(1, Math.round(96 * clamp((t - CYCLE_AT) / (CYCLE_END - CYCLE_AT)))), "styles"];
  const p = Math.min(1, (t - CYCLE_END - 150) / 1000);
  if (p <= 0) return [96, "styles"];
  return [96 + (ANY_COLOUR - 96) * (1 - Math.pow(1 - p, 3)), "styles, with any brand colour"];
}

const ease = (p) => (p < 0.5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2); // quart in-out: quick in the middle, soft at the ends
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
  return <Table columns={["Ticket", "Customer", "Status"]} rows={[["#4821", "Linear", <Badge key="a" variant="warning">Waiting</Badge>], ["#4822", "Raycast", <Badge key="b" variant="accent">Drafted</Badge>], ["#4823", "Notion", <Badge key="c" variant="success">Resolved</Badge>]]} />;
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
  return <div style={col(12)}><div><AISuggestionBadge /></div><StreamingText text="Refund the two duplicate charges and send Linear the drafted reply. Both are under the $50 cap." speed={40} /></div>;
}
function Fields() {
  const [n, setN] = useState("Alpha"); const [i, setI] = useState("Intercom");
  return <div style={col(16)}><TextInput label="Agent name" value={n} onChange={setN} /><Select label="Inbox" value={i} onChange={setI} options={["Intercom", "Linear", "Stripe"]} /></div>;
}
function SearchTile() {
  const [q, setQ] = useState("");
  return <div style={col(8)}><SearchInput value={q} onChange={setQ} placeholder="Search tickets" /><ListItem title="Linear" subtitle="Duplicate charge" left={<Logo id="linear" size={28} />} /><ListItem title="Raycast" subtitle="Plan downgrade" left={<Logo id="raycast" size={28} />} divider={false} /></div>;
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
  [0, 1, () => <ChatInput suggestions={["What's open with Linear?"]} />], [1, 1, Confidence], [3, 1, Status], [4, 1, Cal],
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
    // The same surface and hairline as the screen, in both modes.
    <Card padding={20} style={{ height: REFUND_H, boxSizing: "border-box", background: pal.bgElevated, border: `1px solid ${pal.borderSubtle}`, backdropFilter: "none", WebkitBackdropFilter: "none", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
      <div style={col(14)}>
        {/* Ticket number pinned to the right edge, so it never moves with the badge. */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 22 }}><Badge variant="accent">Needs review</Badge><span style={{ ...tokens.type.sm, color: pal.textSecondary, fontFamily: tokens.font.sans }}>Ticket 4821</span></div>
        {/* A fixed line for the headline, so the card keeps its height and every
            position as the face changes. */}
        <div style={{ height: 30, display: "flex", alignItems: "center", whiteSpace: "nowrap", overflow: "visible" }}><Heading level={4} style={{ margin: 0, whiteSpace: "nowrap" }}>Refund request from Linear</Heading></div>
        <ConfidenceBar value={92} label="Duplicate of #4790" />
        {/* Fixed slots, so the second button keeps its place as the face changes. */}
        <div style={{ display: "flex", alignItems: "center" }}><div style={{ width: BTN_SLOT }}><Button variant="primary">Approve refund</Button></div><Button variant="secondary">Edit reply</Button></div>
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

// A one-line reply box: text and send button on the same line.
function ReplyBar() {
  const pal = usePal(useThemeContext());
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, height: 44, padding: "0 6px 0 14px", borderRadius: 12, background: pal.bgElevated, boxShadow: `inset 0 0 0 1px ${pal.border}`, fontFamily: tokens.font.sans }}>
      <span style={{ flex: 1, ...tokens.type.sm, color: pal.textTertiary }}>Reply to Linear…</span>
      <span aria-hidden="true" style={{ width: 32, height: 32, borderRadius: 9, background: pal.text, color: pal.bgElevated, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>
      </span>
    </div>
  );
}

// The support screen around the card: navigation, the ticket list and the
// ticket itself, with a reply box under the card.
function Screen() {
  const theme = useThemeContext(); const pal = usePal(theme); const dark = theme === "dark";
  const [tab, setTab] = useState("Open"); const [q, setQ] = useState("");
  const { x, y, w, h } = SCREEN;
  const nav = [["Inbox", "12"], ["Assigned to me", "4"], ["Refunds", "3"], ["Escalations", null], ["Closed", null]];
  const notes = ["Duplicate charge on 14 Oct", "Same invoice run, charged twice", "Can we move to annual?", "Charged twice this month", "Refund of $340"];
  const badges = [<Badge key="a" variant="accent">Drafted</Badge>, <Badge key="b" variant="accent">Drafted</Badge>, <Badge key="c" variant="warning">Waiting</Badge>, <Badge key="d">New</Badge>, <Badge key="e" variant="danger">Over cap</Badge>];
  const tickets = CUSTOMERS.map(([id, who], i) => [id, who, notes[i], badges[i]]);
  const line = `1px solid ${pal.borderSubtle}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 20, background: pal.bgElevated,
      // A real border (not an inset shadow) so the rounded edge stays crisp while it scales; no drop shadow in dark.
      border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : pal.borderSubtle}`, boxSizing: "border-box",
      boxShadow: dark ? "none" : "0 30px 80px -40px rgba(0,0,0,0.25)", overflow: "hidden", backfaceVisibility: "hidden", opacity: "var(--reel-screen)", display: "grid", gridTemplateColumns: "200px 400px 1fr", gridTemplateRows: "56px 1fr" }}>
      <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", borderBottom: line }}>
        <div style={row(16)}><div style={row(10)}><Logo id={WORKSPACE} size={26} /><span style={{ ...tokens.type.md, fontWeight: 600, color: pal.text }}>Support</span></div><div style={{ width: 280 }}><SearchInput value={q} onChange={setQ} placeholder="Search tickets" /></div></div>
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
          {tickets.map(([id, who, what, badge], i) => (
            <div key={who} style={{ borderRadius: 10, background: i === 0 ? pal.bgSubtle : "transparent", padding: "0 8px" }}>
              <ListItem title={who} subtitle={what} left={<Logo id={id} size={30} />} right={badge} divider={false} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "relative" }}>
        <div style={{ position: "absolute", left: 20, right: 20, top: 24, ...col(8) }}>
          <div style={row(10)}><Logo id="linear" size={32} /><div style={col(2)}><span style={{ ...tokens.type.md, fontWeight: 600, color: pal.text }}>Linear</span><span style={{ ...tokens.type.xs, color: pal.textSecondary }}>Duplicate charge on 14 Oct · 3 messages</span></div></div>
          <p style={{ ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.6, margin: "6px 0 0" }}>"We were charged twice for the October invoice. Can you refund the second one?"</p>
        </div>
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 16 }}><ReplyBar /></div>
      </div>
    </div>
  );
}

// @example Halaska UI in 14 seconds | One camera move: an agent thinking, out to a canvas of the kit, into one card as it changes colour, corners and headline face, then out to its screen and into dark mode.
export function HalaskaUIReel() {
  const base = useThemeContext() || "light";
  const field = useRef(null), layers = useRef(null), veil = useRef(null);
  const worlds = [useRef(null), useRef(null)];
  const start = useRef(performance.now());
  const [round, setRound] = useState(0);
  const [look, setLook] = useState(() => lookAt(0));
  const [fit, setFit] = useState(1);
  const clock = () => (performance.now() - start.current) % LOOP;
  const FIELD = base === "dark" ? [20, 20, 20] : [252, 252, 252];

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
      // Both copies of the world (light, and dark on top) share one camera.
      for (const ref of worlds) {
        const w = ref.current; if (!w) continue;
        w.style.transform = `scale(${cam.s * fit}) translate(${-cam.x}px, ${-cam.y}px)`;
        // Composite while the camera moves, so it stays smooth; re-render sharp when it holds.
        w.style.willChange = cam.moving ? "transform" : "auto";
      }
      const L = layers.current;
      if (L) {
        const screen = clamp((t - 9500) / 800);
        L.style.setProperty("--reel-tiles", String(clamp((1 - cam.s) / 0.3) * (1 - screen)));
        L.style.setProperty("--reel-frame", String(clamp((0.9 - cam.s) / 0.3) * (1 - screen)));
        L.style.setProperty("--reel-count", String(clamp((t - 5300) / 300) * (1 - clamp((t - 9300) / 300))));
        L.style.setProperty("--reel-screen", String(screen));
        L.style.setProperty("--reel-canvas", String(1 - screen));
      }
      // Dark mode: the dark copy and the field fade in together, as one frame.
      const d = base === "dark" ? 0 : darkAt(t);
      if (worlds[0].current) worlds[0].current.style.visibility = d >= 1 ? "hidden" : "visible";
      if (worlds[1].current) {
        worlds[1].current.style.opacity = String(d);
        worlds[1].current.style.visibility = d > 0 ? "visible" : "hidden";
      }
      if (field.current) {
        const c = (a) => Math.round(a + (20 - a) * d);
        field.current.style.background = `rgb(${c(FIELD[0])}, ${c(FIELD[1])}, ${c(FIELD[2])})`;
      }
      // The end: a veil the colour of the field covers everything, then lifts at the top of the loop.
      if (veil.current) {
        const out = ease(clamp((t - OUT_AT) / OUT_MS)), lift = r > 0 ? 1 - ease(clamp(t / IN_MS)) : 0;
        veil.current.style.opacity = String(Math.max(out, lift));
      }
      const l = lookAt(t), key = JSON.stringify(l);
      if (key !== lastKey) { lastKey = key; setLook(l); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fit]);

  const worldStyle = { position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transformOrigin: "0 0" };
  const brand = { color: look.color ?? undefined, radius: look.radius, type: look.type };
  return (
    <div ref={field} style={{
      // Fills the stage, so the field can turn dark with the screen.
      alignSelf: "stretch", flex: 1, margin: "calc(-1 * min(48px, 6vw))", position: "relative", overflow: "hidden",
      background: `rgb(${FIELD.join(", ")})`, borderRadius: "0 0 11px 11px",
    }}>
      <div ref={layers} key={round} style={{ position: "absolute", inset: 0 }}>
        <ThemeProvider theme={base}>
          <BrandProvider {...brand}>
            <div ref={worlds[0]} style={worldStyle}>
              {TILES.map(([c, r, Body]) => <Tile key={`${c}-${r}`} c={c} r={r} Body={Body} />)}
              <div style={{ opacity: "var(--reel-canvas)" }}>
                <Frame x={THINK.x} y={THINK.y} />
                <div style={{ position: "absolute", left: THINK.x + 24, top: THINK.y + 22, width: TW - 48, ...row(8), flexWrap: "nowrap" }}>
                  <WorkspaceName />
                </div>
                {/* Pinned from the top, so the header stays put as steps arrive. */}
                <div style={{ position: "absolute", left: THINK.x + 24, top: THINK.y + 76, width: TW - 48 }}>
                  <ReasoningSteps steps={THINK_STEPS} collapsed={false} />
                </div>
              </div>
              <Screen />
              <div style={{ opacity: "var(--reel-frame)" }}><Frame x={REFUND.x} y={REFUND.y} /></div>
              <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w }}><RefundCard /></div>
              <Count clock={clock} />
            </div>
          </BrandProvider>
        </ThemeProvider>
        {/* The dark copy: only what is on screen once the camera pulls back. */}
        {base !== "dark" && (
          <ThemeProvider theme="dark">
            <BrandProvider {...brand}>
              <div ref={worlds[1]} style={{ ...worldStyle, opacity: 0, visibility: "hidden" }}>
                <Screen />
                <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w }}><RefundCard /></div>
              </div>
            </BrandProvider>
          </ThemeProvider>
        )}
      </div>
      <div ref={veil} style={{ position: "absolute", inset: 0, background: `rgb(${FIELD.join(", ")})`, opacity: 0, pointerEvents: "none" }} />
    </div>
  );
}
