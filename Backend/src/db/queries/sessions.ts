import { and, eq, gt } from "drizzle-orm";
import { hashToken } from "../../auth.js";
import { db } from "../index.js";
import { sessions, users } from "../schema.js";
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

    return { token, expiresAt };
}

export async function getUserFromToken(token: string) {
    const [ user ] = await db
        .select({
            id: users.id,
            username: users.username,
            email: users.email,
            createdAt: users.createdAt,
        })
        .from(sessions)
        .innerJoin(users, eq(sessions.userId, users.id))
        .where(
            and(
                eq(sessions.tokenHash, hashToken(token)),
                gt(sessions.expiresAt, new Date()),
            ),
        );

    if (!user) {
        return undefined;
    }

    return user;
}

export async function deleteSession(token: string) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}
