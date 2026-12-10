// Social shots: small motion studies posted on X, each one a live example on
// a component page. This list is the source of truth for the /shots page,
// the "Shot" mark on component pages and the link that goes in the reply.
//
// A shot on a component: write the example in src/site/examples/components/<slug>.jsx,
// then add an entry here. `id` becomes the link's anchor, so keep it stable
// once the post is out: ui.halaska.com/components/<component>#<id>.
// A one-off that is not a kit component lives in the Lab: write it as
// src/site/examples/lab/<id>.jsx (same `// @example` markers, first example
// is the demo) and add an entry with `lab: true` and no component. It gets
// its own page at ui.halaska.com/lab/<id>.
// Every shot is framed the same way (see ui/Stage.jsx): a 4:3 field with the
// piece about 360px wide in the middle. Add `ratio: "1 / 1"` (or another CSS
// aspect ratio) only when the subject needs a different frame.
// Fill in `post` with the X link after posting. See docs/social-shots.md.
export const SHOTS = [
  {
    id: "halaska-ui-reel", lab: true,
    title: "Halaska UI in 14 seconds",
    blurb: "One camera move through the kit: an agent thinking, out to a canvas of components, into a card as it changes colour, corners and headline face, then out to its screen and into dark mode. 96 built-in styles, over 400 million with your own brand colour.",
    added: "2026-12-08",
  },
  {
    id: "refine-with-chat", lab: true,
    title: "Refine with chat",
    blurb: "A customer satisfaction card you change by talking to it. Ask for the past 3 months, just the paid plans, then paid against free, and the chart answers in place.",
    added: "2026-12-02", post: "https://x.com/chalaska/status/2128139145398927490",
  },
];

export const SITE_ORIGIN = "https://ui.halaska.com";
export const shotPath = (s) => (s.lab ? `/lab/${s.id}` : `/components/${s.component}#${s.id}`);
export const shotUrl = (s) => SITE_ORIGIN + shotPath(s);
export const shotFor = (component, example) => SHOTS.find((s) => !s.lab && s.component === component && s.example === example);
export const labBySlug = (id) => SHOTS.find((s) => s.lab && s.id === id);
// An example's anchor on its component page: the shot id when it is a shot,
// otherwise its title in kebab case.
export const exampleAnchor = (component, ex) => shotFor(component, ex.name)?.id
  || ex.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
