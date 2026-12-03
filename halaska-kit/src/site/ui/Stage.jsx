// The recording stage for shots, framed like Refine with chat: a 4:3 field in
// the Halaska tile colour (the ratio of the 1520×1140 social frame) with the
// piece small and centred, lots of air around it. Every shot renders in one,
// on /shots, on its Lab page and on its component page, so what you record
// anywhere is the same frame.
//
// Keep the piece about 360px wide (a card, a list, an input) so shots read at
// the same scale side by side. Use another ratio only when the subject asks for
// it, such as "1 / 1" for something round or square, set as `ratio` on the
// shot's entry in data/shots.js.
import { useThemeContext } from "../kit";

export const STAGE_RATIO = "4 / 3";
export const stageColor = (theme) => (theme === "dark" ? "#141414" : "#FCFCFC");

export function Stage({ children, ratio = STAGE_RATIO }) {
  const theme = useThemeContext();
  return (
    <div style={{
      width: "100%", aspectRatio: ratio, maxHeight: 640, display: "flex", alignItems: "center", justifyContent: "center",
      padding: "min(48px, 6vw)", boxSizing: "border-box", background: stageColor(theme),
      borderRadius: "0 0 11px 11px",
    }}>{children}</div>
  );
}
