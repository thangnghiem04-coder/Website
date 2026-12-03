import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";

type Layer = "raw" | "staging" | "mart";
const layers: Layer[] = ["raw", "staging", "mart"];

const layerCopy: Record<Layer, string> = {
  raw: "Stored exactly as the SEC returned it. Dates are plain text, and a full fiscal year sits in the same table as its quarters.",
  staging: "Dates become real dates and only quarter-length periods are kept. Q4 is never filed on its own, so it is derived: full year minus the first three quarters.",
  mart: "Each period is mapped to a calendar quarter, so companies with different fiscal years line up. The four quarters add back to the reported full year.",
};

/* Worked example: the first rows of raw.raw_facts (Apple, tag Revenues, fiscal 2017). */
const rawRows: string[][] = [
  ["Revenues", "2015-09-27", "2016-09-24", "215639000000", "2018-11-05", "full year"],
  ["Revenues", "2016-09-25", "2016-12-31", "78351000000", "2018-11-05", "quarter"],
  ["Revenues", "2017-01-01", "2017-04-01", "52896000000", "2018-11-05", "quarter"],
  ["Revenues", "2017-04-02", "2017-07-01", "45408000000", "2018-11-05", "quarter"],
  ["Revenues", "2016-09-25", "2017-09-30", "229234000000", "2018-11-05", "full year"],
];
const stagingRows: string[][] = [
  ["2016-09-25", "2016-12-31", "78.351", "reported"],
  ["2017-01-01", "2017-04-01", "52.896", "reported"],
  ["2017-04-02", "2017-07-01", "45.408", "reported"],
  ["2017-07-02", "2017-09-30", "52.579", "derived"],
];
const martRows: string[][] = [
  ["Q4 2016", "78.351", "reported"],
  ["Q1 2017", "52.896", "reported"],
  ["Q2 2017", "45.408", "reported"],
  ["Q3 2017", "52.579", "derived"],
];

/* Nvidia: four published quarters (USD billions) that add up to the pipeline's TTM figure. */
const nvidiaQuarters: [string, number, string][] = [
  ["Q3 FY26", 57.006, "57.0"],
  ["Q4 FY26", 68.127, "68.1"],
  ["Q1 FY27", 81.615, "81.6"],
  ["Q2 FY27", 96.221, "96.2"],
];
const nvidiaTotal = nvidiaQuarters.reduce((sum, [, value]) => sum + value, 0);

const stats: [string, string][] = [
  ["5,808", "raw rows loaded"],
  ["3", "data layers"],
  ["0", "duplicate quarters in the final table"],
  ["2 of 6", "companies matched to published results"],
];
const stack = ["Python", "Google BigQuery", "SQL", "Power BI", "SEC EDGAR"];

function useInView<T extends Element>(threshold = 0.35) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setSeen(true);
        observer.disconnect();
      }
    }, { threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

function DataTable({ columns, rows, highlight, total }: { columns: { label: string; translate?: boolean; align?: "right" }[]; rows: string[][]; highlight: (row: string[]) => boolean; total?: string[] }) {
  const template = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` };
  return <div className="overflow-x-auto">
    <div className="font-meta text-[13px] leading-6 text-primary-foreground/85" role="table" style={{ minWidth: `${columns.length * 6.5}rem` }}>
      <div role="row" className="grid gap-x-4 border-b border-l-2 border-l-transparent border-b-primary-foreground/25 pb-2 pl-2.5 pr-3 text-primary-foreground/55" style={template}>
        {columns.map((column) => <span key={column.label} role="columnheader" className={column.align === "right" ? "text-right" : ""} {...(column.translate ? {} : { "data-no-translate": true })}>{column.label}</span>)}
      </div>
      {rows.map((row, i) => <div key={`${row.join("|")}-${i}`} role="row" className={`grid gap-x-4 border-b border-l-2 border-b-primary-foreground/10 py-1.5 pl-2.5 pr-3 ${highlight(row) ? "signal-tint border-l-signal text-primary-foreground" : "border-l-transparent"}`} style={template}>
        {row.map((cell, j) => <span key={j} role="cell" className={columns[j]?.align === "right" ? "text-right tabular-nums" : "tabular-nums"} {...(columns[j]?.translate ? {} : { "data-no-translate": true })}>{cell}</span>)}
      </div>)}
      {total && <div role="row" className="grid gap-x-4 border-l-2 border-l-transparent pl-2.5 pr-3 pt-2.5 text-primary-foreground" style={template}>
        {total.map((cell, j) => <span key={j} role="cell" className={`${columns[j]?.align === "right" ? "text-right tabular-nums" : "tabular-nums"} ${j === 1 ? "text-signal" : ""}`}>{cell}</span>)}
      </div>}
    </div>
  </div>;
}

function LayerPanel({ layer }: { layer: Layer }) {
  if (layer === "raw") {
    return <DataTable
      columns={[{ label: "tag" }, { label: "start" }, { label: "end" }, { label: "val", align: "right" }, { label: "filed" }, { label: "covers", translate: true }]}
      rows={rawRows}
      highlight={(row) => row[5] === "full year"} />;
  }
  if (layer === "staging") {
    return <div>
      <DataTable
        columns={[{ label: "period_start" }, { label: "period_end" }, { label: "val ($bn)", align: "right" }, { label: "source", translate: true }]}
        rows={stagingRows}
        highlight={(row) => row[3] === "derived"} />
      <p className="mt-3 px-3 font-meta text-xs text-primary-foreground/60" data-no-translate>52.579 = 229.234 − (78.351 + 52.896 + 45.408)</p>
    </div>;
  }
  return <DataTable
    columns={[{ label: "calendar quarter", translate: true }, { label: "revenue ($bn)", align: "right" }, { label: "source", translate: true }]}
    rows={martRows}
    highlight={(row) => row[2] === "derived"}
    total={["Sum of four quarters", "229.234", "Equals the full-year row in raw"]} />;
}

function Stepper({ layer, onChange }: { layer: Layer; onChange: (layer: Layer) => void }) {
  const selected = layers.indexOf(layer) + 1;
  const move = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = layers.indexOf(layer);
    const next = event.key === "ArrowRight" ? Math.min(index + 1, layers.length - 1) : event.key === "ArrowLeft" ? Math.max(index - 1, 0) : index;
    if (next === index && event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const target = layers[next] ?? layer;
    onChange(target);
    document.getElementById(`layer-tab-${target}`)?.focus();
  };
  const staticNode = "flex h-full items-center justify-center border border-dashed border-primary-foreground/25 px-1 py-3 text-center text-[11px] leading-4 text-primary-foreground/60 sm:px-2 sm:text-sm";
  return <div aria-label="Follow one quarter through the layers" role="group">
    <div className="grid grid-cols-5 gap-2 sm:gap-3" role="tablist" aria-label="Pipeline layers">
      <div data-no-translate><div className={staticNode}>SEC EDGAR</div></div>
      {layers.map((item) => <button key={item} id={`layer-tab-${item}`} type="button" role="tab" aria-selected={layer === item} aria-controls="layer-panel" tabIndex={layer === item ? 0 : -1} onClick={() => onChange(item)} onKeyDown={move} data-no-translate className={`border px-1 py-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal sm:px-2 sm:text-base ${layer === item ? "border-signal bg-signal text-secondary-foreground" : "border-primary-foreground/40 bg-primary text-primary-foreground hover:border-signal"}`}>{item}</button>)}
      <div data-no-translate><div className={staticNode}>Power BI</div></div>
    </div>
    <div aria-hidden="true" className="relative mt-3 h-3">
      <span className="absolute left-[10%] right-[10%] top-1/2 h-px bg-primary-foreground/25" />
      <span className="absolute left-[10%] top-1/2 h-px bg-signal transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: `${selected * 20}%` }} />
      <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_0_5px_color-mix(in_oklab,var(--hero-line)_22%,transparent)] transition-[left] duration-700 ease-out motion-reduce:transition-none" style={{ left: `${10 + selected * 20}%` }} />
    </div>
  </div>;
}

function Reconcile() {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  return <div ref={ref} className="mt-auto border-t border-primary-foreground/20 pt-6">
    <p className="font-display text-2xl leading-tight md:text-3xl">Cross-check against the source</p>
    <p className="mt-2 max-w-lg text-sm leading-7 text-primary-foreground/70">Nvidia's last four published quarters add up to the pipeline's trailing-twelve-month revenue.</p>
    <div className="mt-5 flex h-11 w-full gap-[3px]" role="img" aria-label={`Four quarters totalling ${nvidiaTotal.toFixed(3)} billion dollars`}>
      {nvidiaQuarters.map(([name, value, short], i) => <div key={name} className="h-full overflow-hidden" style={{ width: `${(value / nvidiaTotal) * 100}%` }}>
        <div className="flex h-full origin-left items-center bg-signal px-3 font-meta text-sm text-secondary-foreground transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: seen ? "scaleX(1)" : "scaleX(0)", transitionDelay: `${i * 160}ms`, opacity: 0.5 + i * 0.17 }} data-no-translate>{short}</div>
      </div>)}
    </div>
    <div className="mt-2 flex w-full gap-[3px] font-meta text-[11px] text-primary-foreground/55" data-no-translate>
      {nvidiaQuarters.map(([name, value]) => <span key={name} style={{ width: `${(value / nvidiaTotal) * 100}%` }} className="truncate">{name}</span>)}
    </div>
    <p className="mt-4 flex flex-wrap items-baseline gap-x-3 font-display text-4xl md:text-5xl" data-no-translate><span>${nvidiaTotal.toFixed(3)}bn</span><span className="font-meta text-xs text-primary-foreground/55">= pipeline output</span></p>
  </div>;
}

function Chain({ nodes, note }: { nodes: string[]; note: string }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.5);
  return <div ref={ref} className={`chain mt-8 ${seen ? "is-run" : ""}`}>
    <div className="relative">
      <span aria-hidden="true" className="absolute left-[6%] right-[6%] top-1/2 hidden h-px bg-primary-foreground/25 md:block" />
      <span aria-hidden="true" className="absolute left-[6%] right-[6%] top-1/2 hidden md:block"><span className="chain-packet absolute top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal" /></span>
      <ol className="relative grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
        {nodes.map((node) => <li key={node} className="border border-primary-foreground/30 bg-primary px-3 py-3 text-center text-sm text-primary-foreground/90">{node}</li>)}
      </ol>
    </div>
    <p className="mt-4 text-xs text-primary-foreground/55">{note}</p>
  </div>;
}

function SystemCard({ title, detail, nodes, note, href, cta }: { title: string; detail: string; nodes: string[]; note: string; href: string; cta: string }) {
  return <article className="flex flex-col bg-primary p-6 md:p-10">
    <h4 className="font-display text-3xl leading-tight md:text-4xl">{title}</h4>
    <p className="mt-4 text-sm leading-7 text-primary-foreground/70">{detail}</p>
    <Chain nodes={nodes} note={note} />
    <a href={href} target="_blank" rel="noreferrer" className="group mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium text-signal underline decoration-primary-foreground/25 underline-offset-[6px] transition-colors hover:text-primary-foreground">{cta}<ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></a>
  </article>;
}

export function TechProjects({ dataPipelineUrl, jobPipelineUrl, repoUrl }: { dataPipelineUrl: string; jobPipelineUrl: string; repoUrl: string }) {
  const [layer, setLayer] = useState<Layer>("raw");
  return <section id="ai-projects" aria-labelledby="ai-projects-title" className="mt-20 scroll-mt-24 bg-primary text-primary-foreground">
    <div className="px-5 py-14 md:px-12 md:py-20">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
        <h3 id="ai-projects-title" className="font-display text-5xl leading-[0.98] md:text-7xl">Personal AI &amp; tech projects</h3>
        <p className="max-w-lg text-base leading-7 text-primary-foreground/70 lg:pb-2">Three working systems. The newest one is open for inspection: follow a single number from the raw filing to the dashboard.</p>
      </div>

      <div className="mt-14 border border-primary-foreground/25">
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
          <div className="flex min-w-0 flex-col p-6 md:p-10 lg:border-r lg:border-primary-foreground/25">
            <h4 className="font-display text-4xl leading-[1.05] md:text-5xl">Financial data pipeline: from SEC filings to dashboard</h4>
            <p className="mt-5 text-sm leading-7 text-primary-foreground/75">Pulls public filings of six large tech companies from SEC EDGAR with Python, builds raw, staging and mart layers in Google BigQuery with SQL, and feeds a Power BI dashboard that compares growth with profitability.</p>
            <ul className="mt-6 flex flex-wrap gap-2" data-no-translate>{stack.map((item) => <li key={item} className="border border-primary-foreground/30 px-2.5 py-1 font-meta text-xs text-primary-foreground/80">{item}</li>)}</ul>
            <dl className="mt-8 grid grid-cols-2 gap-px border border-primary-foreground/20 bg-primary-foreground/20">
              {stats.map(([value, label]) => <div key={label} className="bg-primary p-4"><dt className="font-display text-4xl leading-none">{value}</dt><dd className="mt-2 text-xs leading-5 text-primary-foreground/60">{label}</dd></div>)}
            </dl>
            <div className="mt-8 flex flex-col gap-4">
              <a href={dataPipelineUrl} target="_blank" rel="noreferrer" className="group inline-flex w-fit items-center gap-3 bg-primary-foreground px-5 py-3 text-sm font-medium text-primary transition-colors hover:bg-signal">Open pipeline files<ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></a>
              <p className="max-w-md text-xs leading-5 text-primary-foreground/50">Portfolio demonstration for practising data skills. Not research, and not investment or business advice.</p>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6 p-6 md:p-10">
            <p className="font-display text-2xl md:text-3xl">Worked example: Apple, fiscal 2017</p>
            <Stepper layer={layer} onChange={setLayer} />
            <div key={layer} id="layer-panel" role="tabpanel" aria-labelledby={`layer-tab-${layer}`} className="animate-in fade-in duration-500 motion-reduce:animate-none">
              <p className="min-h-[5.25rem] max-w-xl text-sm leading-7 text-primary-foreground/75 sm:min-h-[3.5rem]">{layerCopy[layer]}</p>
              <div className="mt-4"><LayerPanel layer={layer} /></div>
            </div>
            <Reconcile />
          </div>
        </div>
      </div>

      <div className="mt-px grid grid-cols-[minmax(0,1fr)] gap-px border border-t-0 border-primary-foreground/25 bg-primary-foreground/25 md:grid-cols-2">
        <SystemCard
          title="Automated job hunting system"
          detail="Built an automated job-discovery pipeline running on an Oracle Cloud server, powered by Python, Playwright for web automation, and integrated with Claude API and Gemini code assistance to streamline application tracking and sourcing."
          nodes={["Job sources", "Playwright", "Claude API", "Application tracker"]}
          note="Runs on an Oracle Cloud server"
          href={jobPipelineUrl}
          cta="View sample pipeline work" />
        <SystemCard
          title="Portfolio development & deployment"
          detail="Designed and deployed the personal portfolio website using AI-assisted UI workflows, GitHub for version control, and Cloudflare Pages for fast hosting and continuous deployment."
          nodes={["AI-assisted UI", "GitHub", "Cloudflare Pages", "Live site"]}
          note="Hosted on Cloudflare Pages"
          href={repoUrl}
          cta="View on GitHub" />
      </div>
    </div>
  </section>;
}
