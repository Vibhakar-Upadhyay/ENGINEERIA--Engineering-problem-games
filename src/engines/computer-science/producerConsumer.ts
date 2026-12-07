export type SyncMode = 'semaphore' | 'unsafe';

export interface ProducerConsumerState {
  capacity: number;
  mode: SyncMode;
  buffer: (number | null)[];
  head: number;
  tail: number;
  count: number;
  nextPacketId: number;
  producedCount: number;
  consumedCount: number;
  overflowViolations: number;
  underflowViolations: number;
  blockedProducers: number;
  blockedConsumers: number;
  mutexLocked: boolean;
  lastAction: string;
}

export function createProducerConsumerState(
  capacity = 5,
  mode: SyncMode = 'semaphore'
): ProducerConsumerState {
  const cap = Math.max(2, Math.min(10, Math.round(capacity)));
  return {
    capacity: cap,
    mode,
    buffer: Array(cap).fill(null),
    head: 0,
    tail: 0,
    count: 0,
    nextPacketId: 1,
    producedCount: 0,
    consumedCount: 0,
    overflowViolations: 0,
    underflowViolations: 0,
    blockedProducers: 0,
    blockedConsumers: 0,
    mutexLocked: false,
    lastAction: 'Ring buffer initialized empty.',
  };
}

export function produceItem(state: ProducerConsumerState): ProducerConsumerState {
  if (state.count >= state.capacity) {
    if (state.mode === 'semaphore') {
      return {
        ...state,
        blockedProducers: state.blockedProducers + 1,
        lastAction: 'Producer blocked by wait(emptySlots=0) — overflow prevented!',
      };
    }
    // Unsafe mode overwrites slot and logs overflow corruption
    const nextBuf = [...state.buffer];
    const id = state.nextPacketId;
    nextBuf[state.tail] = id;
    return {
      ...state,
      buffer: nextBuf,
      tail: (state.tail + 1) % state.capacity,
      nextPacketId: id + 1,
      overflowViolations: state.overflowViolations + 1,
      lastAction: `OVERFLOW VIOLATION: Unsynchronized write overwrote unread slot with #${id}!`,
    };
  }

  const nextBuf = [...state.buffer];
  const id = state.nextPacketId;
  nextBuf[state.tail] = id;
  return {
    ...state,
    buffer: nextBuf,
    tail: (state.tail + 1) % state.capacity,
    count: state.count + 1,
    nextPacketId: id + 1,
    producedCount: state.producedCount + 1,
    lastAction: `Produced Packet #${id} into slot ${state.tail}.`,
  };
}

export function consumeItem(state: ProducerConsumerState): ProducerConsumerState {
  if (state.count <= 0) {
    if (state.mode === 'semaphore') {
      return {
        ...state,
        blockedConsumers: state.blockedConsumers + 1,
        lastAction: 'Consumer blocked by wait(fullSlots=0) — underflow prevented!',
      };
    }
    return {
      ...state,
      underflowViolations: state.underflowViolations + 1,
      lastAction: 'UNDERFLOW VIOLATION: Unsynchronized read from empty buffer!',
    };
  }

  const nextBuf = [...state.buffer];
  const popped = nextBuf[state.head];
  nextBuf[state.head] = null;
  return {
    ...state,
    buffer: nextBuf,
    head: (state.head + 1) % state.capacity,
    count: state.count - 1,
    consumedCount: state.consumedCount + 1,
    lastAction: `Consumed Packet #${popped} from slot ${state.head}.`,
  };
}
