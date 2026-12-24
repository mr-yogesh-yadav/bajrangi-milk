const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const Customer = require("../models/Customer");
const { customerAuth, passwordVersion } = require("../middleware/customerAuth");
const getDashboardData = require("../utils/customerDashboardData");

const router = express.Router();

// Compared when the number is unknown, so response time does not reveal it.
const DUMMY_HASH = bcrypt.hashSync("no-such-customer", 12);

const limiterOptions = {
  windowMs: 15 * 60 * 1000,
  skipSuccessfulRequests: true,
  message: { success: false, message: "Too many login attempts. Try again later." },
};
const ipLimiter = rateLimit({ ...limiterOptions, limit: 30 });
const phoneLimiter = rateLimit({
  ...limiterOptions,
  limit: 5,
  keyGenerator: (req) => `phone:${String(req.body?.phone).slice(0, 15)}`,
});

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.post("/login", ipLimiter, phoneLimiter, async (req, res) => {
  try {
    const { phone, password } = req.body || {};

    if (
      typeof phone !== "string" ||
      !/^\d{10}$/.test(phone) ||
      typeof password !== "string" ||
      !password ||
      password.length > 72
    ) {
      return res.status(400).json({ success: false, message: "Invalid login details." });
    }

    const customer = await Customer.findOne({ phone }).select("+passwordHash");
    const valid = await bcrypt.compare(password, customer?.passwordHash || DUMMY_HASH);

    if (!customer?.passwordHash || !valid) {
      return res.status(401).json({ success: false, message: "Incorrect mobile number or password." });
    }

    const token = jwt.sign(
      { role: "customer", pv: passwordVersion(customer.passwordHash) },
      process.env.JWT_SECRET,
      { subject: String(customer._id), expiresIn: "2h", algorithm: "HS256" }
    );

    return res.json({ success: true, token });
  } catch (error) {
    console.error("Customer Login Error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to login." });
  }
});

const pick = (source, keys) =>
  Object.fromEntries(keys.map((key) => [key, source[key]]));

// The customer id comes only from the verified token, never from the request.
router.get("/dashboard", customerAuth, async (req, res) => {
  try {
    const data = await getDashboardData(req.customerId);
    if (!data) {
      return res.status(404).json({ success: false, message: "Customer not found." });
    }

    return res.json({
      success: true,
      ...pick(data, ["totalLitres", "totalBill", "paid", "due", "advance"]),
      customer: pick(data.customer, ["name", "phone", "address"]),
      entries: data.entries.map((e) =>
        pick(e, ["_id", "date", "milkType", "quantity", "pricePerLitre", "totalAmount"])
      ),
      payments: data.payments.map((p) => pick(p, ["_id", "date", "amount", "note"])),
    });
  } catch (error) {
    console.error("Customer Dashboard Error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load dashboard." });
  }
});

module.exports = router;
