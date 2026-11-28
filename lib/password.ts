import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const format = "scrypt-v1";
const keyLength = 64;
const options = { N: 2 ** 17, r: 8, p: 1, maxmem: 160 * 1024 * 1024 };
const dummyHash = `${format}:${"0".repeat(32)}:${"0".repeat(128)}`;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);
  return `${format}:${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string | null) {
  const [version, salt, hash] = (storedHash ?? dummyHash).split(":");
  if (version !== format || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hash)) {
    return false;
  }

  const key = await deriveKey(password, Buffer.from(salt, "hex"));
  return timingSafeEqual(key, Buffer.from(hash, "hex")) && storedHash !== null;
}
