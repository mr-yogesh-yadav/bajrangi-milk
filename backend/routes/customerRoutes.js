const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Customer = require("../models/Customer");
const MilkEntry = require("../models/MilkEntry");
const CustomerPayment = require("../models/CustomerPayment");
const adminAuth = require("../middleware/adminAuth");
router.use(adminAuth);

const round = (value) => Math.round(value * 100) / 100;

const validId = (id) => mongoose.isValidObjectId(id);

const validDate = (date) =>
  typeof date === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(date)) &&
  new Date(date).toISOString().slice(0, 10) === date;

const validNumber = (value, min = 0) =>
  value !== "" &&
  value !== null &&
  value !== undefined &&
  Number.isFinite(Number(value)) &&
  Number(value) >= min;

const fail = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

// Validate customer ID
router.param("id", (req, res, next, id) => {
  if (!validId(id)) {
    return fail(res, 400, "Invalid customer ID");
  }

  next();
});

// Validate entry ID
router.param("entryId", (req, res, next, id) => {
  if (!validId(id)) {
    return fail(res, 400, "Invalid entry ID");
  }

  next();
});

// Validate payment ID
router.param("paymentId", (req, res, next, id) => {
  if (!validId(id)) {
    return fail(res, 400, "Invalid payment ID");
  }

  next();
});

// Customer summary
async function getSummary(customerId) {
  const [entries, payments] = await Promise.all([
    MilkEntry.find({ customer: customerId }).sort({ date: -1, createdAt: -1 }),

    CustomerPayment.find({ customer: customerId }).sort({
      date: -1,
      createdAt: -1,
    }),
  ]);

  const totalLitres = round(
    entries.reduce((sum, entry) => sum + Number(entry.quantity || 0), 0),
  );

  const totalBill = round(
    entries.reduce((sum, entry) => sum + Number(entry.totalAmount || 0), 0),
  );

  const paid = round(
    payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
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

// Validate customer form
function customerData(body) {
  const { name, phone, address, cowPrice, buffaloPrice } = body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !/^\d{10}$/.test(String(phone || "").trim())
  ) {
    throw new Error("Enter name and valid 10-digit phone.");
  }

  const rates = {};

  for (const [key, value] of Object.entries({
    cowPrice,
    buffaloPrice,
  })) {
    if (value === "" || value == null) {
      rates[key] = null;
    } else {
      if (!validNumber(value)) {
        throw new Error("Enter valid milk rates.");
      }

      rates[key] = Number(value);
    }
  }

  return {
    name: name.trim(),
    phone: String(phone).trim(),
    address: String(address || "").trim(),
    ...rates,
  };
}

// Validate milk entry
function entryData(body) {
  const { date, milkType, quantity, pricePerLitre } = body;

  if (
    !validDate(date) ||
    !["Cow", "Buffalo"].includes(milkType) ||
    !validNumber(quantity, 0.01) ||
    !validNumber(pricePerLitre, 0.01)
  ) {
    throw new Error("Enter valid date, milk type, quantity and rate.");
  }

  const qty = Number(quantity);
  const price = Number(pricePerLitre);

  return {
    date,
    milkType,
    quantity: qty,
    pricePerLitre: price,
    totalAmount: round(qty * price),
  };
}

// Add customer
router.post("/", async (req, res) => {
  try {
    const { password } = req.body;

    if (typeof password !== "string" || password.length < 8) {
      return fail(res, 400, "Password must be at least 8 characters.");
    }

    const customer = await Customer.create({
      ...customerData(req.body),
      passwordHash: await bcrypt.hash(password, 12),
    });

    const result = customer.toObject();
    delete result.passwordHash;

    res.status(201).json({
      success: true,
      customer: result,
    });
  } catch (error) {
    fail(
      res,
      400,
      error.code === 11000
        ? "Customer already exists with this phone."
        : error.message,
    );
  }
});

// All customers
router.get("/", async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });

    const result = await Promise.all(
      customers.map(async (customer) => {
        const summary = await getSummary(customer._id);
        const totals = { ...summary };

        delete totals.entries;
        delete totals.payments;
        return {
          ...customer.toObject(),
          ...totals,
        };
      }),
    );

    res.json({
      success: true,
      customers: result,
    });
  } catch (error) {
    fail(res, 500, error.message);
  }
});

// Customer details
router.get("/:id", async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return fail(res, 404, "Customer not found");
    }

    const summary = await getSummary(customer._id);

    res.json({
      success: true,
      customer,
      ...summary,
    });
  } catch (error) {
    fail(res, 500, error.message);
  }
});

// Edit customer
router.put("/:id", async (req, res) => {
  try {
    const updates = customerData(req.body);
    const { password } = req.body;

    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.length < 8) {
        return fail(res, 400, "Password must be at least 8 characters.");
      }

      updates.passwordHash = await bcrypt.hash(password, 12);
    }

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true },
    ).select("-passwordHash");

    if (!customer) {
      return fail(res, 404, "Customer not found");
    }

    res.json({
      success: true,
      customer,
      message: "Customer updated successfully",
    });
  } catch (error) {
    fail(
      res,
      400,
      error.code === 11000
        ? "This phone number is already registered."
        : error.message,
    );
  }
});

// Delete customer and complete history
router.delete("/:id", async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return fail(res, 404, "Customer not found");
    }

    await MilkEntry.deleteMany({
      customer: customer._id,
    });

    await CustomerPayment.deleteMany({
      customer: customer._id,
    });

    await Customer.deleteOne({
      _id: customer._id,
    });

    res.json({
      success: true,
      message: "Customer and complete history deleted.",
    });
  } catch (error) {
    fail(res, 500, error.message);
  }
});

// Add milk entry
router.post("/:id/entries", async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return fail(res, 404, "Customer not found");
    }

    const entry = await MilkEntry.create({
      customer: customer._id,
      ...entryData(req.body),
    });

    res.status(201).json({
      success: true,
      entry,
      summary: await getSummary(customer._id),
    });
  } catch (error) {
    fail(res, 400, error.message);
  }
});

// Edit milk entry
router.put("/:id/entries/:entryId", async (req, res) => {
  try {
    const updates = entryData(req.body);

    const entry = await MilkEntry.findOneAndUpdate(
      {
        _id: req.params.entryId,
        customer: req.params.id,
      },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!entry) {
      return fail(res, 404, "Milk entry not found");
    }

    res.json({
      success: true,
      entry,
      summary: await getSummary(req.params.id),
    });
  } catch (error) {
    fail(res, 400, error.message);
  }
});

// Delete milk entry
router.delete("/:id/entries/:entryId", async (req, res) => {
  try {
    const entry = await MilkEntry.findOneAndDelete({
      _id: req.params.entryId,
      customer: req.params.id,
    });

    if (!entry) {
      return fail(res, 404, "Milk entry not found");
    }

    res.json({
      success: true,
      message: "Milk entry deleted",
      summary: await getSummary(req.params.id),
    });
  } catch (error) {
    fail(res, 500, error.message);
  }
});

// Add payment
router.post("/:id/payments", async (req, res) => {
  try {
    const { amount, date, note } = req.body;

    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return fail(res, 404, "Customer not found");
    }

    if (!validDate(date) || !validNumber(amount, 0.01)) {
      return fail(res, 400, "Invalid payment");
    }

    const payment = await CustomerPayment.create({
      customer: customer._id,
      amount: Number(amount),
      date,
      note: String(note || ""),
    });

    res.status(201).json({
      success: true,
      payment,
      summary: await getSummary(customer._id),
    });
  } catch (error) {
    fail(res, 400, error.message);
  }
});

// Edit payment
router.put("/:id/payments/:paymentId", async (req, res) => {
  try {
    const { amount, date, note } = req.body;

    if (!validDate(date) || !validNumber(amount, 0.01)) {
      return fail(res, 400, "Invalid payment");
    }

    const payment = await CustomerPayment.findOneAndUpdate(
      {
        _id: req.params.paymentId,
        customer: req.params.id,
      },
      {
        $set: {
          amount: Number(amount),
          date,
          note: String(note || ""),
        },
      },
      { new: true, runValidators: true },
    );

    if (!payment) {
      return fail(res, 404, "Payment not found");
    }

    res.json({
      success: true,
      payment,
      summary: await getSummary(req.params.id),
    });
  } catch (error) {
    fail(res, 400, error.message);
  }
});

// Delete payment
router.delete("/:id/payments/:paymentId", async (req, res) => {
  try {
    const payment = await CustomerPayment.findOneAndDelete({
      _id: req.params.paymentId,
      customer: req.params.id,
    });

    if (!payment) {
      return fail(res, 404, "Payment not found");
    }

    res.json({
      success: true,
      message: "Payment deleted",
      summary: await getSummary(req.params.id),
    });
  } catch (error) {
    fail(res, 500, error.message);
  }
});

module.exports = router;
