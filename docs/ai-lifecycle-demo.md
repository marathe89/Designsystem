# AI across the component lifecycle: demo plan and talk track

One component (Button), one pipeline, seven steps: Figma spec → tokens → React → stories → docs → tests →
drift → safe update. About 7 minutes. Prompts for each step: [ai-playbook.md](ai-playbook.md).

**Format:** record the AI steps in advance (agents are slow and the Figma MCP has call limits); show the results live
(repo, Storybook, terminal). If the panel asks, run one step live: step 6 (drift) is fast and safe.

## Before the interview

- [ ] `git checkout ec1e351` (commit 1, "before") works and `npm run drift` shows 40 errors.
- [ ] `git checkout main` (or the PR branch), `npm ci && npm run check` passes.
- [ ] `npm run storybook` running locally; deployed Storybook open in a tab as a backup.
- [ ] Figma open on the Buttons page (node 1:209454), Variables panel ready.
- [ ] Recordings: one clip per step, 30-60 s each, sped up 2x where the agent is thinking.
- [ ] Terminal font large; notifications off.
- [ ] Decide the three `needs-designer` decisions in `spec/figma/button.json` (accept on camera, or leave open to discuss).

## Talk track (≈7 min)

### 0:00 Frame it (30 s)
"I want to show how I use AI in a design system without losing control of it. One component, the Aderant Button,
taken from Figma to production. The rule I work by: AI does the work, the system checks the work, and people decide
what the system means."

### 0:30 Step 1: from Figma to a spec, then to code (60 s)
Show Figma: 320 Button variants across Shape, Size, Type, State, Behaviour.
Show the clip: the agent reads the component set through the Figma MCP server and writes `spec/figma/button.json`.
"I don't let the agent go straight from Figma to code. The Figma output is React and Tailwind with hard-coded
values. It's a reference, not code for our system. So step one is a spec: a contract a person can review, and that
the build can check without calling Figma again." Then the clip of the agent writing the component to the spec.

### 1:30 Step 2: tokens, looked up, not guessed (45 s)
Open `tokens/component/button-size.tokens.json`. "Where Figma used a variable, the agent aliased it: font size,
weight, radius. Where Figma hard-coded a value, like 44px height or 32px padding, it proposed a component token
and flagged it." Then break it on purpose: add a hex colour to `Button.css`, run `npm run lint`, show it fail with
the suggested token. "Same rule for people and agents."

### 2:15 Step 3 + 4: stories and docs (60 s)
Storybook: Sizes, Shapes, Icon only, Loading. Then the docs page: the Figma-to-code mapping table, and the token
table at the bottom. "This table is generated from the CSS and the token manifest. Nobody wrote it, so it can't go
stale. And the Storybook MCP server serves these docs to the next agent, so it reads our rules instead of guessing."
Point at the dark column full of `#ffffff`: "That's real debt from the Figma file, visible instead of hidden."

### 3:15 Step 5: tests, including accessibility (45 s)
`npm run test`: 29 tests. Call out three: icon-only needs `aria-label` (TypeScript blocks it, runtime warns);
loading keeps focus and announces "loading"; one axe test across every size, shape and state.
"AI writes tests fast. What I review is whether the behaviour they lock in is the right behaviour."

### 4:00 Step 6: finding deviations (75 s)
`git checkout ec1e351 && npm run drift`: 40 errors on the original Button. "This Button was in production. Nobody
noticed it only supported one size, because there was no check between Figma and code." Back on the branch:
0 errors, 3 warnings. Open the decisions in the docs page. "Three things the agent did not 'fix': loading variants
in Figma are 4px taller than the button, so the layout jumps; every filled button carries an 80px blur shadow;
and there's no default size. Those are design decisions, so they're recorded as needs-designer, and a person signs them off."

### 5:15 Step 7: updating safely (60 s)
"Other teams depend on this Button. So the agent wrote backward-compatibility tests first: a Button with none of
the new props has the same DOM, attributes and classes as before. Every new prop defaults to old behaviour. Then
the full check runs on the PR: tokens, audit, drift, lint, types, tests, Storybook build, and a preview deploy."
Show the PR and its CI. "For renames, a codemod moves usages and leaves a deprecated alias."

### 6:15 Why this matters for Whatfix (45 s)
"Whatfix UI runs inside other companies' applications, across thousands of deployments and customer themes.
That raises the stakes on three things this pipeline handles: tokens that can be re-themed without touching
components, accessibility that's tested rather than assumed, and updates that can't break what's already shipped.
AI makes the system faster to build; the checks are what make it safe to let AI build it."

## Likely questions

**"Isn't the AI just generating code you then have to fix?"** The first draft, yes. That's why the output goes
through the same checks as a person's PR. What changed in my role: less typing values, more writing the rules
and reviewing the decisions.

**"How do you stop Figma and code drifting after this?"** `npm run drift` runs in CI on every PR. When the
design changes, re-extract the spec with the Figma MCP server; the diff in the PR shows exactly what changed.

**"What doesn't work well yet?"** Three honest limits: the Figma MCP has call limits (it ran out mid-task, so
Small came from frame geometry and is flagged); AI-written tests can encode a wrong assumption; and the drift
check compares structure and token values, not pixels. Visual regression is the next layer.

**"Would designers use this?"** The spec and the decisions table are for designers. They decide what's
accepted; the system shows them where code and design disagree, which Figma alone never did.

**"Are you an engineer?"** No. I build working front-ends with Claude Code and Cursor, and I design the rules
and checks that keep the output on-system. That's the design-engineering part of this role.
