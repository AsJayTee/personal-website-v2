"use client";

import { useState } from "react";

/**
 * Closest words to a chosen word in each year's model, for each embedding method. Data is the
 * nearest-neighbour tables from the DSA4213 Assignment 1 report (top 5 by cosine similarity,
 * within each year's own model). Words tied to COVID-19 are highlighted.
 */

type N = [word: string, sim: number];
type Years = [N[] | null, N[] | null, N[] | null]; // 2019, 2020, 2021
type Method = "skipgram" | "sppmi" | "glove";

const YEARS = ["Jan 2019", "Sep 2020", "Jan 2021"];

const METHODS: { id: Method; name: string }[] = [
  { id: "skipgram", name: "Skip-Gram" },
  { id: "sppmi", name: "PMI + SVD" },
  { id: "glove", name: "GloVe" },
];

const WORDS = ["lockdown", "pandemic", "covid", "vaccine", "recession", "isolated", "distrust"];

const COVID = new Set(["coronavirus", "covid", "pandemic", "lockdowns", "lockdown", "curfew"]);

const data: Record<Method, Record<string, { years: Years; note?: string }>> = {
  skipgram: {
    lockdown: {
      years: [
        [["roode", 0.6938], ["six-man", 0.6495], ["lashley", 0.643], ["tapings", 0.6418], ["mysterio", 0.6394]],
        [["tapings", 0.604], ["tna", 0.584], ["curfew", 0.5766], ["tna's", 0.5731], ["pandemic", 0.5717]],
        [["lockdowns", 0.6799], ["covid", 0.6011], ["pandemic", 0.5993], ["curfew", 0.5859], ["coronavirus", 0.5617]],
      ],
    },
    pandemic: {
      years: [
        [["flu", 0.8107], ["influenza", 0.8046], ["epidemic", 0.7836], ["ebola", 0.7449], ["zika", 0.7115]],
        [["coronavirus", 0.9172], ["covid", 0.7299], ["flu", 0.7053], ["outbreak", 0.6698], ["influenza", 0.6412]],
        [["coronavirus", 0.912], ["covid", 0.7956], ["lockdowns", 0.7397], ["flu", 0.6887], ["outbreak", 0.673]],
      ],
    },
    covid: {
      years: [
        null,
        [["coronavirus", 0.7551], ["pandemic", 0.7299], ["flu", 0.6453], ["dengue", 0.6222], ["vaccinations", 0.6188]],
        [["coronavirus", 0.8159], ["lockdowns", 0.6941], ["flu", 0.6692], ["influenza", 0.6403], ["vaccinations", 0.6244]],
      ],
    },
    vaccine: {
      years: [
        [["vaccines", 0.9381], ["vaccination", 0.8448], ["immunization", 0.82], ["pertussis", 0.8015], ["influenza", 0.7954]],
        [["vaccines", 0.9449], ["vaccination", 0.836], ["pertussis", 0.7991], ["immunization", 0.7979], ["vaccinated", 0.7936]],
        [["vaccines", 0.9476], ["vaccination", 0.8352], ["vaccinations", 0.8113], ["vaccinated", 0.8073], ["immunization", 0.7974]],
      ],
    },
    recession: {
      years: [
        [["downturn", 0.8429], ["recessions", 0.7661], ["slowdown", 0.7397], ["deflation", 0.7081], ["slump", 0.6996]],
        [["downturn", 0.8442], ["recessions", 0.7764], ["deflation", 0.7153], ["slowdown", 0.7054], ["bankruptcies", 0.6953]],
        [["downturn", 0.8441], ["recessions", 0.7732], ["deflation", 0.7067], ["bankruptcies", 0.7039], ["slowdown", 0.6836]],
      ],
    },
    isolated: {
      years: [
        [["isolation", 0.6754], ["isolate", 0.6714], ["isolating", 0.655], ["isolates", 0.6289], ["confined", 0.6062]],
        [["isolate", 0.6726], ["isolation", 0.6681], ["isolating", 0.6456], ["confined", 0.6202], ["isolates", 0.6191]],
        [["isolation", 0.6637], ["isolate", 0.6507], ["isolating", 0.6469], ["confined", 0.6208], ["relatively", 0.6031]],
      ],
    },
    distrust: {
      years: [
        [["mistrust", 0.9202], ["resentment", 0.7914], ["hostility", 0.7898], ["antipathy", 0.7546], ["animosity", 0.7545]],
        [["mistrust", 0.8942], ["hostility", 0.7805], ["resentment", 0.7729], ["animosity", 0.7597], ["antipathy", 0.7578]],
        [["mistrust", 0.9081], ["hostility", 0.7907], ["resentment", 0.7692], ["antipathy", 0.7611], ["animosity", 0.7474]],
      ],
    },
  },
  sppmi: {
    pandemic: {
      years: [
        [["influenza", 0.9933], ["smallpox", 0.9933], ["epidemics", 0.9917], ["flu", 0.9915], ["pox", 0.9913]],
        [["flu", 0.9915], ["vaccine", 0.9913], ["vaccination", 0.991], ["vaccinations", 0.9899], ["measles", 0.9896]],
        [["flu", 0.9904], ["vaccination", 0.985], ["smallpox", 0.9844], ["polio", 0.9844], ["vaccine", 0.9839]],
      ],
    },
    covid: {
      years: [
        null,
        [["combatting", 0.799], ["preparedness", 0.7659], ["epidemic", 0.7623], ["bioterrorism", 0.7543], ["aids", 0.7543]],
        [["resurgence", 0.7568], ["famines", 0.7322], ["coronavirus", 0.7239], ["pandemic", 0.714], ["morto", 0.7005]],
      ],
    },
    vaccine: {
      years: [
        [["vaccinations", 0.9996], ["vaccination", 0.9995], ["immunization", 0.9986], ["vaccines", 0.9986], ["mumps", 0.998]],
        [["vaccinations", 0.9983], ["vaccination", 0.998], ["vaccines", 0.9974], ["immunization", 0.9971], ["mumps", 0.9971]],
        [["vaccinations", 0.9975], ["vaccination", 0.9971], ["vaccines", 0.9968], ["immunization", 0.9967], ["polio", 0.9965]],
      ],
    },
  },
  glove: {
    pandemic: {
      years: [
        [["flu", 0.9681], ["rwandan", 0.9681], ["smallpox", 0.9677], ["runaway", 0.9676], ["rolls-royce", 0.9673]],
        [["outbreak", 0.9813], ["reactions", 0.981], ["proposals", 0.9808], ["responses", 0.9794], ["rarely", 0.9789]],
        [["outbreak", 0.9817], ["postponed", 0.9768], ["tested", 0.9765], ["ready", 0.9761], ["recovered", 0.9756]],
      ],
      note: "Sixth closest in 2021: “suicide” (0.9751).",
    },
    covid: {
      years: [
        null,
        [["decorating", 0.9627], ["directx", 0.9593], ["biscuits", 0.9584], ["completeness", 0.9583], ["denominational", 0.9576]],
        [["diminishing", 0.9609], ["characters", 0.9588], ["diversion", 0.9575], ["coloration", 0.9574], ["compensatory", 0.957]],
      ],
    },
    lockdown: {
      years: [
        [["handicap", 0.9807], ["hill", 0.9768], ["majestic", 0.9762], ["hideout", 0.976], ["mayhem", 0.9756]],
        [["foul", 0.9718], ["iran", 0.9714], ["freezing", 0.9712], ["ineffective", 0.9707], ["half-time", 0.9704]],
        [["indefinitely", 0.9759], ["lethal", 0.9758], ["maiden", 0.9755], ["mentor", 0.9748], ["hulk", 0.9746]],
      ],
    },
  },
};

function Toggle<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; name: string; disabled?: boolean }[];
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
            disabled={o.disabled && !on}
            title={o.disabled ? "No lists for this method in the report" : undefined}
            onClick={() => onChange(o.id)}
            className={`rounded-full border px-3 py-1 text-[12.5px] transition-colors duration-150 ${
              on
                ? `bg-bg text-fg ${o.disabled ? "border-dashed border-line-strong" : "border-fg/60"}`
                : o.disabled
                  ? "cursor-not-allowed border-dashed border-line text-subtle/50"
                  : "border-line text-muted hover:border-line-strong hover:text-fg"
            }`}
          >
            {o.name}
          </button>
        );
      })}
    </div>
  );
}

export default function NeighbourDrift() {
  const [method, setMethod] = useState<Method>("skipgram");
  const [word, setWord] = useState("lockdown");
  // The word list stays the same for every method, so switching method never moves the buttons.
  // A method the report has no lists for shows that word greyed out.
  const entry = data[method][word];
  const methodName = METHODS.find((m) => m.id === method)?.name;

  return (
    <figure className="rounded-xl border border-line bg-card p-4 sm:p-6">
      <p className="text-[15px] font-medium leading-snug text-fg">Closest words, year by year</p>
      <p className="mt-1 text-[13px] text-subtle">Pick a method and a word.</p>

      <div className="mt-3 space-y-2">
        <Toggle label="Method" options={METHODS} value={method} onChange={setMethod} />
        <Toggle
          label="Word"
          options={WORDS.map((w) => ({ id: w, name: `“${w}”`, disabled: !data[method][w] }))}
          value={word}
          onChange={setWord}
        />
      </div>

      <div key={`${method}-${word}`} className="seq-rows mt-5 grid grid-cols-3 gap-3 sm:gap-5">
        {YEARS.map((year, y) => {
          const list = entry ? entry.years[y] : undefined;
          return (
          <div key={year} className="min-w-0">
            <p className="font-mono text-[11.5px] text-subtle">{year}</p>
            {!entry ? (
              // Keeps the same height as a full list, so the page doesn't jump.
              <p className="mt-2 min-h-41.5 text-[13px] italic text-subtle">
                {y === 0 ? `No ${methodName} list for “${word}” in the report` : ""}
              </p>
            ) : list ? (
              <div className="mt-2 space-y-2">
                {list.map(([w, s]) => {
                  const hot = COVID.has(w);
                  return (
                    <div key={w} title={`${w}: ${s.toFixed(4)}`}>
                      <div className="flex items-baseline justify-between gap-1.5">
                        <span
                          className={`truncate rounded px-1 -mx-1 text-[13px] ${hot ? "text-fg" : "text-muted"}`}
                          style={hot ? { background: "color-mix(in oklab, var(--chart-blue) 22%, transparent)" } : undefined}
                        >
                          {w}
                        </span>
                        <span className="hidden font-mono text-[11px] tabular-nums text-subtle sm:inline">{s.toFixed(2)}</span>
                      </div>
                      <div className="mt-1 h-0.75 rounded-full bg-raised">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${s * 100}%`, background: hot ? "var(--chart-blue)" : "var(--chart-grey)" }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-2 text-[13px] italic text-subtle">Not in the vocabulary yet</p>
            )}
          </div>
          );
        })}
      </div>

      <figcaption className="mt-5 space-y-1 text-[12.5px] leading-relaxed text-subtle">
        {entry?.note && <p className="text-muted">{entry.note}</p>}
        <p>
          <span
            className="mr-1 rounded px-1 text-fg"
            style={{ background: "color-mix(in oklab, var(--chart-blue) 22%, transparent)" }}
          >
            Highlighted
          </span>
          words are tied to COVID-19. Bars show similarity from 0 to 1 within each year&apos;s model.
        </p>
      </figcaption>
    </figure>
  );
}
