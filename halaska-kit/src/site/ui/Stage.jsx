// The recording stage for shots: a 4:3 field in the Halaska tile colour, the
// same ratio as the 1520×1140 social frame, with the piece small in the middle.
import { useThemeContext } from "../kit";

export function Stage({ children }) {
  const theme = useThemeContext();
  return (
    <div style={{
      width: "100%", aspectRatio: "4 / 3", maxHeight: 640, display: "flex", alignItems: "center", justifyContent: "center",
      padding: "min(48px, 6vw)", boxSizing: "border-box", background: theme === "dark" ? "#141414" : "#F2F2F0",
      borderRadius: "0 0 11px 11px",
    }}>{children}</div>
  );
}
