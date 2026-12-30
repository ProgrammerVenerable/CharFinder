import { users } from "../schema.js";
import { db } from "../index.js";
import { eq } from "drizzle-orm";

export type NewUser = typeof users.$inferInsert;

export async function createUser(user: NewUser) {
    const [newUser] = await db
        .insert(users)
        .values(user)
        .onConflictDoNothing()
        .returning({
            id: users.id,
            username: users.username,
            email: users.email,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
        });

    return newUser;
}

export async function getUser(username: string) {
    const [user] = await db
        .select()
        .from(users)
        .where(eq(users.username, username));

    return user;
}

// NOTE : MUST BE DELETED BEFORE DEPLOYING
// ONLY FOR TESTING
export async function deleteAllUsers() {
    await db.delete(users);
}