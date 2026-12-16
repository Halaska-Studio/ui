// Skills: free Claude skills for building with the kit and AI tools. This
// list is the source of truth for /skills, each /skills/<slug> page, search,
// the sidebar and the prerendered text in llms-full.txt. Pure data.
//
// Each skill's SKILL.md lives once, at public/skills/<slug>/SKILL.md. The
// page reads that file for its Copy button and preview, and links to it for
// the download, so the two never drift. When the skill changes, replace that
// file and move `updated` to the day you did.
//
// `note` stays hidden until `published` is true.
export const SKILLS_LEAD = "Free Claude skills for building with Halaska UI and AI tools.";

export const SKILLS = [
  {
    slug: "design-articulation",
    name: "Design articulation",
    line: "Turns a rough UI request into a designer's brief, then builds to it.",
    forWho: "Engineers and founders prompting UI without a designer.",
    updated: "2026-12-16",
    example: {
      prompt: "Make it look clean and modern.",
      before: { src: "/skills/design-articulation/before.jpg", alt: "A dashboard built from the prompt without the skill: four equal stat cards with sparklines, two charts and a feature adoption list, every panel at the same weight." },
      after: { src: "/skills/design-articulation/after.jpg", alt: "The same prompt with the skill: three plain numbers, one weekly trend line, and a Needs attention list of seven accounts whose usage dropped, each with a link to open it." },
      width: 2560, height: 1600,
    },
    steps: ["Reads your UI kit.", "Asks up to three questions.", "Writes the brief.", "Explains each choice.", "Reviews the build."],
    install: "Save as SKILL.md in a design-articulation folder, then add it to Claude (or put the folder in ~/.claude/skills/ for Claude Code).",
    page: "https://claude.ai/artifact/XEczHnMv1JyFka3rrAw8M7",
    note: { href: "https://halaska.com/notes/brief-ai-like-a-designer", published: false },
  },
];

export const skillPath = (s) => `/skills/${s.slug}`;
export const skillFile = (s) => `/skills/${s.slug}/SKILL.md`;
export const skillBySlug = (slug) => SKILLS.find((s) => s.slug === slug);
