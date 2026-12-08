// The GitHub star button: the GitHub mark, "Star", and the repository's live
// star count. The count comes from GitHub's public API once a session and is
// kept in sessionStorage, so moving between pages never asks again. Until
// GitHub answers, or if it doesn't (rate limit, offline), the button reads
// "Star" on its own and still links to the repository.
import { useEffect, useState } from "react";
import { usePal, tokens, motion, radiusFor, rr } from "../kit";
import { useSite } from "../state";

export const REPO = "Halaska-Studio/ui";
export const REPO_URL = `https://github.com/${REPO}`;
const KEY = "halaska:gh-stars";

const read = () => { try { const v = window.sessionStorage.getItem(KEY); return v != null && /^\d+$/.test(v) ? +v : null; } catch (e) { return null; } };
const save = (n) => { try { window.sessionStorage.setItem(KEY, String(n)); } catch (e) { /* private mode */ } };

// One request per page load, shared by every button on the page.
let pending = null;
const fetchStars = () => {
  if (!pending) {
    pending = fetch(`https://api.github.com/repos/${REPO}`, { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { const n = d && typeof d.stargazers_count === "number" ? d.stargazers_count : null; if (n != null) save(n); return n; })
      .catch(() => null);
  }
  return pending;
};

export function useGitHubStars() {
  const [stars, setStars] = useState(read);
  useEffect(() => {
    if (stars != null || typeof fetch === "undefined") return;
    let live = true;
    fetchStars().then((n) => { if (live && n != null) setStars(n); });
    return () => { live = false; };
  }, []);
  return stars;
}

// 999 stays as is; 1,234 reads 1.2k.
export const formatStars = (n) => (n < 1000 ? String(n) : n < 1e6 ? `${Math.floor(n / 100) / 10}k` : `${Math.floor(n / 1e5) / 10}m`);

export const GitHubMark = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>
);

// A 28px button with a hairline, in the kit's corner style. The count fades in
// beside "Star" once it is known, so the button grows once and never jumps back.
// `pill` matches the hero's "Built on shadcn/ui" badge it sits beside.
export function GitHubStarButton({ height = 28, pill = false }) {
  const { theme } = useSite();
  const pal = usePal(theme);
  const stars = useGitHubStars();
  const [hover, setHover] = useState(false);
  const label = stars != null ? `Star Halaska UI on GitHub, ${stars.toLocaleString("en")} stars` : "Star Halaska UI on GitHub";
  return (
    <a href={REPO_URL} target="_blank" rel="noreferrer" aria-label={label} title={label}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        display: "inline-flex", alignItems: "center", gap: pill ? 8 : 6, height, padding: pill ? "0 12px 0 10px" : "0 10px 0 8px", flexShrink: 0, boxSizing: "border-box",
        borderRadius: pill ? tokens.radius.pill : rr(radiusFor(height)),
        background: pill ? (hover ? pal.bgMuted : pal.bgSubtle) : (hover ? pal.bgSubtle : pal.bg), boxShadow: `inset 0 0 0 1px ${pill ? pal.borderSubtle : pal.border}`,
        ...(pill ? tokens.type.sm : tokens.type.xs), fontFamily: tokens.font.sans, fontWeight: tokens.weight.medium, color: pill ? pal.textSecondary : pal.text, whiteSpace: "nowrap", textDecoration: "none",
        transition: `background ${motion.fast} ${motion.easeOut}`,
      }}>
      <span style={{ color: pal.text, display: "inline-flex" }}><GitHubMark size={14} /></span>
      <span>Star</span>
      {stars != null && (
        <>
          <span aria-hidden="true" style={{ width: 1, alignSelf: "stretch", margin: pill ? "8px 0" : "7px 0", background: pill ? pal.borderSubtle : pal.border }} />
          <span className="gh-stars-n" style={{ fontVariantNumeric: "tabular-nums", color: pal.textSecondary }}>{formatStars(stars)}</span>
        </>
      )}
    </a>
  );
}
