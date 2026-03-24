import crypto from 'crypto';

// ─── BYOK Key Encryption ───────────────────────────────────────────────────────
// User-supplied API keys are encrypted with AES-256-GCM before storage.
// The encryption key is BYOK_ENCRYPTION_KEY in env (64 hex chars = 32 bytes).
//
// Format stored in DB:  base64( iv[12] + authTag[16] + ciphertext )
// This is not reversible without the server-side BYOK_ENCRYPTION_KEY.

function getEncryptionKey(): Buffer {
  const hex = process.env.BYOK_ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error('BYOK_ENCRYPTION_KEY must be 64 hex characters (32 bytes). Generate with: openssl rand -hex 32');
  }
  return Buffer.from(hex, 'hex');
}

export function encryptApiKey(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptApiKey(stored: string): string {
  const key = getEncryptionKey();
  const buf = Buffer.from(stored, 'base64');
  const iv        = buf.subarray(0, 12);
  const tag       = buf.subarray(12, 28);
  const encrypted = buf.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return decipher.update(encrypted).toString('utf8') + decipher.final('utf8');
}

// Mask a key for display — show first 8 + last 4 chars, rest as dots
export function maskApiKey(key: string): string {
  if (key.length <= 12) return '••••••••';
  return key.slice(0, 8) + '••••••••' + key.slice(-4);
}
