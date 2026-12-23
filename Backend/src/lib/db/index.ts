import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema.js";
import "dotenv/config";

const dbUrl = process.env.DB_URL;

if (!dbUrl) {
  throw new Error("DATABASE_URL is not defined");
}

const conn = postgres(dbUrl);
export const db = drizzle(conn, { schema });