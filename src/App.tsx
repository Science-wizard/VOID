import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, BrainCircuit, Check, ChevronDown, Compass, Download, FileText, Gauge, Layers,
  Lightbulb, Map as MapIcon, NotebookPen, Orbit, Printer, Plus, Rocket, ScanSearch, Search,
  ShieldCheck, Sparkles, Target, Trash2, TriangleAlert, X, CircleDot, FlaskConical, ListChecks,
} from 'lucide-react';
import {
  DOMAINS, EXPLORE, PHASES, SAMPLES, analyzeProject, reportMarkdown,
  type Finding, type Investigation, type NotebookEntry, type ProjectInput, type TaskStatus,
} from './lib/engine';

/* ---------------- persistence ---------------- */
const KEY = 'void.v1';
interface Store { investigations: Investigation[]; notebook: NotebookEntry[]; answers: Record<string, Record<number, string>>; activeId: string | null; }

function seed(): Store {
  const invs = SAMPLES.map((s, i) => {
    const inv = analyzeProject(s.input, s.id);
    inv.createdAt = new Date(Date.now() - (3 - i) * 86400000).toISOString();
    return inv;
  });
  return { investigations: invs, notebook: [], answers: {}, activeId: invs[0].id };
}
function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const p = JSON.parse(raw) as Store; if (p.investigations?.length) return p; }
  } catch { /* fall through */ }
  return seed();
}

/* ---------------- small primitives ---------------- */
const MONO = 'font-mono text-[11px] tracking-[0.18em] uppercase';
function Label({ children, color = 'text-[#9197A7]' }: { children: React.ReactNode; color?: string }) {
  return <p className={`${MONO} ${color}`}>{children}</p>;
}
function Chip({ children, active, onClick }: { children: React.ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs transition-all ${active ? 'border-[#A78BFA] bg-[#A78BFA]/15 text-[#C4B5FD]' : 'border-white/10 bg-white/[0.03] text-[#9197A7] hover:border-white/25 hover:text-[#F0F1F5]'}`}>
      {children}
    </button>
  );
}
const EV_STYLE: Record<Finding['evidence'], string> = {
  Known: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  Inferred: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  Unverified: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
};
function Bars({ f }: { f: Finding }) {
  const rows: [string, number][] = [['Impact', f.impact], ['Feasibility', f.feasibility], ['Complexity', f.complexity], ['Eng. value', f.value]];
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-2">
      {rows.map(([k, v]) => (
        <div key={k}>
          <div className="flex justify-between text-[10px] font-mono text-[#9197A7]"><span>{k.toUpperCase()}</span><span className="text-[#F0F1F5]">{v}/5</span></div>
          <div className="mt-1 flex gap-1">{[1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= v ? (k === 'Complexity' ? 'bg-[#FB7185]' : 'bg-[#A78BFA]') : 'bg-white/10'}`} />)}</div>
        </div>
      ))}
    </div>
  );
}
function ScoreRing({ value, size = 64 }: { value: number; size?: number }) {
  const r = (size - 8) / 2; const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90 shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="4" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={value >= 60 ? '#67E8F9' : value >= 45 ? '#A78BFA' : '#FBBF24'} strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (value / 100) * c} />
    </svg>
  );
}

/* ---------------- hero geometry ---------------- */
const NODES = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const rad = i % 2 === 0 ? 168 : 118;
  return { x: 240 + Math.cos(a) * rad, y: 240 + Math.sin(a) * rad, big: i % 2 === 0 };
});
function HeroGeometry() {
  const [lit, setLit] = useState<Set<number>>(new Set([0, 3, 7]));
  const toggle = (i: number) => setLit((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const complete = () => setLit(new Set(NODES.map((_, i) => i)));
  const reset = () => setLit(new Set([0, 3, 7]));
  const pct = Math.round((lit.size / NODES.length) * 100);
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <div className="pointer-events-none absolute inset-0 rounded-full bg-[#A78BFA]/10 blur-[80px]" />
      <svg viewBox="0 0 480 480" className="relative w-full">
        <g>
          <circle cx="240" cy="240" r="168" fill="none" stroke="rgba(167,139,250,.25)" strokeWidth="1" />
          <circle cx="240" cy="240" r="118" fill="none" stroke="rgba(103,232,249,.18)" strokeWidth="1" strokeDasharray="3 6" />
          <polygon points={NODES.filter((_, i) => i % 2 === 0).map((n) => `${n.x},${n.y}`).join(' ')} fill="none" stroke="rgba(167,139,250,.28)" strokeWidth="1" />
        </g>
        {NODES.map((n, i) => n.big && <line key={`l${i}`} x1="240" y1="240" x2={n.x} y2={n.y} stroke={lit.has(i) ? 'rgba(103,232,249,.4)' : 'rgba(255,255,255,.06)'} strokeWidth="1" className={lit.has(i) ? '' : 'dash-anim'} />)}
        <circle cx="240" cy="240" r="17" fill="#171A24" stroke="#A78BFA" strokeWidth="1.5" />
        <circle cx="240" cy="240" r="6" fill="#67E8F9" className="pulse-node" />
        <text x="240" y="232" textAnchor="middle" fill="#9197A7" fontSize="8" fontFamily="JetBrains Mono">CORE</text>
        <text x="240" y="272" textAnchor="middle" fill="#F0F1F5" fontSize="9" fontFamily="JetBrains Mono">SYSTEM</text>
        {NODES.map((n, i) => (
          <g key={i} onClick={() => toggle(i)} className="cursor-pointer">
            <circle cx={n.x} cy={n.y} r={n.big ? 22 : 15} fill="transparent" />
            {lit.has(i)
              ? <><circle cx={n.x} cy={n.y} r={n.big ? 9 : 6} fill={i % 3 === 0 ? '#A78BFA' : '#67E8F9'} /><circle cx={n.x} cy={n.y} r={n.big ? 15 : 10} fill="none" stroke={i % 3 === 0 ? '#A78BFA' : '#67E8F9'} strokeOpacity=".45" /></>
              : <circle cx={n.x} cy={n.y} r={n.big ? 8 : 5} fill="none" stroke="#9197A7" strokeOpacity=".7" strokeDasharray="3 3" />}
          </g>
        ))}
      </svg>
      <div className="relative mt-2 rounded-2xl border border-white/10 bg-[#101219]/90 p-4 backdrop-blur">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <Label color="text-[#A78BFA]">Interactive model — click missing nodes</Label>
            <p className="mt-1 text-sm text-[#9197A7]">Dashed outlines are what’s missing. Illuminate them one by one.</p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl">{pct}<span className="text-sm text-[#9197A7]">%</span></p>
            <Label>Complete</Label>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/8" style={{ background: 'rgba(255,255,255,.08)' }}>
          <div className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] to-[#67E8F9] transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-3 flex gap-2">
          <button onClick={complete} className="rounded-lg bg-[#A78BFA] px-4 py-2 text-sm font-semibold text-[#08090D] transition hover:bg-[#C4B5FD]">Complete the system</button>
          <button onClick={reset} className="rounded-lg border border-white/12 px-4 py-2 text-sm text-[#9197A7] transition hover:border-white/30 hover:text-white">Reset to current</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- views ---------------- */
type View = 'home' | 'analyze' | 'investigation' | 'explore' | 'reports';
type Tab = 'overview' | 'gapmap' | 'roadmap' | 'thought' | 'report';

const EMPTY: ProjectInput = { name: '', description: '', domains: [], features: '', stack: '', objectives: '', limitations: '', github: '' };

export default function App() {
  const [store, setStore] = useState<Store>(loadStore);
  const [view, setView] = useState<View>('home');
  const [tab, setTab] = useState<Tab>('overview');
  const [form, setForm] = useState<ProjectInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>('functional');
  const [gapActive, setGapActive] = useState<string>('functional');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [openExplore, setOpenExplore] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [toast, setToast] = useState('');
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(store)); }, [store]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); } }, [toast]);
  useEffect(() => { topRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [view, tab]);

  const active = store.investigations.find((i) => i.id === store.activeId) ?? store.investigations[0];
  const answersFor = (id: string) => store.answers[id] ?? {};

  const updateStore = (fn: (s: Store) => Store) => setStore((s) => fn(s));

  const openInvestigation = (id: string, t: Tab = 'overview') => {
    updateStore((s) => ({ ...s, activeId: id }));
    setTab(t); setView('investigation');
  };

  const setStatus = (invId: string, taskId: string) => {
    updateStore((s) => ({
      ...s,
      investigations: s.investigations.map((inv) => inv.id !== invId ? inv : {
        ...inv,
        tasks: inv.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const next: TaskStatus = t.status === 'Not Started' ? 'In Progress' : t.status === 'In Progress' ? 'Completed' : 'Not Started';
          return { ...t, status: next };
        }),
      }),
    }));
  };

  const toggleDomain = (d: string) =>
    setForm((f) => ({ ...f, domains: f.domains.includes(d) ? f.domains.filter((x) => x !== d) : [...f.domains, d] }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Give the project a name (min. 2 characters).';
    if (form.description.trim().length < 40) errs.description = `Description needs a little more substance (${form.description.trim().length}/40 characters) — what does it do, for whom?`;
    if (form.features.trim().length < 8) errs.features = 'List at least one existing feature.';
    if (form.github && !/^https?:\/\//i.test(form.github)) errs.github = 'Repository URL must start with http(s)://';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setScanning(true); setScanStep(0);
    const steps = ['Surveying stated capabilities', 'Cross-checking claimed limitations', 'Scanning domain literature patterns', 'Scoring eight engineering dimensions', 'Prioritising opportunities', 'Drafting phased roadmap'];
    steps.forEach((_, i) => setTimeout(() => setScanStep(i), 260 * i));
    setTimeout(() => {
      const inv = analyzeProject(form);
      updateStore((s) => ({ ...s, investigations: [inv, ...s.investigations], activeId: inv.id }));
      setScanning(false); setForm(EMPTY); setTab('overview'); setView('investigation');
      setToast(`Investigation complete — ${inv.findings.length} dimensions analysed for “${inv.input.name}”.`);
    }, 260 * steps.length + 350);
  };

  const exportMd = (inv: Investigation) => {
    const blob = new Blob([reportMarkdown(inv)], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `VOID-Report-${inv.input.name.replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
    setToast('Markdown report exported.');
  };

  const navBtn = (v: View, label: string, icon?: React.ReactNode) => (
    <button key={v} onClick={() => { setView(v); setMenuOpen(false); }}
      className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm transition ${view === v ? 'bg-white/[0.06] text-[#F0F1F5]' : 'text-[#9197A7] hover:text-[#F0F1F5]'}`}>
      {icon}{label}
    </button>
  );

  const inputCls = 'w-full rounded-xl border border-white/10 bg-[#08090D] px-4 py-3 text-sm text-[#F0F1F5] placeholder:text-[#5b6274] transition';
  const field = (label: string, keyName: keyof ProjectInput, node: React.ReactNode, hint?: string) => (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between"><Label>{label}</Label>{errors[keyName] ? <span className="text-xs text-[#FB7185]">{errors[keyName]}</span> : hint ? <span className="text-[11px] text-[#5b6274]">{hint}</span> : null}</div>
      {node}
    </div>
  );

  /* ---------- sub-renders ---------- */
  const renderOverview = (inv: Investigation) => (
    <div className="rise">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#101219] p-5">
          <Label color="text-[#A78BFA]">Stated objective</Label>
          <p className="mt-2 text-sm leading-relaxed text-[#C9CDD8]">{inv.input.objectives || 'Not specified.'}</p>
          <div className="mt-4"><Label>Stack</Label><p className="mt-1 font-mono text-xs text-[#67E8F9]">{inv.input.stack || 'Not specified'}</p></div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#101219] p-5">
          <Label color="text-[#67E8F9]">Existing capabilities</Label>
          <ul className="mt-2 space-y-1.5">{inv.input.features.split(/[\n,]/).map((s) => s.trim()).filter(Boolean).map((f, i) => (
            <li key={i} className="flex gap-2 text-sm text-[#C9CDD8]"><Check size={15} className="mt-0.5 shrink-0 text-emerald-400" />{f}</li>
          ))}</ul>
        </div>
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.04] p-5">
          <Label color="text-[#FBBF24]">How to read this</Label>
          <p className="mt-2 text-sm leading-relaxed text-[#C9CDD8]">Scores are <b>estimates from your description</b>, not measurements. <span className="text-emerald-300">Known</span> = you stated it. <span className="text-amber-300">Inferred</span> = suggested by absence. <span className="text-sky-300">Unverified</span> = worth checking, not claimed.</p>
        </div>
      </div>

      <h3 className="mt-10 font-display text-xl">Eight dimensions of the investigation</h3>
      <div className="mt-4 space-y-3">
        {inv.findings.map((f) => {
          const open = expanded === f.id;
          return (
            <article key={f.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#101219] transition hover:border-white/20">
              <button className="flex w-full items-center gap-4 p-5 text-left" onClick={() => setExpanded(open ? null : f.id)}>
                <div className="relative hidden sm:block">
                  <ScoreRing value={f.score} />
                  <span className="absolute inset-0 flex items-center justify-center font-display text-sm">{f.score}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display text-base">{f.category}</h4>
                    <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-wider ${EV_STYLE[f.evidence]}`}>{f.evidence.toUpperCase()} EVIDENCE</span>
                    <span className="rounded-full border border-white/12 px-2 py-0.5 font-mono text-[10px] tracking-wider text-[#9197A7]">{f.bucket.toUpperCase()}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-[#9197A7]">{f.opportunity}</p>
                </div>
                <ChevronDown size={18} className={`shrink-0 text-[#9197A7] transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="border-t border-white/[0.07] px-5 pb-5 pt-4">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-4 text-sm leading-relaxed">
                      <div><Label>Current state</Label><p className="mt-1 text-[#C9CDD8]">{f.current}</p></div>
                      <div><Label color="text-[#FB7185]">Limitations</Label><ul className="mt-1 list-disc space-y-1 pl-5 text-[#C9CDD8]">{f.limitations.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                      <div><Label>Why it matters</Label><p className="mt-1 text-[#C9CDD8]">{f.why}</p></div>
                      <div><Label color="text-[#67E8F9]">Engineering principle</Label><p className="mt-1 text-[#C9CDD8]">{f.principle}</p></div>
                    </div>
                    <div className="space-y-4 text-sm leading-relaxed">
                      <div><Label color="text-[#A78BFA]">Missing capabilities</Label><ul className="mt-1 list-disc space-y-1 pl-5 text-[#C9CDD8]">{f.missing.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                      <div><Label color="text-[#67E8F9]">Proposed solution</Label><p className="mt-1 text-[#C9CDD8]">{f.solution}</p></div>
                      <div><Label>Expected impact</Label><p className="mt-1 text-[#C9CDD8]">{f.impactText}</p></div>
                      <div><Label>How to verify</Label><p className="mt-1 text-[#C9CDD8]">{f.verify}</p></div>
                    </div>
                  </div>
                  <div className="mt-5 rounded-xl bg-black/25 p-4"><Bars f={f} /></div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <h3 className="mt-12 font-display text-xl">Prioritisation — where to start</h3>
      <p className="mt-1 text-sm text-[#9197A7]">Ranked by estimated impact, feasibility, complexity, and engineering value. Estimates — revisit as evidence improves.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {(['Quick Wins', 'Strategic Improvements', 'Advanced Opportunities'] as const).map((b, bi) => (
          <div key={b} className="rounded-2xl border border-white/10 bg-[#101219] p-5">
            <Label color={bi === 0 ? 'text-emerald-300' : bi === 1 ? 'text-[#A78BFA]' : 'text-[#FB7185]'}>
              {bi === 0 ? 'Do next' : bi === 1 ? 'Plan properly' : 'Dream bigger'} · {b}
            </Label>
            <div className="mt-3 space-y-3">
              {inv.findings.filter((f) => f.bucket === b).map((f) => (
                <button key={f.id} onClick={() => { setExpanded(f.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="block w-full rounded-xl border border-white/[0.07] bg-black/20 p-3.5 text-left transition hover:border-[#A78BFA]/50">
                  <p className="text-sm font-medium leading-snug">{f.category}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#9197A7]">{f.opportunity}</p>
                </button>
              ))}
              {!inv.findings.some((f) => f.bucket === b) && <p className="text-sm text-[#5b6274]">No findings in this tier yet.</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderGapMap = (inv: Investigation) => {
    const f = inv.findings.find((x) => x.id === gapActive) ?? inv.findings[0];
    return (
      <div className="rise">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-start">
          <div className="rounded-2xl border border-white/10 bg-[#101219] p-5">
            <Label color="text-[#9197A7]">Left — Current system</Label>
            <div className="mt-3 space-y-2">
              {inv.findings.map((x) => (
                <button key={x.id} onClick={() => setGapActive(x.id)} className={`w-full rounded-xl border p-3 text-left text-sm transition ${x.id === f.id ? 'border-white/25 bg-white/[0.05]' : 'border-white/[0.07] bg-black/20 hover:border-white/20'}`}>
                  <span className="font-medium">{x.category}</span>
                  <span className="mt-0.5 block line-clamp-1 text-xs text-[#9197A7]">{x.limitations[0]}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col items-center gap-2 py-2 lg:pt-24">
            <div className="flex gap-3 lg:flex-col">
              {inv.findings.map((x) => (
                <button key={x.id} onClick={() => setGapActive(x.id)} aria-label={x.category}
                  className={`h-3.5 w-3.5 rounded-full border transition-all ${x.id === f.id ? 'scale-150 border-[#67E8F9] bg-[#67E8F9] shadow-[0_0_16px_#67E8F9]' : 'border-[#A78BFA]/60 bg-[#A78BFA]/30 hover:bg-[#A78BFA]'}`} />
              ))}
            </div>
            <p className={`${MONO} mt-2 text-center text-[#A78BFA]`}>The<br />Void</p>
          </div>
          <div className="rounded-2xl border border-[#A78BFA]/25 bg-[#101219] p-5">
            <Label color="text-[#A78BFA]">Right — Potential system</Label>
            <div className="mt-3 space-y-2">
              {inv.findings.map((x) => (
                <button key={x.id} onClick={() => setGapActive(x.id)} className={`w-full rounded-xl border p-3 text-left text-sm transition ${x.id === f.id ? 'border-[#A78BFA]/60 bg-[#A78BFA]/10' : 'border-white/[0.07] bg-black/20 hover:border-[#A78BFA]/40'}`}>
                  <span className="font-medium">Improved {x.category.split(' ')[0].toLowerCase()}</span>
                  <span className="mt-0.5 block line-clamp-1 text-xs text-[#9197A7]">{x.opportunity}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 rounded-2xl border border-[#67E8F9]/25 bg-gradient-to-br from-[#101219] to-[#67E8F9]/[0.04] p-6">
          <div className="flex flex-wrap items-center gap-3">
            <CircleDot className="text-[#67E8F9]" />
            <h3 className="font-display text-lg">{f.category} — crossing the void</h3>
            <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-wider ${EV_STYLE[f.evidence]}`}>{f.evidence.toUpperCase()}</span>
          </div>
          <div className="mt-4 grid gap-4 text-sm leading-relaxed md:grid-cols-3">
            <div><Label color="text-[#FB7185]">What’s missing</Label><ul className="mt-1 list-disc pl-5 text-[#C9CDD8]">{f.missing.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            <div><Label>How to implement</Label><p className="mt-1 text-[#C9CDD8]">{f.solution}</p></div>
            <div><Label color="text-[#67E8F9]">Principle &amp; verification</Label><p className="mt-1 text-[#C9CDD8]">{f.principle}</p><p className="mt-2 text-[#C9CDD8]"><span className="text-[#67E8F9]">Verify:</span> {f.verify}</p></div>
          </div>
        </div>
      </div>
    );
  };

  const renderRoadmap = (inv: Investigation) => {
    const done = inv.tasks.filter((t) => t.status === 'Completed').length;
    const pct = Math.round((done / inv.tasks.length) * 100);
    return (
      <div className="rise">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#101219] p-5">
          <div><Label color="text-[#A78BFA]">Overall progress</Label><p className="mt-1 font-display text-2xl">{pct}% <span className="text-sm font-normal text-[#9197A7]">· {done}/{inv.tasks.length} tasks complete</span></p></div>
          <div className="h-2 w-full max-w-sm overflow-hidden rounded-full bg-white/10"><div className="h-full bg-gradient-to-r from-[#A78BFA] to-[#67E8F9] transition-all duration-500" style={{ width: `${pct}%` }} /></div>
          <p className="text-xs text-[#9197A7]">Click a task’s status to cycle: Not Started → In Progress → Completed. Saved automatically.</p>
        </div>
        <div className="mt-8 space-y-8">
          {PHASES.map((p) => {
            const tasks = inv.tasks.filter((t) => t.phase === p.n);
            const pdone = tasks.filter((t) => t.status === 'Completed').length;
            return (
              <section key={p.n} className="relative pl-10 md:pl-14">
                <div className="absolute left-[13px] top-7 bottom-0 w-px bg-white/10 md:left-[21px]" />
                <div className="absolute left-0 top-0 flex h-7 w-7 items-center justify-center rounded-full border border-[#A78BFA]/50 bg-[#08090D] font-mono text-xs text-[#A78BFA] md:h-11 md:w-11 md:text-sm">{String(p.n).padStart(2, '0')}</div>
                <div className="md:ml-2">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h3 className="font-display text-lg">Phase 0{p.n} — {p.name}</h3>
                    <span className="font-mono text-[11px] text-[#9197A7]">{pdone}/{tasks.length} COMPLETE</span>
                    <span className="max-w-xl text-sm text-[#9197A7]">{p.desc}</span>
                  </div>
                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    {tasks.map((t) => (
                      <article key={t.id} className={`rounded-2xl border p-4 transition ${t.status === 'Completed' ? 'border-emerald-400/30 bg-emerald-400/[0.03]' : t.status === 'In Progress' ? 'border-[#A78BFA]/40 bg-[#101219]' : 'border-white/10 bg-[#101219]'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <p className={`text-sm font-medium leading-snug ${t.status === 'Completed' ? 'text-[#9197A7] line-through' : ''}`}>{t.title}</p>
                          <button onClick={() => setStatus(inv.id, t.id)}
                            className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] tracking-wider transition ${t.status === 'Completed' ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300' : t.status === 'In Progress' ? 'border-[#A78BFA]/50 bg-[#A78BFA]/10 text-[#C4B5FD]' : 'border-white/15 text-[#9197A7] hover:border-white/40 hover:text-white'}`}>
                            {t.status.toUpperCase()}
                          </button>
                        </div>
                        <dl className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-[#9197A7]">
                          <div><span className="text-[#C9CDD8]">Approach:</span> {t.approach}</div>
                          <div><span className="text-[#C9CDD8]">Prerequisites:</span> {t.prereq}</div>
                          <div><span className="text-[#67E8F9]">Verify:</span> {t.verify}</div>
                          <div className="font-mono text-[11px]">DIFFICULTY: {t.difficulty.toUpperCase()}</div>
                        </dl>
                      </article>
                    ))}
                    {!tasks.length && <p className="text-sm text-[#5b6274]">No tasks in this phase for this project.</p>}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  };

  const renderThought = (inv: Investigation) => {
    const ans = answersFor(inv.id);
    return (
      <div className="rise grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <h3 className="font-display text-xl">Think beyond the implementation</h3>
          <p className="mt-1 text-sm text-[#9197A7]">VOID won’t just hand you answers. Sit with each question, write your reasoning, test it. Answers save locally.</p>
          <div className="mt-5 space-y-4">
            {inv.questions.map((q, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-[#101219] p-5">
                <div className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#A78BFA]/12 font-mono text-xs text-[#A78BFA]" style={{ background: 'rgba(167,139,250,.12)' }}>{i + 1}</span><p className="font-display text-[15px] leading-snug">{q}</p></div>
                <textarea value={ans[i] ?? ''} rows={3} placeholder="Your investigation notes… hypotheses, experiments, what you’d measure."
                  onChange={(e) => updateStore((s) => ({ ...s, answers: { ...s.answers, [inv.id]: { ...(s.answers[inv.id] ?? {}), [i]: e.target.value } } }))}
                  className={`${inputCls} mt-3 resize-none`} />
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="rounded-2xl border border-[#67E8F9]/25 bg-[#101219] p-5 lg:sticky lg:top-24">
            <div className="flex items-center gap-2"><NotebookPen size={17} className="text-[#67E8F9]" /><h3 className="font-display text-base">The Engineer’s Notebook</h3></div>
            <p className="mt-1 text-xs text-[#9197A7]">Observations, hypotheses, experiments, lessons. Saved on this device.</p>
            <input value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Entry title — e.g. Hypothesis: sleep current dominates battery loss" className={`${inputCls} mt-4`} />
            <textarea value={noteBody} onChange={(e) => setNoteBody(e.target.value)} rows={4} placeholder="What did you observe? What would you test next?" className={`${inputCls} mt-2 resize-none`} />
            <button disabled={!noteTitle.trim() || !noteBody.trim()}
              onClick={() => { updateStore((s) => ({ ...s, notebook: [{ id: `n-${Date.now()}`, title: noteTitle.trim(), body: noteBody.trim(), tag: inv.input.name, createdAt: new Date().toISOString() }, ...s.notebook] })); setNoteTitle(''); setNoteBody(''); setToast('Notebook entry saved.'); }}
              className="mt-3 flex items-center gap-2 rounded-lg bg-[#67E8F9] px-4 py-2 text-sm font-semibold text-[#08090D] transition hover:bg-[#A5F3FC] disabled:cursor-not-allowed disabled:opacity-40"><Plus size={15} /> Save entry</button>
            <div className="mt-5 space-y-3">
              {store.notebook.map((n) => (
                <article key={n.id} className="rounded-xl border border-white/[0.08] bg-black/25 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-snug">{n.title}</p>
                    <button onClick={() => updateStore((s) => ({ ...s, notebook: s.notebook.filter((x) => x.id !== n.id) }))} className="text-[#5b6274] transition hover:text-[#FB7185]" aria-label="Delete entry"><Trash2 size={15} /></button>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-[#9197A7]">{n.body}</p>
                  <p className="mt-2 font-mono text-[10px] text-[#5b6274]">{n.tag.toUpperCase()} · {new Date(n.createdAt).toLocaleDateString()}</p>
                </article>
              ))}
              {!store.notebook.length && <p className="rounded-xl border border-dashed border-white/12 p-4 text-center text-sm text-[#5b6274]">No entries yet. Your first observation belongs here.</p>}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderReport = (inv: Investigation) => (
    <div className="rise mx-auto max-w-3xl">
      <div className="no-print mb-4 flex flex-wrap gap-2">
        <button onClick={() => exportMd(inv)} className="flex items-center gap-2 rounded-lg bg-[#A78BFA] px-4 py-2 text-sm font-semibold text-[#08090D] transition hover:bg-[#C4B5FD]"><Download size={15} /> Export Markdown</button>
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm transition hover:border-white/40"><Printer size={15} /> Print / Save as PDF</button>
      </div>
      <article className="rounded-2xl border border-white/10 bg-[#101219] p-6 md:p-10">
        <Label color="text-[#A78BFA]">VOID Intelligence Report</Label>
        <h2 className="mt-2 font-display text-3xl">{inv.input.name}</h2>
        <p className="mt-1 font-mono text-xs text-[#9197A7]">{new Date(inv.createdAt).toLocaleString()} · {(inv.input.domains.join(', ') || 'General Engineering').toUpperCase()}</p>
        <p className="mt-4 text-sm leading-relaxed text-[#C9CDD8]">{inv.input.description}</p>
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-3 text-xs leading-relaxed text-amber-200/90"><TriangleAlert size={15} className="mt-0.5 shrink-0" /> Scores are structured estimates from the submitted description — not measurements. Evidence labels separate stated facts, inferences, and unverified opportunities.</div>
        <h3 className="mt-8 font-display text-lg">Findings</h3>
        <div className="mt-3 space-y-5">
          {inv.findings.map((f) => (
            <div key={f.id} className="border-b border-white/[0.07] pb-5 last:border-0">
              <div className="flex flex-wrap items-center gap-2"><h4 className="font-medium">{f.category}</h4><span className="font-mono text-[11px] text-[#9197A7]">EST. {f.score}/100 · {f.evidence.toUpperCase()} · {f.bucket.toUpperCase()}</span></div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#C9CDD8]"><span className="text-[#A78BFA]">Opportunity:</span> {f.opportunity}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#9197A7]">{f.solution}</p>
              <p className="mt-1 text-sm text-[#9197A7]"><span className="text-[#67E8F9]">Verify:</span> {f.verify}</p>
            </div>
          ))}
        </div>
        <h3 className="mt-8 font-display text-lg">Roadmap summary</h3>
        <ul className="mt-2 space-y-1.5 text-sm text-[#C9CDD8]">
          {PHASES.map((p) => { const t = inv.tasks.filter((x) => x.phase === p.n); return <li key={p.n}><span className="font-mono text-xs text-[#A78BFA]">PHASE 0{p.n}</span> {p.name} — {t.length} task{t.length === 1 ? '' : 's'} ({t.filter((x) => x.status === 'Completed').length} complete)</li>; })}
        </ul>
        <h3 className="mt-8 font-display text-lg">Overall assessment</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#9197A7]">VOID does not claim this system is finished or deficient. It maps the distance between the current implementation and its credible next version, labels evidence versus hypothesis, and proposes the cheapest next experiment for each gap.</p>
      </article>
    </div>
  );

  /* ---------- page bodies ---------- */
  const home = (
    <div>
      <section className="grid-bg relative overflow-hidden">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-[#A78BFA]/12 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#67E8F9]/10 blur-[110px]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-16 md:px-8 lg:grid-cols-2 lg:pt-24">
          <div className="rise">
            <Label color="text-[#A78BFA]">◉ Engineering Intelligence Platform</Label>
            <h1 className="mt-5 font-display text-5xl font-700 leading-[1.02] tracking-tight md:text-7xl" style={{ fontWeight: 700 }}>
              Every System<br />Has a <span className="bg-gradient-to-r from-[#A78BFA] to-[#67E8F9] bg-clip-text text-transparent">Better</span><br />Version.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#9197A7]">Investigate what exists. Discover what is missing. Engineer what comes next. VOID examines any project across eight engineering dimensions and turns gaps into a prioritised roadmap.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => setView('analyze')} className="flex items-center gap-2 rounded-xl bg-[#A78BFA] px-6 py-3.5 font-semibold text-[#08090D] transition hover:bg-[#C4B5FD] hover:shadow-[0_0_32px_rgba(167,139,250,.35)]"><ScanSearch size={18} /> Analyze a Project</button>
              <button onClick={() => setView('explore')} className="flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 font-medium transition hover:border-[#67E8F9]/60 hover:text-[#67E8F9]"><Compass size={18} /> Explore Engineering Gaps</button>
            </div>
            <div className="mt-10 flex gap-8 font-mono text-center">
              {[['08', 'Dimensions'], ['04', 'Roadmap phases'], ['03', 'Evidence levels'], ['100%', 'Works offline']].map(([n, l]) => (
                <div key={l}><p className="font-display text-xl">{n}</p><p className="mt-0.5 text-[10px] tracking-[0.15em] text-[#9197A7]">{l.toUpperCase()}</p></div>
              ))}
            </div>
          </div>
          <HeroGeometry />
        </div>
        <div className="relative overflow-hidden border-y border-white/[0.07] bg-black/30 py-3">
          <div className="animate-marquee flex w-max gap-10 whitespace-nowrap font-mono text-xs tracking-[0.2em] text-[#9197A7]">
            {[...Array(2)].map((_, k) => (
              <span key={k} className="flex gap-10">{['WHAT IS MISSING?', 'WHAT ASSUMPTIONS LIMIT IT?', 'WHAT HAPPENS AT 10× SCALE?', 'CAN IT USE FEWER RESOURCES?', 'WHAT WOULD DISTINGUISH EXCEPTIONAL?', 'WHAT FAILS FIRST?'].map((q) => <span key={q}>{q} <span className="text-[#A78BFA]">✦</span></span>)}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <Label color="text-[#A78BFA]">The philosophy</Label>
        <h2 className="mt-3 max-w-2xl font-display text-3xl md:text-4xl" style={{ fontWeight: 600 }}>Never assume an impressive system is a finished system.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            { icon: <ScanSearch />, t: 'Investigate', d: 'Submit any project — a simulator, an app, a robot, a circuit — and VOID surveys it across eight dimensions, from performance to innovation potential.' },
            { icon: <MapIcon />, t: 'Visualise the gap', d: 'The Gap Map places your current system opposite its potential self. The void between them is not criticism — it is a work list.' },
            { icon: <Rocket />, t: 'Engineer next', d: 'Every gap becomes a phased, verifiable task: objective, approach, prerequisites, and how you will know it worked.' },
          ].map((c) => (
            <div key={c.t} className="group rounded-2xl border border-white/10 bg-[#101219] p-6 transition hover:border-[#A78BFA]/40 hover:bg-[#171A24]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#A78BFA]/12 text-[#A78BFA] transition group-hover:shadow-[0_0_20px_rgba(167,139,250,.4)]" style={{ background: 'rgba(167,139,250,.12)' }}>{c.icon}</span>
              <h3 className="mt-4 font-display text-lg">{c.t}</h3><p className="mt-2 text-sm leading-relaxed text-[#9197A7]">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid-fine border-y border-white/[0.07] bg-[#0B0C11]">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8">
          <Label color="text-[#67E8F9]">Sample investigations</Label>
          <h2 className="mt-3 font-display text-3xl">Real projects. Real gaps. <span className="text-[#9197A7]">Open one and cross its void.</span></h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {SAMPLES.map((s) => {
              const inv = store.investigations.find((i) => i.sample === s.id);
              return (
                <button key={s.id} onClick={() => inv && openInvestigation(inv.id)} className="group rounded-2xl border border-white/10 bg-[#101219] p-6 text-left transition hover:-translate-y-1 hover:border-[#A78BFA]/45">
                  <Label>{s.input.domains.join(' · ')}</Label>
                  <h3 className="mt-2 font-display text-xl group-hover:text-[#C4B5FD]">{s.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9197A7]">{s.blurb}</p>
                  {inv && <p className="mt-4 font-mono text-[11px] text-[#67E8F9]">{inv.findings.length} DIMENSIONS ANALYSED →</p>}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <Label color="text-[#A78BFA]">Eight dimensions</Label>
        <h2 className="mt-3 font-display text-3xl">One honest question per dimension</h2>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { i: <Target size={18} />, t: 'Functional Completeness', q: 'Does it solve the whole problem — or only the demo part?' },
            { i: <Gauge size={18} />, t: 'Performance', q: 'Where does the time and memory actually go?' },
            { i: <Layers size={18} />, t: 'Architecture', q: 'Can the next feature land without a rewrite?' },
            { i: <Sparkles size={18} />, t: 'User Experience', q: 'Who is locked out by this interface?' },
            { i: <ShieldCheck size={18} />, t: 'Reliability', q: 'What happens when (not if) things fail?' },
            { i: <BrainCircuit size={18} />, t: 'Security & Privacy', q: 'What must be protected, and from whom?' },
            { i: <Lightbulb size={18} />, t: 'Innovation', q: 'What would make it fundamentally more interesting?' },
            { i: <FlaskConical size={18} />, t: 'Engineering Depth', q: 'Which simplifications are hiding in plain sight?' },
          ].map((c) => (
            <div key={c.t} className="rounded-2xl border border-white/[0.08] bg-[#101219] p-5 transition hover:border-white/25">
              <span className="text-[#67E8F9]">{c.i}</span><h3 className="mt-3 text-sm font-semibold">{c.t}</h3><p className="mt-1.5 text-[13px] leading-relaxed text-[#9197A7]">{c.q}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center rounded-3xl border border-[#A78BFA]/25 bg-gradient-to-br from-[#171A24] to-[#08090D] px-6 py-14 text-center">
          <Orbit size={28} className="text-[#A78BFA]" />
          <h2 className="mt-4 max-w-xl font-display text-3xl" style={{ fontWeight: 600 }}>“Why does it work this way? What happens under different conditions? How could I engineer something better?”</h2>
          <p className="mt-3 font-mono text-[11px] tracking-[0.2em] text-[#9197A7]">— ALWAYS ASK. THAT’S THE HABIT VOID BUILDS.</p>
          <button onClick={() => setView('analyze')} className="mt-7 flex items-center gap-2 rounded-xl bg-[#A78BFA] px-6 py-3 font-semibold text-[#08090D] transition hover:bg-[#C4B5FD]">Initiate your first investigation <ArrowRight size={16} /></button>
        </div>
      </section>
    </div>
  );

  const analyzePage = (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <Label color="text-[#A78BFA]">Project Intelligence</Label>
      <h1 className="mt-3 font-display text-4xl" style={{ fontWeight: 600 }}>Submit a project for investigation</h1>
      <p className="mt-2 max-w-2xl text-[#9197A7]">Describe what exists — honestly, including what you know is missing. VOID is intelligent about evidence: what you state is “known”, what’s merely absent is flagged “unverified”.</p>
      <div className="mt-8 flex flex-wrap gap-2">
        <span className="py-1.5 font-mono text-[11px] tracking-widest text-[#9197A7]">TRY A SAMPLE →</span>
        {SAMPLES.map((s) => <Chip key={s.id} onClick={() => setForm({ ...s.input })}>{s.label}</Chip>)}
      </div>
      <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-5 rounded-2xl border border-white/10 bg-[#101219] p-6">
          {field('Project name *', 'name', <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. 5G OFDM Simulator" className={inputCls} />)}
          {field('Project description *', 'description', <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} placeholder="What does it do, for whom, and how? A few honest sentences beat a paragraph of adjectives." className={`${inputCls} resize-none`} />, `${form.description.trim().length}/40 MIN`)}
          <div>
            <Label>Engineering domains — select all that apply</Label>
            <div className="mt-2 flex flex-wrap gap-2">{DOMAINS.map((d) => <Chip key={d} active={form.domains.includes(d)} onClick={() => toggleDomain(d)}>{d}</Chip>)}</div>
          </div>
          {field('Existing functionality *', 'features', <textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} rows={3} placeholder={'One feature per line, e.g.\nQPSK modulation\nBER vs SNR plot'} className={`${inputCls} resize-none`} />)}
          <div className="grid gap-5 sm:grid-cols-2">
            {field('Technology stack', 'stack', <input value={form.stack} onChange={(e) => setForm({ ...form, stack: e.target.value })} placeholder="Python, NumPy, ESP32, React…" className={inputCls} />)}
            {field('GitHub repository URL (optional)', 'github', <input value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} placeholder="https://github.com/you/project" className={inputCls} />, 'LINK ONLY — no code is fetched yet')}
          </div>
          {field('Project objectives', 'objectives', <textarea value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} rows={2} placeholder="What should this system ultimately achieve?" className={`${inputCls} resize-none`} />)}
          {field('Known limitations', 'limitations', <textarea value={form.limitations} onChange={(e) => setForm({ ...form, limitations: e.target.value })} rows={2} placeholder="Be specific — stated limitations become “Known” evidence in the report." className={`${inputCls} resize-none`} />)}
          <button type="submit" disabled={scanning} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A78BFA] py-3.5 font-semibold text-[#08090D] transition hover:bg-[#C4B5FD] disabled:opacity-50">
            <ScanSearch size={18} /> {scanning ? 'Investigation running…' : 'Initiate Investigation'}
          </button>
        </div>
        <aside className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-[#101219] p-6">
            <Label color="text-[#67E8F9]">What VOID will examine</Label>
            <ul className="mt-3 space-y-2.5 text-sm text-[#C9CDD8]">
              {['Functional completeness', 'Performance & optimisation', 'Architecture & scalability', 'UX & accessibility', 'Reliability & resilience', 'Security & privacy', 'Innovation potential', 'Engineering depth'].map((x) => (
                <li key={x} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-[#67E8F9]" />{x}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#101219] p-6">
            <Label>Honest intelligence, by design</Label>
            <p className="mt-2 text-sm leading-relaxed text-[#9197A7]">No API key required — the deterministic engine in this build analyses your description and domain patterns. It never claims to have inspected code it hasn’t seen.</p>
          </div>
          {scanning && (
            <div className="rounded-2xl border border-[#A78BFA]/40 bg-[#101219] p-6">
              <Label color="text-[#A78BFA]">Investigation in progress</Label>
              <ul className="mt-3 space-y-2 text-sm">
                {['Surveying stated capabilities', 'Cross-checking claimed limitations', 'Scanning domain patterns', 'Scoring eight dimensions', 'Prioritising opportunities', 'Drafting phased roadmap'].map((s, i) => (
                  <li key={s} className={i < scanStep ? 'text-emerald-300' : i === scanStep ? 'text-[#F0F1F5]' : 'text-[#5b6274]'}>{i < scanStep ? '✓' : i === scanStep ? '◉' : '○'} {s}</li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </form>
    </div>
  );

  const explorePage = (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <Label color="text-[#67E8F9]">Engineering Domains Explorer</Label>
      <h1 className="mt-3 font-display text-4xl" style={{ fontWeight: 600 }}>Every field has a void.</h1>
      <p className="mt-2 max-w-2xl text-[#9197A7]">Known limitations and the investigations they invite — pick a domain, then bring your own project to the analyser.</p>
      <div className="relative mt-7 max-w-xl">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9197A7]" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search domains, limitations, investigations…" className={`${inputCls} pl-10`} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip active={filter === 'All'} onClick={() => setFilter('All')}>All domains</Chip>
        {EXPLORE.map((d) => <Chip key={d.name} active={filter === d.name} onClick={() => setFilter(filter === d.name ? 'All' : d.name)}>{d.name}</Chip>)}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {EXPLORE.filter((d) => (filter === 'All' || d.name === filter) && `${d.name} ${d.limitation} ${d.investigations.join(' ')}`.toLowerCase().includes(search.toLowerCase())).map((d) => {
          const open = openExplore === d.name;
          return (
            <article key={d.name} className="rounded-2xl border border-white/10 bg-[#101219] p-6 transition hover:border-white/25">
              <button className="w-full text-left" onClick={() => setOpenExplore(open ? null : d.name)}>
                <div className="flex items-center justify-between gap-3"><h3 className="font-display text-lg">{d.name}</h3><ChevronDown size={17} className={`text-[#9197A7] transition-transform ${open ? 'rotate-180' : ''}`} /></div>
                <p className="mt-2 text-sm leading-relaxed text-[#C9CDD8]"><span className="text-[#FB7185]">Limitation:</span> {d.limitation}</p>
              </button>
              {open && (
                <div className="mt-4 border-t border-white/[0.07] pt-4">
                  <Label color="text-[#A78BFA]">Possible investigations</Label>
                  <div className="mt-2 flex flex-wrap gap-2">{d.investigations.map((x) => <span key={x} className="rounded-full bg-white/[0.05] px-3 py-1 text-xs text-[#C9CDD8]">{x}</span>)}</div>
                  <p className="mt-3 text-sm italic text-[#9197A7]">“{d.principle}”</p>
                  <button onClick={() => { setForm({ ...EMPTY, domains: [d.name] }); setView('analyze'); }} className="mt-4 flex items-center gap-2 text-sm font-medium text-[#67E8F9] transition hover:text-[#A5F3FC]">Investigate a {d.name} project <ArrowRight size={15} /></button>
                </div>
              )}
            </article>
          );
        })}
        {!EXPLORE.some((d) => (filter === 'All' || d.name === filter) && `${d.name} ${d.limitation} ${d.investigations.join(' ')}`.toLowerCase().includes(search.toLowerCase())) && (
          <p className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-[#9197A7] md:col-span-2">No domain matches “{search}”. Try “reliability”, “power”, or clear the filter.</p>
        )}
      </div>
    </div>
  );

  const reportsPage = (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <Label color="text-[#A78BFA]">VOID Intelligence Reports</Label>
      <h1 className="mt-3 font-display text-4xl" style={{ fontWeight: 600 }}>Past investigations</h1>
      <p className="mt-2 text-[#9197A7]">Stored locally on this device. Export any report as Markdown, or print it to PDF.</p>
      {store.investigations.length ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {store.investigations.map((inv) => {
            const done = inv.tasks.filter((t) => t.status === 'Completed').length;
            const avg = Math.round(inv.findings.reduce((a, f) => a + f.score, 0) / inv.findings.length);
            return (
              <article key={inv.id} className="flex flex-col rounded-2xl border border-white/10 bg-[#101219] p-5 transition hover:border-[#A78BFA]/40">
                <div className="flex items-start justify-between gap-2">
                  <Label>{inv.sample ? 'Sample investigation' : 'Your investigation'}</Label>
                  <button onClick={() => { updateStore((s) => ({ ...s, investigations: s.investigations.filter((x) => x.id !== inv.id), activeId: s.activeId === inv.id ? null : s.activeId })); setToast('Investigation deleted.'); }} className="text-[#5b6274] transition hover:text-[#FB7185]" aria-label="Delete investigation"><Trash2 size={15} /></button>
                </div>
                <h3 className="mt-2 font-display text-lg leading-tight">{inv.input.name}</h3>
                <p className="mt-1 font-mono text-[11px] text-[#9197A7]">{new Date(inv.createdAt).toLocaleDateString()} · AVG EST. {avg}/100 · ROADMAP {done}/{inv.tasks.length}</p>
                <p className="mt-2 line-clamp-2 text-sm text-[#9197A7]">{inv.input.description}</p>
                <div className="mt-4 flex flex-wrap gap-2 pt-1 mt-auto">
                  <button onClick={() => openInvestigation(inv.id, 'report')} className="flex items-center gap-1.5 rounded-lg bg-[#A78BFA] px-3 py-2 text-xs font-semibold text-[#08090D] transition hover:bg-[#C4B5FD]"><FileText size={13} /> Open report</button>
                  <button onClick={() => exportMd(inv)} className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs transition hover:border-white/40"><Download size={13} /> Markdown</button>
                  <button onClick={() => openInvestigation(inv.id, 'roadmap')} className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs transition hover:border-white/40"><ListChecks size={13} /> Roadmap</button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-white/15 p-14 text-center">
          <Orbit size={30} className="mx-auto text-[#5b6274]" />
          <p className="mt-3 font-display text-lg">No investigations yet</p>
          <p className="mt-1 text-sm text-[#9197A7]">Your first void is waiting to be crossed.</p>
          <button onClick={() => setView('analyze')} className="mt-5 rounded-xl bg-[#A78BFA] px-5 py-2.5 text-sm font-semibold text-[#08090D]">Analyze a Project</button>
        </div>
      )}
      {store.notebook.length > 0 && (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#101219] p-6">
          <Label color="text-[#67E8F9]">Engineer’s Notebook — {store.notebook.length} entr{store.notebook.length === 1 ? 'y' : 'ies'}</Label>
          <div className="mt-3 grid gap-3 md:grid-cols-2">{store.notebook.slice(0, 4).map((n) => <p key={n.id} className="rounded-xl bg-black/25 p-3 text-sm text-[#C9CDD8]">“{n.title}”</p>)}</div>
        </div>
      )}
    </div>
  );

  const investigationPage = active ? (
    <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <Label color="text-[#A78BFA]">Investigation · {active.input.domains.join(' · ') || 'General Engineering'}</Label>
          <h1 className="mt-2 font-display text-3xl md:text-4xl" style={{ fontWeight: 600 }}>{active.input.name}</h1>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#9197A7]">{active.input.description}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportMd(active)} className="flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-sm transition hover:border-white/40"><Download size={15} /> Markdown</button>
          <button onClick={() => { setTab('report'); }} className="flex items-center gap-2 rounded-lg border border-white/15 px-3.5 py-2 text-sm transition hover:border-white/40"><Printer size={15} /> Report</button>
        </div>
      </div>
      <div className="no-print mt-6 flex gap-1 overflow-x-auto border-b border-white/10 pb-px">
        {([['overview', 'Overview', <ScanSearch key="i" size={14} />], ['gapmap', 'Gap Map', <MapIcon key="i" size={14} />], ['roadmap', 'Roadmap', <ListChecks key="i" size={14} />], ['thought', 'Thought Lab', <Lightbulb key="i" size={14} />], ['report', 'Report', <FileText key="i" size={14} />]] as [Tab, string, React.ReactNode][]).map(([t, label, icon]) => (
          <button key={t} onClick={() => setTab(t)} className={`flex shrink-0 items-center gap-1.5 rounded-t-lg px-4 py-2.5 text-sm transition ${tab === t ? 'bg-[#A78BFA]/12 text-[#C4B5FD] shadow-[inset_0_-2px_0_#A78BFA]' : 'text-[#9197A7] hover:text-white'}`} style={tab === t ? { background: 'rgba(167,139,250,.12)' } : undefined}>{icon}{label}</button>
        ))}
      </div>
      <div className="pt-7">
        {tab === 'overview' && renderOverview(active)}
        {tab === 'gapmap' && renderGapMap(active)}
        {tab === 'roadmap' && renderRoadmap(active)}
        {tab === 'thought' && renderThought(active)}
        {tab === 'report' && renderReport(active)}
      </div>
    </div>
  ) : (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="font-display text-2xl">No investigation selected</p>
      <button onClick={() => setView('analyze')} className="mt-5 rounded-xl bg-[#A78BFA] px-5 py-2.5 font-semibold text-[#08090D]">Analyze a Project</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08090D] text-[#F0F1F5]">
      <div ref={topRef} />
      <header className="no-print sticky top-0 z-40 border-b border-white/[0.07] bg-[#08090D]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 md:px-8">
          <button onClick={() => setView('home')} className="flex items-center gap-2.5">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#A78BFA]/60"><span className="h-2 w-2 rounded-full bg-[#67E8F9]" /></span>
            <span className="font-display text-lg tracking-[0.22em]" style={{ fontWeight: 700 }}>VOID</span>
            <span className="hidden font-mono text-[10px] tracking-widest text-[#9197A7] lg:block">EVERY SYSTEM HAS<br />A BETTER VERSION</span>
          </button>
          <nav className="hidden items-center gap-1 md:flex">
            {navBtn('home', 'Home')}
            {navBtn('analyze', 'Analyze', <ScanSearch size={14} />)}
            {active && navBtn('investigation', 'Investigation', <MapIcon size={14} />)}
            {navBtn('explore', 'Explore', <Compass size={14} />)}
            {navBtn('reports', 'Reports', <FileText size={14} />)}
            <button onClick={() => setView('analyze')} className="ml-2 flex items-center gap-1.5 rounded-lg bg-[#A78BFA] px-4 py-2 text-sm font-semibold text-[#08090D] transition hover:bg-[#C4B5FD]">New Investigation</button>
          </nav>
          <button className="rounded-lg border border-white/15 p-2 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">{menuOpen ? <X size={18} /> : <span className="block px-1 font-mono text-xs">MENU</span>}</button>
        </div>
        {menuOpen && (
          <nav className="flex flex-col gap-1 border-t border-white/[0.07] px-5 py-3 md:hidden">
            {navBtn('home', 'Home')}{navBtn('analyze', 'Analyze')}{active && navBtn('investigation', 'Investigation')}{navBtn('explore', 'Explore')}{navBtn('reports', 'Reports')}
          </nav>
        )}
      </header>

      <main>
        {view === 'home' && home}
        {view === 'analyze' && analyzePage}
        {view === 'investigation' && investigationPage}
        {view === 'explore' && explorePage}
        {view === 'reports' && reportsPage}
      </main>

      <footer className="no-print border-t border-white/[0.07] bg-black/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 md:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#A78BFA]/60"><span className="h-1.5 w-1.5 rounded-full bg-[#67E8F9]" /></span>
            <span className="font-display tracking-[0.22em]">VOID</span>
            <span className="font-mono text-[10px] text-[#5b6274]">DISCOVER WHAT’S MISSING. ENGINEER WHAT’S POSSIBLE.</span>
          </div>
          <p className="font-mono text-[11px] text-[#5b6274]">DATA STAYS ON THIS DEVICE · NO API KEY NEEDED · <a className="text-[#9197A7] underline-offset-2 hover:underline" href="https://github.com/Science-wizard/VOID" target="_blank" rel="noreferrer">GITHUB</a></p>
        </div>
      </footer>

      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#67E8F9]/40 bg-[#101219] px-4 py-3 text-sm shadow-2xl"><Check size={16} className="text-[#67E8F9]" />{toast}</div>
      )}
    </div>
  );
}
