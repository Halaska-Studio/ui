// The one preview frame, used by every template and by the landing page.
// A quiet canvas, a toolbar (Preview / Code, theme, colour scheme, copy), and
// the content centred on it. Content mounts when the frame nears the viewport.
import { Component, useEffect, useRef, useState } from "react";
import { ThemeProvider, usePal, tokens, motion, interactiveBase, radiusFor, rr, rad } from "../kit";
import { useSite } from "../state";
import { CodeBlock, CopyButton } from "./CodeBlock";
import { loadComponentExamples } from "./examples";
import { FRAME_RADIUS } from "./bits";
import { Branded, BRAND_COLORS, DEFAULT_SWATCH } from "./Branded";
import { STAGE_RATIO, stageColor } from "./Stage";

export function useInView(margin = "400px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ref.current) return;
    if (typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen, margin]);
  return [ref, seen];
}

// A broken example should cost its own frame, not the page.
class Boundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error("Preview failed:", error); }
  render() {
    return this.state.failed
      ? <span data-preview-error style={{ fontFamily: tokens.font.sans, fontSize: 13, opacity: 0.6 }}>This preview failed to render.</span>
      : this.props.children;
  }
}

function ToolButton({ children, label, active, onClick, pal, width = 28 }) {
  const [hover, setHover] = useState(false);
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        ...interactiveBase, minWidth: width, height: 28, padding: width === 28 ? 0 : "0 10px", borderRadius: rr(radiusFor(28)),
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, flexShrink: 0,
        ...tokens.type.xs, fontWeight: active ? tokens.weight.medium : tokens.weight.regular,
        background: active ? pal.bgMuted : hover ? pal.bgMuted : "transparent", color: active ? pal.text : pal.textTertiary,
        transition: `background ${motion.fast} ${motion.easeOut}, color ${motion.normal} ${motion.easeInOut}`,
      }}>{children}</button>
  );
}

// The canvas the content sits on. It renders inside the brand style, so its
// surface, and the housing card, come from the brand's palette.
const SCALED_MD = rad.md;
function FrameCanvas({ theme, minHeight, align, pad, housed, toolbar, canvas, flush, narrow, run, seen, stage, children: body }) {
  const pal = usePal(theme);
  // The stage: the shots' framing (see Stage.jsx) for component previews. A flat
  // field in the Halaska tile colour at 4:3, the piece centred with room around
  // it. A taller piece still grows the frame rather than being clipped.
  const staged = stage && !housed && !flush && !narrow;
  return (
    <div style={{
      ...(staged ? { aspectRatio: stage === true ? STAGE_RATIO : stage } : null),
      position: "relative", minHeight, display: "flex", justifyContent: "center",
      alignItems: housed ? "stretch" : align === "top" ? "flex-start" : "center",
      padding: flush ? 0 : housed ? `0 min(${pad}px, 4.5vw) min(${pad}px, 4.5vw)` : staged ? "min(48px, 6vw)" : `min(${pad}px, 4.5vw)`,
      // Not clipped, so menus and popovers opened inside a preview can overflow the frame.
      borderRadius: toolbar ? `0 0 ${FRAME_RADIUS - 1}px ${FRAME_RADIUS - 1}px` : FRAME_RADIUS - 1,
      backgroundColor: staged ? stageColor(theme) : canvas ? pal.bgSubtle : pal.bg, color: pal.text, fontFamily: tokens.font.sans,
      backgroundImage: canvas && !staged ? `radial-gradient(${theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)"} 1px, transparent 1px)` : "none",
      backgroundSize: "18px 18px",
      transition: `background-color ${motion.smooth} ${motion.easeInOut}`,
    }}>
      <Boundary key={run}>{seen ? (narrow ? (
        <div key={run} style={{
          width: 390, maxWidth: "100%", boxSizing: "border-box", alignSelf: "stretch", display: "flex", justifyContent: "center",
          alignItems: align === "top" ? "flex-start" : "center", padding: "28px 16px", background: pal.bg,
          borderLeft: `1px dashed ${pal.border}`, borderRight: `1px dashed ${pal.border}`, overflow: "hidden",
        }}><div style={{ maxWidth: "100%", minWidth: 0 }}>{body}</div></div>
      ) : housed ? (
        <div style={{
          boxSizing: "border-box", maxWidth: "100%", display: "flex", justifyContent: "center", alignItems: "flex-start",
          padding: "40px min(36px, 4.5vw) 28px", background: pal.bgElevated,
          borderLeft: `1px solid ${pal.borderSubtle}`, borderRight: `1px solid ${pal.borderSubtle}`, borderBottom: `1px solid ${pal.borderSubtle}`,
          borderRadius: `0 0 ${SCALED_MD} ${SCALED_MD}`, boxShadow: `0 12px 32px ${pal.shadow}`,
        }} key={run}>{body}</div>
      ) : <div key={run} style={{ maxWidth: "100%", display: "flex", justifyContent: "center", alignItems: align === "top" ? "flex-start" : "center", width: flush ? "100%" : undefined }}>{body}</div>) : null}</Boundary>
    </div>
  );
}

export function PreviewFrame({
  children, code, title, minHeight = 240, align = "center", pad = 32, housed = false,
  replay = false, toolbar = true, canvas = true, flush = false, stage = false, style: sp,
}) {
  const site = useSite();
  const [tab, setTab] = useState("preview");
  const [localTheme, setLocalTheme] = useState(null);
  const [localColor, setLocalColor] = useState(undefined); // undefined follows the site's brand colour
  const [swatches, setSwatches] = useState(false);
  const [run, setRun] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const [ref, seen] = useInView();
  const theme = localTheme || site.theme;
  const color = localColor === undefined ? site.brand.color : localColor;
  const chrome = usePal(site.theme);
  const body = typeof children === "function" ? children({ key: run }) : children;
  return (
    <div ref={ref} style={{
      borderRadius: FRAME_RADIUS, border: `1px solid ${chrome.borderSubtle}`, background: chrome.bg,
      transition: `border-color ${motion.smooth} ${motion.easeInOut}, background ${motion.smooth} ${motion.easeInOut}`, ...sp,
    }}>
      {toolbar && (
        <div style={{ display: "flex", alignItems: "center", gap: 2, padding: "6px 8px", borderBottom: `1px solid ${chrome.borderSubtle}`, fontFamily: tokens.font.sans }}>
          {code ? (
            <>
              <ToolButton pal={chrome} width={0} active={tab === "preview"} onClick={() => setTab("preview")} label="Preview">Preview</ToolButton>
              <ToolButton pal={chrome} width={0} active={tab === "code"} onClick={() => setTab("code")} label="Code">Code</ToolButton>
            </>
          ) : title ? <span style={{ ...tokens.type.xs, color: chrome.textTertiary, padding: "0 8px" }}>{title}</span> : null}
          <span style={{ flex: 1 }} />
          {replay && <ToolButton pal={chrome} width={0} onClick={() => { setTab("preview"); setRun((n) => n + 1); }} label="Replay">↻ Replay</ToolButton>}
          {swatches && [{ name: "Default", value: null }, ...BRAND_COLORS].map((c) => (
            <button key={c.name} type="button" aria-label={`${c.name} colour`} title={c.name} onClick={() => { setLocalColor(c.value); setSwatches(false); }}
              style={{ ...interactiveBase, width: 14, height: 14, padding: 0, margin: "0 3px", borderRadius: 7, background: c.value || DEFAULT_SWATCH, boxShadow: color === c.value ? `0 0 0 2px ${chrome.bg}, 0 0 0 3px ${c.value || chrome.textTertiary}` : "none" }} />
          ))}
          <span className="hide-phone" style={{ display: "inline-flex" }}>
            <ToolButton pal={chrome} active={narrow} onClick={() => { setTab("preview"); setNarrow((n) => !n); }} label={narrow ? "Preview at full width" : "Preview at phone width"}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="7.5" y="3" width="9" height="18" rx="2.5" /><path d="M11 18h2" />
              </svg>
            </ToolButton>
          </span>
          <ToolButton pal={chrome} onClick={() => setSwatches((s) => !s)} label="Colour scheme">
            <span style={{ width: 12, height: 12, borderRadius: 6, background: color || DEFAULT_SWATCH, display: "block" }} />
          </ToolButton>
          <ToolButton pal={chrome} onClick={() => setLocalTheme(theme === "dark" ? "light" : "dark")} label={theme === "dark" ? "Preview in light" : "Preview in dark"}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {theme === "dark" ? <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
            </svg>
          </ToolButton>
          {code && <CopyButton text={code} label="Copy code" theme={site.theme} />}
        </div>
      )}
      {tab === "code" && code ? (
        <CodeBlock code={code} theme={site.theme} bare maxHeight={Math.max(minHeight, 360)} />
      ) : (
        <Branded color={localColor}>
          <ThemeProvider theme={theme}>
            <FrameCanvas theme={theme} minHeight={minHeight} align={align} pad={pad} housed={housed} toolbar={toolbar} canvas={canvas} flush={flush} narrow={narrow} run={run} seen={seen} stage={stage}>{body}</FrameCanvas>
          </ThemeProvider>
        </Branded>
      )}
    </div>
  );
}

// A small, non-interactive live preview scaled into a fixed box: used on
// index cards and the landing page.
export function LiveThumb({ children, width = 480, height = 300, scale = 0.5, housed = false, center = false, style: sp }) {
  const site = useSite();
  const pal = usePal(site.theme);
  const [ref, seen] = useInView("300px");
  return (
    <div ref={ref} aria-hidden="true" style={{
      position: "relative", width: "100%", height: Math.round(height * scale), overflow: "hidden", borderRadius: FRAME_RADIUS,
      backgroundColor: center ? pal.bg : pal.bgSubtle, backgroundImage: center ? "none" : `radial-gradient(${site.theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)"} 1px, transparent 1px)`, backgroundSize: "14px 14px",
      boxShadow: center ? `inset 0 0 0 1px ${pal.borderSubtle}` : "none",
      transition: `background-color ${motion.smooth} ${motion.easeInOut}`, ...sp,
    }}>
      {seen && (
        <div style={{
          position: "absolute", top: 0, left: "50%", width, height, marginLeft: -width / 2, pointerEvents: "none",
          transform: `scale(${scale})`, transformOrigin: "top center",
          display: "flex", justifyContent: "center", alignItems: center ? "safe center" : "flex-start", paddingTop: housed || center ? 0 : 28, boxSizing: "border-box",
          ...(center ? { padding: 24, overflow: "hidden" } : null),
        }}>
          <Branded>{housed ? (
            <div style={{
              boxSizing: "border-box", maxWidth: "100%", padding: "32px 32px 24px", background: pal.bgElevated,
              borderLeft: `1px solid ${pal.borderSubtle}`, borderRight: `1px solid ${pal.borderSubtle}`, borderBottom: `1px solid ${pal.borderSubtle}`,
              borderRadius: `0 0 ${SCALED_MD} ${SCALED_MD}`,
            }}>{children}</div>
          ) : children}</Branded>
        </div>
      )}
    </div>
  );
}

// A component's first example as a small live preview, for index cards. The
// example file loads when the card nears the viewport.
export function ComponentThumb({ slug }) {
  const [ref, seen] = useInView("300px");
  const [Example, setExample] = useState(null);
  useEffect(() => {
    if (!seen) return;
    let live = true;
    loadComponentExamples(slug).then((d) => { const first = d?.examples?.[0]?.Component; if (live && first) setExample(() => first); });
    return () => { live = false; };
  }, [seen, slug]);
  return (
    <div ref={ref}>
      <LiveThumb width={420} height={240} scale={0.68} center>
        {Example ? <Boundary><div style={{ maxWidth: "100%", display: "flex", justifyContent: "center" }}><Example /></div></Boundary> : null}
      </LiveThumb>
    </div>
  );
}

// Reports which block (by id) is nearest the top of the viewport, for the
// nav highlight on the index pages. Cleared when the page unmounts.
export function useScrollSpy(ids) {
  const { setActiveId } = useSite();
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !ids.length) return;
    const visible = new Map();
    const pick = () => {
      let best = null;
      visible.forEach((top, id) => { if (best == null || top < visible.get(best)) best = id; });
      if (best) setActiveId(best);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top); else visible.delete(e.target.id); });
      pick();
    }, { rootMargin: "-10% 0px -60% 0px", threshold: 0 });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => { io.disconnect(); setActiveId(null); };
  }, [ids.join("|")]);
}

// A component's first example, full size, for the components index.
export function ComponentPreview({ slug, minHeight = 260 }) {
  const [ref, seen] = useInView("400px");
  const [ex, setEx] = useState(null);
  useEffect(() => {
    if (!seen) return;
    let live = true;
    loadComponentExamples(slug).then((d) => { const first = d?.examples?.[0]; if (live && first) setEx(first); });
    return () => { live = false; };
  }, [seen, slug]);
  return (
    <div ref={ref}>
      <PreviewFrame toolbar={false} minHeight={minHeight}>{ex ? <ex.Component /> : null}</PreviewFrame>
    </div>
  );
}
