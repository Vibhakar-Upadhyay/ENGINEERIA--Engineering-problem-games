export interface ChannelMessage {
  id: number;
  sender: 'Alice' | 'Bob';
  kind: string;
  round: number;
  delivered: boolean;
}

export interface TwoGeneralsState {
  dropProbability: number; // 0.05..0.8
  messages: ChannelMessage[];
  /** Epistemic depth achieved (e.g., 0=none, 1=Bob knows order, 2=Alice knows Bob knows, ...) */
  knowledgeDepth: number;
  expectedTurn: 'Alice' | 'Bob';
  totalSent: number;
  totalLost: number;
}

export function createTwoGeneralsState(dropProbability = 0.35): TwoGeneralsState {
  return {
    dropProbability: Math.max(0.05, Math.min(0.85, dropProbability)),
    messages: [],
    knowledgeDepth: 0,
    expectedTurn: 'Alice',
    totalSent: 0,
    totalLost: 0,
  };
}

export function sendGeneralMessenger(
  state: TwoGeneralsState,
  rng: () => number = Math.random
): { state: TwoGeneralsState; msg: ChannelMessage } {
  const delivered = rng() >= state.dropProbability;
  const sender = state.expectedTurn;
  const round = state.knowledgeDepth + 1;
  const kind =
    round === 1
      ? 'Attack at Dawn (Proposal)'
      : `ACK #${round - 1} (Confirming depth ${round - 1})`;

  const msg: ChannelMessage = {
    id: state.messages.length + 1,
    sender,
    kind,
    round,
    delivered,
  };

  const nextDepth = delivered ? state.knowledgeDepth + 1 : state.knowledgeDepth;
  const nextTurn: 'Alice' | 'Bob' = delivered
    ? sender === 'Alice'
      ? 'Bob'
      : 'Alice'
    : sender;

  return {
    state: {
      ...state,
      messages: [...state.messages, msg],
      knowledgeDepth: nextDepth,
      expectedTurn: nextTurn,
      totalSent: state.totalSent + 1,
      totalLost: state.totalLost + (delivered ? 0 : 1),
    },
    msg,
  };
}

export function hasGuaranteedCommonKnowledge(knowledgeDepth: number): boolean {
  // Mathematically false for ALL finite knowledge depths over lossy unreliable channels
  return knowledgeDepth === Infinity;
}
