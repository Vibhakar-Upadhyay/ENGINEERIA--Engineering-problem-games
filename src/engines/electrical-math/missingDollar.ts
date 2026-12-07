export interface MissingDollarScenario {
  guestsCount: number; // 3
  initialPerGuest: number; // 10 -> total 30
  hotelDiscountedTotal: number; // 25
  bellboyKept: number; // 2
}

export interface MissingDollarAudit {
  totalPaidInitially: number;
  totalRefundedToGuests: number;
  netPaidByGuests: number;
  hotelFinalBalance: number;
  bellboyFinalBalance: number;
  trueAccountingCheck: number; // hotel + bellboy + refunded === totalPaidInitially
  misleadingSum: number; // netPaidByGuests + bellboyKept (double-counts bellboyKept!)
  discrepancy: number;
  isValidScenario: boolean;
}

export function auditMissingDollarLedger(s: MissingDollarScenario): MissingDollarAudit {
  const totalPaidInitially = s.guestsCount * s.initialPerGuest;
  const totalRefundAvailable = totalPaidInitially - s.hotelDiscountedTotal;
  const totalRefundedToGuests = totalRefundAvailable - s.bellboyKept;
  const netPaidByGuests = totalPaidInitially - totalRefundedToGuests;

  const isValidScenario =
    s.hotelDiscountedTotal >= 0 &&
    s.bellboyKept >= 0 &&
    totalRefundedToGuests >= 0 &&
    totalPaidInitially > 0;

  // True ledger: Net Paid by Guests ($27) = Hotel ($25) + Bellboy ($2)
  // Or Total Initial ($30) = Hotel ($25) + Bellboy ($2) + Guest Refunds ($3)
  const trueAccountingCheck = s.hotelDiscountedTotal + s.bellboyKept + totalRefundedToGuests;
  const misleadingSum = netPaidByGuests + s.bellboyKept;

  return {
    totalPaidInitially,
    totalRefundedToGuests,
    netPaidByGuests,
    hotelFinalBalance: s.hotelDiscountedTotal,
    bellboyFinalBalance: s.bellboyKept,
    trueAccountingCheck,
    misleadingSum,
    discrepancy: totalPaidInitially - misleadingSum,
    isValidScenario,
  };
}
