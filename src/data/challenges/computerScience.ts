import type { ChallengeMeta } from '@/types/challenge';

export const COMPUTER_SCIENCE_CHALLENGES: ChallengeMeta[] = [
  {
    id: 'travelling-salesman',
    number: 11,
    slug: 'travelling-salesman',
    title: 'Travelling Salesman Problem',
    domain: 'computer-science',
    difficulty: 'Advanced',
    estimatedMinutes: 9,
    shortSummary: 'Construct shortest closed tours across city networks and compare nearest-neighbor heuristics against exact DP/brute force.',
    problemStatement:
      'Given a set of N cities and Euclidean distances between every pair, find the shortest closed tour that visits each city exactly once and returns to the origin. Compare your manual tour against Greedy Nearest Neighbor and exact Held-Karp/brute-force optima.',
    learningObjectives: [
      'Experience combinatorial growth of (N-1)!/2 tours.',
      'Observe how greedy nearest-neighbor choices create expensive final closing edges.',
      'Compare exact brute-force/DP solutions (N ≤ 9) with heuristics (N > 9).',
    ],
    conceptTags: ['NP-Hard', 'Combinatorial Optimization', 'Heuristics', 'Nearest Neighbor'],
    instructions: [
      'Click cities in sequence on the interactive map to build a closed tour.',
      'Compare your tour length against the Greedy Nearest Neighbor and Exact Optimum (for N ≤ 9).',
      'Switch to Custom Mode to configure 5 to 14 cities or regenerate random maps.',
    ],
    assumptions: [
      'Symmetric 2D Euclidean metric distances.',
      'Complete graph (direct travel allowed between any two cities).',
    ],
    limitations: [
      'Exact solver runs on ≤ 9 cities to avoid exponential browser freeze; larger instances display Nearest Neighbor + 2-opt improvement.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'Does the Nearest-Neighbor greedy algorithm always produce the shortest possible tour?',
      options: [
        { id: 'yes', label: 'Yes, picking the closest city each step is always optimal' },
        { id: 'no', label: 'No, short early steps can force long crossover edges later' },
        { id: 'only-even', label: 'Only when the number of cities is even' },
        { id: 'exact', label: 'It matches exact brute force within 1% always' },
      ],
      recommendedOptionId: 'no',
      explanation:
        'Greedy local choices lack global lookahead and frequently leave isolated nodes that require huge backtracking edges to close the loop.',
    },
    hints: {
      conceptual:
        'Optimal Euclidean TSP tours never cross themselves! Untangling crossings always shortens the tour.',
      direction:
        'Trace the outer convex hull of the city cluster first, dipping inward smoothly to absorb interior cities.',
      specific:
        'If two edges intersect like an X, swapping their endpoints (2-opt) strictly reduces total Euclidean distance by the triangle inequality.',
      fullExplanation:
        'TSP is NP-hard: exact search scales super-exponentially. For small N we compute exact optimum; for larger N, hull-following + 2-opt edge uncrossing gets close to optimal.',
    },
    deepExplanation: {
      coreConcept: 'NP-Hardness, Exact Search vs. Local Search Heuristics',
      mathematicalOrPhysicalBasis:
        'There are (N-1)!/2 distinct undirected Hamiltonian cycles. Held-Karp dynamic programming lowers brute force O(N!) to O(N²·2^N).',
      realWorldEngineering:
        'Used in PCB drill-head routing, DNA sequencing, delivery fleet dispatch, and semiconductor lithography.',
      commonMisconception:
        'Believing local greedy decisions compose into a global shortest tour.',
    },
  },
  {
    id: 'dining-philosophers',
    number: 12,
    slug: 'dining-philosophers',
    title: 'Dining Philosophers',
    domain: 'computer-science',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Simulate 5 concurrent philosophers competing for shared forks to trigger deadlock and fix it with resource ordering.',
    problemStatement:
      'Five philosophers alternate between Thinking and Eating at a circular table with 5 shared forks (one between each pair). A philosopher needs both adjacent forks to eat. Observe how naive left-then-right locking deadlocks, and compare resource hierarchy, arbitrator, and asymmetric strategies.',
    learningObjectives: [
      'Identify the four Coffman conditions for deadlock.',
      'Differentiate deadlock (global stall) from starvation (perpetual exclusion).',
      'Apply Dijkstra’s resource hierarchy to break circular wait.',
    ],
    conceptTags: ['Concurrency', 'Deadlock', 'Starvation', 'Resource Ordering'],
    instructions: [
      'Run the simulation in "Naive (Left-then-Right)" mode until a circular deadlock occurs.',
      'Inspect the wait-for cycle in Concept X-Ray.',
      'Switch to "Resource Hierarchy" or "Waiter Arbitrator" and run 30+ ticks deadlock-free to complete the lab.',
    ],
    assumptions: [
      'Discrete tick scheduler with configurable contention probability.',
      'Forks are non-preemptive mutexes.',
    ],
    limitations: [
      'Deterministic/seeded tick-step concurrency model rather than OS kernel threads.',
    ],
    supportsReverseMode: true,
    prediction: {
      question: 'What happens if all 5 philosophers simultaneously pick up their LEFT fork and wait for their RIGHT fork?',
      options: [
        { id: 'starve', label: 'One philosopher eats while four wait' },
        { id: 'deadlock', label: 'Total Deadlock — everyone holds 1 fork and waits forever' },
        { id: 'livelock', label: 'They drop forks automatically' },
        { id: 'success', label: 'They share forks concurrently' },
      ],
      recommendedOptionId: 'deadlock',
      explanation:
        'Mutual exclusion, hold-and-wait, no preemption, and circular wait all hold simultaneously — producing a permanent cycle in the resource-allocation graph.',
    },
    hints: {
      conceptual:
        'Deadlock requires a cycle in who-is-waiting-for-whom.',
      direction:
        'Break the symmetry! Either number the forks and require picking the lower-numbered fork first, or limit concurrent diners to 4.',
      specific:
        'Trigger Deadlock in Naive mode first, then switch to "Resource Hierarchy" (breaks Circular Wait) or "Waiter Arbitrator" (limits diners) and run.',
      fullExplanation:
        'By enforcing a global lock order (pick lower-index fork first), Philosopher 4 reaches for Fork 0 before Fork 4, breaking the circular wait cycle mathematically.',
    },
    deepExplanation: {
      coreConcept: 'Coffman Deadlock Conditions & Lock Ordering',
      mathematicalOrPhysicalBasis:
        'A cycle in the Wait-For Graph is necessary and sufficient for single-instance resource deadlock. Total ordering on resources turns the directed Wait-For Graph into a DAG.',
      realWorldEngineering:
        'Database transaction lock managers, OS kernel mutex hierarchies, and distributed microservice lock leases.',
      commonMisconception:
        'Thinking that deadlock and starvation are identical; starvation can occur even when the system as a whole keeps making progress.',
    },
  },
  {
    id: 'byzantine-generals',
    number: 13,
    slug: 'byzantine-generals',
    title: 'Byzantine Generals',
    domain: 'computer-science',
    difficulty: 'Expert',
    estimatedMinutes: 10,
    shortSummary: 'Explore distributed consensus under traitor nodes that send conflicting Attack/Retreat messages.',
    problemStatement:
      'Loyal generals surrounding a city must agree on a unified plan (ATTACK or RETREAT) over point-to-point messages, despite traitorous generals who may send conflicting orders to different peers. Experiment with N generals and f traitors using Lamport-Shostak-Pease oral messages.',
    learningObjectives: [
      'Test why 3 generals cannot tolerate 1 traitor (N ≥ 3f + 1 bound).',
      'Trace multi-round message forwarding and majority voting.',
      'Distinguish crash faults from arbitrary Byzantine equivocation.',
    ],
    conceptTags: ['Distributed Consensus', 'BFT', 'Fault Tolerance', 'Equivocation'],
    instructions: [
      'Configure total Generals N (3–7) and Traitors f (0–2) and choose the Commander’s initial order.',
      'Step through the Oral Message rounds to inspect conflicting messages sent by traitors.',
      'Verify consensus success when N ≥ 3f + 1 vs failure when N ≤ 3f.',
    ],
    assumptions: [
      'Authenticated synchronous rounds (no forged sender identity, messages arrive within round).',
      'Traitors may send arbitrary conflicting values ("ATTACK" to one, "RETREAT" to another).',
    ],
    limitations: [
      'Educational synchronous oral-message protocol OM(f); real blockchains/aerospace systems use asynchronous/cryptographic BFT variants like PBFT or HotStuff.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'With 1 traitor using unforgeable-sender oral messages, what is the minimum total number of generals N needed to guarantee loyal consensus?',
      options: [
        { id: '3', label: '3 generals (2 loyal vs 1 traitor)' },
        { id: '4', label: '4 generals (N ≥ 3f + 1)' },
        { id: '5', label: '5 generals' },
        { id: '2', label: '2 generals' },
      ],
      recommendedOptionId: '4',
      explanation:
        'With 3 generals and 1 traitor, a loyal lieutenant cannot tell whether the commander is a traitor or the other lieutenant is lying. N = 3(1) + 1 = 4 is both necessary and sufficient.',
    },
    hints: {
      conceptual:
        'Try N = 3, f = 1 first and watch why a loyal lieutenant sees a 1–1 tie.',
      direction:
        'Increase N to 4 while keeping f = 1 so loyal nodes outnumber equivocating voices 3 to 1.',
      specific:
        'Run both an invalid case (N=3, f=1) and a fault-tolerant case (N=4, f=1) through all message rounds to verify the 3f+1 bound.',
      fullExplanation:
        'Lamport-Shostak-Pease Theorem: Oral message consensus requires N ≥ 3f + 1. With N=4, f=1, if the commander is a traitor sending mixed values, the 3 lieutenants relay and take majority vote, converging identically.',
    },
    deepExplanation: {
      coreConcept: 'Byzantine Fault Tolerance (N ≥ 3f + 1)',
      mathematicalOrPhysicalBasis:
        'Without unforgeable cryptographic signatures, f traitors can mask themselves identically to f loyal nodes, requiring N - f > 2f ⇒ N ≥ 3f + 1.',
      realWorldEngineering:
        'Aircraft fly-by-wire voting computers, BFT consensus protocols, and satellite fault-tolerant state machines.',
      commonMisconception:
        'Assuming simple majority (2f + 1) suffices against arbitrary malicious equivocation.',
    },
  },
  {
    id: 'halting-problem',
    number: 14,
    slug: 'halting-problem',
    title: 'Halting Problem',
    domain: 'computer-science',
    difficulty: 'Advanced',
    estimatedMinutes: 9,
    shortSummary: 'Step through terminating and non-terminating programs, then construct Turing’s diagonalization contradiction.',
    problemStatement:
      'Analyze concrete programs in an interactive execution stepper, classify whether they halt or loop forever, and then step through Alan Turing’s self-referential Paradox Machine D(P) to prove why no universal halting decider H(P, I) can exist.',
    learningObjectives: [
      'Distinguish bounded loops, diverging loops, and open problems like Collatz.',
      'Understand why simulating for a finite timeout cannot decide halting in general.',
      'Follow the diagonalization contradiction D(D) step by step.',
    ],
    conceptTags: ['Computability', 'Undecidability', 'Diagonalization', 'Turing Machines'],
    instructions: [
      'Inspect and step-execute each sample program to observe its execution trace and classify it (Halts vs Loops).',
      'Switch to the Diagonalization Lab and feed machine D into itself: D(D).',
      'Observe the logical contradiction regardless of whether H(D, D) predicts Halts or Loops.',
    ],
    assumptions: [
      'Programs operate on unbounded integer/tape memory (Turing-complete model).',
      'We never claim to implement a general halting solver; we demonstrate why one is mathematically impossible.',
    ],
    limitations: [
      'Bounded execution visualizer pauses after a step cap to keep the browser responsive.',
    ],
    prediction: {
      question:
        'Suppose a universal halting decider H(P, x) existed. Define D(P): if H(P, P) says "Halts", loop forever; else halt. What happens when we run D(D)?',
      options: [
        { id: 'halts', label: 'D(D) cleanly halts and H was right' },
        { id: 'loops', label: 'D(D) loops forever and H was right' },
        { id: 'contradiction', label: 'Logical contradiction — H’s answer is always inverted by D' },
        { id: 'timeout', label: 'D(D) throws a syntax error' },
      ],
      recommendedOptionId: 'contradiction',
      explanation:
        'If H(D, D) = Halts, D loops forever; if H(D, D) = Loops, D immediately halts. Therefore no total computable function H can exist.',
    },
    hints: {
      conceptual:
        'A finite-step simulator can confirm halting when a program stops, but can never prove a slow loop will never stop.',
      direction:
        'Classify all 4 sample programs first, then step through the Paradox Machine D(P) tab.',
      specific:
        'In the Diagonalization tab, toggle H(D,D) between "Predicts HALTS" and "Predicts LOOPS" to see D do the exact opposite in both branches.',
      fullExplanation:
        'Turing’s diagonalization proves the Halting Problem is undecidable (recursively enumerable, not recursive). Static analyzers must therefore be conservative (sound approximations, not complete deciders).',
    },
    deepExplanation: {
      coreConcept: 'Undecidability via Cantor-Turing Diagonalization',
      mathematicalOrPhysicalBasis:
        'Suppose H(P, x) ∈ {0,1} decides halting for all program encodings P. Constructing D(P) = while(H(P,P)==1){} yields D(D) halts ⇔ H(D,D)=0 ⇔ D(D) does not halt, a contradiction.',
      realWorldEngineering:
        'Explains Rice’s Theorem and why compilers, linters, and security analyzers cannot perfectly decide all semantic properties without false positives or false negatives.',
      commonMisconception:
        'Thinking "just run the program for a billion steps" solves the halting problem.',
    },
  },
  {
    id: 'knapsack-problem',
    number: 15,
    slug: 'knapsack-problem',
    title: 'Knapsack Problem',
    domain: 'computer-science',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Pack high-value engineering modules into a weight-constrained payload and compare greedy vs 0/1 DP.',
    problemStatement:
      'You are configuring an orbital payload with a strict weight limit W. Each candidate component has a discrete integer weight w_i and mission value v_i. Pack a subset maximizing total value without exceeding capacity, and inspect the 2D 0/1 Dynamic Programming table.',
    learningObjectives: [
      'Construct and read a 0/1 knapsack DP table dp[i][w].',
      'See why greedy value-to-weight sorting fails for indivisible 0/1 items.',
      'Understand pseudo-polynomial time O(nW).',
    ],
    conceptTags: ['Dynamic Programming', '0/1 Knapsack', 'Greedy Counterexample', 'Combinatorics'],
    instructions: [
      'Toggle items in or out of the payload bay while staying at or below Weight Capacity.',
      'Compare your current value against Greedy (by Value/Weight ratio) and the true 0/1 DP optimum.',
      'Open Concept X-Ray to inspect every cell of the DP recurrence matrix.',
    ],
    assumptions: [
      'Items are indivisible (0/1: either packed whole or left behind).',
      'Weights are positive integers.',
    ],
    limitations: [
      'Pseudo-polynomial O(nW) scales with numeric capacity W rather than bit-length log(W).',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'If Capacity = 10 kg and items are (6kg, $60), (5kg, $45), (5kg, $45), does picking highest value-per-kg first give the best 0/1 solution?',
      options: [
        { id: 'yes', label: 'Yes — 6kg ($60) has ratio 10 $/kg so it is optimal' },
        { id: 'no', label: 'No — taking both 5kg items gives $90 vs $60' },
        { id: 'equal', label: 'Both yield the same total value' },
        { id: 'invalid', label: 'The 5kg items exceed capacity' },
      ],
      recommendedOptionId: 'no',
      explanation:
        'Greedy takes (6kg, $60) leaving 4kg unusable waste. 0/1 DP takes both 5kg items for $90 total.',
    },
    hints: {
      conceptual:
        'High value-density items can waste leftover capacity if items cannot be split.',
      direction:
        'Use Concept X-Ray to view the dp[i][w] table and trace backwards from dp[N][W].',
      specific:
        'At row i and capacity w, item i is included if dp[i][w] > dp[i-1][w], meaning v_i + dp[i-1][w - w_i] beat skipping it.',
      fullExplanation:
        'Recurrence: dp[i][w] = max(dp[i-1][w], v_i + dp[i-1][w - w_i]) for w ≥ w_i. Backtracking recovers the exact optimal subset.',
    },
    deepExplanation: {
      coreConcept: 'Optimal Substructure in 0/1 Dynamic Programming',
      mathematicalOrPhysicalBasis:
        'Each subproblem dp[i][w] depends only on row i-1, yielding O(nW) time and O(nW) (or O(W)) space.',
      realWorldEngineering:
        'Capital budgeting, cloud VM bin-packing, satellite payload allocation, and compiler register spilling.',
      commonMisconception:
        'Confusing fractional knapsack (where greedy ratio is optimal) with discrete 0/1 knapsack (NP-complete).',
    },
  },
  {
    id: 'tower-of-hanoi',
    number: 16,
    slug: 'tower-of-hanoi',
    title: 'Tower of Hanoi',
    domain: 'computer-science',
    difficulty: 'Foundational',
    estimatedMinutes: 6,
    shortSummary: 'Transfer a stack of disks across three pegs without placing a larger disk atop a smaller one.',
    problemStatement:
      'Move all N disks (default 4, configurable 3–7) from Peg A to Peg C using Peg B as auxiliary. You may move only one top disk at a time and may never place a larger disk on top of a smaller disk. Achieve the optimal 2^N - 1 move count.',
    learningObjectives: [
      'Internalize recursive decomposition: T(n) = 2·T(n-1) + 1.',
      'Observe exponential O(2^n) scaling firsthand.',
      'Track recursive call stack depth in Concept X-Ray.',
    ],
    conceptTags: ['Recursion', 'Recurrence Relations', 'Exponential Scaling', 'Stack Frames'],
    instructions: [
      'Click a peg (or use keys 1, 2, 3) to pick up its top disk, then click a destination peg.',
      'Placing a larger disk on a smaller disk is invalid and blocked.',
      'Move the entire tower to Peg C in 2^N - 1 moves (15 moves for 4 disks).',
    ],
    assumptions: [
      'Only top disks are accessible (LIFO stack per peg).',
    ],
    limitations: [
      'Interactive disk count capped at 7 (127 optimal moves) for manual playability.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'What is the exact minimum number of moves needed to transfer 5 disks?',
      options: [
        { id: '15', label: '15 moves' },
        { id: '25', label: '25 moves' },
        { id: '31', label: '31 moves (2^5 - 1)' },
        { id: '32', label: '32 moves' },
      ],
      recommendedOptionId: '31',
      explanation:
        'Moving n disks requires moving n-1 disks to the helper peg, moving the largest disk (1), and moving n-1 disks onto it: T(n) = 2T(n-1) + 1 = 2^n - 1.',
    },
    hints: {
      conceptual:
        'To free the bottom disk, the top N-1 disks must first sit cleanly on the auxiliary peg.',
      direction:
        'For an even number of disks (e.g. 4), move the smallest disk A→B→C→A...; for odd (3 or 5), move A→C→B→A...',
      specific:
        'Alternate moving the smallest disk in its cyclic direction and making the only other legal move.',
      fullExplanation:
        'Hanoi(n, src, dst, aux): Hanoi(n-1, src, aux, dst); move(src→dst); Hanoi(n-1, aux, dst, src). Minimum moves = 2^n - 1.',
    },
    deepExplanation: {
      coreConcept: 'Divide-and-Conquer Recursion & Exponential Recurrence',
      mathematicalOrPhysicalBasis:
        'Solving T(n) = 2T(n-1) + 1 with T(1) = 1 telescopes to T(n) = Σ_{k=0}^{n-1} 2^k = 2^n - 1.',
      realWorldEngineering:
        'Backup tape rotation schedules, recursive tree traversal visualization, and state-space benchmark problems.',
      commonMisconception:
        'Losing parity of the first smallest-disk move, which wastes moves cycling in the wrong direction.',
    },
  },
  {
    id: 'sleeping-barber',
    number: 17,
    slug: 'sleeping-barber',
    title: 'Sleeping Barber',
    domain: 'computer-science',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Balance customer arrival rate, waiting-room chairs, and semaphore signaling to eliminate missed arrivals.',
    problemStatement:
      'A barber shop has 1 barber chair and K waiting-room chairs (adjustable). If no customers are waiting, the barber sleeps. An arriving customer wakes the barber if asleep, sits in a waiting chair if available, or leaves (missed arrival) if the waiting room is full. Tune parameters and inspect semaphore counters.',
    learningObjectives: [
      'Connect producer/consumer arrivals to counting semaphores (customers, barberReady, mutex).',
      'Observe queue saturation (M/M/1/K queueing behavior).',
      'Prevent lost wakeups and race conditions.',
    ],
    conceptTags: ['Semaphores', 'Queueing Theory', 'Synchronization', 'Lost Wakeup'],
    instructions: [
      'Adjust waiting-room capacity K, customer arrival interval, and haircut duration.',
      'Start the live simulation and monitor Waiting Queue, Barber State (Sleeping/Cutting), and Missed Customers.',
      'Tune the shop or enable proper semaphore synchronization to serve ≥ 10 customers with 0 missed arrivals (or inspect overload losses).',
    ],
    assumptions: [
      'Single server (1 barber), FIFO waiting queue of bounded capacity K.',
    ],
    limitations: [
      'Deterministic/jittered tick simulation representing OS semaphore transitions.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'If customers arrive faster than the barber cuts hair (arrival rate λ > service rate μ), what happens over time?',
      options: [
        { id: 'stable', label: 'The waiting room stabilizes half full' },
        { id: 'overflow', label: 'The waiting room fills to capacity K and subsequent arrivals are turned away' },
        { id: 'faster', label: 'The barber automatically speeds up' },
        { id: 'sleep', label: 'The barber falls asleep' },
      ],
      recommendedOptionId: 'overflow',
      explanation:
        'When arrival rate λ exceeds service rate μ, queue utilization ρ = λ/μ > 1, driving a bounded queue to saturation and dropping excess arrivals.',
    },
    hints: {
      conceptual:
        'Three synchronization primitives govern the shop: customers (counting), barber (binary/counting), and mutex (protecting freeSeats).',
      direction:
        'To serve customers without drops, either expand waiting-room chairs K for bursts or ensure service time ≤ average arrival interval.',
      specific:
        'Set Waiting Chairs ≥ 4 and Haircut Time ≤ Arrival Interval, then run the simulation until 10 customers complete service.',
      fullExplanation:
        'Classic Dijkstra semaphore solution uses: wait(mutex) → check freeSeats>0 → freeSeats-- → signal(customers) → signal(mutex) → wait(barber).',
    },
    deepExplanation: {
      coreConcept: 'Semaphore Rendezvous & Bounded Queue Saturation',
      mathematicalOrPhysicalBasis:
        'In an M/M/1/K queue, blocking probability depends on ρ = λ/μ and buffer size K. Synchronization requires atomic check-and-decrement under mutex.',
      realWorldEngineering:
        'Web server thread pools, network socket accept() backlogs, and GPU command queues.',
      commonMisconception:
        'Thinking that increasing waiting-room chairs speeds up throughput — it only absorbs temporary bursts when average λ < μ.',
    },
  },
  {
    id: 'two-generals',
    number: 18,
    slug: 'two-generals',
    title: 'Two Generals',
    domain: 'computer-science',
    difficulty: 'Advanced',
    estimatedMinutes: 7,
    shortSummary: 'Send attack proposals and ACKs over a lossy channel to see why finite common knowledge is impossible.',
    problemStatement:
      'Generals Alice and Bob sit on opposite hills overlooking an enemy valley. They win only if BOTH attack simultaneously; attacking alone is fatal. Their only communication channel drops messengers with configurable probability p > 0. Attempt to reach 100% certainty of simultaneous attack.',
    learningObjectives: [
      'Understand the distinction between knowledge and common knowledge.',
      'Trace why every ACK requires an ACK-of-ACK ad infinitum.',
      'Contrast mathematical impossibility with practical engineering thresholds (TCP/timeouts).',
    ],
    conceptTags: ['Common Knowledge', 'Unreliable Networks', 'Protocol Limits', 'Impossibility'],
    instructions: [
      'Set channel packet loss probability (e.g., 30%).',
      'Send Attack Order, receive ACKs, and send ACK-of-ACKs across the valley.',
      'Observe the Knowledge Depth meter and try to achieve guaranteed simultaneous certainty — then inspect the impossibility proof.',
    ],
    assumptions: [
      'Any messenger can be captured (lost) with probability p > 0, with no guaranteed delivery bound.',
    ],
    limitations: [
      'Demonstrates strict impossibility of 100% certainty; real protocols like TCP settle for bounded timeouts and probabilistic reliability.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'Over an unreliable channel that can drop any message, how many round-trip acknowledgements guarantee 100% certainty that BOTH generals attack together?',
      options: [
        { id: '2', label: '2 messages (Proposal + ACK)' },
        { id: '3', label: '3 messages (TCP-style 3-way handshake)' },
        { id: '10', label: '10 redundant messages' },
        { id: 'impossible', label: 'No finite number of messages can ever guarantee 100% certainty' },
      ],
      recommendedOptionId: 'impossible',
      explanation:
        'By induction on the last received message: whoever sends the final message never knows if it arrived, so they cannot be certain the partner knows they confirmed.',
    },
    hints: {
      conceptual:
        'Put yourself in the shoes of whoever sent the VERY LAST message.',
      direction:
        'If Bob receives Alice’s proposal and sends ACK #1, Bob does not know if Alice got ACK #1. If Alice sends ACK #2, Alice does not know if Bob got ACK #2.',
      specific:
        'Attempt at least 3 handshake/ACK exchanges on the unreliable channel (including experiencing or testing message loss) to verify the infinite regress.',
      fullExplanation:
        'If a finite protocol of k messages solved the problem, consider removing the last message if it were lost: the sender of that last message must act the same whether it arrived or not, violating joint certainty by backward induction.',
    },
    deepExplanation: {
      coreConcept: 'Impossibility of Common Knowledge over Lossy Channels',
      mathematicalOrPhysicalBasis:
        'By backward induction on message count n: if n=0 fails, and if any protocol works with n messages when the n-th message is lost it would also work with n-1 messages, no finite n exists.',
      realWorldEngineering:
        'Why TCP’s 3-way handshake and Two-Phase Commit (2PC) cannot achieve absolute distributed certainty — instead, engineers use timeouts, idempotency, and retries.',
      commonMisconception:
        'Assuming TCP’s 3-way handshake solves the Two Generals Problem completely (it establishes high-confidence connection state, not mathematical common knowledge).',
    },
  },
  {
    id: 'producer-consumer',
    number: 19,
    slug: 'producer-consumer',
    title: 'Producer-Consumer',
    domain: 'computer-science',
    difficulty: 'Intermediate',
    estimatedMinutes: 7,
    shortSummary: 'Control a bounded circular ring buffer with semaphore locks to prevent buffer overflow and underflow.',
    problemStatement:
      'Producers generate data packets into a fixed-capacity ring buffer while Consumers pop packets for processing. Experiment with mismatched speeds, toggle synchronization guards (Unsafe vs Mutex+Semaphores), and prevent overflow or underflow corruption.',
    learningObjectives: [
      'Track emptySlots, fullSlots, and mutex lock ownership.',
      'Observe race conditions/overflows when synchronization is disabled.',
      'Manage circular head/tail ring-buffer pointers.',
    ],
    conceptTags: ['Bounded Buffer', 'Mutex', 'Semaphores', 'Ring Buffer'],
    instructions: [
      'Adjust Buffer Capacity, Producer Speed, and Consumer Speed.',
      'Test both Unsynchronized mode (watch overflow/underflow errors) and Synchronized Semaphore mode.',
      'Process ≥ 12 items cleanly under Synchronized mode with 0 buffer violations.',
    ],
    assumptions: [
      'Discrete step scheduler modeling blocking waits on full/empty counting semaphores.',
    ],
    limitations: [
      'Single-machine memory model; does not model CPU cache-line false sharing.',
    ],
    supportsCustomMode: true,
    prediction: {
      question:
        'In a bounded buffer of size N, how many counting semaphores (plus mutex) are canonically needed to block both overflowing producers and underflowing consumers?',
      options: [
        { id: '0', label: '1 mutex lock alone is enough' },
        { id: '2', label: '2 counting semaphores (emptySlots=N, fullSlots=0) + 1 mutex' },
        { id: '5', label: 'One semaphore per array index' },
        { id: 'none', label: 'None if the consumer is fast' },
      ],
      recommendedOptionId: '2',
      explanation:
        'A mutex alone only prevents simultaneous writes; it cannot put a producer to sleep when full or wake a consumer when empty without busy-waiting.',
    },
    hints: {
      conceptual:
        'Producer waits on emptySlots and signals fullSlots; Consumer waits on fullSlots and signals emptySlots.',
      direction:
        'Always acquire the counting semaphore BEFORE acquiring the mutex lock — reversing that order causes deadlock!',
      specific:
        'Switch Synchronization to "Semaphores + Mutex", run the pipeline until 12 items are produced and consumed safely.',
      fullExplanation:
        'Producer: wait(empty) → lock(mutex) → push → unlock(mutex) → post(full). Consumer: wait(full) → lock(mutex) → pop → unlock(mutex) → post(empty).',
    },
    deepExplanation: {
      coreConcept: 'Bounded-Buffer Synchronization with Counting Semaphores',
      mathematicalOrPhysicalBasis:
        'Invariant: emptySlots + fullSlots = Capacity at all quiescent points outside critical sections.',
      realWorldEngineering:
        'Audio/video DMA buffers, distributed message-broker partitions, OS pipe() buffers, and async event loops.',
      commonMisconception:
        'Acquiring mutex before wait(empty) — if the buffer is full, the producer holds mutex while sleeping, blocking the consumer from ever emptying a slot!',
    },
  },
  {
    id: 'n-queens',
    number: 20,
    slug: 'n-queens',
    title: 'N-Queens',
    domain: 'computer-science',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    shortSummary: 'Place N non-attacking queens on an N×N chessboard and visualize recursive backtracking search.',
    problemStatement:
      'Place N queens (default 8×8, configurable 4×4 to 10×10) on a chessboard such that no two queens share the same row, column, or diagonal. Place queens interactively with live conflict highlighting, or step through the backtracking solver.',
    learningObjectives: [
      'Formulate constraint satisfaction over rows, columns, and two diagonal families (r-c, r+c).',
      'Watch recursive backtracking prune invalid subtrees early.',
      'Verify why N=2 and N=3 have 0 solutions while N≥4 always has solutions.',
    ],
    conceptTags: ['Backtracking', 'Constraint Satisfaction', 'Pruning', 'Combinatorics'],
    instructions: [
      'Click chessboard squares to place or remove queens.',
      'Red conflict rays highlight attacked rows, columns, and diagonals.',
      'Place N conflict-free queens (or step the Backtracking Solver in Concept X-Ray) to complete the puzzle.',
    ],
    assumptions: [
      'Standard chess queen movement (horizontal, vertical, 45° diagonals).',
    ],
    limitations: [
      'Interactive board sizes constrained to 4–10 for clear touch/mouse ergonomics.',
    ],
    supportsCustomMode: true,
    prediction: {
      question: 'Why does checking constraints per-row during backtracking beat generating all C(64, 8) placements first?',
      options: [
        { id: 'same', label: 'It visits the exact same number of states' },
        { id: 'prune', label: 'It prunes entire invalid subtrees immediately as soon as two queens conflict' },
        { id: 'greedy', label: 'It turns the problem into O(N) greedy' },
        { id: 'random', label: 'It avoids placing queens on diagonals' },
      ],
      recommendedOptionId: 'prune',
      explanation:
        'C(64,8) ≈ 4.4 billion boards. Assigning 1 queen per row reduces candidates to 8! = 40,320, and pruning diagonal conflicts visits only ~2,000 nodes before finding solutions!',
    },
    hints: {
      conceptual:
        'Every row must contain exactly one queen, and every column exactly one queen.',
      direction:
        'Avoid symmetry traps at the center; knight-move offsets (2 over, 1 down) guarantee no row/col/diagonal clash between consecutive queens.',
      specific:
        'For 8×8, one classic solution places queens at columns [0, 4, 7, 5, 2, 6, 1, 3] across rows 0–7.',
      fullExplanation:
        'Backtracking places one queen in row r, skipping columns where col[c], diag1[r-c], or diag2[r+c] is occupied, pruning invalid branches O(1) per check.',
    },
    deepExplanation: {
      coreConcept: 'Constraint-Driven Recursive Backtracking',
      mathematicalOrPhysicalBasis:
        'Diagonals satisfy constant r - c (main) and constant r + c (anti). Bitmasking occupied columns and diagonals reduces constraint checks to 3 bitwise operations.',
      realWorldEngineering:
        'SAT/SMT solvers, VLSI routing, timetable scheduling, and constraint-logic programming.',
      commonMisconception:
        'Thinking N-Queens requires placing queens randomly rather than exploiting 1-queen-per-row structure.',
    },
  },
];
