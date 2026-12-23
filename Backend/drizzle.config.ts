import { defineConfig } from "drizzle-kit";
import "dotenv/config";

const dbUrl = process.env.DB_URL;

if (!dbUrl) {
    throw new Error("DATABASE_URL is not defined");
}

export default defineConfig({
    schema: "./src/lib/db/schema.ts",
    out: "./src/lib/db/migrations",
    dialect: "postgresql",
    dbCredentials: {
        url: dbUrl,
    },
});
