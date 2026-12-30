import { hash, verify } from "argon2";
import { createHash } from "node:crypto";


export async function hashPassword(password: string) {
    return await hash(password);
}

export async function checkPasswordHash(password: string, hash: string) {
    return await verify(hash, password);
}

export function hashToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
}