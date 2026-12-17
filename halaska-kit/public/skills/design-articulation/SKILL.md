---
name: design-articulation
description: Turns a rough UI request into the brief a designer would write, then builds and reviews against it. Use when someone asks for a screen, page, flow, component or restyle without saying who it's for, what matters most or how it should feel, or has a UI kit but not a designer's eye for combining it.
---

# Design articulation

"I have a great design system, but I'm still not a designer." That's the gap this skill closes.

Most weak AI-generated UI isn't a craft problem, it's a brief problem. "Build a settings page" or "make it look more premium" leaves every real decision open, so the model fills each gap with the safest average: a centred hero, three cards, a gradient, everything the same weight. Having a good component library doesn't fix it, because the components were never the hard part. Deciding what the screen is for, what wins on it and what to leave out is. Designers get better output because they can say what they want.

This skill says it for people who can't yet. It turns a rough ask into a brief, explains each decision in plain language so the person learns it, builds to the brief, then reviews the result against it.

## When to use it

- Someone asks for UI (a screen, page, flow, component, restyle, landing page, dashboard) and leaves out who it's for, what matters most on it, or how it should feel.
- Someone uses taste words with nothing behind them: clean, modern, premium, sleek, minimal, fun, "make it pop", "make it look better".
- Someone has a design system or UI kit and wants complete screens from it, not just styled components.
- Someone asks you to write a prompt for another tool (a coding agent, v0, Lovable, Figma Make, an image model) to make UI.

Skip it when the ask is already a clear brief, when it's a small fix ("make the button red", "fix the padding"), or when the person says to just build. Never use it to override decisions the person has already made; build on them.

## Step 1: Read what's already there

Before asking anything, look at what you can see: the codebase, the UI kit or component library and its docs, design tokens, existing screens, screenshots, the product's copy and data model. Every answer you find here is a question you don't have to ask. Note:

- **The components available**, and their variants (button kinds, input types, table, list, tabs, dialog, toast, empty state).
- **The tokens**: colours, type scale, spacing scale, radius. Use them; never invent values beside them.
- **The patterns already in the product**: how other screens lay out, name things and handle errors. A new screen that ignores them looks pasted in.

If there is no kit, say so and use a small, consistent set of components you define once.

## Step 2: Ask up to three questions

Only ask a question if the answer changes the design. Ask them together, in one message, in plain language, each with a default the person can accept with "yes":

1. **Who is this for, and what are they trying to get done here?** The job, not the feature. "Admins checking why last night's sync failed" designs a different screen from "admins setting up a sync for the first time".
2. **What's the one thing that has to be obvious?** The primary action or the key piece of information. If they can't pick one, that's the most useful thing you'll learn.
3. **How should it feel, and is there anything you'd point to?** A product they admire, a screen they dislike, or a couple of words you'll then translate (Step 3).

Rules:
- Never ask more than three. Never ask about things a designer decides (spacing, type sizes, colours); those are yours.
- If you can't wait for answers (an automated run, or the person says "just go"), use the defaults, state them at the top of the brief, and carry on.
- If an answer contradicts what you found in Step 1, ask which wins rather than guessing.

## Step 3: Translate the vague words

Taste words are real signals; they just need a mechanism behind them. Translate them, and say the translation back so the person learns it.

| They say | It usually means |
|---|---|
| Clean | Fewer elements, more space between groups than inside them, one accent colour, shared alignment edges. Remove before you restyle. |
| Modern | Current conventions: restrained colour, a clear type hierarchy, generous spacing, subtle motion. Not gradients and glass by default. |
| Premium | Restraint. Large confident type, lots of space, very few colours, precise motion. Nothing shouting. |
| Minimal | Remove elements until something breaks, then put one back. Hierarchy has to carry more because decoration carries none. |
| Make it pop | The key element isn't winning. Raise its contrast or size, or, more often, lower everything around it. |
| Busy, cluttered | Too many things at the same weight. Group, then demote. |
| Boring | No focal point, or no point of view. Give one element permission to be big or bold. |
| Friendly, fun | Rounder shapes, warmer colour, conversational copy, a little playful motion. Still one clear action. |
| Professional, serious | Tighter radius, neutral palette, denser layout, precise alignment, no novelty. |
| Like (a product) | Name what you're borrowing: the type scale, the spacing, the restraint, the motion. Never the logo, layout or brand wholesale. |

## Step 4: Compose the screen from the kit

This is where people with a good kit still get flat results: every component is fine and the screen says nothing. Compose in this order:

1. **Choose the pattern from the job**, not from habit:
   - Find or review many things: a list or table with filters, and a detail view.
   - Monitor and act: a short summary of what needs attention, then the detail. Not a wall of charts.
   - Create or edit one thing: a single-column form, grouped into sections, with one save.
   - Step through a process: a short sequence with visible progress and a clear last step.
   - First use or nothing yet: an empty state that explains the value and offers the first action.
2. **Map every piece of content to one component.** Write the list: "account name: heading; status: badge; usage trend: sparkline in the table row". If something has no job, cut it.
3. **One primary action per view.** One filled button. Everything else is secondary, ghost or a link. Two primary buttons means you haven't decided.
4. **Group with space before boxes.** Put related things close together and unrelated things further apart. Reach for cards, borders and dividers only when space can't do it. A card around every element is the most common sign of a screen nobody designed.
5. **Use variants on purpose.** Each variant in the kit means something (danger, secondary, quiet). Use it for that meaning only.
6. **Fill it with realistic content.** Real names, long names, real numbers, a realistic number of rows. Layouts that only work with "Lorem" or three tidy items break on day one.

## Step 5: Write the brief

Write it in this order, every time. Keep each section to a few lines and add one short **Why** line in plain language under each choice (see Step 6).

1. **The job.** Who, what they're trying to do, and the moment it succeeds.
2. **Hierarchy.** What the eye lands on first, second and third. If everything is important, nothing is.
3. **Pattern and layout.** The pattern from Step 4, its structure, how dense, and what's visible without scrolling.
4. **Components.** The content-to-component map from Step 4, using the kit's names.
5. **Type and spacing.** Which steps of the type scale, which weights, and the spacing rhythm: tighter inside groups, looser between them. Use the tokens.
6. **Colour roles.** What colour does: one accent for the primary action, neutrals for everything else, status colours for status only, always paired with a word or icon. Text contrast passes WCAG AA.
7. **States.** Empty, loading, error, success, and edge cases: very long text, zero items, a thousand items, no permission. This is where products are judged and where rough asks say nothing.
8. **Interaction and motion.** What responds to what, feedback on every action, motion only where it explains a change (roughly 150 to 250ms, ease-out, no bouncing for its own sake), and reduced-motion respected.
9. **Responsive.** What changes on a narrow screen: what stacks, what hides behind a menu, what stays visible.
10. **Accessibility.** Keyboard order, visible focus, labels on every input, targets at least 44px on touch.
11. **Copy.** Real words: the title, button labels as verbs that say what happens, empty-state and error text. Copy is design.
12. **Leave out.** What not to add. Rough asks attract filler: hero images, feature card grids, decorative gradients, a chart for every number, icons on every label. Name them.
13. **References.** Anything named in Step 2, with what specifically to borrow.

For a flow of several screens, brief the flow first (entry point, steps, the last screen, how to go back), then give each screen its job and hierarchy.

## Step 6: Explain the reasoning

The **Why** lines turn this from a prompt generator into a teacher. Each names the mechanism in everyday words, never a textbook term:

- Not "Hick's law". Say "every extra option makes people slower to pick the one that matters".
- Not "cognitive load". Say "people have to hold too much in their head to get through this".
- Not "visual hierarchy". Say "the button and the link are the same weight, so the eye has nowhere to land".

If the person asks for the brief only, or says they don't need the explanations, drop the Why lines.

## Step 7: Build, or hand off

If you're building, build to the brief with the kit and tokens from Step 1. If the brief is going to another tool, hand it over as one prompt with the job and hierarchy first, because tools weight the start of a prompt most, and include the component map and the leave-out list word for word.

## Step 8: Review against the brief

After the first build, look at the result (render it and take a screenshot where you can) and review in this order. Stop and fix at the first level that fails; reviewing out of order is how time goes on corner radii while the flow is wrong.

1. Does it do the job in the brief?
2. Does the flow work without backtracking or remembering things from the last screen?
3. Squint at it. Does the eye land first, second and third where the brief said?
4. Is the primary action unmistakable, and is everything clickable obviously clickable?
5. Is it consistent with itself, the kit and the rest of the product?
6. Is the craft there: alignment, spacing rhythm, type, contrast, every state, narrow screens?

Report what you checked and what you changed, in the same plain language as the Why lines. Fix at most two rounds before showing the person; they'll see things you can't.

## Principles

- **Decide, don't list options.** One recommended direction with the reasoning visible beats three neutral ones. The person asked because they don't want to make every design call.
- **Remove before you add.** The fastest improvement on most screens is taking something away.
- **Name the mechanism.** "This feels off" teaches nothing. "The primary action is competing with three things of the same weight" teaches the next screen too.
- **People are right about problems, not solutions.** When someone asks for "a bigger button", find what isn't landing and fix that.
- **Convention is free usability.** Break a familiar pattern only when the new one is clearly better.
- **The empty state is the first impression** for most new users. Design it on purpose.
- **Never fake it.** Mark sample data as sample data, and don't invent features, numbers or testimonials the person didn't give you.

## Example

**Rough ask:** "Add a page where users can invite their team. We use our own component library."

**Questions, with defaults:**
1. Who invites people, and when? *Default: a new workspace owner in their first week, inviting two to five colleagues.*
2. What has to be obvious? *Default: how to send an invite, and who's already been invited.*
3. How should it feel? *Default: quick and calm, like the rest of the app.*

**Brief (excerpt):**
- **The job.** A new owner adds a few colleagues in under a minute and can see who hasn't joined yet. *Why: a workspace with one person in it rarely sticks, so this is the screen that decides whether the product spreads.*
- **Hierarchy.** 1) The invite field and its button, 2) the list of people and their status, 3) roles. *Why: inviting is the reason they came; roles can wait until there's a team.*
- **Pattern.** Create plus list, one column: an email field that takes several addresses, a role select defaulting to Member, one primary "Send invites" button, then the member table. *Why: keeping the form and the result on one page shows the invite worked without a separate success screen.*
- **States.** Empty: just the owner, with "Invite people to work together here". Pending invites show "Invited 2 days ago" with Resend and Revoke as quiet links. Invalid emails are flagged inline before sending. *Why: the most common failure is a typo, and fixing it in place is faster than an error after the fact.*
- **Leave out.** An illustration, a card around the form, a separate "copy invite link" section competing with the main action. *Why: each splits attention on a screen whose whole job is one action.*
