import { useEffect, useState } from "react";
import { AgentGlyph, Card, Stack, StreamingText, Text, ThinkingIndicator } from "../../kit";

export const usage = `import { ThinkingIndicator } from "./halaska-kit";

<ThinkingIndicator label="Checking the inbox" />`;

// @example Default | The label reads Thinking unless you pass one.
export function Default() {
  return <ThinkingIndicator />;
}

// @example Custom label | Say what the agent is doing.
export function CustomLabel() {
  return (
    <Stack gap={12} align="flex-start">
      <ThinkingIndicator label="Checking the inbox" />
      <ThinkingIndicator label="Looking up the Stripe invoice" />
    </Stack>
  );
}

// @example Sizes | Two sizes: md and sm.
export function Sizes() {
  return (
    <Stack direction="row" gap={32} align="center">
      <ThinkingIndicator size="md" />
      <ThinkingIndicator size="sm" />
    </Stack>
  );
}

// @example Dots only | Pass an empty label when the context already says who is working.
export function DotsOnly() {
  return (
    <Stack direction="row" gap={10} align="center">
      <AgentGlyph />
      <ThinkingIndicator label="" />
    </Stack>
  );
}

// @example Thinking, then the answer | The agent says what it is doing at each step, then the answer streams in where the steps were.
export function ThinkingThenAnswer() {
  const steps = ["Reading the ticket", "Checking the Stripe invoice", "Looking up the refund policy"];
  const answer = "Acme was charged twice on 28 November. I refunded the duplicate $49 and told Sam it lands in 5 to 10 days.";
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step > steps.length) return;
    const t = setTimeout(() => setStep((s) => s + 1), 1300);
    return () => clearTimeout(t);
  }, [step]);
  const thinking = step < steps.length;
  return (
    <Card style={{ width: 400 }}>
      <Stack gap={12}>
        <Text size="sm" muted>Why was Acme charged twice?</Text>
        <Stack direction="row" gap={10} align="flex-start">
          <AgentGlyph />
          <div style={{ flex: 1, minHeight: 66 }}>
            {thinking
              ? <div key={step} style={{ animation: "halaska-blur-in 0.35s ease-out both" }}><ThinkingIndicator label={steps[step]} /></div>
              : <div style={{ animation: "halaska-fade-in 0.3s ease-out both" }}><StreamingText text={answer} speed={22} /></div>}
          </div>
        </Stack>
      </Stack>
    </Card>
  );
}
