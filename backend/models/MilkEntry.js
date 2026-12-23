const mongoose = require("mongoose");

const milkEntrySchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },

    date: {
      type: String,
      required: true,
    },

    milkType: {
      type: String,
      enum: ["Cow", "Buffalo"],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 0.01,
    },

    pricePerLitre: {
      type: Number,
      required: true,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MilkEntry", milkEntrySchema);