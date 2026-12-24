const MilkEntry = require("../models/MilkEntry");
const CustomerPayment = require("../models/CustomerPayment");

const round = (value) =>
  Math.round(value * 100) / 100;

async function getSummary(customerId) {
  const [entries, payments] = await Promise.all([
    MilkEntry.find({ customer: customerId })
      .sort({ date: -1, createdAt: -1 }),

    CustomerPayment.find({ customer: customerId })
      .sort({ date: -1, createdAt: -1 }),
  ]);

  const totalLitres = round(
    entries.reduce(
      (sum, entry) => sum + Number(entry.quantity || 0),
      0
    )
  );

  const totalBill = round(
    entries.reduce(
      (sum, entry) => sum + Number(entry.totalAmount || 0),
      0
    )
  );

  const paid = round(
    payments.reduce(
      (sum, payment) => sum + Number(payment.amount || 0),
      0
    )
  );

  const balance = round(totalBill - paid);

  return {
    totalLitres,
    totalBill,
    paid,
    due: Math.max(balance, 0),
    advance: Math.max(-balance, 0),
    balance,
    entries,
    payments,
  };
}

module.exports = getSummary;