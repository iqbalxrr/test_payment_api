import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || "12");

function normalizeEnvValue(value) {
  return String(value || "").trim().replace(/^['"]|['"]$/g, "");
}

function getJwtSecretOrThrow() {
  const secret = normalizeEnvValue(process.env.JWT_SECRET);
  if (!secret) {
    const error = new Error("JWT_SECRET is missing");
    error.code = "AUTH_CONFIG_MISSING";
    throw error;
  }
  return secret;
}

function getJwtExpires() {
  return normalizeEnvValue(process.env.JWT_EXPIRES_IN) || "7d";
}

// Hash password
export async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// JWT create
export function signToken(payload) {
  return jwt.sign(payload, getJwtSecretOrThrow(), { expiresIn: getJwtExpires() });
}

// JWT verify
export function verifyToken(token) {
  try {
    return jwt.verify(token, getJwtSecretOrThrow());
  } catch {
    return null;
  }
}


// Hash password
export async function hashAdminPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

// Compare password
export async function compareAdminPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// Create Admin JWT
export function signAdminToken(payload) {
  return jwt.sign(payload, getJwtSecretOrThrow(), { expiresIn: getJwtExpires() });
}

// Verify Admin JWT
export function verifyAdminToken(token) {
  try {
    return jwt.verify(token, getJwtSecretOrThrow());
  } catch {
    return null;
  }
}
