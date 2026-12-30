import type { MigrationConfig } from "drizzle-orm/migrator";

import { migrationConfig } from "./db/migration_config.js";

try {
    process.loadEnvFile();
} catch {
    // No .env file: fall back to variables already set in the environment.
}

type Config = {
    api: APIConfig;
    db: DBConfig;
};

type APIConfig = {
    port: number;
    deleteKey: string;
};

type DBConfig = {
    dbURL: string;
    migrationConfig: MigrationConfig;
};

function envOrThrow(key: string): string {
    const value = process.env[key];
    if (!value) {
        throw new Error(`${key} not provided`);
    }
    return value;
}

function portFromEnv(key: string): number {
    const port = Number(envOrThrow(key));
    if (!Number.isInteger(port) || port <= 0) {
        throw new Error(`${key} must be a positive integer`);
    }
    return port;
}

export const config: Config = {
    db: {
        dbURL: envOrThrow("DB_URL"),
        migrationConfig,
    },
    api: {
        port: portFromEnv("PORT"),
        deleteKey: envOrThrow("DELETE_KEY"),
    },
};
