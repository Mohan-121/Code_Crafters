import { describe, expect, it } from "vitest";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
  verifySessionToken,
} from "../src/lib/auth";
import { getDb } from "../src/lib/db";

describe("Auth & Session Security", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("super-secret-123");
    expect(hash).not.toBe("super-secret-123");
    expect(await verifyPassword("super-secret-123", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("creates and verifies signed JWT session tokens", async () => {
    const token = await createSessionToken("user-abc-123");
    const verified = await verifySessionToken(token);
    expect(verified).toEqual({ userId: "user-abc-123" });

    const invalid = await verifySessionToken("invalid.token.value");
    expect(invalid).toBeNull();
  });
});

describe("SQLite Database Schema & Seeding", () => {
  it("initializes tables and seeds system templates", () => {
    const db = getDb();
    const row = db
      .prepare("SELECT COUNT(*) as cnt FROM templates WHERE is_system = 1")
      .get() as { cnt: number };
    expect(row.cnt).toBeGreaterThanOrEqual(4);
  });
});
