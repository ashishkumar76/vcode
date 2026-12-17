// Prisma 7 configuration (preserved from the original project).
// `process.env` is used instead of env() so that `prisma generate` (run on
// `npm install`) also works on build machines where DATABASE_URL is not set yet.
// Migrations and seeding still require DATABASE_URL.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
    schema: "prisma/schema.prisma",

    migrations: {
        path: "prisma/migrations",
        seed: "node prisma/seed.js",
    },

    datasource: {
        url: process.env.DATABASE_URL ?? "",
    },
});
