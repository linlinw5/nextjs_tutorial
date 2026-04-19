import type { FastifyPluginAsync } from "fastify";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../db/auth";

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.route({
    method: ["GET", "POST"],
    url: "/api/auth/*",
    async handler(request, reply) {
      request.log.debug({ method: request.method, url: request.url }, "[auth] incoming request");
      request.log.debug({ cookie: request.headers.cookie }, "[auth] request cookies");

      try {
        const url = new URL(request.url, `http://${request.headers.host}`);

        // Forward the request to better-auth's handler
        const req = new Request(url.toString(), {
          method: request.method,
          headers: fromNodeHeaders(request.headers),
          ...(request.body ? { body: JSON.stringify(request.body) } : {}),
        });

        const response = await auth.handler(req);

        request.log.debug({ status: response.status }, "[auth] better-auth response status");

        reply.status(response.status);
        response.headers.forEach((value, key) => {
          if (key.toLowerCase() === "set-cookie") {
            request.log.debug({ cookie: value }, "[auth] setting response cookie");
          }
          reply.header(key, value);
        });

        return reply.send(response.body ? await response.text() : null);
      } catch (error) {
        fastify.log.error(error, "[auth] handler error");
        return reply.status(500).send({ error: "Internal authentication error" });
      }
    },
  });
};
