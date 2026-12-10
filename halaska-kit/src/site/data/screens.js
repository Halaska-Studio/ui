// The Screens tier. Each entry is a full example screen built only from the
// kit. Hotspots are percentages of the stage (1200×760 on desktop, 390×780
// on mobile) and point at the pattern used in that region. Pure data.
export const SCREENS = [
  {
    slug: "chat", name: "Chat", component: "ChatParadigmExample", paradigm: "Conversation",
    scenario: "Alpha, a support operations agent, answers a question about an outage, shows its working, and asks before it replies to the customer.",
    description: "The thread is the product. You talk to the agent; it thinks, answers, asks, and acts in the flow of the conversation.",
    // Placed on the screen's resting state: the thread has scrolled to the approval.
    hotspots: [
      { x: 45, y: 6, pattern: "pat-model-context", note: "Model choice and the context meter sit in the top bar." },
      { x: 86, y: 6, pattern: "pat-status", note: "A live status pill says what the agent is doing, or that it is waiting on you." },
      { x: 17, y: 15, pattern: "pat-search", note: "Search and the thread list: recognition over digging through transcripts." },
      { x: 53, y: 16, pattern: "pat-streaming", note: "The streamed answer ends in follow-ups; picking one continues the thread." },
      { x: 60, y: 44, pattern: "pat-approval", note: "Before replying to the customer, the agent stops and asks." },
      { x: 60, y: 87, pattern: "pat-prompt-input", note: "The composer carries suggestions, attachments and the model picker." },
    ],
    // The phone layout (390×780): same patterns, different places.
    hotspotsMobile: [
      { x: 20, y: 8.5, pattern: "pat-model-context", note: "Model choice and the context meter move to a second row under the title." },
      { x: 78, y: 8.5, pattern: "pat-status", note: "The status pill stays in view, with a shorter label." },
      { x: 6.5, y: 3.4, pattern: "pat-search", note: "Search and the thread list open as a drawer from the menu button." },
      { x: 86, y: 40, pattern: "pat-streaming", note: "The streamed answer uses the full width and ends in follow-ups." },
      { x: 86, y: 56, pattern: "pat-approval", note: "Before replying to the customer, the agent stops and asks." },
      { x: 50, y: 90, pattern: "pat-prompt-input", note: "The composer is pinned to the bottom, with suggestions above it." },
    ],
  },
  {
    slug: "board", name: "Board", component: "BoardParadigmExample", paradigm: "Workspace",
    scenario: "Alpha's weekly review for a support team, laid out as a board: what needs a person, what it is drafting, the signals behind it, and what is already done.",
    description: "The work is the product. The agent lays its output out on a shared surface, and you act on it where it sits.",
    hotspots: [
      { x: 29, y: 18, pattern: "pat-approval", note: "Anything over the agent's limit waits in one place, with the decision on the card." },
      { x: 49, y: 16, pattern: "pat-artifact", note: "Drafts are objects with versions, not messages in a thread." },
      { x: 60, y: 22, pattern: "pat-streaming", note: "A new draft appears while the agent writes it, marked with its cursor." },
      { x: 94, y: 16, pattern: "pat-insights", note: "Signals sit beside the work they explain." },
      { x: 62, y: 53, pattern: "pat-receipt", note: "Finished actions stay visible as receipts." },
      { x: 72, y: 3.5, pattern: "pat-status", note: "A status pill says what the agent is doing, or how much is waiting on you." },
      { x: 50, y: 86, pattern: "pat-prompt-input", note: "The composer floats over the board, so asking never leaves the work." },
    ],
    hotspotsMobile: [
      { x: 84, y: 14, pattern: "pat-approval", note: "Anything over the agent's limit comes first, with the decision on the card." },
      { x: 84, y: 60, pattern: "pat-artifact", note: "Drafts are objects with versions. On a phone the groups stack." },
      { x: 62, y: 3.4, pattern: "pat-status", note: "The status pill stays in view, with a shorter label." },
      { x: 50, y: 93, pattern: "pat-prompt-input", note: "The composer is pinned to the bottom." },
    ],
  },
  {
    slug: "inbox", name: "Inbox", component: "InboxScreenExample", paradigm: "Queue",
    scenario: "Alpha works through a shared support inbox beside the team. It drafts each reply, shows how sure it is and what it checked, and sends nothing until someone says so.",
    description: "The queue is the product. The agent drafts, your team decides, and the reasons sit beside every reply.",
    hotspots: [
      { x: 20.5, y: 18, pattern: "pat-queue", note: "Every ticket says what it needs: a draft in progress, a decision, or a reply that is ready." },
      { x: 62, y: 25.5, pattern: "pat-streaming", note: "The draft arrives as the agent writes it, marked with one live colour." },
      { x: 47, y: 43, pattern: "pat-approval", note: "Send, edit or ask for a change. Nothing leaves without a person." },
      { x: 97, y: 23, pattern: "pat-confidence", note: "A confidence score sits next to the draft it describes." },
      { x: 97, y: 32, pattern: "pat-audit", note: "What the agent did, in order, in plain words." },
      { x: 97, y: 47, pattern: "pat-citations", note: "The sources it read, one line each." },
    ],
    hotspotsMobile: [
      { x: 88, y: 25, pattern: "pat-streaming", note: "One conversation at a time, with the draft under the question." },
      { x: 62, y: 49, pattern: "pat-approval", note: "Send and edit stay on the draft itself." },
      { x: 92, y: 80, pattern: "pat-confidence", note: "The confidence score moves above the composer." },
      { x: 50, y: 92, pattern: "pat-prompt-input", note: "Ask for a change without leaving the ticket." },
    ],
  },
  {
    slug: "document", name: "Document", component: "DocumentScreenExample", paradigm: "Editor",
    scenario: "Two people and Alpha write an incident review together. Alpha's edits appear in the text as suggestions, each with a reason, and the page only changes when someone accepts one.",
    description: "The text is the product. The agent edits in place, says why, and leaves the last word to you.",
    hotspots: [
      { x: 69, y: 36, pattern: "pat-diff-view", note: "The old words are struck out and the new ones sit beside them." },
      { x: 97, y: 16, pattern: "pat-recommendation", note: "Each suggestion carries a short reason, then accept or dismiss." },
      { x: 69, y: 70, pattern: "pat-streaming", note: "The agent also writes new text, with a live cursor where it is." },
      { x: 81, y: 4.6, pattern: "pat-status", note: "The status pill says whether it is writing or reading along." },
      { x: 91, y: 89, pattern: "pat-prompt-input", note: "Ask about the document from the same column." },
    ],
    hotspotsMobile: [
      { x: 92, y: 31, pattern: "pat-diff-view", note: "Edits stay inline, in the text they change." },
      { x: 92, y: 80, pattern: "pat-recommendation", note: "Suggestions come one at a time, in a panel at the bottom." },
      { x: 60, y: 3.4, pattern: "pat-status", note: "The status pill stays in view." },
    ],
  },
  {
    slug: "dashboard", name: "Dashboard", component: "DashboardScreenExample", paradigm: "Overview",
    scenario: "One sheet that shows what Alpha handled, what it is doing right now, and how close it is to the limits the team set.",
    description: "The overview is the product. Large figures, fine lines, and one colour for what is happening now.",
    hotspots: [
      { x: 22, y: 12, pattern: "pat-insights", note: "Four figures answer the first questions: how many, how fast, how much saved, how close to the limit." },
      { x: 71, y: 37, pattern: "pat-digest", note: "The day at a glance, with the current hour marked." },
      { x: 97, y: 37, pattern: "pat-autonomy", note: "How much the agent handles without a person." },
      { x: 47, y: 72, pattern: "pat-tasks", note: "What is running now and which step it is on." },
      { x: 97, y: 72, pattern: "pat-audit", note: "A plain record of what it did, with the time." },
    ],
    hotspotsMobile: [
      { x: 44, y: 10.5, pattern: "pat-insights", note: "The four figures become a two by two grid." },
      { x: 92, y: 48, pattern: "pat-digest", note: "The chart keeps the same bars at phone width." },
      { x: 92, y: 73, pattern: "pat-autonomy", note: "Scroll on for the dial, what is running, and the activity." },
    ],
  },
];
export const screenBySlug = (slug) => SCREENS.find((s) => s.slug === slug);
