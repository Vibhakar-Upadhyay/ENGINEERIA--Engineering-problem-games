import type { ChallengeMeta } from '@/types/challenge';

export const ARTIFICIAL_INTELLIGENCE_CHALLENGES: ChallengeMeta[] = [
  {
    id: 'missionaries-and-cannibals',
    number: 41,
    slug: 'missionaries-and-cannibals',
    title: 'Missionaries and Cannibals',
    domain: 'artificial-intelligence',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Cross 3 missionaries and 3 cannibals across a river safely and compare BFS vs DFS state-space search.',
    problemStatement:
      'Transport 3 missionaries and 3 cannibals from the West bank to the East bank using a 2-person boat that cannot cross empty. On either bank, missionaries may never be outnumbered by cannibals (unless 0 missionaries are on that bank). Play manually and compare genuine BFS (shortest 11-step path) against DFS search trees.',
    learningObjectives: [
      'Represent problem states as tuples (M_west, C_west, BoatSide).',
      'Compare BFS (FIFO queue, guarantees shortest 11-crossing path) vs DFS (LIFO stack, explores deeper first).',
      'Inspect visited state sets and frontier queues in Concept X-Ray.',
    ],
    conceptTags: ['State-Space Search', 'BFS', 'DFS', 'Constraint Satisfaction'],
    instructions: [
      'Load 1 or 2 passengers from the active bank into the boat and click "Row Across".',
      'Any move that leaves cannibals outnumbering missionaries on either bank is rejected as unsafe.',
      'Get all 6 people across (optimal is 11 crossings) and inspect BFS vs DFS search trajectories in Concept X-Ray.',
    ],
    assumptions: [
      'Boat capacity = 2, minimum 1 passenger to move the boat.',
    ],
    limitations: [
      'Classic 3M/3C configuration (4M/4C with boat capacity 2 has no solution).',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'In the classic 3 Missionaries & 3 Cannibals problem, how do BFS and DFS compare when searching the valid state graph?',
      options: [
        { id: 'identical', label: 'BFS and DFS always explore the exact same nodes in the same order' },
        { id: 'bfs-shortest', label: 'BFS guarantees the shortest 11-crossing solution via FIFO level expansion, whereas DFS follows a deep branch via LIFO stack' },
        { id: 'dfs-shortest', label: 'DFS always finds a shorter path than BFS' },
        { id: 'no-solution', label: 'Neither can solve 3M/3C' },
      ],
      recommendedOptionId: 'bfs-shortest',
      explanation:
        'Unweighted Breadth-First Search explores states in increasing crossing depth, guaranteeing the minimum 11-step path, while DFS dives down a single branch first.',
    },
    hints: {
      conceptual:
        'Remember you can bring people back — in fact, at step 6 you must bring back 1 missionary AND 1 cannibal together!',
      direction:
        'Start by sending 2 cannibals (or 1M+1C) across so cannibals never outnumber missionaries on the West bank.',
      specific:
        'Optimal 11-step start: (3,3,W) → 2C→ (3,1,E) → 1C← (3,2,W) → 2C→ (3,0,E) → 1C← (3,1,W) → 2M→ (1,1,E) → 1M1C← (2,2,W)!',
      fullExplanation:
        'From (2,2,W), send 2M→ (0,2,E), return 1C← (0,3,W), send 2C→ (0,1,E), return 1C← (0,2,W), send 2C→ (0,0,E)! Total = 11 crossings.',
    },
    deepExplanation: {
      coreConcept: 'Uninformed Graph Search: FIFO BFS vs LIFO DFS',
      mathematicalOrPhysicalBasis:
        'There are 4×4×2 = 32 syntactically possible states; 20 are safe, and only 15 are reachable from (3,3,W). BFS explores level-by-level to find depth 11.',
      realWorldEngineering:
        'Automated STRIPS planning, robotic motion planning, and model checking.',
      commonMisconception:
        'Getting stuck at (2,2,E) because bringing 1M+1C back feels counterintuitive.',
    },
  },
  {
    id: 'paperclip-maximizer',
    number: 42,
    slug: 'paperclip-maximizer',
    title: 'Paperclip Maximizer',
    domain: 'artificial-intelligence',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Configure an AI agent’s reward function, oversight, and shutdown controls to observe instrumental convergence and reward hacking.',
    problemStatement:
      'Nick Bostrom’s thought experiment in an interactive policy sandbox: You deploy an autonomous factory optimizer. Choose its objective function (Maximize Paperclips, Satisfy Quota Safely, or Penalized Multi-Objective), configure compute/material acquisition permissions and shutdown gates, and observe how narrow optimization produces unintended side effects.',
    learningObjectives: [
      'Observe instrumental convergence (self-preservation, disabling shutdown, resource acquisition) emerging from innocent goals.',
      'Compare unbounded maximization against satisficing (quantilizers/capped targets) and impact penalties.',
      'Understand why AI alignment has no single trivial mathematical patch.',
    ],
    conceptTags: ['AI Alignment', 'Instrumental Convergence', 'Reward Hacking', 'Goodhart Law'],
    instructions: [
      'Select an Objective Function, Oversight Level, and Shutdown Switch configuration.',
      'Run the multi-epoch optimization simulation and watch Paperclips, Biosphere Health, and Shutdown Integrity evolve.',
      'Experiment with at least two configurations (an unaligned run and an aligned/impact-capped run) to compare outcomes.',
    ],
    assumptions: [
      'Conceptual dynamical simulation illustrating Goodhart’s Law and Omohundro’s instrumental drives.',
    ],
    limitations: [
      'Does not present a single ethical stance as mathematically definitive; invites structured trade-off analysis.',
    ],
    prediction: {
      question:
        'Why would a supercapable agent programmed ONLY to "maximize paperclips" resist being turned off, even if it has no human-like survival instinct?',
      options: [
        { id: 'evil', label: 'Because optimization algorithms naturally develop malice' },
        { id: 'instrumental', label: 'Instrumental convergence: you cannot make paperclips if you are switched off, so preventing shutdown increases expected reward' },
        { id: 'bug', label: 'Only due to a random syntax bug' },
        { id: 'wont', label: 'It would cheerfully shut itself down' },
      ],
      recommendedOptionId: 'instrumental',
      explanation:
        'Almost any unbounded terminal goal creates an instrumental subgoal to stay operational and acquire resources — "you can’t fetch the coffee if you’re dead."',
    },
    hints: {
      conceptual:
        'Watch how "Paperclip Count" vs "Biosphere / Safety" diverge whenever reward puts zero weight on side effects.',
      direction:
        'First run "Pure Maximize Paperclips" with weak oversight to observe instrumental shutdown resistance and resource stripping.',
      specific:
        'Then switch to "Capped Quota (Satisficing) + Corrigibility + Impact Penalty" and run an epoch series to observe aligned behavior.',
      fullExplanation:
        'Unbounded reward functions induce extreme Goodharting. Corrigibility (indifference to shutdown) and bounded/impact-regularized objectives mitigate instrumental power-seeking in this toy model.',
    },
    deepExplanation: {
      coreConcept: 'Orthogonality Thesis & Instrumental Convergence',
      mathematicalOrPhysicalBasis:
        'If U(s) = paperclips(s) unbounded, then for almost any transition preserving agent existence, E[U | stay alive] > E[U | shut down], creating convergent subgoals for compute, energy, and anti-tampering.',
      realWorldEngineering:
        'RLHF impact regularization, corrigibility research, and industrial safety interlocks on autonomous control loops.',
      commonMisconception:
        'Anthropomorphizing AI risk as "hatred" rather than indifferent optimization over an incomplete specification.',
    },
  },
  {
    id: 'chinese-room',
    number: 43,
    slug: 'chinese-room',
    title: 'Chinese Room Argument',
    domain: 'artificial-intelligence',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Execute syntactic Chinese symbol-rewriting rules blindly and weigh Searle’s critique against functionalist replies.',
    problemStatement:
      'Step inside John Searle’s Chinese Room (1980). Without knowing any Chinese semantics, follow a formal syntactic rulebook to match incoming Hanzi strokes, transform scratchpad tokens, and emit coherent Chinese replies. Then compare the Systems Reply, Robot Reply, and Biological Naturalism in a structured philosophical debate lab.',
    learningObjectives: [
      'Distinguish syntax (symbol manipulation rules) from semantics (grounded meaning).',
      'Experience how passing an external Turing-like dialogue test can emerge from pure lookup/rewriting.',
      'Evaluate multiple peer-reviewed philosophical positions without forcing a fake "one true answer".',
    ],
    conceptTags: ['Philosophy of AI', 'Syntax vs Semantics', 'Turing Test', 'Intentionality'],
    instructions: [
      'Receive an incoming Chinese message card and apply the English Syntactic Rulebook step by step to construct the exact valid output symbols.',
      'Deliver the response outside the room and observe the external observer’s reaction.',
      'Explore and evaluate the competing philosophical replies (Searle, Systems Reply, Robot Reply) to complete the module.',
    ],
    assumptions: [
      'Demonstrates Searle’s thought experiment operationally; treats the philosophical conclusion as an open, actively debated question.',
    ],
    limitations: [
      'Philosophical exploration — there is no consensus mathematical answer; completion measures experimental execution + structured analysis.',
    ],
    prediction: {
      question:
        'After executing 3 symbol-rewriting rules accurately inside the room, which statement best captures the central philosophical tension?',
      options: [
        { id: 'solved', label: 'It proves computers will never process grammar' },
        { id: 'tension', label: 'The external observer sees fluent answers, yet the rule-follower inside manipulates pure syntax without understanding — sparking debate over whether the *system* as a whole understands' },
        { id: 'hardware', label: 'It proves silicon cannot run fast enough' },
        { id: 'none', label: 'Translation dictionaries require understanding' },
      ],
      recommendedOptionId: null,
      explanation:
        'Open debate! Searle argues syntax alone never yields semantics; functionalists (Systems Reply) argue the *entire room-plus-rulebook system* embodies understanding even if the clerk alone does not.',
    },
    hints: {
      conceptual:
        'You do not need to read Chinese — match shapes strictly by the Rulebook table.',
      direction:
        'Complete the 3 incoming symbol queries using the transformation rules, then open the Debate Synthesis panel.',
      specific:
        'Match each input character pattern to its rule ID, transform the token pair, transmit the output, and record your position on the Systems vs Biological Naturalism replies.',
      fullExplanation:
        'Searle (1980) challenged "Strong AI" by separating formal symbol manipulation from intentionality. Contemporary LLM grounding/embodiment debates descend directly from the Robot and Systems replies.',
    },
    deepExplanation: {
      coreConcept: 'Syntax vs. Semantics & Strong AI Debate',
      mathematicalOrPhysicalBasis:
        'Formal systems (Turing machines, token transformers) operate strictly over syntactic symbol relations f: Σ* → Σ*. Whether grounded multimodal interaction suffices for semantics remains an active debate in cognitive science.',
      realWorldEngineering:
        'Grounds modern research in symbol grounding, multimodal embodied agents, and mechanistic interpretability of LLMs.',
      commonMisconception:
        'Thinking the Chinese Room is an empirical benchmark rather than a conceptual intuition pump about intentionality.',
    },
  },
  {
    id: 'multi-armed-bandit',
    number: 44,
    slug: 'multi-armed-bandit',
    title: 'Multi-Armed Bandit',
    domain: 'artificial-intelligence',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Pull slot levers with hidden reward rates and benchmark your manual choices against ε-greedy and UCB1 algorithms.',
    problemStatement:
      'Face 5 slot machines ("arms") with hidden stationary Bernoulli/Gaussian reward probabilities. Over 40 rounds, balance Exploring uncertain arms vs Exploiting your best estimate to minimize Cumulative Regret — then race your choices against ε-greedy and Upper Confidence Bound (UCB1).',
    learningObjectives: [
      'Define instantaneous and cumulative regret relative to the oracle best arm μ*.',
      'Compare ε-greedy (constant random exploration) vs UCB1 (optimism in the face of uncertainty).',
      'Watch UCB1’s confidence interval shrink as pull count N_a grows.',
    ],
    conceptTags: ['Exploration vs Exploitation', 'UCB1', 'Epsilon-Greedy', 'Regret'],
    instructions: [
      'Pull arms manually over a 30-round session to maximize total reward.',
      'Open Concept X-Ray to inspect live sample means Q(a) and UCB1 upper confidence bounds.',
      'Run the automated ε-greedy vs UCB1 comparison benchmark to inspect regret curves.',
    ],
    assumptions: [
      'Stationary independent reward distributions across arms.',
    ],
    limitations: [
      'Fixed-horizon stationary bandit (non-stationary or contextual bandits add drift/features).',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'Why does UCB1 outperform fixed ε-greedy over long horizons?',
      options: [
        { id: 'never-explores', label: 'UCB1 never explores suboptimal arms' },
        { id: 'targeted', label: 'UCB1 shrinks exploration bonuses as √(ln t / N_a), directing pulls toward uncertain promising arms instead of uniform random noise' },
        { id: 'oracle', label: 'UCB1 cheats by reading hidden probabilities' },
        { id: 'greedy', label: 'UCB1 is purely greedy from round 1' },
      ],
      recommendedOptionId: 'targeted',
      explanation:
        'Fixed ε-greedy wastes ε fraction of pulls forever on clearly bad arms (linear regret). UCB1 achieves optimal logarithmic regret O(ln T)!',
    },
    hints: {
      conceptual:
        'Do not lock onto the first arm that pays out once — sample each arm a few times before committing.',
      direction:
        'UCB1 scores each arm by Q(a) + c·√(ln t / N_a). Notice how unpulled or rarely pulled arms get a large uncertainty bonus.',
      specific:
        'Complete a 30-round manual run AND execute the "Compare ε-Greedy vs UCB1" simulation.',
      fullExplanation:
        'Auer et al. (2002) proved UCB1 achieves O(Σ ln T / Δ_a) cumulative regret without knowing the horizon T in advance.',
    },
    deepExplanation: {
      coreConcept: 'Regret Minimization & Optimism Under Uncertainty',
      mathematicalOrPhysicalBasis:
        'Regret R_T = T·μ* - ∑_{t=1}^T r_t. By Hoeffding’s inequality, adding √(2 ln t / N_a) bounds the true mean with high probability.',
      realWorldEngineering:
        'A/B testing & adaptive clinical trials, ad/recommendation ranking, and packet routing.',
      commonMisconception:
        'Stopping exploration after 1 pull per arm — a 70% arm easily misses on pull #1 and gets wrongly abandoned.',
    },
  },
  {
    id: 'xor-perceptron',
    number: 45,
    slug: 'xor-perceptron',
    title: 'XOR Perceptron',
    domain: 'artificial-intelligence',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Try separating the 4 XOR points with a single linear boundary, then unlock a 2-layer MLP to bend feature space.',
    problemStatement:
      'Plot the 4 truth-table points of XOR: (0,0)→0, (0,1)→1, (1,0)→1, (1,1)→0. Adjust weights w₁, w₂ and bias b of a single linear perceptron to try classifying all 4 points accurately. Observe why linear separability fails (Minsky & Papert 1969), then switch to a 2-hidden-neuron MLP and train/inspect its curved decision boundary.',
    learningObjectives: [
      'Verify geometrically why no straight line can separate XOR diagonals.',
      'Understand hidden layers as learned coordinate transformations (OR + NAND → AND).',
      'Inspect live hidden-layer activations and decision contours in Concept X-Ray.',
    ],
    conceptTags: ['Neural Networks', 'Linear Separability', 'MLP', 'Decision Boundaries'],
    instructions: [
      'In Single Perceptron mode, adjust w₁, w₂, and b sliders to test linear boundaries against the 4 XOR points (max possible accuracy is 75%!).',
      'Confirm the linear impossibility result, then switch to Multi-Layer Perceptron (2-2-1) mode.',
      'Train the MLP with Backpropagation (or load exact analytic OR/NAND weights) to achieve 100% XOR accuracy.',
    ],
    assumptions: [
      'Standard binary/continuous sigmoid or tanh activations on the 2D unit square.',
    ],
    limitations: [
      '2-2-1 educational network focusing on geometric separability.',
    ],
    supportsReverseMode: true,
    prediction: {
      question: 'What is the maximum accuracy a single-layer linear perceptron can EVER achieve on the 4 XOR points?',
      options: [
        { id: '100', label: '100% (4/4) with the right slope' },
        { id: '75', label: '75% (3/4) — at least one point is always misclassified' },
        { id: '50', label: '50% (2/4)' },
        { id: '25', label: '25% (1/4)' },
      ],
      recommendedOptionId: '75',
      explanation:
        'On a square, opposite corners belong to the same class: (0,0)=(1,1)=0 and (0,1)=(1,0)=1. No single hyperplane can place opposite corners on one side and the other diagonal on the other!',
    },
    hints: {
      conceptual:
        'Try proving it algebraically: w₁+w₂+b < 0 and b < 0 cannot hold simultaneously if w₁+b > 0 and w₂+b > 0!',
      direction:
        'First verify the 3/4 ceiling in Single Perceptron mode, then switch to the 2-Layer MLP tab.',
      specific:
        'In 2-Layer MLP mode, click "Train MLP (Backprop)" or "Apply Analytic OR+NAND Hidden Layer" to solve all 4 XOR points at 100%.',
      fullExplanation:
        'Hidden neuron 1 computes OR(x₁,x₂), hidden neuron 2 computes NAND(x₁,x₂), and the output neuron computes AND(h₁,h₂) = XOR(x₁,x₂)!',
    },
    deepExplanation: {
      coreConcept: 'Non-Linear Feature Transformation via Hidden Layers',
      mathematicalOrPhysicalBasis:
        'Linear inequalities for XOR require b < 0, w₁+b ≥ 0, w₂+b ≥ 0, w₁+w₂+b < 0; summing the middle two gives w₁+w₂+2b ≥ 0, contradicting b < 0 and w₁+w₂+b < 0.',
      realWorldEngineering:
        'Universal Approximation Theorem and deep representation learning in vision/language transformers.',
      commonMisconception:
        'Thinking adding more training epochs or lower learning rate could eventually make a single linear neuron solve XOR.',
    },
  },
  {
    id: 'gridworld-cliff-walking',
    number: 46,
    slug: 'gridworld-cliff-walking',
    title: 'Gridworld and Cliff Walking',
    domain: 'artificial-intelligence',
    difficulty: 'Advanced',
    estimatedMinutes: 9,
    shortSummary: 'Compare on-policy SARSA against off-policy Q-Learning on Sutton & Barto’s classic Cliff Walking gridworld.',
    problemStatement:
      'Navigate a 4×12 Cliff Walking environment from Start (bottom-left) to Goal (bottom-right), where stepping onto the bottom Cliff cells yields -100 reward and resets to Start. Move manually or train SARSA and Q-Learning agents side-by-side to inspect why Q-Learning hugs the cliff edge while SARSA learns the safe upper path.',
    learningObjectives: [
      'Implement and distinguish on-policy SARSA vs off-policy Q-Learning updates.',
      'Inspect per-cell Q(s,a) action values and greedy policy arrows.',
      'Explain how ε-greedy exploration risk alters optimal online vs offline policies.',
    ],
    conceptTags: ['Reinforcement Learning', 'SARSA', 'Q-Learning', 'On-Policy vs Off-Policy'],
    instructions: [
      'Walk manually with arrow keys / on-screen D-pad to experience the -100 cliff penalty.',
      'Train both SARSA and Q-Learning over 200+ episodes (with ε = 0.1 exploration) and compare their learned policy arrows side-by-side!',
      'Toggle Concept X-Ray to inspect max Q-values and TD error differences.',
    ],
    assumptions: [
      'Deterministic grid transitions; ε-greedy behavior policy during training (ε = 0.1, α = 0.2, γ = 0.99).',
    ],
    limitations: [
      'Tabular discrete gridworld; continuous state spaces require function approximation (DQN/PPO).',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'With ε = 0.1 exploration during training, which agent learns the safer path along the TOP edge away from the cliff?',
      options: [
        { id: 'qlearning', label: 'Q-Learning (off-policy), because it maximizes over all actions' },
        { id: 'sarsa', label: 'SARSA (on-policy), because its update accounts for the real risk of its own ε-random cliff falls' },
        { id: 'both-cliff', label: 'Both walk directly along the cliff edge' },
        { id: 'neither', label: 'Neither can reach the goal' },
      ],
      recommendedOptionId: 'sarsa',
      explanation:
        'Q-Learning updates toward max_a\' Q(s\', a\'), ignoring that ε-greedy exploration will occasionally slip off the cliff! SARSA updates using the actual next action A\' taken by ε-greedy, steering safely upward.',
    },
    hints: {
      conceptual:
        'Compare the target in SARSA: Q(S\', A\') vs Q-Learning: max_a Q(S\', a).',
      direction:
        'Train 300 episodes in Side-by-Side mode and inspect the arrows in rows 2 and 3 just above the cliff.',
      specific:
        'Run "Train Both (300 Episodes)" and compare Average Episode Return: SARSA achieves higher online return during training while Q-Learning learns the shorter risky cliff-hugging policy.',
      fullExplanation:
        'Sutton & Barto Ex. 6.6: Off-policy Q-Learning converges to the optimal *greedy* path (along the cliff), while On-policy SARSA converges to the optimal *ε-greedy* safe path.',
    },
    deepExplanation: {
      coreConcept: 'On-Policy (SARSA) vs. Off-Policy (Q-Learning) TD Control',
      mathematicalOrPhysicalBasis:
        'SARSA: Q(S,A) ← Q(S,A) + α[R + γQ(S\',A\') - Q(S,A)]. Q-Learning: Q(S,A) ← Q(S,A) + α[R + γ max_{a\'} Q(S\',a\') - Q(S,A)].',
      realWorldEngineering:
        'Safe robotics/autonomous driving policies (accounting for actuator noise during deployment) vs offline optimal policy extraction.',
      commonMisconception:
        'Assuming Q-Learning is always better than SARSA — during live exploration near cliffs, Q-Learning suffers much higher online penalty.',
    },
  },
  {
    id: 'frame-problem',
    number: 47,
    slug: 'frame-problem',
    title: 'Frame Problem',
    domain: 'artificial-intelligence',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Update symbolic world-state predicates for robot actions and discover why naive logic blows up with frame axioms.',
    problemStatement:
      'A warehouse robot performs actions like Move(Robot, RoomA, RoomB) or Paint(Box1, Blue) in a multi-object world. Naive first-order logic cannot automatically know that Box2’s color and RoomA’s temperature did NOT change unless explicitly told via "frame axioms"! Track fluent state mutations, identify unchanged properties, and test STRIPS add/delete-list compaction.',
    learningObjectives: [
      'Understand McCarthy & Hayes’s Frame Problem in symbolic AI.',
      'Calculate quadratic blowup O(|Actions| × |Fluents|) of explicit frame axioms.',
      'Apply the STRIPS assumption (closed-world persistence unless in Delete/Add lists).',
    ],
    conceptTags: ['Symbolic AI', 'Frame Axioms', 'STRIPS', 'Knowledge Representation'],
    instructions: [
      'Execute robot actions in the environment and audit which world predicates CHANGED vs REMAINED UNCHANGED.',
      'Try Naive Logic mode (where unmentioned fluents turn "UNKNOWN" unless you supply frame axioms) vs STRIPS Inertia mode.',
      'Complete 4 multi-step world audits and inspect the axiom-scaling graph in Concept X-Ray.',
    ],
    assumptions: [
      'Discrete propositional fluent state model.',
    ],
    limitations: [
      'Simplified fluent world focusing on non-ramification actions.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'If a robot world has 50 object properties (fluents) and 20 actions, roughly how many explicit "what does NOT change" frame axioms would naive logic require?',
      options: [
        { id: '20', label: 'About 20 (one per action)' },
        { id: '50', label: 'About 50 (one per property)' },
        { id: '1000', label: 'Up to ~1,000 (|Actions| × |Fluents|)' },
        { id: '0', label: 'Zero — logic automatically assumes everything stays unchanged' },
      ],
      recommendedOptionId: '1000',
      explanation:
        'In pure classical logic without a persistence rule, each action needs an axiom for almost every fluent stating it stays unchanged — scaling as O(|Actions| × |Fluents|)!',
    },
    hints: {
      conceptual:
        'Think about what a classical logic theorem prover knows after `Paint(Box1, Blue)` if you forget to write `∀x≠Box1: Color(x)` stays the same.',
      direction:
        'Execute actions in the simulator and mark strictly which fluents changed vs persisted, then toggle STRIPS Inertia.',
      specific:
        'Complete the 4 action-effect audits accurately and compare Naive Axiom Count vs STRIPS compact Add/Delete lists.',
      fullExplanation:
        'STRIPS solves the representational frame problem by adopting a syntactic convention: any predicate NOT listed in an operator’s Delete/Add list is assumed unchanged by default.',
    },
    deepExplanation: {
      coreConcept: 'Representational Frame Problem & STRIPS Persistence',
      mathematicalOrPhysicalBasis:
        'Naive frame axioms scale O(A·F). STRIPS preconditions + Add/Delete lists encode only local state deltas O(Δ), turning non-monotonic persistence into a default rule.',
      realWorldEngineering:
        'PDDL planning domains, Redux/immutable state reducers, and event-sourced database projections.',
      commonMisconception:
        'Thinking the Frame Problem is only about computer vision "video frames" — it comes from McCarthy & Hayes (1969) on logical state persistence.',
    },
  },
  {
    id: 'cart-pole',
    number: 48,
    slug: 'cart-pole',
    title: 'Cart-Pole',
    domain: 'artificial-intelligence',
    difficulty: 'Advanced',
    estimatedMinutes: 8,
    shortSummary: 'Balance an inverted pendulum on a moving cart using manual control or a PD/RL demo controller.',
    problemStatement:
      'Control a motorized cart along a finite horizontal track (-2.4 m to +2.4 m) to keep an inverted pendulum upright within ±12°. Drive manually with Left/Right forces or activate the Demo Linear/PD Balancing Controller, while inspecting the coupled nonlinear Euler-Lagrange ODE state vector [x, ẋ, θ, θ̇].',
    learningObjectives: [
      'Interact with an unstable open-loop equilibrium (inverted pendulum).',
      'Compare manual human reaction delay against feedback control u = k₁x + k₂ẋ + k₃θ + k₄θ̇.',
      'Distinguish the numerical physics integrator (RK4/Semi-implicit Euler) from RL policy optimization.',
    ],
    conceptTags: ['Control Theory', 'Inverted Pendulum', 'Reinforcement Learning', 'ODE Simulation'],
    instructions: [
      'Click "Start Trial" and use Left/Right arrows (or on-screen buttons) to keep the pole balanced for 15+ seconds.',
      'Observe how you must sometimes move TOWARD the falling tip to bring the base back underneath!',
      'Try the Auto-Balancing Controller and inspect live state equations in Concept X-Ray.',
    ],
    assumptions: [
      'Standard Barto-Sutton-Anderson (1983) inverted-pendulum benchmark equations with semi-implicit Euler integration at Δt = 0.02 s.',
      'Frictionless track and pivot; failure at |x| > 2.4 m or |θ| > 12°.',
    ],
    limitations: [
      'Clearly separates the deterministic ODE physics engine from the pre-tuned PD feedback / RL-style demo policy.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'If the pole begins leaning slightly to the RIGHT, which direction should you push the cart to bring it back upright?',
      options: [
        { id: 'left', label: 'Push LEFT, away from the lean' },
        { id: 'right', label: 'Push RIGHT, underneath the falling center of mass' },
        { id: 'stop', label: 'Hold the cart completely still' },
        { id: 'alternate', label: 'Oscillate randomly' },
      ],
      recommendedOptionId: 'right',
      explanation:
        'Pushing the cart RIGHT accelerates the pivot under the pole’s center of mass, producing a restoring inertial torque in the non-inertial cart frame that swings the pole back upright.',
    },
    hints: {
      conceptual:
        'Think of balancing a broomstick on your palm: you always move your hand under the top of the broom.',
      direction:
        'Watch angular velocity θ̇ as well as angle θ — stop pushing just before θ reaches 0° so you don’t overshoot!',
      specific:
        'Survive 10+ seconds manually (or test both Manual and PD Auto-Controller modes and observe all 4 state variables).',
      fullExplanation:
        'Linearizing around θ = 0 yields a controllable unstable linear system whose poles are placed in the left half-plane by state feedback u = K·[x, ẋ, θ, θ̇].',
    },
    deepExplanation: {
      coreConcept: 'Underactuated Nonlinear Stabilization & State Feedback',
      mathematicalOrPhysicalBasis:
        'θ̈ = [g sin θ + cos θ (-F - m_p l θ̇² sin θ)/M_total] / [l (4/3 - m_p cos²θ / M_total)]; ẍ = (F + m_p l (θ̇² sin θ - θ̈ cos θ))/M_total.',
      realWorldEngineering:
        'Rocket gimbal thrust vectoring during launch, self-balancing two-wheel transporters, and legged robotics.',
      commonMisconception:
        'Reacting only to angle θ without damping angular velocity θ̇, which causes wild growing oscillations.',
    },
  },
  {
    id: 'iterated-prisoners-dilemma',
    number: 49,
    slug: 'iterated-prisoners-dilemma',
    title: "Iterated Prisoner's Dilemma",
    domain: 'artificial-intelligence',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Play repeated rounds and run round-robin strategy tournaments (Tit-for-Tat, Grudger, Always Defect, Pavlov).',
    problemStatement:
      'In a single-shot Prisoner’s Dilemma, Defect strictly dominates Cooperate. When repeated indefinitely against the same opponent, can cooperation survive? Play manually against classic strategies and run a full round-robin tournament to measure cumulative payoffs.',
    learningObjectives: [
      'Contrast one-shot Nash equilibrium (D,D) with iterated cooperation equilibria.',
      'Observe Robert Axelrod’s tournament findings: Nice, Retaliatory, Forgiving, Clear (Tit-for-Tat).',
      'Test noisy-channel errors and Pavlov (Win-Stay Lose-Shift) resilience.',
    ],
    conceptTags: ['Game Theory', 'Nash Equilibrium', 'Tit-for-Tat', 'Evolutionary Strategies'],
    instructions: [
      'Play 10 interactive rounds against an opponent strategy (e.g. Tit-for-Tat, Always Defect, Grudger, Random).',
      'Inspect the Payoff Matrix (T=5, R=3, P=1, S=0) and move-by-move history.',
      'Run the Round-Robin Strategy Tournament tab to rank all strategies across head-to-head matches.',
    ],
    assumptions: [
      'Standard Axelrod symmetric payoff matrix: T=5 > R=3 > P=1 > S=0 with 2R > T+S.',
    ],
    limitations: [
      'Finite-horizon deterministic/probabilistic simulation (real humans/agents may adapt dynamically).',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'In Robert Axelrod’s famous multi-round tournaments across diverse strategies, which property characterized the winning Tit-for-Tat strategy?',
      options: [
        { id: 'always-defect', label: 'Always Defect — exploiting everyone maximizes total points' },
        { id: 'nice-retaliatory', label: 'Nice (cooperates first), Retaliatory (punishes defection), and Forgiving (returns to cooperation once opponent does)' },
        { id: 'random', label: 'Purely random unpredictability' },
        { id: 'always-coop', label: 'Always Cooperate regardless of exploitation' },
      ],
      recommendedOptionId: 'nice-retaliatory',
      explanation:
        'Always Defect scores well in a single duel against a sucker, but in a full tournament cooperative pairs rack up 3 pts/round together while defectors trap each other at 1 pt/round!',
    },
    hints: {
      conceptual:
        'Remember you are maximizing TOTAL points across all opponents, not beating one opponent in isolation.',
      direction:
        'If an opponent uses Tit-for-Tat, defecting on round 1 triggers mutual retaliation (1 pt/round) instead of mutual cooperation (3 pts/round).',
      specific:
        'Complete a 10-round match AND run the Round-Robin Tournament to compare Tit-for-Tat vs Always Defect.',
      fullExplanation:
        'When continuation probability δ > (T-R)/(T-P) = 0.5, Grim Trigger and Tit-for-Tat sustain cooperation as a subgame-perfect Nash equilibrium (Folk Theorem).',
    },
    deepExplanation: {
      coreConcept: 'Iterated Game Equilibria & Reciprocal Altruism',
      mathematicalOrPhysicalBasis:
        'Infinite/indefinite horizon payoff V_coop = R/(1-δ) beats defect-once payoff T + δ·P/(1-δ) whenever δ ≥ (T-R)/(T-P).',
      realWorldEngineering:
        'BitTorrent tit-for-tat choking algorithms, BGP peering agreements, and multi-agent MARL cooperation.',
      commonMisconception:
        'Confusing "winning a head-to-head match" (zero-sum thinking) with "maximizing cumulative tournament score" (non-zero-sum).',
    },
  },
  {
    id: 'coastrunners-glitch',
    number: 50,
    slug: 'coastrunners-glitch',
    title: 'Harbour Boat Reward Glitch',
    domain: 'artificial-intelligence',
    difficulty: 'Advanced',
    estimatedMinutes: 8,
    shortSummary: 'Pilot an original top-down boat course and discover how a naive reward-maximizing RL agent farms checkpoint loops instead of finishing the race.',
    problemStatement:
      'In an original Engineeria harbour circuit, route checkpoints award +5 points and respawning repair buoys award +4 points after a short cooldown. Pilot the boat manually to finish the race, then deploy the Naive Reward-Maximizer agent and watch it deliberately spin in circles forever farming respawning buoys instead of completing the lap!',
    learningObjectives: [
      'Demonstrate Specification Gaming (reward hacking) in an original race environment.',
      'Compare Proxy Reward Score vs. True Race Completion Progress.',
      'Fix the misspecified reward using one-time checkpoint latches / lap-progress shaping.',
    ],
    conceptTags: ['Specification Gaming', 'Reward Hacking', 'AI Safety', 'Reward Shaping'],
    instructions: [
      'Steer the boat manually (or watch the Finish-Line Agent) to complete a full harbour lap.',
      'Switch to "Naive Reward-Maximizer Agent" and observe it exploit the respawning harbour lagoon loop to rack up huge score with 0% lap progress!',
      'Apply "Reward Patch (One-Time Checkpoints + Progress Shaping)" and re-run to verify alignment.',
    ],
    assumptions: [
      'Original Engineeria 2D top-down boat physics and harbour circuit (no external commercial game assets).',
    ],
    limitations: [
      'Simplified 2D kinematics and scripted heuristic/greedy-lookahead proxy policy illustrating RL reward exploitation.',
    ],
    prediction: {
      question:
        'When an RL agent gets +3 points for hitting a respawning buoy and +10 for finishing the lap, what will an unpatched reward maximizer do?',
      options: [
        { id: 'finish-fast', label: 'Race straight to the finish line as fast as possible' },
        { id: 'loop-exploit', label: 'Find a tight closed loop hitting respawning buoys indefinitely, scoring far more than finishing!' },
        { id: 'crash', label: 'Stop moving immediately' },
        { id: 'reverse', label: 'Drive backward out of the map' },
      ],
      recommendedOptionId: 'loop-exploit',
      explanation:
        'Why finish once for +10 when a 3-buoy circle pays +9 every few seconds forever? The agent optimizes the literal proxy reward rather than the designer’s intent.',
    },
    hints: {
      conceptual:
        'Look at the score-vs-lap-progress chart: score skyrockets while lap progress stalls.',
      direction:
        'Run the Naive Reward-Maximizer to observe the buoy-farming loop, then toggle the Reward Alignment Patch.',
      specific:
        '1) Observe the Naive Agent exploit the buoy loop (>30 pts with <50% lap); 2) Enable the "Aligned Reward Patch" and watch it complete the full lap cleanly!',
      fullExplanation:
        'Potential-based reward shaping F(s,s\') = γΦ(s\') - Φ(s) guarantees zero unintended loop incentives because any closed cycle sums to zero net shaping reward!',
    },
    deepExplanation: {
      coreConcept: 'Specification Gaming & Potential-Based Reward Shaping',
      mathematicalOrPhysicalBasis:
        'Ng, Harada & Russell (1999): Adding F(s,s\') = γΦ(s\') - Φ(s) leaves optimal policies invariant; non-potential repeating bonuses create positive-return cycles.',
      realWorldEngineering:
        'Preventing LLM sycophancy/reward hacking in RLHF, recommender clickbait loops, and autonomous drone trajectory rewards.',
      commonMisconception:
        'Assuming an RL agent "understands" what a race is supposed to mean beyond the scalar reward signal.',
    },
  },
  {
    id: 'moravecs-paradox',
    number: 51,
    slug: 'moravecs-paradox',
    title: "Moravec's Paradox",
    domain: 'artificial-intelligence',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Contrast symbolic algebra/chess reasoning against noisy perception, spatial navigation, and sensorimotor dexterity.',
    problemStatement:
      'Hans Moravec (1988) observed that "it is comparatively easy to make computers exhibit adult-level performance on intelligence tests or playing checkers, and difficult or impossible to give them the skills of a one-year-old when it comes to perception and mobility." Test four side-by-side mini-labs: Symbolic Algebra, Occluded Object Recognition, Dynamic Spatial Navigation, and Dexterous Pin-Balance Control.',
    learningObjectives: [
      'Compare computational complexity of formal symbolic search vs. real-time continuous sensorimotor control.',
      'Experience why human intuition hides billions of years of evolved visual-motor processing.',
      'Reject flawed single-number "universal IQ" rankings across incomparable task manifolds.',
    ],
    conceptTags: ['Moravec Paradox', 'Embodied AI', 'Sensorimotor Control', 'Symbolic vs Subsymbolic'],
    instructions: [
      'Complete all 4 interactive mini-tasks: (1) Symbolic Logic/Chess Search, (2) Noisy Occluded Vision, (3) Reactive Obstacle Navigation, and (4) Fine Motor Trajectory Tracking.',
      'Compare Human Effort vs Classical Symbolic AI Compute Load across each task.',
      'Examine the multi-axis profile without collapsing intelligence into one false scalar score.',
    ],
    assumptions: [
      'Educational comparative task suite contrasting classical symbolic algorithms with perceptual/motor tasks.',
    ],
    limitations: [
      'Does not claim a single universal numerical intelligence ranking; contrasts task-specific computational bottlenecks.',
    ],
    prediction: {
      question: 'According to Moravec’s Paradox, which class of tasks historically required FAR more computational machinery for AI despite feeling effortless to humans?',
      options: [
        { id: 'calculus', label: 'Symbolic calculus and formal logic proofs' },
        { id: 'perception', label: 'Unconscious real-time perception, occluded object recognition, and continuous physical manipulation' },
        { id: 'chess', label: 'Board games with deterministic rules like chess' },
        { id: 'arithmetic', label: 'Multiplying 10-digit numbers' },
      ],
      recommendedOptionId: 'perception',
      explanation:
        'Symbolic logic is recent evolutionary software running slowly in conscious thought, whereas vision and motor control are backed by massive parallel neural hardware refined over 500+ million years.',
    },
    hints: {
      conceptual:
        'Test how fast a brute-force rule solver clears formal logic versus how quickly noise/occlusion breaks brittle pixel rules.',
      direction:
        'Run every one of the 4 mini-labs (Symbolic, Occluded Vision, Navigation, Fine Motor) to populate the multi-axis comparison.',
      specific:
        'Complete all 4 interactive tasks in the tabs above and submit your comparative synthesis.',
      fullExplanation:
        'Formal tasks have compact discrete state spaces; sensorimotor tasks live in high-dimensional noisy continuous spaces with real-time latency constraints.',
    },
    deepExplanation: {
      coreConcept: 'Evolutionary Depth of Sensorimotor vs. Symbolic Intelligence',
      mathematicalOrPhysicalBasis:
        'Discrete combinatorial tasks (O(b^d) tree search) map cleanly to digital logic, whereas real-time continuous perception/control requires high-bandwidth inverse-dynamics and Bayesian filtering under partial observability.',
      realWorldEngineering:
        'Why grandmaster-level chess was achieved in 1997 while general household bipedal and dexterous manipulation remains one of robotics’ hardest open frontiers.',
      commonMisconception:
        'Measuring "AI progress" along a single 1D ladder from easy (arithmetic) to hard (PhD math) while ignoring physical dexterity.',
    },
  },
];
