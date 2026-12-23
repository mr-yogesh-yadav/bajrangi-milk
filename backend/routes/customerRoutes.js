const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const Customer = require("../models/Customer");
const MilkEntry = require("../models/MilkEntry");
const CustomerPayment = require("../models/CustomerPayment");
const adminAuth = require("../middleware/adminAuth");

router.use(adminAuth);

// Calculate customer account
async function getSummary(customerId) {
  const entries = await MilkEntry.find({
    customer: customerId,
  }).sort({ date: -1 });

  const payments = await CustomerPayment.find({
    customer: customerId,
  }).sort({ date: -1 });

  const totalLitres = entries.reduce(
    (sum, entry) => sum + entry.quantity, 0
  );

  const totalBill = entries.reduce(
    (sum, entry) => sum + entry.totalAmount, 0
  );

  const paid = payments.reduce(
    (sum, payment) => sum + payment.amount, 0
  );

  const balance = Math.round((totalBill - paid) * 100) / 100;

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

// Add customer
router.post("/", async (req, res) => {
  try {
    const { name, phone, address } = req.body;

    if (!name?.trim() || !/^\d{10}$/.test(phone || "")) {
      return res.status(400).json({
        success: false,
        message: "Enter name and valid 10-digit phone.",
      });
    }

    const customer = await Customer.create({
      name,
      phone,
      address,
    });

    res.status(201).json({ success: true, customer });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.code === 11000
        ? "Customer already exists."
        : error.message,
    });
  }
});

// All customers with billing summary
router.get("/", async (req, res) => {
  try {
    const customers = await Customer.find().sort({
      createdAt: -1,
    });

    const result = await Promise.all(
      customers.map(async (customer) => {
        const summary = await getSummary(customer._id);
        const { entries, payments, ...totals } = summary;

        return {
          ...customer.toObject(),
          ...totals,
        };
      })
    );

    res.json({ success: true, customers: result });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Customer details and history
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false, message: "Invalid customer ID",
      });
    }

    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false, message: "Customer not found",
      });
    }

    const summary = await getSummary(customer._id);

    res.json({ success: true, customer, ...summary });
  } catch (error) {
    res.status(500).json({
      success: false, message: error.message,
    });
  }
});

// Add daily milk entry
router.post("/:id/entries", async (req, res) => {
  try {
    const { date, milkType, quantity, pricePerLitre } = req.body;

    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false, message: "Customer not found",
      });
    }

    const qty = Number(quantity);
    const price = Number(pricePerLitre);

    if (
      !date || !Number.isFinite(qty) || qty <= 0 ||
      !Number.isFinite(price) || price < 0 ||
      pricePerLitre === "" || pricePerLitre == null
    ) {
      return res.status(400).json({
        success: false, message: "Invalid milk entry",
      });
    }

    const entry = await MilkEntry.create({
      customer: customer._id,
      date,
      milkType,
      quantity: qty,
      pricePerLitre: price,
      totalAmount: Math.round(qty * price * 100) / 100,
    });

    res.status(201).json({
      success: true,
      entry,
      summary: await getSummary(customer._id),
    });
  } catch (error) {
    res.status(400).json({
      success: false, message: error.message,
    });
  }
});

// Record payment
router.post("/:id/payments", async (req, res) => {
  try {
    const { amount, date, note } = req.body;
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false, message: "Customer not found",
      });
    }

    if (!date || !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0) {
      return res.status(400).json({
        success: false, message: "Invalid payment",
      });
    }

    const payment = await CustomerPayment.create({
      customer: customer._id,
      amount: Number(amount),
      date,
      note,
    });

    res.status(201).json({
      success: true,
      payment,
      summary: await getSummary(customer._id),
    });
  } catch (error) {
    res.status(400).json({
      success: false, message: error.message,
    });
  }
});

module.exports = router;