// The landing page leads with live components, then whole screens made of
// them, then the styles, then everything in the kit in one filterable wall.
// The shell supplies the header, footer and floating copy button.
import { useEffect, useRef, useState } from "react";
import {
  usePal, tokens, motion,
  Button, TextInput, Select, SwitchToggle, Checkbox, Tabs, Card as KitCard, CardHeader, Stat,
  Avatar, AvatarGroup, Badge, Progress, ProgressCircle, Table, Calendar, Toast, AlertBanner,
  Orb, ThinkingSteps, ConfidenceBar, Snippet, Kbd, Heading, KIT_TYPE_STYLES,
} from "../kit";
import { CodeBlock } from "../ui/CodeBlock";
import { useSite, usePageMeta } from "../state";
import { BRAND_COLORS, DEFAULT_SWATCH } from "../ui/Branded";
import { CornerIcon } from "../chrome/FloatingCopy";
import { GROUPS, PATTERNS, COMPONENTS, SCREENS, COUNTS } from "../registry";
import { Link, navigate } from "../router";
import { ScreenStage, BeforeAfter, LayoutToggle, useLayout, spotsFor } from "../ui/ScreenStage";
import { PreviewFrame } from "../ui/PreviewFrame";
import { Branded } from "../ui/Branded";
import { Count, TagPill, tagTone, FRAME_RADIUS } from "../ui/bits";
import { InlineGate, BOOK_URL } from "../email/gate";
import { FAQ, HOW } from "../data/site.js";
import { useGitHubStars, REPO_URL, GitHubStarButton } from "../chrome/GitHubStars";

const GAP = "clamp(72px, 10vw, 112px)";
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Landing headline face: "suisse" (Suisse Int'l Medium) or "raster" (FK Raster Roman Compact). Styles in site.css.
const HERO_FACE = "suisse";
const usePalette = () => usePal(useSite().theme);

function Eyebrow({ children }) {
  const pal = usePalette();
  return <div style={{ fontFamily: tokens.font.mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: pal.textTertiary, marginBottom: 12 }}>{children}</div>;
}

function Block({ eyebrow, title, lead, children, id }) {
  const pal = usePalette();
  return (
    <section id={id} style={{ marginTop: GAP, scrollMarginTop: 28 }}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 style={{ ...tokens.type.xl, fontWeight: tokens.weight.semibold, letterSpacing: "-0.02em", color: pal.text, margin: 0 }}>{title}</h2>
      {lead && <p style={{ ...tokens.type.md, color: pal.textSecondary, lineHeight: 1.65, margin: "10px 0 0", maxWidth: 420 }}>{lead}</p>}
      <div style={{ marginTop: 32 }}>{children}</div>
    </section>
  );
}

function ArrowLink({ to, children, strong }) {
  const pal = usePalette();
  return (
    <Link to={to} className="tl-link" style={{ display: "inline-flex", alignItems: "center", gap: 6, ...tokens.type.base, fontWeight: tokens.weight.medium, color: strong ? pal.text : pal.textSecondary }}>
      <span className="tl">{children}</span><span aria-hidden="true" style={{ color: pal.textTertiary }}>→</span>
    </Link>
  );
}

// A large, centred button that leads from a sample into the full index.
function ViewAll({ to, children }) {
  const { theme } = useSite();
  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
      <Button theme={theme} variant="secondary" size="lg" iconRight="→" onClick={() => navigate(to)}>{children}</Button>
    </div>
  );
}



// ─── 3. Screens ───────────────────────────────────────────────
function ScreenBlock({ screen, layout }) {
  const pal = usePalette();
  const [spot, setSpot] = useState(null);
  const spots = spotsFor(screen, layout);
  useEffect(() => { setSpot(null); }, [layout]);
  const active = spot != null ? spots[spot] : null;
  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap", marginBottom: 6 }}>
        <Link to={`/screens/${screen.slug}`} className="tl" style={{ ...tokens.type.lg, fontWeight: tokens.weight.semibold, color: pal.text }}>{screen.name}</Link>
        <span style={{ fontFamily: tokens.font.mono, fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", color: pal.textTertiary }}>{screen.paradigm}</span>
      </div>
      <p style={{ ...tokens.type.base, color: pal.textSecondary, lineHeight: 1.65, margin: "0 0 20px", maxWidth: 420 }}>{screen.description}</p>
      <ScreenStage screen={screen} layout={layout} hotspots activeSpot={spot} onSpot={setSpot} />
      <p aria-live="polite" style={{ ...tokens.type.sm, color: active ? pal.text : pal.textTertiary, minHeight: 44, margin: "14px 0 0", transition: `color ${motion.fast} ${motion.easeOut}` }}>
        {active
          ? <><span style={{ fontFamily: tokens.font.mono, color: pal.accentText, marginRight: 8 }}>{spot + 1}</span>{active.note}</>
          : `${spots.length} patterns on this screen.`}
      </p>
    </div>
  );
}

// ─── 4. Component sampler ─────────────────────────────────────
// The demo area of a tile sits inside the visitor's brand style, so its
// surface comes from that palette.
function TileDemo({ children }) {
  const pal = usePalette();
  return <div style={{ padding: 20, minWidth: 0, flex: 1, background: pal.bgElevated, transition: `background ${motion.smooth} ${motion.easeInOut}` }}>{children}</div>;
}
function Tile({ slug, name, children }) {
  const pal = usePalette();
  return (
    <div style={{ display: "flex", flexDirection: "column", borderRadius: FRAME_RADIUS, border: `1px solid ${pal.borderSubtle}`, background: pal.bgElevated, overflow: "hidden", transition: `background ${motion.smooth} ${motion.easeInOut}, border-color ${motion.smooth} ${motion.easeInOut}` }}>
      <Branded><TileDemo>{children}</TileDemo></Branded>
      <Link to={`/components/${slug}`} className="tl-link" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 20px", borderTop: `1px solid ${pal.borderSubtle}`, ...tokens.type.sm, fontWeight: tokens.weight.medium, color: pal.textSecondary }}>
        <span className="tl">{name}</span><span aria-hidden="true" style={{ color: pal.textTertiary }}>→</span>
      </Link>
    </div>
  );
}
const col = (gap = 14) => ({ display: "flex", flexDirection: "column", gap });
const row = (gap = 8) => ({ display: "flex", alignItems: "center", gap, flexWrap: "wrap" });

function ButtonTile() {
  return (
    <Tile slug="button" name="Button">
      <div style={row()}>
        <Button variant="primary">Approve refund</Button>
        <Button variant="secondary">Edit reply</Button>
        <Button variant="outline">Assign</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="danger" size="sm">Stop agent</Button>
      </div>
    </Tile>
  );
}
function InputTile() {
  const [name, setName] = useState("Alpha");
  const [tool, setTool] = useState("Intercom");
  return (
    <Tile slug="input" name="Input">
      <div style={col(16)}>
        <TextInput label="Agent name" value={name} onChange={setName} placeholder="Name your agent" caption="Shown to customers in every reply." />
        <Select label="Inbox" value={tool} onChange={setTool} options={["Intercom", "Linear", "Stripe", "Notion"]} />
      </div>
    </Tile>
  );
}
function SwitchTile() {
  const [s, setS] = useState({ draft: true, refund: false, notify: true, log: true });
  const set = (k) => (v) => setS((prev) => ({ ...prev, [k]: v }));
  return (
    <Tile slug="switch" name="Switch">
      <div style={col(14)}>
        <SwitchToggle checked={s.draft} onChange={set("draft")} label="Draft replies automatically" />
        <SwitchToggle checked={s.refund} onChange={set("refund")} label="Refund without approval" />
        <Checkbox checked={s.notify} onChange={set("notify")} label="Notify Sam on escalation" />
        <Checkbox checked={s.log} onChange={set("log")} label="Log every action to Notion" />
      </div>
    </Tile>
  );
}
const TAB_COPY = {
  Inbox: "12 open conversations. Three are waiting on a reply from Alpha.",
  Issues: "Four Linear issues are linked to open tickets this week.",
  Billing: "Two refunds are pending approval, both under the $200 cap.",
};
function TabsTile() {
  const pal = usePalette();
  const [tab, setTab] = useState("Inbox");
  return (
    <Tile slug="tabs" name="Tabs">
      <Tabs tabs={Object.keys(TAB_COPY)} value={tab} onChange={setTab} />
      <p style={{ ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.6, margin: "14px 0 0", minHeight: 42 }}>{TAB_COPY[tab]}</p>
    </Tile>
  );
}
function CardTile() {
  return (
    <Tile slug="card" name="Card">
      <KitCard padding={20}>
        <CardHeader title="Resolved by Alpha" subtitle="Last 7 days" action={<Badge variant="success">On track</Badge>} />
        <Stat label="Tickets closed" value="184" change="+12%" />
      </KitCard>
    </Tile>
  );
}
function AvatarTile() {
  return (
    <Tile slug="avatar" name="Avatar">
      <div style={col(16)}>
        <div style={row(12)}>
          <Avatar name="Sam Keller" size={36} />
          <AvatarGroup names={["Dana Ruiz", "Priya Nair", "Sam Keller", "Alpha Agent", "Acme Support"]} max={3} />
        </div>
        <div style={row(6)}>
          <Badge>Draft</Badge><Badge variant="accent">Alpha</Badge><Badge variant="success">Resolved</Badge><Badge variant="warning">Waiting</Badge><Badge variant="danger">Overdue</Badge>
        </div>
      </div>
    </Tile>
  );
}
function ProgressTile() {
  const pal = usePalette();
  const [done, setDone] = useState(3);
  const pct = Math.round((done / 5) * 100);
  return (
    <Tile slug="progress" name="Progress">
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <ProgressCircle value={pct} size={56} label={`${pct}%`} />
        <div style={{ flex: 1, minWidth: 0, ...col(8) }}>
          <span style={{ ...tokens.type.sm, color: pal.textSecondary }}>Backlog sweep, step {done} of 5</span>
          <Progress value={pct} />
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <Button variant="secondary" size="sm" onClick={() => setDone((d) => (d >= 5 ? 1 : d + 1))}>{done >= 5 ? "Start again" : "Run next step"}</Button>
      </div>
    </Tile>
  );
}
function TableTile() {
  return (
    <Tile slug="table" name="Table">
      <Table columns={["Ticket", "Customer", "Status"]} rows={[
        ["#4821", "Acme", <Badge key="a" variant="warning">Waiting</Badge>],
        ["#4822", "Lumen Labs", <Badge key="b" variant="accent">Drafted</Badge>],
        ["#4823", "Fjord Health", <Badge key="c" variant="success">Resolved</Badge>],
        ["#4824", "Cobalt Dental", <Badge key="d">New</Badge>],
      ]} />
    </Tile>
  );
}
function CalendarTile() {
  const [date, setDate] = useState(() => new Date());
  return <Tile slug="calendar" name="Calendar"><Calendar value={date} onChange={setDate} /></Tile>;
}
function AlertTile() {
  const [sent, setSent] = useState(false);
  return (
    <Tile slug="alert" name="Alert">
      <div style={col(14)}>
        <AlertBanner variant="warning" title="Refund over the cap" description="Brightline asked for $340. Alpha can approve up to $200." />
        <div style={{ ...row(10), minHeight: 46 }}>
          {sent
            ? <Toast variant="success" icon="✓" message="Sent to Dana for approval" />
            : <Button variant="secondary" size="sm" onClick={() => setSent(true)}>Ask Dana to approve</Button>}
        </div>
      </div>
    </Tile>
  );
}
function OrbTile() {
  return (
    <Tile slug="orb" name="Orb">
      <div style={col(12)}>
        <div><Orb variant="pulse" pill label="Reading ticket #4821" /></div>
        <div><Orb variant="orbit" pill label="Searching Notion runbooks" /></div>
      </div>
    </Tile>
  );
}
const STEPS = ["Read the Acme thread", "Check the Stripe invoice", "Find the refund runbook", "Draft a reply"];
function ThinkingTile() {
  const [current, setCurrent] = useState(1);
  useEffect(() => {
    const t = setInterval(() => setCurrent((c) => (c + 1) % (STEPS.length + 1)), 1600);
    return () => clearInterval(t);
  }, []);
  return <Tile slug="thinking-steps" name="Thinking steps"><ThinkingSteps steps={STEPS} current={current} /></Tile>;
}
function ConfidenceTile() {
  return (
    <Tile slug="confidence-bar" name="Confidence bar">
      <div style={col(14)}>
        <ConfidenceBar value={92} label="Duplicate of #4790" />
        <ConfidenceBar value={68} label="Billing issue" />
        <ConfidenceBar value={34} label="Churn risk" />
      </div>
    </Tile>
  );
}
function SnippetTile() {
  const pal = usePalette();
  return (
    <Tile slug="snippet" name="Snippet">
      <div style={col(14)}>
        <Snippet text="curl -O https://ui.halaska.com/halaska-kit.jsx" style={{ maxWidth: "100%" }} />
        <div style={{ ...row(6), ...tokens.type.sm, color: pal.textSecondary }}>
          <Kbd>⌘</Kbd><Kbd>K</Kbd><span>opens search</span>
        </div>
      </div>
    </Tile>
  );
}

// ─── 3. Screens, one tabbed frame ─────────────────────────────
// Before and after, then each complete screen, behind one set of tabs.
const BEFORE = "Before and after";
function ScreensTabs({ layout, setLayout }) {
  const pal = usePalette();
  const tabs = [BEFORE, ...SCREENS.map((s) => s.name)];
  const [tab, setTab] = useState(BEFORE);
  const screen = SCREENS.find((s) => s.name === tab);
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
        <LayoutToggle value={layout} onChange={setLayout} />
      </div>
      <div key={tab} style={{ animation: `site-fade ${motion.smooth} ${motion.easeOut} both` }}>
        {screen
          ? <div className={layout === "mobile" ? "screens-mobile" : undefined}><ScreenBlock screen={screen} layout={layout} /></div>
          : <>
              <p style={{ ...tokens.type.base, color: pal.textSecondary, lineHeight: 1.65, margin: "0 0 20px", maxWidth: 420 }}>
                On the left, a chat screen as a coding agent left it. On the right, the same content and data built from the kit. Drag to compare.
              </p>
              <BeforeAfter layout={layout} />
            </>}
      </div>
    </div>
  );
}

// ─── 4. Styles ────────────────────────────────────────────────
// The same controls as the floating bar, out in the open, over a sample that
// restyles as you pick. The choice applies to every preview on the site.
const CORNER_NAMES = { sharp: "Sharp", tight: "Tight", soft: "Soft", round: "Round" };
function Segment({ label, options, value, onChange }) {
  const pal = usePalette();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
      <span style={{ ...tokens.type.xs, color: pal.textTertiary, fontFamily: tokens.font.mono, letterSpacing: "0.08em", textTransform: "uppercase" }}>{label}</span>
      <div role="radiogroup" aria-label={label} style={{ display: "inline-flex", flexWrap: "wrap", gap: 2, padding: 3, borderRadius: 10, background: pal.bgSubtle, border: `1px solid ${pal.borderSubtle}`, alignSelf: "flex-start" }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button key={String(o.value)} type="button" role="radio" aria-checked={on} aria-label={o.label} title={o.label} onClick={() => onChange(o.value)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6, height: 30, padding: o.swatch ? "0 8px" : "0 10px", border: "none", cursor: "pointer", borderRadius: 7,
                fontFamily: tokens.font.sans, ...tokens.type.sm, fontWeight: on ? tokens.weight.medium : tokens.weight.regular,
                background: on ? pal.bgElevated : "transparent", color: on ? pal.text : pal.textTertiary,
                boxShadow: on ? `0 1px 2px ${pal.shadow}, 0 0 0 1px ${pal.borderSubtle}` : "none",
                transition: `background ${motion.fast} ${motion.easeOut}, color ${motion.normal} ${motion.easeInOut}`,
              }}>
              {o.swatch ? <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 8, background: o.swatch }} /> : o.icon}
              {!o.swatch && o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function StyleSample() {
  const pal = usePalette();
  const [auto, setAuto] = useState(true);
  const [note, setNote] = useState("");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 16, width: 720, maxWidth: "100%", alignItems: "start" }}>
      <KitCard padding={20}>
        <div style={col(14)}>
          <div style={row(8)}><Badge variant="accent">Needs review</Badge><span style={{ ...tokens.type.sm, color: pal.textSecondary }}>Ticket 4821</span></div>
          <Heading level={4}>Refund request from Acme</Heading>
          <TextInput label="Note to the customer" placeholder="Add a line to the reply" value={note} onChange={setNote} />
          <div style={row(8)}><Button variant="primary">Approve refund</Button><Button variant="secondary">Edit reply</Button></div>
        </div>
      </KitCard>
      <KitCard padding={20}>
        <div style={col(16)}>
          <Stat label="Resolved by Alpha" value="184" change="+12%" />
          <Progress value={72} />
          <SwitchToggle checked={auto} onChange={setAuto} label="Draft replies automatically" />
          <div style={row(6)}><Badge>Draft</Badge><Badge variant="success">Resolved</Badge><Badge variant="warning">Waiting</Badge></div>
        </div>
      </KitCard>
    </div>
  );
}
function StylesBlock() {
  const { theme, setTheme, brand, setBrand } = useSite();
  const colors = [{ value: null, label: "Default", swatch: DEFAULT_SWATCH }, ...BRAND_COLORS.map((c) => ({ value: c.value, label: c.name, swatch: c.value }))];
  const custom = brand.color && !colors.some((c) => c.value === brand.color);
  if (custom) colors.push({ value: brand.color, label: "Your colour", swatch: brand.color });
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px 32px", marginBottom: 24 }}>
        <Segment label="Corners" value={brand.radius} onChange={(v) => setBrand({ radius: v })}
          options={Object.keys(CORNER_NAMES).map((k) => ({ value: k, label: CORNER_NAMES[k], icon: <CornerIcon kind={k} /> }))} />
        <Segment label="Colour" value={brand.color} onChange={(v) => setBrand({ color: v })} options={colors} />
        <Segment label="Headlines" value={brand.type} onChange={(v) => setBrand({ type: v })}
          options={Object.entries(KIT_TYPE_STYLES).map(([k, t]) => ({ value: k, label: t.name, icon: <span aria-hidden="true" style={{ fontFamily: `'${t.heading}', ${tokens.font.sans}`, fontWeight: 500 }}>Aa</span> }))} />
        <Segment label="Mode" value={theme} onChange={setTheme}
          options={[{ value: "light", label: "Light", icon: <span aria-hidden="true">&#9728;</span> }, { value: "dark", label: "Dark", icon: <span aria-hidden="true">&#9790;</span> }]} />
      </div>
      <PreviewFrame toolbar={false} minHeight={320}><StyleSample /></PreviewFrame>
    </div>
  );
}

// ─── 5. Everything in the kit ─────────────────────────────────
// Patterns and components in one wall, with filters.
const FILTERS = ["All", "Patterns", "Components", "AI"];
function KitWall() {
  const pal = usePalette();
  const [filter, setFilter] = useState("All");
  const items = [
    ...PATTERNS.map((p) => ({ key: `p-${p.slug}`, name: p.title, to: `/patterns/${p.slug}`, kind: "Patterns", tags: [] })),
    ...COMPONENTS.map((c) => ({ key: `c-${c.slug}`, name: c.name, to: `/components/${c.slug}`, kind: "Components", tags: c.tags || [] })),
  ];
  const shown = items.filter((it) => filter === "All" || it.kind === filter || (filter === "AI" && (it.kind === "Patterns" || it.tags.includes("AI"))));
  const count = (f) => items.filter((it) => f === "All" || it.kind === f || (f === "AI" && (it.kind === "Patterns" || it.tags.includes("AI")))).length;
  return (
    <div>
      <div role="radiogroup" aria-label="Filter" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 20 }}>
        {FILTERS.map((f) => {
          const on = f === filter;
          return (
            <button key={f} type="button" role="radio" aria-checked={on} onClick={() => setFilter(f)} style={{
              display: "inline-flex", alignItems: "center", gap: 6, height: 30, padding: "0 12px", cursor: "pointer", borderRadius: tokens.radius.pill,
              fontFamily: tokens.font.sans, ...tokens.type.sm, fontWeight: tokens.weight.medium,
              border: `1px solid ${on ? pal.text : pal.borderSubtle}`, background: on ? pal.text : pal.bgElevated, color: on ? pal.bg : pal.textSecondary,
              transition: `background ${motion.fast} ${motion.easeOut}, color ${motion.fast} ${motion.easeOut}`,
            }}>
              {f === "AI" ? "AI only" : f}<span style={{ fontFamily: tokens.font.mono, fontSize: 11, opacity: 0.7 }}>{count(f)}</span>
            </button>
          );
        })}
      </div>
      {["Patterns", "Components"].map((kind) => {
        const list = shown.filter((it) => it.kind === kind);
        if (!list.length) return null;
        return (
          <div key={kind} style={{ marginTop: 20 }}>
            <div style={{ fontFamily: tokens.font.mono, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: pal.textTertiary, padding: "0 0 8px", borderBottom: `1px solid ${pal.borderSubtle}`, marginBottom: 8 }}>{kind} · {list.length}</div>
            <div className="grid-names">
              {list.map((it) => (
                <Link key={it.key} to={it.to} className="tl-link" style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", minWidth: 0, ...tokens.type.base, color: pal.textSecondary }}>
                  <span className="tl" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>{it.name}</span>
                  {it.tags.map((t) => <TagPill key={t} tone={tagTone(t)}>{t}</TagPill>)}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
      <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap", marginTop: 32 }}>
        <ViewAllButton to="/patterns">{`Browse ${COUNTS.patterns} patterns`}</ViewAllButton>
        <ViewAllButton to="/components">{`Browse ${COUNTS.components} components`}</ViewAllButton>
      </div>
    </div>
  );
}
function ViewAllButton({ to, children }) {
  const { theme } = useSite();
  return <Button theme={theme} variant="secondary" size="lg" iconRight="→" onClick={() => navigate(to)}>{children}</Button>;
}

// ─── 7. How it works ──────────────────────────────────────────


// ─── 6. Setup ─────────────────────────────────────────────────
// Three ways in, one line each. The prompt is the main one, so it leads.
const SETUP = [
  { id: "prompt", label: "Prompt" },
  { id: "shadcn", label: "shadcn" },
  { id: "curl", label: "Download" },
];
function SetupTabs() {
  const pal = usePalette();
  const [tab, setTab] = useState("prompt");
  return (
    <div style={{ borderRadius: FRAME_RADIUS, border: `1px solid ${pal.borderSubtle}`, background: pal.bgElevated, overflow: "hidden" }}>
      <div role="tablist" aria-label="How to install" style={{ display: "flex", gap: 2, padding: "6px 8px", borderBottom: `1px solid ${pal.borderSubtle}`, background: pal.bgSubtle }}>
        {SETUP.map((t) => {
          const on = t.id === tab;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)} style={{
              height: 28, padding: "0 12px", border: "none", cursor: "pointer", borderRadius: 7, fontFamily: tokens.font.sans, ...tokens.type.sm,
              fontWeight: on ? tokens.weight.medium : tokens.weight.regular, background: on ? pal.bgElevated : "transparent", color: on ? pal.text : pal.textTertiary,
              boxShadow: on ? `0 1px 2px ${pal.shadow}, 0 0 0 1px ${pal.borderSubtle}` : "none",
            }}>{t.label}</button>
          );
        })}
      </div>
      <div style={{ padding: 20 }}>
        {tab === "prompt" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <p style={{ ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.6, margin: 0 }}>Five lines for Claude Code, Cursor, Codex or any agent that can fetch a file. It installs the kit and restyles what you've built, one screen at a time.</p>
            <InlineGate placement="how-it-works" />
          </div>
        )}
        {tab === "shadcn" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <CodeBlock code="npx shadcn@latest add https://ui.halaska.com/r/halaska-ui.json" />
            <p style={{ ...tokens.type.sm, color: pal.textSecondary, margin: 0 }}>Adds the kit to components/halaska-kit.jsx. Or add one component, such as <code>/r/button.json</code>.</p>
          </div>
        )}
        {tab === "curl" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <CodeBlock code="curl -o src/halaska-kit.jsx https://ui.halaska.com/halaska-kit.jsx" />
            <p style={{ ...tokens.type.sm, color: pal.textSecondary, margin: 0 }}>One file. It needs react and react-dom, nothing else.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Small pictures for the three steps, drawn from text and kit parts.
function StepArt({ step }) {
  const pal = usePalette();
  const mono = { fontFamily: tokens.font.mono, fontSize: 11, lineHeight: 1.7 };
  if (step === 0) return (
    <div style={{ width: "100%", maxWidth: 220, borderRadius: 8, background: pal.bgElevated, border: `1px solid ${pal.borderSubtle}`, padding: "10px 12px", ...mono, color: pal.textSecondary }}>
      <div style={{ color: pal.text }}>Use Halaska UI.</div>
      <div>Fetch ui.halaska.com/install.md</div>
      <div style={{ opacity: 0.6 }}>Keep my routes and data…</div>
      <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 6, padding: "2px 8px", borderRadius: 6, background: pal.text, color: pal.bg, fontFamily: tokens.font.sans, fontSize: 11 }}>⧉ Copied</div>
    </div>
  );
  if (step === 1) return (
    <div style={{ width: "100%", maxWidth: 220, borderRadius: 8, background: "#111", padding: "10px 12px", ...mono, color: "#bbb" }}>
      <div><span style={{ color: "#7ee787" }}>›</span> curl -o src/halaska-kit.jsx</div>
      <div style={{ color: "#888" }}>  ✓ 1 file, 0 dependencies</div>
      <div><span style={{ color: "#7ee787" }}>›</span> Restyling Chat…</div>
    </div>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 72, height: 54, borderRadius: 4, border: `1px dashed ${pal.border}`, background: pal.bg, display: "flex", flexDirection: "column", gap: 4, padding: 6 }}>
        <span style={{ height: 5, width: "70%", background: pal.border }} /><span style={{ height: 5, width: "50%", background: pal.border }} /><span style={{ height: 10, width: 28, marginTop: "auto", background: pal.border }} />
      </div>
      <span style={{ color: pal.textTertiary }}>→</span>
      <div style={{ width: 72, height: 54, borderRadius: 8, border: `1px solid ${pal.borderSubtle}`, background: pal.bgElevated, boxShadow: `0 2px 8px ${pal.shadow}`, display: "flex", flexDirection: "column", gap: 4, padding: 7 }}>
        <span style={{ height: 5, width: "70%", borderRadius: 3, background: pal.text, opacity: 0.8 }} /><span style={{ height: 5, width: "50%", borderRadius: 3, background: pal.textTertiary, opacity: 0.5 }} /><span style={{ height: 10, width: 28, marginTop: "auto", borderRadius: 5, background: pal.accent }} />
      </div>
    </div>
  );
}

// ─── 7. FAQ ───────────────────────────────────────────────────
// After Sidejob's FAQ (details.so): the heading on the left, ruled questions
// on the right. One answer open at a time; the answer rises into a clipped
// wrapper that grows to its height, so the rows below move down with it.
// Hover tints the row, nudges the question and tilts the marker; an open
// row's marker turns into a small rotated dot.
const EASE_OUT_3 = "cubic-bezier(0.215, 0.61, 0.355, 1)"; // power3.out
const EASE_HOVER = "cubic-bezier(0.165, 0.84, 0.44, 1)";
function FaqAnswer({ open, id, children }) {
  const pal = usePalette();
  const wrap = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const still = reducedMotion();
    if (first.current) { first.current = false; el.style.height = open ? "auto" : "0px"; return; }
    const from = el.getBoundingClientRect().height;
    const to = open ? el.scrollHeight : 0;
    el.style.transition = "none"; el.style.height = `${from}px`;
    void el.offsetHeight;
    el.style.transition = still ? "none" : `height ${open ? 700 : 450}ms ${EASE_OUT_3}`;
    el.style.height = `${to}px`;
    if (!open) return;
    const done = () => { if (wrap.current) wrap.current.style.height = "auto"; };
    if (still) { done(); return; }
    el.addEventListener("transitionend", done, { once: true });
    return () => el.removeEventListener("transitionend", done);
  }, [open]);
  return (
    <div ref={wrap} id={id} role="region" aria-hidden={!open} style={{ overflow: "hidden", height: 0 }}>
      <p style={{
        ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.7, margin: 0, padding: "0 48px 22px 0", maxWidth: 620,
        transform: open ? "translateY(0)" : "translateY(1.1em)",
        transition: reducedMotion() ? "none" : `transform ${open ? 700 : 450}ms ${EASE_OUT_3}`,
      }}>{children}</p>
    </div>
  );
}
function FaqList() {
  const pal = usePalette();
  const [openIdx, setOpenIdx] = useState(0);
  const [hover, setHover] = useState(null);
  const [pressed, setPressed] = useState(null);
  return (
    <div className="faq-grid" style={{ borderTop: `1px solid ${pal.borderSubtle}`, paddingTop: 28 }}>
      <div className="faq-side">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span aria-hidden="true" style={{ width: 14, height: 14, borderRadius: 3, background: pal.accent, flexShrink: 0 }} />
          <h2 style={{ ...tokens.type.xl, fontWeight: tokens.weight.semibold, letterSpacing: "-0.02em", color: pal.text, margin: 0 }}>Any questions?</h2>
        </div>
        <p style={{ ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.65, margin: "12px 0 0", maxWidth: 280 }}>
          The short answers. The <Link to="/docs" className="tl" style={{ color: pal.text }}>docs</Link> have the rest.
        </p>
      </div>
      <div className="faq-list">
        {FAQ.map(([q, a], i) => {
          const open = openIdx === i;
          const hot = hover === i;
          return (
            <div key={q} style={{ borderBottom: `1px solid ${pal.borderSubtle}` }}>
              <h3 style={{ margin: 0 }}>
                <button type="button" aria-expanded={open} aria-controls={`faq-a-${i}`}
                  onClick={() => { setOpenIdx(open ? null : i); setPressed(i); }}
                  onMouseEnter={() => setHover(i)} onMouseLeave={() => { setHover(null); setPressed(null); }}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: 16, border: "none", cursor: "pointer", textAlign: "left",
                    padding: "20px 0", fontFamily: tokens.font.sans, color: pal.text,
                    background: hot && pressed !== i ? pal.bgSubtle : "transparent",
                    transition: `background 450ms ${EASE_HOVER}`,
                  }}>
                  <span style={{
                    flex: 1, minWidth: 0, fontSize: "clamp(17px, 1.6vw, 21px)", lineHeight: 1.3, fontWeight: tokens.weight.semibold, letterSpacing: "-0.015em",
                    paddingLeft: hot ? 10 : 0, transition: `padding 450ms ${EASE_HOVER}`,
                  }}>{q}</span>
                  <span style={{ paddingRight: hot ? 10 : 4, transition: `padding 450ms ${EASE_HOVER}`, display: "inline-flex" }}>
                    <span aria-hidden="true" style={{
                      width: 12, height: 12, background: pal.accent, flexShrink: 0,
                      borderRadius: open ? 6 : hot ? 4 : 2.5,
                      transform: open ? "rotate(45deg) scale(0.72)" : hot ? "rotate(-16deg) scale(0.82)" : "none",
                      transition: `transform 450ms ${EASE_HOVER}, border-radius 450ms ${EASE_HOVER}`,
                    }} />
                  </span>
                </button>
              </h3>
              <FaqAnswer open={open} id={`faq-a-${i}`}>{a}</FaqAnswer>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── 8. Studio call to action ─────────────────────────────────
// After Instantly's CTA (details.so), in our greys: a wide rounded panel with
// centred copy and two pill buttons. The copy rises into place once, the first
// time it scrolls into view, on desktop only.
function StudioCta() {
  const { theme, gate } = useSite();
  const pal = usePalette();
  const ref = useRef(null);
  const [shown, setShown] = useState(() => typeof window === "undefined" || reducedMotion() || window.innerWidth < 992);
  useEffect(() => {
    if (shown || !ref.current || typeof IntersectionObserver === "undefined") { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { rootMargin: "0px 0px -22% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const pill = { display: "inline-flex", alignItems: "center", gap: 8, height: 46, padding: "0 22px", borderRadius: 999, cursor: "pointer", fontFamily: tokens.font.sans, ...tokens.type.base, fontWeight: tokens.weight.semibold };
  return (
    <div ref={ref} className="cta-panel" style={{
      position: "relative", overflow: "hidden", borderRadius: 24, border: `1px solid ${pal.borderSubtle}`,
      background: theme === "dark" ? pal.bgSubtle : "#F4F4F2", padding: "clamp(72px, 11vw, 150px) 24px", textAlign: "center",
    }}>
      <div aria-hidden="true" className="cta-grid" style={{ color: pal.text }} />
      <div style={{
        position: "relative", display: "flex", flexDirection: "column", alignItems: "center",
        opacity: shown ? 1 : 0, transform: shown ? "none" : "translateY(100px)",
        transition: `opacity 1000ms ${EASE_HOVER}, transform 1000ms ${EASE_HOVER}`,
      }}>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1.1, fontWeight: tokens.weight.semibold, letterSpacing: "-0.025em", color: pal.text, margin: 0, maxWidth: 620 }}>
          Want it designed into your product?
        </h2>
        <p style={{ ...tokens.type.md, color: pal.textSecondary, lineHeight: 1.6, margin: "14px 0 0", maxWidth: 460 }}>
          Halaska Studio designs and builds AI product interfaces with founders. This is the kit behind <a href="https://dash.halaska.com" target="_blank" rel="noreferrer" className="tl" style={{ color: pal.text }}>Dash</a>.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 28 }}>
          <button type="button" className="cta-btn" onClick={() => window.open(BOOK_URL, "_blank", "noopener,noreferrer")}
            style={{ ...pill, border: "none", background: pal.text, color: pal.bg }}>Book a call <span aria-hidden="true">↗</span></button>
          <button type="button" className="cta-btn" onClick={() => gate.requestPrompt({ placement: "cta" })}
            style={{ ...pill, border: `1px solid ${pal.borderSubtle}`, background: pal.bgElevated, color: pal.text }}>Use the kit</button>
        </div>
        <p style={{ ...tokens.type.sm, color: pal.textTertiary, margin: "24px 0 0" }}>
          Made by <a href="https://chrishalaska.com" target="_blank" rel="noreferrer" className="tl" style={{ color: pal.textSecondary }}>Chris Halaska</a> and <a href="https://halaska.com" target="_blank" rel="noreferrer" className="tl" style={{ color: pal.textSecondary }}>Halaska Studio</a>
        </p>
      </div>
    </div>
  );
}

export function Landing() {
  usePageMeta(null, "A UI kit for AI products. Screens, AI UX patterns and components in one React file, made for founders building with coding agents.");
  const { theme } = useSite();
  const pal = usePal(theme);
  const textLink = { color: pal.text };
  // One layout choice drives the comparison and the screens.
  const [layout, setLayout] = useLayout();
  const stars = useGitHubStars();

  return (
    <div className="site-landing">
      {/* 1. Hero */}
      <section style={{ paddingTop: 72 }}>
        <div style={{ maxWidth: 640 }}>
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
          <a href="https://ui.shadcn.com" target="_blank" rel="noreferrer" style={{
            display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 12px 5px 10px", borderRadius: tokens.radius.pill,
            border: `1px solid ${pal.borderSubtle}`, background: pal.bgSubtle, ...tokens.type.sm, fontWeight: tokens.weight.medium, color: pal.textSecondary,
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ color: pal.text }}><path d="M20 12 12 20M18.5 3.5 3.5 18.5" /></svg>
            Built on shadcn/ui
          </a>
          <GitHubStarButton height={30.5} pill />
          </div>
          <h1 className="hero-title" data-face={HERO_FACE} style={{ fontSize: "clamp(34px, 6.4vw, 56px)", color: pal.text, margin: 0 }}>
            Make your AI prototype look designed.
          </h1>
          <p style={{ ...tokens.type.md, color: pal.textSecondary, lineHeight: 1.65, margin: "20px 0 28px", maxWidth: 420 }}>
            Free, MIT-licensed components and patterns for AI products: {COUNTS.components} components and {COUNTS.patterns} patterns in one React file, built on shadcn/ui. Paste one prompt into your coding agent and it applies them.
          </p>
          <InlineGate placement="hero" size="lg" />
          <p style={{ ...tokens.type.sm, color: pal.textTertiary, margin: "18px 0 0" }}>
            Built by <Link to="https://chrishalaska.com" className="tl" style={{ ...textLink, color: pal.textSecondary }}>Chris Halaska</Link> and <Link to="https://halaska.com" className="tl" style={{ ...textLink, color: pal.textSecondary }}>Halaska Studio</Link>
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 32px", marginTop: 40, paddingTop: 20, borderTop: `1px solid ${pal.borderSubtle}` }}>
          <Link to="/patterns"><Count n={COUNTS.patterns} label="patterns" /></Link>
          <Link to="/components"><Count n={COUNTS.components} label="components" /></Link>
          {stars != null && <a href={REPO_URL} target="_blank" rel="noreferrer"><Count n={stars.toLocaleString("en")} label={stars === 1 ? "GitHub star" : "GitHub stars"} /></a>}
        </div>
      </section>

      {/* 2. Live components, first */}
      <Block eyebrow="Components" title="Components, from buttons to agents" lead="The base set you expect, plus the parts an AI product needs. Every one is live; click through for its page and code.">
        <div className="masonry">
          <ButtonTile /><CalendarTile /><OrbTile /><InputTile /><ThinkingTile /><CardTile /><TableTile />
          <ConfidenceTile /><SwitchTile /><AlertTile /><TabsTile /><AvatarTile /><ProgressTile /><SnippetTile />
        </div>
        <ViewAll to="/components">{`View all ${COUNTS.components} components`}</ViewAll>
      </Block>

      {/* 3. Whole screens, made of the components */}
      <Block eyebrow="Screens" title="Whole screens, made of the components" lead="The same chat before and after the kit, then complete screens built only from it. Each marker names the pattern in that part of the screen.">
        <ScreensTabs layout={layout} setLayout={setLayout} />
      </Block>

      {/* 4. Styles */}
      <Block eyebrow="Styles" title="Make it yours, and see it in place" lead="Corners, colour, headline font, light and dark. Pick here and every preview on the site follows; the same settings work in your project.">
        <StylesBlock />
        <div style={{ marginTop: 20 }}><ArrowLink to="/styles">More on styles</ArrowLink></div>
      </Block>

      {/* 5. Everything in the kit */}
      <Block eyebrow="Index" title="Everything in the kit" lead={`${COUNTS.patterns} patterns for every stage of an agent's work and ${COUNTS.components} components that follow the shadcn/ui list, with Halaska additions tagged.`}>
        <KitWall />
      </Block>

      {/* 6. How it works */}
      <Block eyebrow="How it works" title="One prompt, and the kit is in" lead="Paste the prompt into your coding agent, or add the file yourself with one command.">
        <SetupTabs />
        <ol className="how-steps" style={{ listStyle: "none", padding: 0, margin: "40px 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 16 }}>
          {HOW.map(([title, body], i) => (
            <li key={title} style={{ display: "flex", flexDirection: "column", borderRadius: FRAME_RADIUS, border: `1px solid ${pal.borderSubtle}`, background: pal.bgElevated, overflow: "hidden" }}>
              <div aria-hidden="true" style={{ height: 132, background: pal.bgSubtle, borderBottom: `1px solid ${pal.borderSubtle}`, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
                <StepArt step={i} />
              </div>
              <div style={{ padding: 18 }}>
                <div style={{ fontFamily: tokens.font.mono, fontSize: 12, color: pal.accentText, marginBottom: 8 }}>{`0${i + 1}`}</div>
                <div style={{ ...tokens.type.md, fontWeight: tokens.weight.semibold, color: pal.text }}>{title}</div>
                <p style={{ ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.65, margin: "6px 0 0" }}>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Block>

      {/* 7. FAQ */}
      <section id="faq" style={{ marginTop: GAP, scrollMarginTop: 28 }}>
        <FaqList />
      </section>

      {/* 8. Built by a studio */}
      <section style={{ marginTop: GAP }}>
        <StudioCta />
      </section>
    </div>
  );
}
