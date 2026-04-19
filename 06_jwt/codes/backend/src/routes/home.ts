import type { FastifyPluginAsync } from "fastify";

export const homeRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/", async (_request, reply) => {
    return reply.redirect("/docs");
  });
};
