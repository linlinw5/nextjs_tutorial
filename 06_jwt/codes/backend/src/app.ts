import Fastify from "fastify";
import fastifyCookie from "@fastify/cookie";
import fastifyCors from "@fastify/cors";
import fastifySwagger from "@fastify/swagger";
import scalarApiReference from "@scalar/fastify-api-reference";
import { homeRoutes, authRoutes } from "./routes";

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
    // Plugins
    await fastify.register(fastifyCors, { origin: "http://localhost:3000", credentials: true });
    await fastify.register(fastifyCookie);
    await fastify.register(fastifySwagger, {
      openapi: {
        info: { title: "JWT Tutorial API", version: "1.0.0" },
        tags: [{ name: "Auth", description: "Authentication routes" }],
      },
    });
    await fastify.register(scalarApiReference, {
      routePrefix: "/docs",
    });

    // Routes
    await fastify.register(homeRoutes);
    await fastify.register(authRoutes);

    // Start Server
    await fastify.listen({ port: 4000, host: "0.0.0.0" });
    fastify.log.info(`Server is running at http://localhost:4000`);
    fastify.log.info(`Scalar docs at http://localhost:4000/docs`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

void main();
