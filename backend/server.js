import env, { assertRequiredEnv } from "./config/env.js";

assertRequiredEnv();

const { default: app } = await import("./app.js");
const { default: prisma } = await import("./lib/prisma.js");

const server = app.listen(env.port, () => {
    console.log(`VCode API listening on port ${env.port} (${env.nodeEnv})`);
});

const shutdown = (signal) => {
    console.log(`${signal} received, shutting down...`);
    server.close(async () => {
        await prisma.$disconnect().catch(() => {});
        process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
