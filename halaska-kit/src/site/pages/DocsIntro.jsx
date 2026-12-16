// Docs: the introduction (what the kit is and where to start) and the
// accessibility page, built from the a11y notes on every component entry.
import { useState } from "react";
import { usePal, tokens } from "../kit";
import { useSite, usePageMeta } from "../state";
import { PageHeader, Section, DetailLayout, Prose, Card } from "../ui/bits";
import { CodeBlock } from "../ui/CodeBlock";
import { Link } from "../router";
import { COMPONENTS, SCREENS, COUNTS } from "../registry";
import { COMPONENT_GROUPS } from "../data/components/index.js";

const INTRO_SECTIONS = [
  { id: "whats-in-it", title: "What's in it" },
  { id: "install", title: "Install" },
  { id: "for-agents", title: "For coding agents" },
  { id: "licence", title: "Licence" },
];

function Tile({ to, title, count, body }) {
  const pal = usePal(useSite().theme);
  return (
    <Card to={to} style={{ padding: 18 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ ...tokens.type.md, fontWeight: tokens.weight.semibold, color: pal.text }}>{title}</span>
        {count != null && <span style={{ fontFamily: tokens.font.mono, ...tokens.type.sm, color: pal.textTertiary }}>{count}</span>}
      </div>
      <span style={{ ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.6 }}>{body}</span>
    </Card>
  );
}

export function DocsIntro() {
  usePageMeta("Introduction", "What Halaska UI is, what's in it, and how to install it: one prompt, one file, or the shadcn CLI.");
  const pal = usePal(useSite().theme);
  const link = { color: pal.text };
  return (
    <DetailLayout sections={INTRO_SECTIONS}>
      <PageHeader title="Introduction"
        lead={`Halaska UI is a free, MIT-licensed React kit for AI products: ${COUNTS.components} components and ${COUNTS.patterns} patterns in one file, built on the shadcn/ui base. It needs react and react-dom, nothing else.`} />

      <Section id="whats-in-it" title="What's in it" lead="Three layers, each built from the one below, and skills to build with them.">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 }}>
          <Tile to="/components" title="Components" count={COUNTS.components} body="The shadcn/ui list you know, plus the parts an AI product needs." />
          <Tile to="/patterns" title="Patterns" count={COUNTS.patterns} body="Thinking, plans, approvals, tool calls, receipts and recovery." />
          <Tile to="/screens" title="Screens" count={SCREENS.length} body="Whole screens built only from the kit, marked with the patterns they use." />
          <Tile to="/skills" title="Skills" body="Claude skills ready to use." />
        </div>
      </Section>

      <Section id="install" title="Install" lead="Paste one prompt into your coding agent and it does the rest. Or add the file yourself.">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <CodeBlock code="curl -o src/halaska-kit.jsx https://ui.halaska.com/halaska-kit.jsx" />
          <CodeBlock code="npx shadcn@latest add https://ui.halaska.com/r/halaska-ui.json" />
          <Prose>Every option is on the <Link to="/docs/install" className="tl" style={link}>Install</Link> page. To match your brand, see <Link to="/styles" className="tl" style={link}>Styles</Link> and <Link to="/docs/theming" className="tl" style={link}>Theming</Link>.</Prose>
        </div>
      </Section>

      <Section id="for-agents" title="For coding agents" lead="Plain files an agent can read before it builds.">
        <Prose>
          <a href="/llms.txt" className="tl" style={link}>/llms.txt</a> lists every export and its props. <a href="/install.md" className="tl" style={link}>/install.md</a> is the guide the prompt points to. <a href="/r/registry.json" className="tl" style={link}>/r/registry.json</a> is the shadcn registry index.
        </Prose>
      </Section>

      <Section id="licence" title="Licence">
        <Prose>MIT. Use it in anything, personal or commercial. The source is on <a href="https://github.com/Halaska-Studio/ui" target="_blank" rel="noreferrer" className="tl" style={link}>GitHub</a>.</Prose>
      </Section>
    </DetailLayout>
  );
}

const withA11y = COMPONENTS.filter((c) => (c.a11y || []).length);
const A11Y_GROUPS = COMPONENT_GROUPS.filter((g) => withA11y.some((c) => c.group === g));

export function DocsAccessibility() {
  usePageMeta("Accessibility", "How each Halaska UI component handles keyboard, focus, roles and labels.");
  const pal = usePal(useSite().theme);
  const [q, setQ] = useState("");
  const match = (c) => !q || c.name.toLowerCase().includes(q.toLowerCase());
  return (
    <DetailLayout sections={A11Y_GROUPS.map((g) => ({ id: `a11y-${g.toLowerCase().replace(/\W+/g, "-")}`, title: g }))}>
      <PageHeader title="Accessibility"
        lead="Components use native elements where they exist, so keyboard and screen reader support comes built in. Where they don't, roles, labels and focus are handled for you. These are the notes for each one." />
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter components" aria-label="Filter components"
        style={{ width: "100%", maxWidth: 320, height: 34, padding: "0 12px", borderRadius: 8, border: `1px solid ${pal.borderSubtle}`, background: pal.bgSubtle, color: pal.text, ...tokens.type.sm, fontFamily: tokens.font.sans }} />
      {A11Y_GROUPS.map((g) => {
        const list = withA11y.filter((c) => c.group === g && match(c));
        if (!list.length) return null;
        return (
          <Section key={g} id={`a11y-${g.toLowerCase().replace(/\W+/g, "-")}`} title={g}>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {list.map((c) => (
                <div key={c.slug}>
                  <Link to={`/components/${c.slug}`} className="tl" style={{ ...tokens.type.base, fontWeight: tokens.weight.semibold, color: pal.text }}>{c.name}</Link>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18, ...tokens.type.sm, color: pal.textSecondary, lineHeight: 1.65 }}>
                    {c.a11y.map((line) => <li key={line}>{line}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        );
      })}
    </DetailLayout>
  );
}
