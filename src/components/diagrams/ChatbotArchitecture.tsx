"use client";

import { useState, type ReactNode } from "react";

/**
 * Sequence diagram of the Psychology Blossom chatbot. Lanes, left to right: the visitor, the main
 * assistant (the stronger LLM), the codebase, and the helper (a smaller, cheaper LLM) the code asks
 * to turn fuzzy text into fixed values. Hovering, focusing or tapping a tool redraws the sequence
 * for that tool; a tool with more than one example gets a second row of example switches.
 * Fuzzy text is shown in quotes; fixed values the code can act on are shown as monospace chips.
 */

type Lane = 0 | 1 | 2 | 3;

type Row =
  | { from: Lane; to: Lane; label: ReactNode; reply?: boolean }
  | { at: Lane; label: ReactNode; db?: boolean; fail?: boolean };

type Example = { id: string; label: string; rows: Row[] };
type Tool = { id: string; name: string; desc: string; icon: ReactNode; examples: Example[] };

const center = (l: Lane) => (l + 0.5) * 25; // % across the diagram

/* ---------- Icons ---------- */

const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function PersonIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
    </svg>
  );
}
function SparkIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z" />
    </svg>
  );
}
function CodeIcon() {
  return (
    <svg {...iconProps}>
      <path d="M8 6 3 12l5 6M16 6l5 6-5 6" />
    </svg>
  );
}
function DbIcon({ className = "" }: { className?: string }) {
  return (
    <svg {...iconProps} width={13} height={13} className={className}>
      <ellipse cx="12" cy="5.5" rx="7" ry="2.5" />
      <path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg {...iconProps}>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5 5" />
    </svg>
  );
}
function QuestionIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v10a1.5 1.5 0 0 1-1.5 1.5H10l-4 3.5V17h-.5A1.5 1.5 0 0 1 4 15.5Z" />
      <path d="M10 8.6a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.3" />
      <path d="M12 14h.01" />
    </svg>
  );
}
function ProfileIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16c.5-1.5 1.6-2.2 3-2.2s2.5.7 3 2.2M14.5 10h3.5M14.5 13.5h3.5" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg {...iconProps}>
      <path d="M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

/* ---------- Labels ---------- */

function Fixed({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-raised px-1.5 py-0.5 font-mono text-[11.5px] text-fg">{children}</code>
  );
}

/** The main assistant's choice of tool: a fixed value, shown with the tool's icon and plain name. */
function Call({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-raised px-1.5 py-0.5 text-[12px] font-medium text-fg [&_svg]:size-3.5">
      {icon}
      {children}
    </span>
  );
}

function Said({ children }: { children: ReactNode }) {
  return <span className="text-fg">&ldquo;{children}&rdquo;</span>;
}

function Gist({ children }: { children: ReactNode }) {
  return <span className="italic text-subtle">{children}</span>;
}

const findCall = <Call icon={<SearchIcon />}>Find a therapist</Call>;

const tools: Tool[] = [
  {
    id: "therapist",
    name: "Find a therapist",
    desc: "Filters by preferences",
    icon: <SearchIcon />,
    examples: [
      {
        id: "language",
        label: "Language",
        rows: [
          { from: 0, to: 1, label: <Said>any therapists who speak chinese?</Said> },
          { from: 1, to: 2, label: findCall },
          { from: 2, to: 3, label: <Gist>Rewrite the latest preference to stand alone</Gist> },
          { from: 3, to: 2, reply: true, label: <Said>Wants a therapist who speaks Chinese</Said> },
          { from: 2, to: 3, label: <Gist>Which category: gender, language, age group, speciality or price?</Gist> },
          { from: 3, to: 2, reply: true, label: <Fixed>language</Fixed> },
          { from: 2, to: 3, label: <Gist>Fill in the language</Gist> },
          { from: 3, to: 2, reply: true, label: <Fixed>language = &quot;Chinese&quot;</Fixed> },
          { at: 2, fail: true, db: true, label: "Check against the real options: “Chinese” isn't one" },
          { from: 2, to: 3, label: <Gist>Not an option. Pick from the real ones</Gist> },
          { from: 3, to: 2, reply: true, label: <Fixed>language = &quot;Mandarin&quot;</Fixed> },
          { at: 2, db: true, label: "Save the preference, then filter therapists by every saved preference" },
          { from: 2, to: 1, reply: true, label: <Fixed>[matching therapists]</Fixed> },
          { from: 1, to: 0, reply: true, label: <Gist>Lists the therapists who speak Mandarin</Gist> },
        ],
      },
      {
        id: "price",
        label: "Price",
        rows: [
          { from: 0, to: 1, label: <Said>under $150 please</Said> },
          { from: 1, to: 2, label: findCall },
          { from: 2, to: 3, label: <Gist>Rewrite, then pick the category, as before</Gist> },
          { from: 3, to: 2, reply: true, label: <Fixed>price</Fixed> },
          { from: 2, to: 3, label: <Gist>Fill in the price range and type of therapy</Gist> },
          { from: 3, to: 2, reply: true, label: <Fixed>max = 150, type = none</Fixed> },
          { at: 2, fail: true, label: "Type of therapy is missing. It must be individual, couples or family" },
          { from: 2, to: 1, reply: true, label: <Gist>Ask which type of therapy they want</Gist> },
          { from: 1, to: 0, reply: true, label: <Gist>Asks: individual, couples or family?</Gist> },
          { from: 0, to: 1, label: <Said>individual</Said> },
          { from: 1, to: 2, label: findCall },
          { from: 2, to: 3, label: <Gist>Same steps, now with the type</Gist> },
          { from: 3, to: 2, reply: true, label: <Fixed>max = 150, type = &quot;individual&quot;</Fixed> },
          { at: 2, db: true, label: "Save the price range, then filter therapists by every saved preference" },
          { from: 2, to: 1, reply: true, label: <Fixed>[matching therapists]</Fixed> },
          { from: 1, to: 0, reply: true, label: <Gist>Lists therapists for individual therapy under $150</Gist> },
        ],
      },
    ],
  },
  {
    id: "question",
    name: "Answer a question",
    desc: "Searches the FAQ",
    icon: <QuestionIcon />,
    examples: [
      {
        id: "faq",
        label: "FAQ",
        rows: [
          { from: 0, to: 1, label: <Said>do u guys do online sessions</Said> },
          { from: 1, to: 2, label: <Call icon={<QuestionIcon />}>Answer a question</Call> },
          { from: 2, to: 3, label: <Gist>Rewrite the question to stand alone</Gist> },
          { from: 3, to: 2, reply: true, label: <Said>Does Psychology Blossom offer online sessions?</Said> },
          { at: 2, db: true, label: "Search the FAQ's questions for the 3 most similar" },
          { at: 2, label: "Keep only close matches, and look up their answers" },
          { from: 2, to: 1, reply: true, label: <Fixed>{"{question: answer}"}</Fixed> },
          { from: 1, to: 0, reply: true, label: <Gist>Answers from the matching FAQ entry</Gist> },
        ],
      },
    ],
  },
  {
    id: "profile",
    name: "About a therapist",
    desc: "Looks up a profile",
    icon: <ProfileIcon />,
    examples: [
      {
        id: "name",
        label: "Name",
        rows: [
          { from: 0, to: 1, label: <Said>tell me more about helen gren</Said> },
          { from: 1, to: 2, label: <Call icon={<ProfileIcon />}>About a therapist</Call> },
          { from: 2, to: 3, label: <Gist>Find the therapist&apos;s name in the conversation</Gist> },
          { from: 3, to: 2, reply: true, label: <Fixed>name = &quot;Helen Gren&quot;</Fixed> },
          { at: 2, db: true, label: "Closest real name: Helen Green. Fetch her profile" },
          { from: 2, to: 1, reply: true, label: <Fixed>{"{profile}"}</Fixed> },
          { from: 1, to: 0, reply: true, label: <Gist>Describes the therapist from the profile</Gist> },
        ],
      },
    ],
  },
  {
    id: "contact",
    name: "Contact details",
    desc: "Shares how to book",
    icon: <PhoneIcon />,
    examples: [
      {
        id: "book",
        label: "Booking",
        rows: [
          { from: 0, to: 1, label: <Said>how do i book?</Said> },
          { from: 1, to: 2, label: <Call icon={<PhoneIcon />}>Contact details</Call> },
          { at: 2, label: "Return the practice's fixed contact details" },
          { from: 2, to: 1, reply: true, label: <Fixed>{"{phone, whatsapp, email, address}"}</Fixed> },
          { from: 1, to: 0, reply: true, label: <Gist>Shares the details so they can book with the team</Gist> },
        ],
      },
    ],
  },
];

const llmTint = "color-mix(in oklab, var(--chart-blue) 14%, var(--card))";
const llmEdge = "color-mix(in oklab, var(--chart-blue) 50%, transparent)";

const lanes: { name: string; sub: string; icon: ReactNode; llm?: boolean }[] = [
  { name: "Visitor", sub: "on the website", icon: <PersonIcon /> },
  { name: "Main assistant", sub: "stronger LLM", icon: <SparkIcon />, llm: true },
  { name: "Codebase", sub: "Python", icon: <CodeIcon /> },
  { name: "Helper", sub: "smaller, cheaper LLM", icon: <SparkIcon />, llm: true },
];

/* ---------- Rows ---------- */

function Message({ from, to, label, reply }: { from: Lane; to: Lane; label: ReactNode; reply?: boolean }) {
  const left = Math.min(center(from), center(to));
  const width = Math.abs(center(to) - center(from));
  const rightward = to > from;
  const stroke = reply ? "var(--subtle)" : "var(--fg)";
  return (
    <div className="relative py-1.5">
      <div className="px-2 text-center text-[12.5px] leading-snug" style={{ marginLeft: `${left}%`, width: `${width}%` }}>
        {label}
      </div>
      <div className="relative mt-1.5 h-2">
        <div className="absolute top-1/2 h-px" style={{ left: `${left}%`, width: `${width}%`, background: stroke, opacity: reply ? 0.7 : 0.55 }} />
        <svg
          width="8"
          height="8"
          viewBox="0 0 8 8"
          className="absolute top-0"
          style={{ left: rightward ? `calc(${left + width}% - 8px)` : `${left}%`, color: stroke }}
          aria-hidden
        >
          <path d={rightward ? "M0 0l8 4-8 4z" : "M8 0L0 4l8 4z"} fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}

function Note({ at, label, db, fail }: { at: Lane; label: ReactNode; db?: boolean; fail?: boolean }) {
  const c = center(at);
  return (
    <div className="relative py-1.5">
      <div
        className="relative flex items-start gap-1.5 rounded-md border border-line-strong bg-card px-2.5 py-1.5 text-[12px] leading-snug text-muted"
        style={{ marginLeft: `${c - 17}%`, width: "34%" }}
      >
        {db && <DbIcon className="mt-px shrink-0 text-subtle" />}
        <span>
          {fail && <span className="font-medium text-fg">✗ </span>}
          {label}
        </span>
      </div>
    </div>
  );
}

function LaneBadge({ lane }: { lane: Lane }) {
  const l = lanes[lane];
  return (
    <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-fg">
      <span
        className="grid size-5 place-items-center rounded-full border [&_svg]:size-3"
        style={l.llm ? { background: llmTint, borderColor: llmEdge } : { borderColor: "var(--line-strong)" }}
      >
        {l.icon}
      </span>
      {l.name}
    </span>
  );
}

function StackedRow({ row }: { row: Row }) {
  if ("at" in row) {
    return (
      <div className="flex items-start gap-1.5 rounded-md border border-line-strong px-2.5 py-2 text-[12.5px] leading-snug text-muted">
        {row.db ? <DbIcon className="mt-0.5 shrink-0 text-subtle" /> : <CodeIcon />}
        <span>
          <span className="font-medium text-fg">Codebase: </span>
          {row.fail && <span className="font-medium text-fg">✗ </span>}
          {row.label}
        </span>
      </div>
    );
  }
  return (
    <div className="px-1">
      <div className="flex items-center gap-1.5 text-subtle">
        <LaneBadge lane={row.from} />
        <span aria-label="to">→</span>
        <LaneBadge lane={row.to} />
      </div>
      <div className="mt-1 pl-6 text-[13px] leading-snug">{row.label}</div>
    </div>
  );
}

export default function ChatbotArchitecture() {
  const [active, setActive] = useState(tools[0].id);
  const [exampleOf, setExampleOf] = useState<Record<string, string>>({});
  const tool = tools.find((t) => t.id === active) ?? tools[0];
  const example = tool.examples.find((e) => e.id === exampleOf[tool.id]) ?? tool.examples[0];
  const pick = (id: string) => setExampleOf((m) => ({ ...m, [tool.id]: id }));
  const seqKey = `${tool.id}-${example.id}`;

  return (
    <figure className="rounded-xl border border-line bg-card p-4 sm:p-6 xl:-mx-24">
      <p className="text-[15px] font-medium leading-snug text-fg">Architecture</p>
      <p className="mt-1 text-[13px] text-subtle">
        The chatbot&apos;s tools. Hover or tap one to see how a message flows through it.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Tools">
        {tools.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onMouseEnter={() => setActive(t.id)}
              onFocus={() => setActive(t.id)}
              onClick={() => setActive(t.id)}
              className={`flex flex-col items-start gap-2 rounded-lg border px-3 py-2.5 text-left xl:flex-row xl:gap-2.5 transition-colors duration-150 ${
                on ? "border-fg/60 bg-bg" : "border-line hover:border-line-strong"
              }`}
            >
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-md border transition-colors duration-150 ${
                  on ? "border-line-strong text-fg" : "border-line text-muted"
                }`}
              >
                {t.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium leading-snug text-fg">{t.name}</span>
                <span className="mt-0.5 block text-[12px] leading-snug text-subtle">{t.desc}</span>
              </span>
            </button>
          );
        })}
      </div>

      {tool.examples.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[12.5px]" role="group" aria-label="Examples">
          <span className="mr-1 text-subtle">Example:</span>
          {tool.examples.map((e) => {
            const on = e.id === example.id;
            return (
              <button
                key={e.id}
                type="button"
                aria-pressed={on}
                onMouseEnter={() => pick(e.id)}
                onFocus={() => pick(e.id)}
                onClick={() => pick(e.id)}
                className={`rounded-full border px-3 py-1 transition-colors duration-150 ${
                  on ? "border-fg/60 bg-bg text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg"
                }`}
              >
                {e.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Phones: the same sequence as a stacked list, since four lanes don't fit side by side. */}
      <ol key={`m-${seqKey}`} className="seq-rows m-0! mt-5! list-none space-y-2 p-0 sm:hidden" aria-label={`Sequence for ${tool.name}`}>
        {example.rows.map((r, i) => (
          <li key={i} className="mt-0! p-0! before:hidden">
            <StackedRow row={r} />
          </li>
        ))}
      </ol>

      {/* Wider screens: the full sequence diagram with lifelines. */}
      <div className="mt-5 hidden sm:block">
        <div className="grid grid-cols-4">
          {lanes.map((l) => (
            <div key={l.name} className="flex flex-col items-center px-1 text-center">
              <span
                className="grid size-9 place-items-center rounded-full border text-fg"
                style={l.llm ? { background: llmTint, borderColor: llmEdge } : { borderColor: "var(--line-strong)" }}
              >
                {l.icon}
              </span>
              <span className="mt-1.5 text-[13px] font-medium text-fg">{l.name}</span>
              <span className="text-[12px] text-subtle">{l.sub}</span>
            </div>
          ))}
        </div>

        <div className="relative mt-3 pb-2">
          {/* Lifelines */}
          {lanes.map((l, i) => (
            <div
              key={l.name}
              className="absolute inset-y-0 w-px"
              style={{ left: `${center(i as Lane)}%`, background: l.llm ? llmEdge : "var(--line-strong)" }}
              aria-hidden
            />
          ))}
          <ol key={seqKey} className="seq-rows relative m-0! list-none p-0" aria-label={`Sequence for ${tool.name}`}>
            {example.rows.map((r, i) => (
              <li key={i} className="mt-0! p-0! before:hidden">
                {"at" in r ? <Note {...r} /> : <Message {...r} />}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-subtle">
        <span>
          <span className="text-fg">&ldquo;Quotes&rdquo;</span>: fuzzy text
        </span>
        <span className="flex items-center gap-1.5">
          <Fixed>chips</Fixed> fixed values the code acts on
        </span>
        <span className="flex items-center gap-1.5">
          <DbIcon /> uses stored data
        </span>
        <span className="hidden sm:inline">Grey arrows: replies</span>
      </div>
    </figure>
  );
}
