import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { app } from "./app.js";
import { config } from "./config.js";

const migrationClient = postgres(config.db.dbURL, { max: 1 });
try {
    await migrate(drizzle(migrationClient), config.db.migrationConfig);
} finally {
    await migrationClient.end();
}

const port = config.api.port;

app.listen(port, () => {
    console.log(`App listening on port ${port}`);
});
