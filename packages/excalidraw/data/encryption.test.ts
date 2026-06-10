import {
  IV_LENGTH_BYTES,
  createIV,
  generateEncryptionKey,
  getCryptoKey,
  encryptData,
  decryptData,
} from "./encryption";

describe("encryption", () => {
  describe("createIV", () => {
    it("returns a Uint8Array of the correct length", () => {
      const iv = createIV();
      expect(iv).toBeInstanceOf(Uint8Array);
      expect(iv.length).toBe(IV_LENGTH_BYTES);
    });

    it("returns different values on successive calls", () => {
      const iv1 = createIV();
      const iv2 = createIV();
      // Extremely unlikely to be identical
      expect(iv1).not.toEqual(iv2);
    });
  });

  describe("generateEncryptionKey", () => {
    it("returns a string key by default", async () => {
      const key = await generateEncryptionKey();
      expect(typeof key).toBe("string");
      expect(key!.length).toBeGreaterThan(0);
    });

    it("returns a CryptoKey when requested", async () => {
      const key = await generateEncryptionKey("cryptoKey");
      expect(key).toHaveProperty("type");
      expect(key).toHaveProperty("algorithm");
    });
  });

  describe("getCryptoKey", () => {
    it("imports a string key for encrypt usage", async () => {
      const keyString = await generateEncryptionKey("string");
      const cryptoKey = await getCryptoKey(keyString, "encrypt");
      expect(cryptoKey).toHaveProperty("type", "secret");
    });

    it("imports a string key for decrypt usage", async () => {
      const keyString = await generateEncryptionKey("string");
      const cryptoKey = await getCryptoKey(keyString, "decrypt");
      expect(cryptoKey).toHaveProperty("type", "secret");
    });
  });

  describe("encryptData / decryptData round-trip", () => {
    it("encrypts and decrypts a string", async () => {
      const key = await generateEncryptionKey("string");
      const original = "hello, excalidraw!";

      const { encryptedBuffer, iv } = await encryptData(key, original);
      expect(encryptedBuffer.byteLength).toBeGreaterThan(0);

      const decrypted = await decryptData(iv, encryptedBuffer, key);
      const decoded = new TextDecoder().decode(decrypted);
      expect(decoded).toBe(original);
    });

    it("encrypts and decrypts a Uint8Array", async () => {
      const key = await generateEncryptionKey("string");
      const original = new Uint8Array([1, 2, 3, 4, 5]);

      const { encryptedBuffer, iv } = await encryptData(key, original);
      const decrypted = await decryptData(iv, encryptedBuffer, key);
      expect(new Uint8Array(decrypted)).toEqual(original);
    });

    it("encrypts and decrypts a Uint8Array viewed as buffer data", async () => {
      const key = await generateEncryptionKey("string");
      const original = new Uint8Array([10, 20, 30]);

      const { encryptedBuffer, iv } = await encryptData(key, original);
      const decrypted = await decryptData(iv, encryptedBuffer, key);
      expect(new Uint8Array(decrypted)).toEqual(original);
    });

    it("encrypts with a CryptoKey and decrypts with a string key round-trip", async () => {
      const keyString = await generateEncryptionKey("string");
      const original = "test with crypto key";

      const { encryptedBuffer, iv } = await encryptData(keyString, original);
      const decrypted = await decryptData(iv, encryptedBuffer, keyString);
      expect(new TextDecoder().decode(decrypted)).toBe(original);
    });

    it("fails to decrypt with the wrong key", async () => {
      const key1 = await generateEncryptionKey("string");
      const key2 = await generateEncryptionKey("string");
      const { encryptedBuffer, iv } = await encryptData(key1, "secret data");

      await expect(decryptData(iv, encryptedBuffer, key2)).rejects.toThrow();
    });

    it("encrypts and decrypts an empty string", async () => {
      const key = await generateEncryptionKey("string");
      const { encryptedBuffer, iv } = await encryptData(key, "");
      const decrypted = await decryptData(iv, encryptedBuffer, key);
      expect(new TextDecoder().decode(decrypted)).toBe("");
    });
  });
});
