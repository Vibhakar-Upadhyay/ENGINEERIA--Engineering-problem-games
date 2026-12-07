import type { ChallengeMeta } from '@/types/challenge';

export const ELECTRICAL_MATH_CHALLENGES: ChallengeMeta[] = [
  {
    id: 'infinite-resistor-grid',
    number: 31,
    slug: 'infinite-resistor-grid',
    title: 'Infinite Resistor Grid',
    domain: 'electrical-math',
    difficulty: 'Expert',
    estimatedMinutes: 10,
    shortSummary: 'Compute exact nodal voltages and equivalent resistance across finite square resistor grids approximating the R/2 infinite limit.',
    problemStatement:
      'Every edge of a square grid is a resistor of value R. Measure the equivalent resistance R_eq between two adjacent center nodes on finite N×N grids solved exactly with Kirchhoff’s Current Law (KCL) nodal analysis, and watch R_eq converge toward the famous infinite-grid limit R/2.',
    learningObjectives: [
      'Formulate the discrete Laplacian conductance matrix G·V = I.',
      'Observe current spreading across parallel paths as grid size increases.',
      'Understand why finite grids give higher R_eq than the infinite R/2 asymptote.',
    ],
    conceptTags: ['Kirchhoff Laws', 'Nodal Analysis', 'Green Function', 'Asymptotic Convergence'],
    instructions: [
      'Adjust Grid Size N (from 2×2 up to 11×11) and base Resistance R.',
      'Click any two nodes to inject +1A / -1A test current (or select "Adjacent Center Nodes").',
      'Inspect node voltages, branch currents, and compare finite R_eq against the infinite-grid limit R/2.',
    ],
    assumptions: [
      'Ideal linear ohmic resistors; exact Gaussian elimination nodal solver on finite N×N grid.',
    ],
    limitations: [
      'Explicitly computes finite N×N approximations (up to 11×11); true infinite-grid R/2 requires Fourier/superposition integration over an unbounded lattice.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'In an infinite 2D square grid of 1 Ω resistors, what is the exact equivalent resistance between two adjacent nodes?',
      options: [
        { id: '1', label: '1.0 Ω' },
        { id: '0.5', label: '0.5 Ω (R/2)' },
        { id: '0.25', label: '0.25 Ω (R/4)' },
        { id: '0', label: '0 Ω' },
      ],
      recommendedOptionId: '0.5',
      explanation:
        'By superposition of +I injected at node A (flowing 1/4 out each of 4 edges) and -I extracted at adjacent node B (flowing 1/4 in each of 4 edges), total current on the shared edge AB is I/4 + I/4 = I/2, giving V_AB = (I/2)·R ⇒ R_eq = R/2!',
    },
    hints: {
      conceptual:
        'The shared resistor carries direct current, while all outer grid paths act in parallel with it.',
      direction:
        'Test Adjacent Center Nodes across 3×3, 5×5, 7×7, and 11×11 grids to observe convergence toward 0.50 R.',
      specific:
        'Set Grid Size to at least 7×7, select Adjacent Center Nodes, and solve KCL nodal voltages to verify R_eq approaching R/2.',
      fullExplanation:
        'Superposition proof: Inject +I at A (symmetry gives I/4 on AB). Extract -I at B (symmetry gives I/4 on AB in same direction). Combined edge current = I/2 ⇒ V_AB = I·R/2 ⇒ R_eq = R/2.',
    },
    deepExplanation: {
      coreConcept: 'Kirchhoff Nodal Analysis & Lattice Superposition',
      mathematicalOrPhysicalBasis:
        'Finite N×N grids obey L·V = I where L is the graph Laplacian. As N → ∞, R_adjacent → R/2, and R_diagonal → 2R/π.',
      realWorldEngineering:
        'Power distribution mesh impedance, semiconductor substrate parasitic extraction, and finite-difference Poisson solvers.',
      commonMisconception:
        'Assuming adding infinitely many resistors drives R_eq to zero (false: local series resistance around the probe node bounds R_eq from below).',
    },
  },
  {
    id: 'seven-bridges-konigsberg',
    number: 32,
    slug: 'seven-bridges-konigsberg',
    title: 'Seven Bridges of Königsberg',
    domain: 'electrical-math',
    difficulty: 'Foundational',
    estimatedMinutes: 6,
    shortSummary: 'Attempt Euler’s classic walk across Königsberg’s 7 bridges and verify the odd-degree impossibility theorem.',
    problemStatement:
      'Explore the historic Pregel river map of Königsberg with 4 landmasses (North, South, Kneiphof Island, East) connected by 7 bridges. Try to walk a continuous path crossing every bridge ONCE AND ONLY ONCE — then inspect vertex degrees and experiment in Custom Bridge Editor mode.',
    learningObjectives: [
      'Compute vertex degrees in a multigraph.',
      'Apply Euler’s Theorem: an Eulerian path exists iff 0 or 2 vertices have odd degree.',
      'Prove impossibility for the original 4-odd-vertex map (degrees 3, 3, 3, 5).',
    ],
    conceptTags: ['Graph Theory', 'Eulerian Path', 'Vertex Degree', 'Topology'],
    instructions: [
      'Click a starting landmass, then click adjacent bridges to walk across them without repeating any bridge.',
      'Check each landmass’s live degree badge (3, 3, 3, 5 in the classic layout).',
      'Prove why the classic 7-bridge walk gets stuck at 6 bridges, or toggle Custom Mode to add/remove 1 bridge and complete a valid Eulerian path!',
    ],
    assumptions: [
      'Bridges may not be swum or crossed partially.',
    ],
    limitations: [
      'Classic 7-bridge topology has NO valid solution; completion accepts either proving the dead-end after exploring + verifying degrees, or solving a modified Eulerian graph.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'In the classic 7-bridge Königsberg graph (vertex degrees 5, 3, 3, 3), is there ANY continuous walk crossing every bridge exactly once?',
      options: [
        { id: 'yes-circuit', label: 'Yes, starting and ending at the central island' },
        { id: 'yes-path', label: 'Yes, starting on North bank and ending on East bank' },
        { id: 'no', label: 'No — impossible because 4 vertices have odd degree (only ≤ 2 odd vertices are allowed)' },
        { id: 'depends', label: 'Yes, if you start on the bridge itself' },
      ],
      recommendedOptionId: 'no',
      explanation:
        'Every intermediate vertex entered and exited uses 2 edges (even degree). Only Start and End may have odd degree, so at most 2 odd-degree vertices can exist. Königsberg has 4!',
    },
    hints: {
      conceptual:
        'Count how many bridges touch each landmass: North=3, South=3, East=3, Central Island=5.',
      direction:
        'Each time you pass THROUGH a landmass, you use 1 arrival bridge and 1 departure bridge (2 bridges).',
      specific:
        'Walk as far as possible on the classic map (you will always get trapped with 1 uncrossed bridge left), then inspect the 4 odd-degree markers or test adding 1 bridge in Custom Mode.',
      fullExplanation:
        'Euler (1736) founded graph theory by showing an Eulerian trail requires 0 or 2 odd-degree vertices. With degrees (5,3,3,3), 4 odd nodes make an Euler trail mathematically impossible.',
    },
    deepExplanation: {
      coreConcept: 'Eulerian Trails & Topological Graph Invariants',
      mathematicalOrPhysicalBasis:
        'By the handshaking lemma Σ deg(v) = 2|E|, odd-degree vertices always come in pairs. An open trail permits 2 odd endpoints; a closed circuit requires 0 odd vertices.',
      realWorldEngineering:
        'PCB trace routing, DNA fragment assembly (De Bruijn graphs), snowplow/postal route optimization (Chinese Postman Problem).',
      commonMisconception:
        'Spending hours trying different starting nodes when the degree parity theorem rules out all 4 starting points immediately.',
    },
  },
  {
    id: 'two-capacitor-paradox',
    number: 33,
    slug: 'two-capacitor-paradox',
    title: 'Two-Capacitor Paradox',
    domain: 'electrical-math',
    difficulty: 'Advanced',
    estimatedMinutes: 8,
    shortSummary: 'Close a switch between two capacitors to track charge conservation, "missing" half-energy, Joule heating, and RLC radiation.',
    problemStatement:
      'Capacitor C₁ charged to V₀ is connected in parallel via a switch to an uncharged identical capacitor C₂. Charge Q = C₁V₀ is conserved, settling at V_f = V₀/2 — yet total electrostatic energy drops by HALF! Experiment with loop resistance R and parasitic inductance L to see exactly where that missing energy goes.',
    learningObjectives: [
      'Calculate charge conservation Q_total and final equilibrium voltage V_f = C₁V₀/(C₁+C₂).',
      'Prove E_loss = ½·(C₁C₂/(C₁+C₂))·V₀² is independent of small nonzero resistance R.',
      'Explain why ideal R=0, L=0 is physically ill-posed (infinite current impulse) and how real R (heat) and L (EM radiation/ringing) account for 100% of energy.',
    ],
    conceptTags: ['Capacitors', 'Energy Conservation', 'RC Transients', 'Parasitic Inductance'],
    instructions: [
      'Configure C₁, C₂, initial voltage V₀, loop resistance R (from 0.01 Ω to 100 Ω), and parasitic inductance L.',
      'Close the switch to simulate the transient current I(t), capacitor voltages V₁(t), V₂(t), and dissipated energy.',
      'Verify that E_initial = E_final_caps + E_heat + E_radiated (never disappearing into thin air!).',
    ],
    assumptions: [
      'Lumped-element RLC transient solver; ideal R=0, L=0 cannot occur in physical conductors.',
      'When R is negligible but L > 0, energy oscillates and radiates electromagnetically rather than remaining static.',
    ],
    limitations: [
      'Lumped RLC circuit approximation with qualitative radiative damping factor for very low R.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'When identical charged C₁ (at V₀) connects to uncharged C₂ through a small wire resistance R, where does the "missing" 50% electrostatic energy go?',
      options: [
        { id: 'vanishes', label: 'It disappears because ideal capacitors do not conserve energy' },
        { id: 'heat-rad', label: 'It dissipates as Joule heat (∫I²R dt) and/or electromagnetic radiation — independent of how small R is!' },
        { id: 'doubled', label: 'It stays stored in the switch contacts' },
        { id: 'zero-loss', label: 'Zero energy is lost if R < 1 Ω' },
      ],
      recommendedOptionId: 'heat-rad',
      explanation:
        'As R shrinks, peak current I₀ = V₀/R grows proportionally while duration τ = R·C_eq shrinks, so ∫I²R dt = ½·C_eq·V₀² remains CONSTANT regardless of R! If R→0, wire inductance L causes high-frequency EM ringing/radiation.',
    },
    hints: {
      conceptual:
        'Charge is conserved (Q₁ + Q₂ = const), NOT voltage-squared! Check ∫ I(t)² R dt.',
      direction:
        'Close the switch with R = 10 Ω first, then try R = 0.1 Ω and watch peak current spike while Total Heat Lost stays identical.',
      specific:
        'Run both a resistive case (e.g. R = 10 Ω) and a low-resistance inductive transient case (R = 0.05 Ω, L > 0) to verify energy balance.',
      fullExplanation:
        'E_init = ½C₁V₀². Final V_f = C₁V₀/(C₁+C₂) gives E_final = ½(C₁+C₂)V_f². Difference ΔE = ½(C₁C₂/(C₁+C₂))V₀² is dissipated in R (or radiated/oscillating via L).',
    },
    deepExplanation: {
      coreConcept: 'Charge Conservation & R-Independent Transient Dissipation',
      mathematicalOrPhysicalBasis:
        'For series RC loop, I(t) = (V₀/R)·e^(-t/(R·C_series)). Integrating P(t) = I²R from 0 to ∞ yields (V₀²/R)·(R·C_series/2) = ½·C_series·V₀², cancelling R completely.',
      realWorldEngineering:
        'Switched-capacitor power converters (why flying-cap converters suffer switching loss without inductors), hot-swap inrush current limiters, and ESD protection.',
      commonMisconception:
        'Setting R = 0 and L = 0 in ideal circuit equations and concluding physics violates energy conservation.',
    },
  },
  {
    id: 'missing-dollar-riddle',
    number: 34,
    slug: 'missing-dollar-riddle',
    title: 'Missing Dollar Riddle',
    domain: 'electrical-math',
    difficulty: 'Foundational',
    estimatedMinutes: 5,
    shortSummary: 'Audit a misleading hotel-bill ledger to expose the sign error and double-counting behind the "missing dollar".',
    problemStatement:
      'Three guests pay $10 each ($30 total) for a room. The manager discounts it to $25 and sends $5 back via the bellboy, who pockets $2 and refunds $1 to each guest. Now each guest paid $9 (3×$9 = $27) plus the bellboy’s $2 = $29. Where did the $1 go? Audit the double-entry ledger and locate the faulty arithmetic.',
    learningObjectives: [
      'Enforce double-entry conservation of money (Assets = Liabilities / Outflows = Inflows).',
      'Spot sign errors where an expense (+$27) is added to a theft (+$2) instead of subtracted.',
      'Test generalized bill/refund/tip parameters to verify exact accounting balance.',
    ],
    conceptTags: ['Double-Entry Accounting', 'Algebraic Invariants', 'Sign Error', 'Audit'],
    instructions: [
      'Inspect the initial $30 payment, $5 manager discount, and bellboy split.',
      'Audit each line of the misleading narrative ("3×9 + 2 = 29") vs the true double-entry balance sheet.',
      'Identify the erroneous equation step and test custom bill/tip amounts in Custom Mode.',
    ],
    assumptions: [
      'Closed cash conservation system among Guests, Hotel, and Bellboy.',
    ],
    limitations: [
      'Deterministic arithmetic ledger.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'Why does "$27 paid + $2 kept by bellboy = $29" leave $1 seemingly missing from $30?',
      options: [
        { id: 'tax', label: 'Hidden rounding error from dividing 25 by 3' },
        { id: 'sign', label: 'The $2 is ALREADY inside the $27 net paid ($25 hotel + $2 bellboy = $27); adding $2 again double-counts it instead of adding the $3 refunded!' },
        { id: 'fee', label: 'The bellboy kept $3 instead of $2' },
        { id: 'magic', label: 'Cash is not conserved across discounts' },
      ],
      recommendedOptionId: 'sign',
      explanation:
        'True equation: Net guest outflow ($27) = Hotel ($25) + Bellboy ($2). Adding Bellboy’s $2 to Guest outflow ($27 + $2) mixes opposite sides of the ledger! Correct total: $27 + $3 refunded = $30.',
    },
    hints: {
      conceptual:
        'Follow where every single dollar physically sits at the end: Hotel register, Bellboy pocket, Guests’ pockets.',
      direction:
        'Check both sides of the accounting identity: Total Cash In = $30; Final Locations = $25 (Hotel) + $2 (Bellboy) + $3 (Guests).',
      specific:
        'Select the faulty line in the Accounting Auditor ("Net Paid $27 + Bellboy $2") and re-balance it using "+ $3 Refunded" or "- $2 Bellboy = $25 Hotel".',
      fullExplanation:
        'In general, if 3 guests pay P, hotel keeps H, bellboy takes B, and refund is R = P - H - B: Guests’ net spend is (P - R) = H + B. Adding B again gives H + 2B, which has no relation to P!',
    },
    deepExplanation: {
      coreConcept: 'Conservation Laws & Double-Entry Ledger Sign Discipline',
      mathematicalOrPhysicalBasis:
        'Net Outflow = ∑ Inflows ⇒ (30 - 3) = 25 + 2. Adding +2 to the left-hand side breaks equality unless +2 is also added to the right.',
      realWorldEngineering:
        'Financial reconciliation systems, checksum verification, and conservation-of-charge/mass debugging in engineering models.',
      commonMisconception:
        'Treating the bellboy’s $2 as separate from the guests’ $27 net payment.',
    },
  },
  {
    id: 'ant-on-rubber-rope',
    number: 35,
    slug: 'ant-on-rubber-rope',
    title: 'Ant on a Rubber Rope',
    domain: 'electrical-math',
    difficulty: 'Advanced',
    estimatedMinutes: 8,
    shortSummary: 'Simulate an ant crawling along an exponentially/linearly stretching rubber band and track its fractional progress.',
    problemStatement:
      'An ant starts at x = 0 on a rubber rope of initial length L₀ = 1 m and crawls toward the far end at constant local speed v. Meanwhile, the rope stretches uniformly at constant rate c (e.g. +10 m/s!). Even when the rope stretches much faster than the ant walks, does the ant EVER reach the end?',
    learningObjectives: [
      'Track dimensionless fractional position θ(t) = x(t)/L(t) rather than absolute distance.',
      'Integrate dθ/dt = v / (L₀ + c·t) to obtain logarithmic convergence θ(t) = (v/c)·ln(1 + ct/L₀).',
      'Explain why stretching carries the already-covered portion forward proportionally.',
    ],
    conceptTags: ['Harmonic Series', 'Differential Equations', 'Proportional Stretching', 'Logarithmic Growth'],
    instructions: [
      'Set initial rope length L₀, stretching speed c, and ant walking speed v (try c = 5× or 10× faster than v!).',
      'Run the simulation and inspect both Absolute Distance (m) and Fractional Progress θ(t) (%).',
      'Verify mathematically when θ(t) reaches 100% (1.0).',
    ],
    assumptions: [
      'Uniform proportional stretching across the entire rope.',
      'Idealized infinitely elastic rope with constant positive walking speed v > 0.',
    ],
    limitations: [
      'Real rubber bands break long before e^(c/v) expansion ratios; for c/v = 10, exact time is L₀/c · (e^10 - 1), so default interactive presets use reachable ratios (e.g., c/v = 2–4) alongside theoretical extrapolation for extreme ratios.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'If the rope is initially 1 m, stretches by +2 m/s, and the ant crawls at only 1 m/s (slower than the stretch!), will the ant reach the far end?',
      options: [
        { id: 'never', label: 'Never — the end recedes faster than the ant can crawl' },
        { id: 'yes', label: 'Yes — every step covers a fraction of the rope that stretches WITH the ant, leading to logarithmic convergence to 100%' },
        { id: 'stuck-half', label: 'It gets stuck asymptotically at 50%' },
        { id: 'only-if-v-gt-c', label: 'Only if v > c' },
      ],
      recommendedOptionId: 'yes',
      explanation:
        'Because the rope stretches uniformly behind AND ahead of the ant, its fractional progress θ(t) satisfies dθ/dt = v / (L₀ + ct), whose integral diverges logarithmically to infinity — always crossing 1.0!',
    },
    hints: {
      conceptual:
        'Look at the PERCENTAGE of the rope behind the ant, not the remaining meters.',
      direction:
        'When the rope doubles in length, the ant’s distance from start also doubles — its percentage progress never goes backward!',
      specific:
        'Run the simulation with Stretch Speed c = 2 m/s and Ant Speed v = 1 m/s (so c > v) and watch θ(t) reach 100% at t = (L₀/c)(e^(c/v) - 1) ≈ 3.19 s.',
      fullExplanation:
        'θ(t) = (v/c)·ln(1 + c·t/L₀). Setting θ(T) = 1 gives finite arrival time T = (L₀/c)·(e^(c/v) - 1) for ANY v > 0 and c > 0!',
    },
    deepExplanation: {
      coreConcept: 'Lagrangian Comoving Coordinates & Logarithmic Divergence',
      mathematicalOrPhysicalBasis:
        'In comoving coordinate θ = x/L(t), dx/dt = v + θ·L̇(t) ⇒ dθ/dt = (dx/dt - θ·L̇)/L = v/(L₀ + ct). Integrating gives θ(t) = (v/c)ln(1 + ct/L₀), analogous to the harmonic series.',
      realWorldEngineering:
        'Directly mirrors photons traversing an expanding FLRW universe (cosmological redshift & Hubble horizon intuition).',
      commonMisconception:
        'Subtracting total end-speed c from ant speed v as if the rope behind the ant were rigid.',
    },
  },
  {
    id: 'wire-fault-100-mile',
    number: 36,
    slug: 'wire-fault-100-mile',
    title: '100-Mile Wire Fault',
    domain: 'electrical-math',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Balance a Varley-loop Wheatstone bridge across a 100-mile cable pair to pinpoint an underground ground fault.',
    problemStatement:
      'Explicitly labelled Varley-loop educational variant: A 100-mile two-wire cable (each wire has known resistance r per mile, looped together at the far end) suffers a single ground fault at an unknown distance x miles from the test station. Balance the adjustable ratio-arm Wheatstone bridge until galvanometer current reads 0 mA, then compute fault distance x.',
    learningObjectives: [
      'Apply Wheatstone bridge balance condition R₁/R₂ = R_a/R_b.',
      'Use a return reference wire to eliminate unknown fault contact resistance R_f from the balance equation.',
      'Convert measured resistance ratio directly into cable fault distance x.',
    ],
    conceptTags: ['Wheatstone Bridge', 'Varley Loop', 'Fault Localization', 'Circuit Balance'],
    instructions: [
      'Adjust the Decade Resistor R_var (or slider) until the Null Galvanometer reads 0.00 mA.',
      'Note that unknown fault contact resistance R_f sits in the battery return path, leaving the bridge balance independent of R_f!',
      'Calculate and submit the fault distance x (0–100 miles).',
    ],
    assumptions: [
      'Explicitly labelled Varley/Murray-loop educational variant using a symmetric 100-mile looped conductor pair of uniform resistance r Ω/mile.',
    ],
    limitations: [
      'Assumes uniform wire gauge/temperature along the 100-mile span and a single clean shunt fault.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'In a Murray/Varley loop bridge where the ground fault resistance R_f sits in the battery/ground return leg, why does varying R_f not corrupt the null balance point?',
      options: [
        { id: 'cancels', label: 'Fault resistance sits outside the four bridge arms in the source leg, so at null (I_galv = 0) it carries zero differential bias' },
        { id: 'zero', label: 'Ground faults always have 0 Ω resistance' },
        { id: 'doubles', label: 'It doubles the bridge voltage' },
        { id: 'infinite', label: 'The galvanometer ignores resistance' },
      ],
      recommendedOptionId: 'cancels',
      explanation:
        'At bridge balance, the potential difference across the galvanometer is zero regardless of source current, making the null ratio completely immune to unpredictable ground-fault resistance R_f!',
    },
    hints: {
      conceptual:
        'Tune the variable resistor until the center galvanometer needle centers at 0.00 mA.',
      direction:
        'At balance: R_A / R_B = R_fault_leg / R_return_loop = x / (200 - x) in Murray mode (or solved directly from R_var in Varley mode).',
      specific:
        'For total loop resistance 2L·r = 200·r, once balanced, compute x from the bridge ratio shown in Concept X-Ray, then submit x.',
      fullExplanation:
        'With equal bridge ratio arms R₁ = R₂, adding balancing resistance R_var on the faulted side makes R_var + r·x = r·(2L - x), giving x = L - R_var / (2r).',
    },
    deepExplanation: {
      coreConcept: 'Null-Balance Wheatstone Varley Loop Localization',
      mathematicalOrPhysicalBasis:
        'Balanced bridge condition: (R₁/R₂) = (R_var + r·x) / (r·(2L - x)). Solving for x isolates distance purely from precision ratio resistors, independent of R_fault and battery voltage.',
      realWorldEngineering:
        'Subsea telecom cable fault finding, underground power distribution testing, and Kelvin 4-wire bridge metrology.',
      commonMisconception:
        'Trying to measure fault distance with a simple ohmmeter, which fails because the fault contact resistance R_f itself can be hundreds of ohms.',
    },
  },
  {
    id: 'birthday-paradox',
    number: 37,
    slug: 'birthday-paradox',
    title: 'Birthday Paradox',
    domain: 'electrical-math',
    difficulty: 'Foundational',
    estimatedMinutes: 6,
    shortSummary: 'Sample random birthdays in rooms of N people and compare empirical collisions with the 50% threshold at N=23.',
    problemStatement:
      'In a room of N randomly chosen people (assuming uniform 365 days/year), how large must N be before there is a >50% probability that at least two people share a birthday? Generate live rooms, highlight collisions, run 1,000-trial batches, and verify the theoretical complement product.',
    learningObjectives: [
      'Compute collision probability via complement P(match) = 1 - ∏_{k=0}^{N-1} (365-k)/365.',
      'See why quadratic pair growth C(N,2) = N(N-1)/2 drives 253 pairs at just N=23.',
      'Relate birthday collisions to cryptographic hash collision bounds (O(2^{n/2})).',
    ],
    conceptTags: ['Combinatorics', 'Probability', 'Hash Collisions', 'Birthday Attack'],
    instructions: [
      'Adjust Room Size N from 2 to 80 and inspect the theoretical probability curve.',
      'Generate individual rooms to see exact shared-birthday collisions highlighted.',
      'Run 500× or 1,000× Monte Carlo trials to compare empirical match rate against theory.',
    ],
    assumptions: [
      '365 equally likely birthdays (ignores Feb 29 leap day and seasonal birth-rate skew).',
    ],
    limitations: [
      'Real human birth calendars are slightly non-uniform, which slightly INCREASES collision probability.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'How many people are needed in a room for the probability of a shared birthday to exceed 50%?',
      options: [
        { id: '183', label: '183 people (half of 365)' },
        { id: '92', label: '92 people' },
        { id: '23', label: '23 people' },
        { id: '50', label: '50 people' },
      ],
      recommendedOptionId: '23',
      explanation:
        'You are comparing ALL pairs, not comparing against YOUR birthday! With N = 23, there are 23×22/2 = 253 distinct pairs, yielding P(collision) = 50.73%.',
    },
    hints: {
      conceptual:
        'Do not count people — count PAIRS of people: N(N-1)/2.',
      direction:
        'Compute the probability that everyone has DISTINCT birthdays: (365/365)×(364/365)×...×((365-N+1)/365).',
      specific:
        'Set N = 23, run 1,000 simulated rooms, and observe empirical collision rate hover right around 50.7%.',
      fullExplanation:
        'At N=23, P(all distinct) ≈ 0.4927, so P(≥1 match) ≈ 50.73%. At N=57, probability exceeds 99%!',
    },
    deepExplanation: {
      coreConcept: 'Quadratic Pairwise Collision Scaling',
      mathematicalOrPhysicalBasis:
        'Using 1 - x ≤ e^(-x), P(distinct) ≈ exp(-N(N-1)/(2·365)), crossing 0.5 near N ≈ √(2·365·ln 2) ≈ 22.5.',
      realWorldEngineering:
        'Motivates the Birthday Attack in cryptography: a 128-bit hash requires only 2^64 (not 2^128) evaluations to find a collision.',
      commonMisconception:
        'Confusing "someone shares MY birthday" (needs 253 people for 50%) with "ANY two people share a birthday" (needs 23).',
    },
  },
  {
    id: 'hilberts-hotel',
    number: 38,
    slug: 'hilberts-hotel',
    title: "Infinite Hotel / Hilbert's Hotel",
    domain: 'electrical-math',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Reassign guests in a full countably infinite hotel to accommodate 1 guest, K guests, or infinitely many buses.',
    problemStatement:
      'David Hilbert’s Grand Hotel has countably infinitely many rooms (1, 2, 3, ...) and EVERY room is currently occupied. Test concrete bijection rules (n → n+1, n → n+k, n → 2n, and prime-power mappings) over a live sliding window of rooms to accommodate new arrivals without evicting anyone.',
    learningObjectives: [
      'Define countable infinity (ℵ₀) via bijections with proper subsets.',
      'Construct explicit room-reassignment functions f(n) for finite and countably infinite arrivals.',
      'Understand why we visualize a representative window rather than pretending to render ∞ physical DOM rooms.',
    ],
    conceptTags: ['Set Theory', 'Countable Infinity', 'Bijections', 'Cardinality'],
    instructions: [
      'Choose an arrival scenario: +1 New Guest, +5 Guests, or +1 Infinite Bus (ℵ₀ guests).',
      'Select or enter the room reassignment rule f(n) (e.g. n+1, n+5, or 2n).',
      'Execute the mapping on the live room-window inspector to verify zero collisions and newly freed rooms.',
    ],
    assumptions: [
      'Countably infinite room index set ℕ = {1, 2, 3, ...}.',
    ],
    limitations: [
      'Renders a scrollable/inspectable prefix window (e.g. rooms 1–30) plus symbolic bijection verification for all n ∈ ℕ.',
    ],
    supportsReverseMode: true,
    prediction: {
      question:
        'All rooms 1, 2, 3, ... are full, and an infinite bus carrying countably infinitely many new guests arrives. What mapping f(n) frees infinitely many rooms?',
      options: [
        { id: 'n+1', label: 'Move guest n to n + 1' },
        { id: '2n', label: 'Move guest n to 2n (freeing all odd-numbered rooms 1, 3, 5, ...)' },
        { id: 'n-1', label: 'Move guest n to n - 1' },
        { id: 'impossible', label: 'Impossible — a full hotel cannot take infinitely many new guests' },
      ],
      recommendedOptionId: '2n',
      explanation:
        'Mapping n → 2n is a bijection from ℕ onto the even numbers, leaving all infinitely many odd rooms {1, 3, 5, ...} vacant for the infinite bus!',
    },
    hints: {
      conceptual:
        'In finite hotels, a subset cannot match the size of the whole set. In infinite sets, it can!',
      direction:
        'For 1 guest use n → n+1; for K guests use n → n+K; for an infinite bus use n → 2n.',
      specific:
        'Solve all three arrival scenarios (+1 guest, +K guests, and Infinite Bus) by selecting the valid bijection and verifying zero room collisions.',
      fullExplanation:
        'For infinitely many infinite buses (bus b, seat s), Cantor’s pairing or prime powers 2^b · 3^s injectively place every guest into a unique room!',
    },
    deepExplanation: {
      coreConcept: 'Dedekind-Infinite Sets & Countable Bijections',
      mathematicalOrPhysicalBasis:
        '|ℕ| = |2ℕ| = |ℕ × ℕ| = ℵ₀. A set is infinite iff it admits a bijection onto a proper subset of itself.',
      realWorldEngineering:
        'Cantor pairing functions in lossless data encoding, infinite-stream interleaving, and computability enumerations.',
      commonMisconception:
        'Treating ∞ as a very large finite integer where n → n+1 would overflow the "last room".',
    },
  },
  {
    id: 'cube-of-resistors',
    number: 39,
    slug: 'cube-of-resistors',
    title: 'Cube of Resistors',
    domain: 'electrical-math',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Select terminal pairs on a 3D wireframe cube of 12 equal resistors to analyze equipotential symmetry and verify R_eq = 5R/6.',
    problemStatement:
      'Twelve identical resistors of value R form the 12 edges of a 3D cube. Select any pair of terminals — Opposite Body-Diagonal Corners, Face-Diagonal Corners, or Adjacent Edge Corners — inspect symmetry-equivalent equipotential node groups, and verify exact KCL nodal equivalent resistance.',
    learningObjectives: [
      'Group equipotential nodes using geometric reflection/rotational symmetry.',
      'Compute R_eq across all three distinct cube terminal configurations (5R/6, 3R/4, 7R/12).',
      'Cross-verify symmetry shortcut against full 8-node KCL matrix solve.',
    ],
    conceptTags: ['3D Symmetry', 'Equipotential Nodes', 'Resistor Networks', 'KCL'],
    instructions: [
      'Rotate/inspect the interactive 3D wireframe resistor cube and set resistor value R (default 1 Ω or 6 Ω).',
      'Test all 3 distinct terminal pairs: Body Diagonal, Face Diagonal, and Adjacent Edge.',
      'Toggle Concept X-Ray to view equipotential node colors, branch current fractions (1/3, 1/6), and exact R_eq.',
    ],
    assumptions: [
      'Twelve identical ideal ohmic resistors R > 0.',
    ],
    limitations: [
      'Uniform-resistor cube (non-uniform resistors break equipotential symmetry, though our KCL solver remains exact!).',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'With 12 identical resistors of value R forming a cube, what is the equivalent resistance between two opposite corners (body diagonal)?',
      options: [
        { id: 'R', label: 'R' },
        { id: '5R/6', label: '5R / 6' },
        { id: 'R/3', label: 'R / 3' },
        { id: '3R/4', label: '3R / 4' },
      ],
      recommendedOptionId: '5R/6',
      explanation:
        'Injecting 1A at corner A splits equally (1/3 A) into 3 edges to 3 equipotential nodes, then splits (1/6 A) across 6 middle edges, then merges (1/3 A) into opposite corner B: R_eq = (1/3 + 1/6 + 1/3)R = 5R/6!',
    },
    hints: {
      conceptual:
        'For opposite corners, nodes at distance 1 from A share the exact same voltage and can be mentally shorted together.',
      direction:
        'Three stages in series: 3 parallel edges (R/3) + 6 parallel middle edges (R/6) + 3 parallel exit edges (R/3).',
      specific:
        'Inspect all three configurations on the 3D cube: Body Diagonal (5R/6), Face Diagonal (3R/4), and Adjacent Edge (7R/12).',
      fullExplanation:
        'Body diagonal = R/3 + R/6 + R/3 = 5R/6. Face diagonal = 3R/4. Adjacent corners = 7R/12. Both symmetry folding and 8×8 KCL nodal solve agree identically.',
    },
    deepExplanation: {
      coreConcept: 'Equipotential Folding & Graph Laplacian Resistance Distance',
      mathematicalOrPhysicalBasis:
        'Equipotential symmetry collapses an 8-node 3D graph into a 4-node linear series ladder (1-3-3-1) with parallel conductances 3/R, 6/R, 3/R.',
      realWorldEngineering:
        '3D IC power-grid resistance estimation, finite-element mesh verification, and bridge sensor symmetry.',
      commonMisconception:
        'Trying to apply naive series/parallel formulas without first identifying equipotential nodes (since the cube is non-planar in standard series-parallel reductions).',
    },
  },
  {
    id: 'four-color-map',
    number: 40,
    slug: 'four-color-map',
    title: 'Four-Color Map Theorem',
    domain: 'electrical-math',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Color planar region maps using at most 4 colors with zero shared-border conflicts while inspecting the dual adjacency graph.',
    problemStatement:
      'Color all regions of a connected planar map using at most 4 colors so that no two regions sharing a border segment receive the same color. Experiment with classic tricky maps (including a 4-clique / 5-wheel), inspect the planar dual graph in Concept X-Ray, and test greedy vs backtracking coloring.',
    learningObjectives: [
      'Translate planar maps into planar dual graphs (regions → vertices, borders → edges).',
      'Recognize why greedy coloring can get stuck needing a 5th color even on 4-colorable maps.',
      'Apply Kempe-chain / backtracking color repair.',
    ],
    conceptTags: ['Planar Graphs', 'Graph Coloring', 'Dual Graph', 'Four-Color Theorem'],
    instructions: [
      'Pick one of the 4 colors from the palette and click regions on the map to color them.',
      'Borders shared by same-colored neighbors flash as conflicts.',
      'Color the entire map conflict-free using ≤ 4 colors (try multiple map layouts!).',
    ],
    assumptions: [
      'Contiguous regions (no disconnected exclaves); touching at a single point/corner is allowed to share a color.',
    ],
    limitations: [
      'Demonstrates the Appel-Haken / Robertson-Sanders-Seymour-Thomas theorem on curated & generated planar maps.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'Why does the greedy algorithm (picking the lowest unused color region by region) sometimes ask for a 5th color on a planar map?',
      options: [
        { id: 'theorem-false', label: 'Because some planar maps actually require 5 colors' },
        { id: 'order', label: 'Because poor early color choices around a cycle trap an uncolored neighbor surrounded by all 4 colors — backtracking fixes it' },
        { id: 'triangles', label: 'Because triangles need 4 colors' },
        { id: 'disconnected', label: 'Only if the map is disconnected' },
      ],
      recommendedOptionId: 'order',
      explanation:
        'Every planar graph IS 4-colorable (Appel-Haken 1976), but naive greedy ordering without recoloring can create an artificial 4-color trap.',
    },
    hints: {
      conceptual:
        'Switch on Concept X-Ray to view the adjacency graph overlay and spot high-degree hub regions.',
      direction:
        'Color the highest-degree central regions first, and reuse colors across non-adjacent regions.',
      specific:
        'If a region becomes blocked by all 4 neighbor colors, recolor one neighbor using a Kempe swap (alternating two colors) or backtrack.',
      fullExplanation:
        'By constructing the dual planar graph G*, map coloring becomes proper graph vertex coloring χ(G*) ≤ 4.',
    },
    deepExplanation: {
      coreConcept: 'Planar Dual Graph Coloring (χ(G) ≤ 4)',
      mathematicalOrPhysicalBasis:
        'Every simple planar graph has a vertex of degree ≤ 5 (from Euler’s formula |E| ≤ 3|V| - 6), enabling induction for 5-coloring easily and computer-assisted reducible configurations for 4-coloring.',
      realWorldEngineering:
        'Compiler register allocation (graph coloring interference graphs), cellular/Wi-Fi frequency channel assignment, and cartography.',
      commonMisconception:
        'Thinking regions meeting at a single corner point cannot share the same color (only shared boundary segments of positive length conflict).',
    },
  },
];
