const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    type: {
      type: String,
      required: [true, "Transaction type is required"],
      enum: ["purchase", "usage", "bonus", "refund"],
    },
    credits: {
      type: Number,
      required: [true, "Credit delta is required"],
      validate: [
        {
          validator: (v) => Number.isInteger(v) && v !== 0,
          message: "Credits must be a nonzero integer",
        },
        {
          validator: function (v) {
            if (this.type === "usage") return v < 0;
            if (["purchase", "bonus", "refund"].includes(this.type)) return v > 0;
            return true;
          },
          message: "Credit sign does not match transaction type",
        },
      ],
    },
    amountPaise: {
      type: Number,
      default: 0,
      min: [0, "Monetary amount cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "amountPaise must be an integer",
      },
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
      trim: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },
    paymentProvider: {
      type: String,
      enum: ["razorpay", "system"],
      default: "system",
    },
    razorpayOrderId: {
      type: String,
      default: undefined,
      unique: true,
      sparse: true,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      default: undefined,
      unique: true,
      sparse: true,
      trim: true,
    },
    signatureVerified: {
      type: Boolean,
      default: false,
    },
    idempotencyKey: {
      type: String,
      default: undefined,
      unique: true,
      sparse: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
