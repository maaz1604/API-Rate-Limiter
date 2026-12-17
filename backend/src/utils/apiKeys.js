import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto";

function secret() {
    const value = process.env.API_KEY_ENCRYPTION_KEY;
    if (!/^[a-f0-9]{64}$/i.test(value ?? "")) {
        throw new Error("API_KEY_ENCRYPTION_KEY must be 32 bytes in hex");
    }
    return Buffer.from(value, "hex");
}

export function hashKey(key) {
    return createHash("sha256").update(key).digest("hex");
}

export function issueKey(raw = randomUUID()) {
    const apiKey = hashKey(raw);
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", secret(), iv);
    cipher.setAAD(Buffer.from(apiKey));
    const ciphertext = Buffer.concat([cipher.update(raw, "utf8"), cipher.final()]);
    const encryptedKey = Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64");
    return { raw, fields: { apiKey, encryptedKey } };
}

export function revealKey({ apiKey, encryptedKey }) {
    const data = Buffer.from(encryptedKey, "base64");
    const decipher = createDecipheriv("aes-256-gcm", secret(), data.subarray(0, 12));
    decipher.setAAD(Buffer.from(apiKey));
    decipher.setAuthTag(data.subarray(12, 28));
    return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8");
}
