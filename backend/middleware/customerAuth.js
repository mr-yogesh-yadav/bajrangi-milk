const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

// Changes whenever the password changes, so old tokens stop working.
const passwordVersion = (passwordHash) =>
  crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(passwordHash)
    .digest("hex");

const deny = (res) =>
  res.status(401).json({ success: false, message: "Please login again." });

async function customerAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) return deny(res);

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return deny(res);
  }
  if (decoded.role !== "customer") return deny(res);

  try {
    const customer = await Customer.findById(decoded.sub).select("+passwordHash");
    if (!customer?.passwordHash || decoded.pv !== passwordVersion(customer.passwordHash)) {
      return deny(res);
    }
    req.customerId = customer._id;
    return next();
  } catch (error) {
    console.error("Customer Auth Error:", error.message);
    return res.status(500).json({ success: false, message: "Something went wrong." });
  }
}

module.exports = { customerAuth, passwordVersion };
