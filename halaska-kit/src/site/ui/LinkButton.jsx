// Copies the full URL of a page or an anchor on it, and puts the anchor in
// the address bar so the link can be copied from there too.
import { useState } from "react";
import { usePal, tokens, motion, interactiveBase, radiusFor, rr } from "../kit";
import { useSite } from "../state";
import { copyText } from "../email/gate";

export function LinkButton({ path, label = "Copy link", text }) {
  const { theme } = useSite(); const pal = usePal(theme);
  const [done, setDone] = useState(false);
  const [hover, setHover] = useState(false);
  const copy = () => {
    copyText(window.location.origin + path);
    if (path.includes("#") && path.startsWith(window.location.pathname)) window.history.replaceState(null, "", path);
    setDone(true); setTimeout(() => setDone(false), 1600);
  };
  return (
    <button type="button" aria-label={done ? "Link copied" : label} title={done ? "Link copied" : label} onClick={copy}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        ...interactiveBase, height: 24, minWidth: 24, padding: text ? "0 8px" : 0, borderRadius: rr(radiusFor(24)), flexShrink: 0,
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, ...tokens.type.xs,
        background: hover ? pal.bgMuted : "transparent", color: done ? pal.success : hover ? pal.text : pal.textTertiary,
        transition: `background ${motion.fast} ${motion.easeOut}, color ${motion.normal} ${motion.easeInOut}`,
      }}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {done ? <path d="M20 6 9 17l-5-5" /> : <><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>}
      </svg>
      {text && <span>{done ? "Copied" : text}</span>}
    </button>
  );
}
