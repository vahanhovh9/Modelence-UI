/**
 * Canned agent turns. Nothing here talks to a model — it replays a fixed script
 * so the builder screen demonstrates what a working session looks like.
 */

export type Step =
  | { kind: 'text'; text: string }
  | { kind: 'tool'; tool: string; label: string; input: string; output: string };

export type Turn =
  | { id: number; role: 'user'; text: string }
  | {
      id: number;
      role: 'agent';
      steps: Step[];
      /** Set once the turn finishes; null while working or for the seeded turn. */
      durationMs: number | null;
      /** Steps sit in the dotted gutter while a turn is unfinished. */
      rail: boolean;
      working: boolean;
    };

/** The conversation the Figma frame shows on first paint. */
export const INITIAL_TURNS: Turn[] = [
  {
    id: 1,
    role: 'agent',
    working: false,
    rail: false,
    durationMs: 75_000,
    steps: [
      { kind: 'text', text: "Let me verify what's actually on disk." },
      {
        kind: 'tool',
        tool: 'Bash',
        label: 'Show working tree diff',
        input: 'git diff --stat && echo "=== diff ===" && git diff',
        output:
          ' src/client/app-builder/ChatInput.tsx | 2 +- src/client/index.css                 | 1 + 2 files changed, 2 insertions(+), 1 deletion(-) === diff === diff --git a/src/client/app-builder/ChatInput.tsx b/src/client/app-builder/',
      },
    ],
  },
  { id: 2, role: 'user', text: 'Nice. Can you highlight today and show a couple of sample events?' },
  {
    id: 3,
    role: 'agent',
    working: false,
    rail: true,
    durationMs: null,
    steps: [
      { kind: 'text', text: "Let me verify what's actually on disk." },
      {
        kind: 'tool',
        tool: 'Bash',
        label: 'Show working tree diff',
        input: 'git diff --stat && echo "=== diff ===" && git diffChatInput.tsx b/src/client/app-builder/',
        output: '',
      },
    ],
  },
];

export const SCRIPTS: Step[][] = [
  [
    { kind: 'text', text: "Reading the month grid." },
    {
      kind: 'tool',
      tool: 'Read',
      label: 'src/client/calendar/MonthGrid.tsx',
      input: 'offset 1, limit 80',
      output:
        'const days = eachDayOfInterval({ start: startOfWeek(monthStart), end: endOfWeek(monthEnd) }); return days.map((day) => <DayCell key={day.toISOString()} day={day} />);',
    },
    { kind: 'text', text: 'Highlight goes in DayCell.' },
    {
      kind: 'tool',
      tool: 'Edit',
      label: 'src/client/calendar/DayCell.tsx',
      input: '+ const today = isToday(day);\n+ className={today ? "bg-black text-white rounded-full" : undefined}',
      output: 'Applied 1 edit to src/client/calendar/DayCell.tsx',
    },
    {
      kind: 'tool',
      tool: 'Bash',
      label: 'Typecheck and build',
      input: 'npm run build',
      output: 'tsc -b && vite build ✓ 35 modules transformed ✓ built in 384ms',
    },
    { kind: 'text', text: "Today is highlighted." },
  ],
  [
    { kind: 'text', text: 'Finding the sample events.' },
    {
      kind: 'tool',
      tool: 'Grep',
      label: 'sampleEvents across the client',
      input: 'rg -n "sampleEvents" src/client',
      output:
        'src/client/calendar/data.ts:12: export const sampleEvents: Event[] = [ src/client/calendar/MonthGrid.tsx:4: import { sampleEvents } from "./data";',
    },
    {
      kind: 'tool',
      tool: 'Edit',
      label: 'src/client/calendar/data.ts',
      input: '+ { id: 9, title: "Retro", date: "2026-07-29" },\n+ { id: 10, title: "Release 2.0", date: "2026-07-24" },',
      output: 'Applied 1 edit to src/client/calendar/data.ts',
    },
    { kind: 'text', text: 'Added two events.' },
  ],
  [
    { kind: 'text', text: "Let me verify what's actually on disk." },
    {
      kind: 'tool',
      tool: 'Bash',
      label: 'Show working tree diff',
      input: 'git diff --stat',
      output:
        ' src/client/calendar/DayCell.tsx  | 6 ++++-- src/client/calendar/data.ts      | 2 ++ 2 files changed, 6 insertions(+), 2 deletions(-)',
    },
    {
      kind: 'tool',
      tool: 'Bash',
      label: 'Run the calendar tests',
      input: 'npm test -- calendar',
      output: 'Test Files 2 passed (2) Tests 11 passed (11) Duration 1.24s',
    },
    { kind: 'text', text: 'Tests pass.' },
  ],
];

/** Matches a prompt asking for the app to go red, e.g. "add red colour". */
export const RED_PROMPT = /\bred\b/i;

/** Replayed when the Product design diary prompt asks for red — it recolours the app. */
export const RED_SCRIPT: Step[] = [
  { kind: 'text', text: 'Making buttons and links red.' },
  {
    kind: 'tool',
    tool: 'Edit',
    label: 'src/client/theme.css',
    input: '- --button-bg: #111318;\n+ --button-bg: #e5383b;\n- --link: #2b2f36;\n+ --link: #b3202a;',
    output: 'Applied 1 edit to src/client/theme.css',
  },
  {
    kind: 'tool',
    tool: 'Bash',
    label: 'Typecheck and build',
    input: 'npm run build',
    output: '✓ built in 402ms',
  },
  { kind: 'text', text: 'Done — buttons, event links and today are red.' },
];

/** The prompt the Deployments page hands the Prod agent. */
export const PROD_FIX_PROMPT =
  'Fix the paused Prod deploy: payments.stripeKey and email.smtpUrl are set in Sandbox but missing in Prod. ' +
  'Add the missing config values and continue the deployment.';

/**
 * The Prod agent does not write features. Its scripts diagnose and repair the
 * running environment — config drift, failed deploys, errors — so nothing here
 * edits application source.
 */
export const PROD_SCRIPTS: Step[][] = [
  [
    { kind: 'text', text: 'Comparing configuration between Sandbox and Prod.' },
    {
      kind: 'tool',
      tool: 'Bash',
      label: 'Diff environment configuration',
      input: 'modelence config diff --from sandbox --to prod',
      output: 'only in sandbox: payments.stripeKey, email.smtpUrl — 2 keys missing in prod',
    },
    { kind: 'text', text: 'Both keys exist in Sandbox. Copying the values across without printing them.' },
    {
      kind: 'tool',
      tool: 'Bash',
      label: 'Copy config values into Prod',
      input: 'modelence config copy payments.stripeKey email.smtpUrl --to prod --mask',
      output: '✓ payments.stripeKey written  ✓ email.smtpUrl written  (values masked in logs)',
    },
    {
      kind: 'tool',
      tool: 'Bash',
      label: 'Re-run deploy validation',
      input: 'modelence deploy validate --env prod',
      output: '✓ Environment configuration valid — 0 missing keys',
    },
    { kind: 'text', text: 'Config is in place and validation passes. Press Confirm & continue to resume the deploy.' },
  ],
  [
    { kind: 'text', text: 'Pulling the last failing request trace from Prod.' },
    {
      kind: 'tool',
      tool: 'Logs',
      label: 'Errors in the last 15 minutes',
      input: 'modelence logs --env prod --level error --since 15m',
      output: '4x ETIMEDOUT upstream=payments.stripe  p95 1840ms  first seen 12m ago',
    },
    { kind: 'text', text: 'The payments upstream is timing out, not erroring — the container is healthy.' },
    {
      kind: 'tool',
      tool: 'Bash',
      label: 'Check container health',
      input: 'modelence status --env prod',
      output: 'container healthy  cpu 12%  mem 318/512 MB  restarts 0',
    },
    { kind: 'text', text: 'Raising the upstream timeout is the fix here; no application change is needed.' },
  ],
];
