export interface BarberShopState {
  waitingCapacity: number;
  arrivalInterval: number; // ticks between arrivals
  haircutDuration: number; // ticks per haircut
  tick: number;
  barberStatus: 'sleeping' | 'cutting';
  barberRemainingTicks: number;
  waitingQueue: number[]; // customer IDs
  nextCustomerId: number;
  servedCount: number;
  missedCount: number;
  /** Semaphore counters exposed for Concept X-Ray */
  semaphores: {
    customersWaiting: number;
    freeSeats: number;
    barberBusy: 0 | 1;
  };
  lastEvent: string;
}

export function createBarberShopState(
  waitingCapacity = 3,
  arrivalInterval = 3,
  haircutDuration = 3
): BarberShopState {
  const cap = Math.max(1, Math.min(8, Math.round(waitingCapacity)));
  return {
    waitingCapacity: cap,
    arrivalInterval: Math.max(1, Math.round(arrivalInterval)),
    haircutDuration: Math.max(1, Math.round(haircutDuration)),
    tick: 0,
    barberStatus: 'sleeping',
    barberRemainingTicks: 0,
    waitingQueue: [],
    nextCustomerId: 1,
    servedCount: 0,
    missedCount: 0,
    semaphores: {
      customersWaiting: 0,
      freeSeats: cap,
      barberBusy: 0,
    },
    lastEvent: 'Shop opened; barber is asleep in chair.',
  };
}

export function stepBarberShop(state: BarberShopState): BarberShopState {
  const nextTick = state.tick + 1;
  let barberStatus = state.barberStatus;
  let barberRemainingTicks = state.barberRemainingTicks;
  const queue = [...state.waitingQueue];
  let nextCustomerId = state.nextCustomerId;
  let servedCount = state.servedCount;
  let missedCount = state.missedCount;
  const notes: string[] = [];

  // 1. Advance active haircut
  if (barberStatus === 'cutting') {
    barberRemainingTicks -= 1;
    if (barberRemainingTicks <= 0) {
      servedCount += 1;
      notes.push('Finished haircut.');
      if (queue.length > 0) {
        const nextCust = queue.shift()!;
        barberStatus = 'cutting';
        barberRemainingTicks = state.haircutDuration;
        notes.push(`Called Customer #${nextCust} from waiting chair.`);
      } else {
        barberStatus = 'sleeping';
        barberRemainingTicks = 0;
        notes.push('Waiting room empty — barber goes back to sleep.');
      }
    }
  }

  // 2. Customer arrival check
  if (nextTick % state.arrivalInterval === 0) {
    const cid = nextCustomerId++;
    if (barberStatus === 'sleeping') {
      barberStatus = 'cutting';
      barberRemainingTicks = state.haircutDuration;
      notes.push(`Customer #${cid} arrived, woke sleeping barber, began haircut.`);
    } else if (queue.length < state.waitingCapacity) {
      queue.push(cid);
      notes.push(`Customer #${cid} took waiting chair (${queue.length}/${state.waitingCapacity}).`);
    } else {
      missedCount += 1;
      notes.push(`Customer #${cid} turned away (waiting room full!).`);
    }
  }

  return {
    ...state,
    tick: nextTick,
    barberStatus,
    barberRemainingTicks,
    waitingQueue: queue,
    nextCustomerId,
    servedCount,
    missedCount,
    semaphores: {
      customersWaiting: queue.length,
      freeSeats: state.waitingCapacity - queue.length,
      barberBusy: barberStatus === 'cutting' ? 1 : 0,
    },
    lastEvent: notes.length > 0 ? notes.join(' ') : 'Barber cutting; no new arrivals.',
  };
}
