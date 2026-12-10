import { usePal, tokens, Text } from "../kit";
import { useSite, usePageMeta } from "../state";
import { Link } from "../router";
import { SITE_TEXT } from "../ui/bits";

export function NotFound() {
  const { theme } = useSite(); const pal = usePal(theme);
  usePageMeta("Not found");
  return (
    <div className="site-main"><article className="site-article" style={{ paddingTop: 40 }}>
      <h1 style={{ fontSize: 26, lineHeight: "32px", fontWeight: 500, letterSpacing: "-0.025em", color: pal.text, margin: "0 0 12px" }}>Nothing at this address</h1>
      <p style={{ ...SITE_TEXT, color: pal.textSecondary, margin: 0, maxWidth: 420 }}>The page may have moved when the site was restructured. Try <Link to="/components" className="tl">components</Link>, <Link to="/patterns" className="tl">patterns</Link> or <Link to="/screens" className="tl">screens</Link>.</p>
    </article></div>
  );
}
