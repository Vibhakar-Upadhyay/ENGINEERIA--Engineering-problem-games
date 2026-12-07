export type GeneralOrder = 'ATTACK' | 'RETREAT';

export interface ByzantineMessage {
  round: number;
  from: number;
  to: number;
  value: GeneralOrder;
  isConflicting: boolean;
}

export interface ByzantineNode {
  id: number;
  label: string;
  isCommander: boolean;
  isTraitor: boolean;
  receivedFromCommander?: GeneralOrder;
  /** Final majority decision for loyal lieutenants */
  finalDecision?: GeneralOrder;
}

export interface ByzantineSimulationResult {
  totalGenerals: number;
  traitorCount: number;
  meetsBound: boolean; // N >= 3f + 1
  commanderOrder: GeneralOrder;
  nodes: ByzantineNode[];
  messages: ByzantineMessage[];
  loyalConsensusReached: boolean;
  loyalDecisions: GeneralOrder[];
}

/**
 * Educational synchronous Lamport-Shostak-Pease Oral Message OM(f) model.
 * Specifically models worst-case equivocating traitors to illustrate why N >= 3f + 1 is necessary.
 */
export function runByzantineSimulation(
  totalGenerals: number,
  traitorIds: number[],
  commanderOrder: GeneralOrder
): ByzantineSimulationResult {
  const n = Math.max(3, Math.min(7, totalGenerals));
  const cleanTraitors = new Set(traitorIds.filter((id) => id >= 0 && id < n));
  const f = cleanTraitors.size;
  const meetsBound = n >= 3 * f + 1;

  const nodes: ByzantineNode[] = Array.from({ length: n }, (_, id) => ({
    id,
    label: id === 0 ? 'Commander G0' : `Lieutenant G${id}`,
    isCommander: id === 0,
    isTraitor: cleanTraitors.has(id),
  }));

  const messages: ByzantineMessage[] = [];
  const commanderIsTraitor = cleanTraitors.has(0);

  // Round 1: Commander sends order to all lieutenants
  for (let i = 1; i < n; i++) {
    let sent: GeneralOrder = commanderOrder;
    if (commanderIsTraitor) {
      // Worst-case equivocation: alternate ATTACK / RETREAT across lieutenants
      sent = i % 2 === 1 ? 'ATTACK' : 'RETREAT';
    }
    nodes[i].receivedFromCommander = sent;
    messages.push({
      round: 1,
      from: 0,
      to: i,
      value: sent,
      isConflicting: commanderIsTraitor && sent !== commanderOrder,
    });
  }

  // Round 2: Lieutenants relay what they heard from Commander to each other
  const votesByReceiver: Record<number, GeneralOrder[]> = {};
  for (let i = 1; i < n; i++) {
    votesByReceiver[i] = [nodes[i].receivedFromCommander!];
  }

  for (let sender = 1; sender < n; sender++) {
    for (let receiver = 1; receiver < n; receiver++) {
      if (sender === receiver) continue;
      let relayed = nodes[sender].receivedFromCommander!;
      if (cleanTraitors.has(sender)) {
        // Traitor lieutenant actively opposes commander's order / sows split votes
        relayed = commanderOrder === 'ATTACK' ? 'RETREAT' : 'ATTACK';
      }
      votesByReceiver[receiver].push(relayed);
      messages.push({
        round: 2,
        from: sender,
        to: receiver,
        value: relayed,
        isConflicting: cleanTraitors.has(sender),
      });
    }
  }

  // Majority vote (tie defaults to RETREAT per Lamport convention)
  const loyalDecisions: GeneralOrder[] = [];
  if (!commanderIsTraitor) {
    nodes[0].finalDecision = commanderOrder;
    loyalDecisions.push(commanderOrder);
  }

  for (let i = 1; i < n; i++) {
    if (nodes[i].isTraitor) continue;
    const votes = votesByReceiver[i];
    const attacks = votes.filter((v) => v === 'ATTACK').length;
    const retreats = votes.length - attacks;
    const decision: GeneralOrder =
      attacks > retreats
        ? 'ATTACK'
        : retreats > attacks
        ? 'RETREAT'
        : nodes[i].receivedFromCommander!;
    nodes[i].finalDecision = decision;
    loyalDecisions.push(decision);
  }

  // Note: When N <= 3f (e.g. N=3, f=1 with traitor lieutenant or commander), loyal nodes disagree!
  const allEqual = loyalDecisions.every((d) => d === loyalDecisions[0]);
  const validValidity = commanderIsTraitor || loyalDecisions.every((d) => d === commanderOrder);
  const loyalConsensusReached = allEqual && validValidity;

  return {
    totalGenerals: n,
    traitorCount: f,
    meetsBound,
    commanderOrder,
    nodes,
    messages,
    loyalConsensusReached,
    loyalDecisions,
  };
}
