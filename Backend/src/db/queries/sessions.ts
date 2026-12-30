import { hashToken } from "../../auth.js";
import { db } from "../index.js";
import { sessions } from "../schema.js";
import { randomBytes } from "node:crypto";

const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export async function createSession(userId: number) {
    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

    await db.insert(sessions).values({
        tokenHash: hashToken(token),
        userId,
        expiresAt,
    });

    return { token, expiresAt }
}