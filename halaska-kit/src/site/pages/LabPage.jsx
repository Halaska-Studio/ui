// A Lab piece: a one-off motion study that is not (yet) a kit component.
// Same shape as a component page, smaller: header, the live demo with its
// code, any further examples, and the way back to all shots.
import { usePal, tokens } from "../kit";
import { useSite, usePageMeta } from "../state";
import { labBySlug } from "../data/shots";
import { Stage } from "../ui/Stage";
import { PreviewFrame } from "../ui/PreviewFrame";
import { PageHeader, Section, ChipLink, DetailLayout } from "../ui/bits";
import { LinkButton } from "../ui/LinkButton";
import { useShotExample } from "./Shots";
import { NotFound } from "./NotFound";

export function LabPage({ slug }) {
  const { theme } = useSite(); const pal = usePal(theme);
  const shot = labBySlug(slug);
  usePageMeta(shot?.title, shot?.blurb);
  const ex = useShotExample(shot || { id: slug, lab: true }, !!shot);
  if (!shot) return <NotFound />;
  return (
    <DetailLayout>
      <PageHeader eyebrow="Lab" eyebrowTo="/shots" title={shot.title} lead={shot.blurb}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 14, ...tokens.type.sm, color: pal.textTertiary }}>
          <LinkButton path={`/lab/${shot.id}`} text="Copy link" />
          {shot.post && <ChipLink to={shot.post}>See the post on X</ChipLink>}
        </div>
      </PageHeader>
      <PreviewFrame code={ex ? (ex.usage ? `${ex.usage.trim()}\n\n${ex.code}` : ex.code) : undefined} minHeight={0} flush canvas={false} replay>
        <Stage ratio={shot.ratio}>{ex ? <ex.Component /> : null}</Stage>
      </PreviewFrame>
      <Section id="about" title="About the Lab" lead="Lab pieces are one-off motion studies built with the kit. The ones that earn a place become components." />
    </DetailLayout>
  );
}
