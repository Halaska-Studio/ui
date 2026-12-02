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
// Fill in `post` with the X link after posting. See docs/social-shots.md.
export const SHOTS = [
  {
    id: "delete-with-a-little-joy", component: "item", example: "DeleteWithJoy",
    title: "Delete with a little joy",
    blurb: "The row pops, a few sparks fly from the bin and the list closes the gap. Undo brings it back.",
    added: "2026-12-02", post: null,
  },
  {
    id: "agent-status-live", component: "status-dot", example: "AgentStatusLive",
    title: "Agent status, live",
    blurb: "Three agents change state on their own: working, done, failed and retrying. The dot and the label move together.",
    added: "2026-12-02", post: null,
  },
  {
    id: "thinking-then-answer", component: "thinking-indicator", example: "ThinkingThenAnswer",
    title: "Thinking, then the answer",
    blurb: "The agent says what it is doing at each step, then the answer streams in where the steps were.",
    added: "2026-12-02", post: null,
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
