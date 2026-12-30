const jwt = require("jsonwebtoken");

const UNIT_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

const MAX_DURATION_MS = Number.MAX_SAFE_INTEGER;

const assertPositiveSafeMs = (ms, rawValue) => {
  if (!Number.isFinite(ms) || ms <= 0 || ms > MAX_DURATION_MS) {
    throw new Error(`Invalid or overflowing JWT_EXPIRES_IN duration: "${rawValue}"`);
  }
  return ms;
};

const parseDurationToMs = (value) => {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error(`Invalid JWT_EXPIRES_IN numeric value: "${value}"`);
    }
    return assertPositiveSafeMs(value * 1000, value);
  }

  if (typeof value !== "string") {
    throw new Error(`Invalid JWT_EXPIRES_IN value: "${value}"`);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error("JWT_EXPIRES_IN cannot be empty");
  }

  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed);
    if (!Number.isFinite(seconds) || seconds <= 0) {
      throw new Error(`Invalid JWT_EXPIRES_IN numeric string: "${value}"`);
    }
    return assertPositiveSafeMs(seconds * 1000, value);
  }

  const match = trimmed.match(/^(\d+)([smhd])$/i);
  if (!match) {
    throw new Error(`Unsupported JWT_EXPIRES_IN format: "${value}"`);
  }

  const amount = Number(match[1]);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error(`Invalid JWT_EXPIRES_IN duration: "${value}"`);
  }

  return assertPositiveSafeMs(amount * UNIT_MS[match[2].toLowerCase()], value);
};

const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables.");
  }

  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

module.exports = generateToken;
module.exports.parseDurationToMs = parseDurationToMs;
