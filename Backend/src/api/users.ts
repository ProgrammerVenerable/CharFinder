import { createUser } from "../db/queries/users.js";
import { Request, Response } from "express";
import { hashPassword } from "../auth.js";
import { BadRequestError, ConflictError } from "./errors.js";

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

export async function handlerCreateUser(req: Request, res: Response) {
    const { email, password, username } = parseCredentials(req.body);

    const hashedPassword = await hashPassword(password);

    const newUser = await createUser({ email, hashedPassword, username });
    if (newUser.length === 0) {
        throw new ConflictError("Email or username is already taken");
    }

    res.status(201).json(newUser);
}
