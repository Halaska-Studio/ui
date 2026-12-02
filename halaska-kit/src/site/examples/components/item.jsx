import { useRef, useState } from "react";
import { Avatar, Badge, Button, EmptyState, IconButton, ListItem, SwitchToggle, Text, usePal, useThemeContext } from "../../kit";

export const usage = `import { ListItem } from "./halaska-kit";

<ListItem title="Refund request from Acme" subtitle="Ticket #4821" />`;

// @example Default | A title and a subtitle.
export function Default() {
  return (
    <div style={{ width: 360 }}>
      <ListItem title="Refund request from Acme" subtitle="Ticket #4821, opened 2 hours ago" divider={false} />
    </div>
  );
}

// @example With media | The left slot takes an avatar or an icon.
export function WithMedia() {
  return (
    <div style={{ width: 360 }}>
      <ListItem left={<Avatar name="Sam Keller" />} title="Sam Keller" subtitle="Billing and refunds" />
      <ListItem left={<Avatar name="Dana Ruiz" />} title="Dana Ruiz" subtitle="Runbooks and escalations" />
      <ListItem left={<Avatar name="Priya Nair" />} title="Priya Nair" subtitle="Support lead" divider={false} />
    </div>
  );
}

// @example With a trailing value | The right slot takes a badge, a value or a timestamp.
export function WithTrailing() {
  return (
    <div style={{ width: 360 }}>
      <ListItem title="Lumen Labs" subtitle="Login loop on mobile" right={<Badge variant="danger">Urgent</Badge>} />
      <ListItem title="Fjord Health" subtitle="Invoice question" right={<Badge variant="success">Resolved</Badge>} />
      <ListItem title="Brightline" subtitle="Export is slow" right={<Text size="sm" muted>3h ago</Text>} divider={false} />
    </div>
  );
}

// @example With an action | A button or switch in the right slot.
export function WithAction() {
  const [autoReply, setAutoReply] = useState(true);
  return (
    <div style={{ width: 360 }}>
      <ListItem title="Intercom" subtitle="Support inbox, connected" right={<Button size="sm" variant="outline">Manage</Button>} />
      <ListItem
        title="Auto reply"
        subtitle="Alpha answers common questions"
        right={<SwitchToggle checked={autoReply} onChange={setAutoReply} aria-label="Auto reply" />}
        divider={false}
      />
    </div>
  );
}

// @example Clickable | With onClick the row shows a pointer and responds to a click.
export function Clickable() {
  const [picked, setPicked] = useState("Acme");
  return (
    <div style={{ width: 360 }}>
      {["Acme", "Cobalt Dental", "Brightline"].map((customer) => (
        <ListItem
          key={customer}
          title={customer}
          right={picked === customer ? <Text size="sm" muted>Selected</Text> : null}
          onClick={() => setPicked(customer)}
        />
      ))}
    </div>
  );
}

// @example Delete with a little joy | The row pops, a few sparks fly from the bin and the list closes the gap. Undo brings it back.
export function DeleteWithJoy() {
  const pal = usePal(useThemeContext());
  const start = [
    { id: 1, name: "Sam Keller", note: "Refund for invoice #2291" },
    { id: 2, name: "Dana Ruiz", note: "Login loop on mobile" },
    { id: 3, name: "Priya Nair", note: "Export is slow" },
    { id: 4, name: "Lumen Labs", note: "Asks for an SSO quote" },
  ];
  const [rows, setRows] = useState(start);
  const [leaving, setLeaving] = useState(null);
  const [burst, setBurst] = useState(null); // where the sparks fly from, relative to the list
  const [last, setLast] = useState(null);
  const listRef = useRef(null);
  const remove = (row, index, e) => {
    const list = listRef.current.getBoundingClientRect();
    const bin = e.currentTarget.getBoundingClientRect();
    setBurst({ key: row.id, x: bin.left - list.left + bin.width / 2, y: bin.top - list.top + bin.height / 2 });
    setLeaving(row.id);
    setTimeout(() => {
      setRows((r) => r.filter((x) => x.id !== row.id));
      setLeaving(null);
      setLast({ row, index });
    }, 520);
  };
  const undo = () => {
    setRows((r) => { const next = [...r]; next.splice(last.index, 0, last.row); return next; });
    setLast(null);
  };
  const colors = [pal.accent, pal.warning, pal.success, pal.accent, pal.danger, pal.warning, pal.success, pal.accent];
  return (
    <div style={{ width: 380, minHeight: 310 }}>
      <style>{`
        @keyframes joy-spark { 0% { transform: translate(0,0) scale(1.2); opacity: 1 } 70% { opacity: 1 } 100% { transform: translate(var(--dx), var(--dy)) scale(0.3); opacity: 0 } }
        @keyframes joy-pop { 0% { transform: scale(1) } 25% { transform: scale(1.025) } 100% { transform: scale(0.94); opacity: 0 } }
        @media (prefers-reduced-motion: reduce) { .joy-spark { display: none } }
      `}</style>
      <div ref={listRef} style={{ position: "relative" }}>
        {rows.map((row, index) => {
          const gone = leaving === row.id;
          return (
            <div key={row.id} style={{ display: "grid", gridTemplateRows: gone ? "0fr" : "1fr", transition: "grid-template-rows 0.32s cubic-bezier(0.2,0,0,1) 0.2s" }}>
              <div style={{ overflow: "hidden", minHeight: 0, animation: gone ? "joy-pop 0.38s cubic-bezier(0.4,0,0.2,1) both" : "none" }}>
                <ListItem
                  left={<Avatar name={row.name} />}
                  title={row.name}
                  subtitle={row.note}
                  divider={index < rows.length - 1}
                  right={
                    <IconButton size={30} label={`Delete ${row.name}`} onClick={(e) => remove(row, index, e)} icon={
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
                      </svg>
                    } />
                  }
                />
              </div>
            </div>
          );
        })}
        {burst && colors.map((c, i) => {
          const a = (i / colors.length) * Math.PI * 2;
          const r = 20 + (i % 3) * 7;
          return (
            <span key={`${burst.key}-${i}`} className="joy-spark" onAnimationEnd={() => i === 0 && setBurst(null)} style={{
              position: "absolute", left: burst.x, top: burst.y, width: 6, height: 6, margin: -3, borderRadius: 3, background: c, pointerEvents: "none",
              "--dx": `${Math.cos(a) * r}px`, "--dy": `${Math.sin(a) * r}px`,
              animation: `joy-spark 0.55s cubic-bezier(0,0,0.2,1) ${i % 2 ? 40 : 0}ms both`,
            }} />
          );
        })}
      </div>
      {rows.length === 0 && (
        <EmptyState icon="✓" title="All clear" description="Nothing left in the queue." action={<Button size="sm" variant="outline" onClick={() => { setRows(start); setLast(null); }}>Start over</Button>} />
      )}
      <div style={{ height: 40, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 6px 0 16px", opacity: last ? 1 : 0, transform: last ? "none" : "translateY(6px)", transition: "opacity 0.25s, transform 0.25s" }}>
        <Text size="sm" secondary>{last ? `Removed ${last.row.name}` : ""}</Text>
        <Button size="sm" variant="ghost" onClick={undo} disabled={!last}>Undo</Button>
      </div>
    </div>
  );
}
