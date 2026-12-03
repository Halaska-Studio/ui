// Shots: the small motion studies posted on X, newest first. Each one is a
// live example, either on its component page or in the Lab, so the reply to
// a post can link straight to the demo and its code.
import { useEffect, useState } from "react";
import { usePal, tokens, Text } from "../kit";
import { useSite, usePageMeta } from "../state";
import { SHOTS, shotPath } from "../data/shots";
import { componentBySlug } from "../data/components/index.js";
import { loadComponentExamples, loadLabExamples } from "../ui/examples";
import { Stage } from "../ui/Stage";
import { PreviewFrame, useInView } from "../ui/PreviewFrame";
import { PageHeader, ChipLink, TagPill, DetailLayout } from "../ui/bits";
import { LinkButton } from "../ui/LinkButton";
import { Link } from "../router";

export const SHOTS_LEAD = "Small motion studies from the kit, as posted on X. Every one is live here with its code, and lives in the kit so you can use it.";

// The example a shot points at: a named example on a component page, or a Lab piece's first example.
export function useShotExample(shot, enabled = true) {
  const [ex, setEx] = useState(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    (shot.lab ? loadLabExamples(shot.id) : loadComponentExamples(shot.component)).then((d) => {
      const list = d?.examples || [];
      const found = shot.lab ? list[0] : list.find((e) => e.name === shot.example);
      if (live) setEx(found ? { ...found, usage: d.usage } : false);
    });
    return () => { live = false; };
  }, [shot.id, enabled]);
  return ex;
}

function ShotBlock({ shot }) {
  const { theme } = useSite(); const pal = usePal(theme);
  const [ref, seen] = useInView("600px");
  const ex = useShotExample(shot, seen);
  const comp = shot.component && componentBySlug(shot.component);
  return (
    <section ref={ref} id={shot.id} style={{ scrollMarginTop: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
        <h2 style={{ ...tokens.type.lg, fontWeight: tokens.weight.semibold, color: pal.text, margin: 0, letterSpacing: "-0.01em" }}>
          <Link to={shotPath(shot)} className="tl" style={{ color: pal.text }}>{shot.title}</Link>
        </h2>
        {shot.lab && <TagPill>Lab</TagPill>}
        <span style={{ flex: 1 }} />
        <LinkButton path={shotPath(shot)} label={`Copy link to ${shot.title}`} text="Copy link" />
      </div>
      <p style={{ ...tokens.type.sm, color: pal.textSecondary, margin: "0 0 12px", lineHeight: 1.6, maxWidth: 520 }}>{shot.blurb}</p>
      <PreviewFrame code={ex ? ex.code : undefined} minHeight={0} flush canvas={false} replay>
        <Stage ratio={shot.ratio}>{ex ? <ex.Component /> : <Text size="sm" style={{ color: pal.textTertiary }}>{ex === false ? "This demo is missing." : "Loading"}</Text>}</Stage>
      </PreviewFrame>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 10, ...tokens.type.xs, color: pal.textTertiary }}>
        {comp && <ChipLink to={shotPath(shot)}>{comp.name} in the kit</ChipLink>}
        {shot.lab && <ChipLink to={shotPath(shot)}>Open in the Lab</ChipLink>}
        {shot.post && <ChipLink to={shot.post}>See the post on X</ChipLink>}
        <span style={{ fontFamily: tokens.font.mono }}>{shot.added}</span>
      </div>
    </section>
  );
}

export function ShotsPage() {
  usePageMeta("Shots", SHOTS_LEAD);
  const shots = [...SHOTS].sort((a, b) => (a.added < b.added ? 1 : -1));
  return (
    <DetailLayout sections={shots.map((s) => ({ id: s.id, title: s.title }))}>
      <PageHeader title="Shots" lead={SHOTS_LEAD} />
      <div style={{ display: "flex", flexDirection: "column", gap: 56 }}>
        {shots.map((s) => <ShotBlock key={s.id} shot={s} />)}
      </div>
    </DetailLayout>
  );
}
