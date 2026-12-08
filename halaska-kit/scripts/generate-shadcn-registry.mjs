// Generates a shadcn registry so the kit installs with the shadcn CLI:
//   npx shadcn@latest add https://ui.halaska.com/r/halaska-ui.json   the whole kit
//   npx shadcn@latest add https://ui.halaska.com/r/button.json       one component
// The kit is one file, so every component item depends on the base item:
// the CLI adds components/halaska-kit.jsx once and prints how to use the
// component. Writes public/r/ (git-ignored). Runs on prebuild.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { COMPONENTS } from "../src/site/data/components/index.js";

const ORIGIN = process.env.REGISTRY_ORIGIN || "https://ui.halaska.com";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "r");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const kit = readFileSync(join(root, "halaska-kit-v1.0.jsx"), "utf8");
const BASE = "halaska-ui";
const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
const write = (name, data) => writeFileSync(join(out, `${name}.json`), JSON.stringify(data, null, 2));

// The usage snippet from a component's examples file, with the import
// pointed at where the CLI puts the kit.
const usageFor = (slug) => {
  const file = join(root, "src", "site", "examples", "components", `${slug}.jsx`);
  if (!existsSync(file)) return null;
  const m = readFileSync(file, "utf8").match(/export const usage = `([\s\S]*?)`;/);
  return m ? m[1].replace(/from "\.\/halaska-kit"/g, 'from "@/components/halaska-kit"') : null;
};

const base = {
  $schema: ITEM_SCHEMA,
  name: BASE,
  type: "registry:component",
  title: "Halaska UI",
  description: "The whole kit in one React file: AI UX patterns and styled components for agents, chat and generative UI, built on the shadcn/ui base. react and react-dom only.",
  dependencies: [],
  files: [{ path: "halaska-kit.jsx", type: "registry:component", target: "components/halaska-kit.jsx", content: kit }],
  docs: `Halaska UI is in components/halaska-kit.jsx. Import from "@/components/halaska-kit". Props for every export: ${ORIGIN}/llms.txt`,
};
write(BASE, base);

const items = COMPONENTS.map((c) => {
  const usage = usageFor(c.slug);
  const item = {
    $schema: ITEM_SCHEMA,
    name: c.slug,
    type: "registry:component",
    title: c.name,
    description: c.description,
    registryDependencies: [`${ORIGIN}/r/${BASE}.json`],
    files: [],
    docs: `${c.name} comes from components/halaska-kit.jsx (exports: ${(c.exports || []).join(", ")}).${usage ? `\n\n${usage}` : ""}\n\nDocs: ${ORIGIN}/components/${c.slug}`,
    meta: { exports: c.exports || [], page: `${ORIGIN}/components/${c.slug}` },
  };
  write(c.slug, item);
  return item;
});

// The index, as the shadcn registry schema describes it, without file contents.
const strip = ({ $schema, files, ...rest }) => ({ ...rest, files: (files || []).map(({ content, ...f }) => f) });
writeFileSync(join(out, "registry.json"), JSON.stringify({
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: BASE,
  homepage: ORIGIN,
  items: [strip(base), ...items.map(strip)],
}, null, 2));

console.log(`shadcn registry: ${items.length + 1} items in public/r`);
