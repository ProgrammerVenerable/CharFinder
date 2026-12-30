import { createUser, deleteAllUsers, getUser } from "../db/queries/users.js";
import { Request, Response } from "express";
import { checkPasswordHash, hashPassword } from "../auth.js";
import { BadRequestError, ConflictError, ForbiddenError, UnauthorizedError } from "./errors.js";
import { createSession } from "../db/queries/sessions.js";
import { config } from "../config.js";

function parseCredentials(body: unknown) {
    if (typeof body !== "object" || body === null) {
        throw new BadRequestError("Request body must be a JSON object");
    }
    const USERNAME_REGEX = /^(?=.{3,20}$)[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*$/;
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const { email, username, password } = body as Record<string, unknown>;

    if (
        typeof email !== "string" ||
        typeof username !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !username.trim() ||
        !password
    ) {
        throw new BadRequestError(
            "Please include a username, email and password",
        );
    }

    if (email.trim().length > 254 || !EMAIL_REGEX.test(email.trim())) {
        throw new BadRequestError("Please enter a valid email address");
    }

    if (password.length < 8 || password.length > 128) {
        throw new BadRequestError("Password must be 8-128 characters");
    }

    if (!USERNAME_REGEX.test(username.trim())) {
        throw new BadRequestError(
            "Use 3-20 letters or numbers, with single hyphens between them for usernames.",
        );
    }

    return {
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        password: password,
    };
}

function parseLoginCredentials(body: unknown) {
    if (typeof body !== "object" || body === null) {
        throw new BadRequestError("Request body must be a JSON object");
    }

    const { username, password } = body as Record<string, unknown>;

    if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !password
    ) {
        throw new BadRequestError("Username and password are required");
    }

    if (username.length > 64 || password.length > 128) {
        throw new UnauthorizedError("Invalid credentials");
    }

    return { username: username.trim().toLowerCase(), password };
}

export async function handlerCreateUser(req: Request, res: Response) {
    const { email, password, username } = parseCredentials(req.body);

    const hashedPassword = await hashPassword(password);

    const newUser = await createUser({ email, hashedPassword, username });
    if (!newUser) {
        throw new ConflictError("Email or username is already taken");
    }

    res.status(201).json(newUser);
}

export async function handlerLoginUser(req: Request, res: Response) {
    const { username, password } = parseLoginCredentials(req.body);
    const user = await getUser(username);

    if (!user || !(await checkPasswordHash(password, user.hashedPassword))) {
        throw new UnauthorizedError("Invalid credentials");
    }

    const { token, expiresAt } = await createSession(user.id);

    res.cookie("session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        expires: expiresAt,
        path: "/",
    });

    res.json({ id: user.id, username: user.username });
}

// DELETE BEFORE DEPLOYING
export async function handlerResetUsers(req: Request, res: Response) {
    if (config.api.deleteKey !== "H77u989Hghhv") {
        throw new ForbiddenError("403 Forbidden");
    }
    await deleteAllUsers();
    res.set("Content-type", "text/plain; charset=utf-8");
    res.send("done");
}