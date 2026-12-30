import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { hashToken } from "../src/auth.js";
import { config } from "../src/config.js";
import { db } from "../src/db/index.js";
import { sessions, users } from "../src/db/schema.js";

const USER = {
    email: "test@example.com",
    username: "test-user",
    password: "password123",
};

const signup = (body: object) => request(app).post("/api/auth/signup").send(body);
const login = (body: object) => request(app).post("/api/auth/login").send(body);

// Every test starts with no users. Their sessions are deleted with them.
beforeEach(async () => {
    if (!new URL(config.db.dbURL).pathname.endsWith("_test")) {
        throw new Error("Refusing to delete users outside the test database");
    }
    await db.delete(users);
});

afterAll(async () => {
    await db.$client.end();
});

describe("sign-up", () => {
    it("creates the user without returning the password", async () => {
        const res = await signup(USER);

        expect(res.status).toBe(201);
        expect(res.text).toContain(USER.username);
        expect(res.text).not.toContain("argon2");
        expect(res.text).not.toContain(USER.password);
    });

    it("saves a hash instead of the password", async () => {
        await signup(USER);

        const [saved] = await db.select().from(users);
        expect(saved.hashedPassword).toMatch(/^\$argon2id\$/);
    });

    it("trims and lowercases the email and username", async () => {
        await signup({ ...USER, email: " Test@Example.com ", username: " Test-User " });

        const [saved] = await db.select().from(users);
        expect(saved).toMatchObject({ email: USER.email, username: USER.username });
    });

    it("doesn't let anyone make themselves an admin", async () => {
        await signup({ ...USER, role: "admin" });

        const [saved] = await db.select().from(users);
        expect(saved.role).toBe("user");
    });

    it.each([
        ["email", { ...USER, username: "someone-else" }],
        ["username", { ...USER, email: "other@example.com" }],
        ["username in capitals", { ...USER, email: "other@example.com", username: "TEST-USER" }],
    ])("rejects a taken %s", async (_name, body) => {
        await signup(USER);

        const res = await signup(body);
        expect(res.status).toBe(409);
        expect(await db.$count(users)).toBe(1);
    });

    it.each([
        ["missing email", { ...USER, email: undefined }],
        ["invalid email", { ...USER, email: "hello" }],
        ["short password", { ...USER, password: "1234567" }],
        ["long password", { ...USER, password: "a".repeat(129) }],
        ["short username", { ...USER, username: "ab" }],
        ["username with spaces", { ...USER, username: "test user" }],
        ["password that isn't text", { ...USER, password: 12345678 }],
    ])("rejects a %s", async (_name, body) => {
        const res = await signup(body);

        expect(res.status).toBe(400);
        expect(await db.$count(users)).toBe(0);
    });
});

describe("login", () => {
    beforeEach(async () => {
        await signup(USER);
    });

    it("logs in with the correct password", async () => {
        const res = await login(USER);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ id: expect.any(Number), username: USER.username });
    });

    it("sets a safe cookie and saves only the token's hash", async () => {
        const res = await login(USER);

        const cookie = res.get("Set-Cookie")?.[0] ?? "";
        expect(cookie).toMatch(/^session=/);
        expect(cookie).toContain("HttpOnly");
        expect(cookie).toContain("SameSite=Lax");

        const token = cookie.split(";")[0].slice("session=".length);
        const [session] = await db.select().from(sessions);
        expect(session.tokenHash).toBe(hashToken(token));
        expect(session.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    it("ignores capitals in the username", async () => {
        const res = await login({ ...USER, username: "Test-User" });
        expect(res.status).toBe(200);
    });

    it.each([
        ["wrong password", { ...USER, password: "wrong-password" }],
        ["unknown username", { ...USER, username: "nobody" }],
    ])("rejects a %s without starting a session", async (_name, body) => {
        const res = await login(body);

        expect(res.status).toBe(401);
        expect(res.body).toEqual({ error: "Invalid credentials" }); // same for both
        expect(res.get("Set-Cookie")).toBeUndefined();
        expect(await db.$count(sessions)).toBe(0);
    });

    it("rejects a missing password", async () => {
        const res = await login({ username: USER.username });
        expect(res.status).toBe(400);
    });
});
