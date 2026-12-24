const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    address: {
      type: String,
      default: "",
    },

    cowPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    buffaloPrice: {
      type: Number,
      min: 0,
      default: null,
    },

    balance: {
      type: Number,
      default: 0,
    },

    passwordHash: {
      type: String,
      default: null,
      select: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);