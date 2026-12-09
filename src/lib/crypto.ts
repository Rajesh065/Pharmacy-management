import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCRYPT_KEYLEN = 64;
const SCRYPT_COST = 16384;
const SCRYPT_BLOCK_SIZE = 8;
const SCRYPT_PARALLELIZATION = 1;

/**
 * Hash a plaintext password using Node's native scrypt with a 16-byte random salt.
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_COST,
    r: SCRYPT_BLOCK_SIZE,
    p: SCRYPT_PARALLELIZATION,
  });
  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

/**
 * Verify a plaintext password against a stored scrypt hash using timing-safe comparison.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, keyHex] = parts;
  if (!salt || !keyHex) {
    return false;
  }
  const expectedBuffer = Buffer.from(keyHex, "hex");
  const derivedBuffer = scryptSync(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_COST,
    r: SCRYPT_BLOCK_SIZE,
    p: SCRYPT_PARALLELIZATION,
  });
  if (expectedBuffer.length !== derivedBuffer.length) {
    return false;
  }
  return timingSafeEqual(expectedBuffer, derivedBuffer);
}

/**
 * Generate a URL-safe random token for sessions, email verification, or password resets.
 */
export function generateSecureToken(bytes = 32): string {
  return randomBytes(bytes).toString("hex");
}

/**
 * Compute a deterministic SHA-256 hex digest for storing tokens in the database.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
