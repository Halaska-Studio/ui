// Skills: the list at /skills and one page per skill at /skills/<slug>.
// Each page reads its SKILL.md from public/skills/<slug>/SKILL.md, the one
// copy, for the Copy button and the preview; the download links to the same
// file. See data/skills.js.
import { useEffect, useState } from "react";
import { Button, usePal, tokens } from "../kit";
import { useSite, usePageMeta } from "../state";
import { SKILLS, SKILLS_LEAD, skillBySlug, skillPath, skillFile } from "../data/skills";
import { PageHeader, Section, DetailLayout, Card, Prose, FRAME_RADIUS, SITE_TEXT } from "../ui/bits";
import { CodeBlock } from "../ui/CodeBlock";
import { copyText } from "../email/gate";
import { Link } from "../router";
import { NotFound } from "./NotFound";

// "2026-12-16" as "16 Dec 2026".
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const formatDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

export function SkillsIndex() {
  usePageMeta("Skills", SKILLS_LEAD);
  const pal = usePal(useSite().theme);
  return (
    <DetailLayout>
      <PageHeader title="Skills" lead={SKILLS_LEAD} />
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {SKILLS.map((s) => (
          <Card key={s.slug} to={skillPath(s)} style={{ padding: 18, gap: 4 }}>
            <span style={{ ...SITE_TEXT, fontWeight: 500, color: pal.text }}>{s.name}</span>
            <span style={{ ...SITE_TEXT, color: pal.textSecondary }}>{s.line}</span>
          </Card>
        ))}
      </div>
    </DetailLayout>
  );
}

function useSkillFile(skill) {
  const [text, setText] = useState(null);
  useEffect(() => {
    let live = true;
    fetch(skillFile(skill)).then((r) => (r.ok ? r.text() : Promise.reject())).then((t) => live && setText(t)).catch(() => live && setText(false));
    return () => { live = false; };
  }, [skill.slug]);
  return text;
}

function Shot({ shot, caption, width, height }) {
  const pal = usePal(useSite().theme);
  return (
    <figure style={{ margin: 0, minWidth: 0 }}>
      <img src={shot.src} alt={shot.alt} width={width} height={height} loading="lazy"
        style={{ display: "block", width: "100%", height: "auto", borderRadius: FRAME_RADIUS, border: `1px solid ${pal.borderSubtle}`, background: "#fff" }} />
      <figcaption style={{ ...SITE_TEXT, color: pal.textSecondary, marginTop: 8 }}>{caption}</figcaption>
    </figure>
  );
}

export function SkillPage({ slug }) {
  const skill = skillBySlug(slug);
  usePageMeta(skill?.name, skill?.line);
  const pal = usePal(useSite().theme);
  const text = useSkillFile(skill || SKILLS[0]);
  const [copied, setCopied] = useState(false);
  if (!skill) return <NotFound />;
  const ex = skill.example;
  const link = { color: pal.text };
  const copy = () => { if (!text) return; copyText(text); setCopied(true); setTimeout(() => setCopied(false), 1600); };
  // The file itself, not a copy: the same SKILL.md the Copy button reads.
  const download = () => { const a = document.createElement("a"); a.href = skillFile(skill); a.download = "SKILL.md"; document.body.appendChild(a); a.click(); a.remove(); };
  return (
    <DetailLayout wide>
      <PageHeader title={skill.name} lead={skill.line}>
        <p style={{ ...SITE_TEXT, color: pal.textSecondary, margin: "4px 0 0", maxWidth: 420 }}>For {skill.forWho.charAt(0).toLowerCase() + skill.forWho.slice(1)}</p>
        <p style={{ ...tokens.type.xs, fontFamily: tokens.font.mono, color: pal.textTertiary, margin: "12px 0 0" }}>Updated {formatDate(skill.updated)}</p>
      </PageHeader>

      <figure style={{ margin: 0 }}>
        <p style={{ ...SITE_TEXT, color: pal.text, margin: "0 0 12px" }}>“{ex.prompt}”</p>
        <div className="skill-pair" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
          <Shot shot={ex.before} caption="Without the skill" width={ex.width} height={ex.height} />
          <Shot shot={ex.after} caption="With the skill" width={ex.width} height={ex.height} />
        </div>
      </figure>

      <Section id="steps" title="What it does">
        <ol style={{ margin: 0, paddingLeft: 18, ...SITE_TEXT, lineHeight: "24px", color: pal.textSecondary }}>
          {skill.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </Section>

      <Section id="get" title="Get the skill">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          <Button size="sm" onClick={copy} disabled={!text}>{copied ? "Copied" : "Copy SKILL.md"}</Button>
          <Button size="sm" variant="secondary" onClick={download}>Download</Button>
        </div>
        <Prose>{skill.install}</Prose>
        <CodeBlock code={text || (text === false ? "SKILL.md could not load. Use Download instead." : "Loading")} plain maxHeight={360} style={{ marginTop: 16 }} />
      </Section>

      <Section id="links" title="More">
        <Prose>
          <a href={skill.page} target="_blank" rel="noreferrer" className="tl" style={link}>The skill's own page</a>
          {skill.note?.published && <>{" · "}<a href={skill.note.href} target="_blank" rel="noreferrer" className="tl" style={link}>The note on halaska.com</a></>}
          {" · "}<Link to="/skills" className="tl" style={link}>All skills</Link>
        </Prose>
      </Section>
    </DetailLayout>
  );
}
