import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import type { TestProject } from "vitest/node";
import { migrationConfig } from "../src/db/migration_config.js";

// Runs once before all the tests: creates the test database if it's missing,
// then brings its tables up to date.
export default async function setup(project: TestProject) {
    const url = new URL(project.config.env.DB_URL!);
    const name = url.pathname.slice(1);

    const adminURL = new URL(url);
    adminURL.pathname = "/postgres";
    const admin = postgres(adminURL.toString(), { max: 1 });
    try {
        const found = await admin`SELECT 1 FROM pg_database WHERE datname = ${name}`;
        if (found.length === 0) await admin`CREATE DATABASE ${admin(name)}`;
    } finally {
        await admin.end();
    }

    const client = postgres(url.toString(), { max: 1, onnotice: () => {} });
    try {
        await migrate(drizzle(client), migrationConfig);
    } finally {
        await client.end();
    }
}
