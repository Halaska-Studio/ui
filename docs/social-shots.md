# Social shots: the playbook

A shot is a 20 to 30 second loop of one component, posted on X. Every shot is a live example in Halaska UI, so the reply to the post can link straight to the demo and its code. The goal is reach that brings people to ui.halaska.com.

## 1. Build the demo in the kit

- **On a component that exists:** add an example to `halaska-kit/src/site/examples/components/<slug>.jsx` with the usual `// @example Title | description` marker. Use only kit components, so the code people copy works with the kit.
- **A one-off that is not a component:** write it as `halaska-kit/src/site/examples/lab/<id>.jsx`. Its first example is the demo. It gets a page at `/lab/<id>`.
- Add an entry to `halaska-kit/src/site/data/shots.js`. Its `id` becomes the link's anchor. Keep the id stable once the post is out.

### Framing: follow Refine with chat

Every shot uses the same composition, so the feed reads as one series. The site renders each shot in this frame on `/shots`, its Lab page and its component page.

- A 4:3 field in #F2F2F0 (#141414 in dark), the ratio of the 1520×1140 social frame.
- The piece centred, about 360px wide, with lots of empty field around it. Design the piece to that width rather than stretching it to fill.
- A fixed height for the piece, so it never jumps while the loop plays.
- The first frame is the finished, filled state. No intro that starts empty, because the first frame is the thumbnail.
- Use another ratio only when the subject asks for it, for example `ratio: "1 / 1"` on the shot's entry for something round or square.

Good subjects: AI and agent close-ups such as input, thinking, approval, a run timeline, status, an empty state, voice or an orb. Small joys work too, such as delete, undo and toasts. It should look shipped, not like a concept.

The link is:

- `https://ui.halaska.com/components/<component>#<id>` for a component shot
- `https://ui.halaska.com/lab/<id>` for a Lab shot

Every shot is also listed at `https://ui.halaska.com/shots`.

## 2. Record the loop

- Open the shot on `/shots` or its component page, and press **↻ Replay** to restart it from the first frame.
- Record in the Figma Social shots frames. The base is 1520×1140 on #F2F2F0. Make 16:9, 4:5 and 1:1 cuts as needed.
- Aim for 20 to 30 seconds. Use the dark preview (the moon button) for a dark variant.
- Cut one still from the loop for Dribbble.

## 3. Post

Post between 4 and 9 PM Dubai time.

```
<Short title>

built with Claude Code
```

Only add "built with Claude Code" when it was. The `noun → claude` form also works, for example "delete → claude".

## 4. Reply with the link

Post this as the first reply:

```
Try it and grab the code, it's part of Halaska UI (free):
https://ui.halaska.com/components/<component>#<id>
```

Then put the X link in the shot's `post` field in `shots.js`. The shot will then link back to the post.

## 5. Check after 48 hours

Look at impressions, likes and bookmarks. Bookmarks are the "I'll use this" signal. Then decide whether the next shot stays on this component or moves on.
