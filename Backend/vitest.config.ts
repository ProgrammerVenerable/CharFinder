import { defineConfig } from "vitest/config";

try {
    process.loadEnvFile();
} catch {
    // No .env file: use the variables already set.
}

// Same server as DB_URL, but a separate database: charfinder -> charfinder_test.
// The tests delete users, so they must never run on the real one.
function testDatabaseURL() {
    if (!process.env.DB_URL) throw new Error("DB_URL not provided");
    const url = new URL(process.env.DB_URL);
    url.pathname += "_test";
    return url.toString();
}

export default defineConfig({
    test: {
        include: ["tests/**/*.test.ts"],
        globalSetup: "./tests/global_setup.ts",
        env: { DB_URL: testDatabaseURL() },
        fileParallelism: false, // the test files share one database
    },
});
