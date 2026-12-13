export const DOMAINS = [
  'Electronics & Communication',
  'Software Engineering',
  'Artificial Intelligence',
  'Machine Learning',
  'Robotics',
  'Embedded Systems',
  'Computer Architecture',
  'Telecommunications',
  'Mechanical Engineering',
  'Electrical Engineering',
  'Civil Engineering',
  'Cybersecurity',
  'Data Science',
  'General Engineering',
] as const;

export type Evidence = 'Known' | 'Inferred' | 'Unverified';
export type Bucket = 'Quick Wins' | 'Strategic Improvements' | 'Advanced Opportunities';
export type TaskStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface ProjectInput {
  name: string;
  description: string;
  domains: string[];
  features: string;
  stack: string;
  objectives: string;
  limitations: string;
  github: string;
}

export interface Finding {
  id: string;
  category: string;
  score: number; // completeness estimate 0-100 (not a measurement)
  evidence: Evidence;
  current: string;
  missing: string[];
  limitations: string[];
  opportunity: string;
  solution: string;
  impactText: string;
  why: string;
  principle: string;
  verify: string;
  impact: number;
  feasibility: number;
  complexity: number;
  value: number;
  bucket: Bucket;
  domainTag: string;
}

export interface RoadmapTask {
  id: string;
  findingId: string;
  phase: number;
  title: string;
  objective: string;
  approach: string;
  prereq: string;
  expected: string;
  verify: string;
  difficulty: string;
  status: TaskStatus;
}

export interface Investigation {
  id: string;
  input: ProjectInput;
  findings: Finding[];
  tasks: RoadmapTask[];
  questions: string[];
  createdAt: string;
  sample?: string;
}

export interface NotebookEntry {
  id: string;
  title: string;
  body: string;
  tag: string;
  createdAt: string;
}

interface DomainPack {
  keywords: string[];
  missing: string[];
  opportunity: string;
  solution: string;
  principle: string;
  verify: string;
  innovation: string;
  question: string;
}

const PACKS: DomainPack[] = [
  {
    keywords: ['telecom', 'ofdm', '5g', 'qpsk', 'qam', 'ber', 'snr', 'channel'],
    missing: ['16-QAM / 64-QAM and adaptive modulation selection', 'Rayleigh / Rician multipath fading channels', 'Carrier frequency offset & timing synchronization', 'Constellation diagrams and BER-vs-SNR comparison curves'],
    opportunity: 'Move from an ideal-channel illustration to a realistic link-level simulator: adaptive modulation, fading channels, and synchronization impairments.',
    solution: 'Add a channel-model layer (AWGN → Rayleigh/Rician), CFO + timing-offset estimation, and a modulation abstraction so QPSK/16-QAM/64-QAM share one code path. Plot constellation + BER curves per scheme.',
    principle: 'Spectral efficiency trades against required Eb/N0: higher-order QAM needs proportionally higher SNR for the same BER.',
    verify: 'BER curves should match theoretical QPSK/16-QAM bounds in AWGN within ~0.5 dB, then degrade predictably under fading.',
    innovation: 'Closed-loop adaptive modulation driven by estimated channel SNR — the simulator chooses the scheme, not the user.',
    question: 'At what SNR does 16-QAM actually beat QPSK in throughput once fading margin is included — and does your current model even expose that crossover?',
  },
  {
    keywords: ['machine learning', 'artificial intelligence', ' ai', 'ml', 'neural', 'model', 'llm', 'gpt'],
    missing: ['Held-out evaluation set & baseline comparison', 'Explainability / error analysis on failures', 'Drift, calibration and hallucination checks', 'Versioned datasets and reproducible training runs'],
    opportunity: 'Turn a working model demo into a trustworthy system: measured evaluation, failure taxonomy, and calibration.',
    solution: 'Freeze a test set, report confidence intervals (not just point accuracy), add per-slice error analysis, and log dataset/model versions for every run.',
    principle: 'A model that cannot say “I don’t know” will be confidently wrong exactly where it matters most.',
    verify: 'Re-run evaluation on a blind slice; performance should hold within the reported confidence interval.',
    innovation: 'Uncertainty-aware outputs: abstain or escalate when confidence is low instead of emitting a fluent wrong answer.',
    question: 'Where does the model fail most confidently — and would your current evaluation even notice?',
  },
  {
    keywords: ['embedded', 'microcontroller', 'arduino', 'esp32', 'raspberry', 'iot', 'firmware', 'sensor'],
    missing: ['Power budget & sleep-mode strategy', 'Watchdog / brown-out recovery', 'Real-time scheduling analysis (worst-case latency)', 'On-device logging for field failures'],
    opportunity: 'Design for the constraints that define embedded work: energy per event, memory headroom, and deterministic timing.',
    solution: 'Profile current draw per state, add interrupt-latency budgets, enable watchdog recovery, and stream diagnostics over the existing link.',
    principle: 'Average current is a vanity metric; worst-case energy per wake cycle decides battery life.',
    verify: 'Measure sleep/active current with a shunt; validate wake-to-response latency across temperature extremes.',
    innovation: 'TinyML / on-device inference so raw sensor data never leaves the device — less radio energy, more privacy.',
    question: 'What consumes the most energy per useful event — sensing, computing, or transmitting — and have you measured it?',
  },
  {
    keywords: ['robot', 'robotics', ' autonomous', 'drone', 'ros'],
    missing: ['Closed-loop control tuning & stability margins', 'Sensor fusion (e.g. Kalman) instead of raw readings', 'Failure-safe stop / obstacle fallback behaviour', 'Repeatable simulation + hardware-in-the-loop tests'],
    opportunity: 'Replace open-loop scripts with a sense-estimate-act loop that degrades gracefully instead of failing suddenly.',
    solution: 'Add state estimation, bounded velocity/force limits, and a sim-first test harness with randomized scenarios.',
    principle: 'Unmodelled latency turns a stable controller unstable; phase margin, not gain, is usually the scarce resource.',
    verify: 'Step-response and disturbance tests in simulation should match hardware behaviour within a stated tolerance.',
    innovation: 'Digital-twin replay: every field run becomes a reproducible simulation scenario for regression testing.',
    question: 'When (not if) a sensor lies for 200 ms, what does the system do — by design, or by accident?',
  },
  {
    keywords: ['security', 'cyber', 'penetration', 'encryption', 'attack'],
    missing: ['Threat model naming assets & trust boundaries', 'Input validation & least-privilege checks', 'Dependency vulnerability scanning in CI', 'Audit logging of sensitive operations'],
    opportunity: 'Make security claims auditable: a one-page threat model plus automated checks beats any assertion.',
    solution: 'Enumerate assets/adversaries, add validation at every trust boundary, and scan dependencies on each change.',
    principle: 'Security is a property of boundaries; wherever data crosses one unvalidated, assumptions leak.',
    verify: 'Re-run the scanner and a boundary fuzz pass; findings should be zero or explicitly risk-accepted.',
    innovation: 'Continuous verification: treat the threat model as a living test suite, not a document written once.',
    question: 'Which single component, if compromised, compromises everything — and does it know it?',
  },
  {
    keywords: ['website', 'web app', 'web application', 'software', 'app', 'dashboard', 'platform'],
    missing: ['Accessibility pass (keyboard, focus, contrast, ARIA)', 'Empty / loading / error states for every view', 'Automated tests for critical flows', 'Observability: logs, metrics, error reporting'],
    opportunity: 'Close the invisible gaps users hit first: error states, keyboard access, and a regression suite around core flows.',
    solution: 'Audit with keyboard-only navigation, design explicit empty/error states, and add tests for the three flows that must never break.',
    principle: 'Users judge reliability by the worst screen they ever see — usually an unhandled error state.',
    verify: 'Keyboard-only task completion, screen-reader pass, and a green test run on a clean clone.',
    innovation: 'Self-instrumenting UX: surface in-product guidance driven by where users actually hesitate or fail.',
    question: 'What is the ugliest screen in the product — and is it the error screen users see when it matters most?',
  },
];

const GENERIC_QUESTIONS = [
  'What is the biggest assumption this system makes — and what breaks first when it is wrong?',
  'What happens if the input grows tenfold? Where is the first bottleneck, exactly?',
  'Can the same result be achieved with less computational complexity, memory, or energy?',
  'What happens when one component fails mid-operation?',
  'Could this work in a resource-constrained environment? What would you remove first?',
  'What would make this implementation ten times more useful to its real user?',
  'What would an expert engineer immediately question about this architecture?',
  'What did you deliberately simplify — and is that simplification documented anywhere?',
];

function packFor(hay: string, domains: string[]): Omit<DomainPack, 'keywords'> {
  const d = domains.join(' ').toLowerCase();
  // Embedded/robotics checks run before telecom: an embedded comms node
  // should get the power/timing pack, not the channel-modelling one.
  const ordered = [...PACKS].sort((a, b) =>
    (b.keywords.includes('embedded') ? 1 : 0) - (a.keywords.includes('embedded') ? 1 : 0));
  return (
    ordered.find((p) => p.keywords.some((k) => hay.includes(k) || d.includes(k))) ?? {
      missing: ['A documented set of supported use cases and edge cases', 'Benchmarks against a simple baseline', 'Automated verification that core claims hold'],
      opportunity: 'Benchmark against the simplest credible baseline — if the sophisticated version cannot beat it measurably, the complexity is not yet earning its keep.',
      solution: 'Define one measurable claim, build the dumb baseline, and compare on the same inputs before adding features.',
      principle: 'An improvement you cannot measure is an opinion; a baseline turns it into engineering.',
      verify: 'Same-input comparison table with the baseline; the gap (positive or negative) is the finding.',
      innovation: 'Reframe the core limitation as the product: expose the tradeoff itself (speed vs accuracy, cost vs quality) as a user control.',
      question: 'If a beginner rebuilt this in a weekend with naive tools, where would they match you — and what does that reveal?',
    }
  );
}

const has = (hay: string, words: string[]) => words.some((w) => hay.includes(w));
const countHits = (hay: string, words: string[]) => words.filter((w) => hay.includes(w)).length;

function bucketOf(impact: number, feasibility: number, complexity: number, value: number): Bucket {
  if (complexity >= 4 && impact >= 4) return 'Advanced Opportunities';
  if (feasibility >= 4 && complexity <= 2) return 'Quick Wins';
  if (value >= 5 && complexity >= 4) return 'Advanced Opportunities';
  return 'Strategic Improvements';
}

export function analyzeProject(input: ProjectInput, sampleId?: string): Investigation {
  const hay = [input.description, input.features, input.stack, input.objectives, input.limitations, input.domains.join(' ')].join(' ').toLowerCase();
  const pack = packFor(hay, input.domains);
  const featCount = input.features.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).length;
  const userLimitations = input.limitations.split(/[.\n]/).map((s) => s.trim()).filter((s) => s.length > 8);
  const statedLimitation = userLimitations.length > 0 && input.limitations.trim().length > 12;

  const clamp = (n: number) => Math.max(24, Math.min(92, Math.round(n)));

  const findings: Finding[] = [];

  const push = (f: Omit<Finding, 'bucket' | 'domainTag'> & { bucket?: Bucket }) => {
    findings.push({
      ...f,
      bucket: f.bucket ?? bucketOf(f.impact, f.feasibility, f.complexity, f.value),
      domainTag: input.domains[0] ?? 'General Engineering',
    });
  };

  // 1 Functional Completeness
  const funcHits = countHits(hay, ['visual', 'chart', 'dashboard', 'export', 'report', 'config', 'api', 'search', 'filter']);
  push({
    id: 'functional',
    category: 'Functional Completeness',
    score: clamp(48 + featCount * 4 + funcHits * 3),
    evidence: statedLimitation ? 'Known' : 'Inferred',
    current: `Core functionality described: ${input.features.slice(0, 160) || 'not specified in detail'}.`,
    missing: pack.missing.slice(0, 3),
    limitations: statedLimitation ? userLimitations.slice(0, 3) : ['No explicit limitation list was provided — completeness cannot be verified from the description alone.'],
    opportunity: pack.opportunity,
    solution: pack.solution,
    impactText: 'Completes the problem instead of demonstrating part of it — the difference between a demo and a tool.',
    why: 'Partial implementations force users to do the missing steps by hand, which is where errors and abandonment happen.',
    principle: pack.principle,
    verify: pack.verify,
    impact: 5, feasibility: 3, complexity: 3, value: 5,
  });

  // 2 Performance
  const perfKnown = has(hay, ['slow', 'bottleneck', 'memory', 'optimize', 'performance issue', 'lag']);
  push({
    id: 'performance',
    category: 'Performance & Optimization',
    score: clamp(52 + countHits(hay, ['cache', 'efficient', 'optimized', 'parallel', 'fast']) * 6 - (perfKnown ? 12 : 0)),
    evidence: perfKnown ? 'Known' : 'Unverified',
    current: 'No runtime measurements were provided, so current performance cannot be verified from the submission.' ,
    missing: ['A reproducible benchmark (fixed inputs, stated hardware)', 'Profiling data identifying the actual hot path', 'Complexity statement (big-O / energy per operation)'],
    limitations: perfKnown ? ['Performance concerns were stated by the author — treat the bottleneck location as a hypothesis until profiled.'] : ['Without profiling, any claim about bottlenecks would be speculation.'],
    opportunity: 'Profile before optimizing: one measurement pass usually reveals that 80% of cost sits in 20% of the code.',
    solution: 'Add a benchmark harness with fixed workloads, profile, then optimize only the measured hot path (algorithm first, micro-optimizations second).',
    impactText: 'Frees headroom for every future feature; removes the ceiling users hit at 10× scale.',
    why: 'Unmeasured optimization spends effort where it feels productive, not where time is actually spent.',
    principle: 'Amdahl’s Law: speeding up 10% of a program can never yield more than ~11% overall improvement.',
    verify: 'Benchmark before/after on identical inputs; report median + spread, not a single best run.',
    impact: 4, feasibility: 4, complexity: 2, value: 4,
  });

  // 3 Architecture
  const archHits = countHits(hay, ['modular', 'microservice', 'api', 'component', 'layered', 'react', 'module']);
  push({
    id: 'architecture',
    category: 'Architecture & Scalability',
    score: clamp(50 + archHits * 5),
    evidence: 'Unverified',
    current: `Stack stated: ${input.stack || 'not specified'}. Dependency structure cannot be inspected from a description alone.`,
    missing: ['A dependency diagram showing what depends on what', 'A stated scaling axis: users, data, throughput, or device count', 'Extension points for the next two likely features'],
    limitations: ['Architecture efficiency cannot be verified from the current project description. Consider inspecting component dependencies and runtime behaviour.'],
    opportunity: 'Make the next feature cheap: isolate the parts that change often behind small, stable interfaces.',
    solution: 'Draw the dependency graph, cut cycles, and place a seam where the most likely next feature will attach.',
    impactText: 'Every later improvement gets cheaper — or impossible — depending on this decision.',
    why: 'Coupling is invisible until the change you need touches everything.',
    principle: 'Changes concentrate where knowledge is duplicated; interfaces should own knowledge in exactly one place.',
    verify: 'Implement one “future” feature behind the seam and measure how many files it touched.',
    impact: 4, feasibility: 3, complexity: 3, value: 4,
  });

  // 4 UX & Accessibility
  const uxHits = countHits(hay, ['ui', 'ux', 'interface', 'accessible', 'dashboard', 'user']);
  const hasUI = has(hay, ['web', 'app', 'dashboard', 'gui', 'interface', 'ui']);
  push({
    id: 'ux',
    category: 'User Experience & Accessibility',
    score: clamp(46 + uxHits * 4 + (hasUI ? 6 : 0)),
    evidence: has(hay, ['accessib', 'usability issue', 'confusing']) ? 'Known' : 'Inferred',
    current: hasUI ? 'A user-facing interface exists; its accessibility properties were not described.' : 'No user interface described — output usability cannot be assessed.',
    missing: ['Keyboard navigation & visible focus states', 'Explicit empty / loading / error states', 'Mobile / small-screen layout check'],
    limitations: ['Accessibility was not mentioned in the submission — absence is not evidence of absence, but it is unverified.'],
    opportunity: 'Design the unhappy paths first: empty, loading, and error states are where trust is won or lost.',
    solution: 'Audit keyboard-only flow, add designed empty/error states, and check contrast + touch targets on a small screen.',
    impactText: 'Directly decides who can use the system at all — and whether they come back.',
    why: 'Edge states are the product for every user who arrives with no data, a failure, or a disability.',
    principle: 'Progressive disclosure: show the essential action first; depth on demand, never all at once.',
    verify: 'Complete the core task keyboard-only and on a narrow viewport without loss of function.',
    impact: 4, feasibility: 5, complexity: 1, value: 3,
  });

  // 5 Reliability
  const relHits = countHits(hay, ['test', 'error handling', 'retry', 'fallback', 'watchdog', 'recovery', 'exception']);
  push({
    id: 'reliability',
    category: 'Reliability & Resilience',
    score: clamp(44 + relHits * 7),
    evidence: relHits === 0 ? 'Inferred' : 'Known',
    current: relHits ? 'Some resilience mechanisms are mentioned in the submission.' : 'No testing, error-handling, or recovery behaviour was described.',
    missing: ['Tests for the core path and its most likely failure', 'Defined behaviour for invalid / unexpected input', 'Recovery path (retry, fallback, or safe degradation)'],
    limitations: [relHits ? 'Coverage depth is unknown from the description.' : 'Failure behaviour is currently undesigned — in practice, undefined.'],
    opportunity: 'Specify failure behaviour before users discover it for you.',
    solution: 'List the five most likely failures, define the system’s response to each, then test exactly those.',
    impactText: 'Converts silent corruption and crashes into visible, recoverable events.',
    why: 'Systems are judged at their worst moment, not their average one.',
    principle: 'Fail visibly and locally; never silently and globally.',
    verify: 'Fault-injection pass: break each dependency once and confirm the designed response occurs.',
    impact: 5, feasibility: 4, complexity: 2, value: 4,
  });

  // 6 Security
  const secHits = countHits(hay, ['auth', 'encrypt', 'password', 'privacy', 'permission', 'secure', 'token']);
  const touchesData = has(hay, ['user data', 'personal', 'account', 'login', 'upload', 'pay']);
  push({
    id: 'security',
    category: 'Security & Privacy',
    score: clamp(50 + secHits * 6),
    evidence: secHits ? 'Known' : touchesData ? 'Inferred' : 'Unverified',
    current: secHits ? 'Some security mechanisms are mentioned.' : 'No authentication, encryption, or data-protection approach was described.',
    missing: ['Threat model (assets, adversaries, trust boundaries)', 'Input validation at every boundary', 'Dependency vulnerability scanning'],
    limitations: [touchesData ? 'The submission implies user data is handled, but protection mechanisms are unverified.' : 'Security posture cannot be verified from the description; no claim is made either way.'],
    opportunity: 'Write the one-page threat model: assets first, mechanisms second.',
    solution: 'Name what must be protected and from whom, validate at boundaries, scan dependencies, and log sensitive operations.',
    impactText: 'Prevents the class of failure that ends projects overnight.',
    why: 'Retrofitted security is several times more expensive than designed-in security.',
    principle: 'Least privilege: every component gets exactly the access its function requires — no more.',
    verify: 'Boundary fuzzing + dependency scan; findings zero or explicitly risk-accepted in writing.',
    impact: 5, feasibility: 3, complexity: 3, value: 4,
  });

  // 7 Innovation
  push({
    id: 'innovation',
    category: 'Innovation Potential',
    score: clamp(42 + input.domains.length * 3),
    evidence: 'Unverified',
    current: 'The current version solves the stated problem at its current scope.',
    missing: [pack.innovation],
    limitations: ['Differentiation versus simpler alternatives is not yet demonstrated.'],
    opportunity: pack.opportunity,
    solution: pack.solution,
    impactText: 'The gap between “impressive” and “exceptional” — usually one well-chosen capability, not ten features.',
    why: 'Most projects compete on the same axis; a new axis (trust, speed, autonomy) changes the contest entirely.',
    principle: 'Innovation is often a constraint removed, not a feature added.',
    verify: 'Show the new capability beating the current version on a task users actually perform.',
    impact: 5, feasibility: 2, complexity: 5, value: 5,
  });

  // 8 Engineering Depth
  push({
    id: 'depth',
    category: 'Engineering Depth',
    score: clamp(48 + countHits(hay, ['simulation', 'model', 'theory', 'equation', 'standard', 'benchmark']) * 4),
    evidence: statedLimitation ? 'Known' : 'Unverified',
    current: `Stated objective: ${input.objectives.slice(0, 150) || 'not specified'}.`,
    missing: ['Documented assumptions and where each simplifies reality', 'Edge-case test set named explicitly', 'Reproduction instructions (inputs, versions, seeds)'],
    limitations: statedLimitation ? userLimitations.slice(0, 2) : ['Assumptions are not documented in the submission, so fidelity to the real-world problem cannot be judged yet.'],
    opportunity: 'Publish the assumptions register: every simplification, why it was made, and when it breaks.',
    solution: pack.solution,
    impactText: 'Turns a result into knowledge someone else can build on — the difference between a project and engineering.',
    why: 'Undocumented simplifications become invisible cliffs for the next person (often future you).',
    principle: pack.principle,
    verify: pack.verify,
    impact: 4, feasibility: 4, complexity: 2, value: 5,
  });

  // Roadmap
  const phaseTitle: Record<number, string> = { 1: 'Foundation', 2: 'Optimization', 3: 'Expansion', 4: 'Excellence' };
  void phaseTitle;
  const tasks: RoadmapTask[] = findings.map((f) => {
    let phase: number;
    if (f.id === 'innovation') phase = f.bucket === 'Advanced Opportunities' ? 4 : 3;
    else if (f.bucket === 'Quick Wins' && ['functional', 'reliability', 'security', 'ux'].includes(f.id)) phase = 1;
    else if (['performance', 'architecture'].includes(f.id)) phase = 2;
    else if (f.bucket === 'Advanced Opportunities') phase = 4;
    else if (f.bucket === 'Quick Wins') phase = 1;
    else phase = 3;
    return {
      id: `task-${f.id}`,
      findingId: f.id,
      phase,
      title: f.opportunity.length > 92 ? f.opportunity.slice(0, 89) + '…' : f.opportunity,
      objective: f.impactText,
      approach: f.solution,
      prereq: phase === 1 ? 'None — start here.' : `Phase 0${phase - 1} tasks for related findings should be underway.`,
      expected: f.verify,
      verify: f.verify,
      difficulty: ['—', 'Introductory', 'Moderate', 'Substantial', 'Advanced', 'Research-grade'][f.complexity],
      status: 'Not Started' as TaskStatus,
    };
  });
  if (!tasks.some((t) => t.phase === 4)) {
    const cand = tasks.find((t) => t.findingId === 'innovation') ?? tasks[0];
    cand.phase = 4;
  }
  if (!tasks.some((t) => t.phase === 1)) tasks.find((t) => t.findingId === 'reliability')!.phase = 1;

  const questions = [pack.question, ...GENERIC_QUESTIONS.slice(0, 7)];

  return {
    id: `inv-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    input,
    findings,
    tasks,
    questions,
    createdAt: new Date().toISOString(),
    ...(sampleId ? { sample: sampleId } : {}),
  };
}

export const PHASES = [
  { n: 1, name: 'Foundation', desc: 'Address fundamental weaknesses. Testing, documentation, missing pieces.' },
  { n: 2, name: 'Optimization', desc: 'Efficiency and architecture. Measure first, then improve the hot paths.' },
  { n: 3, name: 'Expansion', desc: 'Meaningful new capabilities and deeper engineering fidelity.' },
  { n: 4, name: 'Excellence', desc: 'Robustness, scalability, benchmarking — production-grade maturity.' },
];

export const SAMPLES: { id: string; label: string; blurb: string; input: ProjectInput }[] = [
  {
    id: 'ofdm',
    label: '5G OFDM Simulator',
    blurb: 'QPSK-only link simulator with AWGN channel and BER plot.',
    input: {
      name: '5G OFDM Simulator',
      description: 'An educational simulator for OFDM transmission using QPSK modulation over an additive white Gaussian noise channel. Users adjust SNR and observe bit error rate.',
      domains: ['Telecommunications', 'Electronics & Communication'],
      features: 'QPSK modulation\nOFDM transmission\nBER vs SNR plot\nSNR slider control',
      stack: 'Python, NumPy, Matplotlib',
      objectives: 'Demonstrate OFDM basics and the effect of SNR on BER for students.',
      limitations: 'Ideal channel only. No fading, no synchronization impairments. Only QPSK is supported.',
      github: '',
    },
  },
  {
    id: 'ai',
    label: 'AI Study Assistant',
    blurb: 'LLM app that summarizes lectures — no evaluation, no guardrails yet.',
    input: {
      name: 'AI Study Assistant',
      description: 'A web application where students upload lecture PDFs and an AI model generates summaries and practice questions. Users have accounts and uploaded files are stored.',
      domains: ['Artificial Intelligence', 'Software Engineering'],
      features: 'PDF upload\nAI summarization\nPractice question generation\nUser accounts',
      stack: 'React, FastAPI, OpenAI API, PostgreSQL',
      objectives: 'Help students revise faster by turning lectures into summaries and quizzes.',
      limitations: 'No accuracy evaluation. Summaries are sometimes wrong and nobody has measured how often. No accessibility pass yet.',
      github: '',
    },
  },
  {
    id: 'embedded',
    label: 'Smart Irrigation Node',
    blurb: 'ESP32 soil-moisture controller — battery life is a mystery.',
    input: {
      name: 'Smart Irrigation Node',
      description: 'An ESP32-based embedded node that reads soil moisture sensors and pumps water on schedule. It reports status over Wi-Fi to a small dashboard.',
      domains: ['Embedded Systems', 'Electronics & Communication'],
      features: 'Soil moisture sensing\nScheduled pumping\nWi-Fi status reporting\nBattery powered',
      stack: 'ESP32, C++, MQTT, small web dashboard',
      objectives: 'Water plants only when soil is dry, to save water and manual effort.',
      limitations: 'Battery dies faster than expected and we do not know why. No sleep modes. No recovery if Wi-Fi drops mid-pump.',
      github: '',
    },
  },
];

export interface ExploreDomain {
  name: string;
  limitation: string;
  investigations: string[];
  principle: string;
}

export const EXPLORE: ExploreDomain[] = [
  { name: 'Artificial Intelligence', limitation: 'Models produce confident but incorrect outputs.', investigations: ['Reliability & calibration', 'Explainability of failures', 'Hallucination reduction', 'Evaluation methodology'], principle: 'Measure trustworthiness before capability.' },
  { name: 'Telecommunications', limitation: 'Performance deteriorates under unfavourable channel conditions.', investigations: ['Adaptive modulation', 'Channel estimation', 'Error correction', 'Synchronization', 'Spectral efficiency'], principle: 'Design for the worst channel you claim to support.' },
  { name: 'Embedded Systems', limitation: 'Resource-constrained devices have limited processing, memory, and energy.', investigations: ['Power optimization', 'Memory management', 'Real-time scheduling', 'Hardware acceleration'], principle: 'Budgets first: energy, memory, time — then features.' },
  { name: 'Software Engineering', limitation: 'Applications become difficult to maintain as complexity grows.', investigations: ['Modular architecture', 'Dependency management', 'Automated testing', 'Observability'], principle: 'Change cost is an architecture metric.' },
  { name: 'Robotics', limitation: 'Systems tuned in simulation fail unpredictably in the real world.', investigations: ['Sim-to-real gap', 'Sensor fusion', 'Safety envelopes', 'Hardware-in-the-loop testing'], principle: 'Unmodelled latency is unmodelled instability.' },
  { name: 'Cybersecurity', limitation: 'Defences are added after deployment instead of designed in.', investigations: ['Threat modelling', 'Boundary validation', 'Dependency scanning', 'Audit logging'], principle: 'Security lives at boundaries.' },
  { name: 'Data Science', limitation: 'Results look precise but rest on leaked or drifting data.', investigations: ['Leakage audits', 'Drift monitoring', 'Reproducible pipelines', 'Uncertainty reporting'], principle: 'A number without uncertainty is a story.' },
  { name: 'Mechanical Engineering', limitation: 'Prototypes work once, under lab conditions.', investigations: ['Tolerance analysis', 'Fatigue & wear modelling', 'Load-case coverage', 'Maintainability design'], principle: 'Edge cases are the operating envelope.' },
];

export function reportMarkdown(inv: Investigation): string {
  const lines: string[] = [
    `# VOID Intelligence Report — ${inv.input.name}`,
    '',
    `Generated ${new Date(inv.createdAt).toLocaleString()} · Domains: ${inv.input.domains.join(', ') || 'General Engineering'}`,
    '',
    '> Scores in this report are structured estimates derived from the submitted description,',
    '> not measurements. Evidence labels distinguish stated facts (Known), inferences',
    '> from absence/presence of description (Inferred), and unverified opportunities.',
    '',
    '## 1. Project Overview',
    inv.input.description,
    '',
    `**Stack:** ${inv.input.stack || 'Not specified'}`,
    `**Objectives:** ${inv.input.objectives || 'Not specified'}`,
    inv.input.github ? `**Repository:** ${inv.input.github}` : '',
    '',
    '## 2. Existing Capabilities',
    inv.input.features,
    '',
    '## 3. Findings by Dimension',
  ];
  for (const f of inv.findings) {
    lines.push(
      '',
      `### ${f.category} — completeness estimate ${f.score}/100 · evidence: ${f.evidence}`,
      `- **Current state:** ${f.current}`,
      `- **Missing:** ${f.missing.join('; ')}`,
      `- **Limitations:** ${f.limitations.join('; ')}`,
      `- **Opportunity:** ${f.opportunity}`,
      `- **Proposed solution:** ${f.solution}`,
      `- **Expected impact:** ${f.impactText}`,
      `- **Priority:** ${f.bucket} (Impact ${f.impact}/5 · Feasibility ${f.feasibility}/5 · Complexity ${f.complexity}/5 · Engineering value ${f.value}/5)`,
    );
  }
  lines.push('', '## 4. Proposed Engineering Roadmap');
  for (const p of PHASES) {
    lines.push('', `### Phase 0${p.n} — ${p.name}`);
    for (const t of inv.tasks.filter((x) => x.phase === p.n)) {
      lines.push(`- [${t.status}] **${t.title}** — ${t.approach} · Verify: ${t.verify} (difficulty: ${t.difficulty})`);
    }
  }
  lines.push('', '## 5. Unanswered Engineering Questions', ...inv.questions.map((q) => `- ${q}`));
  lines.push(
    '',
    '## 6. Overall Assessment',
    'VOID does not claim this system is finished or deficient. It maps the distance between the current implementation and its credible next version, labels what is evidence versus hypothesis, and proposes the cheapest next experiment for each gap.',
  );
  return lines.join('\n');
}
