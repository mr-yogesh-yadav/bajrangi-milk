require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const Settings = require("./models/Settings");
const Order = require("./models/Order");

const adminRoutes = require("./routes/adminRoutes");
const customerRoutes = require("./routes/customerRoutes");
const customerPortalRoutes = require("./routes/customerPortalRoutes");

const app = express();

// Render runs behind a proxy; needed for per-visitor rate limits.
app.set("trust proxy", 1);

const allowedOrigins = [
  "http://localhost:5173",
  "https://bajrangi-milk.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  }),
);

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

// Admin routes
app.use("/api/admin", adminRoutes);

// Customer management routes
app.use("/api/admin/customers", customerRoutes);

// Customer portal routes
app.use("/api/customer", customerPortalRoutes);

// Test API
app.get("/", (req, res) => {
  res.send("Bajrangi Milk Man Backend is Running!");
});

// Public milk prices
app.get("/api/prices", async (req, res) => {
  try {
    const settings = await Settings.findOne();

    if (!settings) {
      return res.status(404).json({
        success: false,
        message: "Milk prices are not configured yet.",
      });
    }

    return res.status(200).json({
      success: true,
      prices: {
        Cow: settings.cowPrice,
        Buffalo: settings.buffaloPrice,
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch milk prices.",
    });
  }
});

// Stops one visitor from flooding the order list.
const orderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: {
    success: false,
    message: "Too many orders. Please try again later.",
  },
});

// Create new order
app.post("/api/orders", orderLimiter, async (req, res) => {
  try {
    const { name, phone, address, milkType, quantity, instructions } = req.body;

    if (!name || !phone || !address || !milkType || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    if (typeof name !== "string" || !/^[A-Za-z ]{4,50}$/.test(name.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer name.",
      });
    }

    if (typeof phone !== "string" || !/^[6-9][0-9]{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number.",
      });
    }

    if (
      typeof address !== "string" ||
      address.trim().length < 10 ||
      address.trim().length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery address.",
      });
    }

    if (!["Cow", "Buffalo"].includes(milkType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid milk type.",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be between 1 and 50 litres.",
      });
    }

    if (
      instructions !== undefined &&
      (typeof instructions !== "string" || instructions.trim().length > 150)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid instructions.",
      });
    }

    const settings = await Settings.findOne();

    if (!settings) {
      return res.status(503).json({
        success: false,
        message: "Milk prices are not configured yet.",
      });
    }

    const pricePerLitre =
      milkType === "Cow" ? settings.cowPrice : settings.buffaloPrice;

    if (
      typeof pricePerLitre !== "number" ||
      !Number.isFinite(pricePerLitre) ||
      pricePerLitre <= 0
    ) {
      return res.status(503).json({
        success: false,
        message: "Milk price is currently unavailable.",
      });
    }

    const totalAmount = Number((pricePerLitre * quantity).toFixed(2));

    const newOrder = await Order.create({
      name: name.trim(),
      phone,
      address: address.trim(),
      milkType,
      quantity,
      pricePerLitre,
      totalAmount,
      instructions: instructions?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: {
        id: newOrder._id,
        status: newOrder.status,
        milkType: newOrder.milkType,
        quantity: newOrder.quantity,
        pricePerLitre: newOrder.pricePerLitre,
        totalAmount: newOrder.totalAmount,
      },
    });
  } catch (error) {
    console.error("Order Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
});

// Never send stack traces to visitors.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error("Request Error:", error.message);
  return res.status(error.status || 500).json({
    success: false,
    message: "Request could not be processed.",
  });
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });
