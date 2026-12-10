// Small layout pieces shared by the page templates.
import { usePal, tokens, motion, Text, Heading } from "../kit";
import { useSite } from "../state";
import { Link } from "../router";

// Site framing containers (preview frames, tiles, cards, stage frames) take
// one tighter corner than the kit's own cards, so the frame never crowds
// the controls sitting inside it.
export const FRAME_RADIUS = 10;

// Running text on the site: one small size, with room around it.
export const SITE_TEXT = { fontSize: 13, lineHeight: "20px", letterSpacing: "0.005em" };

export function TagPill({ children, tone = "neutral" }) {
  const { theme } = useSite(); const pal = usePal(theme);
  const accent = tone === "accent";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", height: 16, padding: "0 5px", borderRadius: 3, flexShrink: 0,
      fontFamily: tokens.font.mono, fontSize: 10, letterSpacing: "0.01em",
      border: `1px solid ${accent ? pal.textMuted : pal.border}`, background: "transparent", color: accent ? pal.textSecondary : pal.textTertiary,
    }}>{children}</span>
  );
}
export const tagTone = (t) => (t === "AI" || t === "New" ? "accent" : "neutral");

export function Count({ n, label }) {
  const { theme } = useSite(); const pal = usePal(theme);
  return (
    <span style={{ display: "inline-flex", alignItems: "baseline", gap: 6 }}>
      <span style={{ fontFamily: tokens.font.mono, ...tokens.type.lg, fontWeight: tokens.weight.semibold, color: pal.text }}>{n}</span>
      <span style={{ ...tokens.type.sm, color: pal.textTertiary }}>{label}</span>
    </span>
  );
}

export function PageHeader({ title, lead, tags = [], children }) {
  const { theme } = useSite(); const pal = usePal(theme);
  return (
    <header style={{ marginBottom: 48 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", }}>
        <h1 style={{ fontSize: 26, lineHeight: "32px", fontWeight: 500, letterSpacing: "-0.025em", color: pal.text, margin: 0 }}>{title}</h1>
        {tags.map((t) => <TagPill key={t} tone={tagTone(t)}>{t}</TagPill>)}
      </div>
      {lead && <p style={{ ...SITE_TEXT, color: pal.textSecondary, margin: "12px 0 0", maxWidth: 420 }}>{lead}</p>}
      {children}
    </header>
  );
}

export function Section({ id, title, lead, children, style: sp }) {
  const { theme } = useSite(); const pal = usePal(theme);
  return (
    <section id={id} style={{ marginTop: 80, scrollMarginTop: 28, ...sp }}>
      <h2 style={{ fontSize: 16, lineHeight: "22px", fontWeight: 500, color: pal.text, margin: "0 0 4px", letterSpacing: "-0.01em" }}>{title}</h2>
      {lead && <p style={{ ...SITE_TEXT, color: pal.textSecondary, margin: "0 0 24px", maxWidth: 420 }}>{lead}</p>}
      <div style={{ marginTop: lead ? 0 : 18 }}>{children}</div>
    </section>
  );
}

export function ChipLink({ to, children, mono }) {
  const { theme } = useSite(); const pal = usePal(theme);
  return (
    <Link to={to} className="chip" style={{
      display: "inline-flex", alignItems: "center", gap: 6, height: 26, padding: "0 9px", borderRadius: 5,
      background: "transparent", boxShadow: `inset 0 0 0 1px ${pal.borderSubtle}`, color: pal.textSecondary,
      ...tokens.type.sm, fontFamily: mono ? tokens.font.mono : tokens.font.sans, whiteSpace: "nowrap",
      transition: `background ${motion.fast} ${motion.easeOut}`,
    }}>{children}</Link>
  );
}

export function PrevNext({ prev, next }) {
  const { theme } = useSite(); const pal = usePal(theme);
  const cell = (item, dir) => item ? (
    <Link to={item.to} className="tl-link" style={{
      flex: 1, minWidth: 0, padding: "14px 16px", borderRadius: FRAME_RADIUS, border: `1px solid ${pal.borderSubtle}`,
      display: "flex", flexDirection: "column", gap: 2, alignItems: dir === "next" ? "flex-end" : "flex-start",
    }}>
      <span style={{ ...tokens.type.xs, color: pal.textTertiary }}>{dir === "next" ? "Next" : "Previous"}</span>
      <span className="tl" style={{ ...SITE_TEXT, fontWeight: 500, color: pal.text }}>{item.label}</span>
    </Link>
  ) : <span style={{ flex: 1 }} />;
  return <nav aria-label="Previous and next" style={{ display: "flex", gap: 12, marginTop: 96 }}>{cell(prev, "prev")}{cell(next, "next")}</nav>;
}

// Detail layout: the article plus the "On this page" rail on wide screens.
export function DetailLayout({ sections = [], wide, children }) {
  const { theme } = useSite(); const pal = usePal(theme);
  return (
    <div className="site-main">
      <article className={wide ? "site-article wide" : "site-article"}>{children}</article>
      {sections.length > 0 && (
        <aside className="site-rail" aria-label="On this page">
          <div style={{ ...tokens.type.xs, color: pal.textTertiary, marginBottom: 10 }}>On this page</div>
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={(e) => { e.preventDefault(); const el = document.getElementById(s.id); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 28, behavior: "smooth" }); }}
              className="tl-link" style={{ display: "block", padding: "5px 0", ...tokens.type.sm, color: pal.textSecondary }}><span className="tl">{s.title}</span></a>
          ))}
        </aside>
      )}
    </div>
  );
}

export function Card({ to, children, style: sp }) {
  const { theme } = useSite(); const pal = usePal(theme);
  const base = {
    display: "flex", flexDirection: "column", gap: 10, padding: 14, borderRadius: FRAME_RADIUS, minWidth: 0,
    border: `1px solid ${pal.borderSubtle}`, background: pal.bgElevated,
    transition: `border-color ${motion.normal} ${motion.easeInOut}, background ${motion.smooth} ${motion.easeInOut}`, ...sp,
  };
  return to ? <Link to={to} style={base}>{children}</Link> : <div style={base}>{children}</div>;
}

export function Prose({ children }) {
  const { theme } = useSite(); const pal = usePal(theme);
  return <div style={{ ...SITE_TEXT, lineHeight: "21px", color: pal.textSecondary, maxWidth: 420 }}>{children}</div>;
}
