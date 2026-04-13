const mongoose = require("mongoose");

const BillSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false }, // Optional for now to avoid breaking existing flows
  hospitalName: String,
  billDate: String,
  totalAmount: Number,
  items: [
    {
      name: String,
      quantity: Number,
      unit_price: Number,
      total_price: Number,
      category: String,
      explanation: String,
      flagged: Boolean,
      isDuplicate: Boolean,
      validationMessage: String,
    },
  ],
  summary: {
    en: String,
    hi: String,
    ta: String,
  },
  suggestions: {
    en: [String],
    hi: [String],
    ta: [String],
  },
  processedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Bill", BillSchema);
