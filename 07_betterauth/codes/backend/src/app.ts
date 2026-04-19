import Fastify from "fastify";
import fastifyCors from "@fastify/cors";
import { homeRoutes, authRoutes } from "./routes";
import { seedUsers } from "./db/seed";

const loggerOptions = {
  level: "debug",
  transport: {
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
      ignore: "pid,hostname",
    },
  },
};

// ── Fastify Instance ─────────────────────────────────────────────────────────
const fastify = Fastify({ logger: loggerOptions });

// ── Application Startup ─────────────────────────────────────────────────────
async function main() {
  try {
    await fastify.register(fastifyCors, {
      origin: "http://localhost:3000",
      credentials: true,
    });

    await seedUsers();

    await fastify.register(homeRoutes);
    await fastify.register(authRoutes);

    await fastify.listen({ port: 4000, host: "0.0.0.0" });
    fastify.log.info("Server running at http://localhost:4000");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

void main();
