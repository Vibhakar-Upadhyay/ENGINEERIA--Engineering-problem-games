import type { ChallengeMeta } from '@/types/challenge';

export const LOGIC_SYSTEMS_CHALLENGES: ChallengeMeta[] = [
  {
    id: 'two-egg-drop',
    number: 1,
    slug: 'two-egg-drop',
    title: 'Two-Egg Drop',
    domain: 'logic-systems',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Find the highest safe drop floor in a 100-floor building using at most 2 eggs while minimizing worst-case drops.',
    problemStatement:
      'You are testing structural impact tolerance across a configurable building (default 100 floors) using only 2 identical eggs. If an egg survives a drop from floor k, it can be reused; if it breaks, it is lost forever. Find the exact threshold floor F where any drop at or above F+1 breaks, minimizing the guaranteed worst-case number of drops.',
    learningObjectives: [
      'Formulate a minimax recurrence for bounded failure budgets.',
      'Balance linear fallback risk against step-size reduction.',
      'Derive the triangular number threshold x(x+1)/2 ≥ N.',
    ],
    conceptTags: ['Minimax', 'Dynamic Programming', 'Triangular Numbers', 'Risk Balancing'],
    instructions: [
      'Select a floor on the building schematic and click Drop Egg (or click a floor directly).',
      'Observe whether the egg survives or shatters; if your first egg breaks, you must search linearly from the last known safe floor.',
      'Identify the exact critical floor with minimal drops — aim for ≤ 14 drops on 100 floors.',
    ],
    assumptions: [
      'Every floor has a deterministic binary threshold: survives ≤ F, breaks > F.',
      'Surviving eggs suffer zero cumulative fatigue.',
      'Dropping from floor 0 is trivially safe; threshold F ∈ [0, N].',
    ],
    limitations: [
      'Models discrete deterministic thresholds rather than stochastic material fatigue.',
    ],
    supportsReverseMode: true,
    supportsCustomMode: true,
    prediction: {
      question:
        'For a 100-floor building and 2 eggs, what is the minimum number of drops required to guarantee finding the critical floor in the worst case?',
      options: [
        { id: '7', label: '7 drops (binary search)' },
        { id: '14', label: '14 drops (decreasing step sizes)' },
        { id: '20', label: '20 drops (fixed steps of 10)' },
        { id: '50', label: '50 drops (linear by twos)' },
      ],
      recommendedOptionId: '14',
      explanation:
        'Binary search fails because breaking the first egg at floor 50 forces 49 linear checks (50 total). Decreasing steps by 1 each jump (14, 27, 39, ...) keeps worst-case drops constant at 14 since 14×15/2 = 105 ≥ 100.',
    },
    hints: {
      conceptual:
        'With only 1 egg left after a break, you cannot afford any large jumps — you must check floor by floor.',
      direction:
        'To keep the worst-case total drops constant at D, each safe step with the first egg should decrease by 1.',
      specific:
        'If your budget is D drops, start at floor D, then D+(D-1), then D+(D-1)+(D-2). Solve D(D+1)/2 ≥ 100.',
      fullExplanation:
        'For 100 floors, D = 14 because 14×15/2 = 105 ≥ 100. Drop first at 14, then 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, 100. If egg 1 breaks on jump k, egg 2 checks at most 14-k floors below, totaling ≤ 14 drops.',
    },
    deepExplanation: {
      coreConcept: 'Minimax Dynamic Programming under Asymmetric Resource Loss',
      mathematicalOrPhysicalBasis:
        'Let dp(e, n) be the minimum worst-case drops for e eggs and n floors: dp(e, n) = 1 + min_{1≤k≤n} max(dp(e-1, k-1), dp(e, n-k)). For e = 2, dp(2, n) = ceil((-1 + sqrt(1 + 8n)) / 2).',
      realWorldEngineering:
        'Used in destructive hardware qualification testing, stress-to-failure QA, and bisecting regression ranges when rollback/rebuild budgets are scarce.',
      commonMisconception:
        'Binary search (starting at floor 50) is optimal only when you have O(log N) eggs; with 2 eggs it creates an unbalanced worst case of 50 drops.',
    },
  },
  {
    id: 'three-light-switches',
    number: 2,
    slug: 'three-light-switches',
    title: 'Three Light Switches',
    domain: 'logic-systems',
    difficulty: 'Foundational',
    estimatedMinutes: 5,
    shortSummary: 'Identify which of three external switches controls a hidden incandescent bulb using a single room entry.',
    problemStatement:
      'Three switches outside a closed, opaque room control three fixtures, only one of which is the active incandescent bulb inside (or map three switches to three bulbs/states). You may toggle switches freely while outside, advance simulated time, and enter the room ONLY ONCE to inspect both light emission and thermal residue.',
    learningObjectives: [
      'Exploit orthogonal physical state channels (electromagnetic light vs. thermal energy).',
      'Distinguish transient power from accumulated Joule heating.',
      'Construct a bijective mapping from 3 switches to 3 observable states.',
    ],
    conceptTags: ['Indirect Observation', 'State Encoding', 'Thermodynamics', 'Information Channels'],
    instructions: [
      'Toggle any combination of Switches A, B, and C outside the room.',
      'Use "Wait 5 Minutes" to allow energized filaments to heat up (or cool down if turned off).',
      'Click "Enter Room (One Time Only)" to inspect brightness and bulb temperature, then assign which switch controls the bulb.',
    ],
    assumptions: [
      'The bulb is an incandescent filament that radiates detectable residual heat for several minutes after switch-off.',
      'The door blocks all light and thermal leakage before entry.',
    ],
    limitations: [
      'Modern cool-running LEDs reduce thermal contrast; this classic model assumes an incandescent lamp.',
    ],
    supportsReverseMode: true,
    prediction: {
      question:
        'With only ONE visit into the room, how many distinct switch signatures can you reliably differentiate using a single incandescent bulb?',
      options: [
        { id: '2', label: '2 states (ON vs OFF)' },
        { id: '3', label: '3 states (ON, OFF & Warm, OFF & Cold)' },
        { id: '4', label: '4 states (Bright, Dim, Warm, Cold)' },
        { id: '1', label: '1 state — impossible without peeking twice' },
      ],
      recommendedOptionId: '3',
      explanation:
        'By using time + thermal dissipation alongside optical state, a single binary bulb carries ternary information: Lit, Unlit-but-Warm, and Unlit-and-Cold.',
    },
    hints: {
      conceptual:
        'Light is instantaneous, but heat decays slowly. Think beyond just ON and OFF.',
      direction:
        'Leave one switch ON long enough to warm its bulb, then turn it OFF right before entering while turning a second switch ON.',
      specific:
        'Turn Switch A ON, wait 5 minutes, turn Switch A OFF, turn Switch B ON, leave Switch C OFF, then enter the room.',
      fullExplanation:
        'If the bulb is ON → Switch B. If OFF and WARM → Switch A. If OFF and COLD → Switch C. You encoded 3 possibilities into 2 physical observables (luminosity × temperature).',
    },
    deepExplanation: {
      coreConcept: 'Multi-Channel Side-Information Encoding',
      mathematicalOrPhysicalBasis:
        'An ideal binary lamp gives log2(2) = 1 bit per visit. Coupling thermal relaxation T(t) = T_amb + ΔT·e^(-t/τ) adds a second memory channel, expanding distinguishable outcomes to 3 ≥ log2(3).',
      realWorldEngineering:
        'Embedded diagnostics and side-channel fault localization often rely on thermal imaging, residual charge, or timing signatures when direct probing is blocked.',
      commonMisconception:
        'Assuming an electrical switch system only exposes instantaneous voltage/light state rather than physical state history.',
    },
  },
  {
    id: 'bridge-and-torch',
    number: 3,
    slug: 'bridge-and-torch',
    title: 'Bridge and Torch',
    domain: 'logic-systems',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Cross four engineers over a narrow dark bridge in 17 minutes with one torch and at most two per crossing.',
    problemStatement:
      'Four people need to cross an unstable suspension bridge at night. Their crossing times are 1, 2, 5, and 10 minutes. At most two people may cross together (moving at the slower person’s pace), and the single torch must be carried on every crossing.',
    learningObjectives: [
      'Avoid greedy single-runner trap (19 min vs 17 min).',
      'Pair slow agents together to amortize their bottleneck cost.',
      'Model state-space shortest path over crossing schedules.',
    ],
    conceptTags: ['State-Space Search', 'Bottleneck Amortization', 'Greedy Trap', 'Optimization'],
    instructions: [
      'Select 1 or 2 people on the side holding the torch and click "Cross Bridge".',
      'The crossing takes max(person times) minutes.',
      'Get all 4 people to the East bank in ≤ 17 minutes (for default 1, 2, 5, 10).',
    ],
    assumptions: [
      'The torch cannot be thrown across and cannot illuminate without being carried.',
      'Crossing speed of a pair equals the slower member’s time.',
    ],
    limitations: [
      'Assumes deterministic constant walking speeds with zero handoff delay.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'For times [1, 2, 5, 10], what is the minimum total time to get everyone across?',
      options: [
        { id: '19', label: '19 minutes (always shuttle with the 1-min runner)' },
        { id: '17', label: '17 minutes (pair the two slowest together)' },
        { id: '15', label: '15 minutes' },
        { id: '21', label: '21 minutes' },
      ],
      recommendedOptionId: '17',
      explanation:
        'Using the fastest (1) as ferry costs 10+1+5+1+2 = 19 min. Pairing 5 and 10 together after sending 1 & 2 across hides the 5-minute cost inside the 10-minute trip: 2 + 1 + 10 + 2 + 2 = 17 min.',
    },
    hints: {
      conceptual:
        'If 5 and 10 cross separately, you pay 10 + 5 = 15 minutes just for those two trips.',
      direction:
        'Send the two fastest (1 & 2) across first so one of them is waiting on the far bank to return the torch after 5 & 10 cross together.',
      specific:
        'Step 1: 1 & 2 cross (2m). Step 2: 1 returns (1m). Step 3: 5 & 10 cross (10m). Step 4: 2 returns (2m). Step 5: 1 & 2 cross (2m).',
      fullExplanation:
        'Total = 2 + 1 + 10 + 2 + 2 = 17 minutes. Notice that for arbitrary sorted speeds a ≤ b ≤ c ≤ d, sending (c,d) together beats using (a) as sole ferry whenever 2b < a + c.',
    },
    deepExplanation: {
      coreConcept: 'Amortized Bottleneck Scheduling',
      mathematicalOrPhysicalBasis:
        'In general for 4 sorted times a ≤ b ≤ c ≤ d, strategy 1 (fastest shuttle) takes 2a + b + c + d, while strategy 2 (pair slowest) takes a + 3b + d. Strategy 2 wins iff 2b < a + c.',
      realWorldEngineering:
        'Directly analogous to batching high-latency network/bus transfers and scheduling shared hardware locks.',
      commonMisconception:
        'Assuming the fastest individual must always carry the shared resource back.',
    },
  },
  {
    id: 'twenty-five-horses',
    number: 4,
    slug: 'twenty-five-horses',
    title: '25 Horses',
    domain: 'logic-systems',
    difficulty: 'Intermediate',
    estimatedMinutes: 9,
    shortSummary: 'Find the fastest 3 horses out of 25 using a 5-lane track with no stopwatch in at most 7 races.',
    problemStatement:
      'You have 25 horses with distinct constant speeds and a 5-lane race track without a timer. Each race reveals only the relative finishing order of the 5 horses in that race. Identify the exact 1st, 2nd, and 3rd fastest horses in the fewest races possible.',
    learningObjectives: [
      'Apply transitive dominance graphs to prune impossible candidates.',
      'Separate global champion discovery from runner-up qualification.',
      'Verify the tight lower bound of 7 races.',
    ],
    conceptTags: ['Tournament Selection', 'Partial Orders', 'Transitivity', 'Elimination'],
    instructions: [
      'Select up to 5 horses and click "Run Race" to observe their relative finishing order.',
      'Use the transitive dominance grid or Concept X-Ray to see which horses are eliminated.',
      'Once confident, submit your Top 3 (1st, 2nd, 3rd) in exact order.',
    ],
    assumptions: [
      'Each horse runs at a strictly constant, deterministic speed with no ties.',
      'No cross-race timing information exists.',
    ],
    limitations: [
      'Real racing has stochastic variance; deterministic transitivity is assumed here.',
    ],
    supportsReverseMode: true,
    prediction: {
      question: 'What is the minimum number of 5-horse races needed to guarantee finding the Top 3?',
      options: [
        { id: '6', label: '6 races' },
        { id: '7', label: '7 races' },
        { id: '8', label: '8 races' },
        { id: '10', label: '10 races' },
      ],
      recommendedOptionId: '7',
      explanation:
        '5 initial heats partition the 25 horses, Race 6 pits the 5 heat winners to find #1 overall and eliminate 2 entire heats + lower ranks, leaving exactly 5 contenders for #2 and #3 in Race 7.',
    },
    hints: {
      conceptual:
        'Every horse must race at least once (5 races), and a single race of heat winners reveals the global #1.',
      direction:
        'After Race 6 (the 5 heat winners), label the winner-of-winners A1, followed by B1, C1, D1, E1. Anyone beaten by 3+ faster horses cannot be Top 3.',
      specific:
        'Eliminate D1, E1 and their entire heats. From A’s heat keep A2, A3. From B’s heat keep B1, B2. From C’s heat keep C1. Race {A2, A3, B1, B2, C1} in Race 7!',
      fullExplanation:
        '5 heats + 1 winners race = 6 races identifies #1 (A1). Only 5 horses can still be #2 or #3: A2, A3, B1, B2, C1. Running them together in Race 7 determines #2 and #3.',
    },
    deepExplanation: {
      coreConcept: 'Tournament Tree Selection & Dominance Pruning',
      mathematicalOrPhysicalBasis:
        'Race 6 establishes a partial order A1 > B1 > C1 > D1 > E1. Any horse with ≥ 3 strict predecessors in the Hasse diagram cannot belong to the Top 3, shrinking 25 candidates to {A2, A3, B1, B2, C1}.',
      realWorldEngineering:
        'Used in external tournament merge-sort, multi-way hardware comparators, and top-k selection without scalar keys.',
      commonMisconception:
        'Thinking B1 is automatically #2 overall — A2 (second to A1) could still be faster than B1.',
    },
  },
  {
    id: 'poisoned-wine',
    number: 5,
    slug: 'poisoned-wine',
    title: 'Poisoned Wine',
    domain: 'logic-systems',
    difficulty: 'Advanced',
    estimatedMinutes: 10,
    shortSummary: 'Identify the single poisoned bottle among 1,000 bottles in one parallel round using 10 binary test strips.',
    problemStatement:
      'Exactly 1 of 1,000 wine bottles is poisoned. You have 10 chemical test strips that turn positive if exposed to even a drop of poison, and you have time for only ONE parallel testing round. Design a pooled sampling protocol that uniquely identifies any bottle from 1 to 1,000.',
    learningObjectives: [
      'Encode integers 0–999 into 10-bit binary vectors.',
      'Understand parallel pooled group testing (non-adaptive binary coding).',
      'Decode a 10-bit syndrome back to the exact bottle index.',
    ],
    conceptTags: ['Binary Encoding', 'Group Testing', 'Information Theory', 'Bitmasks'],
    instructions: [
      'Choose a pooling strategy (Binary Bitmask, Custom Rule, or interactive bit-assignment).',
      'Run the parallel test to expose strips 0–9 to their assigned bottle pools.',
      'Read the 10-bit positive/negative readout and decode the exact poisoned bottle ID.',
    ],
    assumptions: [
      'Test strips have infinite sensitivity (any nonzero poison fraction triggers positive) and zero false positives.',
      'All strips are evaluated simultaneously in a single round.',
    ],
    limitations: [
      'Assumes 100% dilution tolerance; real assays have minimum detection thresholds.',
    ],
    supportsReverseMode: true,
    supportsCustomMode: true,
    prediction: {
      question: 'What is the maximum number of bottles 10 binary test strips can distinguish in 1 round?',
      options: [
        { id: '100', label: '100 bottles (10 × 10)' },
        { id: '512', label: '512 bottles (2^9)' },
        { id: '1000', label: '1,000 bottles exactly' },
        { id: '1024', label: '1,024 bottles (2^10)' },
      ],
      recommendedOptionId: '1024',
      explanation:
        'Each strip outputs 1 bit (Positive or Negative). 10 independent bits yield 2^10 = 1,024 distinct outcomes, comfortably covering 1,000 bottles.',
    },
    hints: {
      conceptual:
        'Each strip gives a yes/no answer. Together, 10 strips form a 10-digit binary word.',
      direction:
        'Assign every bottle a unique 10-bit binary ID (0 to 999 or 1 to 1000). Let Strip k test every bottle whose k-th bit is 1.',
      specific:
        'Bottle 42 in binary is 0000101010 (bits 1, 3, 5). If strips 1, 3, and 5 turn positive and all others stay negative, bottle 42 is poisoned.',
      fullExplanation:
        'Index bottles 0..999 (or 1..1000). Drop sample of bottle b onto strip i iff ((b >> i) & 1) === 1. Sum 2^i over positive strips i to decode b directly.',
    },
    deepExplanation: {
      coreConcept: 'Non-Adaptive Binary Group Testing',
      mathematicalOrPhysicalBasis:
        'With d=1 defective item among N items, ceil(log2(N)) parallel binary tests suffice because every element maps bijectively to a unique subset of {0..9} of size ≤ 10.',
      realWorldEngineering:
        'Used in Dorfman/combinatorial PCR screening, Hamming error-correcting syndromes, and bloom-filter hardware lookups.',
      commonMisconception:
        'Thinking a strip can only test one bottle or disjoint groups of 100 bottles (which only narrows down to 100 rather than 1).',
    },
  },
  {
    id: 'twelve-coins',
    number: 6,
    slug: 'twelve-coins',
    title: '12 Coins',
    domain: 'logic-systems',
    difficulty: 'Expert',
    estimatedMinutes: 12,
    shortSummary: 'Identify 1 counterfeit coin among 12 — and whether it is heavier or lighter — in at most 3 balance weighings.',
    problemStatement:
      'You have 12 visually identical coins. Exactly 1 coin is counterfeit and differs in weight from the rest, but you do not know whether it is HEAVIER or LIGHTER. Using a two-pan balance scale at most 3 times, pinpoint both the counterfeit coin and its polarity.',
    learningObjectives: [
      'Apply ternary information bounds (3^3 = 27 outcomes for 24 possibilities).',
      'Balance symmetry across left pan, right pan, and unweighed set.',
      'Execute an adaptive ternary decision tree.',
    ],
    conceptTags: ['Ternary Decision Trees', 'Information Theory', 'Balance Scale', 'Symmetry Breaking'],
    instructions: [
      'Assign coins to the Left Pan or Right Pan (equal counts are recommended for informative tests).',
      'Click "Weigh" to observe Left-Heavy, Right-Heavy, or Balanced.',
      'After at most 3 weighings, select the counterfeit coin and specify Heavier or Lighter.',
    ],
    assumptions: [
      '11 coins have identical weight W; 1 coin has weight W + δ (δ ≠ 0).',
      'The scale accurately compares total pan masses without magnitude readout.',
    ],
    limitations: [
      'With unknown polarity, 12 coins is near the theoretical limit for 3 weighings (24 states ≤ 27 outcomes).',
    ],
    prediction: {
      question:
        'How many coins should you place on each pan in Weighing #1 to preserve a guaranteed 3-weighing solution?',
      options: [
        { id: '6v6', label: '6 vs 6 (split all 12)' },
        { id: '4v4', label: '4 vs 4 (leave 4 aside)' },
        { id: '3v3', label: '3 vs 3 (leave 6 aside)' },
        { id: '5v5', label: '5 vs 5 (leave 2 aside)' },
      ],
      recommendedOptionId: '4v4',
      explanation:
        'There are 24 possibilities (12 coins × 2 polarities). Each branch after Weighing 1 must leave ≤ 3^2 = 9 possibilities. Only 4 vs 4 splits 24 into (8, 8, 8) ≤ 9!',
    },
    hints: {
      conceptual:
        'Each weighing has 3 outcomes (Left, Right, Equal), so 2 remaining weighings can resolve at most 9 states.',
      direction:
        'Weigh 4 vs 4 first. If Equal, the counterfeit is in the 4 unweighed coins (8 states). If Unequal, you have 4 potentially-heavy and 4 potentially-light coins (8 states).',
      specific:
        'If 1–4 vs 5–8 balances, weigh {9,10,11} vs {1,2,3} (known genuine). If 1–4 is heavier than 5–8, try {1,2,5} vs {3,6,9}.',
      fullExplanation:
        '4 vs 4 leaves 8 states in every branch (≤ 9). For the unequal branch (say 1–4 > 5–8), weighing {1,2,5} vs {3,6,9(genuine)} partitions the 8 states into {1H,2H,6L} (3 states), {3H,5L} (2 states), and {4H,7L,8L} (3 states) — each solvable in 1 final weighing!',
    },
    deepExplanation: {
      coreConcept: 'Adaptive Ternary Information Partitioning',
      mathematicalOrPhysicalBasis:
        'Every weighing extracts at most log2(3) ≈ 1.585 bits. Resolving 24 equiprobable hypotheses requires ≥ log3(24) = 2.89 weighings. Partitioning 24 into ≤ 9 per branch is mandatory.',
      realWorldEngineering:
        'Analogous to multi-valued fault tree isolation and balanced ternary coding in testing circuits.',
      commonMisconception:
        'Starting with 6 vs 6 gives 12 possibilities in both unequal branches, exceeding the 3^2 = 9 capacity of the remaining 2 weighings.',
    },
  },
  {
    id: 'burning-ropes',
    number: 7,
    slug: 'burning-ropes',
    title: 'Burning Ropes',
    domain: 'logic-systems',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Measure exactly 45 minutes using two non-uniform ropes that each take 60 minutes to burn end-to-end.',
    problemStatement:
      'You have two ropes and a lighter. Each rope burns completely in exactly 60 minutes, but their density varies arbitrarily along their length — half the rope might burn in 5 minutes and the rest in 55. You may light either or both ends of any rope at any moment. Measure an exact 45-minute interval.',
    learningObjectives: [
      'Reason about invariant total burn time under dual-end ignition.',
      'Avoid false assumptions of uniform linear burn rate.',
      'Chain sequential half-duration events to synthesize 30 + 15 = 45 minutes.',
    ],
    conceptTags: ['Invariants', 'Non-Uniform Media', 'Timing Logic', 'Dual-End Ignition'],
    instructions: [
      'Light the Left End, Right End, or Both Ends of Rope A and Rope B.',
      'Advance the simulation step-by-step or jump to the next burn completion event.',
      'Stop your measurement clock when exactly 45 minutes have elapsed.',
    ],
    assumptions: [
      'Total burn duration of each complete rope from one end is strictly 60 minutes.',
      'Igniting both ends causes two flame fronts to meet at some internal point in exactly 60 / 2 = 30 minutes regardless of local density variation.',
    ],
    limitations: [
      'Models 1D continuous burn rate profiles; ignores wind or flame-to-flame radiative speedup.',
    ],
    prediction: {
      question:
        'If a non-uniform 60-minute rope is lit at BOTH ends simultaneously, when do the flames meet?',
      options: [
        { id: '30', label: 'In exactly 30 minutes (even though they do not meet at the geometric midpoint)' },
        { id: 'unknown', label: 'Impossible to know without knowing the density profile' },
        { id: '15', label: 'In 15 minutes' },
        { id: '45', label: 'In 45 minutes' },
      ],
      recommendedOptionId: '30',
      explanation:
        'Let f(x) be the burn time density (∫₀¹ f(x)dx = 60). With two flames consuming from opposite ends at identical local rates, the combined burn consumption rate is always 2× time-rate, so they meet at t = 30 min!',
    },
    hints: {
      conceptual:
        'You cannot cut a rope in half to get 30 minutes because its burn density is irregular.',
      direction:
        'Lighting both ends of a 60-minute rope cuts its burn time to 30 minutes. You need 30 + 15 = 45 minutes.',
      specific:
        'At t = 0: light BOTH ends of Rope A, and ONE end of Rope B. When Rope A finishes (at t = 30 min), immediately light the OTHER end of Rope B.',
      fullExplanation:
        'At t = 30 min, Rope A burns out and Rope B has 30 minutes of unburned time left. Lighting Rope B’s second end consumes that remaining 30-minute capacity in 30/2 = 15 minutes, reaching t = 45 minutes exactly.',
    },
    deepExplanation: {
      coreConcept: 'Invariant Time-Density Integration',
      mathematicalOrPhysicalBasis:
        'If local burn-time density is ρ(x) ≥ 0 with ∫₀¹ ρ(x) dx = T, two opposing fronts satisfy ∫₀^{x_L(t)} ρ(x) dx = t and ∫_{x_R(t)}^1 ρ(x) dx = t. Meeting means x_L(t) = x_R(t), summing the integrals to 2t = T ⇒ t = T/2.',
      realWorldEngineering:
        'Illustrates how symmetric differential sensing cancels spatially varying material imperfections.',
      commonMisconception:
        'Assuming you can fold or cut a non-uniform rope in half geometrically to get 30 minutes.',
    },
  },
  {
    id: 'monty-hall',
    number: 8,
    slug: 'monty-hall',
    title: 'Monty Hall',
    domain: 'logic-systems',
    difficulty: 'Foundational',
    estimatedMinutes: 6,
    shortSummary: 'Test conditional probability by playing and simulating 1,000+ rounds of the classic 3-door game show.',
    problemStatement:
      'There are 3 closed doors: 1 hides a prize, 2 hide goats. You pick a door. The host—who KNOWS where the prize is and ALWAYS opens an unchosen goat door—opens one remaining door revealing a goat, and offers you the choice to Stay or Switch.',
    learningObjectives: [
      'Contrast unconditional 1/2 intuition against conditional probability 2/3.',
      'Observe why host knowledge (never opening the prize door) breaks symmetry.',
      'Compare empirical Monte Carlo convergence with exact Bayes theorem.',
    ],
    conceptTags: ['Conditional Probability', 'Bayes Theorem', 'Monte Carlo', 'Host Constraint'],
    instructions: [
      'Pick one of the 3 doors to begin a round.',
      'Observe which goat door the host opens (never your door, never the prize door).',
      'Choose Stay or Switch, then run 100× or 1,000× automated trials to inspect empirical win rates.',
    ],
    assumptions: [
      'Prize placement is uniform (1/3 each).',
      'The host always opens an unchosen door containing a goat, choosing uniformly if both unchosen doors have goats.',
    ],
    limitations: [
      'Assumes standard Monty Hall protocol (host is helpful/obligated, not adversarial).',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'After the host reveals a goat behind another door, what is your probability of winning if you SWITCH?',
      options: [
        { id: '50', label: '50% — two doors remain, so it is 50/50' },
        { id: '67', label: '66.7% (2/3) — switching doubles your odds' },
        { id: '33', label: '33.3% (1/3) — same as before' },
        { id: '75', label: '75%' },
      ],
      recommendedOptionId: '67',
      explanation:
        'Your initial choice had 1/3 chance of being right and 2/3 chance that the prize is in the remaining 2 doors. The host filters out the goat in that pair without changing the 2/3 mass.',
    },
    hints: {
      conceptual:
        'The host’s action is NOT random — he avoids the prize door deliberately.',
      direction:
        'Consider what happens whenever your initial pick was a goat (which happens 2/3 of the time).',
      specific:
        'If you initially picked a goat (prob 2/3), the host MUST open the other goat, so switching guarantees the prize!',
      fullExplanation:
        'Switching wins iff your initial choice was wrong (prob 2/3). Staying wins iff your initial choice was right (prob 1/3). Run 1,000 simulated rounds to watch Switch converge to ~66.7%.',
    },
    deepExplanation: {
      coreConcept: 'Bayesian Conditioning on Informed Host Action',
      mathematicalOrPhysicalBasis:
        'By Bayes’ rule, P(Prize=Door2 | Pick=1, HostOpens=3) = P(HostOpens=3 | Prize=2)·(1/3) / [1·(1/3) + (1/2)·(1/3)] = 2/3.',
      realWorldEngineering:
        'Critical in statistical sampling, selection bias detection, and sensor fusion when an observer filters out negative states.',
      commonMisconception:
        'Treating the two remaining doors as symmetric after a non-random elimination event.',
    },
  },
  {
    id: 'water-jug',
    number: 9,
    slug: 'water-jug',
    title: 'Water Jug Measurement',
    domain: 'logic-systems',
    difficulty: 'Foundational',
    estimatedMinutes: 6,
    shortSummary: 'Measure exactly 4 liters using unmarked 3L and 5L jugs via fill, empty, and pour operations.',
    problemStatement:
      'You have two unmarked jugs with capacities 3L and 5L (configurable in Custom Mode) and an unlimited water source. Using only Fill, Empty, and Pour-until-full-or-empty operations, leave exactly 4L in one of the jugs.',
    learningObjectives: [
      'Explore reachable integer states via Bézout’s identity (gcd(a,b) | target).',
      'Compare manual state transitions against shortest-path BFS.',
      'Trace state-space graphs using Concept X-Ray.',
    ],
    conceptTags: ['State-Space BFS', 'Number Theory', 'Bézout Identity', 'Constraints'],
    instructions: [
      'Use Fill, Empty, and Pour buttons on the 3L and 5L jugs.',
      'Reach exactly 4L in either jug (optimal shortest sequence is 6 steps).',
      'Toggle Concept X-Ray to inspect the live BFS shortest-path state graph.',
    ],
    assumptions: [
      'Water cannot be estimated visually (no partial fills except hitting a boundary).',
      'Unlimited water supply and drain.',
    ],
    limitations: [
      'Assumes incompressible liquid with zero spillage.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'What is the minimum number of operations required to measure 4L with 3L and 5L jugs?',
      options: [
        { id: '4', label: '4 operations' },
        { id: '6', label: '6 operations' },
        { id: '8', label: '8 operations' },
        { id: '10', label: '10 operations' },
      ],
      recommendedOptionId: '6',
      explanation:
        'Fill 5L → Pour 5L→3L (2L left) → Empty 3L → Pour 5L→3L (2L in 3L) → Fill 5L → Pour 5L→3L (1L poured, leaving 4L in 5L) = 6 steps.',
    },
    hints: {
      conceptual:
        'Since 5 - 3 = 2 and 3 - 2 = 1, you can construct differences step by step.',
      direction:
        'Start by filling the 5L jug and pouring into the 3L jug to isolate 2L.',
      specific:
        'Move that 2L into the empty 3L jug, refill the 5L jug, and top off the 3L jug (which only takes 1L!).',
      fullExplanation:
        'Optimal 6-step BFS path: (0,0) → (0,5) → (3,2) → (0,2) → (2,0) → (2,5) → (3,4).',
    },
    deepExplanation: {
      coreConcept: 'State-Space Shortest Path & Diophantine Reachability',
      mathematicalOrPhysicalBasis:
        'Target T is reachable with jugs A and B iff 0 ≤ T ≤ max(A,B) and gcd(A,B) divides T (Bézout’s identity: a·x + b·y = T). BFS guarantees minimum steps.',
      realWorldEngineering:
        'Models finite-state protocol verification, batch chemical mixing without flow meters, and register transfer scheduling.',
      commonMisconception:
        'Assuming you can only measure sums/differences directly in 2 steps without intermediate state storage.',
    },
  },
  {
    id: 'fox-goose-beans',
    number: 10,
    slug: 'fox-goose-beans',
    title: 'Fox, Goose and Bag of Beans',
    domain: 'logic-systems',
    difficulty: 'Foundational',
    estimatedMinutes: 5,
    shortSummary: 'Transport a fox, a goose, and a bag of beans across a river without leaving incompatible pairs unattended.',
    problemStatement:
      'A farmer must ferry a fox, a goose, and a bag of beans across a river. The boat holds only the farmer and at most one item. If left unattended on either bank, the fox will eat the goose, and the goose will eat the beans.',
    learningObjectives: [
      'Navigate state-transition invariants under mutual-exclusion constraints.',
      'Discover why bringing an item BACK across the river is required.',
      'Visualize the bipartite valid-state graph.',
    ],
    conceptTags: ['Constraint Satisfaction', 'State Transitions', 'Graph Traversal', 'Invariants'],
    instructions: [
      'Select an item (or cross empty) to load onto the boat with the farmer and click "Row Across".',
      'Invalid moves that leave Fox+Goose or Goose+Beans unattended are flagged and blocked (or recorded in replay if attempted).',
      'Get all four (Farmer, Fox, Goose, Beans) safely to the East bank in 7 crossings.',
    ],
    assumptions: [
      'The fox will not eat the beans.',
      'Predation only occurs when the farmer is on the opposite bank.',
    ],
    limitations: [
      'Discrete turn-based state transition model.',
    ],
    prediction: {
      question: 'Why must the farmer bring one passenger BACK from the destination bank halfway through?',
      options: [
        { id: 'weight', label: 'To balance boat weight' },
        { id: 'separate', label: 'Because leaving the goose with either the fox or the beans violates the safety invariant' },
        { id: 'speed', label: 'To row faster' },
        { id: 'unnecessary', label: 'You actually never need to bring anything back' },
      ],
      recommendedOptionId: 'separate',
      explanation:
        'The goose conflicts with both the fox and the beans. After crossing with the second item, the farmer must bring the goose back so the incompatible pair never stays alone.',
    },
    hints: {
      conceptual:
        'Only one item can safely be left alone with another: Fox + Beans.',
      direction:
        'Take the Goose across first, because Fox + Beans are harmless together.',
      specific:
        'Take Goose → return empty → take Fox (or Beans) → bring Goose BACK → take Beans (or Fox) → return empty → take Goose.',
      fullExplanation:
        '7-crossing solution: 1) Goose→, 2) ←Empty, 3) Fox→, 4) ←Goose, 5) Beans→, 6) ←Empty, 7) Goose→.',
    },
    deepExplanation: {
      coreConcept: 'Constrained State-Space Graph Traversal',
      mathematicalOrPhysicalBasis:
        'Out of 2^4 = 16 possible bank configurations, 6 violate safety invariants (leaving 10 valid states). The shortest path from (W,W,W,W) to (E,E,E,E) in this 10-node graph has length 7.',
      realWorldEngineering:
        'Models chemical hazard isolation during logistics, mutually exclusive resource locking, and robotic task planning.',
      commonMisconception:
        'Refusing to undo partial progress (returning the goose), which traps the state space in a dead end.',
    },
  },
];
