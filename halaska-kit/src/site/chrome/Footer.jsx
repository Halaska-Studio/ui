// Footer: links into the browser, the quiet email offer, the studio and Dash.
import { usePal, tokens, Text } from "../kit";
import { useSite } from "../state";
import { Link } from "../router";
import { UpdatesInline } from "../email/gate";
import { VERSION } from "../data/changelog.js";
import { REPO_URL } from "./SideNav";

export function Footer() {
  const { theme } = useSite();
  const pal = usePal(theme);
  const col = (title, links) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 130 }}>
      <span style={{ fontSize: 12, color: pal.textTertiary }}>{title}</span>
      {links.map(([label, to]) => <Link key={label} to={to} className="tl" style={{ fontSize: 13, lineHeight: "19px", color: pal.textSecondary }}>{label}</Link>)}
    </div>
  );
  return (
    <footer className="site-footer" style={{ padding: "72px 40px 136px", fontFamily: tokens.font.sans }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", gap: 48, flexWrap: "wrap", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 380 }}>
          <span style={{ fontSize: 13, lineHeight: "20px", fontWeight: 500, color: pal.text }}>Get new patterns by email</span>
          <Text size="sm" theme={theme} style={{ color: pal.textSecondary, lineHeight: 1.6 }}>New patterns and components land roughly monthly. One email when they do.</Text>
          <UpdatesInline placement="footer" />
          <Link to="/changelog" className="tl" style={{ ...tokens.type.xs, fontFamily: tokens.font.mono, color: pal.textTertiary, marginTop: 8 }}>v{VERSION} · MIT · react and react-dom only</Link>
          <Text size="xs" theme={theme} style={{ color: pal.textTertiary }}>Built by <Link to="https://chrishalaska.com" className="tl">Chris Halaska</Link> and <Link to="https://halaska.com" className="tl">Halaska Studio</Link></Text>
        </div>
        <div style={{ display: "flex", gap: 48, flexWrap: "wrap" }}>
          {col("Browse", [["Screens", "/screens"], ["Patterns", "/patterns"], ["Components", "/components"]])}
          {col("Docs", [["Introduction", "/docs"], ["Install", "/docs/install"], ["Styles", "/styles"], ["Theming", "/docs/theming"], ["Accessibility", "/docs/accessibility"], ["Skills", "/skills"], ["Changelog", "/changelog"], ["llms.txt", "https://ui.halaska.com/llms.txt"]])}
          {col("Studio", [["Halaska Studio", "https://halaska.com"], ["Dash", "https://dash.halaska.com"], ["Book a call", "https://halaska.com/book"], ["GitHub", REPO_URL]])}
          {col("Chris Halaska", [["chrishalaska.com", "https://chrishalaska.com"], ["X", "https://x.com/chalaska"], ["LinkedIn", "https://www.linkedin.com/in/chrishalaska"]])}
        </div>
      </div>
    </footer>
  );
}
