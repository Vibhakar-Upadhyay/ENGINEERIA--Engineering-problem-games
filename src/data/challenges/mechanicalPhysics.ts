import type { ChallengeMeta } from '@/types/challenge';

export const MECHANICAL_PHYSICS_CHALLENGES: ChallengeMeta[] = [
  {
    id: 'tacoma-narrows',
    number: 21,
    slug: 'tacoma-narrows',
    title: 'Tacoma Narrows Bridge Collapse',
    domain: 'mechanical-physics',
    difficulty: 'Advanced',
    estimatedMinutes: 8,
    shortSummary: 'Tune wind velocity and torsional damping on a simplified deck model to trigger and stabilize aeroelastic flutter.',
    problemStatement:
      'Explore why the 1940 Tacoma Narrows suspension bridge suffered catastrophic torsional oscillations at ~42 mph wind. Adjust wind speed, structural torsional stiffness, and aerodynamic damping in a simplified 2-DOF (heave + torsion) aeroelastic model—and learn why it was self-excited aeroelastic flutter rather than simple forced resonance.',
    learningObjectives: [
      'Distinguish aeroelastic flutter (negative aerodynamic damping) from simple linear resonance.',
      'Observe vertical heave vs. torsional twisting modes.',
      'Test aerodynamic deck fairing / damping stabilization.',
    ],
    conceptTags: ['Aeroelastic Flutter', 'Torsional Instability', 'Negative Damping', 'Structural Dynamics'],
    instructions: [
      'Adjust Wind Speed (mph), Torsional Stiffness, and Structural Damping.',
      'First observe unstable torsional flutter by exceeding the critical flutter wind speed.',
      'Then stabilize the deck (via aerodynamic damping/stiffness tuning) so torsional amplitude decays safely.',
    ],
    assumptions: [
      'Educational 2-DOF lumped-parameter heave/pitch oscillator model.',
      'Simplified nonlinear self-excitation term proportional to wind speed above critical flutter threshold.',
    ],
    limitations: [
      'Explicitly an educational simplified model, NOT a computational fluid dynamics (CFD) or structural certification tool.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'What primary physical mechanism drove the 1940 Tacoma Narrows Bridge collapse?',
      options: [
        { id: 'resonance', label: 'Simple periodic wind gusts matching the bridge’s exact resonant frequency' },
        { id: 'flutter', label: 'Aeroelastic flutter — self-excited torsional oscillation extracting energy from steady wind (effective negative damping)' },
        { id: 'gravity', label: 'Static dead-weight overload' },
        { id: 'thermal', label: 'Thermal cable expansion' },
      ],
      recommendedOptionId: 'flutter',
      explanation:
        'Steady ~42 mph wind did not pulse at 0.2 Hz; instead, vortex shedding coupled with deck rotation created self-excited aeroelastic flutter (negative net damping) where twisting fed more energy from the wind.',
    },
    hints: {
      conceptual:
        'In simple resonance, an external periodic force matches natural frequency. In flutter, the structure’s own motion alters the wind forces to pump energy in.',
      direction:
        'Raise wind speed past the critical flutter threshold to observe diverging torsional angle θ(t), then increase torsional stiffness / damping.',
      specific:
        'Trigger a flutter instability event first (> 12° twist), then tune Stiffness ≥ 1.6 or Damping ≥ 0.35 (or enable Streamlined Fairing) and run smoothly.',
      fullExplanation:
        'Modern suspension bridges prevent Tacoma-style flutter using open-truss stiffening girders and aerodynamic box decks that separate heave and torsion frequencies and keep aerodynamic damping positive.',
    },
    deepExplanation: {
      coreConcept: 'Self-Excited Aeroelastic Torsional Flutter',
      mathematicalOrPhysicalBasis:
        'In a simplified 1-DOF torsional model I·θ̈ + (c_struct - c_aero(V))·θ̇ + k_θ·θ = 0, when wind speed V > V_crit, net damping (c_struct - c_aero) turns negative, causing exponential amplitude growth.',
      realWorldEngineering:
        'Wind-tunnel aeroelastic testing of suspension bridges (Akashi Kaikyo, Millau Viaduct) and aircraft wing flutter certification.',
      commonMisconception:
        'Textbooks often mistakenly cite Tacoma Narrows as a pure forced-resonance example (like marching soldiers), overlooking self-excited aeroelastic flutter.',
    },
  },
  {
    id: 'helium-balloon-car',
    number: 22,
    slug: 'helium-balloon-car',
    title: 'Helium Balloon in an Accelerating Car',
    domain: 'mechanical-physics',
    difficulty: 'Intermediate',
    estimatedMinutes: 6,
    shortSummary: 'Accelerate a cabin holding a helium balloon and an air balloon to observe pressure-gradient buoyancy.',
    problemStatement:
      'Inside a closed car cabin are two balloons: a helium-filled balloon tethered to the floor and a normal air-filled pendulum hanging from the roof. Apply forward or braking acceleration and inspect effective gravity g_eff, cabin air pressure gradient, and opposing balloon tilt.',
    learningObjectives: [
      'Apply Einstein’s equivalence principle: acceleration a is locally equivalent to a backward pseudo-gravity -a.',
      'Explain pressure gradient ∇P = ρ_air (g - a) inside an accelerating fluid.',
      'Predict why less-dense helium leans FORWARD when the car accelerates FORWARD.',
    ],
    conceptTags: ['Buoyancy', 'Equivalence Principle', 'Pressure Gradient', 'Non-Inertial Frames'],
    instructions: [
      'Use Forward Throttle or Brake controls to accelerate the car horizontally.',
      'Observe both the helium balloon (tethered below) and the air/heavy pendulum (hanging above).',
      'Toggle Concept X-Ray to inspect the effective gravity vector g_eff = g - a and cabin air isobars.',
    ],
    assumptions: [
      'Closed cabin so internal air accelerates with the car (neglecting slosh transient).',
      'Helium density ρ_He < ρ_air < ρ_pendulum.',
    ],
    limitations: [
      'Quasi-steady linearized pressure gradient with first-order drag damping.',
    ],
    prediction: {
      question: 'When a closed car accelerates sharply FORWARD, which way does the tethered helium balloon lean?',
      options: [
        { id: 'backward', label: 'Backward, toward the rear window like passengers' },
        { id: 'forward', label: 'Forward, toward the windshield' },
        { id: 'vertical', label: 'Straight up, unaffected' },
        { id: 'down', label: 'Straight down to the floor' },
      ],
      recommendedOptionId: 'forward',
      explanation:
        'Air inside the car sloshes toward the rear, creating higher air pressure at the back and lower pressure at the front. Buoyancy pushes the lighter helium balloon toward lower pressure — FORWARD!',
    },
    hints: {
      conceptual:
        'Remember why a helium balloon floats UP in the first place: air is denser and sinks below it.',
      direction:
        'In the accelerating car, "down" (effective gravity g_eff) points downward AND backward.',
      specific:
        'Apply forward acceleration (+a) and check Concept X-Ray: effective gravity points down-and-back, so buoyant "up" points up-and-forward!',
      fullExplanation:
        'Buoyant force F_b = -V·∇P = V·ρ_air·(g - a), while weight is V·ρ_He·g (plus inertia -V·ρ_He·a). Net horizontal force is V·(ρ_air - ρ_He)·a > 0, tilting it forward at angle arctan(a/g).',
    },
    deepExplanation: {
      coreConcept: 'Equivalence Principle & Fluid Pressure Gradients',
      mathematicalOrPhysicalBasis:
        'In the car frame, effective gravitational field is g_eff = g - a_car. Both balloons align with g_eff, but heavy bodies point along +g_eff (back) while buoyant bodies (ρ < ρ_air) point along -g_eff (forward).',
      realWorldEngineering:
        'Centrifugal phase separation, propellant settling in zero-g rockets (ullage motors), and MEMS accelerometers.',
      commonMisconception:
        'Forgetting that the surrounding air also has inertia and forms a horizontal pressure gradient.',
    },
  },
  {
    id: 'bicycle-string-puzzle',
    number: 23,
    slug: 'bicycle-string-puzzle',
    title: 'Bicycle and String Puzzle',
    domain: 'mechanical-physics',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Analyze rolling contact kinematics and gear ratios in a configurable bicycle-wheel/spool-string mechanics lab.',
    problemStatement:
      'Explicitly labelled educational variant: A bicycle wheel with inner hub/spool radius r_spool and outer tire radius R_wheel rolls without slipping on a flat bench while pulled by a horizontal string wrapped around the lower hub, or driven through a configurable gear train. Adjust radii and gear ratios to test direction of motion, angular velocity, and torque.',
    learningObjectives: [
      'Use the Instantaneous Center of Zero Velocity (ICZV) at the ground contact patch.',
      'Compare torque sign about the axle vs. torque sign about the ground contact point.',
      'Verify rolling kinematics v = ω·R and string velocity v_s = ω·(R - r).',
    ],
    conceptTags: ['Rolling Without Slipping', 'Torque', 'Instantaneous Center', 'Gear Ratios'],
    instructions: [
      'Adjust Outer Tire Radius R, Inner Spool Radius r, Gear Ratio, and Pull Force.',
      'Predict and run the simulation to observe which direction the wheel rolls and how fast the string unwinds.',
      'Toggle Concept X-Ray to inspect torque vectors about the ground contact point (ICZV).',
    ],
    assumptions: [
      'Pure rolling without slipping at the wheel-ground contact (static friction sufficient).',
      'Educational parameterized spool/bicycle kinematics model.',
    ],
    limitations: [
      'Explicitly an educational variant because multiple versions of the bicycle/spool string puzzle exist across textbooks.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'When a string wrapped under an inner spool (radius r < R) is pulled gently horizontally to the RIGHT on a high-friction floor, which way does the wheel roll?',
      options: [
        { id: 'left', label: 'To the LEFT (because the string pulls the bottom counterclockwise)' },
        { id: 'right', label: 'To the RIGHT (because the pull exerts clockwise torque around the ground contact point)' },
        { id: 'stays', label: 'It stays stationary and spins in place' },
        { id: 'jumps', label: 'It lifts off the floor' },
      ],
      recommendedOptionId: 'right',
      explanation:
        'About the ground contact point (ICZV), the horizontal string sits at height (R - r) > 0 above the ground, creating a CLOCKWISE torque that rolls the wheel to the RIGHT!',
    },
    hints: {
      conceptual:
        'Taking torques about the wheel axle can mislead you unless you know the unknown static friction force.',
      direction:
        'Take torques about the GROUND CONTACT POINT instead — friction passes right through it (zero lever arm!).',
      specific:
        'Check the Concept X-Ray lever arm (R - r) above the floor: pulling right above the contact patch drives clockwise rolling to the right.',
      fullExplanation:
        'Since the string is at height y = R - r > 0 above the ground, pulling right produces τ_contact = F·(R - r) clockwise, accelerating the wheel rightward with v_cm = ωR.',
    },
    deepExplanation: {
      coreConcept: 'Instantaneous Center of Zero Velocity & Contact-Point Torque',
      mathematicalOrPhysicalBasis:
        'About the ground contact point P, static friction has zero torque. The string at height h = R - r yields τ_P = F·(R - r) = (I_cm + mR²)·α, so α > 0 (rolls right) whenever r < R.',
      realWorldEngineering:
        'Bicycle crank/chainring mechanical advantage, capstan winches, and planetary gear kinematics.',
      commonMisconception:
        'Looking only at the axle torque (which would suggest CCW spin) and ignoring the larger backward torque from ground static friction.',
    },
  },
  {
    id: 'boat-and-anchor',
    number: 24,
    slug: 'boat-and-anchor',
    title: 'Boat and Anchor',
    domain: 'mechanical-physics',
    difficulty: 'Intermediate',
    estimatedMinutes: 6,
    shortSummary: 'Drop a dense iron anchor from a floating boat into a pond and measure how the waterline shifts.',
    problemStatement:
      'A boat carrying a dense anchor (ρ_anchor > ρ_water) floats in a closed laboratory tank. When you lift the anchor out of the boat and drop it onto the tank floor, does the pond’s water level rise, fall, or stay the same? Test different anchor densities and masses.',
    learningObjectives: [
      'Compare weight-based displacement (floating) vs. volume-based displacement (submerged).',
      'Apply Archimedes’ Principle quantitatively.',
      'Observe the density crossover when ρ_anchor = ρ_water.',
    ],
    conceptTags: ['Archimedes Principle', 'Buoyancy', 'Fluid Displacement', 'Hydrostatics'],
    instructions: [
      'Configure Boat Mass, Anchor Mass, and Anchor Density (default: dense iron 7.8 g/cm³).',
      'Observe the initial Waterline Height while the anchor is aboard the boat.',
      'Click "Drop Anchor Overboard" and compare the new displaced volume and waterline Δh.',
    ],
    assumptions: [
      'Incompressible water in a rigid vertical-walled tank.',
      'Anchor sinks cleanly to the bottom when ρ_anchor > ρ_water.',
    ],
    limitations: [
      'Quasi-static hydrostatic equilibrium (wave slosh damped out).',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'When a dense iron anchor is thrown from a floating boat to the bottom of a closed tank, what happens to the water level?',
      options: [
        { id: 'rise', label: 'The water level RISES' },
        { id: 'fall', label: 'The water level FALLS' },
        { id: 'same', label: 'The water level stays EXACTLY THE SAME' },
        { id: 'depends', label: 'It depends only on boat shape' },
      ],
      recommendedOptionId: 'fall',
      explanation:
        'Inside the boat, the iron anchor displaces its WEIGHT of water (7.8× its own volume). Sunk on the bottom, it displaces only its own VOLUME. Less water displaced → water level FALLS!',
    },
    hints: {
      conceptual:
        'Floating objects displace a weight of water equal to their weight; submerged objects displace a volume of water equal to their volume.',
      direction:
        'Compare V_boat_anchor = m / ρ_water with V_submerged = m / ρ_iron.',
      specific:
        'Drop the iron anchor (ρ = 7.8 g/cm³) overboard and inspect the Displacement Meter in Concept X-Ray.',
      fullExplanation:
        'Since ρ_anchor > ρ_water, m/ρ_water > m/ρ_anchor. Total displaced water drops by ΔV = m(1/ρ_water - 1/ρ_anchor), lowering the tank waterline.',
    },
    deepExplanation: {
      coreConcept: 'Weight-Displacement vs. Volume-Displacement',
      mathematicalOrPhysicalBasis:
        'Afloat: V_disp,1 = (M_boat + m_anchor)/ρ_w. Submerged: V_disp,2 = M_boat/ρ_w + m_anchor/ρ_anchor. Thus ΔV = m_anchor·(1/ρ_anchor - 1/ρ_w) < 0 for ρ_anchor > ρ_w.',
      realWorldEngineering:
        'Lock-chamber ship drafts, naval ballast trimming, and submarine buoyancy control.',
      commonMisconception:
        'Thinking that because the anchor is still inside the tank, total displaced volume must stay constant.',
    },
  },
  {
    id: 'brick-floating-block',
    number: 25,
    slug: 'brick-floating-block',
    title: 'Brick on a Floating Block',
    domain: 'mechanical-physics',
    difficulty: 'Intermediate',
    estimatedMinutes: 6,
    shortSummary: 'Move a dense brick between a floating wooden block and the tank floor to verify equilibrium and waterline shifts.',
    problemStatement:
      'A wooden block floats in a calibrated water tank with a dense brick resting atop it. Compare three states: (1) brick on the block, (2) brick placed into the water, and (3) brick removed completely. Observe block draft, submerged fraction, and exact waterline elevation.',
    learningObjectives: [
      'Compute equilibrium draft from ΣF_y = 0.',
      'Contrast coupled floating systems with independent submerged + floating bodies.',
      'Verify waterline invariance when ρ_brick = ρ_water vs drop when ρ_brick > ρ_water.',
    ],
    conceptTags: ['Hydrostatic Equilibrium', 'Archimedes Principle', 'Draft Depth', 'Buoyancy'],
    instructions: [
      'Toggle the brick position: "On Floating Block", "In Water (Submerged)", or "Removed from Tank".',
      'Adjust block and brick densities/masses to test edge cases (e.g. overloading the block until it sinks!).',
      'Verify the waterline and block immersion changes across states.',
    ],
    assumptions: [
      'Block remains upright and stable without tipping.',
      'Water density ρ_w = 1000 kg/m³.',
    ],
    limitations: [
      '1D vertical hydrostatic equilibrium (ignores metacentric tilting).',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'When the dense brick (ρ = 2.4 g/cm³) is moved from ON TOP of the floating wooden block INTO the water below, what happens to the block and the tank waterline?',
      options: [
        { id: 'both-rise', label: 'The block rises higher AND the tank waterline rises' },
        { id: 'block-rises-water-falls', label: 'The block rises higher AND the tank waterline FALLS' },
        { id: 'block-sinks', label: 'The block sinks deeper and waterline stays same' },
        { id: 'unchanged', label: 'Nothing changes' },
      ],
      recommendedOptionId: 'block-rises-water-falls',
      explanation:
        'Relieved of the brick’s weight, the wood block rises out of the water. Meanwhile, the submerged brick displaces only 1/2.4 of the water it displaced via weight on the block, so the tank waterline falls.',
    },
    hints: {
      conceptual:
        'Calculate total displaced water volume in both configurations.',
      direction:
        'On the block, the brick forces the block down by V = m_brick / ρ_water. Under water, the brick displaces only m_brick / ρ_brick.',
      specific:
        'Move the brick from "On Block" to "In Water" and inspect the numerical V_displaced readout in Concept X-Ray.',
      fullExplanation:
        'Combined block+brick draft drops when the brick leaves the block, and tank water level drops by (m_brick/A_tank)·(1/ρ_w - 1/ρ_brick).',
    },
    deepExplanation: {
      coreConcept: 'Coupled Floating Equilibrium',
      mathematicalOrPhysicalBasis:
        'Block draft d = (M_block + M_on_top)/(ρ_w · A_block). If M_total > ρ_w · V_block, the block submerges completely.',
      realWorldEngineering:
        'Barge cargo loading limits (Plimsoll marks) and floating dock buoyancy calculations.',
      commonMisconception:
        'Confusing the wood block rising (local draft) with the global tank waterline rising.',
    },
  },
  {
    id: 'leaning-tower-lire',
    number: 26,
    slug: 'leaning-tower-lire',
    title: 'Leaning Tower of Lire',
    domain: 'mechanical-physics',
    difficulty: 'Advanced',
    estimatedMinutes: 8,
    shortSummary: 'Stack uniform blocks with maximum horizontal overhang and discover why the harmonic series diverges.',
    problemStatement:
      'Stack N identical uniform rectangular blocks of length L on a table edge without glue. Each block is stable only if the combined center of mass (CoM) of all blocks above any interface lies within the support length of the block beneath it. Can you exceed 1 full block length L of overhang?',
    learningObjectives: [
      'Compute cumulative center-of-mass recursion top-down.',
      'Observe the harmonic series overhang H_N / 2 = (1/2) Σ (1/k).',
      'Verify divergence: with enough blocks, arbitrarily large overhang is theoretically possible!',
    ],
    conceptTags: ['Center of Mass', 'Statics', 'Harmonic Series', 'Equilibrium'],
    instructions: [
      'Add blocks and drag/nudge each block’s horizontal offset relative to the table edge.',
      'Keep every cumulative upper-stack CoM inside its supporting block’s edges (watch Concept X-Ray!).',
      'Exceed 1.0 L total overhang using ≥ 4 blocks (optimal 4-block overhang is 25/24 L ≈ 1.0417 L).',
    ],
    assumptions: [
      'Rigid, uniform-density identical blocks of length L.',
      'Strict static tipping criterion (CoM strictly inside or on edge of support).',
    ],
    limitations: [
      'Assumes infinite compressive strength and perfectly flat edges.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'Using identical unglued blocks of length L, what is the theoretical maximum overhang past the table edge as the number of blocks N grows?',
      options: [
        { id: 'half', label: 'At most 0.5 L' },
        { id: 'one', label: 'At most 1.0 L' },
        { id: 'two', label: 'At most 2.0 L' },
        { id: 'unbounded', label: 'Unbounded (diverges logarithmically as (L/2)·ln(N))' },
      ],
      recommendedOptionId: 'unbounded',
      explanation:
        'Working from the top down, block k from the top can overhang by L/(2k). Total overhang is (L/2)(1 + 1/2 + 1/3 + ... + 1/N), the harmonic series, which diverges to infinity!',
    },
    hints: {
      conceptual:
        'Do NOT build greedily from the bottom up! Think from the TOP block downward.',
      direction:
        'The top block can overhang by L/2. The combined CoM of the top 2 blocks sits at L/4 from the 2nd block’s tip, so block 2 can overhang by L/4.',
      specific:
        'With 4 blocks, set offsets from the top down as L/2, L/4, L/6, L/8 (total = 1.042 L > 1.0 L)!',
      fullExplanation:
        'Top-down step k gives maximum marginal overhang Δx_k = L / (2k). At N = 4, (1/2 + 1/4 + 1/6 + 1/8)L = 25/24 L > 1 L.',
    },
    deepExplanation: {
      coreConcept: 'Harmonic Series Statics & Recursive Center of Mass',
      mathematicalOrPhysicalBasis:
        'If the top k-1 blocks have combined CoM aligned with the right edge of block k, placing block k so the k-block CoM aligns with block k+1’s edge shifts by Δ_k = L / (2k). Sum Σ_{k=1}^N L/(2k) ≈ (L/2)·(ln N + γ).',
      realWorldEngineering:
        'Corbelled stone arches, cantilevered masonry, and crane counterweight balancing.',
      commonMisconception:
        'Believing any unglued stack whose top block lies entirely past the table edge must tip over.',
    },
  },
  {
    id: 'monkey-and-hunter',
    number: 27,
    slug: 'monkey-and-hunter',
    title: 'Monkey and Hunter',
    domain: 'mechanical-physics',
    difficulty: 'Foundational',
    estimatedMinutes: 6,
    shortSummary: 'Aim a projectile at a suspended target that drops at the exact instant of launch under uniform gravity.',
    problemStatement:
      'A target ("monkey") hangs at height H and horizontal distance D. At the exact instant the projectile fires from the origin, the target is released from rest and falls freely under gravity g. Adjust aim angle and muzzle speed to hit the target, and verify why aiming directly at the initial position always works (provided speed is sufficient to reach D before hitting the ground).',
    learningObjectives: [
      'Apply Galilean independence of horizontal and vertical motion.',
      'Prove both projectile and target drop by ½gt² below the straight line of sight.',
      'Test speed/gravity variations and verify assumptions.',
    ],
    conceptTags: ['Projectile Motion', 'Superposition', 'Galilean Relativity', 'Kinematics'],
    instructions: [
      'Adjust Aim Angle θ and Muzzle Speed v₀ (or click "Lock Direct Aim").',
      'Fire the projectile: both the dart and target release at t = 0 simultaneously.',
      'Observe the straight line-of-sight reference in Concept X-Ray showing both fall by ½gt² equally.',
    ],
    assumptions: [
      'Uniform downward gravitational acceleration g (no spatial variation).',
      'Negligible air resistance (vacuum projectile trajectory).',
      'Simultaneous release at t = 0.',
    ],
    limitations: [
      'Educational vacuum kinematics; real air drag differentially decelerates objects of differing ballistic coefficients.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'If air resistance is negligible and the target drops at the exact instant the dart is fired, where should you aim?',
      options: [
        { id: 'above', label: 'Above the target to compensate for gravity' },
        { id: 'below', label: 'Below the target to meet it partway down' },
        { id: 'direct', label: 'Directly at the target’s initial position' },
        { id: 'depends-mass', label: 'Depends on the target’s mass' },
      ],
      recommendedOptionId: 'direct',
      explanation:
        'Without gravity, the dart travels along the straight line of sight y_line = x·tan(θ). With gravity, BOTH the dart and the falling target drop by the exact same distance ½gt² below their zero-g positions, colliding at t = D/(v₀ cos θ)!',
    },
    hints: {
      conceptual:
        'Gravity pulls on the dart and the falling target at the exact same acceleration g.',
      direction:
        'Aim directly at the target’s starting coordinates (θ = arctan(H/D)).',
      specific:
        'Click "Aim Directly at Target", ensure v₀ is fast enough so collision occurs above y = 0, and fire!',
      fullExplanation:
        'At time t = D/(v₀ cos θ), dart y = D·tan(θ) - ½gt² = H - ½gt², which equals the target’s height y_target(t) = H - ½gt² regardless of g!',
    },
    deepExplanation: {
      coreConcept: 'Superposition of Constant-Velocity & Free-Fall Motion',
      mathematicalOrPhysicalBasis:
        'In a freely falling reference frame (accelerating downward at g), the target is stationary at (D, H) and the dart moves in a straight line at constant velocity v₀.',
      realWorldEngineering:
        'Ballistic fire-control lead computation and orbital rendezvous relative motion.',
      commonMisconception:
        'Assuming you must aim below a falling target to "lead" its downward fall, forgetting gravity bends the projectile downward identically.',
    },
  },
  {
    id: 'brachistochrone-curve',
    number: 28,
    slug: 'brachistochrone-curve',
    title: 'Brachistochrone Curve',
    domain: 'mechanical-physics',
    difficulty: 'Expert',
    estimatedMinutes: 9,
    shortSummary: 'Race frictionless beads along straight lines, circular arcs, parabolas, and a cycloid to find the fastest descent.',
    problemStatement:
      'A bead slides from rest at (0, H) to (X, 0) under uniform gravity without friction. Compare travel times across Straight Line, Shallow Arc, Steep-Drop Curve, Custom Bezier, and the true Cycloid Brachistochrone computed via numerical energy-conservation integration.',
    learningObjectives: [
      'Understand why minimizing path length (straight line) does NOT minimize descent time.',
      'See how an initial steep drop converts potential energy to high speed early.',
      'Inspect numerical integration of dt = ds / √(2g·Δy).',
    ],
    conceptTags: ['Calculus of Variations', 'Cycloid', 'Energy Conservation', 'Numerical Integration'],
    instructions: [
      'Select tracks to race simultaneously (Straight, Parabola, Circular Arc, Cycloid, or Custom Bezier).',
      'Run the synchronized bead race and compare exact descent times.',
      'Adjust endpoints (X, H) in Custom Mode to test steep vs shallow drops.',
    ],
    assumptions: [
      'Frictionless sliding (no rolling rotational inertia, no air drag).',
      'Bead starts from rest at exact top point (tiny ε offset avoids division by zero at v=0).',
    ],
    limitations: [
      'Discrete numerical Simpson/trapezoidal integration across N=200 path segments.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'Which frictionless track carries a bead from A to lower B in the shortest time?',
      options: [
        { id: 'straight', label: 'The straight line (shortest geometric distance)' },
        { id: 'cycloid', label: 'An inverted cycloid curve that drops steeply at first' },
        { id: 'flat-drop', label: 'Horizontal first, then vertical drop' },
        { id: 'equal', label: 'All frictionless tracks take the same time by energy conservation' },
      ],
      recommendedOptionId: 'cycloid',
      explanation:
        'Although energy conservation gives the same FINAL speed at B, getting faster EARLIER via a steep initial drop reduces average transit time. Bernoulli proved the optimal curve is a cycloid.',
    },
    hints: {
      conceptual:
        'Total time is ∫ ds / v(s). You want high speed v(s) as early as possible without making total length ds excessively long.',
      direction:
        'Compare the Straight Line against the Cycloid in a live race.',
      specific:
        'Toggle on "Cycloid (Brachistochrone)" and "Straight Line", click "Race All Tracks", and inspect the velocity-vs-time readout.',
      fullExplanation:
        'By Fermat’s optical analogy (Snell’s Law in continuous refractive index n(y) ∝ 1/√y), Euler-Lagrange yields sin(α)/√y = const, the parametric equation of an inverted cycloid.',
    },
    deepExplanation: {
      coreConcept: 'Variational Calculus & Johann Bernoulli’s Cycloid',
      mathematicalOrPhysicalBasis:
        'Minimizing T = ∫ √((1 + y\'²) / (2g(y₀ - y))) dx via Beltrami identity gives (y₀ - y)(1 + y\'²) = 2R, solved by x = R(θ - sin θ), y = y₀ - R(1 - cos θ).',
      realWorldEngineering:
        'Roller-coaster launch profiles, optical GRIN lenses, and minimum-time spacecraft/robotic trajectory optimization.',
      commonMisconception:
        'Thinking equal final speed (√2gH) implies equal transit time.',
    },
  },
  {
    id: 'feynman-sprinkler',
    number: 29,
    slug: 'feynman-sprinkler',
    title: "Feynman's Sprinkler",
    domain: 'mechanical-physics',
    difficulty: 'Expert',
    estimatedMinutes: 8,
    shortSummary: 'Test a submerged S-shaped sprinkler in forward outflow and reverse suction modes with momentum flux.',
    problemStatement:
      'Explicitly qualitative educational fluid-momentum lab: An S-shaped sprinkler is submerged in a fluid tank. In Outflow mode, jets expel outward and recoil spins the arms backward. What happens in Reverse (Suction) mode when fluid is drawn INWARD? Experiment with inlet geometry, viscous/bearing friction, and angular momentum control volumes.',
    learningObjectives: [
      'Apply Reynolds Transport Theorem (angular momentum flux) on a control volume.',
      'Understand why ideal inviscid steady suction yields near-zero steady torque, while real viscosity, internal pipe curvature, and startup transients produce subtle reverse/weak motion.',
      'Avoid outdated oversimplified claims that present the puzzle as trivially one-sided.',
    ],
    conceptTags: ['Angular Momentum', 'Control Volume', 'Fluid Mechanics', 'Qualitative Model'],
    instructions: [
      'Run the sprinkler in Outflow Mode first to observe classic Hero’s-engine recoil.',
      'Switch to Reverse Suction Mode and vary Bearing Friction and Internal Elbow Viscosity.',
      'Examine the Control Volume Momentum Flux readout in Concept X-Ray.',
    ],
    assumptions: [
      'Qualitative educational fluid-control-volume model (explicitly NOT a validated Navier-Stokes CFD solver).',
    ],
    limitations: [
      'Modern experiments (e.g., Wang et al. 2024, Jenkins, Forrester) show reverse-sprinkler rotation depends delicately on internal elbow flow separation, jet-impingement inside the hub, startup transients, and bearing friction.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'In Reverse Suction mode (submerged S-sprinkler sucking water IN), why is the physics subtler than simple time-reversal of Outflow mode?',
      options: [
        { id: 'identical-fast', label: 'It always spins backward at the exact same speed as outflow' },
        { id: 'asymmetry', label: 'Inflow draws symmetrically from all directions outside while internal jets carry angular momentum into the hub, creating near-cancellation in ideal inviscid flow and weak/geometry-dependent behavior in real viscous flow' },
        { id: 'never-moves', label: 'It violates conservation of energy if it moves at all' },
        { id: 'explodes', label: 'Cavitation locks the rotor instantly' },
      ],
      recommendedOptionId: 'asymmetry',
      explanation:
        'Unlike outward jets (which carry focused angular momentum away), suction draws fluid isotropically from outside while inward jets exert opposing torque on the internal hub elbows — making ideal steady torque zero and real rotation sensitive to viscosity and geometry!',
    },
    hints: {
      conceptual:
        'Compare the momentum flux entering the nozzles from outside versus hitting the inside walls of the S-bend.',
      direction:
        'Test both Outflow and Reverse Suction modes and toggle Concept X-Ray to inspect Nozzle Torque vs Internal Elbow Torque.',
      specific:
        'Run Outflow Mode, then run Reverse Suction Mode with Low Friction vs High Friction to compare steady angular speeds.',
      fullExplanation:
        'An ideal frictionless S-sprinkler has zero steady torque in inviscid suction because incoming angular momentum cancels internal elbow impulse; real viscous internal boundary layers and asymmetric vortex shedding can yield weak reverse rotation at low friction.',
    },
    deepExplanation: {
      coreConcept: 'Control-Volume Angular Momentum & Viscous Symmetry Breaking',
      mathematicalOrPhysicalBasis:
        'Total torque τ = -dL_cv/dt - ∮ (r × v)(ρ v·dA). In outflow, outgoing jet momentum leaves freely; in suction, incoming momentum transfers torque back onto internal pipe walls.',
      realWorldEngineering:
        'Turbomachinery inlet volutes, centrifugal pump cavitation/suction design, and micro-fluidic mixers.',
      commonMisconception:
        'Claiming either "it obviously spins the opposite way like a movie in reverse" or "it is strictly impossible for it to ever move" — real viscous experiments demonstrate subtle geometry-dependent reverse motion.',
    },
  },
  {
    id: 'spinning-egg',
    number: 30,
    slug: 'spinning-egg',
    title: 'Spinning Egg',
    domain: 'mechanical-physics',
    difficulty: 'Foundational',
    estimatedMinutes: 6,
    shortSummary: 'Spin, tap-brake, and release raw vs. hard-boiled eggs to diagnose internal fluid viscosity and angular momentum.',
    problemStatement:
      'You have two identical-looking eggs: one hard-boiled (rigid solid) and one raw (shell + viscous liquid yolk/albumen). Spin both, observe wobble, apply a brief "Tap & Release" stop, and deduce which is which from rotational dynamics.',
    learningObjectives: [
      'Compare rigid-body rotation (solid) against fluid-coupled differential inertia (raw).',
      'Observe why a brief finger tap stops a hard-boiled egg permanently while a raw egg resumes spinning.',
      'Explore viscous energy dissipation damping high-speed spin.',
    ],
    conceptTags: ['Rotational Inertia', 'Angular Momentum', 'Fluid Viscosity', 'Rigid Body'],
    instructions: [
      'Click "Spin Both Eggs" to impart equal initial angular impulse.',
      'Use "Tap & Release (Brief Stop)" on each egg and watch what happens after lifting your finger!',
      'Inspect shell vs internal fluid angular velocities in Concept X-Ray, then classify Egg 1 and Egg 2.',
    ],
    assumptions: [
      'Simplified 2-layer coaxial viscous coupling model (rigid outer shell + inner fluid core) for educational clarity, not measurement-grade rheology.',
    ],
    limitations: [
      'Simplified 2-DOF rotational shell-core model rather than 3D Navier-Stokes free-surface simulation.',
    ],
    supportsReverseMode: true,
    prediction: {
      question:
        'If you briefly tap a spinning RAW egg to stop its shell for a fraction of a second and then let go, what happens?',
      options: [
        { id: 'stays-stopped', label: 'It stays completely stopped like a solid object' },
        { id: 'resumes', label: 'It starts spinning again slowly as the still-rotating liquid inside drags the shell' },
        { id: 'reverses', label: 'It spins backward violently' },
        { id: 'stands-up', label: 'It immediately stands upright on its tip' },
      ],
      recommendedOptionId: 'resumes',
      explanation:
        'The brief tap arrests only the rigid shell; the viscous liquid interior preserves angular momentum and transfers torque back to the shell once released!',
    },
    hints: {
      conceptual:
        'A hard-boiled egg rotates as a single rigid solid; a raw egg has two coupled layers.',
      direction:
        'Spin both eggs, then perform a brief "Tap & Release" on each egg and watch closely.',
      specific:
        'The egg that resumes turning after a brief tap is the RAW egg (internal fluid momentum); the one that stays dead-stopped is HARD-BOILED.',
      fullExplanation:
        'Two-body viscous coupling τ_viscous = -c(ω_shell - ω_fluid) causes a raw egg to wobble/damp faster initially and re-accelerate after a brief shell stop.',
    },
    deepExplanation: {
      coreConcept: 'Coupled Angular Momentum & Viscous Dissipation',
      mathematicalOrPhysicalBasis:
        'I_shell·ω̇_s = -c(ω_s - ω_f) - τ_table; I_fluid·ω̇_f = c(ω_s - ω_f). Briefly clamping ω_s = 0 leaves ω_f > 0, which subsequently pulls ω_s back up.',
      realWorldEngineering:
        'Liquid-filled spacecraft fuel slosh stabilization (nutation dampers) and flywheel viscous couplers.',
      commonMisconception:
        'Thinking you have to crack an egg to know whether its interior is liquid or solid.',
    },
  },
];
