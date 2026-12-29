const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      required: [true, "Google ID is required"],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    profilePicture: {
      type: String,
      default: "",
      trim: true,
    },
    // Future credit services must use atomic conditional updates ($gte + $inc)
    // rather than relying solely on Mongoose schema validation.
    credits: {
      type: Number,
      required: true,
      default: 20,
      min: [0, "Credits cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Credits must be an integer",
      },
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
