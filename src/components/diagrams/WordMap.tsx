"use client";

import { useState } from "react";

/**
 * Two-dimensional maps of chosen words in each method's 2021 model. Positions are traced from the
 * PCA plots in the DSA4213 Assignment 1 report (pixel centres of each dot), so only the relative
 * layout matters. Colours mark the category each word belongs to, assigned by hand, so a reader
 * can see whether a method keeps each category together.
 */

type Method = "skipgram" | "sppmi" | "glove";
type SetId = "diseases" | "pandemic";
type Tone = "blue" | "orange" | "aqua" | "grey";
type Side = "r" | "l" | "t" | "b";
type Pt = [word: string, x: number, y: number, side?: Side];

const METHODS: { id: Method; name: string }[] = [
  { id: "skipgram", name: "Skip-Gram" },
  { id: "sppmi", name: "PMI + SVD" },
  { id: "glove", name: "GloVe" },
];

const SETS: { id: SetId; name: string }[] = [
  { id: "diseases", name: "Brain and lung diseases" },
  { id: "pandemic", name: "Pandemic words" },
];

const toneVar: Record<Tone, string> = {
  blue: "var(--chart-blue)",
  orange: "var(--chart-orange)",
  aqua: "var(--chart-aqua)",
  grey: "var(--chart-grey)",
};

const groups: Record<SetId, { name: string; tone: Tone; words: string[] }[]> = {
  diseases: [
    { name: "Brain", tone: "blue", words: ["brain", "alzheimer", "dementia", "epilepsy", "parkinson", "stroke", "migraine"] },
    { name: "Lungs", tone: "orange", words: ["lung", "pneumonia", "bronchitis", "tuberculosis", "emphysema", "asthma", "fibrosis"] },
  ],
  pandemic: [
    { name: "COVID-19", tone: "blue", words: ["covid", "coronavirus", "pandemic", "vaccine"] },
    { name: "Restrictions", tone: "aqua", words: ["lockdown", "quarantine", "distancing", "isolation", "mask", "remote"] },
    { name: "Health and science", tone: "grey", words: ["science", "research", "doctor", "hospital", "treatment", "health", "symptoms", "mental"] },
    { name: "Economy", tone: "orange", words: ["unemployment", "recession"] },
  ],
};

// Variance kept by the two plotted components, from the report's plots.
const variance: Record<SetId, Record<Method, string>> = {
  diseases: { skipgram: "41.9%", sppmi: "56.7%", glove: "52.7%" },
  pandemic: { skipgram: "31.4%", sppmi: "26.6%", glove: "45.3%" },
};

const maps: Record<SetId, Record<Method, Pt[]>> = {
  diseases: {
    skipgram: [
      ["alzheimer", 135, 355], ["brain", 200, 495], ["dementia", 208, 328], ["epilepsy", 231, 217], ["migraine", 248, 77],
      ["parkinson", 435, 558], ["stroke", 490, 615], ["fibrosis", 650, 253], ["asthma", 777, 203], ["lung", 892, 486],
      ["tuberculosis", 969, 315], ["emphysema", 1070, 413], ["bronchitis", 1153, 258], ["pneumonia", 1167, 343],
    ],
    sppmi: [
      ["pneumonia", 135, 189], ["lung", 179, 607, "l"], ["brain", 236, 615], ["emphysema", 242, 435], ["bronchitis", 266, 170],
      ["tuberculosis", 272, 77], ["asthma", 388, 244], ["fibrosis", 393, 518], ["stroke", 490, 440], ["migraine", 1021, 268],
      ["alzheimer", 1076, 414], ["parkinson", 1077, 357, "l"], ["epilepsy", 1138, 359, "t"], ["dementia", 1179, 392],
    ],
    glove: [
      ["brain", 134, 77], ["stroke", 268, 366], ["lung", 278, 475], ["tuberculosis", 370, 493, "b"], ["pneumonia", 443, 527, "b"],
      ["asthma", 552, 371, "l"], ["epilepsy", 572, 517], ["dementia", 611, 378], ["parkinson", 679, 528], ["fibrosis", 742, 615],
      ["migraine", 873, 606], ["alzheimer", 879, 206], ["bronchitis", 1070, 294], ["emphysema", 1159, 248],
    ],
  },
  pandemic: {
    skipgram: [
      ["research", 121, 453, "l"], ["doctor", 128, 527, "b"], ["science", 140, 464, "b"], ["mental", 177, 418, "t"],
      ["treatment", 181, 506], ["symptoms", 231, 454, "r"], ["remote", 261, 544, "b"], ["hospital", 264, 482],
      ["health", 357, 432, "t"], ["isolation", 364, 521], ["mask", 407, 543, "b"], ["unemployment", 633, 77],
      ["vaccine", 661, 570, "b"], ["recession", 765, 161], ["distancing", 789, 528, "t"], ["quarantine", 824, 615],
      ["covid", 888, 494, "t"], ["lockdown", 977, 534, "b"], ["coronavirus", 1163, 516, "b"], ["pandemic", 1165, 492, "t"],
    ],
    sppmi: [
      ["isolation", 135, 174, "l"], ["recession", 149, 547], ["science", 171, 97], ["remote", 177, 77, "t"], ["doctor", 178, 232],
      ["research", 218, 135], ["health", 234, 407], ["unemployment", 280, 438], ["mental", 311, 615], ["quarantine", 316, 200],
      ["distancing", 311, 222], ["symptoms", 314, 546], ["hospital", 319, 256], ["mask", 339, 347], ["treatment", 442, 285],
      ["lockdown", 494, 172], ["coronavirus", 925, 366], ["covid", 1099, 269, "t"], ["vaccine", 1142, 272, "b"],
      ["pandemic", 1176, 266],
    ],
    glove: [
      ["science", 137, 337, "t"], ["research", 154, 351, "l"], ["hospital", 169, 274], ["health", 199, 368], ["treatment", 243, 438],
      ["doctor", 369, 299], ["mental", 406, 460], ["symptoms", 470, 563], ["remote", 555, 519], ["unemployment", 612, 615],
      ["coronavirus", 694, 411], ["pandemic", 700, 587, "t"], ["vaccine", 771, 489], ["mask", 772, 560, "t"],
      ["isolation", 874, 555, "t"], ["quarantine", 924, 484], ["distancing", 938, 104], ["recession", 950, 568, "b"],
      ["lockdown", 993, 443], ["covid", 1208, 77],
    ],
  },
};

// Room around the dots, as fractions of the plot, so edge labels stay inside.
const PAD = { l: 0.09, r: 0.13, t: 0.08, b: 0.09 };

const labelStyle: Record<Side, string> = {
  r: "translate(9px, -50%)",
  l: "translate(calc(-100% - 9px), -50%)",
  t: "translate(-50%, calc(-100% - 7px))",
  b: "translate(-50%, 7px)",
};

function Toggle<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; name: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="w-16 shrink-0 text-[12px] text-subtle">{label}</span>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={`rounded-full border px-3 py-1 text-[12.5px] transition-colors duration-150 ${
              on ? "border-fg/60 bg-bg text-fg" : "border-line text-muted hover:border-line-strong hover:text-fg"
            }`}
          >
            {o.name}
          </button>
        );
      })}
    </div>
  );
}

export default function WordMap() {
  const [set, setSet] = useState<SetId>("diseases");
  const [method, setMethod] = useState<Method>("skipgram");
  const pts = maps[set][method];
  const toneOf = (w: string) => groups[set].find((g) => g.words.includes(w))?.tone ?? "grey";

  const xs = pts.map((p) => p[1]);
  const ys = pts.map((p) => p[2]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const nx = (x: number) => (PAD.l + ((x - x0) / (x1 - x0)) * (1 - PAD.l - PAD.r)) * 100;
  const ny = (y: number) => (PAD.t + ((y - y0) / (y1 - y0)) * (1 - PAD.t - PAD.b)) * 100;

  return (
    <figure className="rounded-xl border border-line bg-card p-4 sm:p-6 xl:-mx-24">
      <p className="text-[15px] font-medium leading-snug text-fg">Where each method places words (2021 models)</p>
      <p className="mt-1 text-[13px] text-subtle">
        Words used in similar ways should sit close together. Colours show which group each word belongs to.
      </p>

      <div className="mt-3 space-y-2">
        <Toggle label="Words" options={SETS} value={set} onChange={setSet} />
        <Toggle label="Method" options={METHODS} value={method} onChange={setMethod} />
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12.5px] text-muted">
        {groups[set].map((g) => (
          <span key={g.name} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: toneVar[g.tone] }} />
            {g.name}
          </span>
        ))}
      </div>

      {/* Phones scroll the map sideways rather than shrinking the labels to an unreadable size. */}
      <div className="-mx-4 mt-3 overflow-x-auto overflow-y-hidden px-4 sm:mx-0 sm:px-0">
        <div className="relative aspect-[1.9] min-w-150 rounded-lg border border-line bg-bg">
        {/* Only the points fade in on a switch; the frame stays still, so nothing overflows mid-animation. */}
        <div
          key={`${set}-${method}`}
          className="map-in absolute inset-0"
          role="img"
          aria-label={`${METHODS.find((m) => m.id === method)?.name} map of ${SETS.find((s) => s.id === set)?.name.toLowerCase()}`}
        >
          {pts.map(([w, x, y, side = "r"]) => (
            <div key={w} className="absolute" style={{ left: `${nx(x)}%`, top: `${ny(y)}%` }} title={w}>
              <span
                className="absolute size-2.75 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-bg"
                style={{ background: toneVar[toneOf(w)] }}
              />
              <span
                className="absolute whitespace-nowrap text-[12px] leading-none text-muted"
                style={{ transform: labelStyle[side] }}
              >
                {w}
              </span>
            </div>
          ))}
        </div>
        </div>
      </div>

      <figcaption className="mt-4 text-[12.5px] leading-relaxed text-subtle">
        Recreated from the PCA plots in my report. Each map squeezes 150 dimensions into two, keeping{" "}
        {variance[set][method]} of the variation, so only the grouping matters, not the axes.
      </figcaption>
    </figure>
  );
}
